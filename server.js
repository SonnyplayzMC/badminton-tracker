const http = require("http");
const fs = require("fs");
const path = require("path");
const {
  checkPythonVisionRuntime,
  createPythonVideoRunner,
  createVideoAnalysisJobManager,
  defaultPythonExecutable
} = require("./video-analysis-jobs");

const projectRoot = __dirname;

function loadEnvFile(fileName, env = process.env, rootDir = projectRoot) {
  const envPath = path.join(rootDir, fileName);
  if (!fs.existsSync(envPath)) return;

  const contents = fs.readFileSync(envPath, "utf8");
  contents.split(/\r?\n/).forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;

    const separator = trimmed.indexOf("=");
    if (separator === -1) return;

    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    if (!key || env[key] !== undefined) return;

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    env[key] = value;
  });
}

function createAppConfig(env = process.env) {
  const apiKey = env.OPENAI_API_KEY || "";
  const requestedMode = String(env.AI_JUDGE_MODE || "").trim().toLowerCase();
  const judgeMode = requestedMode
    ? ["live", "mock", "disabled"].includes(requestedMode)
      ? requestedMode
      : "disabled"
    : apiKey
      ? "live"
      : "mock";
  const liveModel = env.OPENAI_MODEL || "gpt-5.5";
  const host = env.HOST || "127.0.0.1";
  if (!new Set(["127.0.0.1", "localhost", "::1"]).has(host)) {
    throw new Error("HOST must be a loopback address because the local analysis endpoints have no authentication.");
  }

  return {
    port: Number(env.PORT || 4173),
    host,
    apiKey,
    baseUrl: (env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, ""),
    requestTimeoutMs: Math.max(1, Math.min(120_000, Number(env.OPENAI_TIMEOUT_MS) || 20_000)),
    judgeMode,
    enabled: judgeMode === "mock" || (judgeMode === "live" && Boolean(apiKey)),
    model: judgeMode === "mock" ? "local-mock" : liveModel,
    analysisMaxUploadBytes: Math.max(
      1024 * 1024,
      Math.min(2 * 1024 * 1024 * 1024, Number(env.VISION_MAX_UPLOAD_BYTES) || 250 * 1024 * 1024)
    ),
    analysisMaxWidth: Math.max(160, Math.min(3840, Number(env.VISION_MAX_WIDTH) || 960)),
    analysisMaxFrames: Math.max(1, Math.min(216_000, Number(env.VISION_MAX_FRAMES) || 18_000))
  };
}

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};
const publicFiles = new Set([
  "index.html",
  "ai.html",
  "rules.html",
  "analyze.html",
  "styles.css",
  "video-analyzer.css",
  "script.js",
  "video-analyzer.js",
  "camera-controller.js",
  "scoring-policy.js",
  "latest-operation.js"
]);

function sendJson(res, statusCode, data, headers = {}) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...headers
  });
  res.end(JSON.stringify(data));
}

function decodeUploadFileName(value) {
  const encoded = String(value || "match-video.mp4");
  try {
    return decodeURIComponent(encoded).slice(0, 160);
  } catch {
    return "match-video.mp4";
  }
}

async function handleVideoAnalysisUpload(req, res, analysisManager) {
  if (!analysisManager) {
    req.resume();
    sendJson(res, 503, {
      error: "The local video analyzer is unavailable. Run npm run setup:vision and restart the app."
    });
    return;
  }
  try {
    const contentLengthHeader = req.headers["content-length"];
    const contentLength = contentLengthHeader === undefined ? undefined : Number(contentLengthHeader);
    const job = await analysisManager.acceptUpload(req, {
      fileName: decodeUploadFileName(req.headers["x-file-name"]),
      contentType: req.headers["content-type"],
      contentLength
    });
    sendJson(res, 202, job, { Location: `/api/video-analysis/jobs/${job.id}` });
  } catch (error) {
    sendJson(res, error.statusCode || 500, {
      error: String(error.message || "Video upload failed.").slice(0, 1_000)
    });
  }
}

