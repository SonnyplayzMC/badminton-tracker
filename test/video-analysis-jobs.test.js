const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const { PassThrough, Readable } = require("node:stream");
const { access, mkdtemp, readFile, rm } = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { afterEach, describe, it } = require("node:test");

const {
  checkPythonVisionRuntime,
  createPythonVideoRunner,
  createVideoAnalysisJobManager
} = require("../video-analysis-jobs");

const tempRoots = new Set();
const managers = new Set();

afterEach(async () => {
  await Promise.all([...managers].map(manager => manager.dispose()));
  managers.clear();
  await Promise.all([...tempRoots].map(root => rm(root, { recursive: true, force: true })));
  tempRoots.clear();
});

async function createTempRoot() {
  const root = await mkdtemp(path.join(os.tmpdir(), "badminton-analysis-test-"));
  tempRoots.add(root);
  return root;
}

async function eventually(predicate, timeoutMs = 1_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const value = await predicate();
    if (value) return value;
    await new Promise(resolve => setTimeout(resolve, 5));
  }
  assert.fail("Condition was not reached before the timeout.");
}

describe("video analysis jobs", () => {
  it("probes imports before advertising the Python analyzer as ready", () => {
    const calls = [];
    const ready = checkPythonVisionRuntime({
      pythonExecutable: "/vision/python",
      spawnSyncImpl(executable, arguments_, options) {
        calls.push({ executable, arguments_, options });
        return { status: 0, stderr: "" };
      }
    });
    const missingDependency = checkPythonVisionRuntime({
      pythonExecutable: "/broken/python",
      spawnSyncImpl: () => ({ status: 1, stderr: "No module named cv2" })
    });

    assert.equal(ready.ready, true);
    assert.equal(missingDependency.ready, false);
    assert.match(missingDependency.error, /cv2/i);
    assert.deepEqual(calls[0].arguments_, ["-c", "import cv2, numpy"]);
    assert.equal(calls[0].options.shell, false);
  });

  it("streams an upload to an isolated file and publishes only the completed result", async () => {
    const root = await createTempRoot();
    const observed = [];
    const manager = createVideoAnalysisJobManager({
      tempRoot: root,
      randomUUID: () => "job-one",
      runner: async ({ inputPath, onProgress }) => {
        observed.push(await readFile(inputPath, "utf8"));
        onProgress({ progress: 0.5, processedFrames: 10, totalFrames: 20 });
        return { schemaVersion: 1, tracks: [{ id: 1, points: [] }] };
      }
    });
    managers.add(manager);

    const accepted = await manager.acceptUpload(Readable.from(["video-bytes"]), {
      fileName: "rally.mp4",
      contentType: "video/mp4",
      contentLength: 11
    });

    assert.equal(accepted.id, "job-one");
    const completed = await eventually(() => {
      const job = manager.getJob("job-one");
      return job?.status === "completed" ? job : null;
    });
    assert.deepEqual(observed, ["video-bytes"]);
    assert.equal(completed.progress, 1);
    assert.equal(completed.result.tracks.length, 1);
    assert.equal("inputPath" in completed, false);
    await eventually(async () => {
      try {
        await access(path.join(root, "job-one"));
        return false;
      } catch {
        return true;
      }
    });
  });

  it("rejects a declared upload that exceeds the byte limit before running analysis", async () => {
    const root = await createTempRoot();
    let runs = 0;
    const manager = createVideoAnalysisJobManager({
      tempRoot: root,
      maxUploadBytes: 4,
      runner: async () => {
        runs += 1;
        return {};
      }
    });
    managers.add(manager);

    await assert.rejects(
      manager.acceptUpload(Readable.from(["12345"]), {
        fileName: "large.mp4",
        contentType: "video/mp4",
        contentLength: 5
      }),
      error => error.statusCode === 413
    );
    assert.equal(runs, 0);
  });

  it("stops an undeclared oversized stream and does not leave a runnable job", async () => {
    const root = await createTempRoot();
    const manager = createVideoAnalysisJobManager({
      tempRoot: root,
      maxUploadBytes: 4,
      runner: async () => ({})
    });
    managers.add(manager);

    await assert.rejects(
      manager.acceptUpload(Readable.from(["12", "345"]), {
        fileName: "large.mp4",
        contentType: "video/mp4"
      }),
      error => error.statusCode === 413
    );
    assert.deepEqual(manager.listJobs(), []);
  });

  it("bounds concurrency and starts queued jobs in acceptance order", async () => {
    const root = await createTempRoot();
    const starts = [];
    const releases = new Map();
    let id = 0;
    const manager = createVideoAnalysisJobManager({
      tempRoot: root,
      maxConcurrent: 1,
      maxQueuedJobs: 2,
      randomUUID: () => `job-${++id}`,
      runner: ({ jobId }) => new Promise(resolve => {
        starts.push(jobId);
        releases.set(jobId, () => resolve({ jobId, tracks: [] }));
      })
    });
    managers.add(manager);

    await manager.acceptUpload(Readable.from(["a"]), { fileName: "a.mp4", contentType: "video/mp4" });
    await manager.acceptUpload(Readable.from(["b"]), { fileName: "b.mp4", contentType: "video/mp4" });
    assert.deepEqual(starts, ["job-1"]);
    assert.equal(manager.getJob("job-2").status, "queued");

    releases.get("job-1")();
    await eventually(() => starts.length === 2);
    assert.deepEqual(starts, ["job-1", "job-2"]);
    releases.get("job-2")();
  });

  it("cancels active work and prevents stale completion from publishing", async () => {
    const root = await createTempRoot();
    let resolveRunner;
    let observedAbort = false;
    const manager = createVideoAnalysisJobManager({
      tempRoot: root,
      randomUUID: () => "cancel-me",
      runner: ({ signal }) => new Promise(resolve => {
        resolveRunner = resolve;
        signal.addEventListener("abort", () => { observedAbort = true; }, { once: true });
      })
    });
    managers.add(manager);

    await manager.acceptUpload(Readable.from(["video"]), {
      fileName: "rally.mp4",
      contentType: "video/mp4"
    });
    await eventually(() => manager.getJob("cancel-me")?.status === "processing");

    assert.equal(manager.cancelJob("cancel-me"), true);
    resolveRunner({ tracks: [{ id: "stale" }] });
    await eventually(() => manager.getJob("cancel-me")?.status === "cancelled");

    const cancelled = manager.getJob("cancel-me");
    assert.equal(observedAbort, true);
    assert.equal(cancelled.result, undefined);
  });

  it("evicts old terminal jobs so result memory stays bounded", async () => {
    const root = await createTempRoot();
    let id = 0;
    const manager = createVideoAnalysisJobManager({
      tempRoot: root,
      maxRetainedJobs: 2,
      randomUUID: () => `retained-${++id}`,
      runner: async ({ jobId }) => ({ jobId, tracks: [] })
    });
    managers.add(manager);

    for (const name of ["one", "two", "three"]) {
      const job = await manager.acceptUpload(Readable.from([name]), {
        fileName: `${name}.mp4`,
        contentType: "video/mp4"
      });
      await eventually(() => manager.getJob(job.id)?.status === "completed");
    }

    assert.equal(manager.getJob("retained-1"), null);
    assert.equal(manager.listJobs().length, 2);
  });

  it("escalates a stuck analyzer from termination to a hard kill", async () => {
    const signals = [];
    const child = new EventEmitter();
    child.stdout = new PassThrough();
    child.stderr = new PassThrough();
    child.kill = signal => {
      signals.push(signal);
      if (signal === "SIGKILL") {
        child.stdout.end();
        child.stderr.end();
        queueMicrotask(() => child.emit("close", null));
      }
      return true;
    };
    const runner = createPythonVideoRunner({
      spawnImpl: () => child,
      processingTimeoutMs: 5,
      killGraceMs: 5
    });

    await assert.rejects(
      runner({
        inputPath: "/tmp/input.mp4",
        outputPath: "/tmp/result.json",
        fileName: "input.mp4",
        onProgress() {},
        signal: new AbortController().signal
      }),
      /time limit/i
    );
    assert.deepEqual(signals, ["SIGTERM", "SIGKILL"]);
  });
});
