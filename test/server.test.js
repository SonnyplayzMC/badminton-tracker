const assert = require("node:assert/strict");
const { afterEach, describe, it } = require("node:test");

const {
  createAppConfig,
  createAppServer,
  resolveStaticFilePath
} = require("../server");

const openServers = new Set();

afterEach(async () => {
  await Promise.all([...openServers].map(server => new Promise(resolve => server.close(resolve))));
  openServers.clear();
});

async function startServer(options = {}) {
  const server = createAppServer(options);
  openServers.add(server);
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  return `http://127.0.0.1:${address.port}`;
}

describe("static paths", () => {
  it("returns a client error for malformed URL encoding instead of throwing", () => {
    const result = resolveStaticFilePath("/%E0%A4%A", "/tmp/site");

    assert.equal(result.statusCode, 400);
  });

  it("rejects traversal into a sibling with the same path prefix", () => {
    const result = resolveStaticFilePath("/../site-secret/token.txt", "/tmp/site");

    assert.equal(result.statusCode, 403);
  });

  it("never serves secrets or repository metadata", async () => {
    assert.equal(resolveStaticFilePath("/.env.local", "/tmp/site").statusCode, 403);
    assert.equal(resolveStaticFilePath("/.git/config", "/tmp/site").statusCode, 403);

    const baseUrl = await startServer();
    const [envResponse, gitResponse] = await Promise.all([
      fetch(`${baseUrl}/.env.example`),
      fetch(`${baseUrl}/.git/config`)
    ]);

    assert.equal(envResponse.status, 403);
    assert.equal(gitResponse.status, 403);
  });
});

describe("AI judge modes", () => {
  it("defaults to a free local mock when no API key exists", () => {
    const config = createAppConfig({});

    assert.equal(config.judgeMode, "mock");
    assert.equal(config.enabled, true);
    assert.equal(config.model, "local-mock");
  });

  it("fails closed when AI_JUDGE_MODE is misspelled", () => {
    const config = createAppConfig({
      AI_JUDGE_MODE: "moock",
      OPENAI_API_KEY: "test-only-key"
    });

    assert.equal(config.judgeMode, "disabled");
    assert.equal(config.enabled, false);
  });

  it("rejects a non-loopback host while analysis endpoints have no authentication", () => {
    assert.throws(
      () => createAppConfig({ HOST: "0.0.0.0" }),
      /loopback/i
    );
  });

  it("rejects invalid frame payloads without calling an external service", async () => {
    let fetchCalls = 0;
    const baseUrl = await startServer({
      config: createAppConfig({}),
      fetchImpl: async () => {
        fetchCalls += 1;
        throw new Error("should not run");
      }
    });

    const response = await fetch(`${baseUrl}/api/ai-judge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageDataUrl: "not-an-image" })
    });

    assert.equal(response.status, 400);
    assert.equal(fetchCalls, 0);
  });

  it("returns a deterministic mock response without external fetch", async () => {
    let fetchCalls = 0;
    const baseUrl = await startServer({
      config: createAppConfig({}),
      fetchImpl: async () => {
        fetchCalls += 1;
        throw new Error("should not run");
      }
    });

    const response = await fetch(`${baseUrl}/api/ai-judge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        imageDataUrl: "data:image/jpeg;base64,dGVzdA==",
        context: {
          heuristicCall: {
            source: "Local tracker",
            call: "in",
            confidence: 0.82,
            landing: { x: 0.4, y: 0.7 }
          }
        }
      })
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.mode, "mock");
    assert.deepEqual(body.call.landing, { x: 0.4, y: 0.7 });
    assert.equal(body.call.call, "in");
    assert.equal(fetchCalls, 0);
  });

  it("does not let the mock copy a previous mock or live frame review", async () => {
    const baseUrl = await startServer();
    const response = await fetch(`${baseUrl}/api/ai-judge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        imageDataUrl: "data:image/jpeg;base64,dGVzdA==",
        context: {
          heuristicCall: {
            source: "Mock",
            call: "in",
            confidence: 0.75,
            landing: { x: 0.4, y: 0.7 }
          }
        }
      })
    });
    const body = await response.json();

    assert.equal(body.call.call, "unknown");
  });

  it("returns 413 for oversized frames and keeps serving requests", async () => {
    const baseUrl = await startServer();
    const oversizedBody = JSON.stringify({
      imageDataUrl: `data:image/jpeg;base64,${"a".repeat(5 * 1024 * 1024)}`
    });

    const response = await fetch(`${baseUrl}/api/ai-judge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: oversizedBody
    });
    const healthResponse = await fetch(`${baseUrl}/api/ai-config`);

    assert.equal(response.status, 413);
    assert.equal(healthResponse.status, 200);
  });

  it("keeps live API behavior behind a mocked fetch contract", async () => {
    const requests = [];
    const config = createAppConfig({
      AI_JUDGE_MODE: "live",
      OPENAI_API_KEY: "test-only-key",
      OPENAI_MODEL: "gpt-5.5"
    });
    const baseUrl = await startServer({
      config,
      fetchImpl: async (url, options) => {
        requests.push({ url, options });
        return {
          ok: true,
          async json() {
            return {
              output_text: JSON.stringify({
                call: "out",
                confidence: 0.91,
                landing: { x: 1, y: 0.2 },
                reasoning: "Test response",
                scoringTeam: "opponent"
              })
            };
          }
        };
      }
    });

    const configResponse = await fetch(`${baseUrl}/api/ai-config`);
    const publicConfig = await configResponse.json();
    assert.deepEqual(publicConfig, { enabled: true, mode: "live", model: "gpt-5.5" });
    assert.equal(JSON.stringify(publicConfig).includes("test-only-key"), false);

    const response = await fetch(`${baseUrl}/api/ai-judge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageDataUrl: "data:image/jpeg;base64,dGVzdA==", context: {} })
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.mode, "live");
    assert.equal(body.call.call, "out");
    assert.equal(requests.length, 1);
    assert.equal(requests[0].url, "https://api.openai.com/v1/responses");
    assert.equal(JSON.parse(requests[0].options.body).input[0].content[1].detail, "low");
  });

  it("times out a stalled live provider request", { timeout: 1_000 }, async () => {
    const config = createAppConfig({
      AI_JUDGE_MODE: "live",
      OPENAI_API_KEY: "test-only-key",
      OPENAI_TIMEOUT_MS: "20"
    });
    const baseUrl = await startServer({
      config,
      fetchImpl: async (_url, options) => new Promise((resolve, reject) => {
        options.signal?.addEventListener("abort", () => {
          const error = new Error("aborted");
          error.name = "AbortError";
          reject(error);
        }, { once: true });
      })
    });

    const response = await fetch(`${baseUrl}/api/ai-judge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageDataUrl: "data:image/jpeg;base64,dGVzdA==", context: {} })
    });
    const body = await response.json();

    assert.equal(response.status, 504);
    assert.match(body.error, /timed out/i);
  });
});

