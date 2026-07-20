const assert = require("node:assert/strict");
const { describe, it } = require("node:test");

const {
  AUTOMATIC_SCORING_ENABLED,
  canCollectValidationFrom,
  canRecordSource,
  isValidationEvidenceReady,
  shouldAutoScoreCall
} = require("../scoring-policy");

function completeEvidence(overrides = {}) {
  return {
    total: 8,
    realClipReady: true,
    realSourceReady: true,
    frameEvidenceReady: true,
    proofQualityReady: true,
    trackProofReady: true,
    diversityReady: true,
    issues: [],
    ...overrides
  };
}

describe("automatic scoring", () => {
  it("is disabled for local, mock, and live frame-review calls", () => {
    assert.equal(AUTOMATIC_SCORING_ENABLED, false);
    for (const source of ["Local tracker", "Mock", "OpenAI"]) {
      assert.equal(shouldAutoScoreCall({ source, tier: "verified", enabledByUser: true }), false);
    }
  });
});

describe("experimental validation evidence", () => {
  it("rejects zero samples, too few samples, and demo-only samples", () => {
    assert.equal(isValidationEvidenceReady(completeEvidence({ total: 0, realClipReady: false })), false);
    assert.equal(isValidationEvidenceReady(completeEvidence({ total: 7 })), false);
    assert.equal(isValidationEvidenceReady(completeEvidence({ realSourceReady: false })), false);
  });

  it("recognizes a complete real-footage evidence package without enabling auto-score", () => {
    assert.equal(isValidationEvidenceReady(completeEvidence()), true);
    assert.equal(shouldAutoScoreCall({ source: "Local tracker", tier: "verified", enabledByUser: true }), false);
  });

  it("never treats the synthetic demo as camera evidence", () => {
    assert.equal(canCollectValidationFrom("demo"), false);
    assert.equal(canRecordSource("demo"), false);
    assert.equal(canCollectValidationFrom("camera"), true);
    assert.equal(canCollectValidationFrom("clip"), true);
    assert.equal(canCollectValidationFrom("review"), true);
    assert.equal(canRecordSource("camera"), true);
  });
});