function handleVideoAnalysisJob(req, res, analysisManager, jobId) {
  if (!analysisManager) {
    sendJson(res, 503, { error: "The local video analyzer is unavailable." });
    return;
  }
  const job = analysisManager.getJob(jobId);
  if (!job) {
    sendJson(res, 404, { error: "Analysis job not found." });
    return;
  }
  if (req.method === "DELETE") {
    analysisManager.cancelJob(jobId);
    sendJson(res, 200, analysisManager.getJob(jobId) || { ...job, status: "cancelled" });
    return;
  }
  if (req.method === "GET") {
    sendJson(res, 200, job);
    return;
  }
  sendJson(res, 405, { error: "Method not allowed." }, { Allow: "GET, DELETE" });
}

function readJsonBody(req, maxBytes = 5 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let settled = false;

    req.on("data", chunk => {
      if (settled) return;
      size += chunk.length;
      if (size > maxBytes) {
        settled = true;
        const error = new Error("Request body is too large.");
        error.statusCode = 413;
        reject(error);
        req.resume();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (settled) return;
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        settled = true;
        resolve(raw ? JSON.parse(raw) : {});
      } catch (error) {
        settled = true;
        error.statusCode = 400;
        reject(error);
      }
    });

    req.on("error", error => {
      if (settled) return;
      settled = true;
      reject(error);
    });
  });
}

function extractOpenAiText(payload) {
  if (typeof payload.output_text === "string") return payload.output_text;

  const parts = [];
  for (const item of payload.output || []) {
    for (const content of item.content || []) {
      if (typeof content.text === "string") parts.push(content.text);
    }
  }

  return parts.join("\n").trim();
}

function parseJsonText(text) {
  const trimmed = text.trim();
  const withoutFence = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(withoutFence);
}

function normalizeJudgeCall(call = {}) {
  const verdict = ["in", "out", "unknown"].includes(call.call) ? call.call : "unknown";
  const confidence = Number.isFinite(call.confidence) ? Math.max(0, Math.min(1, call.confidence)) : 0;
  const landing = call.landing || {};
  const x = Number.isFinite(landing.x) ? Math.max(0, Math.min(1, landing.x)) : 0.5;
  const y = Number.isFinite(landing.y) ? Math.max(0, Math.min(1, landing.y)) : 0.5;

  return {
    call: verdict,
    confidence,
    landing: { x, y },
    reasoning: String(call.reasoning || "No explanation returned.").slice(0, 240),
    scoringTeam: ["last_hitter", "opponent", "unknown"].includes(call.scoringTeam)
      ? call.scoringTeam
      : "unknown"
  };
}

function createMockJudgeCall(context = {}) {
  const heuristicCall = context.heuristicCall || {};
  const heuristicCandidate = context.heuristicCandidate || {};
  const hasHeuristicVerdict = heuristicCall.source === "Local tracker" &&
    ["in", "out"].includes(heuristicCall.call);
  const landing = heuristicCall.landing || {
    x: heuristicCandidate.courtX,
    y: heuristicCandidate.courtY
  };

  return normalizeJudgeCall({
    call: hasHeuristicVerdict ? heuristicCall.call : "unknown",
    confidence: hasHeuristicVerdict ? Math.min(Number(heuristicCall.confidence) || 0, 0.75) : 0,
    landing,
    reasoning: hasHeuristicVerdict
      ? "Mock mode copied the local tracker result. No paid model was called."
      : "Mock mode has no local line call to copy. No paid model was called.",
    scoringTeam: "unknown"
  });
}

