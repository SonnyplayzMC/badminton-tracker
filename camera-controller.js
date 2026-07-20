(function attachCameraAccess(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.CameraAccess = api;
})(typeof globalThis === "object" ? globalThis : this, function createCameraAccess() {
  "use strict";

  const CAMERA_CONSTRAINTS = Object.freeze([
    {
      video: {
        facingMode: { ideal: "environment" },
        width: { ideal: 1920 },
        height: { ideal: 1080 },
        frameRate: { ideal: 60, min: 30 }
      },
      audio: false
    },
    {
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        frameRate: { ideal: 60 }
      },
      audio: false
    },
    {
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        frameRate: { ideal: 30 }
      },
      audio: false
    },
    { video: true, audio: false }
  ]);

  function describeCameraError(error, isSecureContext = true) {
    const name = error?.name || "Error";
    const message = error?.message || "";
    const diagnostic = { name, message };

    if (!isSecureContext) {
      return {
        ...diagnostic,
        code: "insecure-context",
        status: "Use localhost",
        title: "Camera locked",
        detail: "Open Vision Lab from localhost or HTTPS."
      };
    }

    if (name === "NotAllowedError" || name === "SecurityError") {
      return {
        ...diagnostic,
        code: "permission-denied",
        status: "Allow camera",
        title: "Camera blocked",
        detail: "Allow camera access in the browser, then press Camera again."
      };
    }

    if (name === "NotFoundError" || name === "DevicesNotFoundError") {
      return {
        ...diagnostic,
        code: "camera-not-found",
        status: "No camera",
        title: "No camera found",
        detail: "Connect or enable a camera. You can still load a recorded clip."
      };
    }

    if (name === "NotReadableError" || name === "TrackStartError") {
      return {
        ...diagnostic,
        code: "camera-busy",
        status: "Camera busy",
        title: "Camera busy",
        detail: "Close other apps using the camera, then try again."
      };
    }

    if (name === "OverconstrainedError" || name === "ConstraintNotSatisfiedError") {
      return {
        ...diagnostic,
        code: "constraints-unavailable",
        status: "Camera mismatch",
        title: "Camera unavailable",
        detail: "The selected camera settings are not available."
      };
    }

    if (name === "UnsupportedError") {
      return {
        ...diagnostic,
        code: "camera-unsupported",
        status: "No camera",
        title: "Camera unavailable",
        detail: "Use a browser with camera support, or load a recorded clip."
      };
    }

    return {
      ...diagnostic,
      code: "camera-error",
      status: "Camera error",
      title: "Camera error",
      detail: "Try the camera again or load a recorded clip."
    };
  }

  function describePlaybackError(error) {
    return {
      code: "playback-failed",
      status: "Playback blocked",
      title: "Camera playback blocked",
      detail: "The camera opened, but video playback was blocked. Press Camera again.",
      name: error?.name || "Error",
      message: error?.message || ""
    };
  }

  function stopStream(stream) {
    if (!stream) return;
    if (typeof stream.stopDemo === "function") stream.stopDemo();
    const tracks = typeof stream.getTracks === "function" ? stream.getTracks() : [];
    tracks.forEach(track => track?.stop?.());
  }

  function createDemoStream({
    canvas,
    requestAnimationFrame = globalThis.requestAnimationFrame,
    cancelAnimationFrame = globalThis.cancelAnimationFrame,
    framesPerSecond = 30
  }) {
    if (!canvas?.getContext || !canvas?.captureStream || typeof requestAnimationFrame !== "function") {
      const error = new Error("This browser cannot create a synthetic camera stream.");
      error.name = "UnsupportedError";
      throw error;
    }

    canvas.width = 1280;
    canvas.height = 720;
    const context = canvas.getContext("2d");
    if (!context) {
      const error = new Error("A 2D canvas is required for the demo stream.");
      error.name = "UnsupportedError";
      throw error;
    }

    let animationId = null;
    let stopped = false;
    let startedAt = null;

    function draw(timestamp) {
      if (stopped) return;
      if (startedAt === null) startedAt = timestamp;
      const elapsed = Math.max(0, timestamp - startedAt) / 1000;
      const phase = (elapsed % 2.4) / 2.4;
      const shuttleX = canvas.width * (0.14 + phase * 0.72);
      const arc = 1 - Math.pow(phase * 2 - 1, 2);
      const shuttleY = canvas.height * (0.7 - arc * 0.48);

      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = "#155c43";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.strokeStyle = "rgba(255, 255, 255, 0.78)";
      context.lineWidth = 5;
      context.beginPath();
      context.moveTo(110, 70);
      context.lineTo(1170, 70);
      context.lineTo(1170, 650);
      context.lineTo(110, 650);
      context.lineTo(110, 70);
      context.moveTo(640, 70);
      context.lineTo(640, 650);
      context.moveTo(110, 360);
      context.lineTo(1170, 360);
      context.stroke();

      context.fillStyle = "#ffffff";
      context.fillRect(shuttleX - 7, shuttleY - 7, 14, 14);
      context.beginPath();
      context.moveTo(shuttleX - 16, shuttleY - 19);
      context.lineTo(shuttleX + 16, shuttleY - 19);
      context.lineTo(shuttleX + 7, shuttleY - 5);
      context.lineTo(shuttleX - 7, shuttleY - 5);
      context.fill();

      context.fillStyle = "rgba(7, 20, 16, 0.82)";
      context.fillRect(24, 24, 330, 54);
      context.fillStyle = "#ffffff";
      context.font = "bold 24px system-ui, sans-serif";
      context.fillText("SYNTHETIC DEMO — NOT REAL EVIDENCE", 42, 59);
      animationId = requestAnimationFrame(draw);
    }

    const stream = canvas.captureStream(framesPerSecond);
    stream.stopDemo = () => {
      if (stopped) return;
      stopped = true;
      if (animationId !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(animationId);
      }
    };
    try {
      draw(0);
    } catch (error) {
      stopStream(stream);
      throw error;
    }
    return stream;
  }

  async function requestCameraStream(mediaDevices, constraints = CAMERA_CONSTRAINTS) {
    if (!mediaDevices?.getUserMedia) {
      const error = new Error("navigator.mediaDevices.getUserMedia is unavailable.");
      error.name = "UnsupportedError";
      throw error;
    }

    let lastError = null;
    for (const attempt of constraints) {
      try {
        return await mediaDevices.getUserMedia.call(mediaDevices, attempt);
      } catch (error) {
        lastError = error;
        if (error?.name === "NotAllowedError" || error?.name === "SecurityError") break;
      }
    }

    throw lastError || new Error("The camera could not be opened.");
  }

  class CameraController {
    constructor({
      isSecureContext = () => true,
      mediaDevices,
      video,
      onState = () => {},
      constraints = CAMERA_CONSTRAINTS
    }) {
      this.isSecureContext = typeof isSecureContext === "function"
        ? isSecureContext
        : () => Boolean(isSecureContext);
      this.mediaDevices = mediaDevices;
      this.video = video;
      this.onState = onState;
      this.constraints = constraints;
      this.state = "idle";
      this.stream = null;
      this.pendingStream = null;
      this.requestId = 0;
    }

    emit(state, extra = {}) {
      this.state = state;
      this.onState({ state, ...extra });
    }

    clearVideo(stream = this.video?.srcObject) {
      if (this.video && (!stream || this.video.srcObject === stream)) {
        this.video.srcObject = null;
      }
    }

    releaseStream() {
      const streams = [...new Set([this.pendingStream, this.stream].filter(Boolean))];
      this.pendingStream = null;
      this.stream = null;
      streams.forEach(stream => {
        stopStream(stream);
        this.clearVideo(stream);
      });
    }

    async start() {
      const requestId = ++this.requestId;
      const secure = Boolean(this.isSecureContext());

      if (!secure) {
        const error = describeCameraError(null, false);
        this.emit("error", { error });
        return { ok: false, error };
      }

      if (!this.mediaDevices?.getUserMedia) {
        const unsupported = new Error("navigator.mediaDevices.getUserMedia is unavailable.");
        unsupported.name = "UnsupportedError";
        const error = describeCameraError(unsupported, true);
        this.emit("error", { error });
        return { ok: false, error };
      }

      this.releaseStream();
      this.emit("requesting");
      let acquiredStream = null;
      let phase = "acquisition";

      try {
        acquiredStream = await requestCameraStream(this.mediaDevices, this.constraints);
        if (requestId !== this.requestId) {
          stopStream(acquiredStream);
          return { ok: false, stale: true };
        }

        this.pendingStream = acquiredStream;
        this.video.srcObject = acquiredStream;
        this.video.removeAttribute?.("crossorigin");
        this.video.crossOrigin = "";
        this.video.removeAttribute?.("src");
        this.video.controls = false;
        this.video.loop = false;
        this.video.muted = true;
        this.video.autoplay = true;
        this.video.playsInline = true;
        phase = "playback";
        await this.video.play();

        if (requestId !== this.requestId) {
          stopStream(acquiredStream);
          this.clearVideo(acquiredStream);
          if (this.pendingStream === acquiredStream) this.pendingStream = null;
          return { ok: false, stale: true };
        }

        this.pendingStream = null;
        this.stream = acquiredStream;
        this.emit("live", { stream: acquiredStream });
        return { ok: true, stream: acquiredStream };
      } catch (cause) {
        if (acquiredStream) {
          stopStream(acquiredStream);
          this.clearVideo(acquiredStream);
          if (this.pendingStream === acquiredStream) this.pendingStream = null;
        }
        if (requestId !== this.requestId) return { ok: false, stale: true };

        const error = phase === "playback"
          ? describePlaybackError(cause)
          : describeCameraError(cause, true);
        this.emit("error", { error });
        return { ok: false, error };
      }
    }

    stop() {
      this.requestId += 1;
      this.releaseStream();
      this.emit("stopped");
    }
  }

  return {
    CAMERA_CONSTRAINTS,
    CameraController,
    createDemoStream,
    describeCameraError,
    describePlaybackError,
    requestCameraStream,
    stopStream
  };
});
