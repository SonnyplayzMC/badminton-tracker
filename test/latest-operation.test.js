const assert = require("node:assert/strict");
const { describe, it } = require("node:test");

const { LatestOperation } = require("../latest-operation");

describe("LatestOperation", () => {
  it("aborts an older operation when a newer one starts", () => {
    const guard = new LatestOperation();
    const first = guard.begin("source-a");
    const second = guard.begin("source-b");

    assert.equal(first.signal.aborted, true);
    assert.equal(guard.isCurrent(first, "source-a"), false);
    assert.equal(guard.isCurrent(second, "source-b"), true);
  });

  it("invalidates the current operation when its context changes or is cancelled", () => {
    const guard = new LatestOperation();
    const operation = guard.begin("session-1");

    assert.equal(guard.isCurrent(operation, "session-2"), false);
    guard.cancel();
    assert.equal(operation.signal.aborted, true);
    assert.equal(guard.isCurrent(operation, "session-1"), false);
  });
});
