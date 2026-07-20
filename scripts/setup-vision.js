const { spawnSync } = require("node:child_process");

function runUv(arguments_) {
  const result = spawnSync("uv", arguments_, {
    cwd: process.cwd(),
    stdio: "inherit",
    shell: false
  });
  if (result.error?.code === "ENOENT") {
    console.error("Install the free uv Python manager first: https://docs.astral.sh/uv/getting-started/installation/");
    process.exit(1);
  }
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

runUv(["venv", "--python", "3.12", ".venv"]);
runUv(["pip", "install", "--python", ".venv/bin/python", "-r", "requirements-vision.txt"]);
console.log("Local vision runtime is ready. Run npm start, then open /analyze.html.");
