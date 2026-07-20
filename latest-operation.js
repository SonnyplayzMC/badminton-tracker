(function attachLatestOperation(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.OperationGuard = api;
})(typeof globalThis === "object" ? globalThis : this, function createLatestOperationApi() {
  "use strict";

  class LatestOperation {
    constructor({ AbortControllerClass = globalThis.AbortController } = {}) {
      this.AbortControllerClass = AbortControllerClass;
      this.current = null;
      this.version = 0;
    }

    begin(contextKey = "") {
      this.cancel();
      const controller = new this.AbortControllerClass();
      const operation = {
        version: this.version,
        contextKey: String(contextKey),
        controller,
        signal: controller.signal
      };
      this.current = operation;
      return operation;
    }

    isCurrent(operation, contextKey = operation?.contextKey) {
      return Boolean(
        operation &&
        this.current === operation &&
        !operation.signal.aborted &&
        operation.contextKey === String(contextKey)
      );
    }

    finish(operation) {
      if (this.current === operation) this.current = null;
    }

    cancel() {
      if (this.current && !this.current.signal.aborted) {
        this.current.controller.abort();
      }
      this.current = null;
      this.version += 1;
    }
  }

  return { LatestOperation };
});
