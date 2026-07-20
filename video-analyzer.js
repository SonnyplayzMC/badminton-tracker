(function attachVideoAnalyzer(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.BadmintonVideoAnalyzer = api;
  if (root?.document) {
    root.addEventListener("DOMContentLoaded", () => api.mount(root.document));
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function createVideoAnalyzer() {
  "use strict";

  function finiteNumber(value, fallback = 0) {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  }

  function normalizeAnalysisResult(raw) {
    if (!raw || raw.schemaVersion !== 1 || !Array.isArray(raw.tracks)) {
      throw new TypeError("Unsupported video-analysis result.");
    }
    const tracks = raw.tracks.map((track, index) => {
      const seenFrames = new Set();
      const points = (Array.isArray(track.points) ? track.points : [])
        .filter(point => {
          const frame = Number(point?.frame);
          const time = Number(point?.timeSeconds);
          const x = Number(point?.normalizedX);
          const y = Number(point?.normalizedY);
          return Number.isInteger(frame) && frame >= 0 && Number.isFinite(time) && time >= 0 &&
            Number.isFinite(x) && x >= 0 && x <= 1 && Number.isFinite(y) && y >= 0 && y <= 1;
        })
        .sort((left, right) => left.timeSeconds - right.timeSeconds || left.frame - right.frame)
        .filter(point => {
          if (seenFrames.has(point.frame)) return false;
          seenFrames.add(point.frame);
          return true;
        })
        .map(point => ({
          frame: Number(point.frame),
          timeSeconds: Number(point.timeSeconds),
          x: finiteNumber(point.x),
          y: finiteNumber(point.y),
          normalizedX: Number(point.normalizedX),
          normalizedY: Number(point.normalizedY),
          confidence: Math.max(0, Math.min(1, finiteNumber(point.confidence))),
          observed: point.observed !== false
        }));
      return {
        ...track,
        id: track.id ?? index + 1,
        quality: Math.max(0, Math.min(1, finiteNumber(track.quality))),
        points
      };
    }).filter(track => track.points.length);

    return {
      ...raw,
      source: raw.source && typeof raw.source === "object" ? raw.source : {},
      processing: raw.processing && typeof raw.processing === "object" ? raw.processing : {},
      warnings: Array.isArray(raw.warnings) ? raw.warnings.map(String) : [],
      tracks
    };
  }

  function findNearestTrackPoint(points, timeSeconds, toleranceSeconds) {
    if (!Array.isArray(points) || !points.length) return null;
    let low = 0;
    let high = points.length - 1;
    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      if (points[middle].timeSeconds < timeSeconds) low = middle + 1;
      else high = middle - 1;
    }
    const candidates = [points[low], points[low - 1]].filter(Boolean);
    const nearest = candidates.sort((left, right) =>
      Math.abs(left.timeSeconds - timeSeconds) - Math.abs(right.timeSeconds - timeSeconds)
    )[0];
    return nearest && Math.abs(nearest.timeSeconds - timeSeconds) <= toleranceSeconds ? nearest : null;
  }

  function trailAtTime(points, timeSeconds, limit = 14) {
    const history = (Array.isArray(points) ? points : []).filter(point => point.timeSeconds <= timeSeconds);
    return history.slice(-Math.max(1, limit));
  }

  function mount(document) {
    const page = document.querySelector("[data-video-analyzer]");
    if (!page) return;

    const elements = {
      file: document.querySelector("#analysisVideoFile"),
      fileName: document.querySelector("#analysisFileName"),
      analyze: document.querySelector("#analyzeVideo"),
      cancel: document.querySelector("#cancelAnalysis"),
      export: document.querySelector("#exportAnalysis"),
      video: document.querySelector("#analysisVideo"),
      canvas: document.querySelector("#analysisOverlay"),
      stage: document.querySelector("#analysisStage"),
      empty: document.querySelector("#analysisEmpty"),
      status: document.querySelector("#analysisStatus"),
      statusDetail: document.querySelector("#analysisStatusDetail"),
      progress: document.querySelector("#analysisProgress"),
      progressLabel: document.querySelector("#analysisProgressLabel"),
      engine: document.querySelector("#analysisEngine"),
      trackCount: document.querySelector("#analysisTrackCount"),
      pointCount: document.querySelector("#analysisPointCount"),
      processingSpeed: document.querySelector("#analysisProcessingSpeed"),
      videoFacts: document.querySelector("#analysisVideoFacts"),
      warnings: document.querySelector("#analysisWarnings"),
      trackRows: document.querySelector("#analysisTrackRows")
    };
    const state = {
      config: null,
      file: null,
      objectUrl: null,
      jobId: null,
      uploadController: null,
      result: null,
      generation: 0,
      pollTimer: null
    };
    const colors = ["#44f0ca", "#ffba5a", "#d48cff"];

    function setStatus(label, detail, tone = "idle") {
      elements.status.textContent = label;
      elements.status.dataset.tone = tone;
      elements.statusDetail.textContent = detail;
    }

    function updateControls() {
      const busy = Boolean(state.jobId || state.uploadController);
      const tooLarge = Boolean(state.file && state.config && state.file.size > state.config.maxUploadBytes);
      elements.analyze.disabled = !state.file || busy || !state.config?.enabled || tooLarge;
      elements.cancel.disabled = !busy;
      elements.export.disabled = !state.result;
      if (tooLarge) {
        setStatus("File too large", `Choose a video smaller than ${Math.floor(state.config.maxUploadBytes / 1024 / 1024)} MB.`, "error");
      }
    }

    function clearResults() {
      state.result = null;
      elements.engine.textContent = "--";
      elements.trackCount.textContent = "0";
      elements.pointCount.textContent = "0";
      elements.processingSpeed.textContent = "--";
      elements.videoFacts.textContent = "Load and analyze a clip to inspect source resolution and processing speed.";
      elements.warnings.innerHTML = "<li>Results have not been generated.</li>";
      elements.trackRows.innerHTML = '<tr><td colspan="5">No tracks yet.</td></tr>';
      elements.progress.value = 0;
      elements.progressLabel.textContent = "0%";
      updateControls();
    }

    async function cancelActiveJob({ quiet = false } = {}) {
      const jobId = state.jobId;
      const uploadController = state.uploadController;
      state.generation += 1;
      clearTimeout(state.pollTimer);
      state.pollTimer = null;
      state.jobId = null;
      state.uploadController = null;
      uploadController?.abort();
      if (jobId) {
        try {
          await fetch(`/api/video-analysis/jobs/${encodeURIComponent(jobId)}`, { method: "DELETE" });
        } catch {
          // The local process may already be closing.
        }
      }
      if (!quiet) setStatus("Cancelled", "The local worker was asked to stop and its temporary upload will be removed.", "warn");
      updateControls();
    }

    function selectFile(file) {
      cancelActiveJob({ quiet: true });
      clearResults();
      state.file = file || null;
      if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
      state.objectUrl = file ? URL.createObjectURL(file) : null;
      elements.fileName.textContent = file
        ? `${file.name} • ${(file.size / 1024 / 1024).toFixed(1)} MB`
        : "No video selected";
      elements.empty.hidden = Boolean(file);
      if (file) {
        elements.video.src = state.objectUrl;
        elements.video.load();
        setStatus("Ready", "Preview the clip, then run local analysis. The video stays on this computer.", "ready");
      } else {
        elements.video.removeAttribute("src");
        elements.video.load();
        setStatus("Choose a clip", "MP4, MOV, WebM, MKV, M4V, and AVI are accepted.");
      }
      updateControls();
    }

    async function readJsonResponse(response) {
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || `Request failed with ${response.status}.`);
      return body;
    }

    function renderResult(raw) {
      const result = normalizeAnalysisResult(raw);
      state.result = result;
      const points = result.tracks.reduce((sum, track) => sum + track.points.length, 0);
      elements.engine.textContent = result.engine || "unknown";
      elements.trackCount.textContent = String(result.tracks.length);
      elements.pointCount.textContent = String(points);
      elements.processingSpeed.textContent = `${finiteNumber(result.processing.framesPerSecond).toFixed(1)} fps`;
      elements.videoFacts.textContent = [
        `${result.source.width || "?"}×${result.source.height || "?"}`,
        `${finiteNumber(result.source.fps).toFixed(2)} fps source`,
        `${finiteNumber(result.source.durationSeconds).toFixed(1)} seconds`,
        `${result.source.analysisWidth || "?"}×${result.source.analysisHeight || "?"} analysis`
      ].join(" • ");
      elements.warnings.innerHTML = result.warnings.length
        ? result.warnings.map(warning => `<li>${escapeHtml(warning)}</li>`).join("")
        : "<li>No analyzer warnings were returned.</li>";
      elements.trackRows.innerHTML = result.tracks.slice(0, 12).map(track => `
        <tr>
          <td>${escapeHtml(track.id)}</td>
          <td>${track.points.length}</td>
          <td>${(track.quality * 100).toFixed(0)}%</td>
          <td>${finiteNumber(track.startTimeSeconds).toFixed(2)}s</td>
          <td>${finiteNumber(track.endTimeSeconds).toFixed(2)}s</td>
        </tr>
      `).join("") || '<tr><td colspan="5">No trajectory passed the minimum length gate.</td></tr>';
      elements.progress.value = 1;
      elements.progressLabel.textContent = "100%";
      setStatus(
        result.tracks.length ? "Analysis complete" : "No stable track",
        result.tracks.length
          ? "Play or scrub the video to inspect the candidate trajectories. Human verification is required."
          : "The pipeline worked, but no candidate survived the temporal consistency gate.",
        result.tracks.length ? "done" : "warn"
      );
      updateControls();
    }

    async function pollJob(jobId, generation) {
      if (generation !== state.generation || state.jobId !== jobId) return;
      try {
        const job = await readJsonResponse(await fetch(`/api/video-analysis/jobs/${encodeURIComponent(jobId)}`, {
          cache: "no-store"
        }));
        if (generation !== state.generation || state.jobId !== jobId) return;
        const progress = Math.max(0, Math.min(1, finiteNumber(job.progress)));
        elements.progress.value = progress;
        elements.progressLabel.textContent = `${Math.round(progress * 100)}%`;
        if (job.status === "completed") {
          state.jobId = null;
          renderResult(job.result);
          return;
        }
        if (job.status === "failed") throw new Error(job.error || "Video analysis failed.");
        if (job.status === "cancelled") {
          state.jobId = null;
          setStatus("Cancelled", "The local analysis job stopped.", "warn");
          updateControls();
          return;
        }
        const frameDetail = job.totalFrames
          ? ` • ${job.processedFrames || 0}/${job.totalFrames} frames`
          : "";
        setStatus(
          job.status === "queued" ? "Queued" : "Analyzing",
          `${job.status === "queued" ? "Waiting for the local worker" : "Finding bright moving candidates and linking them over time"}${frameDetail}.`,
          "working"
        );
        state.pollTimer = setTimeout(() => pollJob(jobId, generation), 400);
      } catch (error) {
        if (generation !== state.generation) return;
        state.jobId = null;
        setStatus("Analysis failed", error.message, "error");
        updateControls();
      }
    }

    async function startAnalysis() {
      if (!state.file || state.jobId) return;
      const generation = ++state.generation;
      const uploadController = new AbortController();
      state.uploadController = uploadController;
      clearResults();
      setStatus("Uploading locally", "Streaming the clip to the loopback server without base64 expansion.", "working");
      elements.progress.value = 0;
      elements.progressLabel.textContent = "Uploading";
      elements.analyze.disabled = true;
      try {
        const response = await fetch("/api/video-analysis/jobs", {
          method: "POST",
          headers: {
            "Content-Type": state.file.type || "application/octet-stream",
            "X-File-Name": encodeURIComponent(state.file.name)
          },
          body: state.file,
          signal: uploadController.signal
        });
        const job = await readJsonResponse(response);
        if (state.uploadController === uploadController) state.uploadController = null;
        if (generation !== state.generation) {
          await fetch(`/api/video-analysis/jobs/${encodeURIComponent(job.id)}`, { method: "DELETE" }).catch(() => {});
          return;
        }
        state.jobId = job.id;
        updateControls();
        pollJob(job.id, generation);
      } catch (error) {
        if (state.uploadController === uploadController) state.uploadController = null;
        if (generation !== state.generation) return;
        setStatus("Upload failed", error.message, "error");
        updateControls();
      }
    }

    function escapeHtml(value) {
      return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
    }

    function drawOverlay() {
      const canvas = elements.canvas;
      const video = elements.video;
      const context = canvas.getContext("2d");
      if (video.videoWidth && video.videoHeight && (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight)) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }
      context.clearRect(0, 0, canvas.width, canvas.height);
      if (state.result && video.readyState >= 1) {
        const fps = Math.max(1, finiteNumber(state.result.source.fps, 30));
        const tolerance = Math.max(0.04, 1.75 / fps);
        state.result.tracks.slice(0, 3).forEach((track, index) => {
          const point = findNearestTrackPoint(track.points, video.currentTime, tolerance);
          if (!point) return;
          const trail = trailAtTime(track.points, video.currentTime + tolerance, 16);
          context.strokeStyle = colors[index];
          context.lineWidth = Math.max(2, canvas.width / 480);
          context.globalAlpha = index === 0 ? 0.95 : 0.5;
          context.beginPath();
          trail.forEach((trailPoint, trailIndex) => {
            const x = trailPoint.normalizedX * canvas.width;
            const y = trailPoint.normalizedY * canvas.height;
            if (trailIndex === 0) context.moveTo(x, y);
            else context.lineTo(x, y);
          });
          context.stroke();
          context.beginPath();
          context.arc(point.normalizedX * canvas.width, point.normalizedY * canvas.height, Math.max(6, canvas.width / 110), 0, Math.PI * 2);
          context.stroke();
          context.globalAlpha = 1;
        });
      }
      requestAnimationFrame(drawOverlay);
    }

    elements.file.addEventListener("change", () => selectFile(elements.file.files?.[0] || null));
    elements.analyze.addEventListener("click", startAnalysis);
    elements.cancel.addEventListener("click", () => cancelActiveJob());
    elements.export.addEventListener("click", () => {
      if (!state.result) return;
      const blob = new Blob([JSON.stringify(state.result, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${(state.file?.name || "analysis").replace(/\.[^.]+$/, "")}-tracks.json`;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    });
    elements.video.addEventListener("loadedmetadata", () => {
      elements.stage.style.aspectRatio = `${elements.video.videoWidth} / ${elements.video.videoHeight}`;
    });
    window.addEventListener("beforeunload", () => {
      if (state.jobId) {
        fetch(`/api/video-analysis/jobs/${encodeURIComponent(state.jobId)}`, {
          method: "DELETE",
          keepalive: true
        }).catch(() => {});
      }
      if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
    });

    clearResults();
    fetch("/api/video-analysis/config", { cache: "no-store" })
      .then(readJsonResponse)
      .then(config => {
        state.config = config;
        if (!config.enabled) {
          setStatus("Setup required", "Run npm run setup:vision, then restart the app.", "error");
        }
        updateControls();
      })
      .catch(error => setStatus("Analyzer unavailable", error.message, "error"));
    requestAnimationFrame(drawOverlay);
  }

  return {
    findNearestTrackPoint,
    mount,
    normalizeAnalysisResult,
    trailAtTime
  };
});
