const crypto = require("node:crypto");
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const readline = require("node:readline");
const { spawn, spawnSync } = require("node:child_process");
const { Transform } = require("node:stream");
const { pipeline } = require("node:stream/promises");

const ALLOWED_VIDEO_TYPES = new Set([
  "application/octet-stream",
  "video/avi",
  "video/mp4",
  "video/quicktime",
  "video/webm",
  "video/x-m4v",
  "video/x-matroska",
  "video/x-msvideo"
]);
const ALLOWED_EXTENSIONS = new Set([".avi", ".m4v", ".mkv", ".mov", ".mp4", ".webm"]);

function httpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function safeExtension(fileName) {
  const extension = path.extname(String(fileName || "")).toLowerCase();
  return ALLOWED_EXTENSIONS.has(extension) ? extension : ".mp4";
}

function clampProgress(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? Math.max(0, Math.min(1, numeric)) : 0;
}

function clonePublicJob(job) {
  if (!job) return null;
  const publicJob = {
    id: job.id,
    status: job.status,
    fileName: job.fileName,
    contentType: job.contentType,
    sizeBytes: job.sizeBytes,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
    progress: job.progress,
    processedFrames: job.processedFrames,
    totalFrames: job.totalFrames
  };
  if (job.error) publicJob.error = job.error;
  if (job.result !== undefined) publicJob.result = job.result;
  return structuredClone(publicJob);
}

function defaultPythonExecutable(rootDir = __dirname) {
  if (process.env.VISION_PYTHON) return process.env.VISION_PYTHON;
  const localPython = path.join(rootDir, ".venv", "bin", "python3");
  if (fs.existsSync(localPython)) return localPython;
  return "python3";
}

function checkPythonVisionRuntime({
  rootDir = __dirname,
  pythonExecutable = defaultPythonExecutable(rootDir),
  spawnSyncImpl = spawnSync,
  timeoutMs = 5_000
} = {}) {
  try {
    const result = spawnSyncImpl(pythonExecutable, ["-c", "import cv2, numpy"], {
      cwd: rootDir,
      encoding: "utf8",
      shell: false,
      stdio: ["ignore", "ignore", "pipe"],
      timeout: timeoutMs
    });
    if (!result.error && result.status === 0) return { ready: true, error: null };
    const detail = String(result.stderr || result.error?.message || "Python vision imports failed.")
      .trim()
      .slice(-1_000);
    return { ready: false, error: detail || "Python vision imports failed." };
  } catch (error) {
    return { ready: false, error: String(error.message || error).slice(0, 1_000) };
  }
}

function createPythonVideoRunner({
  rootDir = __dirname,
  pythonExecutable = defaultPythonExecutable(rootDir),
  scriptPath = path.join(rootDir, "vision", "cli.py"),
  spawnImpl = spawn,
  maxResultBytes = 20 * 1024 * 1024,
  processingTimeoutMs = 15 * 60 * 1000,
  killGraceMs = 1_500
} = {}) {
  return ({ inputPath, outputPath, fileName, onProgress, signal, options = {} }) => new Promise((resolve, reject) => {
    if (signal.aborted) {
      const error = new Error("Video analysis was cancelled.");
      error.name = "AbortError";
      reject(error);
      return;
    }

    const args = [
      scriptPath,
      "--input", inputPath,
      "--output", outputPath,
      "--max-width", String(options.maxWidth || 960),
      "--max-frames", String(options.maxFrames || 18_000),
      "--display-name", String(fileName || path.basename(inputPath))
    ];
    const child = spawnImpl(pythonExecutable, args, {
      cwd: rootDir,
      env: { ...process.env, PYTHONUNBUFFERED: "1" },
      stdio: ["ignore", "pipe", "pipe"]
    });
    let stderr = "";
    let settled = false;
    let timedOut = false;
    let hardKillTimer = null;
    let processingTimer = null;
    let lines = null;

    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(processingTimer);
      clearTimeout(hardKillTimer);
      signal.removeEventListener("abort", abort);
      lines?.close();
      callback(value);
    };
    const terminate = () => {
      try {
        child.kill("SIGTERM");
      } catch {
        return;
      }
      hardKillTimer ||= setTimeout(() => {
        if (!settled) {
          try {
            child.kill("SIGKILL");
          } catch {
            // The process may have exited between the grace-period check and the signal.
          }
        }
      }, Math.max(1, killGraceMs));
    };
    const abort = () => terminate();
    signal.addEventListener("abort", abort, { once: true });
    processingTimer = setTimeout(() => {
      timedOut = true;
      terminate();
    }, Math.max(1, processingTimeoutMs));

    lines = readline.createInterface({ input: child.stdout });
    lines.on("line", line => {
      try {
        const event = JSON.parse(line);
        if (event.type === "progress") onProgress(event);
      } catch {
        // Progress output is best-effort; the result file remains authoritative.
      }
    });
    child.stderr.on("data", chunk => {
      stderr = `${stderr}${chunk}`.slice(-8_000);
    });
    child.once("error", error => finish(reject, error));
    child.once("close", async code => {
      if (signal.aborted) {
        const error = new Error("Video analysis was cancelled.");
        error.name = "AbortError";
        finish(reject, error);
        return;
      }
      if (timedOut) {
        finish(reject, new Error("Video analysis exceeded the local processing time limit."));
        return;
      }
      if (code !== 0) {
        finish(reject, new Error(stderr.trim() || `Vision process exited with code ${code}.`));
        return;
      }
      try {
        const stats = await fsp.stat(outputPath);
        if (stats.size > maxResultBytes) {
          throw new Error("Vision result exceeded the safe response size.");
        }
        const result = JSON.parse(await fsp.readFile(outputPath, "utf8"));
        finish(resolve, result);
      } catch (error) {
        finish(reject, error);
      }
    });
  });
}

