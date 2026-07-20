const assert = require("node:assert/strict");
const { describe, it } = require("node:test");

const {
  findNearestTrackPoint,
  normalizeAnalysisResult,
  trailAtTime
} = require("../video-analyzer.js");

describe("video analyzer client helpers", () => {
  const points = [
    { frame: 0, timeSeconds: 0, normalizedX: 0.1, normalizedY: 0.2, confidence: 0.8 },
    { frame: 1, timeSeconds: 0.04, normalizedX: 0.2, normalizedY: 0.3, confidence: 0.9 },
    { frame: 2, timeSeconds: 0.08, normalizedX: 0.3, normalizedY: 0.4, confidence: 0.7 }
  ];

  it("finds the nearest timestamp only inside the visible tolerance", () => {
    assert.equal(findNearestTrackPoint(points, 0.05, 0.025).frame, 1);
    assert.equal(findNearestTrackPoint(points, 0.2, 0.025), null);
  });

  it("builds a bounded historical trail ending at the current frame", () => {
    assert.deepEqual(trailAtTime(points, 0.08, 2).map(point => point.frame), [1, 2]);
  });

  it("rejects malformed result coordinates instead of drawing them", () => {
    const result = normalizeAnalysisResult({
      schemaVersion: 1,
      engine: "motion-v1",
      source: { fps: 30 },
      tracks: [
        {
          id: 1,
          quality: 0.7,
          points: [
            points[0],
            { frame: 1, timeSeconds: 0.04, normalizedX: 4, normalizedY: 0.2, confidence: 1 }
          ]
        }
      ]
    });

    assert.equal(result.tracks[0].points.length, 1);
  });
});
