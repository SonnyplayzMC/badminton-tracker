const assert = require("node:assert/strict");
const { describe, it } = require("node:test");

const {
  CAMERA_CONSTRAINTS,
  CameraController,
  createDemoStream,
  describeCameraError,
  requestCameraStream,
  stopStream
} = require("../camera-controller");

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function fakeStream() {
  const track = {
    stopped: false,
    stop() {
      this.stopped = true;
    }
  };
  return {
    track,
    getTracks() {
      return [track];
    }
  };
}

function fakeVideo({ play } = {}) {
  return {
    srcObject: null,
    autoplay: false,
    controls: true,
    loop: true,
    muted: false,
    playsInline: false,
    crossOrigin: "anonymous",
    removeAttribute() {},
    play: play || (() => Promise.resolve())
  };
}

describe("camera errors", () => {
  it("explains insecure pages before inspecting the browser error", () => {
    const result = describeCameraError(new Error("ignored"), false);

    assert.equal(result.code, "insecure-context");
    assert.equal(result.status, "Use localhost");
  });

  it("preserves the browser error name for diagnostics", () => {
    const error = new Error("Permission dismissed");
    error.name = "NotAllowedError";

    const result = describeCameraError(error, true);

    assert.equal(result.code, "permission-denied");
    assert.equal(result.name, "NotAllowedError");
    assert.equal(result.message, "Permission dismissed");
  });
});

describe("camera constraint fallback", () => {
  it("tries progressively simpler constraints", async () => {
    const attempts = [];
    const expected = fakeStream();
    const mediaDevices = {
      async getUserMedia(constraints) {
        attempts.push(constraints);
        if (attempts.length < 3) {
          const error = new Error("Unsupported settings");
          error.name = "OverconstrainedError";
          throw error;
        }
        return expected;
      }
    };

    const stream = await requestCameraStream(mediaDevices);

    assert.equal(stream, expected);
    assert.deepEqual(attempts, CAMERA_CONSTRAINTS.slice(0, 3));
  });

  it("does not repeat a denied permission request", async () => {
    let attempts = 0;
    const mediaDevices = {
      async getUserMedia() {
        attempts += 1;
        const error = new Error("Denied");
        error.name = "NotAllowedError";
        throw error;
      }
    };

    await assert.rejects(requestCameraStream(mediaDevices), { name: "NotAllowedError" });
    assert.equal(attempts, 1);
  });
});

