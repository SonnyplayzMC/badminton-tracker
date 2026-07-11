const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
loadEnvFile(".env.local");
loadEnvFile(".env");

const port = Number(process.env.PORT || 4173);
const openAiApiKey = process.env.OPENAI_API_KEY || "";
const openAiModel = process.env.OPENAI_MODEL || "gpt-5.5";
const openAiBaseUrl = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

function loadEnvFile(fileName) {
  const envPath = path.join(root, fileName);
  if (!fs.existsSync(envPath)) return;

  const contents = fs.readFileSync(envPath, "utf8");
  contents.split(/\r?\n/).forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;

    const separator = trimmed.indexOf("=");
    if (separator === -1) return;

    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    if (!key || process.env[key] !== undefined) return;

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    process.env[key] = value;
  });
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req, maxBytes = 5 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;

    req.on("data", chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        const error = new Error("Request body is too large.");
        error.statusCode = 413;
        reject(error);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch (error) {
        error.statusCode = 400;
        reject(error);
      }
    });

    req.on("error", reject);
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

function normalizeJudgeCall(call) {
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

async function callOpenAiJudge(imageDataUrl, context) {
  if (!openAiApiKey) {
    const error = new Error("Set OPENAI_API_KEY in .env, .env.local, or your shell environment.");
    error.statusCode = 503;
    throw error;
  }

  if (typeof fetch !== "function") {
    const error = new Error("This server needs Node 18 or newer for built-in fetch.");
    error.statusCode = 500;
    throw error;
  }

  const response = await fetch(`${openAiBaseUrl}/responses`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${openAiApiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: openAiModel,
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

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errorMessage = payload.error?.message || `OpenAI request failed with ${response.status}.`;
    const error = new Error(errorMessage);
    error.statusCode = response.status;
    throw error;
  }

  return normalizeJudgeCall(parseJsonText(extractOpenAiText(payload)));
}

async function handleAiJudge(req, res) {
  try {
    const body = await readJsonBody(req);
    const imageDataUrl = String(body.imageDataUrl || "");

    if (!/^data:image\/(?:jpeg|jpg|png|webp);base64,/i.test(imageDataUrl)) {
      sendJson(res, 400, { error: "Send a base64 image data URL from the current video frame." });
      return;
    }

    const call = await callOpenAiJudge(imageDataUrl, body.context || {});
    sendJson(res, 200, { enabled: true, model: openAiModel, call });
  } catch (error) {
    sendJson(res, error.statusCode || 500, { error: error.message || "AI judge failed." });
  }
}

function serveStatic(req, res, requestUrl) {
  const urlPath = decodeURIComponent(requestUrl.pathname);
  const filePath = path.resolve(root, urlPath === "/" ? "index.html" : `.${urlPath}`);

  if (!filePath.startsWith(root)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    res.writeHead(200, { "Content-Type": types[path.extname(filePath)] || "application/octet-stream" });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);

  if (requestUrl.pathname === "/api/ai-config" && req.method === "GET") {
    sendJson(res, 200, { enabled: Boolean(openAiApiKey), model: openAiModel });
    return;
  }

  if (requestUrl.pathname === "/api/ai-judge" && req.method === "POST") {
    handleAiJudge(req, res);
    return;
  }

  if (requestUrl.pathname.startsWith("/api/")) {
    sendJson(res, 404, { error: "Not found" });
    return;
  }

  serveStatic(req, res, requestUrl);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Badminton tracker running at http://127.0.0.1:${port}`);
});
