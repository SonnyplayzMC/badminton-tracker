(function attachScoringPolicy(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ScoringPolicy = api;
})(typeof globalThis === "object" ? globalThis : this, function createScoringPolicy() {
  "use strict";

  // Real line-judge accuracy has not been established on held-out footage.
  const AUTOMATIC_SCORING_ENABLED = false;

  function isValidationEvidenceReady(evidence = {}) {
    return Boolean(
      Number(evidence.total) >= 8 &&
      evidence.realClipReady === true &&
      evidence.realSourceReady === true &&
      evidence.frameEvidenceReady === true &&
      evidence.proofQualityReady === true &&
      evidence.trackProofReady === true &&
      evidence.diversityReady === true &&
      Array.isArray(evidence.issues) &&
      evidence.issues.length === 0
    );
  }

  function shouldAutoScoreCall() {
    return false;
  }

  function canCollectValidationFrom(sourceMode) {
    return sourceMode === "camera" || sourceMode === "clip" || sourceMode === "review";
  }

  function canRecordSource(sourceMode) {
    return sourceMode === "camera";
  }

  return {
    AUTOMATIC_SCORING_ENABLED,
    canCollectValidationFrom,
    canRecordSource,
    isValidationEvidenceReady,
    shouldAutoScoreCall
  };
});