describe("video analysis API", () => {
  it("streams video bytes into a bounded analysis job and exposes status", async () => {
    const uploads = [];
    const jobs = new Map();
    const analysisManager = {
      async acceptUpload(stream, metadata) {
        const chunks = [];
        for await (const chunk of stream) chunks.push(chunk);
        uploads.push({ bytes: Buffer.concat(chunks).toString("utf8"), metadata });
        const job = {
          id: "job-123",
          status: "queued",
          progress: 0,
          fileName: metadata.fileName
        };
        jobs.set(job.id, job);
        return job;
      },
      getJob(id) {
        return jobs.get(id) || null;
      },
      cancelJob(id) {
        const job = jobs.get(id);
        if (!job) return false;
        job.status = "cancelled";
        return true;
      }
    };
    const baseUrl = await startServer({ analysisManager });

    const response = await fetch(`${baseUrl}/api/video-analysis/jobs`, {
      method: "POST",
      headers: {
        "Content-Type": "video/mp4",
        "Content-Length": "11",
        "X-File-Name": encodeURIComponent("rally one.mp4")
      },
      body: "video-bytes"
    });
    const accepted = await response.json();
    const statusResponse = await fetch(`${baseUrl}/api/video-analysis/jobs/job-123`);
    const status = await statusResponse.json();

    assert.equal(response.status, 202);
    assert.equal(response.headers.get("location"), "/api/video-analysis/jobs/job-123");
    assert.equal(accepted.id, "job-123");
    assert.equal(status.status, "queued");
    assert.equal(uploads[0].bytes, "video-bytes");
    assert.equal(uploads[0].metadata.fileName, "rally one.mp4");
    assert.equal(uploads[0].metadata.contentType, "video/mp4");
  });

  it("returns a stable disabled response when the local analyzer is unavailable", async () => {
    const baseUrl = await startServer({ analysisManager: null });

    const configResponse = await fetch(`${baseUrl}/api/video-analysis/config`);
    const config = await configResponse.json();
    const uploadResponse = await fetch(`${baseUrl}/api/video-analysis/jobs`, {
      method: "POST",
      headers: { "Content-Type": "video/mp4" },
      body: "video"
    });

    assert.equal(config.enabled, false);
    assert.equal(uploadResponse.status, 503);
  });

  it("cancels jobs and rejects malformed job identifiers", async () => {
    const job = { id: "job-123", status: "processing", progress: 0.4 };
    const analysisManager = {
      getJob(id) {
        return id === job.id ? { ...job } : null;
      },
      cancelJob(id) {
        if (id !== job.id) return false;
        job.status = "cancelled";
        return true;
      }
    };
    const baseUrl = await startServer({ analysisManager });

    const cancelResponse = await fetch(`${baseUrl}/api/video-analysis/jobs/job-123`, { method: "DELETE" });
    const cancelled = await cancelResponse.json();
    const malformedResponse = await fetch(`${baseUrl}/api/video-analysis/jobs/%2e%2e%2fsecret`);

    assert.equal(cancelResponse.status, 200);
    assert.equal(cancelled.status, "cancelled");
    assert.equal(malformedResponse.status, 404);
  });
});