async function callOpenAiJudge(imageDataUrl, context, { config, fetchImpl }) {
  if (!config.apiKey) {
    const error = new Error("Set OPENAI_API_KEY, or use AI_JUDGE_MODE=mock.");
    error.statusCode = 503;
    throw error;
  }

  if (typeof fetchImpl !== "function") {
    const error = new Error("This server needs Node 18 or newer for built-in fetch.");
    error.statusCode = 500;
    throw error;
  }

  const abortController = new AbortController();
  const timeoutId = setTimeout(() => abortController.abort(), config.requestTimeoutMs);
  let response;
  let payload;
  try {
    response = await fetchImpl(`${config.baseUrl}/responses`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${config.apiKey}`,
        "Content-Type": "application/json"
      },
      signal: abortController.signal,
      body: JSON.stringify({
      model: config.model,
      instructions: [
        "You are a badminton line judge assisting a local scoring app.",
        "Use the image and context to judge the shuttle landing only when visible enough.",
        "If the shuttle, landing point, or court boundaries are unclear, return call unknown.",
        "Coordinates are normalized court coordinates where x is left-to-right and y is top-to-bottom.",
        "Return only the requested JSON shape."
      ].join(" "),
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: JSON.stringify({
                task: "Judge whether the badminton shuttle landing is in or out.",
                context
              })
            },
            {
              type: "input_image",
              image_url: imageDataUrl,
              detail: "low"
            }
          ]
        }
      ],
      max_output_tokens: 350,
      text: {
        format: {
          type: "json_schema",
          name: "badminton_line_call",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              call: {
                type: "string",
                enum: ["in", "out", "unknown"],
                description: "The line call for the shuttle landing."
              },
              confidence: {
                type: "number",
                minimum: 0,
                maximum: 1,
                description: "Confidence in the line call."
              },
              landing: {
                type: "object",
                additionalProperties: false,
                properties: {
                  x: { type: "number", minimum: 0, maximum: 1 },
                  y: { type: "number", minimum: 0, maximum: 1 }
                },
                required: ["x", "y"]
              },
              reasoning: {
                type: "string",
                description: "Brief reason for the call."
              },
              scoringTeam: {
                type: "string",
                enum: ["last_hitter", "opponent", "unknown"],
                description: "Who should receive the point from this call."
              }
            },
            required: ["call", "confidence", "landing", "reasoning", "scoringTeam"]
          }
        }
      }
      })
    });
    payload = await response.json().catch(() => ({}));
  } catch (cause) {
    if (abortController.signal.aborted) {
      const error = new Error("OpenAI request timed out.");
      error.statusCode = 504;
      throw error;
    }
    throw cause;
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    const errorMessage = payload.error?.message || `OpenAI request failed with ${response.status}.`;
    const error = new Error(errorMessage);
    error.statusCode = response.status;
    throw error;
  }

  return normalizeJudgeCall(parseJsonText(extractOpenAiText(payload)));
}

async function handleAiJudge(req, res, dependencies) {
  try {
    const body = await readJsonBody(req);
    const imageDataUrl = String(body.imageDataUrl || "");

    if (!/^data:image\/(?:jpeg|jpg|png|webp);base64,/i.test(imageDataUrl)) {
      sendJson(res, 400, { error: "Send a base64 image data URL from the current video frame." });
      return;
    }

    if (dependencies.config.judgeMode === "disabled") {
      sendJson(res, 503, { error: "The frame judge is disabled." });
      return;
    }

    const call = dependencies.config.judgeMode === "mock"
      ? createMockJudgeCall(body.context || {})
      : await callOpenAiJudge(imageDataUrl, body.context || {}, dependencies);
    sendJson(res, 200, {
      enabled: true,
      mode: dependencies.config.judgeMode,
      model: dependencies.config.model,
      call
    });
  } catch (error) {
    sendJson(res, error.statusCode || 500, { error: error.message || "AI judge failed." });
  }
}

function resolveStaticFilePath(requestPath, rootDir = projectRoot) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(requestPath);
  } catch {
    return { statusCode: 400, error: "Malformed URL encoding." };
  }

  if (decodedPath.includes("\0")) {
    return { statusCode: 400, error: "Malformed path." };
  }

  const relativePath = decodedPath === "/"
    ? "index.html"
    : decodedPath.replace(/^[/\\]+/, "");
  if (!publicFiles.has(relativePath)) {
    return { statusCode: 403, error: "Forbidden" };
  }
  const filePath = path.resolve(rootDir, relativePath);
  const relativeToRoot = path.relative(rootDir, filePath);
  const outsideRoot = relativeToRoot === ".." ||
    relativeToRoot.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativeToRoot);

  if (outsideRoot) return { statusCode: 403, error: "Forbidden" };
  return { statusCode: 200, filePath };
}

function serveStatic(req, res, requestUrl, rootDir) {
  const resolved = resolveStaticFilePath(requestUrl.pathname, rootDir);
  if (resolved.statusCode !== 200) {
    res.writeHead(resolved.statusCode, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(resolved.error);
    return;
  }

  fs.readFile(resolved.filePath, (error, data) => {
    if (error) {
      res.writeHead(error.code === "EACCES" ? 403 : 404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(error.code === "EACCES" ? "Forbidden" : "Not found");
      return;
    }

    res.writeHead(200, { "Content-Type": types[path.extname(resolved.filePath)] || "application/octet-stream" });
    res.end(data);
  });
}

function createAppServer({
  config = createAppConfig(),
  fetchImpl = globalThis.fetch,
  rootDir = projectRoot,
  analysisManager = null
} = {}) {
  const dependencies = { config, fetchImpl, analysisManager };
  return http.createServer((req, res) => {
    let requestUrl;
    try {
      requestUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    } catch {
      sendJson(res, 400, { error: "Malformed request URL." });
      return;
    }

    if (requestUrl.pathname === "/api/ai-config" && req.method === "GET") {
      sendJson(res, 200, {
        enabled: config.enabled,
        mode: config.judgeMode,
        model: config.model
      });
      return;
    }

    if (requestUrl.pathname === "/api/ai-judge" && req.method === "POST") {
      handleAiJudge(req, res, dependencies);
      return;
    }

    if (requestUrl.pathname === "/api/video-analysis/config" && req.method === "GET") {
      sendJson(res, 200, {
        enabled: Boolean(analysisManager),
        engine: "motion-v1",
        maxUploadBytes: config.analysisMaxUploadBytes,
        maxWidth: config.analysisMaxWidth,
        maxFrames: config.analysisMaxFrames,
        localOnly: true
      });
      return;
    }

    if (requestUrl.pathname === "/api/video-analysis/jobs" && req.method === "POST") {
      handleVideoAnalysisUpload(req, res, analysisManager);
      return;
    }

    const analysisJobMatch = requestUrl.pathname.match(/^\/api\/video-analysis\/jobs\/([A-Za-z0-9_-]{1,80})$/);
    if (analysisJobMatch) {
      handleVideoAnalysisJob(req, res, analysisManager, analysisJobMatch[1]);
      return;
    }

    if (requestUrl.pathname.startsWith("/api/")) {
      sendJson(res, 404, { error: "Not found" });
      return;
    }

    serveStatic(req, res, requestUrl, rootDir);
  });
}

if (require.main === module) {
  loadEnvFile(".env.local");
  loadEnvFile(".env");
  const config = createAppConfig();
  const localVisionPython = path.join(projectRoot, ".venv", "bin", "python3");
  const visionConfigured = Boolean(process.env.VISION_PYTHON) || fs.existsSync(localVisionPython);
  const pythonExecutable = defaultPythonExecutable(projectRoot);
  const visionRuntime = visionConfigured
    ? checkPythonVisionRuntime({ rootDir: projectRoot, pythonExecutable })
    : { ready: false, error: "Run npm run setup:vision." };
  const analysisManager = visionRuntime.ready
    ? createVideoAnalysisJobManager({
        runner: createPythonVideoRunner({
          rootDir: projectRoot,
          pythonExecutable
        }),
        maxUploadBytes: config.analysisMaxUploadBytes,
        analysisOptions: {
          maxWidth: config.analysisMaxWidth,
          maxFrames: config.analysisMaxFrames
        }
      })
    : null;
  const server = createAppServer({ config, analysisManager });
  server.once("close", () => {
    analysisManager?.dispose().catch(() => {});
  });
  server.listen(config.port, config.host, () => {
    console.log(`Badminton tracker running at http://${config.host}:${config.port}`);
    console.log(`Frame judge mode: ${config.judgeMode}${config.judgeMode === "live" ? ` (${config.model})` : ""}`);
    console.log(`Video analyzer: ${analysisManager ? "motion-v1 ready" : `disabled (${visionRuntime.error})`}`);
  });
}

module.exports = {
  callOpenAiJudge,
  createAppConfig,
  createAppServer,
  createMockJudgeCall,
  decodeUploadFileName,
  extractOpenAiText,
  loadEnvFile,
  normalizeJudgeCall,
  parseJsonText,
  readJsonBody,
  resolveStaticFilePath
};