function createVideoAnalysisJobManager({
  runner = createPythonVideoRunner(),
  tempRoot = path.join(os.tmpdir(), "badminton-tracker-analysis"),
  maxUploadBytes = 250 * 1024 * 1024,
  maxConcurrent = 1,
  maxQueuedJobs = 2,
  maxRetainedJobs = 8,
  randomUUID = crypto.randomUUID,
  now = () => new Date().toISOString(),
  analysisOptions = { maxWidth: 960 }
} = {}) {
  if (!Number.isInteger(maxConcurrent) || maxConcurrent < 1) {
    throw new TypeError("maxConcurrent must be a positive integer.");
  }
  if (!Number.isInteger(maxQueuedJobs) || maxQueuedJobs < 0) {
    throw new TypeError("maxQueuedJobs must be a non-negative integer.");
  }
  if (!Number.isInteger(maxRetainedJobs) || maxRetainedJobs < 1) {
    throw new TypeError("maxRetainedJobs must be a positive integer.");
  }

  const jobs = new Map();
  const queue = [];
  const running = new Set();
  let activeCount = 0;
  let disposed = false;

  function evictTerminalJobs() {
    const terminal = [...jobs.values()]
      .filter(job => ["completed", "failed", "cancelled"].includes(job.status))
      .sort((left, right) => left.updatedAt.localeCompare(right.updatedAt));
    for (const job of terminal.slice(0, Math.max(0, terminal.length - maxRetainedJobs))) {
      jobs.delete(job.id);
    }
  }

  function touch(job) {
    job.updatedAt = now();
  }

  function onProgress(job, event) {
    if (job.status !== "processing") return;
    job.progress = clampProgress(event.progress);
    if (Number.isFinite(Number(event.processedFrames))) {
      job.processedFrames = Math.max(0, Number(event.processedFrames));
    }
    if (Number.isFinite(Number(event.totalFrames))) {
      job.totalFrames = Math.max(0, Number(event.totalFrames));
    }
    touch(job);
  }

  function pump() {
    if (disposed) return;
    while (activeCount < maxConcurrent && queue.length) {
      const id = queue.shift();
      const job = jobs.get(id);
      if (!job || job.status !== "queued") continue;

      activeCount += 1;
      job.status = "processing";
      job.progress = 0;
      job.controller = new AbortController();
      touch(job);

      const task = Promise.resolve()
        .then(() => runner({
          jobId: job.id,
          inputPath: job.inputPath,
          outputPath: job.outputPath,
          fileName: job.fileName,
          options: analysisOptions,
          signal: job.controller.signal,
          onProgress: event => onProgress(job, event)
        }))
        .then(result => {
          if (job.status !== "processing") return;
          if (!result || typeof result !== "object" || Array.isArray(result)) {
            throw new Error("Vision analyzer returned an invalid result.");
          }
          job.result = result;
          job.status = "completed";
          job.progress = 1;
          touch(job);
          evictTerminalJobs();
        })
        .catch(error => {
          if (job.status === "cancelled" || error.name === "AbortError") {
            job.status = "cancelled";
          } else {
            job.status = "failed";
            job.error = String(error.message || "Video analysis failed.").slice(0, 1_000);
          }
          delete job.result;
          touch(job);
          evictTerminalJobs();
        })
        .finally(async () => {
          activeCount -= 1;
          job.controller = null;
          await fsp.rm(path.dirname(job.inputPath), { recursive: true, force: true });
          running.delete(task);
          pump();
        });
      running.add(task);
    }
  }

  async function acceptUpload(readable, metadata = {}) {
    if (disposed) throw httpError("Video analysis is shutting down.", 503);
    const contentType = String(metadata.contentType || "").split(";", 1)[0].trim().toLowerCase();
    if (!ALLOWED_VIDEO_TYPES.has(contentType)) {
      throw httpError("Upload a supported MP4, MOV, WebM, MKV, M4V, or AVI video.", 415);
    }
    const declaredLength = Number(metadata.contentLength);
    if (Number.isFinite(declaredLength) && declaredLength > maxUploadBytes) {
      throw httpError(`Video exceeds the ${Math.floor(maxUploadBytes / 1024 / 1024)} MB limit.`, 413);
    }
    const admitted = [...jobs.values()].filter(job =>
      ["uploading", "queued", "processing"].includes(job.status)
    ).length;
    if (admitted >= maxConcurrent + maxQueuedJobs) {
      throw httpError("The local analyzer queue is full. Wait for a job or cancel one.", 429);
    }

    const id = randomUUID();
    const jobDir = path.join(tempRoot, id);
    const inputPath = path.join(jobDir, `input${safeExtension(metadata.fileName)}`);
    const outputPath = path.join(jobDir, "result.json");
    const createdAt = now();
    const job = {
      id,
      status: "uploading",
      fileName: String(metadata.fileName || "match video").slice(0, 160),
      contentType,
      sizeBytes: 0,
      createdAt,
      updatedAt: createdAt,
      progress: 0,
      processedFrames: 0,
      totalFrames: 0,
      inputPath,
      outputPath,
      controller: null
    };
    jobs.set(id, job);

    try {
      await fsp.mkdir(jobDir, { recursive: true });
      const limiter = new Transform({
        transform(chunk, _encoding, callback) {
          job.sizeBytes += chunk.length;
          if (job.sizeBytes > maxUploadBytes) {
            callback(httpError(`Video exceeds the ${Math.floor(maxUploadBytes / 1024 / 1024)} MB limit.`, 413));
            return;
          }
          callback(null, chunk);
        }
      });
      await fsp.chmod(jobDir, 0o700);
      await pipeline(readable, limiter, fs.createWriteStream(inputPath, { flags: "wx", mode: 0o600 }));
    } catch (error) {
      jobs.delete(id);
      await fsp.rm(jobDir, { recursive: true, force: true });
      throw error;
    }

    if (job.sizeBytes === 0) {
      jobs.delete(id);
      await fsp.rm(jobDir, { recursive: true, force: true });
      throw httpError("The uploaded video was empty.", 400);
    }
    job.status = "queued";
    touch(job);
    queue.push(id);
    queueMicrotask(pump);
    return clonePublicJob(job);
  }

  function cancelJob(id) {
    const job = jobs.get(id);
    if (!job || ["completed", "failed", "cancelled"].includes(job.status)) return false;
    job.status = "cancelled";
    delete job.result;
    touch(job);
    if (job.controller) job.controller.abort();
    if (!job.controller) {
      fsp.rm(path.dirname(job.inputPath), { recursive: true, force: true }).catch(() => {});
    }
    pump();
    return true;
  }

  async function dispose() {
    if (disposed) return;
    disposed = true;
    for (const job of jobs.values()) {
      if (["uploading", "queued", "processing"].includes(job.status)) {
        job.status = "cancelled";
        job.controller?.abort();
      }
    }
    await Promise.allSettled([...running]);
    await Promise.allSettled([...jobs.values()].map(job =>
      fsp.rm(path.dirname(job.inputPath), { recursive: true, force: true })
    ));
  }

  return {
    acceptUpload,
    cancelJob,
    dispose,
    getJob: id => clonePublicJob(jobs.get(id)),
    listJobs: () => [...jobs.values()].map(clonePublicJob)
  };
}

module.exports = {
  checkPythonVisionRuntime,
  createPythonVideoRunner,
  createVideoAnalysisJobManager,
  defaultPythonExecutable
};
