const fs = require("fs");
const path = require("path");
const vm = require("vm");

class SandboxURL extends URL {}
SandboxURL.createObjectURL = () => "blob:self-test";
SandboxURL.revokeObjectURL = () => {};

function createClassList() {
  const values = new Set();
  return {
    add: (...names) => names.forEach(name => values.add(name)),
    remove: (...names) => names.forEach(name => values.delete(name)),
    toggle: (name, force) => {
      const enabled = force === undefined ? !values.has(name) : Boolean(force);
      if (enabled) values.add(name);
      else values.delete(name);
      return enabled;
    },
    contains: name => values.has(name)
  };
}

function createCanvasContext() {
  return {
    beginPath() {},
    arc() {},
    clearRect() {},
    closePath() {},
    drawImage() {},
    fill() {},
    fillRect() {},
    fillText() {},
    lineTo() {},
    moveTo() {},
    quadraticCurveTo() {},
    restore() {},
    save() {},
    setLineDash() {},
    setTransform() {},
    stroke() {},
    getImageData(x, y, width, height) {
      return {
        data: new Uint8ClampedArray(Math.max(1, width * height * 4)),
        width,
        height
      };
    }
  };
}

function createElement(tagName = "div") {
  const context = createCanvasContext();
  return {
    tagName: tagName.toUpperCase(),
    classList: createClassList(),
    dataset: {},
    style: {},
    textContent: "",
    innerHTML: "",
    value: "",
    checked: false,
    disabled: false,
    title: "",
    width: 640,
    height: 360,
    duration: 0,
    currentTime: 0,
    readyState: 0,
    paused: true,
    ended: false,
    videoWidth: 640,
    videoHeight: 360,
    addEventListener() {},
    removeEventListener() {},
    appendChild() {},
    remove() {},
    click() {},
    focus() {},
    pause() {
      this.paused = true;
    },
    play() {
      this.paused = false;
      return Promise.resolve();
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    getAttribute() {
      return null;
    },
    setAttribute() {},
    removeAttribute() {},
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 640, height: 360 };
    },
    getContext() {
      return context;
    },
    toDataURL() {
      return "data:image/jpeg;base64,c2VsZi10ZXN0";
    }
  };
}

const elements = new Map();
const document = {
  body: createElement("body"),
  activeElement: null,
  createElement,
  querySelector(selector) {
    if (!elements.has(selector)) {
      const tagName = selector.includes("Canvas") || selector.includes("canvas") ? "canvas" : "div";
      elements.set(selector, createElement(tagName));
    }
    return elements.get(selector);
  },
  querySelectorAll() {
    return [];
  }
};

const localStorageValues = new Map();
const localStorage = {
  getItem(key) {
    return localStorageValues.has(key) ? localStorageValues.get(key) : null;
  },
  setItem(key, value) {
    localStorageValues.set(key, String(value));
  },
  removeItem(key) {
    localStorageValues.delete(key);
  }
};

const sandbox = {
  console,
  document,
  Uint8Array,
  Uint8ClampedArray,
  Blob,
  Date,
  Math,
  JSON,
  Promise,
  URL: SandboxURL,
  performance: {
    now: () => 10_000
  },
  requestAnimationFrame: () => 0,
  cancelAnimationFrame() {},
  setInterval,
  clearInterval,
  setTimeout,
  clearTimeout,
  fetch: async () => ({
    ok: true,
    json: async () => ({ enabled: false, model: "" })
  }),
  navigator: {},
  localStorage,
  crypto: {
    randomUUID: () => "vision-self-test"
  }
};

sandbox.window = {
  ...sandbox,
  document,
  localStorage,
  devicePixelRatio: 1,
  indexedDB: null,
  MediaRecorder: null,
  addEventListener() {},
  removeEventListener() {}
};
sandbox.globalThis = sandbox;

const scriptPath = path.join(__dirname, "script.js");
const scoringPolicyPath = path.join(__dirname, "scoring-policy.js");
const latestOperationPath = path.join(__dirname, "latest-operation.js");
const source = `${fs.readFileSync(scoringPolicyPath, "utf8")}
${fs.readFileSync(latestOperationPath, "utf8")}
${fs.readFileSync(scriptPath, "utf8")}
runVisionCheck();
globalThis.__visionResult = JSON.parse(JSON.stringify(state.ai.visionCheck.result));`;

vm.runInNewContext(source, sandbox, {
  filename: "script.js",
  timeout: 30_000
});

const result = sandbox.__visionResult;
if (!result?.passed) {
  console.error(JSON.stringify(result, null, 2));
  process.exitCode = 1;
} else {
  console.log(JSON.stringify(result, null, 2));
}