describe("CameraController", () => {
  it("attaches and plays a successful stream before reporting live", async () => {
    const stream = fakeStream();
    const video = fakeVideo();
    const states = [];
    const controller = new CameraController({
      isSecureContext: () => true,
      mediaDevices: { getUserMedia: async () => stream },
      video,
      onState: state => states.push(state.state)
    });

    const result = await controller.start();

    assert.equal(result.ok, true);
    assert.equal(video.srcObject, stream);
    assert.equal(controller.stream, stream);
    assert.deepEqual(states, ["requesting", "live"]);
  });

  it("stops an acquired stream when video playback fails", async () => {
    const stream = fakeStream();
    const playError = new Error("Autoplay failed");
    playError.name = "NotAllowedError";
    const video = fakeVideo({ play: async () => { throw playError; } });
    const controller = new CameraController({
      isSecureContext: () => true,
      mediaDevices: { getUserMedia: async () => stream },
      video
    });

    const result = await controller.start();

    assert.equal(result.ok, false);
    assert.equal(result.error.code, "playback-failed");
    assert.equal(stream.track.stopped, true);
    assert.equal(video.srcObject, null);
    assert.equal(controller.state, "error");
  });

  it("discards a stale stream when a newer Camera click wins", async () => {
    const first = deferred();
    const second = deferred();
    const firstStream = fakeStream();
    const secondStream = fakeStream();
    let call = 0;
    const video = fakeVideo();
    const controller = new CameraController({
      isSecureContext: () => true,
      mediaDevices: {
        getUserMedia() {
          call += 1;
          return call === 1 ? first.promise : second.promise;
        }
      },
      video,
      constraints: [{ video: true, audio: false }]
    });

    const firstStart = controller.start();
    const secondStart = controller.start();
    first.resolve(firstStream);
    assert.deepEqual(await firstStart, { ok: false, stale: true });
    second.resolve(secondStream);
    const result = await secondStart;

    assert.equal(result.ok, true);
    assert.equal(firstStream.track.stopped, true);
    assert.equal(secondStream.track.stopped, false);
    assert.equal(video.srcObject, secondStream);
  });

  it("invalidates a pending request when stopped", async () => {
    const pending = deferred();
    const stream = fakeStream();
    const controller = new CameraController({
      isSecureContext: () => true,
      mediaDevices: { getUserMedia: () => pending.promise },
      video: fakeVideo(),
      constraints: [{ video: true, audio: false }]
    });

    const starting = controller.start();
    controller.stop();
    pending.resolve(stream);

    assert.deepEqual(await starting, { ok: false, stale: true });
    assert.equal(stream.track.stopped, true);
    assert.equal(controller.state, "stopped");
  });

  it("releases an acquired stream immediately while play is still pending", async () => {
    const playPending = deferred();
    const playStarted = deferred();
    const stream = fakeStream();
    const video = fakeVideo({
      play() {
        playStarted.resolve();
        return playPending.promise;
      }
    });
    const controller = new CameraController({
      isSecureContext: () => true,
      mediaDevices: { getUserMedia: async () => stream },
      video
    });

    const starting = controller.start();
    await playStarted.promise;
    controller.stop();

    assert.equal(stream.track.stopped, true);
    assert.equal(video.srcObject, null);
    playPending.resolve();
    assert.deepEqual(await starting, { ok: false, stale: true });
  });

  it("does not clear a stream that the controller does not own", () => {
    const foreignStream = fakeStream();
    const video = fakeVideo();
    video.srcObject = foreignStream;
    const controller = new CameraController({
      isSecureContext: () => true,
      mediaDevices: { getUserMedia: async () => fakeStream() },
      video
    });

    controller.stop();

    assert.equal(video.srcObject, foreignStream);
    assert.equal(foreignStream.track.stopped, false);
  });
});

describe("demo camera", () => {
  it("creates a clearly synthetic stream and releases its animation", () => {
    const stream = fakeStream();
    const labels = [];
    let cancelledAnimation = null;
    const context = {
      beginPath() {},
      clearRect() {},
      fill() {},
      fillRect() {},
      fillText(text) { labels.push(text); },
      lineTo() {},
      moveTo() {},
      stroke() {}
    };
    const canvas = {
      width: 0,
      height: 0,
      getContext: () => context,
      captureStream: fps => {
        assert.equal(fps, 30);
        return stream;
      }
    };

    const result = createDemoStream({
      canvas,
      requestAnimationFrame: () => 17,
      cancelAnimationFrame: id => { cancelledAnimation = id; }
    });

    assert.equal(result, stream);
    assert.equal(canvas.width, 1280);
    assert.equal(canvas.height, 720);
    assert.ok(labels.some(label => label.includes("SYNTHETIC DEMO")));

    stopStream(result);
    assert.equal(cancelledAnimation, 17);
    assert.equal(stream.track.stopped, true);
  });

  it("does not start animation when stream capture fails", () => {
    let scheduledFrames = 0;
    const canvas = {
      getContext: () => ({
        beginPath() {}, clearRect() {}, fill() {}, fillRect() {}, fillText() {},
        lineTo() {}, moveTo() {}, stroke() {}
      }),
      captureStream() {
        throw new Error("capture failed");
      }
    };

    assert.throws(() => createDemoStream({
      canvas,
      requestAnimationFrame: () => { scheduledFrames += 1; return 1; },
      cancelAnimationFrame() {}
    }), /capture failed/);
    assert.equal(scheduledFrames, 0);
  });
});
