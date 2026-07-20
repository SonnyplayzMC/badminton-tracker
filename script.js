const challengeLimit = 2;

const state = {
  score: [0, 0],
  server: 0,
  mode: "singles",
  declaredSide: "right",
  serveCheck: false,
  nearSide: true,
  log: [],
  history: [],
  match: {
    recording: false,
    recorder: null,
    chunks: [],
    startedAt: 0,
    elapsed: 0,
    timerId: null,
    events: [],
    recordingBlob: null,
    recordingUrl: "",
    sourceUrl: "",
    sourceMode: "none",
    sessionId: "",
    startedIso: "",
    replayEnd: null,
    broadcastOverlay: true,
    broadcastCanvas: null,
    broadcastStream: null,
    broadcastAnimationId: null,
    recordingMode: "raw",
    highlightQueue: [],
    highlightIndex: -1,
    highlightPlaying: false,
    highlightTimerId: null,
    library: [],
    libraryLoading: false,
    libraryMessage: "",
    challenges: [challengeLimit, challengeLimit],
    challengePending: null
  },
  ai: {
    autoScore: false,
    teamANearSide: true,
    review: {
      analyzeAfterSeek: false,
      lastAnalyzedVideoTime: null,
      frameAnalysis: false,
      lastVerdict: null
    },
    lastHitter: 0,
    tracking: false,
    calibrating: false,
    selectingDistraction: false,
    calibration: [],
    calibrationQuality: null,
    calibrationIssue: "",
    lastFrame: null,
    priorFrame: null,
    staticBrightMap: null,
    staticBrightWidth: 0,
    staticBrightHeight: 0,
    learnedBrightMask: null,
    learnedBrightWidth: 0,
    learnedBrightHeight: 0,
    distractionZones: [],
    falseTargetCooldowns: [],
    venue: {
      name: "Home court",
      savedAt: "",
      lightLearning: false,
      lightLearningProgress: 0,
      learnedLightPixels: 0,
      validationHotspots: [],
      message: ""
    },
    lastCandidate: null,
    trail: [],
    motionModel: {
      vx: 0,
      vy: 0,
      ax: 0,
      ay: 0,
      confidence: 0,
      uncertainty: 0.12,
      lastUpdatedAt: 0,
      mode: "searching"
    },
    identity: {
      confidence: 0,
      ambiguous: false,
      margin: 0,
      switchHolds: 0,
      runnerUp: null
    },
    acquisitionProof: {
      pending: null,
      streak: 0,
      rejectedFlashes: 0
    },
    rejectionAudit: {
      acquisitionFlash: 0,
      compactGlare: 0,
      courtLineTape: 0,
      netTape: 0,
      operatorFalseTarget: 0,
      playerBody: 0,
      playerGear: 0,
      racketSweep: 0,
      smoothLightBlob: 0,
      validationHotspot: 0,
      reacquisitionPath: 0,
      uniformLightStreak: 0
    },
    players: {
      zones: [
        { team: 0, confidence: 0, motionPixels: 0, displayX: 0.5, displayY: 0.75, courtX: 0.5, courtY: 0.75, radiusX: 0.18, radiusY: 0.18, lastUpdatedAt: 0 },
        { team: 1, confidence: 0, motionPixels: 0, displayX: 0.5, displayY: 0.25, courtX: 0.5, courtY: 0.25, radiusX: 0.18, radiusY: 0.18, lastUpdatedAt: 0 }
      ],
      lastAttribution: { team: 0, source: "manual", confidence: 0 }
    },
    searchRegion: {
      mode: "full",
      startX: 0.5,
      startY: 0.5,
      endX: 0.5,
      endY: 0.5,
      radius: 1,
      coverage: 1
    },
    selectingBirdie: false,
    birdieProfile: null,
    trackQuality: 0,
    candidateStreak: 0,
    sceneHoldUntil: 0,
    frameStats: {
      meanBrightness: 0,
      motionRatio: 0,
      strongMotionRatio: 0,
      stable: true,
      exposure: "Waiting",
      fps: 0,
      temporalReady: false,
      ghostRatio: 0,
      lastFrameAt: 0,
      uiUpdatedAt: 0
    },
    visionCheck: {
      running: false,
      result: null
    },
  validation: {
    samples: [],
    correctingMissedBirdie: false,
    message: ""
  },
    rally: {
      shots: 0,
      startedAt: 0,
      lastCrossingAt: 0,
      peakSpeed: 0,
      flightPoints: [],
      lastContactAt: 0,
      shotMix: {},
      shotLog: []
    },
    stableSince: 0,
    wasMoving: false,
    missedFrames: 0,
    maxSpeed: 0,
    lastCall: null,
    lastCallAt: 0,
    evidenceFrames: [],
    lastEvidenceAt: 0,
    stream: null,
    animationId: null,
    animationKind: "none",
    openAi: {
      enabled: false,
      mode: "disabled",
      model: "",
      judging: false
    }
  }
};

const els = {
  teamNames: [document.querySelector("#teamAName"), document.querySelector("#teamBName")],
  teams: [document.querySelector("#teamA"), document.querySelector("#teamB")],
  scores: [document.querySelector("#scoreA"), document.querySelector("#scoreB")],
  serverLabel: document.querySelector("#serverLabel"),
  serveSideLabel: document.querySelector("#serveSideLabel"),
  matchPointLabel: document.querySelector("#matchPointLabel"),
  serveSideHint: document.querySelector("#serveSideHint"),
  lineResult: document.querySelector("#lineResult"),
  landingMarker: document.querySelector("#landingMarker"),
  court: document.querySelector("#court"),
  log: document.querySelector("#log"),
  ruleCards: document.querySelector("#ruleCards"),
  serveCheck: document.querySelector("#serveCheck"),
  nearSide: document.querySelector("#nearSide"),
  faultType: document.querySelector("#faultType"),
  videoStage: document.querySelector("#videoStage"),
  cameraFeed: document.querySelector("#cameraFeed"),
  visionCanvas: document.querySelector("#visionCanvas"),
  videoEmpty: document.querySelector("#videoEmpty"),
  startCamera: document.querySelector("#startCamera"),
  startDemoCamera: document.querySelector("#startDemoCamera"),
  clipButton: document.querySelector(".file-button"),
  videoFile: document.querySelector("#videoFile"),
  videoUrl: document.querySelector("#videoUrl"),
  loadVideoUrl: document.querySelector("#loadVideoUrl"),
  clipSourceHint: document.querySelector("#clipSourceHint"),
  toggleTracking: document.querySelector("#toggleTracking"),
  calibrateCourt: document.querySelector("#calibrateCourt"),
  clearCalibration: document.querySelector("#clearCalibration"),
  maskDistraction: document.querySelector("#maskDistraction"),
  maskCurrentTarget: document.querySelector("#maskCurrentTarget"),
  undoDistraction: document.querySelector("#undoDistraction"),
  venueName: document.querySelector("#venueName"),
  setupQuality: document.querySelector("#setupQuality"),
  setupHint: document.querySelector("#setupHint"),
  scanLights: document.querySelector("#scanLights"),
  saveSetup: document.querySelector("#saveSetup"),
  loadSetup: document.querySelector("#loadSetup"),
  clearSavedSetup: document.querySelector("#clearSavedSetup"),
  lockBirdie: document.querySelector("#lockBirdie"),
  birdieLockStatus: document.querySelector("#birdieLockStatus"),
  birdieTrackingHint: document.querySelector("#birdieTrackingHint"),
  birdieTrackQuality: document.querySelector("#birdieTrackQuality"),
  birdieProof: document.querySelector("#birdieProof"),
  trackingState: document.querySelector("#trackingState"),
  identityState: document.querySelector("#identityState"),
  playerZones: document.querySelector("#playerZones"),
  shuttleShape: document.querySelector("#shuttleShape"),
  shuttleCondition: document.querySelector("#shuttleCondition"),
  falsePositiveAudit: document.querySelector("#falsePositiveAudit"),
  cameraStability: document.querySelector("#cameraStability"),
  cameraExposure: document.querySelector("#cameraExposure"),
  cameraFps: document.querySelector("#cameraFps"),
  temporalFilter: document.querySelector("#temporalFilter"),
  searchArea: document.querySelector("#searchArea"),
  smartCourtReadiness: document.querySelector("#smartCourtReadiness"),
  visionCheck: document.querySelector("#visionCheck"),
  visionCheckStatus: document.querySelector("#visionCheckStatus"),
  validationGrade: document.querySelector("#validationGrade"),
  validationStatus: document.querySelector("#validationStatus"),
  validationSamples: document.querySelector("#validationSamples"),
  validationRealSamples: document.querySelector("#validationRealSamples"),
  validationFrameEvidence: document.querySelector("#validationFrameEvidence"),
  validationProofQuality: document.querySelector("#validationProofQuality"),
  validationTrackProof: document.querySelector("#validationTrackProof"),
  validationDiversity: document.querySelector("#validationDiversity"),
  validationProofGates: document.querySelector("#validationProofGates"),
  validationHitRate: document.querySelector("#validationHitRate"),
  validationFalseTargets: document.querySelector("#validationFalseTargets"),
  validationMisses: document.querySelector("#validationMisses"),
  validationWornSamples: document.querySelector("#validationWornSamples"),
  validationRecommendations: document.querySelector("#validationRecommendations"),
  validationSampleLog: document.querySelector("#validationSampleLog"),
  validationConditionTagHint: document.querySelector("#validationConditionTagHint"),
  tagMissingFeather: document.querySelector("#tagMissingFeather"),
  tagRuffledFeathers: document.querySelector("#tagRuffledFeathers"),
  reviewStepBack: document.querySelector("#reviewStepBack"),
  reviewAnalyzeFrame: document.querySelector("#reviewAnalyzeFrame"),
  reviewUseSuggestion: document.querySelector("#reviewUseSuggestion"),
  reviewPlayPause: document.querySelector("#reviewPlayPause"),
  reviewStepForward: document.querySelector("#reviewStepForward"),
  reviewSpeed: document.querySelector("#reviewSpeed"),
  reviewFrameTime: document.querySelector("#reviewFrameTime"),
  reviewFrameVerdict: document.querySelector("#reviewFrameVerdict"),
  validateBirdieTracked: document.querySelector("#validateBirdieTracked"),
  validateMissedBirdie: document.querySelector("#validateMissedBirdie"),
  correctMissedBirdie: document.querySelector("#correctMissedBirdie"),
  validateFalseLight: document.querySelector("#validateFalseLight"),
  validateFalseGear: document.querySelector("#validateFalseGear"),
  maskValidationTargets: document.querySelector("#maskValidationTargets"),
  exportValidation: document.querySelector("#exportValidation"),
  clearValidation: document.querySelector("#clearValidation"),
  recordMatch: document.querySelector("#recordMatch"),
  stopRecording: document.querySelector("#stopRecording"),
  replayLast: document.querySelector("#replayLast"),
  downloadRecording: document.querySelector("#downloadRecording"),
  exportMatch: document.querySelector("#exportMatch"),
  saveMatch: document.querySelector("#saveMatch"),
  highlightReel: document.querySelector("#highlightReel"),
  broadcastOverlay: document.querySelector("#broadcastOverlay"),
  productionMode: document.querySelector("#productionMode"),
  recordingStatus: document.querySelector("#recordingStatus"),
  recordingTimer: document.querySelector("#recordingTimer"),
  matchTimeline: document.querySelector("#matchTimeline"),
  matchTimelineMarkers: document.querySelector("#matchTimelineMarkers"),
  matchTimelineCursor: document.querySelector("#matchTimelineCursor"),
  matchEvents: document.querySelector("#matchEvents"),
  sessionPoints: document.querySelector("#sessionPoints"),
  sessionCalls: document.querySelector("#sessionCalls"),
  sessionHighlights: document.querySelector("#sessionHighlights"),
  sessionPace: document.querySelector("#sessionPace"),
  sessionShots: document.querySelector("#sessionShots"),
  sessionLongestRally: document.querySelector("#sessionLongestRally"),
  sessionFastestShot: document.querySelector("#sessionFastestShot"),
  sessionTopShot: document.querySelector("#sessionTopShot"),
  sessionAvgRally: document.querySelector("#sessionAvgRally"),
  shotMix: document.querySelector("#shotMix"),
  matchLibrary: document.querySelector("#matchLibrary"),
  libraryStatus: document.querySelector("#libraryStatus"),
  landingHistory: document.querySelector("#landingHistory"),
  aiStatus: document.querySelector("#aiStatus"),
  aiCall: document.querySelector("#aiCall"),
  aiConfidence: document.querySelector("#aiConfidence"),
  aiLanding: document.querySelector("#aiLanding"),
  callReview: document.querySelector("#callReview"),
  reviewTier: document.querySelector("#reviewTier"),
  reviewVerdict: document.querySelector("#reviewVerdict"),
  reviewReason: document.querySelector("#reviewReason"),
  callEvidencePackage: document.querySelector("#callEvidencePackage"),
  evidenceBefore: document.querySelector("#evidenceBefore"),
  evidenceImpact: document.querySelector("#evidenceImpact"),
  evidenceAfter: document.querySelector("#evidenceAfter"),
  acceptAiCall: document.querySelector("#acceptAiCall"),
  overturnAiCall: document.querySelector("#overturnAiCall"),
  replayAiCall: document.querySelector("#replayAiCall"),
  dismissAiCall: document.querySelector("#dismissAiCall"),
  challengeAiA: document.querySelector("#challengeAiA"),
  challengeAiB: document.querySelector("#challengeAiB"),
  challengeStatus: document.querySelector("#challengeStatus"),
  autoScoreAi: document.querySelector("#autoScoreAi"),
  teamANearSide: document.querySelector("#teamANearSide"),
  applyAiCall: document.querySelector("#applyAiCall"),
  clearAiCall: document.querySelector("#clearAiCall"),
  askOpenAi: document.querySelector("#askOpenAi")
};

const hasAi = Boolean(
  els.videoStage &&
  els.cameraFeed &&
  els.visionCanvas &&
  els.aiStatus &&
  els.aiCall &&
  els.applyAiCall
);

const cameraController = hasAi && globalThis.CameraAccess?.CameraController
  ? new globalThis.CameraAccess.CameraController({
      isSecureContext: () => window.isSecureContext,
      mediaDevices: navigator.mediaDevices,
      video: els.cameraFeed
    })
  : null;
const scoringPolicy = globalThis.ScoringPolicy;
const sourceOperations = new globalThis.OperationGuard.LatestOperation();
const frameReviewOperations = new globalThis.OperationGuard.LatestOperation();

const shortServiceY = 0.354;
const doublesLongServiceY = 0.076;
const singlesSideline = 0.087;
const center = 0.5;
const analysisCanvas = document.createElement("canvas");
const analysisCtx = analysisCanvas.getContext("2d", { willReadFrequently: true });
const evidenceCanvas = document.createElement("canvas");
const evidenceCtx = evidenceCanvas.getContext("2d");
const defaultLineResult = "<strong>Awaiting landing mark</strong><span>Normal rallies use the full legal court. Serve checks use the correct diagonal service box.</span>";
const calibrationLabels = ["TL", "TR", "BR", "BL"];
const venueSetupStorageKey = "badminton-tracker-venue-v1";
const matchDatabaseName = "badminton-tracker-library";
const matchDatabaseVersion = 1;
const matchStoreName = "matches";

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function teamName(index) {
  return els.teamNames[index].value.trim() || `Team ${index === 0 ? "A" : "B"}`;
}

function otherTeam(index) {
  return index === 0 ? 1 : 0;
}

function correctServeSide() {
  return state.score[state.server] % 2 === 0 ? "right" : "left";
}

function receiverSide() {
  return correctServeSide() === "right" ? "left" : "right";
}

function cloneState() {
  return {
    score: [...state.score],
    server: state.server,
    mode: state.mode,
    declaredSide: state.declaredSide,
    serveCheck: state.serveCheck,
    nearSide: state.nearSide,
    log: [...state.log],
    matchEvents: state.match.events.map(event => ({
      ...event,
      score: Array.isArray(event.score) ? [...event.score] : [...state.score]
    })),
    challenges: [...state.match.challenges],
    challengePending: state.match.challengePending ? { ...state.match.challengePending } : null,
    ai: {
      autoScore: state.ai.autoScore,
      teamANearSide: state.ai.teamANearSide,
      lastHitter: state.ai.lastHitter
    }
  };
}

function restore(snapshot) {
  state.score = [...snapshot.score];
  state.server = snapshot.server;
  state.mode = snapshot.mode;
  state.declaredSide = snapshot.declaredSide;
  state.serveCheck = snapshot.serveCheck;
  state.nearSide = snapshot.nearSide;
  state.log = [...snapshot.log];
  if (snapshot.matchEvents) {
    state.match.events = snapshot.matchEvents.map(event => ({
      ...event,
      score: Array.isArray(event.score) ? [...event.score] : [...snapshot.score]
    }));
  }
  state.match.challenges = Array.isArray(snapshot.challenges)
    ? sanitizeChallengeRemaining(snapshot.challenges)
    : [challengeLimit, challengeLimit];
  state.match.challengePending = snapshot.challengePending ? { ...snapshot.challengePending } : null;
  state.ai.autoScore = snapshot.ai?.autoScore ?? state.ai.autoScore;
  state.ai.teamANearSide = snapshot.ai?.teamANearSide ?? state.ai.teamANearSide;
  state.ai.lastHitter = snapshot.ai?.lastHitter ?? state.ai.lastHitter;
  syncControls();
  render();
  renderMatchStudio();
}

function pushHistory() {
  state.history.push(cloneState());
  if (state.history.length > 40) state.history.shift();
}

function isGameOver() {
  const high = Math.max(state.score[0], state.score[1]);
  const low = Math.min(state.score[0], state.score[1]);
  return high >= 21 && (high - low >= 2 || high === 30);
}

function winnerText() {
  if (!isGameOver()) return "";
  return state.score[0] > state.score[1] ? teamName(0) : teamName(1);
}

function finishCurrentRally() {
  const time = currentMatchTime();
  const summary = {
    shots: state.ai.rally.shots,
    duration: state.ai.rally.startedAt ? Math.max(0, time - state.ai.rally.startedAt) : 0,
    peakSpeed: state.ai.rally.peakSpeed,
    shotMix: { ...state.ai.rally.shotMix },
    shotsDetail: state.ai.rally.shotLog.map(shot => ({ ...shot }))
  };
  state.ai.rally.shots = 0;
  state.ai.rally.startedAt = 0;
  state.ai.rally.lastCrossingAt = 0;
  state.ai.rally.peakSpeed = 0;
  state.ai.rally.flightPoints = [];
  state.ai.rally.lastContactAt = 0;
  state.ai.rally.shotMix = {};
  state.ai.rally.shotLog = [];
  return summary;
}

function addPoint(winner, reason = "won the rally", eventType = "point") {
  if (isGameOver()) return;
  const rally = finishCurrentRally();
  pushHistory();
  state.score[winner] += 1;
  state.server = winner;
  state.log.unshift(`${teamName(winner)} ${reason}. Score ${state.score[0]}-${state.score[1]}.`);
  recordMatchEvent(eventType, `${teamName(winner)} point`, reason, {
    winner,
    rallyShots: rally.shots,
    rallyDuration: Number(rally.duration.toFixed(3)),
    peakSpeed: Number(rally.peakSpeed.toFixed(3)),
    rallyShotMix: rally.shotMix,
    rallyShotsDetail: rally.shotsDetail
  });
  if (isGameOver()) {
    state.log.unshift(`${winnerText()} wins the game ${state.score[0]}-${state.score[1]}.`);
    recordMatchEvent("match", `${winnerText()} wins`, `Final game score ${state.score[0]}-${state.score[1]}.`);
  }
  render();
}

function addFault(team) {
  const other = otherTeam(team);
  addPoint(other, `gets the point after ${teamName(team)} committed a ${els.faultType.value}`, "fault");
}

function inNormalCourt(x, y) {
  const insideLength = y >= 0 && y <= 1;
  const insideWidth = state.mode === "singles"
    ? x >= singlesSideline && x <= 1 - singlesSideline
    : x >= 0 && x <= 1;
  return insideLength && insideWidth;
}

function inServiceCourt(x, y) {
  const targetNear = !state.nearSide;
  const inTargetHalf = targetNear ? y >= center : y <= center;
  if (!inTargetHalf) return false;

  const side = receiverSide();
  const inDiagonalSide = side === "right" ? x >= center : x <= center;
  const inWidth = state.mode === "singles"
    ? x >= singlesSideline && x <= 1 - singlesSideline
    : x >= 0 && x <= 1;

  if (!inDiagonalSide || !inWidth) return false;

  if (targetNear) {
    const beyondShortService = y >= 1 - shortServiceY;
    const insideLongService = state.mode === "doubles" ? y <= 1 - doublesLongServiceY : y <= 1;
    return beyondShortService && insideLongService;
  }

  const beyondShortService = y <= shortServiceY;
  const insideLongService = state.mode === "doubles" ? y >= doublesLongServiceY : y >= 0;
  return beyondShortService && insideLongService;
}

function activeLandingBox() {
  const widthMin = state.mode === "singles" ? singlesSideline : 0;
  const widthMax = state.mode === "singles" ? 1 - singlesSideline : 1;

  if (!state.serveCheck) {
    return {
      xMin: widthMin,
      xMax: widthMax,
      yMin: 0,
      yMax: 1,
      labels: {
        xMin: "left sideline",
        xMax: "right sideline",
        yMin: "far back line",
        yMax: "near back line"
      }
    };
  }

  const targetNear = !state.nearSide;
  const side = receiverSide();
  const xMin = side === "right" ? center : widthMin;
  const xMax = side === "right" ? widthMax : center;
  const yMin = targetNear
    ? 1 - shortServiceY
    : state.mode === "doubles" ? doublesLongServiceY : 0;
  const yMax = targetNear
    ? state.mode === "doubles" ? 1 - doublesLongServiceY : 1
    : shortServiceY;

  return {
    xMin,
    xMax,
    yMin,
    yMax,
    labels: {
      xMin: side === "right" ? "center service line" : "left sideline",
      xMax: side === "right" ? "right sideline" : "center service line",
      yMin: targetNear ? "short service line" : state.mode === "doubles" ? "doubles long service line" : "far back line",
      yMax: targetNear ? state.mode === "doubles" ? "doubles long service line" : "near back line" : "short service line"
    }
  };
}

function signedBoundaryDistance(value, min, max) {
  if (value < min) return { distance: value - min, edge: "min" };
  if (value > max) return { distance: max - value, edge: "max" };
  const minDistance = value - min;
  const maxDistance = max - value;
  return minDistance <= maxDistance
    ? { distance: minDistance, edge: "min" }
    : { distance: maxDistance, edge: "max" };
}

function landingLineDiagnostics(x, y) {
  const box = activeLandingBox();
  const xDistance = signedBoundaryDistance(x, box.xMin, box.xMax);
  const yDistance = signedBoundaryDistance(y, box.yMin, box.yMax);
  const nearestAxis = Math.abs(xDistance.distance) <= Math.abs(yDistance.distance) ? "x" : "y";
  const nearest = nearestAxis === "x" ? xDistance : yDistance;
  const labelKey = `${nearestAxis}${nearest.edge === "min" ? "Min" : "Max"}`;
  const lineMargin = nearest.distance;
  const absoluteMargin = Math.abs(lineMargin);

  return {
    lineMargin,
    absoluteMargin,
    lineMarginPercent: Number((absoluteMargin * 100).toFixed(2)),
    nearestLine: box.labels[labelKey],
    closeLine: absoluteMargin < 0.025,
    box
  };
}

function courtLineProximity(courtX, courtY) {
  const lines = [
    { axis: "x", value: 0, label: "left doubles sideline" },
    { axis: "x", value: 1, label: "right doubles sideline" },
    { axis: "x", value: singlesSideline, label: "left singles sideline" },
    { axis: "x", value: 1 - singlesSideline, label: "right singles sideline" },
    { axis: "x", value: center, label: "center service line" },
    { axis: "y", value: 0, label: "far back line" },
    { axis: "y", value: 1, label: "near back line" },
    { axis: "y", value: shortServiceY, label: "far short service line" },
    { axis: "y", value: 1 - shortServiceY, label: "near short service line" },
    { axis: "y", value: doublesLongServiceY, label: "far doubles long service line" },
    { axis: "y", value: 1 - doublesLongServiceY, label: "near doubles long service line" }
  ];
  let nearest = { distance: Infinity, label: "court line", axis: "" };
  lines.forEach(line => {
    const distance = Math.abs((line.axis === "x" ? courtX : courtY) - line.value);
    if (distance < nearest.distance) {
      nearest = { ...line, distance };
    }
  });
  return {
    distance: nearest.distance,
    nearestLine: nearest.label,
    axis: nearest.axis,
    nearLine: nearest.distance <= 0.022,
    onLine: nearest.distance <= 0.01,
    influence: clamp((0.028 - nearest.distance) / 0.028)
  };
}

function netTapeProximity(courtY) {
  const distance = Math.abs(courtY - center);
  return {
    distance,
    nearNet: distance <= 0.028,
    onNet: distance <= 0.012,
    influence: clamp((0.04 - distance) / 0.04)
  };
}

function landingVerdict(x, y) {
  const isIn = state.serveCheck ? inServiceCourt(x, y) : inNormalCourt(x, y);
  const line = landingLineDiagnostics(x, y);
  const modeText = state.serveCheck
    ? `Serve must land diagonally in the ${receiverSide()} service court.`
    : `${state.mode === "singles" ? "Singles" : "Doubles"} rally boundary is active.`;
  return { isIn, modeText, ...line };
}

function placeLandingMarker(x, y) {
  els.landingMarker.style.left = `${clamp(x) * 100}%`;
  els.landingMarker.style.top = `${clamp(y) * 100}%`;
  els.landingMarker.classList.remove("hidden");
}

function renderLandingResult(x, y, source = "Marked") {
  const verdict = landingVerdict(x, y);
  const xText = `${Math.round(x * 100)}%`;
  const yText = `${Math.round(y * 100)}%`;
  const marginText = verdict.lineMarginPercent <= 6
    ? ` Nearest line: ${verdict.nearestLine}, ${verdict.lineMarginPercent}% court margin.`
    : "";
  els.lineResult.className = `line-result ${verdict.isIn ? "in" : "out"}`;
  els.lineResult.innerHTML = `
    <strong>${verdict.isIn ? "In" : "Out"}</strong>
    <span>${verdict.modeText} ${source} at ${xText} width and ${yText} length.${marginText}</span>
  `;
  return verdict;
}

function checkLanding(x, y, source = "Marked") {
  placeLandingMarker(x, y);
  const verdict = renderLandingResult(x, y, source);
  recordMatchEvent(
    "call",
    `${source}: ${verdict.isIn ? "In" : "Out"}`,
    `${Math.round(x * 100)}% width, ${Math.round(y * 100)}% length`,
    {
      x,
      y,
      isIn: verdict.isIn,
      lineMargin: Number(verdict.lineMargin.toFixed(4)),
      lineMarginPercent: verdict.lineMarginPercent,
      nearestLine: verdict.nearestLine,
      closeLine: verdict.closeLine
    }
  );
  return verdict;
}

function markLanding(event) {
  const rect = els.court.getBoundingClientRect();
  const source = event.touches ? event.touches[0] : event;
  const x = clamp((source.clientX - rect.left) / rect.width);
  const y = clamp((source.clientY - rect.top) / rect.height);
  checkLanding(x, y);
}

function aiCallSummary() {
  if (!hasAi) return "";
  if (!state.ai.lastCall) return "Waiting for video.";
  const call = state.ai.lastCall;
  const pending = activeChallengeForCall(call);
  if (pending) return `${teamName(pending.team)} challenge reviewing ${pending.originalIsIn ? "in" : "out"} call.`;
  const scorer = call.isIn ? state.ai.lastHitter : otherTeam(state.ai.lastHitter);
  return `${call.isIn ? "In" : "Out"} call, point to ${teamName(scorer)}.`;
}

function renderRules() {
  if (!els.ruleCards) return;

  const side = correctServeSide();
  const wrongSide = state.declaredSide !== side;
  const cards = [
    ["Serve side", wrongSide ? `Fault risk: server should be on ${side}.` : `Correct: server is on ${side}.`],
    ["Scoring", isGameOver() ? `${winnerText()} has won.` : "Rally winner scores and serves next."],
    ["Win rule", "First to 21 wins by 2; 30 is the cap."],
    ["Line check", state.serveCheck ? `Serve target is the opposite ${receiverSide()} box.` : "Tap the court to judge rally landings."]
  ];

  if (hasAi) {
    cards.push(["Vision Lab", aiCallSummary()]);
    cards.push(["Challenges", `${teamName(0)} ${state.match.challenges[0]} · ${teamName(1)} ${state.match.challenges[1]}`]);
  }

  els.ruleCards.innerHTML = cards.map(([label, text]) => `
    <article class="rule-card">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(text)}</strong>
    </article>
  `).join("");
}

function renderLog() {
  els.log.innerHTML = state.log.length
    ? state.log.map(item => `<li>${escapeHtml(item)}</li>`).join("")
    : `<li>No calls yet. Start with a rally point${hasAi ? ", court tap, or tracker suggestion" : " or court tap"}.</li>`;
}

function callFlightProof(call, candidate = state.ai.lastCandidate) {
  const quality = call?.quality || {};
  const trackQuality = evidenceNumber(quality.trackQuality, state.ai.trackQuality);
  const flightContinuity = evidenceNumber(
    quality.flightContinuityScore,
    candidate?.flightContinuityScore ?? state.ai.lastCandidate?.flightContinuityScore
  );
  const trajectoryShape = evidenceNumber(
    quality.trajectoryShapeScore,
    candidate?.trajectoryShapeScore ?? state.ai.lastCandidate?.trajectoryShapeScore
  );
  const acquisitionProof = evidenceNumber(
    quality.acquisitionProofScore,
    candidate?.acquisitionProofScore ?? state.ai.lastCandidate?.acquisitionProofScore
  );
  const recoveryProof = evidenceNumber(
    quality.reacquisitionProofScore,
    candidate?.reacquisitionProofScore ?? (candidate?.reacquired ? 0 : 1)
  );
  const multiFrame = Boolean(
    state.ai.trail.length >= 4 ||
    Number(quality.trackPointCount) >= 4 ||
    Number(candidate?.trajectorySampleCount) >= 4
  );
  const score = clamp(
    trackQuality * 0.28 +
    flightContinuity * 0.26 +
    trajectoryShape * 0.2 +
    acquisitionProof * 0.14 +
    recoveryProof * 0.06 +
    (multiFrame ? 0.06 : 0)
  );
  const trajectoryReady = trajectoryShape >= 0.48 || Number(candidate?.trajectorySampleCount) < 4;
  const continuityReady = flightContinuity >= 0.46;
  const trackReady = trackQuality >= 0.72 && multiFrame;
  const ready = Boolean(
    score >= 0.62 &&
    trackReady &&
    continuityReady &&
    trajectoryReady &&
    acquisitionProof >= 0.52
  );

  return {
    score: roundedEvidenceNumber(score),
    ready,
    trajectoryReady,
    continuityReady,
    trackReady,
    trackQuality: roundedEvidenceNumber(trackQuality),
    flightContinuity: roundedEvidenceNumber(flightContinuity),
    trajectoryShape: roundedEvidenceNumber(trajectoryShape),
    acquisitionProof: roundedEvidenceNumber(acquisitionProof),
    recoveryProof: roundedEvidenceNumber(recoveryProof),
    multiFrame,
    label: ready ? "Flight proven" : "Flight proof hold",
    detail: `${multiFrame ? "multi-frame" : "single-frame"} track; continuity ${evidencePercent(flightContinuity)}, trajectory ${evidencePercent(trajectoryShape)}`
  };
}

function callReviewTier(call) {
  if (!call) return { key: "pending", label: "Pending" };
  const quality = call.quality || {};
  const hasEvidence = Boolean(call.evidence?.impact);
  const calibrated = Boolean(quality.calibrated);
  const stable = quality.stable !== false;
  const trackingStrong = Number(quality.trackQuality) >= 0.72;
  const lineClear = quality.closeLine !== true && Number(quality.lineMargin) >= 0.025;
  const smartCourtReady = quality.smartCourtReady !== false;
  const flightProof = callFlightProof(call);

  if (
    call.confidence >= 0.9 &&
    calibrated &&
    stable &&
    trackingStrong &&
    flightProof.ready &&
    hasEvidence &&
    lineClear &&
    smartCourtReady
  ) {
    return { key: "verified", label: "Experimental pass" };
  }
  if (call.confidence >= 0.78 && calibrated && stable && quality.closeLine !== true && smartCourtReady) {
    return { key: "strong", label: "Strong - review" };
  }
  if (call.confidence >= 0.58) {
    return { key: "review", label: "Review required" };
  }
  return { key: "insufficient", label: "Insufficient" };
}

function shouldAutoScoreCall(call) {
  return scoringPolicy.shouldAutoScoreCall({
    source: call?.source,
    tier: callReviewTier(call).key,
    enabledByUser: state.ai.autoScore,
    applied: Boolean(call?.applied)
  });
}

function scoringTeamForCall(call) {
  const hitter = Number.isInteger(call.lastHitter) ? call.lastHitter : state.ai.lastHitter;
  return call.isIn ? hitter : otherTeam(hitter);
}

function sanitizeChallengeRemaining(values) {
  return [0, 1].map(index => Math.round(clamp(
    Number(Array.isArray(values) ? values[index] : challengeLimit) || 0,
    0,
    challengeLimit
  )));
}

function resetChallengeState() {
  state.match.challenges = [challengeLimit, challengeLimit];
  state.match.challengePending = null;
}

function restoreChallengeState(officiating = {}) {
  state.match.challenges = sanitizeChallengeRemaining(officiating.challengesRemaining);
  state.match.challengePending = officiating.challengePending
    ? { ...officiating.challengePending }
    : null;
}

function activeChallengeForCall(call) {
  if (!call || !state.match.challengePending) return null;
  return state.match.challengePending.callId === call.id ? state.match.challengePending : null;
}

function canStartChallenge(team, call = state.ai.lastCall) {
  return Boolean(
    call &&
    !call.applied &&
    !isGameOver() &&
    !state.match.challengePending &&
    Number.isInteger(team) &&
    state.match.challenges[team] > 0
  );
}

function challengeOutcomeText(successful) {
  return successful ? "upheld" : "lost";
}

function renderChallengeControls(call) {
  if (!hasAi || !els.challengeStatus) return;
  const buttons = [els.challengeAiA, els.challengeAiB];
  const remaining = sanitizeChallengeRemaining(state.match.challenges);
  const pending = activeChallengeForCall(call);
  const completed = call?.challenge?.status && call.challenge.status !== "pending"
    ? call.challenge
    : null;

  buttons.forEach((button, team) => {
    if (!button) return;
    button.textContent = `${teamName(team)} challenge (${remaining[team]})`;
    button.disabled = !canStartChallenge(team, call);
  });

  if (!call) {
    els.challengeStatus.textContent = `Each side starts with ${challengeLimit} challenges.`;
  } else if (pending) {
    els.challengeStatus.textContent = `${teamName(pending.team)} challenge under review. Replay the event, then accept or overturn.`;
  } else if (completed?.status === "voided") {
    els.challengeStatus.textContent = `${teamName(completed.team)} challenge was voided and restored.`;
  } else if (completed) {
    els.challengeStatus.textContent = `${teamName(completed.team)} challenge ${challengeOutcomeText(completed.successful)}. ${remaining[completed.team]} left.`;
  } else if (call.applied) {
    els.challengeStatus.textContent = "Call already scored.";
  } else {
    els.challengeStatus.textContent = `Challenges left: ${teamName(0)} ${remaining[0]}, ${teamName(1)} ${remaining[1]}.`;
  }
}

function reviewReason(call) {
  const pendingChallenge = activeChallengeForCall(call);
  if (pendingChallenge && !call.applied) {
    return `${teamName(pendingChallenge.team)} challenged the original ${pendingChallenge.originalIsIn ? "in" : "out"} call. Use replay evidence before scoring.`;
  }

  const tier = callReviewTier(call);
  const quality = call.quality || {};
  const flightProof = callFlightProof(call);
  const reasons = [];
  if (!quality.calibrated) reasons.push("court is not calibrated");
  if (quality.stable === false) reasons.push("camera was unstable");
  if (Number(quality.trackQuality) < 0.72) reasons.push("birdie lock was weak");
  if (!flightProof.ready) reasons.push("shuttle flight proof is weak");
  if (!call.evidence?.impact) reasons.push("landing evidence is missing");
  if (quality.smartCourtReady === false) {
    const issueText = Array.isArray(quality.smartCourtIssues) && quality.smartCourtIssues.length
      ? quality.smartCourtIssues.slice(0, 2).join(", ")
      : "setup is not ready";
    reasons.push(`SmartCourt needs ${issueText}`);
  }
  if (quality.closeLine) {
    const marginText = Number.isFinite(quality.lineMarginPercent)
      ? `only ${quality.lineMarginPercent}% from the ${quality.nearestLine || "nearest line"}`
      : "too close to the line";
    reasons.push(marginText);
  }

  if (call.applied) {
    if (call.challenge?.status === "successful") {
      return `The challenge was upheld, the ${call.originalIsIn ? "in" : "out"} call was overturned, and the corrected point was applied.`;
    }
    if (call.challenge?.status === "unsuccessful") {
      return "The challenge was lost, the original call stood, and the point was applied.";
    }
    return call.reviewDecision === "overturned"
      ? "The detected verdict was overturned by review and the corrected point was applied."
      : call.autoApplied
        ? "The experimental policy applied the call automatically."
        : "The call was accepted by review and the point was applied.";
  }
  if (tier.key === "verified") return "Experimental eligibility checks passed. Human review is still required.";
  if (tier.key === "insufficient") {
    return `Do not score automatically${reasons.length ? `: ${reasons.join(", ")}` : ""}.`;
  }
  return `Human review required${reasons.length ? ` because ${reasons.join(", ")}` : ""}.`;
}

function evidenceNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function roundedEvidenceNumber(value, decimals = 3, fallback = 0) {
  return Number(evidenceNumber(value, fallback).toFixed(decimals));
}

function evidencePercent(value, emptyText = "--") {
  const number = Number(value);
  return Number.isFinite(number) ? `${Math.round(clamp(number) * 100)}%` : emptyText;
}

function evidenceStatusFromScore(value, good = 0.72, warn = 0.5) {
  const number = evidenceNumber(value, 0);
  if (number >= good) return "good";
  if (number >= warn) return "warn";
  return "bad";
}

function evidenceGate(label, value, status, detail) {
  return { label, value, status, detail };
}

function trackerConfidenceBreakdown(candidate = state.ai.lastCandidate) {
  if (!candidate) {
    return {
      birdieScore: 0,
      falseTargetRisk: 0,
      label: "No target",
      className: "",
      primaryProof: "none",
      risks: []
    };
  }

  const shapeProof = clamp(Math.max(
    Number(candidate.shuttleShapeScore) || 0,
    (Number(candidate.corkSkirtContrastScore) || 0) * 0.86,
    (Number(candidate.featherIntegrityScore ?? candidate.damagedFeatherScore) || 0) * 0.82
  ));
  const textureProof = clamp(
    (Number(candidate.corkSkirtContrastScore) || 0) * 0.48 +
    (Number(candidate.featherIntegrityScore ?? candidate.damagedFeatherScore) || 0) * 0.34 +
    (Number(candidate.motionBlurScore) || 0) * 0.18
  );
  const motionProof = clamp(
    (Number(candidate.flightContinuityScore) || 0) * 0.34 +
    (Number(candidate.trajectoryShapeScore) || 0) * 0.18 +
    (Number(candidate.acquisitionProofScore) || 0) * 0.26 +
    (Number(candidate.reacquisitionProofScore) || 0) * 0.1 +
    (Number(candidate.continuityScore) || 0) * 0.07 +
    (Number(candidate.motionBlurScore) || 0) * 0.05
  );
  const identityProof = clamp(
    (Number(candidate.identityScore) || 0) * 0.72 +
    (Number(candidate.directionScore) || 0) * 0.14 +
    (Number(candidate.speedScore) || 0) * 0.14
  );
  const falseTargetRisk = clamp(Math.max(
    Number(candidate.validationHotspotInfluence) && !candidate.validationHotspotBirdieOverride
      ? Number(candidate.validationHotspotInfluence)
      : 0,
    Number(candidate.operatorFalseTargetCooldownInfluence) && !candidate.operatorFalseTargetCooldownOverride
      ? Number(candidate.operatorFalseTargetCooldownInfluence)
      : 0,
    Number(candidate.playerGearInfluence) || 0,
    Number(candidate.racketSweepInfluence) || 0,
    Number(candidate.courtLineInfluence) || 0,
    Number(candidate.netTapeInfluence) || 0
  ));
  const lightBlobRisk = clamp(
    (Number(candidate.avgWhite) || 0) * 0.34 +
    clamp(1 - shapeProof) * 0.28 +
    clamp(0.24 - (Number(candidate.corkSkirtContrastScore) || 0)) * 0.9 +
    clamp(0.22 - (Number(candidate.featherIntegrityScore ?? candidate.damagedFeatherScore) || 0)) * 0.52
  );
  const totalRisk = clamp(Math.max(falseTargetRisk, lightBlobRisk * 0.72));
  const birdieScore = clamp(
    identityProof * 0.26 +
    shapeProof * 0.25 +
    motionProof * 0.22 +
    textureProof * 0.17 +
    (Number(candidate.acquisitionProofScore) || 0) * 0.1 -
    totalRisk * 0.34
  );
  const proofScores = [
    { key: "identity", score: identityProof },
    { key: "shape", score: shapeProof },
    { key: "flight", score: motionProof },
    { key: "trajectory", score: Number(candidate.trajectoryShapeScore) || 0 },
    { key: "recovery", score: Number(candidate.reacquisitionProofScore) || 0 },
    { key: "texture", score: textureProof }
  ].sort((a, b) => b.score - a.score);
  const risks = [
    falseTargetRisk >= 0.28 ? "validated false-target zone" : "",
    lightBlobRisk >= 0.34 ? "light/blob-like appearance" : "",
    Number(candidate.playerGearInfluence) >= 0.24 ? "player gear/racket nearby" : "",
    Number(candidate.courtLineInfluence) >= 0.28 ? "court-line glint nearby" : "",
    Number(candidate.netTapeInfluence) >= 0.28 ? "net tape nearby" : ""
  ].filter(Boolean);

  return {
    birdieScore: roundedEvidenceNumber(birdieScore),
    falseTargetRisk: roundedEvidenceNumber(totalRisk),
    shapeProof: roundedEvidenceNumber(shapeProof),
    textureProof: roundedEvidenceNumber(textureProof),
    motionProof: roundedEvidenceNumber(motionProof),
    identityProof: roundedEvidenceNumber(identityProof),
    lightBlobRisk: roundedEvidenceNumber(lightBlobRisk),
    primaryProof: proofScores[0]?.key || "none",
    label: birdieScore >= 0.66 && totalRisk < 0.46
      ? "Birdie-like"
      : totalRisk >= 0.58 && birdieScore < 0.56
        ? "False-target risk"
        : birdieScore >= 0.48
          ? "Plausible birdie"
          : "Weak birdie proof",
    className: birdieScore >= 0.66 && totalRisk < 0.46
      ? "good"
      : totalRisk >= 0.58 || birdieScore < 0.42
        ? "warn"
        : "",
    risks
  };
}

function callScoringAction(call) {
  if (!call) return "Waiting";
  if (call.applied) {
    if (call.reviewDecision === "overturned") return "Overturned and scored";
    if (call.autoApplied || call.reviewDecision === "verified") return "Auto-scored";
    return "Scored after review";
  }
  return shouldAutoScoreCall(call) ? "Auto-score ready" : "Held for review";
}

function buildCallEvidencePackage(call, options = {}) {
  if (!call) return null;
  const quality = call.quality || {};
  const candidate = options.candidate || state.ai.lastCandidate || {};
  const tier = callReviewTier(call);
  const audit = summarizeRejectionAudit(options.audit || state.ai.rejectionAudit, 3);
  const smartCourtScore = evidenceNumber(
    quality.smartCourtScore,
    smartCourtReadiness().score
  );
  const trackQuality = evidenceNumber(quality.trackQuality, state.ai.trackQuality);
  const identityConfidence = evidenceNumber(
    candidate.identityScore,
    state.ai.identity?.confidence || 0
  );
  const condition = shuttleConditionSummary(state.ai.birdieProfile, candidate);
  const shapeScore = evidenceNumber(candidate.shuttleShapeScore, 0);
  const corkSkirtContrast = evidenceNumber(candidate.corkSkirtContrastScore, 0);
  const damagedFeatherScore = evidenceNumber(candidate.damagedFeatherScore, 0);
  const missingFeatherScore = evidenceNumber(candidate.missingFeatherScore, 0);
  const ruffledFeatherScore = evidenceNumber(candidate.ruffledFeatherScore, 0);
  const motionBlurScore = evidenceNumber(candidate.motionBlurScore, 0);
  const acquisitionProofScore = evidenceNumber(candidate.acquisitionProofScore, 0);
  const flightContinuityScore = evidenceNumber(candidate.flightContinuityScore, 0);
  const trajectoryShapeScore = evidenceNumber(candidate.trajectoryShapeScore, 0);
  const reacquisitionProofScore = evidenceNumber(candidate.reacquisitionProofScore, candidate.reacquired ? 0 : 1);
  const validationHotspotSignal = evidenceNumber(candidate.validationHotspotInfluence, 0);
  const operatorCooldownSignal = evidenceNumber(candidate.operatorFalseTargetCooldownInfluence, 0);
  const lineMarginPercent = evidenceNumber(
    quality.lineMarginPercent,
    evidenceNumber(quality.lineMargin, 0) * 100
  );
  const evidenceFrames = ["before", "impact", "after"]
    .filter(key => Boolean(call.evidence?.[key]))
    .length;
  const smartCourtIssues = Array.isArray(quality.smartCourtIssues)
    ? quality.smartCourtIssues
    : [];
  const validationTrust = quality.smartCourtChecks?.validationTrust || validationTrustSummary();
  const conditionCoverage = quality.smartCourtChecks?.conditionCoverage || validationShuttleConditionCoverage();
  const wornShuttleNeedsValidation = Boolean(quality.smartCourtChecks?.wornShuttleNeedsValidation);
  const validationRealSamples = validationTrust.realSamples ?? validationTrust.sourceCoverage?.realSamples ?? 0;
  const validationNeededRealSamples = validationTrust.sourceCoverage?.neededForTrust ?? Math.max(0, 8 - validationRealSamples);
  const validationFrameEvidence = validationTrust.frameEvidenceCoverage || validationFrameEvidenceCoverage();
  const validationProofQuality = validationTrust.proofQualityCoverage || validationBirdieProofCoverage();
  const validationTrackProof = validationTrust.trackProofCoverage || validationTrackProofCoverage();
  const validationDiversity = validationTrust.diversityCoverage || validationDiversityCoverage();
  const confidenceBreakdown = trackerConfidenceBreakdown(candidate);
  const flightProof = callFlightProof(call, candidate);
  const action = callScoringAction(call);
  const lineValue = Number.isFinite(lineMarginPercent)
    ? `${Math.max(0, lineMarginPercent).toFixed(lineMarginPercent < 1 ? 1 : 0)}%`
    : "--";
  const lineStatus = quality.closeLine
    ? "warn"
    : lineMarginPercent >= 2.5
      ? "good"
      : "warn";
  const evidenceStatus = evidenceFrames >= 2 ? "good" : evidenceFrames === 1 ? "warn" : "bad";
  const smartCourtStatus = quality.smartCourtReady
    ? "good"
    : smartCourtScore >= 60
      ? "warn"
      : "bad";
  const gates = [
    evidenceGate(
      "Birdie lock",
      evidencePercent(trackQuality),
      evidenceStatusFromScore(trackQuality, 0.72, 0.55),
      `identity ${evidencePercent(identityConfidence)}`
    ),
    evidenceGate(
      "Shuttle shape",
      shapeScore ? evidencePercent(shapeScore) : "Learning",
      shapeScore ? evidenceStatusFromScore(shapeScore, 0.58, 0.38) : "warn",
      missingFeatherScore >= 0.24
        ? `missing-feather asymmetry ${evidencePercent(missingFeatherScore)}`
        : ruffledFeatherScore >= 0.24
        ? `ruffled-feather fringe ${evidencePercent(ruffledFeatherScore)}`
        : damagedFeatherScore >= 0.28
        ? `worn shuttle tolerance ${evidencePercent(damagedFeatherScore)}`
        : corkSkirtContrast
        ? `cork/skirt texture ${evidencePercent(corkSkirtContrast)}`
        : "waiting for cork/skirt texture"
    ),
    evidenceGate(
      "Birdie-vs-light",
      `${evidencePercent(confidenceBreakdown.birdieScore)} birdie`,
      confidenceBreakdown.className || evidenceStatusFromScore(confidenceBreakdown.birdieScore, 0.62, 0.42),
      `${confidenceBreakdown.label}; ${evidencePercent(confidenceBreakdown.falseTargetRisk)} false-target risk; strongest proof ${confidenceBreakdown.primaryProof}`
    ),
    evidenceGate(
      "Flight path",
      flightContinuityScore ? evidencePercent(flightContinuityScore) : "Learning",
      flightContinuityScore ? evidenceStatusFromScore(flightContinuityScore, 0.5, 0.3) : "warn",
      motionBlurScore
        ? `motion blur ${evidencePercent(motionBlurScore)}`
        : "continuity guard active"
    ),
    evidenceGate(
      "Trajectory shape",
      trajectoryShapeScore ? evidencePercent(trajectoryShapeScore) : "Learning",
      trajectoryShapeScore ? evidenceStatusFromScore(trajectoryShapeScore, 0.58, 0.38) : "warn",
      candidate.trajectoryReject
        ? "erratic zig-zag motion rejected"
        : `${candidate.trajectorySampleCount || 0} samples; jitter ${evidencePercent(candidate.trajectoryJitter || 0)}`
    ),
    evidenceGate(
      "Flight proof",
      evidencePercent(flightProof.score),
      flightProof.ready ? "good" : "warn",
      flightProof.detail
    ),
    evidenceGate(
      "Acquisition proof",
      acquisitionProofScore ? evidencePercent(acquisitionProofScore) : "Primed",
      acquisitionProofScore ? evidenceStatusFromScore(acquisitionProofScore, 0.58, 0.35) : "warn",
      "prevents one-frame light flashes from becoming calls"
    ),
    evidenceGate(
      "Recovery path",
      candidate.reacquired ? evidencePercent(reacquisitionProofScore) : "Tracking",
      candidate.reacquired ? evidenceStatusFromScore(reacquisitionProofScore, 0.58, 0.38) : "good",
      candidate.reacquired
        ? `reacquired ${evidencePercent(candidate.reacquisitionPredictionScore || 0)} on predicted path`
        : "no occlusion recovery needed"
    ),
    evidenceGate(
      "Line margin",
      lineValue,
      lineStatus,
      quality.nearestLine
        ? `${quality.closeLine ? "close to" : "clear of"} ${quality.nearestLine}`
        : "nearest line unknown"
    ),
    evidenceGate(
      "SmartCourt ready",
      `${Math.round(smartCourtScore)}%`,
      smartCourtStatus,
      quality.smartCourtReady
        ? "calibration, camera, temporal filter, and focused search passed"
        : smartCourtIssues.slice(0, 2).join("; ") || "setup gates still warming up"
    ),
    evidenceGate(
      "Validation trust",
      validationTrust.label || "No validation",
      validationTrust.blocksAutoScore
        ? "bad"
        : validationTrust.trusted
          ? "good"
          : validationTrust.samples || validationTrust.total
            ? "warn"
            : "",
      validationTrust.blocksAutoScore
        ? (validationTrust.issues || []).slice(0, 2).join("; ")
        : validationTrust.trusted
          ? `${validationRealSamples} real samples, ${validationTrackProof.multiFrameSamples || 0} multi-frame tracks, ${validationProofQuality.strongProofSamples || 0} strong birdie proofs, ${validationFrameEvidence.distinctFrames || 0} frame proofs`
          : validationRealSamples >= 8
            ? !validationFrameEvidence.frameEvidenceReady
              ? "real footage collected; capture distinct validation frames"
              : !validationProofQuality.proofQualityReady
                ? "real footage collected; strengthen birdie-vs-light proof"
              : !validationTrackProof.trackProofReady
                ? "real footage collected; add multi-frame shuttle track proof"
              : validationDiversity.rallyDiversityReady
              ? "real footage collected; improve hit rate or reduce false targets"
              : "real footage collected; add rally/court variety"
            : validationRealSamples
            ? `${validationRealSamples}/8 real camera/clip samples; add ${validationNeededRealSamples} more`
            : "label real camera or clip rallies to prove birdie-vs-light trust"
    ),
    evidenceGate(
      "Worn shuttle proof",
      conditionCoverage.wornRuffled || conditionCoverage.imperfect
        ? `${conditionCoverage.wornRuffled}/${Math.max(2, conditionCoverage.imperfect)} worn`
        : "Not proven",
      wornShuttleNeedsValidation
        ? "warn"
        : conditionCoverage.wornCoverageReady
          ? "good"
          : "",
      wornShuttleNeedsValidation
        ? condition.missingFeatherScore >= 0.24 && !conditionCoverage.missingFeatherReady
          ? "validate missing-feather shuttle examples before trusting unattended use"
          : condition.ruffledFeatherScore >= 0.24 && !conditionCoverage.ruffledFeatherReady
            ? "validate ruffled-feather shuttle examples before trusting unattended use"
            : "validate worn or ruffled shuttle examples before trusting unattended use"
        : conditionCoverage.wornCoverageReady
          ? `${conditionCoverage.missingFeatherEvidence || 0} missing-feather and ${conditionCoverage.ruffledFeatherEvidence || 0} ruffled-fringe proofs ready`
          : "clean-shuttle validation path"
    ),
    evidenceGate(
      "Replay frames",
      `${evidenceFrames}/3`,
      evidenceStatus,
      "before, landing, and after evidence snapshots"
    ),
    evidenceGate(
      "False-target audit",
      audit.text,
      audit.className || "good",
      audit.total
        ? `${audit.total} non-birdie candidates rejected`
        : "no light, gear, racket, net, or line rejects yet"
    )
  ];

  return {
    generatedAt: new Date().toISOString(),
    callId: call.id ?? null,
    eventId: call.eventId || null,
    source: call.source || "AI",
    verdict: call.isIn ? "in" : "out",
    confidence: roundedEvidenceNumber(call.confidence),
    tier: tier.key,
    tierLabel: tier.label,
    scoringAction: action,
    summary: `${tier.label}: ${action}; ${evidenceFrames}/3 replay frames; ${audit.total} false-target rejects.`,
    landing: {
      x: roundedEvidenceNumber(call.x, 4),
      y: roundedEvidenceNumber(call.y, 4),
      lineMargin: roundedEvidenceNumber(quality.lineMargin, 4),
      lineMarginPercent: roundedEvidenceNumber(lineMarginPercent, 2),
      nearestLine: quality.nearestLine || null,
      closeLine: Boolean(quality.closeLine)
    },
    birdieTracking: {
      trackQuality: roundedEvidenceNumber(trackQuality),
      identityConfidence: roundedEvidenceNumber(identityConfidence),
      shuttleCondition: condition,
      shuttleShapeScore: roundedEvidenceNumber(shapeScore),
      corkSkirtContrastScore: roundedEvidenceNumber(corkSkirtContrast),
      damagedFeatherScore: roundedEvidenceNumber(damagedFeatherScore),
      featherIntegrityScore: roundedEvidenceNumber(damagedFeatherScore),
      missingFeatherScore: roundedEvidenceNumber(missingFeatherScore),
      ruffledFeatherScore: roundedEvidenceNumber(ruffledFeatherScore),
      motionBlurScore: roundedEvidenceNumber(motionBlurScore),
      acquisitionProofScore: roundedEvidenceNumber(acquisitionProofScore),
      flightContinuityScore: roundedEvidenceNumber(flightContinuityScore),
      trajectoryShapeScore: roundedEvidenceNumber(trajectoryShapeScore),
      trajectorySmoothnessScore: roundedEvidenceNumber(candidate.trajectorySmoothnessScore),
      trajectoryJitter: roundedEvidenceNumber(candidate.trajectoryJitter),
      trajectorySampleCount: Number(candidate.trajectorySampleCount) || 0,
      reacquisitionProofScore: roundedEvidenceNumber(reacquisitionProofScore),
      reacquisitionPredictionScore: roundedEvidenceNumber(candidate.reacquisitionPredictionScore),
      reacquisitionPathDistance: roundedEvidenceNumber(candidate.reacquisitionPathDistance, 4),
      validationHotspotInfluence: roundedEvidenceNumber(validationHotspotSignal),
      validationHotspotKind: candidate.validationHotspotKind || null,
      validationHotspotSamples: Number(candidate.validationHotspotSamples) || 0,
      validationHotspotBirdieOverride: Boolean(candidate.validationHotspotBirdieOverride),
      operatorFalseTargetCooldownInfluence: roundedEvidenceNumber(operatorCooldownSignal),
      operatorFalseTargetCooldownOverride: Boolean(candidate.operatorFalseTargetCooldownOverride),
      confidenceBreakdown
    },
    readiness: {
      calibrated: Boolean(quality.calibrated),
      stable: quality.stable !== false,
      smartCourtReady: Boolean(quality.smartCourtReady),
      smartCourtScore: Math.round(smartCourtScore),
      flightProofReady: Boolean(flightProof.ready),
      flightProofScore: roundedEvidenceNumber(flightProof.score),
      smartCourtIssues,
      validationTrust,
      conditionCoverage,
      replayFrames: evidenceFrames
    },
    falseTargetAudit: {
      total: audit.total,
      text: audit.text,
      className: audit.className
    },
    gates
  };
}

function syncCallEvidencePackage(call) {
  if (!call) return null;
  call.evidencePackage = buildCallEvidencePackage(call);
  if (call.eventId) {
    const event = state.match.events.find(item => item.id === call.eventId);
    if (event) event.evidencePackage = call.evidencePackage;
  }
  return call.evidencePackage;
}

function renderCallEvidencePackage(call) {
  if (!els.callEvidencePackage) return;
  const evidencePackage = syncCallEvidencePackage(call);
  if (!evidencePackage) {
    els.callEvidencePackage.innerHTML = `<div class="evidence-package-empty">Birdie tracking evidence will appear with the next call.</div>`;
    return;
  }

  els.callEvidencePackage.innerHTML = `
    <div class="evidence-package-head">
      <div>
        <span>Evidence package</span>
        <strong>${escapeHtml(evidencePackage.scoringAction)}</strong>
      </div>
      <em>${escapeHtml(evidencePackage.summary)}</em>
    </div>
    <div class="evidence-gates">
      ${evidencePackage.gates.map(gate => `
        <article class="evidence-gate ${escapeHtml(gate.status)}">
          <span>${escapeHtml(gate.label)}</span>
          <strong>${escapeHtml(gate.value)}</strong>
          <small>${escapeHtml(gate.detail)}</small>
        </article>
      `).join("")}
    </div>
  `;
}

function setEvidenceImage(image, source) {
  if (!image) return;
  if (source) image.src = source;
  else image.removeAttribute("src");
}

function renderCallReview() {
  if (!hasAi || !els.callReview) return;
  const call = state.ai.lastCall;
  els.callReview.classList.toggle("hidden", !call);
  if (!call) return;

  const tier = callReviewTier(call);
  els.reviewTier.textContent = tier.label;
  els.reviewTier.className = `review-tier ${tier.key}`;
  els.reviewVerdict.textContent = `${call.source || "AI"}: ${call.isIn ? "In" : "Out"} · ${Math.round(call.confidence * 100)}%`;
  els.reviewReason.textContent = reviewReason(call);
  renderCallEvidencePackage(call);
  setEvidenceImage(els.evidenceBefore, call.evidence?.before);
  setEvidenceImage(els.evidenceImpact, call.evidence?.impact);
  setEvidenceImage(els.evidenceAfter, call.evidence?.after);

  const canScore = !call.applied && !isGameOver();
  els.acceptAiCall.disabled = !canScore;
  els.overturnAiCall.disabled = !canScore;
  els.replayAiCall.disabled = !["clip", "review"].includes(state.match.sourceMode) || !call.eventId;
  els.dismissAiCall.disabled = call.applied;
  renderChallengeControls(call);
}

function renderAiCall() {
  if (!hasAi) return;
  const call = state.ai.lastCall;
  if (!call) {
    els.aiCall.textContent = "Waiting";
    els.aiConfidence.textContent = "--";
    els.aiLanding.textContent = "--";
    els.applyAiCall.disabled = true;
    renderCallReview();
    renderRules();
    return;
  }

  els.aiCall.textContent = call.isIn ? "In" : "Out";
  els.aiConfidence.textContent = `${Math.round(call.confidence * 100)}%`;
  els.aiLanding.textContent = `${Math.round(call.x * 100)}%, ${Math.round(call.y * 100)}%`;
  els.applyAiCall.disabled = call.applied || isGameOver();
  renderCallReview();
  renderRules();
}

function setAiStatus(text, tone = "idle") {
  if (!hasAi) return;
  els.aiStatus.textContent = text;
  els.aiStatus.className = `ai-status ${tone}`;
}

function setVideoEmpty(title, detail) {
  if (!hasAi) return;
  const titleEl = els.videoEmpty.querySelector("strong");
  const detailEl = els.videoEmpty.querySelector("span");
  if (titleEl) titleEl.textContent = title;
  if (detailEl) detailEl.textContent = detail;
}

function showVideoEmpty(title, detail) {
  setVideoEmpty(title, detail);
  els.videoEmpty.classList.remove("hidden");
}

function setClipSourceHint(message, className = "") {
  if (!els.clipSourceHint) return;
  els.clipSourceHint.textContent = message;
  els.clipSourceHint.className = ["source-hint", className].filter(Boolean).join(" ");
}

function isLikelyDirectVideoUrl(url) {
  return /\.(mp4|m4v|mov|webm|ogv|ogg)(?:[?#].*)?$/i.test(url);
}

function videoFrameAccessBlockedMessage() {
  return "This online clip can play, but the browser blocked frame analysis. Use a direct video URL that allows CORS, or download it and load it with Clip.";
}

function isVideoFrameAccessError(error) {
  const text = `${error?.name || ""} ${error?.message || ""}`.toLowerCase();
  return (
    text.includes("security") ||
    text.includes("taint") ||
    text.includes("cross-origin") ||
    text.includes("cross origin") ||
    text.includes("permission")
  );
}

function handleVideoFrameAccessError(error) {
  if (!isVideoFrameAccessError(error)) return false;
  if (state.ai.animationId) cancelAnimationFrame(state.ai.animationId);
  state.ai.animationId = null;
  state.ai.tracking = false;
  const message = videoFrameAccessBlockedMessage();
  if (state.ai.validation) state.ai.validation.message = message;
  setClipSourceHint(message, "warn");
  setAiStatus("Frame blocked", "warn");
  renderAiControls();
  drawOverlay();
  return true;
}

function hasVideoSource() {
  if (!hasAi) return false;
  return Boolean(els.cameraFeed.srcObject || els.cameraFeed.currentSrc || els.cameraFeed.src);
}

function hasReviewableVideoSource() {
  return Boolean(
    hasAi &&
    hasVideoSource() &&
    ["clip", "review"].includes(state.match.sourceMode)
  );
}

function reviewFrameStepSeconds() {
  const fps = Number(state.ai.frameStats?.fps) || 0;
  if (fps >= 24 && fps <= 240) return 1 / fps;
  return 1 / 30;
}

function currentReviewPlaybackRate() {
  const rate = Number(els.cameraFeed?.playbackRate);
  return Number.isFinite(rate) && rate > 0 ? rate : 1;
}

function setReviewPlaybackRate(rate) {
  if (!hasAi) return;
  const safeRate = [0.25, 0.5, 1, 2].includes(Number(rate)) ? Number(rate) : 1;
  els.cameraFeed.playbackRate = safeRate;
  if (els.reviewSpeed) els.reviewSpeed.value = String(safeRate);
  renderClipReviewControls();
}

function frameReviewVerdict(candidate = state.ai.lastCandidate) {
  if (!candidate) {
    return {
      label: "No shuttle candidate",
      className: "warn",
      detail: "Step to a clearer frame or mark it as a missed birdie if the shuttle is visible to you.",
      suggestedAction: "Use Missed birdie or keep stepping.",
      sampleLabel: null
    };
  }

  const breakdown = trackerConfidenceBreakdown(candidate);
  const missingFeatherScore = Number(candidate.missingFeatherScore) || 0;
  const ruffledFeatherScore = Number(candidate.ruffledFeatherScore) || 0;
  const damagedFeatherScore = Number(candidate.damagedFeatherScore ?? candidate.featherIntegrityScore) || 0;
  const falseTargetRisk = Number(breakdown.falseTargetRisk) || 0;
  const birdieScore = Number(breakdown.birdieScore) || 0;
  const mainRisk = (Number(candidate.playerGearInfluence) || 0) >= 0.28 ||
    (Number(candidate.racketSweepInfluence) || 0) >= 0.24
    ? "gear/racket"
    : (Number(candidate.courtLineInfluence) || 0) >= 0.28
      ? "court-line glint"
      : (Number(candidate.netTapeInfluence) || 0) >= 0.28
        ? "net tape"
        : "light/glare";

  if (falseTargetRisk >= 0.58 && birdieScore < 0.56) {
    return {
      label: `Likely false target (${mainRisk})`,
      className: "bad",
      detail: `${Math.round(falseTargetRisk * 100)}% false-target risk vs ${Math.round(birdieScore * 100)}% birdie proof.`,
      suggestedAction: mainRisk === "gear/racket" ? "Use False gear / racket." : "Use False light / glare.",
      sampleLabel: mainRisk === "gear/racket" ? "falseGear" : "falseLight"
    };
  }

  if (birdieScore >= 0.54 && missingFeatherScore >= 0.24) {
    return {
      label: "Birdie + missing-feather proof",
      className: "good",
      detail: `${Math.round(birdieScore * 100)}% birdie proof; missing-feather asymmetry ${Math.round(missingFeatherScore * 100)}%.`,
      suggestedAction: "Turn on Missing feather, then save Birdie tracked.",
      sampleLabel: "birdieTracked",
      conditionTags: { missingFeather: true, ruffledFeathers: false }
    };
  }

  if (birdieScore >= 0.54 && (ruffledFeatherScore >= 0.24 || damagedFeatherScore >= 0.34)) {
    return {
      label: "Birdie + ruffled-feather proof",
      className: "good",
      detail: `${Math.round(birdieScore * 100)}% birdie proof; ruffled/worn evidence ${Math.round(Math.max(ruffledFeatherScore, damagedFeatherScore) * 100)}%.`,
      suggestedAction: "Turn on Ruffled feathers, then save Birdie tracked.",
      sampleLabel: "birdieTracked",
      conditionTags: { missingFeather: false, ruffledFeathers: true }
    };
  }

  if (birdieScore >= 0.66 && falseTargetRisk < 0.46) {
    return {
      label: "Likely birdie",
      className: "good",
      detail: `${Math.round(birdieScore * 100)}% birdie proof; strongest proof ${breakdown.primaryProof}.`,
      suggestedAction: "Save Birdie tracked if it matches the frame.",
      sampleLabel: "birdieTracked"
    };
  }

  if (birdieScore >= 0.48) {
    return {
      label: "Plausible birdie",
      className: "warn",
      detail: `${Math.round(birdieScore * 100)}% birdie proof; ${Math.round(falseTargetRisk * 100)}% false-target risk.`,
      suggestedAction: "Use slow motion/frame step before labeling.",
      sampleLabel: null
    };
  }

  return {
    label: "Unclear target",
    className: "warn",
    detail: `${Math.round(birdieScore * 100)}% birdie proof; ${Math.round(falseTargetRisk * 100)}% false-target risk.`,
    suggestedAction: "Step to another frame or label the miss/false target.",
    sampleLabel: null
  };
}

function reviewFrameTimeText() {
  if (!hasAi || !hasVideoSource()) return "No clip loaded";
  const current = Number.isFinite(els.cameraFeed.currentTime) ? els.cameraFeed.currentTime : 0;
  const duration = Number.isFinite(els.cameraFeed.duration) ? els.cameraFeed.duration : 0;
  const analyzed = Number.isFinite(state.ai.review?.lastAnalyzedVideoTime)
    ? ` · analyzed ${state.ai.review.lastAnalyzedVideoTime.toFixed(2)}s`
    : "";
  return duration > 0
    ? `${current.toFixed(2)}s / ${duration.toFixed(2)}s${analyzed}`
    : `${current.toFixed(2)}s${analyzed}`;
}

function renderClipReviewControls() {
  if (!hasAi || !els.reviewFrameTime) return;
  const reviewable = hasReviewableVideoSource();
  const ready = reviewable && els.cameraFeed.readyState >= 1;
  const canAnalyze = reviewable && els.cameraFeed.readyState >= 2;
  const paused = Boolean(els.cameraFeed.paused || els.cameraFeed.ended);
  [els.reviewStepBack, els.reviewStepForward].forEach(button => {
    if (button) button.disabled = !ready;
  });
  if (els.reviewAnalyzeFrame) {
    els.reviewAnalyzeFrame.disabled = !canAnalyze;
    els.reviewAnalyzeFrame.title = canAnalyze
      ? "Run the birdie detector on this exact paused/visible frame."
      : "Load a clip/replay and wait for video metadata before analyzing a frame.";
  }
  if (els.reviewUseSuggestion) {
    const verdict = state.ai.review?.lastVerdict;
    const canUseSuggestion = Boolean(reviewable && verdict?.sampleLabel);
    els.reviewUseSuggestion.disabled = !canUseSuggestion;
    els.reviewUseSuggestion.textContent = verdict?.sampleLabel
      ? verdict.sampleLabel === "birdieTracked"
        ? "Save birdie proof"
        : verdict.sampleLabel === "falseGear"
          ? "Save false gear"
          : "Save false light"
      : "Use suggestion";
    els.reviewUseSuggestion.title = canUseSuggestion
      ? verdict.suggestedAction
      : "Analyze a frame with a confident suggestion first.";
  }
  if (els.reviewPlayPause) {
    els.reviewPlayPause.disabled = !reviewable;
    els.reviewPlayPause.textContent = paused ? "Play" : "Pause";
  }
  if (els.reviewSpeed) {
    els.reviewSpeed.disabled = !reviewable;
    const rate = currentReviewPlaybackRate();
    if (els.reviewSpeed.value !== String(rate)) els.reviewSpeed.value = String(rate);
    els.reviewSpeed.title = reviewable
      ? "Slow down fast rallies during clip validation."
      : "Load a clip or replay before changing review speed.";
  }
  els.reviewFrameTime.textContent = reviewFrameTimeText();
  if (els.reviewFrameVerdict) {
    const verdict = state.ai.review?.lastVerdict;
    els.reviewFrameVerdict.textContent = verdict
      ? `${verdict.label}: ${verdict.detail} ${verdict.suggestedAction}`
      : reviewable
        ? "Analyze a paused frame to get a birdie-vs-light suggestion."
        : "Load a clip to review birdie-vs-light evidence frame by frame.";
    els.reviewFrameVerdict.className = `review-frame-verdict ${verdict?.className || ""}`.trim();
    els.reviewFrameVerdict.title = verdict?.suggestedAction || "";
  }
}

function formatMatchTime(seconds) {
  const safeSeconds = Math.max(0, Math.floor(Number(seconds) || 0));
  const minutes = Math.floor(safeSeconds / 60);
  const remainder = safeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

function currentMatchTime() {
  if (state.match.recording) {
    state.match.elapsed = Math.max(0, (performance.now() - state.match.startedAt) / 1000);
    return state.match.elapsed;
  }

  if (
    (state.match.sourceMode === "clip" || state.match.sourceMode === "review") &&
    Number.isFinite(els.cameraFeed.currentTime)
  ) {
    return Math.max(0, els.cameraFeed.currentTime);
  }

  if (state.match.sourceMode === "camera" || state.match.sourceMode === "score") {
    if (!state.match.startedAt) state.match.startedAt = performance.now();
    state.match.elapsed = Math.max(0, (performance.now() - state.match.startedAt) / 1000);
  }

  return state.match.elapsed;
}

function matchTimelineDuration() {
  const eventEnd = state.match.events.reduce((max, event) => Math.max(max, event.time), 0);
  const videoDuration = Number.isFinite(els.cameraFeed.duration) ? els.cameraFeed.duration : 0;
  return Math.max(1, state.match.elapsed, videoDuration, eventEnd + 1);
}

function sessionFileStem() {
  const date = (state.match.startedIso || new Date().toISOString()).slice(0, 19).replaceAll(":", "-");
  const players = `${teamName(0)}-vs-${teamName(1)}`
    .replace(/[^a-z0-9_-]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `badminton-${players || "match"}-${date}`;
}

function openMatchDatabase() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("This browser does not support the local match library."));
      return;
    }

    const request = indexedDB.open(matchDatabaseName, matchDatabaseVersion);
    request.addEventListener("upgradeneeded", () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(matchStoreName)) {
        const store = database.createObjectStore(matchStoreName, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt");
      }
    });
    request.addEventListener("success", () => resolve(request.result));
    request.addEventListener("error", () => reject(request.error || new Error("Could not open match library.")));
  });
}

async function writeSavedMatch(record) {
  const database = await openMatchDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(matchStoreName, "readwrite");
    transaction.objectStore(matchStoreName).put(record);
    transaction.addEventListener("complete", () => {
      database.close();
      resolve();
    });
    transaction.addEventListener("error", () => {
      database.close();
      reject(transaction.error || new Error("Could not save match."));
    });
  });
}

async function readSavedMatches() {
  const database = await openMatchDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(matchStoreName, "readonly");
    const request = transaction.objectStore(matchStoreName).getAll();
    request.addEventListener("success", () => {
      database.close();
      resolve((request.result || []).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    });
    request.addEventListener("error", () => {
      database.close();
      reject(request.error || new Error("Could not read match library."));
    });
  });
}

async function removeSavedMatch(id) {
  const database = await openMatchDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(matchStoreName, "readwrite");
    transaction.objectStore(matchStoreName).delete(id);
    transaction.addEventListener("complete", () => {
      database.close();
      resolve();
    });
    transaction.addEventListener("error", () => {
      database.close();
      reject(transaction.error || new Error("Could not delete match."));
    });
  });
}

function releaseSourceUrl() {
  if (state.match.sourceUrl) {
    if (state.match.sourceUrl.startsWith("blob:")) URL.revokeObjectURL(state.match.sourceUrl);
    state.match.sourceUrl = "";
  }
  if (state.match.recordingUrl) {
    if (state.match.recordingUrl.startsWith("blob:")) URL.revokeObjectURL(state.match.recordingUrl);
    state.match.recordingUrl = "";
  }
}

function resetMatchSession(mode = "none") {
  cancelFrameReview();
  state.ai.lastCall = null;
  state.ai.evidenceFrames = [];
  state.ai.lastEvidenceAt = 0;
  if (state.match.timerId) clearInterval(state.match.timerId);
  stopHighlightReel();
  stopBroadcastComposition();
  state.match.timerId = null;
  state.match.recording = false;
  state.match.recorder = null;
  state.match.chunks = [];
  state.match.startedAt = 0;
  state.match.elapsed = 0;
  state.match.events = [];
  state.match.recordingBlob = null;
  state.match.sessionId = "";
  state.match.startedIso = "";
  state.match.replayEnd = null;
  state.match.recordingMode = "raw";
  state.match.sourceMode = mode;
  resetChallengeState();
  state.ai.validation = createValidationState();
  state.ai.rally.shots = 0;
  state.ai.rally.startedAt = 0;
  state.ai.rally.lastCrossingAt = 0;
  state.ai.rally.peakSpeed = 0;
  state.ai.rally.flightPoints = [];
  state.ai.rally.lastContactAt = 0;
  state.ai.rally.shotMix = {};
  state.ai.rally.shotLog = [];
  renderMatchStudio();
}

function recordMatchEvent(type, label, detail = "", metadata = {}) {
  if (!hasAi) return;
  if (state.match.sourceMode === "none") {
    state.match.sourceMode = "score";
    state.match.startedAt = performance.now();
    state.match.startedIso = new Date().toISOString();
    state.match.sessionId = window.crypto?.randomUUID?.() || `${Date.now()}`;
  }
  const time = currentMatchTime();
  const event = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    time: Number(time.toFixed(3)),
    type,
    label,
    detail,
    score: [...state.score],
    ...metadata
  };
  state.match.events.push(event);
  if (state.match.events.length > 300) state.match.events.shift();
  renderMatchStudio();
  return event;
}

function summarizeShotEvents(shotEvents) {
  const typeCounts = {};
  const byPlayer = [0, 1].map(() => ({ total: 0, types: {}, fastest: 0 }));
  let fastest = 0;
  let fastestType = "";

  shotEvents.forEach(event => {
    const type = event.shotType || "Unclassified";
    const hitter = Number(event.hitter);
    const speed = Number(event.peakSpeed ?? event.speed) || 0;
    typeCounts[type] = (typeCounts[type] || 0) + 1;
    if (speed > fastest) {
      fastest = speed;
      fastestType = type;
    }
    if (Number.isInteger(hitter) && byPlayer[hitter]) {
      byPlayer[hitter].total += 1;
      byPlayer[hitter].types[type] = (byPlayer[hitter].types[type] || 0) + 1;
      byPlayer[hitter].fastest = Math.max(byPlayer[hitter].fastest, speed);
    }
  });

  const orderedTypes = Object.entries(typeCounts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return {
    typeCounts,
    orderedTypes,
    topType: orderedTypes[0]?.[0] || "",
    fastest,
    fastestType,
    byPlayer
  };
}

function renderMatchStudio() {
  if (!hasAi || !els.recordMatch) return;
  const canRecord = Boolean(
    state.ai.stream &&
    window.MediaRecorder &&
    scoringPolicy.canRecordSource(state.match.sourceMode)
  );
  const hasReviewVideo = state.match.sourceMode === "clip" || state.match.sourceMode === "review";
  const hasEvents = state.match.events.length > 0;
  const currentTime = currentMatchTime();
  const duration = matchTimelineDuration();
  const progress = clamp(currentTime / duration);
  const automaticHighlights = buildAutomaticHighlightQueue();

  els.recordMatch.disabled = state.match.recording || !canRecord;
  els.recordMatch.title = canRecord
    ? "Record the live camera and synchronize match events."
    : state.match.sourceMode === "demo"
      ? "Synthetic demo footage cannot be recorded as match evidence."
    : window.MediaRecorder
      ? "Open the camera before recording."
      : "This browser does not support local match recording.";
  els.stopRecording.disabled = !state.match.recording;
  els.replayLast.disabled = state.match.recording || !hasReviewVideo || !hasEvents;
  els.downloadRecording.disabled = !state.match.recordingBlob;
  els.exportMatch.disabled = !hasEvents;
  els.saveMatch.disabled = state.match.recording || !hasEvents || state.match.libraryLoading;
  els.highlightReel.disabled = state.match.recording || !hasReviewVideo || !automaticHighlights.length;
  els.highlightReel.textContent = state.match.highlightPlaying
    ? "Stop highlights"
    : automaticHighlights.length
      ? `Play highlights (${automaticHighlights.length})`
      : "Play highlights";
  els.highlightReel.classList.toggle("playing", state.match.highlightPlaying);
  els.broadcastOverlay.checked = state.match.broadcastOverlay;
  els.broadcastOverlay.disabled = state.match.recording;
  const composedSupported = broadcastCompositionSupported();
  els.productionMode.textContent = state.match.recording
    ? state.match.recordingMode === "broadcast" ? "Broadcast recording" : "Raw fallback"
    : state.match.broadcastOverlay && composedSupported ? "Broadcast ready" : "Raw video";
  document.querySelectorAll("[data-match-tag]").forEach(button => {
    button.disabled = !hasVideoSource();
  });

  els.recordingTimer.textContent = formatMatchTime(currentTime);
  if (state.match.recording) {
    els.recordingStatus.textContent = "Recording";
    els.recordingStatus.className = "recording-status live";
  } else if (state.match.sourceMode === "review") {
    els.recordingStatus.textContent = "Replay ready";
    els.recordingStatus.className = "recording-status review";
  } else if (state.match.sourceMode === "clip") {
    els.recordingStatus.textContent = "Clip review";
    els.recordingStatus.className = "recording-status review";
  } else if (state.match.sourceMode === "saved" || state.match.sourceMode === "score") {
    els.recordingStatus.textContent = "Report session";
    els.recordingStatus.className = "recording-status review";
  } else if (state.ai.stream) {
    els.recordingStatus.textContent = "Camera ready";
    els.recordingStatus.className = "recording-status";
  } else {
    els.recordingStatus.textContent = "Ready";
    els.recordingStatus.className = "recording-status";
  }

  els.matchTimelineCursor.style.left = `calc(8px + (100% - 16px) * ${progress})`;
  els.matchTimelineMarkers.innerHTML = state.match.events.map(event => {
    const position = clamp(event.time / duration) * 100;
    const isCurrentHighlight = state.match.highlightPlaying &&
      state.match.highlightQueue[state.match.highlightIndex]?.id === event.id;
    return `<button
      class="timeline-marker ${escapeHtml(event.type)}${isCurrentHighlight ? " current-highlight" : ""}"
      type="button"
      data-match-event="${escapeHtml(event.id)}"
      style="left: ${position}%"
      title="${escapeHtml(`${formatMatchTime(event.time)} - ${event.label}`)}"
      aria-label="${escapeHtml(`Jump to ${event.label} at ${formatMatchTime(event.time)}`)}"
    ></button>`;
  }).join("");

  els.matchEvents.innerHTML = hasEvents
    ? [...state.match.events].reverse().slice(0, 40).map(event => {
        const evidenceSummary = event.evidencePackage?.summary || (
          event.validationSummary
            ? `${event.validationSummary.total} validation samples · ${event.validationSummary.hitRate === null ? "--" : `${Math.round(event.validationSummary.hitRate * 100)}%`} hit · ${event.validationSummary.falseTargets} false`
            : ""
        );
        return `
        <li>
          <button class="match-event-button${state.match.highlightPlaying && state.match.highlightQueue[state.match.highlightIndex]?.id === event.id ? " current-highlight" : ""}" type="button" data-match-event="${escapeHtml(event.id)}">
            <span class="match-event-time">${formatMatchTime(event.time)}</span>
            <span class="match-event-label" title="${escapeHtml(event.detail || event.label)}">
              <strong>${escapeHtml(event.label)}</strong>
              ${evidenceSummary ? `<small>${escapeHtml(evidenceSummary)}</small>` : ""}
            </span>
            <span class="match-event-score">${event.score[0]}-${event.score[1]}</span>
          </button>
        </li>
      `;
      }).join("")
    : "<li>No synchronized events yet. Record a match or load a clip, then score or add tags.</li>";

  const scoringEvents = state.match.events.filter(event => event.type === "point" || event.type === "fault");
  const callEvents = state.match.events.filter(event => event.type === "call");
  const reviewEvents = state.match.events.filter(event => event.type === "review");
  const challengeEvents = state.match.events.filter(event => event.type === "challenge");
  const highlightEvents = state.match.events.filter(event => event.type === "tag");
  const shotEvents = state.match.events.filter(event => event.type === "shot");
  const shotSummary = summarizeShotEvents(shotEvents);
  const pointIntervals = scoringEvents.slice(1).map((event, index) => (
    Math.max(0, event.time - scoringEvents[index].time)
  )).filter(interval => interval > 0);
  const averagePace = pointIntervals.length
    ? pointIntervals.reduce((sum, interval) => sum + interval, 0) / pointIntervals.length
    : 0;
  els.sessionPoints.textContent = scoringEvents.length;
  els.sessionCalls.textContent = callEvents.length + reviewEvents.length + challengeEvents.length;
  els.sessionHighlights.textContent = highlightEvents.length;
  els.sessionPace.textContent = averagePace ? `${Math.round(averagePace)}s` : "--";
  els.sessionShots.textContent = shotEvents.length;
  const longestRally = scoringEvents.reduce(
    (longest, event) => Math.max(longest, Number(event.rallyShots) || 0),
    state.ai.rally.shots
  );
  els.sessionLongestRally.textContent = `${longestRally} shot${longestRally === 1 ? "" : "s"}`;
  const completedRallies = scoringEvents.filter(event => Number(event.rallyShots) > 0);
  const averageRally = completedRallies.length
    ? completedRallies.reduce((sum, event) => sum + Number(event.rallyShots), 0) / completedRallies.length
    : 0;
  els.sessionFastestShot.textContent = shotSummary.fastest
    ? `${shotSummary.fastest.toFixed(2)} CL/s`
    : "--";
  els.sessionTopShot.textContent = shotSummary.topType || "--";
  els.sessionAvgRally.textContent = averageRally
    ? `${averageRally.toFixed(1)} shots`
    : "--";
  if (els.shotMix) {
    const largestCount = shotSummary.orderedTypes[0]?.[1] || 0;
    els.shotMix.innerHTML = largestCount
      ? shotSummary.orderedTypes.map(([type, count]) => `
          <div class="shot-mix-row">
            <span class="shot-mix-label">${escapeHtml(type)}</span>
            <span class="shot-mix-track"><span class="shot-mix-bar" style="width:${Math.round(count / largestCount * 100)}%"></span></span>
            <strong class="shot-mix-count">${count}</strong>
          </div>
        `).join("")
      : "<p>Track a rally to build its shot profile.</p>";
  }

  const landingDots = callEvents
    .filter(event => Number.isFinite(event.x) && Number.isFinite(event.y))
    .slice(-40)
    .map(event => `
      <span
        class="landing-history-dot ${event.isIn ? "in" : "out"}"
        style="left:${clamp(event.x) * 100}%;top:${clamp(event.y) * 100}%"
        title="${escapeHtml(`${event.label} at ${formatMatchTime(event.time)}`)}"
      ></span>
    `).join("");
  const shotOrigins = shotEvents
    .filter(event => Number.isFinite(event.originX) && Number.isFinite(event.originY))
    .slice(-60)
    .map(event => `
      <span
        class="shot-origin-dot ${escapeHtml(String(event.shotType || "shot").toLowerCase().replace(/[^a-z]+/g, "-"))}"
        style="left:${clamp(event.originX) * 100}%;top:${clamp(event.originY) * 100}%"
        title="${escapeHtml(`${event.shotType || "Shot"} by ${teamName(Number(event.hitter) || 0)} at ${formatMatchTime(event.time)}`)}"
      ></span>
    `).join("");
  els.landingHistory.innerHTML = `${shotOrigins}${landingDots}`;
}

function formatSavedMatchDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return date.toLocaleString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

function renderMatchLibrary() {
  if (!hasAi || !els.matchLibrary || !els.libraryStatus) return;
  els.libraryStatus.textContent = state.match.libraryLoading
    ? "Updating local library..."
    : state.match.libraryMessage || "Stored privately in this browser.";

  if (state.match.libraryLoading && !state.match.library.length) {
    els.matchLibrary.innerHTML = "<p>Loading saved matches...</p>";
    return;
  }

  if (!state.match.library.length) {
    els.matchLibrary.innerHTML = "<p>No saved matches yet.</p>";
    return;
  }

  els.matchLibrary.innerHTML = state.match.library.map(match => {
    const report = match.report || {};
    const players = report.players || ["Team A", "Team B"];
    const score = report.finalScore || [0, 0];
    const analytics = report.analytics || {};
    const videoText = match.videoBlob ? "Video + report" : "Report";
    return `
      <article class="library-match">
        <div class="library-match-info">
          <strong>${escapeHtml(`${players[0]} ${score[0]}-${score[1]} ${players[1]}`)}</strong>
          <span>${escapeHtml(formatSavedMatchDate(match.createdAt))} · ${videoText} · ${analytics.trackedShots || 0} shots</span>
        </div>
        <div class="library-match-actions">
          <button type="button" data-library-open="${escapeHtml(match.id)}">Open</button>
          <button class="delete" type="button" data-library-delete="${escapeHtml(match.id)}">Delete</button>
        </div>
      </article>
    `;
  }).join("");
}

async function refreshMatchLibrary(message = "") {
  if (!hasAi || !els.matchLibrary) return;
  state.match.libraryLoading = true;
  state.match.libraryMessage = message;
  renderMatchLibrary();
  try {
    state.match.library = await readSavedMatches();
    state.match.libraryMessage = message;
  } catch (error) {
    state.match.libraryMessage = error.message || "Local library unavailable.";
  } finally {
    state.match.libraryLoading = false;
    renderMatchLibrary();
    renderMatchStudio();
  }
}

function supportedRecordingMimeType() {
  if (!window.MediaRecorder?.isTypeSupported) return "";
  return [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm"
  ].find(type => MediaRecorder.isTypeSupported(type)) || "";
}

function broadcastCompositionSupported() {
  return Boolean(
    document.createElement("canvas").captureStream &&
    window.MediaRecorder
  );
}

function roundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawScoreboardOverlay(ctx, width, height, recording = false) {
  if (!state.match.broadcastOverlay) return;
  const scale = Math.max(0.7, Math.min(1.35, width / 1000));
  const boardWidth = Math.min(width - 28, 510 * scale);
  const boardHeight = 62 * scale;
  const x = (width - boardWidth) / 2;
  const y = 15 * scale;
  const nameWidth = (boardWidth - 126 * scale) / 2;

  ctx.save();
  roundedRectPath(ctx, x, y, boardWidth, boardHeight, 10 * scale);
  ctx.fillStyle = "rgba(8, 25, 22, 0.9)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
  ctx.lineWidth = Math.max(1, 1.4 * scale);
  ctx.stroke();

  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f4fbf8";
  ctx.font = `800 ${16 * scale}px system-ui`;
  ctx.textAlign = "left";
  const leftName = teamName(0).slice(0, 18);
  ctx.fillText(leftName, x + 16 * scale, y + boardHeight / 2, nameWidth - 22 * scale);
  ctx.textAlign = "right";
  const rightName = teamName(1).slice(0, 18);
  ctx.fillText(rightName, x + boardWidth - 16 * scale, y + boardHeight / 2, nameWidth - 22 * scale);

  const scoreCenter = x + boardWidth / 2;
  ctx.fillStyle = "#0e7c86";
  ctx.fillRect(scoreCenter - 63 * scale, y, 126 * scale, boardHeight);
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 ${30 * scale}px system-ui`;
  ctx.textAlign = "center";
  ctx.fillText(`${state.score[0]}  –  ${state.score[1]}`, scoreCenter, y + boardHeight / 2);

  const serverX = state.server === 0
    ? x + 7 * scale
    : x + boardWidth - 7 * scale;
  ctx.beginPath();
  ctx.arc(serverX, y + boardHeight / 2, 4 * scale, 0, Math.PI * 2);
  ctx.fillStyle = "#ffdf6e";
  ctx.fill();

  if (recording) {
    const recWidth = 72 * scale;
    roundedRectPath(ctx, width - recWidth - 15 * scale, 15 * scale, recWidth, 28 * scale, 8 * scale);
    ctx.fillStyle = "rgba(184, 59, 52, 0.92)";
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = `850 ${11 * scale}px system-ui`;
    ctx.textAlign = "center";
    ctx.fillText(`REC ${formatMatchTime(currentMatchTime())}`, width - recWidth / 2 - 15 * scale, 29 * scale);
  }
  ctx.restore();
}

function drawRecordingBadge(ctx, width) {
  const scale = Math.max(0.7, Math.min(1.35, width / 1000));
  const recWidth = 72 * scale;
  ctx.save();
  roundedRectPath(ctx, width - recWidth - 15 * scale, 15 * scale, recWidth, 28 * scale, 8 * scale);
  ctx.fillStyle = "rgba(184, 59, 52, 0.92)";
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `850 ${11 * scale}px system-ui`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`REC ${formatMatchTime(currentMatchTime())}`, width - recWidth / 2 - 15 * scale, 29 * scale);
  ctx.restore();
}

function ensureBroadcastCanvas() {
  const sourceWidth = els.cameraFeed.videoWidth || 1280;
  const sourceHeight = els.cameraFeed.videoHeight || 720;
  const maxWidth = 1280;
  const scale = Math.min(1, maxWidth / Math.max(1, sourceWidth));
  const width = Math.max(640, Math.round(sourceWidth * scale));
  const height = Math.max(360, Math.round(sourceHeight * scale));
  const canvas = state.match.broadcastCanvas || document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  state.match.broadcastCanvas = canvas;
  return canvas;
}

function drawBroadcastFrame() {
  if (!state.match.broadcastCanvas || !state.match.recording) return;
  const canvas = state.match.broadcastCanvas;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#10211d";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (els.cameraFeed.readyState >= 2) {
    ctx.drawImage(els.cameraFeed, 0, 0, canvas.width, canvas.height);
  }
  if (state.match.broadcastOverlay) {
    ctx.drawImage(els.visionCanvas, 0, 0, canvas.width, canvas.height);
    drawRecordingBadge(ctx, canvas.width);
    ctx.save();
    ctx.fillStyle = "rgba(8, 25, 22, 0.7)";
    ctx.fillRect(12, canvas.height - 34, 222, 22);
    ctx.fillStyle = "#f4fbf8";
    ctx.font = "700 12px system-ui";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("BADMINTON MATCH STUDIO", 23, canvas.height - 23);
    ctx.restore();
  }
  state.match.broadcastAnimationId = requestAnimationFrame(drawBroadcastFrame);
}

function startBroadcastComposition() {
  if (!state.match.broadcastOverlay || !broadcastCompositionSupported()) return null;
  const canvas = ensureBroadcastCanvas();
  state.match.recording = true;
  drawOverlay(state.ai.lastCandidate);
  drawBroadcastFrame();
  try {
    const stream = canvas.captureStream(30);
    state.match.broadcastStream = stream;
    state.match.recordingMode = "broadcast";
    return stream;
  } catch (error) {
    stopBroadcastComposition();
    return null;
  }
}

function stopBroadcastComposition() {
  if (state.match.broadcastAnimationId) {
    cancelAnimationFrame(state.match.broadcastAnimationId);
  }
  state.match.broadcastAnimationId = null;
  if (state.match.broadcastStream) {
    state.match.broadcastStream.getTracks().forEach(track => track.stop());
  }
  state.match.broadcastStream = null;
  state.match.broadcastCanvas = null;
}

function startMatchRecording() {
  if (
    !state.ai.stream ||
    state.match.recording ||
    !window.MediaRecorder ||
    !scoringPolicy.canRecordSource(state.match.sourceMode)
  ) {
    setAiStatus("Open camera", "warn");
    return;
  }

  releaseSourceUrl();
  resetMatchSession("camera");
  state.match.sessionId = window.crypto?.randomUUID?.() || `${Date.now()}`;
  state.match.startedIso = new Date().toISOString();
  state.match.startedAt = performance.now();
  const mimeType = supportedRecordingMimeType();
  let recordingStream = startBroadcastComposition() || state.ai.stream;
  if (state.match.recordingMode !== "broadcast") state.match.recordingMode = "raw";
  let recorder;
  try {
    recorder = mimeType
      ? new MediaRecorder(recordingStream, { mimeType, videoBitsPerSecond: 5_000_000 })
      : new MediaRecorder(recordingStream);
  } catch (error) {
    if (state.match.recordingMode === "broadcast") {
      stopBroadcastComposition();
      state.match.recordingMode = "raw";
      recordingStream = state.ai.stream;
      try {
        recorder = mimeType
          ? new MediaRecorder(recordingStream, { mimeType, videoBitsPerSecond: 5_000_000 })
          : new MediaRecorder(recordingStream);
      } catch (fallbackError) {
        resetMatchSession("camera");
        setAiStatus("Recording unavailable", "warn");
        return;
      }
    } else {
      resetMatchSession("camera");
      setAiStatus("Recording unavailable", "warn");
      return;
    }
  }

  state.match.recorder = recorder;
  state.match.recording = true;
  state.match.chunks = [];

  recorder.addEventListener("dataavailable", event => {
    if (event.data?.size) state.match.chunks.push(event.data);
  });

  recorder.addEventListener("error", () => {
    state.match.recording = false;
    if (state.match.timerId) clearInterval(state.match.timerId);
    state.match.timerId = null;
    stopBroadcastComposition();
    setAiStatus("Recording error", "warn");
    renderMatchStudio();
  });

  recorder.addEventListener("stop", () => {
    const type = recorder.mimeType || mimeType || "video/webm";
    state.match.recordingBlob = new Blob(state.match.chunks, { type });
    state.match.recordingUrl = URL.createObjectURL(state.match.recordingBlob);
    state.match.sourceMode = "review";
    state.match.recorder = null;
    state.match.chunks = [];
    stopBroadcastComposition();
    stopCameraStream();
    els.cameraFeed.srcObject = null;
    els.cameraFeed.src = state.match.recordingUrl;
    els.cameraFeed.controls = true;
    els.cameraFeed.loop = false;
    els.cameraFeed.muted = true;
    els.cameraFeed.autoplay = false;
    els.cameraFeed.load();
    els.videoEmpty.classList.add("hidden");
    setAiStatus("Replay ready", "live");
    renderAiControls();
    renderMatchStudio();
  });

  try {
    recorder.start(500);
  } catch (error) {
    state.match.recording = false;
    state.match.recorder = null;
    stopBroadcastComposition();
    setAiStatus("Recording unavailable", "warn");
    renderMatchStudio();
    return;
  }
  recordMatchEvent("session", "Match recording started", `${teamName(0)} vs ${teamName(1)}`);
  state.match.timerId = setInterval(renderMatchStudio, 250);
  setAiStatus("Recording match", "live");
  renderMatchStudio();
}

function stopMatchRecording() {
  if (!state.match.recording || !state.match.recorder) return;
  recordMatchEvent("session", "Match recording stopped", `Score ${state.score[0]}-${state.score[1]}`);
  state.match.elapsed = currentMatchTime();
  state.match.recording = false;
  if (state.match.timerId) clearInterval(state.match.timerId);
  state.match.timerId = null;
  if (state.ai.tracking) stopTracking();
  state.match.recorder.stop();
  renderMatchStudio();
}

function buildAutomaticHighlightQueue() {
  const ranked = state.match.events
    .filter(event => {
      if (event.type === "tag") return true;
      if (event.type === "point" || event.type === "fault") return Number(event.rallyShots) >= 4;
      if (event.type === "call") return Number(event.confidence) >= 0.7;
      if (event.type === "challenge" || event.type === "review") return true;
      if (event.type === "shot") {
        return event.shotType === "Smash" && Number(event.shotConfidence) >= 0.62;
      }
      return false;
    })
    .map(event => ({
      event,
      rank: event.type === "tag"
        ? 100
        : event.type === "shot"
          ? 72 + (Number(event.peakSpeed) || 0) * 12
          : event.type === "challenge"
            ? 88
            : event.type === "review"
              ? 82
          : (Number(event.rallyShots) || 0) * 8 + (Number(event.confidence) || 0) * 20
    }))
    .sort((a, b) => b.rank - a.rank || a.event.time - b.event.time);

  if (!ranked.length) {
    state.match.events
      .filter(event => event.type === "point" || event.type === "fault")
      .slice(-5)
      .forEach(event => ranked.push({ event, rank: 1 }));
  }

  const selected = [];
  ranked.forEach(item => {
    if (selected.some(existing => Math.abs(existing.time - item.event.time) < 3)) return;
    selected.push(item.event);
  });
  return selected.sort((a, b) => a.time - b.time).slice(0, 12);
}

function seekToMatchEvent(eventId, leadSeconds = 2.5, keepHighlightMode = false) {
  const event = state.match.events.find(item => item.id === eventId);
  if (!event || state.match.recording || !["clip", "review"].includes(state.match.sourceMode)) return;
  if (!keepHighlightMode) stopHighlightReel();
  const start = Math.max(0, event.time - leadSeconds);
  const duration = Number.isFinite(els.cameraFeed.duration) ? els.cameraFeed.duration : event.time + 4;
  els.cameraFeed.currentTime = Math.min(start, duration);
  state.match.replayEnd = Math.min(duration, event.time + 3.5);
  els.cameraFeed.play().catch(() => {});
  renderMatchStudio();
}

function playCurrentHighlight() {
  const event = state.match.highlightQueue[state.match.highlightIndex];
  if (!event) {
    stopHighlightReel();
    return;
  }
  seekToMatchEvent(event.id, 4, true);
}

function playHighlightReel() {
  if (state.match.highlightPlaying) {
    stopHighlightReel();
    return;
  }
  if (!["clip", "review"].includes(state.match.sourceMode)) return;
  const queue = buildAutomaticHighlightQueue();
  if (!queue.length) return;
  state.match.highlightQueue = queue;
  state.match.highlightIndex = 0;
  state.match.highlightPlaying = true;
  playCurrentHighlight();
  renderMatchStudio();
}

function advanceHighlightReel() {
  if (!state.match.highlightPlaying) return;
  state.match.highlightIndex += 1;
  if (state.match.highlightIndex >= state.match.highlightQueue.length) {
    stopHighlightReel();
    return;
  }
  state.match.highlightTimerId = setTimeout(() => {
    state.match.highlightTimerId = null;
    playCurrentHighlight();
  }, 450);
  renderMatchStudio();
}

function stopHighlightReel() {
  if (state.match.highlightTimerId) clearTimeout(state.match.highlightTimerId);
  state.match.highlightTimerId = null;
  state.match.highlightPlaying = false;
  state.match.highlightQueue = [];
  state.match.highlightIndex = -1;
  state.match.replayEnd = null;
  if (els.highlightReel) renderMatchStudio();
}

function replayLastMatchEvent() {
  stopHighlightReel();
  const event = [...state.match.events].reverse().find(item => !["session"].includes(item.type));
  if (event) seekToMatchEvent(event.id, 4);
}

function downloadMatchRecording() {
  if (!state.match.recordingBlob) return;
  const url = URL.createObjectURL(state.match.recordingBlob);
  const link = document.createElement("a");
  link.href = url;
  const type = state.match.recordingBlob.type || "";
  const extension = type.includes("mp4")
    ? "mp4"
    : type.includes("quicktime")
      ? "mov"
      : "webm";
  link.download = `${sessionFileStem()}.${extension}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildMatchReport() {
  const scoringEvents = state.match.events.filter(event => event.type === "point" || event.type === "fault");
  const shotEvents = state.match.events.filter(event => event.type === "shot");
  const callEvents = state.match.events.filter(event => event.type === "call");
  const reviewEvents = state.match.events.filter(event => event.type === "review");
  const challengeEvents = state.match.events.filter(event => event.type === "challenge");
  const highlightEvents = state.match.events.filter(event => event.type === "tag");
  const longestRally = scoringEvents.reduce(
    (longest, event) => Math.max(longest, Number(event.rallyShots) || 0),
    state.ai.rally.shots
  );
  const completedRallies = scoringEvents.filter(event => Number(event.rallyShots) > 0);
  const averageRallyShots = completedRallies.length
    ? completedRallies.reduce((sum, event) => sum + Number(event.rallyShots), 0) / completedRallies.length
    : 0;
  const shotSummary = summarizeShotEvents(shotEvents);
  const smartCourt = smartCourtReadiness();
  const validationReport = buildValidationReport();
  const reviewPackages = callEvents
    .filter(event => event.evidencePackage)
    .map(event => ({
      eventId: event.id,
      time: event.time,
      label: event.label,
      ...event.evidencePackage
    }));

  return {
    version: 6,
    sessionId: state.match.sessionId || null,
    recordedAt: state.match.startedIso || new Date().toISOString(),
    players: [teamName(0), teamName(1)],
    finalScore: [...state.score],
    mode: state.mode,
    durationSeconds: Number(matchTimelineDuration().toFixed(3)),
    birdieTargetLocked: Boolean(state.ai.birdieProfile),
    courtCalibrated: state.ai.calibration.length === 4,
    venue: {
      name: state.ai.venue.name,
      setupReadiness: venueSetupReadiness().score,
      calibrationQuality: state.ai.calibrationQuality?.quality || 0,
      learnedLightPixels: state.ai.venue.learnedLightPixels,
      distractionMasks: state.ai.distractionZones.length,
      savedAt: state.ai.venue.savedAt || null
    },
    production: {
      recordingMode: state.match.recordingMode,
      broadcastOverlay: state.match.broadcastOverlay
    },
    officiating: {
      challengeLimit,
      challengesRemaining: [...state.match.challenges],
      challengePending: state.match.challengePending ? { ...state.match.challengePending } : null,
      lineCalls: callEvents.length,
      reviews: reviewEvents.length,
      challenges: challengeEvents.length,
      successfulChallenges: challengeEvents.filter(event => event.successful === true).length,
      unsuccessfulChallenges: challengeEvents.filter(event => event.successful === false).length,
      closeLineCalls: callEvents.filter(event => event.closeLine === true).length,
      reviewPackages
    },
    trackingDiagnostics: {
      identityConfidence: Number(state.ai.identity.confidence.toFixed(3)),
      ambiguousTargetHolds: state.ai.identity.switchHolds,
      trackingQuality: Number(state.ai.trackQuality.toFixed(3)),
      analysisFps: Number(state.ai.frameStats.fps.toFixed(2)),
      temporalFilterReady: state.ai.frameStats.temporalReady,
      rejectedGhostRatio: Number(state.ai.frameStats.ghostRatio.toFixed(4)),
      shuttleShapeScore: Number((state.ai.lastCandidate?.shuttleShapeScore || 0).toFixed(3)),
      silhouetteAsymmetry: Number((state.ai.lastCandidate?.shapeAsymmetry || 0).toFixed(3)),
      corkSkirtContrastScore: Number((state.ai.lastCandidate?.corkSkirtContrastScore || 0).toFixed(3)),
      damagedFeatherScore: Number((state.ai.lastCandidate?.damagedFeatherScore || 0).toFixed(3)),
      missingFeatherScore: Number((state.ai.lastCandidate?.missingFeatherScore || 0).toFixed(3)),
      ruffledFeatherScore: Number((state.ai.lastCandidate?.ruffledFeatherScore || 0).toFixed(3)),
      confidenceBreakdown: trackerConfidenceBreakdown(state.ai.lastCandidate),
      shuttleCondition: shuttleConditionSummary(),
      motionBlurScore: Number((state.ai.lastCandidate?.motionBlurScore || 0).toFixed(3)),
      playerGearInfluence: Number((state.ai.lastCandidate?.playerGearInfluence || 0).toFixed(3)),
      racketSweepInfluence: Number((state.ai.lastCandidate?.racketSweepInfluence || 0).toFixed(3)),
      acquisitionProofScore: Number((state.ai.lastCandidate?.acquisitionProofScore || 0).toFixed(3)),
      trajectoryShapeScore: Number((state.ai.lastCandidate?.trajectoryShapeScore || 0).toFixed(3)),
      trajectorySmoothnessScore: Number((state.ai.lastCandidate?.trajectorySmoothnessScore || 0).toFixed(3)),
      trajectoryJitter: Number((state.ai.lastCandidate?.trajectoryJitter || 0).toFixed(3)),
      reacquisitionProofScore: Number((state.ai.lastCandidate?.reacquisitionProofScore || 0).toFixed(3)),
      reacquisitionPredictionScore: Number((state.ai.lastCandidate?.reacquisitionPredictionScore || 0).toFixed(3)),
      reacquisitionPathDistance: Number((state.ai.lastCandidate?.reacquisitionPathDistance || 0).toFixed(4)),
      rejectedAcquisitionFlashes: state.ai.acquisitionProof?.rejectedFlashes || 0,
      rejectionAudit: { ...(state.ai.rejectionAudit || createRejectionAuditState()) },
      flightContinuityScore: Number((state.ai.lastCandidate?.flightContinuityScore || 0).toFixed(3)),
      flightAcceleration: Number((state.ai.lastCandidate?.flightAcceleration || 0).toFixed(3)),
      flightContactOverride: Boolean(state.ai.lastCandidate?.flightContactOverride),
      courtLineInfluence: Number((state.ai.lastCandidate?.courtLineInfluence || 0).toFixed(3)),
      nearestCourtLine: state.ai.lastCandidate?.nearestCourtLine || null,
      netTapeInfluence: Number((state.ai.lastCandidate?.netTapeInfluence || 0).toFixed(3)),
      nearNetTape: Boolean(state.ai.lastCandidate?.nearNetTape),
      searchMode: state.ai.searchRegion.mode,
      searchCoverage: Number(state.ai.searchRegion.coverage.toFixed(3)),
      smartCourtReadiness: {
        score: smartCourt.score,
        canAutoScore: smartCourt.canAutoScore,
        issues: smartCourt.issues,
        checks: smartCourt.checks
      },
      playerZones: (state.ai.players?.zones || []).map(zone => ({
        team: zone.team,
        confidence: Number((zone.confidence || 0).toFixed(3)),
        courtX: Number((zone.courtX || 0).toFixed(3)),
        courtY: Number((zone.courtY || 0).toFixed(3)),
        motionPixels: zone.motionPixels || 0
      })),
      lastHitterSource: state.ai.players?.lastAttribution?.source || "manual",
      lastHitterConfidence: Number((state.ai.players?.lastAttribution?.confidence || 0).toFixed(3))
    },
    trackingValidation: validationReport,
    analytics: {
      points: scoringEvents.length,
      trackedShots: shotEvents.length,
      validationSamples: validationReport.summary.total,
      validationRealSamples: validationReport.sourceCoverage?.realSamples || 0,
      validationNonVideoSamples: validationReport.sourceCoverage?.nonVideoSamples || 0,
      validationFrameEvidenceSamples: validationReport.frameEvidenceCoverage?.frameEvidenceSamples || 0,
      validationDistinctFrames: validationReport.frameEvidenceCoverage?.distinctFrames || 0,
      validationStrongProofSamples: validationReport.proofQualityCoverage?.strongProofSamples || 0,
      validationAverageBirdieProof: validationReport.proofQualityCoverage?.averageBirdieScore || 0,
      validationAverageFalseTargetRisk: validationReport.proofQualityCoverage?.averageFalseTargetRisk || 0,
      validationMultiFrameTracks: validationReport.trackProofCoverage?.multiFrameSamples || 0,
      validationAverageMotionQuality: validationReport.trackProofCoverage?.averageMotionQuality || 0,
      validationAverageTrackPoints: validationReport.trackProofCoverage?.averageTrackPoints || 0,
      validationDiversityReady: Boolean(validationReport.diversityCoverage?.rallyDiversityReady),
      validationPositionZones: validationReport.diversityCoverage?.positionZones || 0,
      validationTimeSpan: validationReport.diversityCoverage?.timeSpan || 0,
      validationHitRate: validationReport.summary.hitRate,
      validationFalseTargets: validationReport.summary.falseTargets,
      validationMisses: validationReport.summary.missedBirdie,
      lineCalls: callEvents.length,
      closeLineCalls: callEvents.filter(event => event.closeLine === true).length,
      reviews: reviewEvents.length,
      challenges: challengeEvents.length,
      highlights: highlightEvents.length,
      longestRallyShots: longestRally,
      averageRallyShots: Number(averageRallyShots.toFixed(2)),
      fastestShot: Number(shotSummary.fastest.toFixed(3)),
      fastestShotType: shotSummary.fastestType || null,
      topShotType: shotSummary.topType || null,
      shotTypes: shotSummary.typeCounts,
      players: shotSummary.byPlayer.map((player, index) => ({
        team: index,
        name: teamName(index),
        trackedShots: player.total,
        fastestShot: Number(player.fastest.toFixed(3)),
        shotTypes: player.types
      }))
    },
    events: state.match.events
  };
}

function exportMatchReport() {
  if (!state.match.events.length) return;
  const report = buildMatchReport();
  const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${sessionFileStem()}-report.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function saveCurrentMatch() {
  if (!state.match.events.length || state.match.libraryLoading) return;
  state.match.libraryLoading = true;
  state.match.libraryMessage = "Saving match locally...";
  renderMatchLibrary();
  renderMatchStudio();

  if (!state.match.sessionId) {
    state.match.sessionId = window.crypto?.randomUUID?.() || `${Date.now()}`;
  }
  if (!state.match.startedIso) state.match.startedIso = new Date().toISOString();

  const report = buildMatchReport();
  const record = {
    id: state.match.sessionId,
    createdAt: state.match.startedIso,
    updatedAt: new Date().toISOString(),
    title: `${report.players[0]} vs ${report.players[1]}`,
    report,
    videoBlob: state.match.recordingBlob || null
  };

  try {
    await writeSavedMatch(record);
    state.match.libraryMessage = state.match.recordingBlob
      ? "Match video and report saved locally."
      : "Match report saved locally.";
  } catch (error) {
    state.match.libraryMessage = error.name === "QuotaExceededError"
      ? "Browser storage is full. Download the video and remove older matches."
      : error.message || "Could not save match.";
  } finally {
    state.match.libraryLoading = false;
    await refreshMatchLibrary(state.match.libraryMessage);
  }
}

async function openSavedMatch(id) {
  const saved = state.match.library.find(match => match.id === id);
  if (!saved) return;
  if (state.ai.tracking) stopTracking();
  stopCameraStream();
  releaseSourceUrl();
  resetMatchSession(saved.videoBlob ? "review" : "saved");

  const report = saved.report || {};
  const players = report.players || ["Team A", "Team B"];
  els.teamNames[0].value = players[0];
  els.teamNames[1].value = players[1];
  state.score = [...(report.finalScore || [0, 0])];
  state.mode = report.mode === "doubles" ? "doubles" : "singles";
  state.server = state.score[0] >= state.score[1] ? 0 : 1;
  state.match.sessionId = saved.id;
  state.match.startedIso = saved.createdAt;
  state.match.elapsed = Number(report.durationSeconds) || 0;
  restoreChallengeState(report.officiating);
  state.match.events = (report.events || []).map(event => ({
    ...event,
    score: Array.isArray(event.score) ? [...event.score] : [0, 0]
  }));
  state.ai.validation = {
    samples: Array.isArray(report.trackingValidation?.samples)
      ? report.trackingValidation.samples.map(sample => ({ ...sample }))
      : [],
    message: report.trackingValidation?.summary?.total
      ? `Loaded ${report.trackingValidation.summary.total} validation sample${report.trackingValidation.summary.total === 1 ? "" : "s"}.`
      : ""
  };
  state.match.recordingBlob = saved.videoBlob || null;
  state.log = [`Opened saved match: ${players[0]} ${state.score[0]}-${state.score[1]} ${players[1]}.`];

  if (saved.videoBlob) {
    state.match.recordingUrl = URL.createObjectURL(saved.videoBlob);
    els.cameraFeed.srcObject = null;
    els.cameraFeed.src = state.match.recordingUrl;
    els.cameraFeed.controls = true;
    els.cameraFeed.loop = false;
    els.cameraFeed.muted = true;
    els.cameraFeed.autoplay = false;
    els.cameraFeed.load();
    els.videoEmpty.classList.add("hidden");
    setAiStatus("Saved replay", "live");
  } else {
    els.cameraFeed.removeAttribute("src");
    els.cameraFeed.load();
    showVideoEmpty("Report only", "This saved match does not include video.");
    setAiStatus("Report loaded", "idle");
  }

  syncControls();
  render();
  renderMatchStudio();
}

async function deleteSavedMatch(id) {
  const saved = state.match.library.find(match => match.id === id);
  if (!saved) return;
  const title = saved.title || "this saved match";
  if (!window.confirm(`Delete ${title} from this browser? This cannot be undone.`)) return;

  state.match.libraryLoading = true;
  state.match.libraryMessage = "Deleting saved match...";
  renderMatchLibrary();
  try {
    await removeSavedMatch(id);
    await refreshMatchLibrary("Saved match deleted.");
  } catch (error) {
    state.match.libraryLoading = false;
    state.match.libraryMessage = error.message || "Could not delete saved match.";
    renderMatchLibrary();
  }
}

function handleMatchLibraryClick(event) {
  const openButton = event.target.closest("[data-library-open]");
  if (openButton) {
    openSavedMatch(openButton.dataset.libraryOpen);
    return;
  }
  const deleteButton = event.target.closest("[data-library-delete]");
  if (deleteButton) deleteSavedMatch(deleteButton.dataset.libraryDelete);
}

function handleMatchEventClick(event) {
  const button = event.target.closest("[data-match-event]");
  if (button) seekToMatchEvent(button.dataset.matchEvent);
}

function calibrationAssessment(points) {
  if (!Array.isArray(points) || points.length !== 4) {
    return { valid: false, quality: 0, issue: "Pick all four court corners." };
  }
  if (points.some(point => !Number.isFinite(point.x) || !Number.isFinite(point.y))) {
    return { valid: false, quality: 0, issue: "One or more court points are invalid." };
  }

  const crossProducts = points.map((point, index) => {
    const next = points[(index + 1) % points.length];
    const after = points[(index + 2) % points.length];
    return (next.x - point.x) * (after.y - next.y) -
      (next.y - point.y) * (after.x - next.x);
  });
  const convex = crossProducts.every(value => value > 0.002);
  const signedArea = points.reduce((sum, point, index) => {
    const next = points[(index + 1) % points.length];
    return sum + point.x * next.y - next.x * point.y;
  }, 0) / 2;
  const area = Math.abs(signedArea);
  const [tl, tr, br, bl] = points;
  const topWidth = Math.hypot(tr.x - tl.x, tr.y - tl.y);
  const bottomWidth = Math.hypot(br.x - bl.x, br.y - bl.y);
  const leftHeight = Math.hypot(bl.x - tl.x, bl.y - tl.y);
  const rightHeight = Math.hypot(br.x - tr.x, br.y - tr.y);
  const topAboveBottom = (tl.y + tr.y) / 2 + 0.06 < (bl.y + br.y) / 2;
  const leftBeforeRight = (tl.x + bl.x) / 2 + 0.06 < (tr.x + br.x) / 2;
  const edgesLargeEnough = Math.min(topWidth, bottomWidth, leftHeight, rightHeight) >= 0.12;

  if (!convex) {
    return { valid: false, quality: 0, issue: "Court corners cross or are out of order. Pick TL, TR, BR, BL." };
  }
  if (!topAboveBottom || !leftBeforeRight) {
    return { valid: false, quality: 0, issue: "Court orientation is invalid. Pick top-left clockwise." };
  }
  if (area < 0.065 || !edgesLargeEnough) {
    return { valid: false, quality: 0, issue: "The selected court is too small for reliable tracking." };
  }

  const areaScore = clamp((area - 0.065) / 0.38);
  const widthBalance = Math.min(topWidth, bottomWidth) / Math.max(topWidth, bottomWidth);
  const heightBalance = Math.min(leftHeight, rightHeight) / Math.max(leftHeight, rightHeight);
  const edgeScore = clamp(Math.min(topWidth, bottomWidth, leftHeight, rightHeight) / 0.42);
  const quality = Math.round(clamp(
    areaScore * 0.42 +
    widthBalance * 0.2 +
    heightBalance * 0.18 +
    edgeScore * 0.2
  ) * 100);

  return {
    valid: true,
    quality: Math.max(42, quality),
    issue: "",
    area: Number(area.toFixed(4))
  };
}

function encodeBinaryMask(mask) {
  if (!mask?.length) return [];
  const ranges = [];
  let start = -1;
  for (let index = 0; index <= mask.length; index += 1) {
    const active = index < mask.length && mask[index] > 0;
    if (active && start === -1) start = index;
    if (!active && start !== -1) {
      ranges.push([start, index - start]);
      start = -1;
    }
  }
  return ranges;
}

function decodeBinaryMask(ranges, length) {
  const mask = new Uint8Array(Math.max(0, Number(length) || 0));
  if (!Array.isArray(ranges)) return mask;
  ranges.forEach(range => {
    const start = Math.max(0, Math.floor(Number(range?.[0]) || 0));
    const count = Math.max(0, Math.floor(Number(range?.[1]) || 0));
    mask.fill(1, start, Math.min(mask.length, start + count));
  });
  return mask;
}

function buildLearnedLightMask(counts, width, height, frameCount) {
  const total = Math.max(0, width * height);
  const rawMask = new Uint8Array(total);
  const threshold = Math.ceil(Math.max(1, frameCount) * 0.78);
  for (let index = 0; index < total; index += 1) {
    if ((counts?.[index] || 0) >= threshold) rawMask[index] = 1;
  }

  const mask = new Uint8Array(rawMask);
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const index = y * width + x;
      if (!rawMask[index]) continue;
      mask[index - 1] = 1;
      mask[index + 1] = 1;
      mask[index - width] = 1;
      mask[index + width] = 1;
    }
  }
  return mask;
}

function sanitizeDistractionZones(zones) {
  if (!Array.isArray(zones)) return [];
  return zones
    .filter(zone => Number.isFinite(zone?.x) && Number.isFinite(zone?.y))
    .slice(-24)
    .map(zone => ({
      x: Number(clamp(zone.x).toFixed(5)),
      y: Number(clamp(zone.y).toFixed(5)),
      radius: Number(clamp(Number(zone.radius) || 0.045, 0.018, 0.12).toFixed(5)),
      label: String(zone.label || "Distraction").slice(0, 32)
    }));
}

function distractionZoneAt(displayX, displayY) {
  return state.ai.distractionZones.find(zone => (
    Math.hypot(displayX - zone.x, displayY - zone.y) <= zone.radius
  )) || null;
}

function shouldSuppressDistraction(displayX, displayY, motionScore, nearPrediction) {
  return Boolean(
    distractionZoneAt(displayX, displayY) &&
    !nearPrediction &&
    motionScore < 0.62
  );
}

function addDistractionZone(displayX, displayY, {
  radius = 0.045,
  label = "Distraction"
} = {}) {
  state.ai.distractionZones = sanitizeDistractionZones([
    ...state.ai.distractionZones,
    { x: displayX, y: displayY, radius, label }
  ]);
  state.ai.venue.message = `${state.ai.distractionZones.length} distraction area${state.ai.distractionZones.length === 1 ? "" : "s"} masked. Save setup to reuse them.`;
  state.ai.lastCandidate = null;
  state.ai.trail = [];
  state.ai.motionModel = createMotionModel();
  state.ai.identity = createIdentityState();
  resetPlayerTracking();
  state.ai.searchRegion = createFullSearchRegion();
  state.ai.candidateStreak = 0;
  state.ai.trackQuality *= 0.5;
  renderAiControls();
  drawOverlay();
}

function beginDistractionMask() {
  if (!hasAi || !hasVideoSource()) {
    state.ai.venue.message = "Open a camera or clip before masking a distraction.";
    renderVenueSetup();
    return;
  }
  state.ai.selectingDistraction = !state.ai.selectingDistraction;
  if (state.ai.selectingDistraction) {
    state.ai.selectingBirdie = false;
    if (state.ai.validation) state.ai.validation.correctingMissedBirdie = false;
    state.ai.calibrating = false;
    setAiStatus("Click distraction", "warn");
  } else {
    setAiStatus(state.ai.tracking ? "Tracking birdie" : "Ready", state.ai.tracking ? "live" : "idle");
  }
  renderAiControls();
  drawOverlay();
}

function maskCurrentTarget() {
  const candidate = state.ai.lastCandidate;
  if (!candidate) {
    state.ai.venue.message = "No current false target is available to mask.";
    renderVenueSetup();
    return;
  }
  const radius = clamp(
    0.026 + Math.sqrt(Math.max(1, candidate.count || 1)) / 300,
    0.032,
    0.09
  );
  addDistractionZone(candidate.displayX, candidate.displayY, {
    radius,
    label: "Rejected target"
  });
  setAiStatus("False target masked", "live");
}

function undoDistractionZone() {
  if (!state.ai.distractionZones.length) return;
  state.ai.distractionZones = state.ai.distractionZones.slice(0, -1);
  state.ai.venue.message = state.ai.distractionZones.length
    ? `${state.ai.distractionZones.length} distraction area${state.ai.distractionZones.length === 1 ? "" : "s"} remain masked.`
    : "All manually masked distractions were removed.";
  renderAiControls();
  drawOverlay();
}

function venueSetupReadiness() {
  const calibration = state.ai.calibrationQuality || calibrationAssessment(state.ai.calibration);
  const calibrationScore = calibration.valid ? calibration.quality * 0.55 : 0;
  const validationHotspotCount = validationFalseTargetHotspots().length;
  const lightsScore = state.ai.venue.learnedLightPixels > 0 ||
    state.ai.distractionZones.length > 0 ||
    validationHotspotCount > 0
    ? 20
    : 0;
  const birdieScore = state.ai.birdieProfile ? 15 : 0;
  const cameraScore = state.ai.frameStats.lastFrameAt > 0 &&
    state.ai.frameStats.stable &&
    state.ai.frameStats.exposure === "Good"
    ? 10
    : 0;
  const score = Math.round(clamp((calibrationScore + lightsScore + birdieScore + cameraScore) / 100) * 100);
  return { score, calibration };
}

function smartCourtReadiness() {
  const venue = venueSetupReadiness();
  const stats = state.ai.frameStats;
  const now = performance.now();
  const hasFrame = stats.lastFrameAt > 0;
  const stable = hasFrame && stats.stable && now >= state.ai.sceneHoldUntil;
  const exposureGood = hasFrame && stats.exposure === "Good";
  const fpsGood = Number(stats.fps) >= 18;
  const temporalReady = Boolean(stats.temporalReady);
  const birdieReady = Boolean(state.ai.birdieProfile) || state.ai.trackQuality >= 0.72;
  const searchReady = (
    state.ai.searchRegion.mode === "focused" ||
    (
      state.ai.trackQuality >= 0.72 &&
      Number(state.ai.searchRegion.coverage) > 0 &&
      Number(state.ai.searchRegion.coverage) <= 0.42
    )
  );
  const validationHotspotCount = validationFalseTargetHotspots().length;
  const glareReady = state.ai.venue.learnedLightPixels > 0 ||
    state.ai.distractionZones.length > 0 ||
    validationHotspotCount > 0;
  const playerConfidence = Math.max(
    0,
    ...(state.ai.players?.zones || []).map(zone => Number(zone.confidence) || 0)
  );
  const playerReady = playerConfidence >= 0.28;
  const validationTrust = validationTrustSummary();
  const shuttleCondition = shuttleConditionSummary();
  const conditionCoverage = validationShuttleConditionCoverage();
  const missingConditionNeedsValidation = Boolean(
    shuttleCondition.missingFeatherScore >= 0.24 &&
    !conditionCoverage.missingFeatherReady
  );
  const ruffledConditionNeedsValidation = Boolean(
    shuttleCondition.ruffledFeatherScore >= 0.24 &&
    !conditionCoverage.ruffledFeatherReady
  );
  const wornShuttleNeedsValidation = Boolean(
    shuttleCondition.score >= 0.42 &&
    (
      !conditionCoverage.wornCoverageReady ||
      missingConditionNeedsValidation ||
      ruffledConditionNeedsValidation
    )
  );

  const score = Math.round(
    (venue.calibration.valid ? clamp(venue.calibration.quality / 100) * 24 : 0) +
    (stable ? 14 : 0) +
    (exposureGood ? 10 : 0) +
    (fpsGood ? 10 : hasFrame && stats.fps >= 12 ? 5 : 0) +
    (temporalReady ? 12 : 0) +
    (birdieReady ? 16 : 0) +
    (searchReady ? 9 : 0) +
    (glareReady ? 3 : 0) +
    (playerReady ? 2 : 0) +
    validationTrust.scoreBonus
  );

  const issues = [];
  if (!venue.calibration.valid) issues.push("calibrate the court");
  if (!hasFrame) issues.push("load camera or clip");
  else {
    if (!stable) issues.push("stabilize camera");
    if (!exposureGood) issues.push("fix exposure");
    if (!fpsGood) issues.push("raise analysis FPS");
    if (!temporalReady) issues.push("let temporal filter learn");
  }
  if (!birdieReady) issues.push("lock or reacquire the birdie");
  if (!searchReady) issues.push("build a focused shuttle track");
  if (!glareReady) issues.push("learn lights, mask distractions, or label false targets");
  if (missingConditionNeedsValidation) issues.push("validate missing-feather shuttle samples");
  if (ruffledConditionNeedsValidation) issues.push("validate ruffled-feather shuttle samples");
  if (wornShuttleNeedsValidation && !missingConditionNeedsValidation && !ruffledConditionNeedsValidation) {
    issues.push("validate worn or ruffled shuttle samples");
  }
  validationTrust.issues.forEach(issue => issues.push(issue));

  const canAutoScore = Boolean(
    venue.calibration.valid &&
    stable &&
    exposureGood &&
    temporalReady &&
    birdieReady &&
    searchReady &&
    !wornShuttleNeedsValidation &&
    validationTrust.canAutoScore &&
    score >= 74
  );

  return {
    score: clamp(score, 0, 100),
    canAutoScore,
    issues,
    checks: {
      calibration: venue.calibration.valid,
      calibrationQuality: venue.calibration.quality || 0,
      stable,
      exposureGood,
      fpsGood,
      fps: Number(stats.fps) || 0,
      temporalReady,
      birdieReady,
      searchReady,
      searchMode: state.ai.searchRegion.mode,
      searchCoverage: Number(state.ai.searchRegion.coverage) || 0,
      glareReady,
      validationHotspots: validationHotspotCount,
      playerReady,
      playerConfidence: Number(playerConfidence.toFixed(3)),
      shuttleCondition,
      conditionCoverage,
      wornShuttleNeedsValidation,
      missingConditionNeedsValidation,
      ruffledConditionNeedsValidation,
      validationTrust: {
        label: validationTrust.label,
        samples: validationTrust.total,
        realSamples: validationTrust.sourceCoverage?.realSamples || 0,
        nonVideoSamples: validationTrust.sourceCoverage?.nonVideoSamples || 0,
        sourceModes: validationTrust.sourceCoverage?.sourceModes || {},
        realSourceReady: Boolean(validationTrust.sourceCoverage?.realSourceReady),
        frameEvidenceReady: Boolean(validationTrust.frameEvidenceCoverage?.frameEvidenceReady),
        frameEvidenceSamples: validationTrust.frameEvidenceCoverage?.frameEvidenceSamples || 0,
        distinctFrames: validationTrust.frameEvidenceCoverage?.distinctFrames || 0,
        proofQualityReady: Boolean(validationTrust.proofQualityCoverage?.proofQualityReady),
        strongProofSamples: validationTrust.proofQualityCoverage?.strongProofSamples || 0,
        averageBirdieScore: validationTrust.proofQualityCoverage?.averageBirdieScore || 0,
        averageFalseTargetRisk: validationTrust.proofQualityCoverage?.averageFalseTargetRisk || 0,
        trackProofReady: Boolean(validationTrust.trackProofCoverage?.trackProofReady),
        multiFrameSamples: validationTrust.trackProofCoverage?.multiFrameSamples || 0,
        averageMotionQuality: validationTrust.trackProofCoverage?.averageMotionQuality || 0,
        averageTrackPoints: validationTrust.trackProofCoverage?.averageTrackPoints || 0,
        diversityReady: Boolean(validationTrust.diversityCoverage?.rallyDiversityReady),
        birdieEvidenceSamples: validationTrust.diversityCoverage?.birdieEvidenceSamples || 0,
        positionSamples: validationTrust.diversityCoverage?.positionSamples || 0,
        positionZones: validationTrust.diversityCoverage?.positionZones || 0,
        timeSamples: validationTrust.diversityCoverage?.timeSamples || 0,
        timeBuckets: validationTrust.diversityCoverage?.timeBuckets || 0,
        timeSpan: validationTrust.diversityCoverage?.timeSpan || 0,
        hitRate: validationTrust.hitRate,
        falseTargets: validationTrust.falseTargets,
        misses: validationTrust.missedBirdie,
        trusted: validationTrust.trusted,
        blocksAutoScore: validationTrust.blocksAutoScore,
        issues: validationTrust.issues
      }
    }
  };
}

function renderVenueSetup() {
  if (!hasAi || !els.setupQuality || !els.setupHint) return;
  const readiness = venueSetupReadiness();
  if (els.venueName && document.activeElement !== els.venueName) {
    els.venueName.value = state.ai.venue.name;
  }

  els.setupQuality.textContent = readiness.calibration.valid
    ? `${readiness.score}% ready`
    : "Needs calibration";
  els.setupQuality.className = readiness.score >= 70 ? "good" : readiness.calibration.valid ? "warn" : "";
  els.scanLights.disabled = !hasVideoSource() || state.ai.venue.lightLearning;
  els.scanLights.textContent = state.ai.venue.lightLearning
    ? `Learning ${state.ai.venue.lightLearningProgress}%`
    : state.ai.venue.learnedLightPixels
      ? "Relearn lights"
      : "Learn lights";
  els.saveSetup.disabled = !readiness.calibration.valid || state.ai.venue.lightLearning;
  els.loadSetup.disabled = !window.localStorage?.getItem(venueSetupStorageKey);
  els.clearSavedSetup.disabled = !window.localStorage?.getItem(venueSetupStorageKey);
  if (els.maskDistraction) {
    els.maskDistraction.textContent = state.ai.selectingDistraction ? "Cancel mask" : "Mask distraction";
    els.maskDistraction.classList.toggle("armed", state.ai.selectingDistraction);
    els.maskDistraction.disabled = !hasVideoSource();
  }
  if (els.maskCurrentTarget) {
    els.maskCurrentTarget.disabled = !state.ai.lastCandidate;
  }
  if (els.undoDistraction) {
    els.undoDistraction.disabled = !state.ai.distractionZones.length;
  }

  if (state.ai.venue.message) {
    els.setupHint.textContent = state.ai.venue.message;
    els.setupHint.className = state.ai.calibrationIssue ? "fail" : "pass";
  } else if (state.ai.calibrationIssue) {
    els.setupHint.textContent = state.ai.calibrationIssue;
    els.setupHint.className = "fail";
  } else if (!readiness.calibration.valid) {
    els.setupHint.textContent = "Pick TL, TR, BR, BL around the full court before tracking.";
    els.setupHint.className = "";
  } else if (!state.ai.venue.learnedLightPixels && !state.ai.distractionZones.length) {
    els.setupHint.textContent = "Court valid. Learn fixed lights, or mask a reflection that attracts the tracker.";
    els.setupHint.className = "";
  } else if (!state.ai.birdieProfile) {
    const validationHotspotCount = validationFalseTargetHotspots().length;
    els.setupHint.textContent = `${state.ai.venue.learnedLightPixels} fixed bright pixels, ${state.ai.distractionZones.length} distraction areas, and ${validationHotspotCount} validated false-target hotspot${validationHotspotCount === 1 ? "" : "s"} learned. Lock a clear birdie for best results.`;
    els.setupHint.className = "pass";
  } else {
    els.setupHint.textContent = `${state.ai.venue.name} is ready for repeatable birdie tracking.`;
    els.setupHint.className = "pass";
  }
}

function venueSetupRecord() {
  const assessment = calibrationAssessment(state.ai.calibration);
  if (!assessment.valid) return null;
  return {
    version: 2,
    name: (state.ai.venue.name || "Home court").trim().slice(0, 40) || "Home court",
    savedAt: new Date().toISOString(),
    calibration: state.ai.calibration.map(point => ({
      x: Number(point.x.toFixed(6)),
      y: Number(point.y.toFixed(6))
    })),
    calibrationQuality: assessment,
    birdieProfile: state.ai.birdieProfile ? {
      ...state.ai.birdieProfile
    } : null,
    teamANearSide: state.ai.teamANearSide,
    distractionZones: sanitizeDistractionZones(state.ai.distractionZones),
    validationHotspots: sanitizeValidationHotspots(validationFalseTargetHotspots()),
    learnedLights: {
      width: state.ai.learnedBrightWidth,
      height: state.ai.learnedBrightHeight,
      ranges: encodeBinaryMask(state.ai.learnedBrightMask),
      pixels: state.ai.venue.learnedLightPixels
    }
  };
}

function saveVenueSetup() {
  const record = venueSetupRecord();
  if (!record) {
    state.ai.calibrationIssue = "Calibrate a valid full court before saving.";
    renderVenueSetup();
    return;
  }
  try {
    window.localStorage.setItem(venueSetupStorageKey, JSON.stringify(record));
    state.ai.venue.name = record.name;
    state.ai.venue.savedAt = record.savedAt;
    state.ai.venue.message = `${record.name} saved locally.`;
  } catch (error) {
    state.ai.venue.message = "Could not save this venue profile in the browser.";
  }
  renderVenueSetup();
}

function loadVenueSetup({ silent = false } = {}) {
  try {
    const raw = window.localStorage?.getItem(venueSetupStorageKey);
    if (!raw) {
      if (!silent) state.ai.venue.message = "No saved venue profile was found.";
      renderVenueSetup();
      return false;
    }
    const record = JSON.parse(raw);
    const assessment = calibrationAssessment(record.calibration);
    if (![1, 2].includes(Number(record.version)) || !assessment.valid) {
      throw new Error("Saved calibration is invalid.");
    }
    state.ai.calibration = record.calibration.map(point => ({ x: point.x, y: point.y }));
    state.ai.calibrationQuality = assessment;
    state.ai.calibrationIssue = "";
    state.ai.birdieProfile = record.birdieProfile || null;
    state.ai.teamANearSide = record.teamANearSide !== false;
    state.ai.distractionZones = sanitizeDistractionZones(record.distractionZones);
    state.ai.venue.validationHotspots = sanitizeValidationHotspots(record.validationHotspots);
    state.ai.venue.name = String(record.name || "Home court").slice(0, 40);
    state.ai.venue.savedAt = record.savedAt || "";
    const width = Math.max(0, Number(record.learnedLights?.width) || 0);
    const height = Math.max(0, Number(record.learnedLights?.height) || 0);
    state.ai.learnedBrightWidth = width;
    state.ai.learnedBrightHeight = height;
    state.ai.learnedBrightMask = decodeBinaryMask(record.learnedLights?.ranges, width * height);
    state.ai.venue.learnedLightPixels = state.ai.learnedBrightMask.reduce((sum, value) => sum + value, 0);
    state.ai.venue.message = silent ? "" : `${state.ai.venue.name} loaded.`;
    resetAiMotion();
    renderAiControls();
    drawOverlay();
    return true;
  } catch (error) {
    state.ai.venue.message = "Saved venue profile could not be loaded.";
    if (!silent) renderVenueSetup();
    return false;
  }
}

function clearSavedVenueSetup() {
  window.localStorage?.removeItem(venueSetupStorageKey);
  state.ai.venue.savedAt = "";
  state.ai.venue.message = "Saved venue profile forgotten. Current setup is still active.";
  renderVenueSetup();
}

async function learnCourtLights() {
  if (!hasAi || state.ai.venue.lightLearning || !hasVideoSource() || els.cameraFeed.readyState < 2) {
    state.ai.venue.message = "Open a camera or clip before learning fixed lights.";
    renderVenueSetup();
    return;
  }

  const wasTracking = state.ai.tracking;
  if (wasTracking) stopTracking();
  const stage = els.videoStage.getBoundingClientRect();
  const width = 300;
  const height = Math.max(124, Math.round(width * (stage.height / Math.max(1, stage.width))));
  const total = width * height;
  const counts = new Uint8Array(total);
  const frameCount = 18;
  state.ai.venue.lightLearning = true;
  state.ai.venue.lightLearningProgress = 0;
  state.ai.venue.message = "Keep the camera still and the court empty while fixed lights are learned.";
  renderVenueSetup();

  try {
    for (let frameIndex = 0; frameIndex < frameCount; frameIndex += 1) {
      analysisCanvas.width = width;
      analysisCanvas.height = height;
      analysisCtx.drawImage(els.cameraFeed, 0, 0, width, height);
      const frame = analysisCtx.getImageData(0, 0, width, height);
      for (let index = 0, offset = 0; index < total; index += 1, offset += 4) {
        const features = pixelFeatures(
          frame.data[offset],
          frame.data[offset + 1],
          frame.data[offset + 2]
        );
        if (features.brightness >= 172 && features.whiteScore >= 0.38) {
          counts[index] += 1;
        }
      }
      state.ai.venue.lightLearningProgress = Math.round((frameIndex + 1) / frameCount * 100);
      renderVenueSetup();
      await new Promise(resolve => setTimeout(resolve, 55));
    }

    const mask = buildLearnedLightMask(counts, width, height, frameCount);
    state.ai.learnedBrightMask = mask;
    state.ai.learnedBrightWidth = width;
    state.ai.learnedBrightHeight = height;
    state.ai.venue.learnedLightPixels = mask.reduce((sum, value) => sum + value, 0);
    state.ai.venue.message = `${state.ai.venue.learnedLightPixels} fixed bright pixels learned. Save setup to reuse them.`;
    resetAiMotion();
  } catch (error) {
    state.ai.venue.message = "Light learning failed. Keep the video visible and try again.";
  } finally {
    state.ai.venue.lightLearning = false;
    state.ai.venue.lightLearningProgress = 0;
    renderAiControls();
    if (wasTracking && hasVideoSource()) startTracking();
  }
}

function renderAiControls() {
  if (!hasAi) return;
  document.querySelectorAll("[data-ai-hitter]").forEach(button => {
    button.classList.toggle("selected", Number(button.dataset.aiHitter) === state.ai.lastHitter);
  });
  els.autoScoreAi.checked = state.ai.autoScore;
  els.autoScoreAi.disabled = true;
  els.autoScoreAi.title = "Disabled until held-out real-video evaluation establishes line-judge accuracy.";
  els.teamANearSide.checked = state.ai.teamANearSide;
  els.toggleTracking.textContent = state.ai.tracking ? "Stop tracker" : "Start tracker";
  els.calibrateCourt.textContent = state.ai.calibrating
    ? `Pick ${calibrationLabels[state.ai.calibration.length] || "done"}`
    : "Calibrate";
  els.clearCalibration.textContent = "Reset court";
  if (els.lockBirdie) {
    els.lockBirdie.textContent = state.ai.selectingBirdie
      ? "Cancel pick"
      : state.ai.birdieProfile
        ? "Relock birdie"
        : "Lock birdie";
    els.lockBirdie.classList.toggle("armed", state.ai.selectingBirdie);
    els.lockBirdie.disabled = !hasVideoSource();
  }
  if (els.visionCheck) {
    els.visionCheck.textContent = state.ai.visionCheck.running ? "Testing..." : "Run vision check";
    els.visionCheck.disabled = state.ai.visionCheck.running;
  }
  renderVenueSetup();
  els.videoStage.classList.toggle("target-picking", state.ai.selectingBirdie || Boolean(state.ai.validation?.correctingMissedBirdie));
  els.videoStage.classList.toggle("mask-picking", state.ai.selectingDistraction);
  if (els.askOpenAi) {
    const noKey = !state.ai.openAi.enabled;
    const mockMode = state.ai.openAi.mode === "mock";
    const localCallReady = state.ai.lastCall?.source === "Local tracker";
    els.askOpenAi.textContent = state.ai.openAi.judging
      ? "Reviewing..."
      : mockMode
        ? "Copy local call (mock)"
        : "OpenAI frame review";
    els.askOpenAi.disabled = state.ai.openAi.judging || noKey || !hasVideoSource() || (mockMode && !localCallReady);
    els.askOpenAi.title = noKey
      ? "Enable mock mode, or set OPENAI_API_KEY for live mode."
      : mockMode
        ? localCallReady
          ? "Free test double: copies the current local tracker call and makes no network request."
          : "Wait for a local tracker line call. The mock does not inspect the video frame."
        : `Review the current frame with ${state.ai.openAi.model || "OpenAI"}.`;
  }
  updateBirdieReadout(state.ai.trackQuality > 0 ? state.ai.lastCandidate : null);
  updateRejectionAuditReadout();
  renderValidationLab();
  updateCameraHealth();
  renderAiCall();
  renderMatchStudio();
}

function render() {
  els.scores.forEach((score, index) => {
    score.textContent = state.score[index];
    els.teams[index].classList.toggle("active-server", state.server === index);
  });

  const side = correctServeSide();
  els.serverLabel.textContent = teamName(state.server);
  els.serveSideLabel.textContent = side[0].toUpperCase() + side.slice(1);
  els.matchPointLabel.textContent = state.score.some(score => score >= 20) && !isGameOver() ? "Yes" : "No";

  const wrongSide = state.declaredSide !== side;
  els.serveSideHint.textContent = wrongSide
    ? `Wrong side: ${teamName(state.server)} should serve from the ${side} side.`
    : `Correct: serve from the ${side} side.`;
  els.serveSideHint.className = `hint ${wrongSide ? "invalid" : "valid"}`;
  els.court.classList.toggle("singles", state.mode === "singles");
  renderRules();
  renderLog();
  renderAiControls();
  drawOverlay(state.ai.lastCandidate);
}

function syncControls() {
  document.querySelectorAll("[data-mode]").forEach(button => {
    button.classList.toggle("selected", button.dataset.mode === state.mode);
  });
  document.querySelectorAll("[data-declared-side]").forEach(button => {
    button.classList.toggle("selected", button.dataset.declaredSide === state.declaredSide);
  });
  els.serveCheck.checked = state.serveCheck;
  els.nearSide.checked = state.nearSide;
  renderAiControls();
}

function createBirdieSeed(profile) {
  if (!profile || profile.seedDisplayX === undefined || profile.seedDisplayY === undefined) return null;
  const court = mapToCourt(profile.seedDisplayX, profile.seedDisplayY);
  return {
    displayX: profile.seedDisplayX,
    displayY: profile.seedDisplayY,
    courtX: court.x,
    courtY: court.y,
    count: profile.area,
    avgDiff: 0,
    avgBright: profile.brightness,
    avgWhite: profile.whiteScore,
    avgSaturation: profile.saturation,
    avgR: profile.r,
    avgG: profile.g,
    avgB: profile.b,
    density: 0.4,
    elongation: 1.4,
    motionAlignment: 0.5,
    shapeAsymmetry: profile.shapeAsymmetry ?? 0.24,
    shapeTaper: profile.shapeTaper ?? 0.2,
    shuttleShapeScore: 0.62,
    damagedFeatherScore: profile.damagedFeatherAverage || 0,
    featherIntegrityScore: profile.damagedFeatherAverage || 0,
    missingFeatherScore: profile.missingFeatherAverage || 0,
    ruffledFeatherScore: profile.ruffledFeatherAverage || 0,
    shapeConfidence: 0,
    localContrast: 0,
    appearance: 1,
    continuityScore: 1,
    closeCandidate: false,
    score: 100,
    confidence: 0.94,
    speed: 0,
    time: performance.now(),
    manualSeed: true
  };
}

function createMotionModel() {
  return {
    vx: 0,
    vy: 0,
    ax: 0,
    ay: 0,
    confidence: 0,
    uncertainty: 0.12,
    lastUpdatedAt: 0,
    mode: "searching"
  };
}

function createIdentityState() {
  return {
    confidence: 0,
    ambiguous: false,
    margin: 0,
    switchHolds: 0,
    runnerUp: null
  };
}

function createAcquisitionProofState() {
  return {
    pending: null,
    streak: 0,
    rejectedFlashes: 0
  };
}

function createRejectionAuditState() {
  return {
    acquisitionFlash: 0,
    compactGlare: 0,
    courtLineTape: 0,
    netTape: 0,
    operatorFalseTarget: 0,
    playerBody: 0,
    playerGear: 0,
    racketSweep: 0,
    smoothLightBlob: 0,
    validationHotspot: 0,
    reacquisitionPath: 0,
    uniformLightStreak: 0
  };
}

function noteTrackerRejection(reason, amount = 1) {
  if (!state.ai.rejectionAudit) state.ai.rejectionAudit = createRejectionAuditState();
  state.ai.rejectionAudit[reason] = (state.ai.rejectionAudit[reason] || 0) + amount;
}

function summarizeRejectionAudit(audit = state.ai.rejectionAudit, limit = 3) {
  const labels = {
    acquisitionFlash: "flashes",
    compactGlare: "glare",
    courtLineTape: "lines",
    netTape: "net",
    operatorFalseTarget: "operator rejects",
    playerBody: "body",
    playerGear: "gear",
    racketSweep: "racket",
    smoothLightBlob: "smooth blob",
    validationHotspot: "validated hotspots",
    reacquisitionPath: "off-path recovery",
    uniformLightStreak: "streaks"
  };
  const safeAudit = { ...createRejectionAuditState(), ...(audit || {}) };
  const total = Object.values(safeAudit).reduce((sum, count) => sum + (Number(count) || 0), 0);
  if (!total) {
    return {
      total: 0,
      text: "Clean",
      className: "good",
      title: "No non-birdie candidates rejected yet."
    };
  }
  const topReasons = Object.entries(safeAudit)
    .filter(([, count]) => Number(count) > 0)
    .sort(([, a], [, b]) => Number(b) - Number(a))
    .slice(0, limit)
    .map(([reason, count]) => `${labels[reason] || reason} ${count}`);
  return {
    total,
    text: topReasons.join(" · "),
    className: total >= 18 ? "warn" : "",
    title: `${total} rejected non-birdie candidates since tracking started.`
  };
}

function updateRejectionAuditReadout() {
  if (!hasAi || !els.falsePositiveAudit) return;
  const audit = summarizeRejectionAudit();
  els.falsePositiveAudit.textContent = audit.text;
  els.falsePositiveAudit.className = audit.className;
  els.falsePositiveAudit.title = audit.title;
}

function createValidationState() {
  return {
    samples: [],
    correctingMissedBirdie: false,
    conditionTags: {
      missingFeather: false,
      ruffledFeathers: false
    },
    message: ""
  };
}

function validationConditionTagText(tags = state.ai.validation?.conditionTags || {}) {
  const labels = [];
  if (tags.missingFeather) labels.push("missing feather");
  if (tags.ruffledFeathers) labels.push("ruffled feathers");
  return labels.join(" + ");
}

function activeValidationConditionTags(label, correctedBirdie, overrideTags) {
  const birdieEvidence = label === "birdieTracked" || (label === "missedBirdie" && correctedBirdie);
  if (!birdieEvidence) return null;
  const tags = overrideTags === undefined
    ? state.ai.validation?.conditionTags
    : overrideTags;
  const missingFeather = Boolean(tags?.missingFeather);
  const ruffledFeathers = Boolean(tags?.ruffledFeathers);
  if (!missingFeather && !ruffledFeathers) return null;
  return {
    missingFeather,
    ruffledFeathers,
    source: tags?.source || "operator"
  };
}

function toggleValidationConditionTag(tag) {
  if (!hasAi) return;
  if (!state.ai.validation) state.ai.validation = createValidationState();
  if (!state.ai.validation.conditionTags) {
    state.ai.validation.conditionTags = createValidationState().conditionTags;
  }
  if (tag === "missingFeather") {
    state.ai.validation.conditionTags.missingFeather = !state.ai.validation.conditionTags.missingFeather;
  } else if (tag === "ruffledFeathers") {
    state.ai.validation.conditionTags.ruffledFeathers = !state.ai.validation.conditionTags.ruffledFeathers;
  }
  const activeText = validationConditionTagText();
  state.ai.validation.message = activeText
    ? `Condition tag active for birdie samples: ${activeText}.`
    : "Condition tags cleared.";
  renderAiControls();
}

function validationLabelInfo(label) {
  const labels = {
    birdieTracked: {
      label: "Birdie tracked",
      outcome: "truePositive",
      requiresCandidate: true,
      eventDetail: "Operator confirmed the tracker was on the real shuttle."
    },
    missedBirdie: {
      label: "Missed birdie",
      outcome: "miss",
      requiresCandidate: false,
      eventDetail: "Operator saw the shuttle, but the tracker did not hold it."
    },
    falseLight: {
      label: "False light / glare",
      outcome: "falseTarget",
      requiresCandidate: true,
      eventDetail: "Operator marked the current target as light or glare, not the shuttle."
    },
    falseGear: {
      label: "False gear / racket",
      outcome: "falseTarget",
      requiresCandidate: true,
      eventDetail: "Operator marked the current target as player gear or racket motion."
    }
  };
  return labels[label] || labels.missedBirdie;
}

function compactValidationCandidate(candidate = state.ai.lastCandidate) {
  if (!candidate) return null;
  return {
    displayX: roundedEvidenceNumber(candidate.displayX, 4),
    displayY: roundedEvidenceNumber(candidate.displayY, 4),
    courtX: roundedEvidenceNumber(candidate.courtX, 4),
    courtY: roundedEvidenceNumber(candidate.courtY, 4),
    confidence: roundedEvidenceNumber(candidate.confidence),
    speed: roundedEvidenceNumber(candidate.speed),
    trackQuality: roundedEvidenceNumber(state.ai.trackQuality),
    identityScore: roundedEvidenceNumber(candidate.identityScore || state.ai.identity?.confidence || 0),
    shuttleShapeScore: roundedEvidenceNumber(candidate.shuttleShapeScore),
    corkSkirtContrastScore: roundedEvidenceNumber(candidate.corkSkirtContrastScore),
    damagedFeatherScore: roundedEvidenceNumber(candidate.damagedFeatherScore),
    featherIntegrityScore: roundedEvidenceNumber(candidate.featherIntegrityScore ?? candidate.damagedFeatherScore),
    missingFeatherScore: roundedEvidenceNumber(candidate.missingFeatherScore),
    ruffledFeatherScore: roundedEvidenceNumber(candidate.ruffledFeatherScore),
    confidenceBreakdown: trackerConfidenceBreakdown(candidate),
    motionBlurScore: roundedEvidenceNumber(candidate.motionBlurScore),
    acquisitionProofScore: roundedEvidenceNumber(candidate.acquisitionProofScore),
    flightContinuityScore: roundedEvidenceNumber(candidate.flightContinuityScore),
    trajectoryShapeScore: roundedEvidenceNumber(candidate.trajectoryShapeScore),
    trajectorySmoothnessScore: roundedEvidenceNumber(candidate.trajectorySmoothnessScore),
    trajectoryJitter: roundedEvidenceNumber(candidate.trajectoryJitter),
    trajectorySampleCount: Number(candidate.trajectorySampleCount) || 0,
    reacquisitionProofScore: roundedEvidenceNumber(candidate.reacquisitionProofScore, 3, candidate.reacquired ? 0 : 1),
    reacquisitionPredictionScore: roundedEvidenceNumber(candidate.reacquisitionPredictionScore),
    reacquisitionPathDistance: roundedEvidenceNumber(candidate.reacquisitionPathDistance, 4),
    playerGearInfluence: roundedEvidenceNumber(candidate.playerGearInfluence),
    racketSweepInfluence: roundedEvidenceNumber(candidate.racketSweepInfluence),
    validationHotspotInfluence: roundedEvidenceNumber(candidate.validationHotspotInfluence),
    validationHotspotKind: candidate.validationHotspotKind || null,
    validationHotspotSamples: Number(candidate.validationHotspotSamples) || 0,
    validationHotspotPenalty: roundedEvidenceNumber(candidate.validationHotspotPenalty),
    validationHotspotBirdieOverride: Boolean(candidate.validationHotspotBirdieOverride),
    operatorFalseTargetCooldownInfluence: roundedEvidenceNumber(candidate.operatorFalseTargetCooldownInfluence),
    operatorFalseTargetCooldownPenalty: roundedEvidenceNumber(candidate.operatorFalseTargetCooldownPenalty),
    operatorFalseTargetCooldownOverride: Boolean(candidate.operatorFalseTargetCooldownOverride),
    courtLineInfluence: roundedEvidenceNumber(candidate.courtLineInfluence),
    netTapeInfluence: roundedEvidenceNumber(candidate.netTapeInfluence),
    nearestCourtLine: candidate.nearestCourtLine || null,
    nearNetTape: Boolean(candidate.nearNetTape)
  };
}

const realValidationSourceModes = new Set(["camera", "clip", "review"]);

function validationSourceCoverage(samples = state.ai.validation?.samples || []) {
  const safeSamples = Array.isArray(samples) ? samples : [];
  const sourceModes = {};
  let realSamples = 0;

  safeSamples.forEach(sample => {
    const mode = String(sample?.sourceMode || "unknown").toLowerCase();
    sourceModes[mode] = (sourceModes[mode] || 0) + 1;
    if (realValidationSourceModes.has(mode)) realSamples += 1;
  });

  const total = safeSamples.length;
  const nonVideoSamples = Math.max(0, total - realSamples);
  return {
    total,
    realSamples,
    nonVideoSamples,
    sourceModes,
    coverageRate: total ? realSamples / total : 0,
    neededForTrust: Math.max(0, 8 - realSamples),
    realSourceReady: realSamples >= 8,
    allSamplesFromRealSource: total > 0 && nonVideoSamples === 0
  };
}

function validationStringFingerprint(value = "") {
  const text = String(value || "");
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function buildValidationFrameEvidence({
  thumbnail = "",
  sourceMode = state.match?.sourceMode || "unknown",
  sourceId = state.match?.sessionId || "",
  videoTime = null,
  matchTime = null,
  videoWidth = 0,
  videoHeight = 0,
  duration = null
} = {}) {
  const hasThumbnail = typeof thumbnail === "string" && thumbnail.startsWith("data:image/");
  const thumbnailHash = hasThumbnail ? validationStringFingerprint(thumbnail) : "";
  const frameTime = Number.isFinite(Number(videoTime))
    ? Number(videoTime)
    : Number.isFinite(Number(matchTime))
      ? Number(matchTime)
      : null;
  const timeBucket = frameTime === null ? null : Number(frameTime.toFixed(2));
  const sourceKey = [
    sourceMode || "unknown",
    sourceId || "sessionless",
    Number(videoWidth) || 0,
    Number(videoHeight) || 0
  ].join(":");
  const frameKey = hasThumbnail
    ? [
        sourceKey,
        thumbnailHash,
        timeBucket === null ? "no-time" : timeBucket
      ].join(":")
    : "";

  return {
    hasThumbnail,
    thumbnailHash,
    sourceMode: sourceMode || "unknown",
    sourceId: sourceId || null,
    videoTime: Number.isFinite(Number(videoTime)) ? Number(videoTime) : null,
    matchTime: Number.isFinite(Number(matchTime)) ? Number(matchTime) : null,
    videoWidth: Number(videoWidth) || 0,
    videoHeight: Number(videoHeight) || 0,
    duration: Number.isFinite(Number(duration)) ? Number(duration) : null,
    timeBucket,
    frameKey
  };
}

function validationFrameEvidenceForSample(sample) {
  const declared = sample?.frameEvidence || {};
  const thumbnail = typeof sample?.thumbnail === "string" ? sample.thumbnail : "";
  const thumbnailHash = declared.thumbnailHash ||
    (thumbnail.startsWith("data:image/") ? validationStringFingerprint(thumbnail) : "");
  const hasThumbnail = Boolean(declared.hasThumbnail || thumbnailHash);
  const sourceMode = declared.sourceMode || sample?.sourceMode || "unknown";
  const sourceId = declared.sourceId || sample?.sessionId || "";
  const videoWidth = Number(declared.videoWidth) || Number(sample?.camera?.videoWidth) || 0;
  const videoHeight = Number(declared.videoHeight) || Number(sample?.camera?.videoHeight) || 0;
  const time = validationSampleTime(sample);
  const timeBucket = declared.timeBucket ?? (time === null ? null : Number(time.toFixed(2)));
  const frameKey = declared.frameKey || (hasThumbnail
    ? [
        sourceMode,
        sourceId || "sessionless",
        videoWidth,
        videoHeight,
        thumbnailHash,
        timeBucket === null ? "no-time" : timeBucket
      ].join(":")
    : "");

  return {
    hasThumbnail,
    thumbnailHash,
    frameKey,
    timeBucket,
    sourceMode
  };
}

function validationFrameEvidenceCoverage(samples = state.ai.validation?.samples || []) {
  const safeSamples = Array.isArray(samples) ? samples : [];
  const realSamples = safeSamples.filter(sample => (
    realValidationSourceModes.has(String(sample?.sourceMode || "").toLowerCase())
  ));
  const frameKeys = new Set();
  let frameEvidenceSamples = 0;
  let timestampedSamples = 0;

  realSamples.forEach(sample => {
    const evidence = validationFrameEvidenceForSample(sample);
    if (validationSampleTime(sample) !== null) timestampedSamples += 1;
    if (evidence.hasThumbnail && evidence.frameKey) {
      frameEvidenceSamples += 1;
      frameKeys.add(evidence.frameKey);
    }
  });

  const distinctFrames = frameKeys.size;
  const frameEvidenceReady = Boolean(
    realSamples.length >= 8 &&
    frameEvidenceSamples >= 8 &&
    distinctFrames >= 6
  );

  return {
    realSamples: realSamples.length,
    frameEvidenceSamples,
    timestampedSamples,
    distinctFrames,
    neededFrameEvidence: Math.max(0, 8 - frameEvidenceSamples),
    neededDistinctFrames: Math.max(0, 6 - distinctFrames),
    frameEvidenceReady
  };
}

function validationBirdieProofCoverage(samples = state.ai.validation?.samples || []) {
  const safeSamples = Array.isArray(samples) ? samples : [];
  const realSamples = safeSamples.filter(sample => (
    realValidationSourceModes.has(String(sample?.sourceMode || "").toLowerCase())
  ));
  const birdieEvidenceSamples = realSamples.filter(sample => (
    sample?.label === "birdieTracked" ||
    (sample?.label === "missedBirdie" && sample?.missedBirdieCorrection?.corrected)
  ));
  const proofs = birdieEvidenceSamples
    .map(sample => {
      const candidate = sample?.candidate;
      if (!candidate) return null;
      const stored = candidate.confidenceBreakdown;
      if (
        stored &&
        Number.isFinite(Number(stored.birdieScore)) &&
        Number.isFinite(Number(stored.falseTargetRisk))
      ) {
        return {
          birdieScore: clamp(Number(stored.birdieScore)),
          falseTargetRisk: clamp(Number(stored.falseTargetRisk)),
          primaryProof: stored.primaryProof || "stored"
        };
      }
      return trackerConfidenceBreakdown(candidate);
    })
    .filter(Boolean);
  let strongProofSamples = 0;
  let riskyProofSamples = 0;
  let birdieScoreTotal = 0;
  let falseTargetRiskTotal = 0;

  proofs.forEach(proof => {
    const birdieScore = clamp(Number(proof.birdieScore) || 0);
    const falseTargetRisk = clamp(Number(proof.falseTargetRisk) || 0);
    birdieScoreTotal += birdieScore;
    falseTargetRiskTotal += falseTargetRisk;
    if (birdieScore >= 0.52 && birdieScore > falseTargetRisk + 0.08 && falseTargetRisk <= 0.48) {
      strongProofSamples += 1;
    }
    if (falseTargetRisk >= 0.52 || falseTargetRisk >= birdieScore) {
      riskyProofSamples += 1;
    }
  });

  const averageBirdieScore = proofs.length ? birdieScoreTotal / proofs.length : 0;
  const averageFalseTargetRisk = proofs.length ? falseTargetRiskTotal / proofs.length : 0;
  const proofQualityReady = Boolean(
    proofs.length >= 6 &&
    strongProofSamples >= 6 &&
    averageBirdieScore >= 0.54 &&
    averageFalseTargetRisk <= 0.46 &&
    riskyProofSamples <= 1
  );

  return {
    realSamples: realSamples.length,
    birdieEvidenceSamples: birdieEvidenceSamples.length,
    proofSamples: proofs.length,
    strongProofSamples,
    riskyProofSamples,
    neededProofSamples: Math.max(0, 6 - proofs.length),
    neededStrongProof: Math.max(0, 6 - strongProofSamples),
    averageBirdieScore: roundedEvidenceNumber(averageBirdieScore),
    averageFalseTargetRisk: roundedEvidenceNumber(averageFalseTargetRisk),
    proofQualityReady
  };
}

function buildValidationTrackSegment(candidate = state.ai.lastCandidate, trail = state.ai.trail || []) {
  const points = [
    ...(Array.isArray(trail) ? trail : []),
    candidate
  ]
    .filter(point => (
      point &&
      Number.isFinite(Number(point.displayX ?? point.courtX)) &&
      Number.isFinite(Number(point.displayY ?? point.courtY))
    ))
    .slice(-10)
    .map((point, index) => ({
      displayX: roundedEvidenceNumber(point.displayX ?? point.courtX, 4),
      displayY: roundedEvidenceNumber(point.displayY ?? point.courtY, 4),
      courtX: roundedEvidenceNumber(point.courtX ?? point.displayX, 4),
      courtY: roundedEvidenceNumber(point.courtY ?? point.displayY, 4),
      time: Number.isFinite(Number(point.time)) ? Number(point.time) : index,
      speed: roundedEvidenceNumber(point.speed, 3)
    }));

  const uniquePoints = [];
  points.forEach(point => {
    const duplicate = uniquePoints.some(existing => (
      Math.hypot(existing.displayX - point.displayX, existing.displayY - point.displayY) < 0.004 &&
      Math.abs((existing.time || 0) - (point.time || 0)) < 1
    ));
    if (!duplicate) uniquePoints.push(point);
  });

  const ordered = uniquePoints.sort((a, b) => (a.time || 0) - (b.time || 0));
  const duration = ordered.length >= 2
    ? Math.max(0, ordered[ordered.length - 1].time - ordered[0].time)
    : 0;
  let distance = 0;
  let peakSpeed = 0;
  for (let index = 1; index < ordered.length; index += 1) {
    distance += Math.hypot(
      ordered[index].courtX - ordered[index - 1].courtX,
      ordered[index].courtY - ordered[index - 1].courtY
    );
  }
  ordered.forEach(point => {
    peakSpeed = Math.max(peakSpeed, Number(point.speed) || 0);
  });
  const candidateSpeed = Number(candidate?.speed) || 0;
  const continuity = Number(candidate?.flightContinuityScore ?? candidate?.continuityScore) || 0;
  const acquisition = Number(candidate?.acquisitionProofScore) || 0;
  const motionQuality = clamp(
    Math.min(0.32, distance * 1.65) +
    Math.min(0.22, Math.max(peakSpeed, candidateSpeed) * 0.42) +
    continuity * 0.28 +
    acquisition * 0.18
  );
  const multiFrame = Boolean(
    ordered.length >= 4 &&
    distance >= 0.055 &&
    (duration >= 90 || peakSpeed >= 0.18 || candidateSpeed >= 0.18) &&
    motionQuality >= 0.42
  );

  return {
    points: ordered.map(point => ({
      displayX: point.displayX,
      displayY: point.displayY,
      courtX: point.courtX,
      courtY: point.courtY,
      time: roundedEvidenceNumber(point.time, 1),
      speed: point.speed
    })),
    pointCount: ordered.length,
    duration: roundedEvidenceNumber(duration, 1),
    distance: roundedEvidenceNumber(distance, 4),
    peakSpeed: roundedEvidenceNumber(Math.max(peakSpeed, candidateSpeed), 3),
    continuityScore: roundedEvidenceNumber(continuity),
    acquisitionProofScore: roundedEvidenceNumber(acquisition),
    motionQuality: roundedEvidenceNumber(motionQuality),
    multiFrame
  };
}

function validationTrackProofForSample(sample) {
  const segment = sample?.trackSegment;
  if (segment) {
    return {
      pointCount: Number(segment.pointCount) || (Array.isArray(segment.points) ? segment.points.length : 0),
      duration: Number(segment.duration) || 0,
      distance: Number(segment.distance) || 0,
      peakSpeed: Number(segment.peakSpeed) || 0,
      motionQuality: Number(segment.motionQuality) || 0,
      multiFrame: Boolean(segment.multiFrame)
    };
  }

  const candidate = sample?.candidate || {};
  const fallbackQuality = clamp(
    (Number(candidate.flightContinuityScore) || 0) * 0.45 +
    (Number(candidate.acquisitionProofScore) || 0) * 0.35 +
    Math.min(0.2, (Number(candidate.speed) || 0) * 0.45)
  );
  return {
    pointCount: 1,
    duration: 0,
    distance: 0,
    peakSpeed: Number(candidate.speed) || 0,
    motionQuality: roundedEvidenceNumber(fallbackQuality),
    multiFrame: false
  };
}

function validationTrackProofCoverage(samples = state.ai.validation?.samples || []) {
  const safeSamples = Array.isArray(samples) ? samples : [];
  const realSamples = safeSamples.filter(sample => (
    realValidationSourceModes.has(String(sample?.sourceMode || "").toLowerCase())
  ));
  const birdieEvidenceSamples = realSamples.filter(sample => (
    sample?.label === "birdieTracked" ||
    (sample?.label === "missedBirdie" && sample?.missedBirdieCorrection?.corrected)
  ));
  const proofs = birdieEvidenceSamples.map(validationTrackProofForSample);
  let multiFrameSamples = 0;
  let motionQualityTotal = 0;
  let totalPoints = 0;

  proofs.forEach(proof => {
    motionQualityTotal += clamp(Number(proof.motionQuality) || 0);
    totalPoints += Number(proof.pointCount) || 0;
    if (
      proof.multiFrame &&
      Number(proof.pointCount) >= 4 &&
      Number(proof.distance) >= 0.055 &&
      Number(proof.motionQuality) >= 0.42
    ) {
      multiFrameSamples += 1;
    }
  });

  const averageMotionQuality = proofs.length ? motionQualityTotal / proofs.length : 0;
  const averageTrackPoints = proofs.length ? totalPoints / proofs.length : 0;
  const trackProofReady = Boolean(
    proofs.length >= 6 &&
    multiFrameSamples >= 6 &&
    averageMotionQuality >= 0.45 &&
    averageTrackPoints >= 4
  );

  return {
    realSamples: realSamples.length,
    birdieEvidenceSamples: birdieEvidenceSamples.length,
    proofSamples: proofs.length,
    multiFrameSamples,
    neededMultiFrame: Math.max(0, 6 - multiFrameSamples),
    averageMotionQuality: roundedEvidenceNumber(averageMotionQuality),
    averageTrackPoints: roundedEvidenceNumber(averageTrackPoints, 2),
    trackProofReady
  };
}

function validationSamplePosition(sample) {
  const sources = [
    sample?.candidate,
    sample?.missedBirdieCorrection,
    sample?.call,
    sample?.evidence?.candidate
  ];

  for (const source of sources) {
    if (!source) continue;
    const displayX = Number(source.displayX);
    const displayY = Number(source.displayY);
    if (Number.isFinite(displayX) && Number.isFinite(displayY)) {
      return { x: clamp(displayX), y: clamp(displayY), coordinate: "display" };
    }
    const courtX = Number(source.courtX ?? source.x);
    const courtY = Number(source.courtY ?? source.y);
    if (Number.isFinite(courtX) && Number.isFinite(courtY)) {
      return { x: clamp(courtX), y: clamp(courtY), coordinate: "court" };
    }
  }

  return null;
}

function validationSampleTime(sample) {
  const values = [
    sample?.videoTime,
    sample?.matchTime,
    sample?.call?.matchTime
  ];

  for (const value of values) {
    if (value === null || value === undefined || value === "") continue;
    const seconds = Number(value);
    if (Number.isFinite(seconds)) return Math.max(0, seconds);
  }

  return null;
}

function validationSampleConditionText(sample) {
  const tags = sample?.conditionTags || {};
  const parts = [];
  if (tags.missingFeather) parts.push("missing feather");
  if (tags.ruffledFeathers) parts.push("ruffled feathers");
  const candidate = sample?.candidate || {};
  const missingScore = Number(candidate.missingFeatherScore) || 0;
  const ruffledScore = Number(candidate.ruffledFeatherScore) || 0;
  const damagedScore = Number(candidate.damagedFeatherScore ?? candidate.featherIntegrityScore) || 0;
  if (!parts.length && missingScore >= 0.24) parts.push(`missing ${Math.round(missingScore * 100)}%`);
  if (!parts.length && (ruffledScore >= 0.24 || damagedScore >= 0.34)) {
    parts.push(`ruffled ${Math.round(Math.max(ruffledScore, damagedScore) * 100)}%`);
  }
  return parts.join(" + ");
}

function validationSampleLogItems(samples = state.ai.validation?.samples || [], limit = 6) {
  const safeSamples = Array.isArray(samples) ? samples : [];
  return safeSamples.slice(-limit).reverse().map(sample => {
    const time = validationSampleTime(sample);
    const label = sample?.labelText || validationLabelInfo(sample?.label).label;
    const condition = validationSampleConditionText(sample);
    const source = String(sample?.sourceMode || "unknown");
    const candidate = sample?.candidate || {};
    const proof = sample?.label === "birdieTracked" || (sample?.label === "missedBirdie" && sample?.missedBirdieCorrection?.corrected)
      ? `birdie ${Math.round((Number(candidate.confidence) || Number(sample?.trackQuality) || 0) * 100)}%`
      : sample?.label === "falseLight" || sample?.label === "falseGear"
        ? "false-target proof"
        : sample?.label === "missedBirdie"
          ? "miss proof"
          : "validation proof";
    return {
      id: sample?.id || "",
      label,
      labelKey: sample?.label || "",
      timeText: time === null ? "--" : `${time.toFixed(2)}s`,
      source,
      condition,
      proof,
      thumbnail: typeof sample?.thumbnail === "string" && sample.thumbnail.startsWith("data:image/")
        ? sample.thumbnail
        : ""
    };
  });
}

function validationPositionZone(position) {
  if (!position) return "";
  const column = Math.min(2, Math.max(0, Math.floor(clamp(position.x) * 3)));
  const row = Math.min(2, Math.max(0, Math.floor(clamp(position.y) * 3)));
  return `${column}-${row}`;
}

function validationDiversityCoverage(samples = state.ai.validation?.samples || []) {
  const safeSamples = Array.isArray(samples) ? samples : [];
  const realSamples = safeSamples.filter(sample => (
    realValidationSourceModes.has(String(sample?.sourceMode || "").toLowerCase())
  ));
  const birdieEvidenceSamples = realSamples.filter(sample => (
    sample?.label === "birdieTracked" ||
    (sample?.label === "missedBirdie" && sample?.missedBirdieCorrection?.corrected)
  ));
  const positions = birdieEvidenceSamples
    .map(validationSamplePosition)
    .filter(Boolean);
  const positionZones = new Set(positions.map(validationPositionZone).filter(Boolean));
  const times = realSamples
    .map(validationSampleTime)
    .filter(value => Number.isFinite(value));
  const minTime = times.length ? Math.min(...times) : null;
  const maxTime = times.length ? Math.max(...times) : null;
  const timeSpan = times.length >= 2 ? maxTime - minTime : 0;
  const timeBuckets = new Set(times.map(time => Math.floor(time / 6))).size;
  const positionZoneCount = positionZones.size;
  const rallyDiversityReady = Boolean(
    birdieEvidenceSamples.length >= 5 &&
    positionZoneCount >= 3 &&
    (timeSpan >= 12 || timeBuckets >= 3)
  );

  return {
    realSamples: realSamples.length,
    birdieEvidenceSamples: birdieEvidenceSamples.length,
    positionSamples: positions.length,
    positionZones: positionZoneCount,
    neededBirdieEvidence: Math.max(0, 5 - birdieEvidenceSamples.length),
    neededPositionZones: Math.max(0, 3 - positionZoneCount),
    timeSamples: times.length,
    timeBuckets,
    neededTimeBuckets: Math.max(0, 3 - timeBuckets),
    minTime: minTime === null ? null : roundedEvidenceNumber(minTime, 3),
    maxTime: maxTime === null ? null : roundedEvidenceNumber(maxTime, 3),
    timeSpan: roundedEvidenceNumber(timeSpan, 3),
    neededTimeSpan: Math.max(0, roundedEvidenceNumber(12 - timeSpan, 3)),
    rallyDiversityReady
  };
}

function validationSummary(samples = state.ai.validation?.samples || []) {
  const safeSamples = Array.isArray(samples) ? samples : [];
  const total = safeSamples.length;
  const birdieTracked = safeSamples.filter(sample => sample.label === "birdieTracked").length;
  const missedBirdie = safeSamples.filter(sample => sample.label === "missedBirdie").length;
  const falseLight = safeSamples.filter(sample => sample.label === "falseLight").length;
  const falseGear = safeSamples.filter(sample => sample.label === "falseGear").length;
  const falseTargets = falseLight + falseGear;
  const birdieChecks = birdieTracked + missedBirdie;
  const hitRate = birdieChecks ? birdieTracked / birdieChecks : null;
  const falseTargetRate = total ? falseTargets / total : 0;
  const conditionCoverage = validationShuttleConditionCoverage(safeSamples);
  const sourceCoverage = validationSourceCoverage(safeSamples);
  const frameEvidenceCoverage = validationFrameEvidenceCoverage(safeSamples);
  const proofQualityCoverage = validationBirdieProofCoverage(safeSamples);
  const trackProofCoverage = validationTrackProofCoverage(safeSamples);
  const diversityCoverage = validationDiversityCoverage(safeSamples);
  const realClipReady = Boolean(
    total >= 8 &&
    sourceCoverage.realSourceReady &&
    frameEvidenceCoverage.frameEvidenceReady &&
    proofQualityCoverage.proofQualityReady &&
    trackProofCoverage.trackProofReady &&
    diversityCoverage.rallyDiversityReady &&
    hitRate !== null &&
    hitRate >= 0.82 &&
    falseTargetRate <= 0.18
  );

  let grade = "Needs samples";
  let className = "";
  let recommendation = "Load a real clip and label at least 3 shuttle moments.";
  if (total >= 3 && realClipReady) {
      grade = "Evidence complete (experimental)";
    className = "good";
    recommendation = "Real-clip validation looks strong enough for confident review.";
  } else if (total >= 3 && falseTargets >= Math.max(2, birdieTracked)) {
    grade = "Mask lights";
    className = "warn";
    recommendation = "False targets are high. Learn lights, mask glare/gear, then re-test.";
  } else if (total >= 3 && missedBirdie >= Math.max(2, Math.ceil(birdieTracked * 0.35))) {
    grade = "Relock birdie";
    className = "warn";
    recommendation = "Misses are high. Relock the shuttle on a clear frame or improve camera angle/exposure.";
  } else if (sourceCoverage.realSourceReady && !diversityCoverage.rallyDiversityReady) {
    grade = "Add rally variety";
    className = "warn";
    recommendation = "Real footage is collected, but trust needs birdie labels from different rally moments and court areas.";
  } else if (sourceCoverage.realSourceReady && !frameEvidenceCoverage.frameEvidenceReady) {
    grade = "Add frame proof";
    className = "warn";
    recommendation = "Real footage is collected, but trust needs captured proof from distinct video frames.";
  } else if (sourceCoverage.realSourceReady && !proofQualityCoverage.proofQualityReady) {
    grade = "Strengthen proof";
    className = "warn";
    recommendation = "Real footage is collected, but the confirmed birdie samples need stronger birdie-vs-light proof.";
  } else if (sourceCoverage.realSourceReady && !trackProofCoverage.trackProofReady) {
    grade = "Add track proof";
    className = "warn";
    recommendation = "Real footage is collected, but trust needs multi-frame shuttle motion proof.";
  } else if (total >= 3) {
    grade = "Keep testing";
    className = "warn";
    recommendation = "Good start. Add more real rallies before trusting unattended calls.";
  }

  return {
    total,
    birdieTracked,
    missedBirdie,
    falseLight,
    falseGear,
    falseTargets,
    birdieChecks,
    hitRate,
    falseTargetRate,
    conditionCoverage,
    sourceCoverage,
    frameEvidenceCoverage,
    proofQualityCoverage,
    trackProofCoverage,
    diversityCoverage,
    realClipReady,
    grade,
    className,
    recommendation
  };
}

function validationShuttleConditionCoverage(samples = state.ai.validation?.samples || []) {
  const safeSamples = Array.isArray(samples) ? samples : [];
  const birdieEvidenceSamples = safeSamples.filter(sample => (
    sample?.label === "birdieTracked" ||
    (sample?.label === "missedBirdie" && sample?.missedBirdieCorrection?.corrected)
  ));
  const scores = [];
  let confirmedTracked = 0;
  let correctedMisses = 0;
  let clean = 0;
  let slightWear = 0;
  let wornRuffled = 0;
  let missingFeatherEvidence = 0;
  let ruffledFeatherEvidence = 0;

  birdieEvidenceSamples.forEach(sample => {
    if (sample.label === "birdieTracked") confirmedTracked += 1;
    if (sample.label === "missedBirdie" && sample.missedBirdieCorrection?.corrected) correctedMisses += 1;
    const taggedMissingFeather = Boolean(sample.conditionTags?.missingFeather);
    const taggedRuffledFeathers = Boolean(sample.conditionTags?.ruffledFeathers);
    const scoreCandidates = [
      sample.candidate?.damagedFeatherScore,
      sample.candidate?.featherIntegrityScore,
      sample.candidate?.missingFeatherScore,
      sample.candidate?.ruffledFeatherScore,
      sample.birdieProfileRefinement?.condition?.score,
      sample.birdieProfileRefinement?.condition?.missingFeatherScore,
      sample.birdieProfileRefinement?.condition?.ruffledFeatherScore,
      sample.birdieProfileRefinement?.after?.damagedFeatherAverage,
      sample.birdieProfileRefinement?.after?.maxDamagedFeatherScore,
      taggedMissingFeather || taggedRuffledFeathers ? 0.36 : null
    ].map(Number).filter(Number.isFinite);
    const score = scoreCandidates.length ? clamp(Math.max(...scoreCandidates)) : 0;
    const missingScore = Math.max(
      Number(sample.candidate?.missingFeatherScore) || 0,
      Number(sample.birdieProfileRefinement?.condition?.missingFeatherScore) || 0,
      taggedMissingFeather ? 0.36 : 0
    );
    const ruffledScore = Math.max(
      Number(sample.candidate?.ruffledFeatherScore) || 0,
      Number(sample.birdieProfileRefinement?.condition?.ruffledFeatherScore) || 0,
      taggedRuffledFeathers ? 0.36 : 0
    );
    if (missingScore >= 0.24) missingFeatherEvidence += 1;
    if (ruffledScore >= 0.24) ruffledFeatherEvidence += 1;
    scores.push(score);
    if (score >= 0.34 || sample.birdieProfileRefinement?.condition?.label === "Worn/ruffled") {
      wornRuffled += 1;
    } else if (score >= 0.18 || sample.birdieProfileRefinement?.condition?.label === "Slight wear") {
      slightWear += 1;
    } else {
      clean += 1;
    }
  });

  const imperfect = slightWear + wornRuffled;
  const maxDamagedFeatherScore = scores.length ? Math.max(...scores) : 0;
  const averageDamagedFeatherScore = scores.length
    ? scores.reduce((sum, score) => sum + score, 0) / scores.length
    : 0;
  const missingFeatherReady = missingFeatherEvidence >= 1 && imperfect >= 2;
  const ruffledFeatherReady = ruffledFeatherEvidence >= 1 && imperfect >= 2;
  const conditionSpecificReady = Boolean(
    wornRuffled >= 2 &&
    missingFeatherReady &&
    ruffledFeatherReady
  );

  return {
    totalBirdieEvidence: birdieEvidenceSamples.length,
    confirmedTracked,
    correctedMisses,
    clean,
    slightWear,
    wornRuffled,
    missingFeatherEvidence,
    ruffledFeatherEvidence,
    missingFeatherReady,
    ruffledFeatherReady,
    conditionSpecificReady,
    neededMissingFeather: Math.max(0, 1 - missingFeatherEvidence),
    neededRuffledFeather: Math.max(0, 1 - ruffledFeatherEvidence),
    imperfect,
    maxDamagedFeatherScore: roundedEvidenceNumber(maxDamagedFeatherScore),
    averageDamagedFeatherScore: roundedEvidenceNumber(averageDamagedFeatherScore),
    wornCoverageReady: wornRuffled >= 2 || imperfect >= 3
  };
}

function validationProofDossier(samples = state.ai.validation?.samples || []) {
  const summary = validationSummary(samples);
  const sourceCoverage = summary.sourceCoverage || validationSourceCoverage(samples);
  const frameEvidenceCoverage = summary.frameEvidenceCoverage || validationFrameEvidenceCoverage(samples);
  const proofQualityCoverage = summary.proofQualityCoverage || validationBirdieProofCoverage(samples);
  const trackProofCoverage = summary.trackProofCoverage || validationTrackProofCoverage(samples);
  const diversityCoverage = summary.diversityCoverage || validationDiversityCoverage(samples);
  const conditionCoverage = summary.conditionCoverage || validationShuttleConditionCoverage(samples);
  const hitRateReady = summary.hitRate !== null && summary.hitRate >= 0.82;
  const falseTargetReady = summary.falseTargetRate <= 0.18;
  const gates = [
    {
      key: "real-footage",
      label: "Real footage",
      ready: Boolean(sourceCoverage.realSourceReady),
      current: sourceCoverage.realSamples,
      target: 8,
      detail: `${sourceCoverage.realSamples}/8 camera, clip, or replay samples.`,
      nextAction: "Label real camera or clip rallies."
    },
    {
      key: "frame-proof",
      label: "Frame proof",
      ready: Boolean(frameEvidenceCoverage.frameEvidenceReady),
      current: frameEvidenceCoverage.frameEvidenceSamples,
      target: 8,
      detail: `${frameEvidenceCoverage.frameEvidenceSamples}/8 frame proofs, ${frameEvidenceCoverage.distinctFrames}/6 distinct fingerprints.`,
      nextAction: "Capture validation labels from distinct real video frames."
    },
    {
      key: "birdie-vs-light",
      label: "Birdie-vs-light proof",
      ready: Boolean(proofQualityCoverage.proofQualityReady),
      current: proofQualityCoverage.strongProofSamples,
      target: 6,
      detail: `${proofQualityCoverage.strongProofSamples}/6 strong proofs; average false-target risk ${Math.round((proofQualityCoverage.averageFalseTargetRisk || 0) * 100)}%.`,
      nextAction: "Label clearer shuttle frames or mask glare/gear."
    },
    {
      key: "multi-frame-track",
      label: "Multi-frame track",
      ready: Boolean(trackProofCoverage.trackProofReady),
      current: trackProofCoverage.multiFrameSamples,
      target: 6,
      detail: `${trackProofCoverage.multiFrameSamples}/6 real birdie samples include multi-frame shuttle motion.`,
      nextAction: "Validate while the tracker follows the shuttle through flight."
    },
    {
      key: "rally-spread",
      label: "Rally spread",
      ready: Boolean(diversityCoverage.rallyDiversityReady),
      current: diversityCoverage.positionZones,
      target: 3,
      detail: `${diversityCoverage.positionZones}/3 court zones across ${Math.round(diversityCoverage.timeSpan || 0)}s.`,
      nextAction: "Label birdies from different rally moments and court areas."
    },
    {
      key: "missing-feather-proof",
      label: "Missing-feather proof",
      ready: Boolean(conditionCoverage.missingFeatherReady),
      current: conditionCoverage.missingFeatherEvidence,
      target: 1,
      detail: `${conditionCoverage.missingFeatherEvidence}/1 missing-feather validation proof.`,
      nextAction: "Add one confirmed missing-feather birdie sample."
    },
    {
      key: "ruffled-feather-proof",
      label: "Ruffled-feather proof",
      ready: Boolean(conditionCoverage.ruffledFeatherReady),
      current: conditionCoverage.ruffledFeatherEvidence,
      target: 1,
      detail: `${conditionCoverage.ruffledFeatherEvidence}/1 ruffled-feather validation proof.`,
      nextAction: "Add one confirmed ruffled-fringe birdie sample."
    },
    {
      key: "scoring-safety",
      label: "Review reliability",
      ready: Boolean(hitRateReady && falseTargetReady),
      current: summary.hitRate === null ? 0 : Math.round(summary.hitRate * 100),
      target: 82,
      detail: summary.hitRate === null
        ? `No birdie hit-rate proof yet; ${summary.falseTargets} false targets.`
        : `${Math.round(summary.hitRate * 100)}% hit rate; ${Math.round(summary.falseTargetRate * 100)}% false-target rate.`,
      nextAction: "Reduce misses and false-target labels before trusting review suggestions."
    }
  ];
  const requiredReady = gates
    .filter(gate => !["missing-feather-proof", "ruffled-feather-proof"].includes(gate.key))
    .every(gate => gate.ready);
  const imperfectReady = conditionCoverage.missingFeatherReady && conditionCoverage.ruffledFeatherReady;
  const objectiveReady = requiredReady && imperfectReady;
  const missingGates = gates.filter(gate => !gate.ready);
  const nextSteps = missingGates.map(gate => ({
    key: gate.key,
    label: gate.label,
    detail: gate.detail,
    action: gate.nextAction
  }));

  return {
    ready: requiredReady,
    objectiveReady,
    imperfectReady,
    readyGates: gates.filter(gate => gate.ready).length,
    totalGates: gates.length,
    missingGates: missingGates.map(gate => gate.key),
    nextSteps,
    gates
  };
}

const validationFalseTargetLabels = new Set(["falseLight", "falseGear"]);

function validationFalseTargetSamples(samples = state.ai.validation?.samples || []) {
  if (!Array.isArray(samples)) return [];
  return samples
    .filter(sample => validationFalseTargetLabels.has(sample?.label))
    .map(sample => {
      const candidate = sample?.candidate || {};
      const displayX = Number(candidate.displayX);
      const displayY = Number(candidate.displayY);
      if (!Number.isFinite(displayX) || !Number.isFinite(displayY)) return null;
      return {
        id: sample.id || "",
        label: sample.label,
        labelText: sample.labelText || validationLabelInfo(sample.label).label,
        createdAt: sample.createdAt || "",
        displayX: clamp(displayX),
        displayY: clamp(displayY),
        confidence: Number(candidate.confidence) || 0,
        shuttleShapeScore: Number(candidate.shuttleShapeScore) || 0,
        playerGearInfluence: Number(candidate.playerGearInfluence) || 0,
        racketSweepInfluence: Number(candidate.racketSweepInfluence) || 0
      };
    })
    .filter(Boolean);
}

function validationHotspotKind(labels = {}) {
  const falseLight = Number(labels.falseLight) || 0;
  const falseGear = Number(labels.falseGear) || 0;
  if (falseGear > falseLight) return "gear/racket";
  if (falseLight > falseGear) return "light/glare";
  return "mixed false target";
}

function validationHotspotSuggestedLabel(kind) {
  if (kind === "gear/racket") return "Validated gear";
  if (kind === "light/glare") return "Validated glare";
  return "Validated target";
}

function sanitizeValidationHotspots(hotspots) {
  if (!Array.isArray(hotspots)) return [];
  return hotspots
    .filter(hotspot => (
      Number.isFinite(Number(hotspot?.displayX)) &&
      Number.isFinite(Number(hotspot?.displayY))
    ))
    .slice(-32)
    .map(hotspot => {
      const labels = {
        falseLight: Math.max(0, Math.round(Number(hotspot.labels?.falseLight) || 0)),
        falseGear: Math.max(0, Math.round(Number(hotspot.labels?.falseGear) || 0))
      };
      const count = Math.max(1, Math.round(Number(hotspot.count) || labels.falseLight + labels.falseGear || 1));
      if (!labels.falseLight && !labels.falseGear) {
        if (hotspot.kind === "gear/racket") labels.falseGear = count;
        else if (hotspot.kind === "light/glare") labels.falseLight = count;
      }
      const kind = validationHotspotKind(labels);
      return {
        displayX: Number(clamp(Number(hotspot.displayX)).toFixed(5)),
        displayY: Number(clamp(Number(hotspot.displayY)).toFixed(5)),
        radius: Number(clamp(Number(hotspot.radius) || 0.045, 0.035, 0.12).toFixed(5)),
        count,
        kind,
        labels,
        confidence: roundedEvidenceNumber(clamp(Number(hotspot.confidence) || 0.62)),
        latestAt: hotspot.latestAt || null,
        sampleIds: Array.isArray(hotspot.sampleIds)
          ? hotspot.sampleIds.filter(Boolean).slice(-24)
          : [],
        suggestedLabel: hotspot.suggestedLabel || validationHotspotSuggestedLabel(kind),
        saved: Boolean(hotspot.saved)
      };
    });
}

function mergeValidationHotspots(hotspots) {
  const cleanHotspots = sanitizeValidationHotspots(hotspots);
  const clusters = [];

  cleanHotspots.forEach(hotspot => {
    const match = clusters.find(cluster => (
      Math.hypot(hotspot.displayX - cluster.displayX, hotspot.displayY - cluster.displayY) <=
      Math.max(0.045, Math.max(hotspot.radius, cluster.radius) * 0.9)
    ));
    if (!match) {
      clusters.push({ ...hotspot });
      return;
    }

    const totalCount = Math.max(1, match.count + hotspot.count);
    match.displayX = Number(((match.displayX * match.count + hotspot.displayX * hotspot.count) / totalCount).toFixed(5));
    match.displayY = Number(((match.displayY * match.count + hotspot.displayY * hotspot.count) / totalCount).toFixed(5));
    match.radius = Number(clamp(Math.max(match.radius, hotspot.radius), 0.035, 0.12).toFixed(5));
    match.count = totalCount;
    match.labels = {
      falseLight: (match.labels?.falseLight || 0) + (hotspot.labels?.falseLight || 0),
      falseGear: (match.labels?.falseGear || 0) + (hotspot.labels?.falseGear || 0)
    };
    match.kind = validationHotspotKind(match.labels);
    match.suggestedLabel = validationHotspotSuggestedLabel(match.kind);
    match.confidence = roundedEvidenceNumber(Math.max(match.confidence || 0, hotspot.confidence || 0));
    match.latestAt = [match.latestAt, hotspot.latestAt]
      .map(value => Date.parse(value))
      .filter(Number.isFinite)
      .reduce((latest, value) => Math.max(latest, value), 0);
    match.latestAt = match.latestAt ? new Date(match.latestAt).toISOString() : null;
    match.sampleIds = [...new Set([...(match.sampleIds || []), ...(hotspot.sampleIds || [])])].slice(-24);
    match.saved = Boolean(match.saved || hotspot.saved);
  });

  return clusters.sort((a, b) => b.count - a.count || b.confidence - a.confidence);
}

function validationFalseTargetHotspots(samples = state.ai.validation?.samples || [], {
  clusterRadius = 0.075,
  includeSaved = true
} = {}) {
  const targetSamples = validationFalseTargetSamples(samples);
  const clusters = [];

  targetSamples.forEach(sample => {
    let bestCluster = null;
    let bestDistance = Infinity;
    clusters.forEach(cluster => {
      const distance = Math.hypot(sample.displayX - cluster.x, sample.displayY - cluster.y);
      if (distance <= clusterRadius && distance < bestDistance) {
        bestCluster = cluster;
        bestDistance = distance;
      }
    });

    if (!bestCluster) {
      clusters.push({
        x: sample.displayX,
        y: sample.displayY,
        samples: [sample]
      });
      return;
    }

    bestCluster.samples.push(sample);
    bestCluster.x = bestCluster.samples.reduce((sum, item) => sum + item.displayX, 0) / bestCluster.samples.length;
    bestCluster.y = bestCluster.samples.reduce((sum, item) => sum + item.displayY, 0) / bestCluster.samples.length;
  });

  const sampleHotspots = clusters
    .map(cluster => {
      const count = cluster.samples.length;
      const displayX = cluster.samples.reduce((sum, sample) => sum + sample.displayX, 0) / count;
      const displayY = cluster.samples.reduce((sum, sample) => sum + sample.displayY, 0) / count;
      const spread = cluster.samples.reduce((max, sample) => (
        Math.max(max, Math.hypot(sample.displayX - displayX, sample.displayY - displayY))
      ), 0);
      const labels = cluster.samples.reduce((counts, sample) => {
        counts[sample.label] = (counts[sample.label] || 0) + 1;
        return counts;
      }, { falseLight: 0, falseGear: 0 });
      const latestAt = cluster.samples
        .map(sample => Date.parse(sample.createdAt))
        .filter(Number.isFinite)
        .reduce((latest, value) => Math.max(latest, value), 0);
      const kind = validationHotspotKind(labels);

      return {
        displayX: Number(displayX.toFixed(5)),
        displayY: Number(displayY.toFixed(5)),
        radius: Number(clamp(0.04 + spread + Math.min(0.026, count * 0.005), 0.04, 0.11).toFixed(5)),
        count,
        kind,
        labels,
        confidence: roundedEvidenceNumber(clamp(0.52 + Math.min(0.36, count * 0.12) + Math.min(0.12, spread / 0.075))),
        latestAt: latestAt ? new Date(latestAt).toISOString() : null,
        sampleIds: cluster.samples.map(sample => sample.id).filter(Boolean),
        suggestedLabel: validationHotspotSuggestedLabel(kind),
        saved: false
      };
    });
  const savedHotspots = includeSaved
    ? sanitizeValidationHotspots(state.ai.venue?.validationHotspots || []).map(hotspot => ({
        ...hotspot,
        saved: true
      }))
    : [];
  return mergeValidationHotspots([...savedHotspots, ...sampleHotspots]);
}

function validationHotspotAlreadyMasked(hotspot) {
  if (!hotspot) return false;
  return state.ai.distractionZones.some(zone => (
    Math.hypot(hotspot.displayX - zone.x, hotspot.displayY - zone.y) <= Math.max(zone.radius, hotspot.radius) * 0.9
  ));
}

function validationHotspotInfluence(displayX, displayY, hotspots = validationFalseTargetHotspots()) {
  if (!Array.isArray(hotspots) || !hotspots.length) {
    return { influence: 0, distance: Infinity, hotspot: null };
  }
  let best = { influence: 0, distance: Infinity, hotspot: null };
  hotspots.forEach(hotspot => {
    const radius = Math.max(0.035, Number(hotspot.radius) || 0.045);
    const distance = Math.hypot(displayX - hotspot.displayX, displayY - hotspot.displayY);
    const influence = clamp(1 - distance / Math.max(0.001, radius * 1.18));
    if (influence > best.influence) {
      best = { influence, distance, hotspot };
    }
  });
  return best;
}

function pruneOperatorFalseTargetCooldowns(now = performance.now()) {
  if (!Array.isArray(state.ai.falseTargetCooldowns)) {
    state.ai.falseTargetCooldowns = [];
    return [];
  }
  state.ai.falseTargetCooldowns = state.ai.falseTargetCooldowns.filter(cooldown => (
    Number.isFinite(Number(cooldown?.displayX)) &&
    Number.isFinite(Number(cooldown?.displayY)) &&
    Number(cooldown.expiresAt) > now
  )).slice(-12);
  return state.ai.falseTargetCooldowns;
}

function addOperatorFalseTargetCooldown(candidate, {
  label = "falseTarget",
  sampleId = "",
  now = performance.now()
} = {}) {
  if (!candidate) return null;
  const displayX = Number(candidate.displayX);
  const displayY = Number(candidate.displayY);
  if (!Number.isFinite(displayX) || !Number.isFinite(displayY)) return null;
  pruneOperatorFalseTargetCooldowns(now);
  const radius = clamp(
    0.046 + Math.sqrt(Math.max(1, Number(candidate.count) || 4)) / 420,
    0.045,
    0.09
  );
  const cooldown = {
    displayX: Number(clamp(displayX).toFixed(5)),
    displayY: Number(clamp(displayY).toFixed(5)),
    radius: Number(radius.toFixed(5)),
    label,
    sampleId,
    createdAt: now,
    expiresAt: now + 4500
  };
  state.ai.falseTargetCooldowns.push(cooldown);
  state.ai.falseTargetCooldowns = state.ai.falseTargetCooldowns.slice(-12);
  return cooldown;
}

function operatorFalseTargetCooldownInfluence(displayX, displayY, now = performance.now()) {
  const cooldowns = pruneOperatorFalseTargetCooldowns(now);
  let best = { influence: 0, distance: Infinity, cooldown: null };
  cooldowns.forEach(cooldown => {
    const radius = Math.max(0.04, Number(cooldown.radius) || 0.055);
    const distance = Math.hypot(displayX - cooldown.displayX, displayY - cooldown.displayY);
    const influence = clamp(1 - distance / Math.max(0.001, radius * 1.2));
    if (influence > best.influence) {
      best = { influence, distance, cooldown };
    }
  });
  return best;
}

function validationMaskReadiness() {
  const hotspots = validationFalseTargetHotspots();
  const unmaskedHotspots = hotspots.filter(hotspot => !validationHotspotAlreadyMasked(hotspot));
  const falseTargetSamples = hotspots.reduce((sum, hotspot) => sum + hotspot.count, 0);
  return {
    hotspots,
    unmaskedHotspots,
    falseTargetSamples,
    maskable: unmaskedHotspots.length
  };
}

function validationActionRecommendations(samples = state.ai.validation?.samples || []) {
  const summary = validationSummary(samples);
  const maskReadiness = validationMaskReadiness();
  const profileLearning = birdieProfileLearningSummary();
  const condition = shuttleConditionSummary();
  const conditionCoverage = summary.conditionCoverage || validationShuttleConditionCoverage(samples);
  const sourceCoverage = summary.sourceCoverage || validationSourceCoverage(samples);
  const frameEvidenceCoverage = summary.frameEvidenceCoverage || validationFrameEvidenceCoverage(samples);
  const proofQualityCoverage = summary.proofQualityCoverage || validationBirdieProofCoverage(samples);
  const trackProofCoverage = summary.trackProofCoverage || validationTrackProofCoverage(samples);
  const diversityCoverage = summary.diversityCoverage || validationDiversityCoverage(samples);
  const activeCooldowns = pruneOperatorFalseTargetCooldowns(performance.now()).length;
  const recommendations = [];

  const add = (key, title, detail, {
    priority = 50,
    className = "",
    action = ""
  } = {}) => {
    if (recommendations.some(item => item.key === key)) return;
    recommendations.push({ key, title, detail, priority, className, action });
  };

  if (summary.realClipReady) {
    add(
      "validated",
      "Court validation looks ready",
      `${sourceCoverage.realSamples} real camera/clip samples, ${trackProofCoverage.multiFrameSamples} multi-frame tracks, ${proofQualityCoverage.strongProofSamples} strong birdie proofs, and ${diversityCoverage.positionZones}/3 court zones.`,
      { priority: 95, className: "good", action: "Review or save this venue setup." }
    );
  }

  if (
    summary.total > 0 &&
    !sourceCoverage.realSourceReady &&
    (sourceCoverage.nonVideoSamples > 0 || summary.total >= 8)
  ) {
    add(
      "real-footage-samples",
      "Validate real camera/clip footage",
      `${sourceCoverage.realSamples}/8 trust samples came from camera, clip, or replay footage; ${sourceCoverage.nonVideoSamples} sample${sourceCoverage.nonVideoSamples === 1 ? "" : "s"} were report/manual/no-video labels.`,
      {
        priority: summary.total >= 8 ? 86 : 66,
        className: summary.total >= 8 ? "warn" : "",
        action: "Open a camera or clip and label real rallies before trusting unattended suggestions."
      }
    );
  }

  if (
    sourceCoverage.realSamples >= 3 &&
    !trackProofCoverage.trackProofReady
  ) {
    add(
      "track-proof",
      "Add multi-frame shuttle track proof",
      `${trackProofCoverage.multiFrameSamples}/6 real birdie samples include multi-frame motion; average track quality ${Math.round((trackProofCoverage.averageMotionQuality || 0) * 100)}%.`,
      {
        priority: sourceCoverage.realSourceReady ? 89 : 68,
        className: sourceCoverage.realSourceReady ? "warn" : "",
        action: "Validate while the tracker follows the shuttle through flight, not from one still frame."
      }
    );
  }

  if (
    sourceCoverage.realSamples >= 3 &&
    !proofQualityCoverage.proofQualityReady
  ) {
    add(
      "proof-quality",
      "Strengthen birdie-vs-light proof",
      `${proofQualityCoverage.strongProofSamples}/6 real birdie samples have strong proof; average birdie proof ${Math.round((proofQualityCoverage.averageBirdieScore || 0) * 100)}%, false-target risk ${Math.round((proofQualityCoverage.averageFalseTargetRisk || 0) * 100)}%.`,
      {
        priority: sourceCoverage.realSourceReady ? 88 : 67,
        className: sourceCoverage.realSourceReady ? "warn" : "",
        action: "Label clearer shuttle frames, relock the birdie, or mask glare/gear before trusting suggestions."
      }
    );
  }

  if (
    sourceCoverage.realSamples >= 3 &&
    !frameEvidenceCoverage.frameEvidenceReady
  ) {
    add(
      "frame-evidence",
      "Capture distinct validation frames",
      `${frameEvidenceCoverage.frameEvidenceSamples}/8 real samples include frame proof, with ${frameEvidenceCoverage.distinctFrames}/6 distinct frame fingerprints.`,
      {
        priority: sourceCoverage.realSourceReady ? 87 : 65,
        className: sourceCoverage.realSourceReady ? "warn" : "",
        action: "Label live camera or clip frames with capture enabled; avoid repeated clicks on one paused frame."
      }
    );
  }

  if (
    sourceCoverage.realSamples >= 3 &&
    !diversityCoverage.rallyDiversityReady
  ) {
    add(
      "rally-diversity",
      "Validate more rally variety",
      `${diversityCoverage.positionZones}/3 court zones and ${Math.round(diversityCoverage.timeSpan || 0)}s of real-footage spread covered.`,
      {
        priority: sourceCoverage.realSourceReady ? 86 : 64,
        className: sourceCoverage.realSourceReady ? "warn" : "",
        action: "Label birdie tracks from different rally moments and court areas."
      }
    );
  }

  if (maskReadiness.maskable > 0) {
    add(
      "mask-false-targets",
      `Mask ${maskReadiness.maskable} learned false-target hotspot${maskReadiness.maskable === 1 ? "" : "s"}`,
      `${maskReadiness.falseTargetSamples} labeled glare/gear sample${maskReadiness.falseTargetSamples === 1 ? "" : "s"} can become reusable masks.`,
      { priority: 92, className: "bad", action: "Use “Mask false targets,” then save the setup." }
    );
  } else if (summary.falseTargets >= 2) {
    add(
      "collect-hotspots",
      "Keep labeling false targets",
      "False targets are showing up, but more position samples will make the hotspot/mask suggestion stronger.",
      { priority: 76, className: "warn", action: "Label the next glare/gear lock as false light or false gear." }
    );
  }

  if (activeCooldowns > 0) {
    add(
      "cooldown-active",
      "Tracker is cooling down a rejected target",
      `${activeCooldowns} just-rejected false target${activeCooldowns === 1 ? "" : "s"} will be avoided briefly while the shuttle reacquires.`,
      { priority: 70, className: "warn", action: "Let tracking reacquire before making a line-call suggestion." }
    );
  }

  const missRate = summary.birdieChecks ? summary.missedBirdie / summary.birdieChecks : 0;
  if (summary.missedBirdie >= 2 || missRate >= 0.28) {
    add(
      "correct-misses",
      "Correct missed birdies",
      `${summary.missedBirdie} miss${summary.missedBirdie === 1 ? "" : "es"} in validation means the shuttle profile needs more real examples.`,
      { priority: 88, className: "warn", action: "Use “Click missed birdie” on a clear missed frame." }
    );
  }

  if (!profileLearning.locked) {
    add(
      "lock-birdie",
      "Teach the shuttle profile",
      "No locked shuttle profile is available yet, so the detector is relying more on generic bright-motion cues.",
      { priority: 82, className: "warn", action: "Lock a clear birdie or click a missed-birdie correction." }
    );
  } else if (!profileLearning.validationConfirmedSamples && summary.birdieTracked > 0) {
    add(
      "confirm-profile",
      "Confirm the learned shuttle",
      "Validation has true positives, but none have refined the saved shuttle profile yet.",
      { priority: 58, className: "", action: "Label a high-confidence target as “Birdie tracked.”" }
    );
  }

  if (condition.missingFeatherScore >= 0.24 && !conditionCoverage.missingFeatherReady) {
    add(
      "missing-feather-proof",
      "Add missing-feather shuttle proof",
      `${conditionCoverage.missingFeatherEvidence || 0}/1 validation samples prove the tracker can follow a shuttle with missing feathers.`,
      { priority: 86, className: "warn", action: "Label a real birdieTracked or corrected missed-birdie sample with a visible missing-feather signature." }
    );
  }

  if (condition.ruffledFeatherScore >= 0.24 && !conditionCoverage.ruffledFeatherReady) {
    add(
      "ruffled-feather-proof",
      "Add ruffled-feather shuttle proof",
      `${conditionCoverage.ruffledFeatherEvidence || 0}/1 validation samples prove the tracker can follow a ruffled shuttle skirt.`,
      { priority: 85, className: "warn", action: "Label a real birdieTracked or corrected missed-birdie sample where the skirt/fringe is ruffled." }
    );
  }

  if (condition.score >= 0.42) {
    const needsMissing = condition.missingFeatherScore >= 0.24 && !conditionCoverage.missingFeatherReady;
    const needsRuffled = condition.ruffledFeatherScore >= 0.24 && !conditionCoverage.ruffledFeatherReady;
    add(
      "worn-shuttle",
      "Worn/ruffled shuttle tolerance is active",
      `${conditionCoverage.wornRuffled} worn/ruffled validation sample${conditionCoverage.wornRuffled === 1 ? "" : "s"} (${conditionCoverage.missingFeatherEvidence || 0} missing-feather, ${conditionCoverage.ruffledFeatherEvidence || 0} ruffled-fringe) and ${condition.ruffledFrames || 0} ruffled tracker frame${condition.ruffledFrames === 1 ? "" : "s"} are informing tolerance.`,
      {
        priority: conditionCoverage.wornCoverageReady && !needsMissing && !needsRuffled ? 52 : 84,
        className: conditionCoverage.wornCoverageReady && !needsMissing && !needsRuffled ? "good" : "warn",
        action: conditionCoverage.wornCoverageReady && !needsMissing && !needsRuffled
          ? "Keep validating with the actual shuttle being used."
          : "Add two “Birdie tracked” or corrected missed-birdie samples with the worn shuttle."
      }
    );
  } else if (conditionCoverage.imperfect > 0 && !conditionCoverage.wornCoverageReady) {
    add(
      "imperfect-coverage",
      "Add more imperfect-shuttle examples",
      `${conditionCoverage.imperfect} validation sample${conditionCoverage.imperfect === 1 ? "" : "s"} showed slight wear, but coverage is still thin.`,
      { priority: 57, className: "", action: "Validate a few more rallies with the same shuttle." }
    );
  }

  if (summary.total < 8) {
    add(
      "more-samples",
      "Collect more real rally samples",
      `${Math.max(0, 8 - summary.total)} more labeled sample${Math.max(0, 8 - summary.total) === 1 ? "" : "s"} needed before SmartCourt trust is strong.`,
      { priority: summary.total < 3 ? 80 : 46, className: summary.total < 3 ? "warn" : "", action: "Mix birdie tracked, missed birdie, and false-target labels." }
    );
  }

  if (!recommendations.length) {
    add(
      "steady",
      "Keep validating real rallies",
      "No urgent tracker issue is showing. More real-clip labels will improve confidence.",
      { priority: 20, className: "", action: "Add labels from another rally." }
    );
  }

  return recommendations.sort((a, b) => b.priority - a.priority).slice(0, 4);
}

function applyValidationTargetMasks() {
  if (!hasAi) return null;
  if (!state.ai.validation) state.ai.validation = createValidationState();
  const readiness = validationMaskReadiness();

  if (!readiness.hotspots.length) {
    state.ai.validation.message = "No false light or gear validation samples have tracker positions to mask yet.";
    renderAiControls();
    return { hotspots: [], added: [], skipped: 0 };
  }

  if (!readiness.unmaskedHotspots.length) {
    state.ai.validation.message = `${readiness.hotspots.length} validation false-target hotspot${readiness.hotspots.length === 1 ? "" : "s"} already covered by masks.`;
    renderAiControls();
    return { hotspots: readiness.hotspots, added: [], skipped: readiness.hotspots.length };
  }

  const added = readiness.unmaskedHotspots.map(hotspot => ({
    x: hotspot.displayX,
    y: hotspot.displayY,
    radius: hotspot.radius,
    label: hotspot.suggestedLabel
  }));
  state.ai.distractionZones = sanitizeDistractionZones([
    ...state.ai.distractionZones,
    ...added
  ]);
  const addedCount = added.length;
  const sampleCount = readiness.unmaskedHotspots.reduce((sum, hotspot) => sum + hotspot.count, 0);
  const message = `${addedCount} validation false-target mask${addedCount === 1 ? "" : "s"} added from ${sampleCount} labeled sample${sampleCount === 1 ? "" : "s"}. Save setup to reuse them.`;
  state.ai.venue.message = message;
  state.ai.validation.message = message;
  resetAiMotion();
  recordMatchEvent(
    "validation",
    "Validation masks applied",
    "False light/gear validation samples were converted into reusable distraction masks.",
    {
      validationHotspots: readiness.hotspots,
      validationMasksAdded: addedCount,
      validationMasksSkipped: readiness.hotspots.length - addedCount,
      validationSummary: validationSummary()
    }
  );
  renderAiControls();
  drawOverlay();
  setAiStatus("False targets masked", "live");
  return {
    hotspots: readiness.hotspots,
    added,
    skipped: readiness.hotspots.length - addedCount
  };
}

function releaseValidatedFalseTarget(label, sampleId = "") {
  const candidate = state.ai.lastCandidate;
  if (!candidate) {
    return {
      released: false,
      reason: "No active tracker target was available to release."
    };
  }

  const compactCandidate = compactValidationCandidate(candidate);
  const cooldown = addOperatorFalseTargetCooldown(candidate, { label, sampleId });
  noteTrackerRejection("operatorFalseTarget");
  state.ai.lastCandidate = null;
  state.ai.trail = [];
  state.ai.motionModel = createMotionModel();
  state.ai.identity = createIdentityState();
  state.ai.acquisitionProof = createAcquisitionProofState();
  state.ai.searchRegion = createFullSearchRegion();
  state.ai.candidateStreak = 0;
  state.ai.missedFrames = Math.max(1, state.ai.missedFrames);
  state.ai.trackQuality *= 0.42;
  state.ai.stableSince = 0;
  state.ai.wasMoving = false;
  state.ai.maxSpeed = 0;
  return {
    released: true,
    sampleId,
    label,
    candidate: compactCandidate,
    cooldown,
    trackQualityAfterRelease: roundedEvidenceNumber(state.ai.trackQuality),
    searchMode: state.ai.searchRegion.mode
  };
}

function validationTrustSummary(samples = state.ai.validation?.samples || []) {
  const summary = validationSummary(samples);
  const issues = [];
  const enoughSamples = summary.total >= 3;
  const provenSamples = summary.total >= 8;
  const hitRate = summary.hitRate;
  const falseTargetRate = summary.falseTargetRate;
  const sourceCoverage = summary.sourceCoverage || validationSourceCoverage(samples);
  const frameEvidenceCoverage = summary.frameEvidenceCoverage || validationFrameEvidenceCoverage(samples);
  const proofQualityCoverage = summary.proofQualityCoverage || validationBirdieProofCoverage(samples);
  const trackProofCoverage = summary.trackProofCoverage || validationTrackProofCoverage(samples);
  const diversityCoverage = summary.diversityCoverage || validationDiversityCoverage(samples);

  if (summary.falseTargets >= 2 || (enoughSamples && falseTargetRate >= 0.34)) {
    issues.push("validation found false light or gear targets");
  }
  if (summary.missedBirdie >= 2 || (enoughSamples && hitRate !== null && hitRate < 0.67)) {
    issues.push("validation found missed birdies");
  }
  if (summary.total > 0 && summary.birdieTracked === 0 && summary.falseTargets > 0) {
    issues.push("validation has no confirmed birdie tracks yet");
  }
  if (!provenSamples) {
    issues.push(`validation needs ${Math.max(0, 8 - summary.total)} more labeled real frames`);
  }
  if (!sourceCoverage.realSourceReady) {
    issues.push("validation needs real camera or clip samples");
  }
  if (!frameEvidenceCoverage.frameEvidenceReady) {
    issues.push("validation needs distinct real frame evidence");
  }
  if (!proofQualityCoverage.proofQualityReady) {
    issues.push("validation needs stronger birdie-vs-light proof");
  }
  if (!trackProofCoverage.trackProofReady) {
    issues.push("validation needs multi-frame shuttle track proof");
  }
  if (!diversityCoverage.rallyDiversityReady) {
    issues.push("validation needs diverse rally positions or times");
  }

  const trusted = scoringPolicy.isValidationEvidenceReady({
    total: summary.total,
    realClipReady: summary.realClipReady,
    realSourceReady: sourceCoverage.realSourceReady,
    frameEvidenceReady: frameEvidenceCoverage.frameEvidenceReady,
    proofQualityReady: proofQualityCoverage.proofQualityReady,
    trackProofReady: trackProofCoverage.trackProofReady,
    diversityReady: diversityCoverage.rallyDiversityReady,
    issues
  });
  const blocksAutoScore = !trusted;
  const label = trusted
    ? "Validated"
    : blocksAutoScore
      ? "Validation hold"
      : summary.total
        ? "Validation learning"
        : "No validation";

  return {
    ...summary,
    label,
    trusted,
    blocksAutoScore,
    canAutoScore: trusted,
    scoreBonus: trusted ? 5 : 0,
    issues
  };
}

function buildValidationReport() {
  const readiness = smartCourtReadiness();
  const trust = validationTrustSummary();
  const falseTargetHotspots = validationFalseTargetHotspots();
  const recommendations = validationActionRecommendations();
  const sourceCoverage = validationSourceCoverage();
  const frameEvidenceCoverage = validationFrameEvidenceCoverage();
  const proofQualityCoverage = validationBirdieProofCoverage();
  const trackProofCoverage = validationTrackProofCoverage();
  const diversityCoverage = validationDiversityCoverage();
  const proofDossier = validationProofDossier();
  return {
    version: 8,
    generatedAt: new Date().toISOString(),
    sessionId: state.match.sessionId || null,
    sourceMode: state.match.sourceMode,
    venue: {
      name: state.ai.venue.name,
      calibrationQuality: state.ai.calibrationQuality?.quality || 0,
      learnedLightPixels: state.ai.venue.learnedLightPixels,
      distractionMasks: state.ai.distractionZones.length,
      validationHotspots: sanitizeValidationHotspots(state.ai.venue.validationHotspots).length
    },
    tracker: {
      birdieTargetLocked: Boolean(state.ai.birdieProfile),
      trackQuality: roundedEvidenceNumber(state.ai.trackQuality),
      shuttleCondition: shuttleConditionSummary(),
      profileLearning: birdieProfileLearningSummary(),
      validationTrust: trust,
      smartCourtReady: readiness.canAutoScore,
      smartCourtScore: readiness.score,
      smartCourtIssues: readiness.issues,
      rejectionAudit: { ...(state.ai.rejectionAudit || createRejectionAuditState()) }
    },
    summary: validationSummary(),
    proofDossier,
    conditionCoverage: validationShuttleConditionCoverage(),
    sourceCoverage,
    frameEvidenceCoverage,
    proofQualityCoverage,
    trackProofCoverage,
    diversityCoverage,
    recommendations,
    falseTargetHotspots,
    samples: (state.ai.validation?.samples || []).map(sample => ({ ...sample }))
  };
}

function recordValidationSample(label, options = {}) {
  if (!hasAi) return null;
  if (!state.ai.validation) state.ai.validation = createValidationState();
  const info = validationLabelInfo(label);
  const candidate = Object.prototype.hasOwnProperty.call(options, "candidate")
    ? options.candidate
    : state.ai.lastCandidate;
  const correctedBirdie = Boolean(options.correctedBirdie);
  const conditionTags = activeValidationConditionTags(label, correctedBirdie, options.conditionTags);
  const correction = options.correction
    ? {
        corrected: true,
        displayX: roundedEvidenceNumber(options.correction.displayX, 4),
        displayY: roundedEvidenceNumber(options.correction.displayY, 4),
        courtX: roundedEvidenceNumber(options.correction.courtX, 4),
        courtY: roundedEvidenceNumber(options.correction.courtY, 4),
        source: options.correction.source || "click"
      }
    : null;
  const sampleId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  if (state.match.sourceMode === "demo") {
    state.ai.validation.message = "Synthetic demo frames cannot be saved as real validation evidence.";
    renderValidationLab();
    return null;
  }

  if (!options.allowNoVideo && !hasVideoSource()) {
    state.ai.validation.message = "Load a camera or clip before collecting validation samples.";
    renderValidationLab();
    return null;
  }
  if (info.requiresCandidate && !candidate) {
    state.ai.validation.message = `No current tracker target to label as ${info.label.toLowerCase()}.`;
    renderValidationLab();
    return null;
  }

  const profileRefinement = label === "birdieTracked" || (label === "missedBirdie" && correctedBirdie && candidate)
    ? refineBirdieProfileFromValidationCandidate(candidate, sampleId)
    : null;
  const readiness = smartCourtReadiness();
  const callPackage = state.ai.lastCall ? syncCallEvidencePackage(state.ai.lastCall) : null;
  const thumbnail = options.capture === false ? null : captureFrameDataUrl(360, 0.56);
  const videoTime = Number.isFinite(els.cameraFeed.currentTime)
    ? Number(els.cameraFeed.currentTime.toFixed(3))
    : null;
  const matchTime = Number(currentMatchTime().toFixed(3));
  const videoWidth = Number(els.cameraFeed.videoWidth) || 0;
  const videoHeight = Number(els.cameraFeed.videoHeight) || 0;
  const videoDuration = Number.isFinite(els.cameraFeed.duration)
    ? Number(els.cameraFeed.duration.toFixed(3))
    : null;
  const sourceId = state.match.sessionId || state.match.startedIso || state.match.sourceMode || "";
  const frameEvidence = buildValidationFrameEvidence({
    thumbnail,
    sourceMode: state.match.sourceMode,
    sourceId,
    videoTime,
    matchTime,
    videoWidth,
    videoHeight,
    duration: videoDuration
  });
  const trackSegment = buildValidationTrackSegment(candidate);
  const sample = {
    id: sampleId,
    label,
    labelText: info.label,
    outcome: info.outcome,
    createdAt: new Date().toISOString(),
    matchTime,
    videoTime,
    sourceMode: state.match.sourceMode,
    sourceId,
    trackerHadCandidate: Boolean(candidate) && !correctedBirdie,
    birdieTargetLocked: Boolean(state.ai.birdieProfile),
    trackQuality: roundedEvidenceNumber(state.ai.trackQuality),
    candidate: compactValidationCandidate(candidate),
    conditionTags,
    birdieProfileRefinement: profileRefinement,
    missedBirdieCorrection: correctedBirdie ? correction : null,
    call: state.ai.lastCall
      ? {
          id: state.ai.lastCall.id,
          eventId: state.ai.lastCall.eventId || null,
          verdict: state.ai.lastCall.isIn ? "in" : "out",
          confidence: roundedEvidenceNumber(state.ai.lastCall.confidence),
          tier: callReviewTier(state.ai.lastCall).key
        }
      : null,
    callEvidenceSummary: callPackage?.summary || null,
    camera: {
      stable: Boolean(state.ai.frameStats.stable),
      exposure: state.ai.frameStats.exposure,
      fps: roundedEvidenceNumber(state.ai.frameStats.fps, 2),
      temporalReady: Boolean(state.ai.frameStats.temporalReady),
      videoWidth,
      videoHeight,
      duration: videoDuration
    },
    smartCourt: {
      ready: readiness.canAutoScore,
      score: readiness.score,
      issues: readiness.issues
    },
    falseTargetAudit: summarizeRejectionAudit(),
    falseTargetRejection: null,
    frameEvidence,
    trackSegment,
    thumbnail
  };

  state.ai.validation.samples.push(sample);
  if (state.ai.validation.samples.length > 240) state.ai.validation.samples.shift();
  const falseTargetRejection = validationFalseTargetLabels.has(label)
    ? releaseValidatedFalseTarget(label, sample.id)
    : null;
  if (falseTargetRejection?.released) {
    sample.falseTargetRejection = falseTargetRejection;
  }
  const summary = validationSummary();
  const profileMessage = profileRefinement?.updated
    ? correctedBirdie
      ? profileRefinement.seeded
        ? " Missed birdie correction seeded the shuttle profile."
        : " Missed birdie correction refined the shuttle profile."
      : profileRefinement.seeded
        ? " Birdie profile seeded from confirmed shuttle."
        : " Birdie profile refined from confirmed shuttle."
    : "";
  const rejectionMessage = falseTargetRejection?.released
    ? " Tracker released that false target and is reacquiring the shuttle."
    : "";
  state.ai.validation.message = `${info.label} sample saved.${profileMessage}${rejectionMessage} ${summary.recommendation}`;
  if (conditionTags) {
    const conditionText = validationConditionTagText(conditionTags);
    state.ai.validation.message = `${info.label} sample saved with ${conditionText} condition proof.${profileMessage}${rejectionMessage} ${summary.recommendation}`;
  }

  recordMatchEvent(
    "validation",
    `Validation: ${info.label}`,
    info.eventDetail,
    {
      validationSampleId: sample.id,
      validationLabel: label,
      validationOutcome: info.outcome,
      trackerHadCandidate: sample.trackerHadCandidate,
      conditionTags: sample.conditionTags,
      birdieProfileRefinement: profileRefinement,
      missedBirdieCorrection: sample.missedBirdieCorrection,
      falseTargetRejection: sample.falseTargetRejection,
      validationSummary: summary
    }
  );
  renderAiControls();
  return sample;
}

function renderValidationLab() {
  if (!hasAi || !els.validationGrade) return;
  if (!state.ai.validation) state.ai.validation = createValidationState();
  const summary = validationSummary();
  const proofDossier = validationProofDossier();
  const maskReadiness = validationMaskReadiness();
  const recommendations = validationActionRecommendations();
  const hasSource = hasVideoSource() && scoringPolicy.canCollectValidationFrom(state.match.sourceMode);
  const hasCandidate = Boolean(state.ai.lastCandidate);
  const correctingMiss = Boolean(state.ai.validation.correctingMissedBirdie);
  const maskSuggestion = maskReadiness.maskable
    ? `${maskReadiness.maskable} false-target hotspot${maskReadiness.maskable === 1 ? "" : "s"} ready to mask.`
    : "";
  const correctionHint = correctingMiss
    ? "Click the missed birdie in the video to teach the tracker from the correction."
    : "";

  if (state.match.sourceMode === "demo" && !state.ai.validation.message) {
    state.ai.validation.message = "Demo feed proves plumbing only; load a real camera or clip to collect validation evidence.";
  }

  els.validationGrade.textContent = summary.grade;
  els.validationGrade.className = `validation-grade ${summary.className}`;
  const proofHint = proofDossier.objectiveReady
    ? "All objective proof gates are ready, including missing-feather and ruffled-feather validation."
    : proofDossier.nextSteps[0]
      ? `Next proof gate: ${proofDossier.nextSteps[0].label} — ${proofDossier.nextSteps[0].action}`
      : "";
  els.validationStatus.textContent = correctionHint || state.ai.validation.message || [summary.recommendation, maskSuggestion, proofHint].filter(Boolean).join(" ");
  els.validationStatus.className = proofDossier.objectiveReady ? "pass" : summary.realClipReady ? "pass" : summary.total >= 3 ? "" : "";
  els.validationSamples.textContent = summary.total;
  if (els.validationRealSamples) {
    const sourceCoverage = summary.sourceCoverage || validationSourceCoverage();
    const realSamples = sourceCoverage.realSamples || 0;
    els.validationRealSamples.textContent = `${realSamples}/8`;
    els.validationRealSamples.className = sourceCoverage.realSourceReady
      ? "good"
      : realSamples || summary.total
        ? "warn"
        : "";
    els.validationRealSamples.title = sourceCoverage.nonVideoSamples
      ? `${sourceCoverage.nonVideoSamples} validation sample${sourceCoverage.nonVideoSamples === 1 ? "" : "s"} came from report/manual/no-video mode and will not prove SmartCourt trust.`
      : realSamples
        ? `${realSamples} real camera/clip/replay validation sample${realSamples === 1 ? "" : "s"} collected.`
        : "Open a camera, clip, or replay and label real rallies to build trust.";
  }
  if (els.validationFrameEvidence) {
    const frameEvidenceCoverage = summary.frameEvidenceCoverage || validationFrameEvidenceCoverage();
    const frameSamples = frameEvidenceCoverage.frameEvidenceSamples || 0;
    const distinctFrames = frameEvidenceCoverage.distinctFrames || 0;
    els.validationFrameEvidence.textContent = `${Math.min(8, frameSamples)}/8`;
    els.validationFrameEvidence.className = frameEvidenceCoverage.frameEvidenceReady
      ? "good"
      : frameSamples || summary.total
        ? "warn"
        : "";
    els.validationFrameEvidence.title = frameEvidenceCoverage.frameEvidenceReady
      ? `${frameSamples} real validation samples include captured frames, with ${distinctFrames} distinct frame fingerprints.`
      : `Trust needs 8 captured frame proofs and at least 6 distinct frame fingerprints. Current: ${frameSamples}/8 frame proofs, ${distinctFrames}/6 distinct.`;
  }
  if (els.validationProofQuality) {
    const proofQualityCoverage = summary.proofQualityCoverage || validationBirdieProofCoverage();
    const strongProofSamples = proofQualityCoverage.strongProofSamples || 0;
    els.validationProofQuality.textContent = `${Math.min(6, strongProofSamples)}/6`;
    els.validationProofQuality.className = proofQualityCoverage.proofQualityReady
      ? "good"
      : proofQualityCoverage.proofSamples || summary.total
        ? "warn"
        : "";
    els.validationProofQuality.title = proofQualityCoverage.proofQualityReady
      ? `${strongProofSamples} validation samples have strong birdie-vs-light proof. Average birdie proof ${Math.round((proofQualityCoverage.averageBirdieScore || 0) * 100)}%.`
      : `Trust needs 6 strong real birdie proofs. Current: ${strongProofSamples}/6 strong, ${Math.round((proofQualityCoverage.averageBirdieScore || 0) * 100)}% average birdie proof, ${Math.round((proofQualityCoverage.averageFalseTargetRisk || 0) * 100)}% false-target risk.`;
  }
  if (els.validationTrackProof) {
    const trackProofCoverage = summary.trackProofCoverage || validationTrackProofCoverage();
    const multiFrameSamples = trackProofCoverage.multiFrameSamples || 0;
    els.validationTrackProof.textContent = `${Math.min(6, multiFrameSamples)}/6`;
    els.validationTrackProof.className = trackProofCoverage.trackProofReady
      ? "good"
      : trackProofCoverage.proofSamples || summary.total
        ? "warn"
        : "";
    els.validationTrackProof.title = trackProofCoverage.trackProofReady
      ? `${multiFrameSamples} real birdie samples include multi-frame shuttle tracks. Average motion quality ${Math.round((trackProofCoverage.averageMotionQuality || 0) * 100)}%, ${trackProofCoverage.averageTrackPoints || 0} points per track.`
      : `Trust needs 6 real birdie samples with multi-frame shuttle motion. Current: ${multiFrameSamples}/6 tracks, ${Math.round((trackProofCoverage.averageMotionQuality || 0) * 100)}% average motion quality, ${trackProofCoverage.averageTrackPoints || 0} points per track.`;
  }
  if (els.validationDiversity) {
    const diversityCoverage = summary.diversityCoverage || validationDiversityCoverage();
    const zones = diversityCoverage.positionZones || 0;
    const timeSpan = Math.round(diversityCoverage.timeSpan || 0);
    els.validationDiversity.textContent = `${Math.min(3, zones)}/3`;
    els.validationDiversity.className = diversityCoverage.rallyDiversityReady
      ? "good"
      : diversityCoverage.realSamples || summary.total
        ? "warn"
        : "";
    els.validationDiversity.title = diversityCoverage.rallyDiversityReady
      ? `${diversityCoverage.birdieEvidenceSamples} birdie-evidence samples span ${zones} court zones and ${timeSpan}s of real footage.`
      : `Trust needs birdie evidence across 3 court zones and about 12s or 3 time buckets of real footage. Current: ${diversityCoverage.birdieEvidenceSamples} birdie samples, ${zones} zones, ${timeSpan}s.`;
  }
  if (els.validationProofGates) {
    els.validationProofGates.textContent = `${proofDossier.readyGates}/${proofDossier.totalGates}`;
    els.validationProofGates.className = proofDossier.objectiveReady
      ? "good"
      : proofDossier.readyGates
        ? "warn"
        : "";
    els.validationProofGates.title = proofDossier.objectiveReady
      ? "All PlaySight-style proof gates are ready, including imperfect-shuttle proof."
      : proofDossier.nextSteps.length
        ? `Missing: ${proofDossier.nextSteps.map(step => step.label).join(", ")}.`
        : "Collect real clip/camera labels to build proof gates.";
  }
  els.validationHitRate.textContent = summary.hitRate === null
    ? "--"
    : `${Math.round(summary.hitRate * 100)}%`;
  els.validationHitRate.className = summary.hitRate === null
    ? ""
    : summary.hitRate >= 0.82
      ? "good"
      : "warn";
  els.validationFalseTargets.textContent = summary.falseTargets;
  els.validationFalseTargets.className = summary.falseTargets ? "warn" : summary.total ? "good" : "";
  els.validationMisses.textContent = summary.missedBirdie;
  els.validationMisses.className = summary.missedBirdie ? "warn" : summary.total ? "good" : "";
  if (els.validationWornSamples) {
    const coverage = summary.conditionCoverage || validationShuttleConditionCoverage();
    els.validationWornSamples.textContent = `${coverage.wornRuffled} · M${coverage.missingFeatherEvidence || 0}/R${coverage.ruffledFeatherEvidence || 0}`;
    els.validationWornSamples.className = coverage.wornCoverageReady && coverage.conditionSpecificReady
      ? "good"
      : coverage.imperfect
        ? "warn"
        : summary.total
          ? ""
          : "";
    els.validationWornSamples.title = `${coverage.imperfect} imperfect-shuttle validation sample${coverage.imperfect === 1 ? "" : "s"}; ${coverage.wornRuffled} worn/ruffled; ${coverage.missingFeatherEvidence || 0} missing-feather and ${coverage.ruffledFeatherEvidence || 0} ruffled-fringe proof${(coverage.missingFeatherEvidence || 0) + (coverage.ruffledFeatherEvidence || 0) === 1 ? "" : "s"}.`;
  }
  const conditionTags = state.ai.validation.conditionTags || {};
  const activeConditionTagText = validationConditionTagText(conditionTags);
  if (els.validationConditionTagHint) {
    els.validationConditionTagHint.textContent = activeConditionTagText
      ? `Applying to confirmed birdie/corrected-miss samples: ${activeConditionTagText}.`
      : "Optional: tag the current shuttle before saving birdie samples.";
    els.validationConditionTagHint.className = activeConditionTagText ? "active" : "";
  }
  if (els.tagMissingFeather) {
    els.tagMissingFeather.disabled = !hasSource;
    els.tagMissingFeather.classList.toggle("selected", Boolean(conditionTags.missingFeather));
    els.tagMissingFeather.setAttribute("aria-pressed", conditionTags.missingFeather ? "true" : "false");
    els.tagMissingFeather.title = hasSource
      ? "Mark confirmed birdie samples from this clip as missing-feather shuttle proof."
      : "Load a camera or clip before tagging shuttle condition.";
  }
  if (els.tagRuffledFeathers) {
    els.tagRuffledFeathers.disabled = !hasSource;
    els.tagRuffledFeathers.classList.toggle("selected", Boolean(conditionTags.ruffledFeathers));
    els.tagRuffledFeathers.setAttribute("aria-pressed", conditionTags.ruffledFeathers ? "true" : "false");
    els.tagRuffledFeathers.title = hasSource
      ? "Mark confirmed birdie samples from this clip as ruffled-feather shuttle proof."
      : "Load a camera or clip before tagging shuttle condition.";
  }
  renderClipReviewControls();
  if (els.validationRecommendations) {
    const proofGateRecommendations = proofDossier.objectiveReady
      ? [{
          key: "objective-proof-ready",
          className: "good",
          title: "Objective proof ready",
          detail: "Real footage, birdie-vs-light, multi-frame tracking, review-reliability, and imperfect-shuttle gates are satisfied.",
          action: ""
        }]
      : proofDossier.nextSteps.slice(0, 3).map(step => ({
          key: `proof-${step.key}`,
          className: "warn",
          title: `Proof gate: ${step.label}`,
          detail: step.detail,
          action: step.action
        }));
    els.validationRecommendations.innerHTML = [...proofGateRecommendations, ...recommendations].map(item => `
      <article class="validation-recommendation ${escapeHtml(item.className || "")}">
        <strong>${escapeHtml(item.title)}</strong>
        <span>${escapeHtml(item.detail)} ${item.action ? escapeHtml(item.action) : ""}</span>
      </article>
    `).join("");
  }
  if (els.validationSampleLog) {
    const logItems = validationSampleLogItems();
    els.validationSampleLog.innerHTML = logItems.length
      ? logItems.map(item => `
        <article class="validation-sample-entry ${escapeHtml(item.labelKey)}">
          ${item.thumbnail
            ? `<img src="${escapeHtml(item.thumbnail)}" alt="${escapeHtml(item.label)} evidence frame" />`
            : `<div class="validation-sample-thumb-empty" aria-hidden="true">No frame</div>`}
          <div>
            <strong>${escapeHtml(item.label)}</strong>
            <span>${escapeHtml(item.timeText)} · ${escapeHtml(item.source)} · ${escapeHtml(item.proof)}${item.condition ? ` · ${escapeHtml(item.condition)}` : ""}</span>
          </div>
        </article>
      `).join("")
      : "<p>No validation samples yet. Analyze a frame, then save birdie/false-target/miss proof.</p>";
  }

  els.validateBirdieTracked.disabled = !hasSource || !hasCandidate;
  els.validateMissedBirdie.disabled = !hasSource;
  if (els.correctMissedBirdie) {
    els.correctMissedBirdie.disabled = !hasSource;
    els.correctMissedBirdie.textContent = correctingMiss ? "Cancel correction" : "Click missed birdie";
    els.correctMissedBirdie.classList.toggle("armed", correctingMiss);
    els.correctMissedBirdie.title = correctingMiss
      ? "Cancel missed-birdie correction."
      : "Click the missed shuttle in the frame so validation can relock/refine the birdie profile.";
  }
  els.validateFalseLight.disabled = !hasSource || !hasCandidate;
  els.validateFalseGear.disabled = !hasSource || !hasCandidate;
  if (els.maskValidationTargets) {
    els.maskValidationTargets.disabled = !maskReadiness.maskable;
    els.maskValidationTargets.textContent = maskReadiness.maskable
      ? `Mask ${maskReadiness.maskable} false target${maskReadiness.maskable === 1 ? "" : "s"}`
      : "Mask false targets";
    els.maskValidationTargets.title = maskReadiness.maskable
      ? "Convert labeled false light/gear tracker positions into saved distraction masks."
      : maskReadiness.hotspots.length
        ? "All labeled false-target hotspots are already covered by masks."
        : "Label false light/glare or false gear/racket targets to build reusable masks.";
  }
  els.exportValidation.disabled = !summary.total;
  els.clearValidation.disabled = !summary.total;
}

function exportValidationReport() {
  const report = buildValidationReport();
  if (!report.summary.total) return;
  const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${sessionFileStem()}-birdie-validation.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function clearValidationSamples() {
  state.ai.validation = createValidationState();
  state.ai.validation.message = "Validation samples cleared.";
  state.match.events = state.match.events.filter(event => event.type !== "validation");
  renderAiControls();
}

function createPlayerZone(team) {
  const near = team === (state.ai.teamANearSide ? 0 : 1);
  const displayY = near ? 0.74 : 0.26;
  return {
    team,
    confidence: 0,
    motionPixels: 0,
    displayX: 0.5,
    displayY,
    courtX: 0.5,
    courtY: displayY,
    radiusX: 0.18,
    radiusY: 0.18,
    lastUpdatedAt: 0
  };
}

function createPlayerTrackingState() {
  return {
    zones: [createPlayerZone(0), createPlayerZone(1)],
    lastAttribution: { team: state.ai.lastHitter, source: "manual", confidence: 0 }
  };
}

function resetPlayerTracking() {
  state.ai.players = createPlayerTrackingState();
}

function playerZonesLabel() {
  const zones = state.ai.players?.zones || [];
  const active = zones.filter(zone => zone.confidence >= 0.28);
  if (!active.length) return state.ai.tracking ? "Learning" : "Waiting";
  const summary = active
    .sort((a, b) => a.team - b.team)
    .map(zone => `${teamName(zone.team)} ${Math.round(zone.confidence * 100)}%`)
    .join(" · ");
  return summary || "Learning";
}

function updatePlayerReadout() {
  if (!hasAi || !els.playerZones) return;
  const activeConfidence = Math.max(
    0,
    ...(state.ai.players?.zones || []).map(zone => zone.confidence || 0)
  );
  els.playerZones.textContent = playerZonesLabel();
  els.playerZones.className = activeConfidence >= 0.48
    ? "good"
    : activeConfidence >= 0.24
      ? ""
      : state.ai.tracking
        ? "warn"
        : "";
}

function smoothPlayerZone(previous, observed, now) {
  if (!observed) {
    return {
      ...previous,
      confidence: previous.confidence * 0.92
    };
  }

  const hadPrior = previous.confidence >= 0.12;
  const rate = hadPrior ? 0.34 : 0.78;
  return {
    ...previous,
    ...observed,
    displayX: hadPrior ? previous.displayX + (observed.displayX - previous.displayX) * rate : observed.displayX,
    displayY: hadPrior ? previous.displayY + (observed.displayY - previous.displayY) * rate : observed.displayY,
    courtX: hadPrior ? previous.courtX + (observed.courtX - previous.courtX) * rate : observed.courtX,
    courtY: hadPrior ? previous.courtY + (observed.courtY - previous.courtY) * rate : observed.courtY,
    radiusX: clamp(
      hadPrior ? previous.radiusX + (observed.radiusX - previous.radiusX) * 0.28 : observed.radiusX,
      0.08,
      0.34
    ),
    radiusY: clamp(
      hadPrior ? previous.radiusY + (observed.radiusY - previous.radiusY) * 0.28 : observed.radiusY,
      0.08,
      0.34
    ),
    confidence: clamp(previous.confidence * 0.55 + observed.confidence * 0.65, 0, 0.96),
    motionPixels: observed.motionPixels,
    lastUpdatedAt: now
  };
}

function updatePlayerZonesFromMotion(diffMap, brightMap, width, height, now) {
  if (!state.ai.players) resetPlayerTracking();
  const total = width * height;
  const halves = [
    { side: "far", minY: 0, maxY: Math.max(0, Math.floor(height * 0.5) - 1) },
    { side: "near", minY: Math.floor(height * 0.5), maxY: height - 1 }
  ];
  const observedByTeam = [null, null];

  halves.forEach(half => {
    let count = 0;
    let sumX = 0;
    let sumY = 0;
    let minX = width;
    let maxX = 0;
    let minY = height;
    let maxY = 0;

    for (let y = half.minY; y <= half.maxY; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const index = y * width + x;
        const diff = diffMap[index];
        if (diff < 22) continue;
        if (brightMap[index] > 246 && diff < 34) continue;
        count += 1;
        sumX += x;
        sumY += y;
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }

    const minimumPixels = Math.max(42, total * 0.0038);
    if (count < minimumPixels) return;
    const boxWidth = maxX - minX + 1;
    const boxHeight = maxY - minY + 1;
    const areaRatio = (boxWidth * boxHeight) / Math.max(1, total);
    const countRatio = count / Math.max(1, total);
    if (areaRatio < 0.006 || boxHeight < height * 0.08) return;

    const displayX = clamp(sumX / count / width);
    const displayY = clamp(sumY / count / height);
    const court = mapToCourt(displayX, displayY);
    const team = teamForCourtSide(court.y);
    observedByTeam[team] = {
      team,
      side: half.side,
      displayX,
      displayY,
      courtX: court.x,
      courtY: court.y,
      radiusX: clamp(boxWidth / width * 0.66 + 0.035, 0.08, 0.34),
      radiusY: clamp(boxHeight / height * 0.66 + 0.045, 0.08, 0.34),
      confidence: clamp(countRatio * 42 + areaRatio * 10, 0.22, 0.92),
      motionPixels: count,
      lastUpdatedAt: now
    };
  });

  state.ai.players.zones = [0, 1].map(team => smoothPlayerZone(
    state.ai.players.zones[team] || createPlayerZone(team),
    observedByTeam[team],
    now
  ));
  updatePlayerReadout();
}

function playerBodyInfluence(displayX, displayY) {
  const zones = state.ai.players?.zones || [];
  return zones.reduce((strongest, zone) => {
    if (zone.confidence < 0.24) return strongest;
    const dx = (displayX - zone.displayX) / Math.max(0.05, zone.radiusX);
    const dy = (displayY - zone.displayY) / Math.max(0.05, zone.radiusY);
    const distance = Math.hypot(dx, dy);
    const influence = clamp(1 - distance / 1.35) * zone.confidence;
    return Math.max(strongest, influence);
  }, 0);
}

function playerZoneForPoint(point) {
  if (!point) return null;
  const zones = state.ai.players?.zones || [];
  let best = null;
  zones.forEach(zone => {
    if (zone.confidence < 0.26) return;
    const dx = (point.courtX - zone.courtX) / Math.max(0.08, zone.radiusX * 1.2);
    const dy = (point.courtY - zone.courtY) / Math.max(0.08, zone.radiusY * 1.2);
    const distance = Math.hypot(dx, dy);
    const sameSideBonus = (point.courtY >= center) === (zone.courtY >= center) ? 0.16 : -0.28;
    const score = zone.confidence + sameSideBonus - distance * 0.22;
    if (!best || score > best.score) best = { ...zone, score, distance };
  });
  return best && best.score >= 0.22 ? best : null;
}

function teamForShotOrigin(point) {
  const zone = playerZoneForPoint(point);
  if (zone) {
    state.ai.players.lastAttribution = {
      team: zone.team,
      source: "player-zone",
      confidence: Number(zone.confidence.toFixed(3))
    };
    return zone.team;
  }
  const team = teamForCourtSide(point?.courtY ?? center);
  state.ai.players.lastAttribution = { team, source: "court-side", confidence: 0.45 };
  return team;
}

function identityStateLabel() {
  if (state.ai.identity.ambiguous) return "Holding target";
  if (!state.ai.lastCandidate) return "Waiting";
  const confidence = Math.round(state.ai.identity.confidence * 100);
  if (confidence >= 78) return `${confidence}% stable`;
  if (confidence >= 52) return `${confidence}% likely`;
  return `${confidence}% weak`;
}

function trackingStateLabel() {
  if (state.ai.validation?.correctingMissedBirdie) return "Correcting miss";
  if (state.ai.selectingBirdie) return "Picking target";
  if (state.ai.selectingDistraction) return "Masking target";
  if (!state.ai.tracking) return state.ai.birdieProfile ? "Target ready" : "Searching";
  if (performance.now() < state.ai.sceneHoldUntil) return "Camera hold";
  if (state.ai.missedFrames > 20) return "Reacquiring";
  if (
    state.ai.missedFrames > 0 &&
    state.ai.lastCandidate &&
    state.ai.motionModel.confidence >= 0.3
  ) {
    return `Predicting ${state.ai.missedFrames}f`;
  }
  if (state.ai.candidateStreak >= 3 && state.ai.trackQuality >= 0.45) return "Locked";
  if (state.ai.lastCandidate) return "Acquiring";
  return "Searching";
}

function resetAiMotion() {
  state.ai.lastFrame = null;
  state.ai.priorFrame = null;
  state.ai.staticBrightMap = null;
  state.ai.staticBrightWidth = 0;
  state.ai.staticBrightHeight = 0;
  state.ai.lastCandidate = null;
  state.ai.trail = [];
  state.ai.motionModel = createMotionModel();
  state.ai.identity = createIdentityState();
  state.ai.acquisitionProof = createAcquisitionProofState();
  state.ai.rejectionAudit = createRejectionAuditState();
  state.ai.searchRegion = createFullSearchRegion();
  state.ai.trackQuality = 0;
  state.ai.candidateStreak = 0;
  state.ai.sceneHoldUntil = 0;
  state.ai.frameStats = {
    meanBrightness: 0,
    motionRatio: 0,
    strongMotionRatio: 0,
    stable: true,
    exposure: "Waiting",
    fps: 0,
    temporalReady: false,
    ghostRatio: 0,
    lastFrameAt: 0,
    uiUpdatedAt: 0
  };
  state.ai.evidenceFrames = [];
  state.ai.lastEvidenceAt = 0;
  state.ai.stableSince = 0;
  state.ai.wasMoving = false;
  state.ai.missedFrames = 0;
  state.ai.maxSpeed = 0;
  state.ai.rally.flightPoints = [];
  state.ai.rally.lastContactAt = 0;
  const seed = createBirdieSeed(state.ai.birdieProfile);
  if (seed) {
    state.ai.lastCandidate = seed;
    state.ai.trail = [seed];
    state.ai.trackQuality = 0.82;
    state.ai.identity.confidence = 0.88;
  }
  updateBirdieReadout();
  updatePlayerReadout();
  updateCameraHealth(true);
}

function resetBirdieProfile() {
  state.ai.selectingBirdie = false;
  state.ai.birdieProfile = null;
  resetAiMotion();
}

function pixelFeatures(r, g, b) {
  const brightness = r * 0.299 + g * 0.587 + b * 0.114;
  const maxChannel = Math.max(r, g, b);
  const minChannel = Math.min(r, g, b);
  const saturation = maxChannel ? (maxChannel - minChannel) / maxChannel : 0;
  const whiteScore = clamp((brightness - 76) / 160) * clamp(1 - saturation / 0.58);
  return { brightness, saturation, whiteScore };
}

function updateBirdieReadout(candidate = null) {
  if (!hasAi || !els.birdieLockStatus || !els.birdieTrackingHint || !els.birdieTrackQuality) return;
  if (els.trackingState) {
    els.trackingState.textContent = trackingStateLabel();
  }
  if (els.identityState) {
    els.identityState.textContent = identityStateLabel();
    els.identityState.className = state.ai.identity.ambiguous
      ? "warn"
      : state.ai.identity.confidence >= 0.72
        ? "good"
        : "";
  }
  updatePlayerReadout();
  const condition = shuttleConditionSummary(state.ai.birdieProfile, candidate);
  if (els.birdieProof) {
    const proofCandidate = candidate || (
      state.ai.missedFrames > 0 && state.ai.lastCandidate
        ? state.ai.lastCandidate
        : null
    );
    const proof = trackerConfidenceBreakdown(proofCandidate);
    if (proofCandidate) {
      const suffix = proofCandidate === candidate ? "" : " last";
      els.birdieProof.textContent = `${Math.round(proof.birdieScore * 100)}%${suffix}`;
      els.birdieProof.className = proofCandidate === candidate
        ? proof.className
        : "warn";
      els.birdieProof.title = `${proof.label}: ${Math.round(proof.birdieScore * 100)}% birdie proof, ${Math.round(proof.falseTargetRisk * 100)}% false-target risk. Strongest proof: ${proof.primaryProof}. ${proof.risks.length ? `Risks: ${proof.risks.join(", ")}.` : "No major false-target risk."}`;
    } else {
      els.birdieProof.textContent = state.ai.tracking ? "Scanning" : "Waiting";
      els.birdieProof.className = "";
      els.birdieProof.title = "Live birdie-vs-light proof appears once the tracker has a candidate.";
    }
  }
  if (els.shuttleShape) {
    const shapeScore = candidate?.shuttleShapeScore;
    const damagedFeatherScore = candidate?.damagedFeatherScore || 0;
    const missingFeatherScore = candidate?.missingFeatherScore || 0;
    const ruffledFeatherScore = candidate?.ruffledFeatherScore || 0;
    const shapeConfidence = candidate?.shapeConfidence || 0;
    els.shuttleShape.textContent = shapeScore === undefined
      ? state.ai.tracking ? "Searching" : "Waiting"
      : missingFeatherScore >= 0.28
        ? `Missing ok ${Math.round(missingFeatherScore * 100)}%`
      : ruffledFeatherScore >= 0.28 || damagedFeatherScore >= 0.34
        ? `Ruffled ok ${Math.round(Math.max(ruffledFeatherScore, damagedFeatherScore) * 100)}%`
      : shapeConfidence < 0.24
        ? "Too small"
        : `${Math.round(shapeScore * 100)}% match`;
    els.shuttleShape.className = shapeScore === undefined || (shapeConfidence < 0.24 && damagedFeatherScore < 0.34)
      ? ""
      : shapeScore >= 0.58 || damagedFeatherScore >= 0.34
        ? "good"
        : shapeScore < 0.28
          ? "warn"
          : "";
  }
  if (els.shuttleCondition) {
    els.shuttleCondition.textContent = condition.label;
    els.shuttleCondition.className = condition.className;
    els.shuttleCondition.title = condition.detail;
  }

  if (state.ai.selectingBirdie) {
    els.birdieLockStatus.textContent = "Pick in video";
    els.birdieTrackingHint.textContent = "Click the center of the visible birdie to teach the tracker its appearance.";
    els.birdieTrackQuality.textContent = "Picking";
    return;
  }

  if (state.ai.birdieProfile) {
    if (candidate) {
      const quality = Math.round(state.ai.trackQuality * 100);
      els.birdieLockStatus.textContent = `Locked ${quality}%`;
      els.birdieTrackingHint.textContent = condition.score >= 0.42
        ? "Following a worn or ruffled shuttle with extra feather-tolerance checks."
        : state.ai.missedFrames
        ? "The birdie is hidden briefly; its search corridor is widening around the predicted path."
        : "Following learned color and shuttle shape inside a focused flight corridor.";
      els.birdieTrackQuality.textContent = `${quality}% locked`;
    } else if (
      state.ai.tracking &&
      state.ai.lastCandidate &&
      state.ai.missedFrames <= 20 &&
      state.ai.motionModel.confidence >= 0.3
    ) {
      const quality = Math.round(state.ai.trackQuality * 100);
      els.birdieLockStatus.textContent = "Occluded";
      els.birdieTrackingHint.textContent = "Predicting through the obstruction and widening the reacquisition window.";
      els.birdieTrackQuality.textContent = `${quality}% predicted`;
    } else {
      els.birdieLockStatus.textContent = state.ai.tracking ? "Searching target" : "Target saved";
      els.birdieTrackingHint.textContent = state.ai.tracking
        ? "The birdie is temporarily hidden; trajectory search is still active."
        : "Start the tracker to follow the locked birdie.";
      els.birdieTrackQuality.textContent = state.ai.tracking ? "Searching" : "Ready";
    }
    return;
  }

  if (candidate) {
    const quality = Math.round(state.ai.trackQuality * 100);
    els.birdieLockStatus.textContent = `Auto acquired ${quality}%`;
    els.birdieTrackingHint.textContent = "Auto mode checks motion, cork-and-skirt asymmetry, and flight continuity—not brightness alone.";
    els.birdieTrackQuality.textContent = `${quality}% auto`;
  } else {
    els.birdieLockStatus.textContent = "Auto acquire";
    els.birdieTrackingHint.textContent = "For best results, pause on a clear frame and lock the actual birdie.";
    els.birdieTrackQuality.textContent = "Not locked";
  }
}

function exposureLabel(meanBrightness) {
  if (meanBrightness < 42) return "Too dark";
  if (meanBrightness < 68) return "Dim";
  if (meanBrightness > 232) return "Clipped";
  if (meanBrightness > 208) return "Too bright";
  return "Good";
}

function updateCameraHealth(force = false) {
  if (
    !hasAi ||
    !els.cameraStability ||
    !els.cameraExposure ||
    !els.cameraFps ||
    !els.temporalFilter ||
    !els.searchArea ||
    !els.smartCourtReadiness ||
    !els.visionCheckStatus
  ) return;

  const stats = state.ai.frameStats;
  const now = performance.now();
  if (!force && now - stats.uiUpdatedAt < 250) return;
  stats.uiUpdatedAt = now;

  const hasFrame = stats.lastFrameAt > 0;
  const stable = hasFrame && stats.stable && now >= state.ai.sceneHoldUntil;
  els.cameraStability.textContent = hasFrame ? (stable ? "Stable" : "Hold still") : "Waiting";
  els.cameraStability.className = hasFrame ? (stable ? "good" : "warn") : "";
  els.cameraExposure.textContent = hasFrame ? stats.exposure : "Waiting";
  els.cameraExposure.className = hasFrame && stats.exposure === "Good" ? "good" : hasFrame ? "warn" : "";
  els.cameraFps.textContent = stats.fps ? `${Math.round(stats.fps)} fps` : "-- fps";
  els.cameraFps.className = stats.fps >= 24 ? "good" : stats.fps ? "warn" : "";
  els.temporalFilter.textContent = !hasFrame
    ? "Waiting"
    : stats.temporalReady
      ? stats.ghostRatio > 0.002
        ? `3-frame · ${Math.round(stats.ghostRatio * 1000) / 10}% ghosts`
        : "3-frame active"
      : "Learning";
  els.temporalFilter.className = stats.temporalReady ? "good" : hasFrame ? "warn" : "";
  const search = state.ai.searchRegion;
  els.searchArea.textContent = !hasFrame
    ? "Full frame"
    : search.mode === "focused"
      ? `Focused ${Math.max(1, Math.round(search.coverage * 100))}%`
      : search.mode === "widening"
        ? `Wide ${Math.max(1, Math.round(search.coverage * 100))}%`
        : "Full frame";
  els.searchArea.className = search.mode === "focused"
    ? "good"
    : search.mode === "widening"
      ? "warn"
      : "";
  const readiness = smartCourtReadiness();
  els.smartCourtReadiness.textContent = readiness.canAutoScore
    ? `Evidence ${readiness.score}%`
    : `${readiness.score}%`;
  els.smartCourtReadiness.className = readiness.canAutoScore
    ? "good"
    : readiness.score >= 60
      ? "warn"
      : "";

  if (state.ai.visionCheck.running) {
    els.visionCheckStatus.textContent = "Running synthetic tracker logic checks. This does not test a real camera or real shuttle footage.";
    els.visionCheckStatus.className = "";
  } else if (state.ai.visionCheck.result) {
    const result = state.ai.visionCheck.result;
    els.visionCheckStatus.textContent = result.passed
      ? "Synthetic logic check passed. No real camera, real shuttle footage, or line-judge accuracy was tested."
      : `Vision check needs attention: ${result.failures.join("; ")}.`;
    els.visionCheckStatus.className = result.passed ? "pass" : "fail";
  } else if (hasFrame && !stable) {
    els.visionCheckStatus.textContent = "Tracking paused briefly because most of the scene changed. Stabilize the camera.";
    els.visionCheckStatus.className = "fail";
  } else if (readiness.canAutoScore) {
    els.visionCheckStatus.textContent = "Experimental evidence gates are complete. Human review remains required for every call.";
    els.visionCheckStatus.className = "pass";
  } else if (readiness.score > 0) {
    els.visionCheckStatus.textContent = `SmartCourt setup needs: ${readiness.issues.slice(0, 3).join(", ")}.`;
    els.visionCheckStatus.className = readiness.score >= 60 ? "" : "fail";
  } else {
    els.visionCheckStatus.textContent = "The tracker pauses during camera shake and sudden lighting changes.";
    els.visionCheckStatus.className = "";
  }
}

function sampleBirdieProfile(displayX, displayY) {
  const stage = els.videoStage.getBoundingClientRect();
  const width = 480;
  const height = Math.max(198, Math.round(width * (stage.height / Math.max(1, stage.width))));
  analysisCanvas.width = width;
  analysisCanvas.height = height;
  let frame;
  try {
    analysisCtx.drawImage(els.cameraFeed, 0, 0, width, height);
    frame = analysisCtx.getImageData(0, 0, width, height);
  } catch (error) {
    if (handleVideoFrameAccessError(error)) return null;
    throw error;
  }
  const centerX = Math.round(clamp(displayX) * (width - 1));
  const centerY = Math.round(clamp(displayY) * (height - 1));
  const radius = Math.max(7, Math.round(width * 0.02));
  const samples = [];

  for (let y = Math.max(0, centerY - radius); y <= Math.min(height - 1, centerY + radius); y += 1) {
    for (let x = Math.max(0, centerX - radius); x <= Math.min(width - 1, centerX + radius); x += 1) {
      const distance = Math.hypot(x - centerX, y - centerY);
      if (distance > radius) continue;
      const index = (y * width + x) * 4;
      const r = frame.data[index];
      const g = frame.data[index + 1];
      const b = frame.data[index + 2];
      const features = pixelFeatures(r, g, b);
      samples.push({
        r,
        g,
        b,
        ...features,
        rank: features.brightness - features.saturation * 88 - (distance / radius) * 42
      });
    }
  }

  samples.sort((a, b) => b.rank - a.rank);
  const selected = samples.slice(0, Math.max(8, Math.round(samples.length * 0.16)));
  if (!selected.length) return null;

  const sum = selected.reduce((totals, sample) => {
    totals.r += sample.r;
    totals.g += sample.g;
    totals.b += sample.b;
    totals.brightness += sample.brightness;
    totals.saturation += sample.saturation;
    totals.whiteScore += sample.whiteScore;
    return totals;
  }, { r: 0, g: 0, b: 0, brightness: 0, saturation: 0, whiteScore: 0 });

  const count = selected.length;
  return {
    r: sum.r / count,
    g: sum.g / count,
    b: sum.b / count,
    brightness: sum.brightness / count,
    saturation: sum.saturation / count,
    whiteScore: sum.whiteScore / count,
    area: Math.max(2, count * Math.pow(300 / width, 2)),
    damagedFeatherAverage: 0,
    maxDamagedFeatherScore: 0,
    missingFeatherAverage: 0,
    maxMissingFeatherScore: 0,
    ruffledFeatherAverage: 0,
    maxRuffledFeatherScore: 0,
    conditionSamples: 0,
    ruffledFrames: 0,
    shapeTolerance: 0.1
  };
}

function birdieProfileLearningSummary(profile = state.ai.birdieProfile) {
  if (!profile) {
    return {
      locked: false,
      validationConfirmedSamples: 0,
      conditionSamples: 0,
      ruffledFrames: 0,
      shapeTolerance: 0,
      lastValidationAt: null
    };
  }
  return {
    locked: true,
    validationConfirmedSamples: Number(profile.validationConfirmedSamples) || 0,
    conditionSamples: Number(profile.conditionSamples) || 0,
    ruffledFrames: Number(profile.ruffledFrames) || 0,
    damagedFeatherAverage: roundedEvidenceNumber(profile.damagedFeatherAverage),
    maxDamagedFeatherScore: roundedEvidenceNumber(profile.maxDamagedFeatherScore),
    missingFeatherAverage: roundedEvidenceNumber(profile.missingFeatherAverage),
    maxMissingFeatherScore: roundedEvidenceNumber(profile.maxMissingFeatherScore),
    ruffledFeatherAverage: roundedEvidenceNumber(profile.ruffledFeatherAverage),
    maxRuffledFeatherScore: roundedEvidenceNumber(profile.maxRuffledFeatherScore),
    shapeTolerance: roundedEvidenceNumber(profile.shapeTolerance),
    lastValidationAt: profile.lastValidationAt || null
  };
}

function createBirdieProfileFromCandidate(candidate, { source = "validation" } = {}) {
  if (!candidate) return null;
  const required = [
    candidate.avgR,
    candidate.avgG,
    candidate.avgB,
    candidate.avgBright,
    candidate.avgSaturation,
    candidate.avgWhite,
    candidate.displayX,
    candidate.displayY
  ].map(Number);
  if (!required.every(Number.isFinite)) return null;

  const damagedFeatherScore = Number.isFinite(Number(candidate.damagedFeatherScore))
    ? clamp(Number(candidate.damagedFeatherScore))
    : 0;
  const missingFeatherScore = Number.isFinite(Number(candidate.missingFeatherScore))
    ? clamp(Number(candidate.missingFeatherScore))
    : 0;
  const ruffledFeatherScore = Number.isFinite(Number(candidate.ruffledFeatherScore))
    ? clamp(Number(candidate.ruffledFeatherScore))
    : 0;
  const conditionSamples = Number.isFinite(damagedFeatherScore) ? 1 : 0;
  const ruffledFrames = Math.max(damagedFeatherScore, ruffledFeatherScore) >= 0.34 ? 1 : 0;
  const displayX = clamp(Number(candidate.displayX));
  const displayY = clamp(Number(candidate.displayY));
  const court = mapToCourt(displayX, displayY);
  const profile = {
    r: Number(candidate.avgR),
    g: Number(candidate.avgG),
    b: Number(candidate.avgB),
    brightness: Number(candidate.avgBright),
    saturation: Number(candidate.avgSaturation),
    whiteScore: Number(candidate.avgWhite),
    area: Math.max(2, Number(candidate.count) || 8),
    seedDisplayX: displayX,
    seedDisplayY: displayY,
    seedCourtX: Number.isFinite(Number(candidate.courtX)) ? Number(candidate.courtX) : court.x,
    seedCourtY: Number.isFinite(Number(candidate.courtY)) ? Number(candidate.courtY) : court.y,
    damagedFeatherAverage: damagedFeatherScore,
    maxDamagedFeatherScore: damagedFeatherScore,
    missingFeatherAverage: missingFeatherScore,
    maxMissingFeatherScore: missingFeatherScore,
    ruffledFeatherAverage: ruffledFeatherScore,
    maxRuffledFeatherScore: ruffledFeatherScore,
    conditionSamples,
    ruffledFrames,
    shapeTolerance: clamp(0.1 + damagedFeatherScore * 0.34 + ruffledFrames / 8 * 0.08, 0.1, 0.34),
    validationConfirmedSamples: source === "validation" ? 0 : undefined,
    lastValidationAt: null
  };

  if (Number.isFinite(Number(candidate.shapeAsymmetry))) {
    profile.shapeAsymmetry = Number(candidate.shapeAsymmetry);
  }
  if (Number.isFinite(Number(candidate.shapeTaper))) {
    profile.shapeTaper = Number(candidate.shapeTaper);
  }
  if (Number.isFinite(Number(candidate.density))) {
    profile.shapeDensity = Number(candidate.density);
  }

  return profile;
}

function beginBirdieLock() {
  if (!hasAi || !hasVideoSource() || els.cameraFeed.readyState < 2) {
    setAiStatus("Load video", "warn");
    return;
  }

  state.ai.selectingBirdie = !state.ai.selectingBirdie;
  if (state.ai.selectingBirdie) {
    state.ai.calibrating = false;
    state.ai.selectingDistraction = false;
    if (state.ai.validation) state.ai.validation.correctingMissedBirdie = false;
    setAiStatus("Click birdie", "live");
  } else {
    setAiStatus(state.ai.tracking ? "Tracking" : "Ready", state.ai.tracking ? "live" : "idle");
  }
  renderAiControls();
  updateBirdieReadout();
  drawOverlay();
}

function lockBirdieFromClick(event) {
  const rect = els.videoStage.getBoundingClientRect();
  const displayX = clamp((event.clientX - rect.left) / rect.width);
  const displayY = clamp((event.clientY - rect.top) / rect.height);
  const profile = sampleBirdieProfile(displayX, displayY);
  if (!profile) {
    setAiStatus("Pick failed", "warn");
    return;
  }

  const court = mapToCourt(displayX, displayY);
  profile.seedDisplayX = displayX;
  profile.seedDisplayY = displayY;
  profile.seedCourtX = court.x;
  profile.seedCourtY = court.y;
  state.ai.birdieProfile = profile;
  state.ai.selectingBirdie = false;
  resetAiMotion();
  const seed = state.ai.lastCandidate;
  state.ai.trackQuality = 0.94;
  setAiStatus("Birdie locked", "live");
  renderAiControls();
  updateBirdieReadout(seed);
  drawOverlay(seed);
}

function correctedBirdieCandidateFromProfile(profile, displayX, displayY, now = performance.now()) {
  if (!profile) return null;
  const x = clamp(displayX);
  const y = clamp(displayY);
  const court = mapToCourt(x, y);
  const damagedFeatherScore = clamp(Number(profile.damagedFeatherAverage) || 0);
  const shapeAsymmetry = Number.isFinite(Number(profile.shapeAsymmetry))
    ? Number(profile.shapeAsymmetry)
    : 0.26 + damagedFeatherScore * 0.22;
  const shapeTaper = Number.isFinite(Number(profile.shapeTaper))
    ? Number(profile.shapeTaper)
    : 0.22 + damagedFeatherScore * 0.18;
  const density = Number.isFinite(Number(profile.shapeDensity))
    ? Number(profile.shapeDensity)
    : 0.42;

  return {
    displayX: x,
    displayY: y,
    courtX: court.x,
    courtY: court.y,
    count: Math.max(2, Number(profile.area) || 8),
    avgDiff: 18,
    avgBright: Number(profile.brightness) || 235,
    avgWhite: clamp(Number(profile.whiteScore) || 0.7),
    avgSaturation: clamp(Number(profile.saturation) || 0.08),
    avgR: Number(profile.r) || 242,
    avgG: Number(profile.g) || 244,
    avgB: Number(profile.b) || 232,
    appearance: 0.84,
    density,
    elongation: 1.65 + damagedFeatherScore * 0.42,
    motionAlignment: 0.58,
    shapeAsymmetry,
    shapeTaper,
    shuttleShapeScore: clamp(0.58 + damagedFeatherScore * 0.2),
    shapeConfidence: 0.48,
    motionBlurScore: 0.22,
    corkSkirtContrastScore: clamp(0.36 + damagedFeatherScore * 0.26),
    damagedFeatherScore,
    featherIntegrityScore: damagedFeatherScore,
    missingFeatherScore: Number(profile.missingFeatherAverage) || 0,
    ruffledFeatherScore: Number(profile.ruffledFeatherAverage) || 0,
    acquisitionProofScore: 0.72,
    flightContinuityScore: 0.52,
    confidence: 0.86,
    speed: 0,
    identityScore: 0.78,
    playerGearInfluence: 0,
    racketSweepInfluence: 0,
    courtLineInfluence: 0,
    netTapeInfluence: 0,
    manualCorrection: true,
    time: now
  };
}

function beginMissedBirdieCorrection() {
  if (!hasAi) return;
  if (!state.ai.validation) state.ai.validation = createValidationState();
  if (!hasVideoSource() || els.cameraFeed.readyState < 2) {
    state.ai.validation.message = "Load a camera or clip before clicking a missed birdie correction.";
    renderValidationLab();
    return;
  }

  state.ai.validation.correctingMissedBirdie = !state.ai.validation.correctingMissedBirdie;
  if (state.ai.validation.correctingMissedBirdie) {
    state.ai.selectingBirdie = false;
    state.ai.selectingDistraction = false;
    state.ai.calibrating = false;
    state.ai.validation.message = "Click the missed birdie in the video frame.";
    setAiStatus("Click missed birdie", "warn");
  } else {
    state.ai.validation.message = "Missed-birdie correction cancelled.";
    setAiStatus(state.ai.tracking ? "Tracking birdie" : "Ready", state.ai.tracking ? "live" : "idle");
  }
  renderAiControls();
  drawOverlay(state.ai.lastCandidate);
}

function handleMissedBirdieCorrectionClick(event) {
  const rect = els.videoStage.getBoundingClientRect();
  const displayX = clamp((event.clientX - rect.left) / rect.width);
  const displayY = clamp((event.clientY - rect.top) / rect.height);
  const profile = sampleBirdieProfile(displayX, displayY);
  if (!profile) {
    state.ai.validation.message = "Could not sample the clicked missed birdie. Try a clearer frame.";
    setAiStatus("Correction failed", "warn");
    renderAiControls();
    return;
  }

  const candidate = correctedBirdieCandidateFromProfile(profile, displayX, displayY);
  if (!candidate) {
    state.ai.validation.message = "Could not build a correction sample from that click.";
    setAiStatus("Correction failed", "warn");
    renderAiControls();
    return;
  }

  state.ai.validation.correctingMissedBirdie = false;
  const sample = recordValidationSample("missedBirdie", {
    candidate,
    correctedBirdie: true,
    correction: {
      displayX,
      displayY,
      courtX: candidate.courtX,
      courtY: candidate.courtY,
      source: "click"
    }
  });
  if (sample?.birdieProfileRefinement?.updated) {
    resetAiMotion();
    setAiStatus("Miss corrected", "live");
  } else {
    setAiStatus("Miss labeled", "warn");
  }
  renderAiControls();
  drawOverlay(state.ai.lastCandidate);
}

function resetAiCall() {
  cancelFrameReview();
  state.ai.lastCall = null;
  renderAiCall();
}

function frameReviewContextKey() {
  return [
    state.match.sourceMode,
    state.match.sessionId,
    state.match.startedIso,
    state.match.sourceUrl,
    state.score.join("-"),
    state.ai.lastHitter,
    state.mode,
    state.serveCheck
  ].join("|");
}

function cancelFrameReview() {
  frameReviewOperations.cancel();
  state.ai.openAi.judging = false;
}

function invalidateVideoSource() {
  sourceOperations.cancel();
  cancelFrameReview();
  state.ai.lastCall = null;
  state.ai.evidenceFrames = [];
  state.ai.lastEvidenceAt = 0;
}

function stopCameraStream() {
  invalidateVideoSource();
  if (state.ai.tracking) stopTracking();
  const activeStream = state.ai.stream;
  const controlledStream = cameraController?.stream || null;
  if (cameraController) {
    cameraController.stop();
  }
  if (activeStream && activeStream !== controlledStream) {
    if (globalThis.CameraAccess?.stopStream) globalThis.CameraAccess.stopStream(activeStream);
    else activeStream.getTracks().forEach(track => track.stop());
  }
  if (els.cameraFeed?.srcObject === activeStream) els.cameraFeed.srcObject = null;
  state.ai.stream = null;
}

async function startCamera() {
  if (state.match.recording) return;
  if (!cameraController) {
    setAiStatus("No camera", "warn");
    showVideoEmpty("Camera unavailable", "Reload the page, or use a browser with camera support.");
    return;
  }

  setAiStatus("Opening camera", "live");
  showVideoEmpty("Opening camera", "Waiting for permission.");
  stopCameraStream();
  const sourceOperation = sourceOperations.begin("camera");
  const result = await cameraController.start();
  if (result.stale || !sourceOperations.isCurrent(sourceOperation, "camera")) return;

  if (!result.ok) {
    state.ai.stream = null;
    const message = result.error;
    const diagnostic = message.name && message.name !== "Error" ? ` Browser error: ${message.name}.` : "";
    setAiStatus(message.status, "warn");
    showVideoEmpty(message.title, message.detail);
    setClipSourceHint(`${message.detail}${diagnostic}`, "warn");
    renderAiControls();
    sourceOperations.finish(sourceOperation);
    return;
  }

  sourceOperations.finish(sourceOperation);
  releaseSourceUrl();
  resetMatchSession("camera");
  state.ai.review.lastVerdict = null;
  state.ai.review.lastAnalyzedVideoTime = null;
  state.ai.stream = result.stream;
  setReviewPlaybackRate(1);
  els.videoEmpty.classList.add("hidden");
  setAiStatus("Camera live", "live");
  setClipSourceHint("Camera feed is live. Next, press Start tracker. Use real rallies to build validation proof.");
  resetBirdieProfile();
  renderAiControls();
}

async function startDemoCamera() {
  if (state.match.recording) return;
  if (!globalThis.CameraAccess?.createDemoStream) {
    setAiStatus("Demo unavailable", "warn");
    return;
  }

  let stream = null;
  let sourceOperation = null;
  try {
    setAiStatus("Starting demo", "live");
    stopCameraStream();
    sourceOperation = sourceOperations.begin("demo");
    releaseSourceUrl();
    const canvas = document.createElement("canvas");
    stream = globalThis.CameraAccess.createDemoStream({ canvas });
    resetMatchSession("demo");
    state.ai.review.lastVerdict = null;
    state.ai.review.lastAnalyzedVideoTime = null;
    state.ai.stream = stream;
    els.cameraFeed.srcObject = stream;
    els.cameraFeed.removeAttribute("crossorigin");
    els.cameraFeed.crossOrigin = "";
    els.cameraFeed.removeAttribute("src");
    els.cameraFeed.controls = false;
    els.cameraFeed.loop = false;
    els.cameraFeed.muted = true;
    els.cameraFeed.autoplay = true;
    els.cameraFeed.playsInline = true;
    setReviewPlaybackRate(1);
    await els.cameraFeed.play();
    if (!sourceOperations.isCurrent(sourceOperation, "demo")) {
      globalThis.CameraAccess.stopStream(stream);
      if (state.ai.stream === stream) state.ai.stream = null;
      if (els.cameraFeed.srcObject === stream) els.cameraFeed.srcObject = null;
      return;
    }
    sourceOperations.finish(sourceOperation);
    els.videoEmpty.classList.add("hidden");
    setAiStatus("Demo live", "live");
    setClipSourceHint("Synthetic demo only. Press Start tracker to test plumbing; do not count this as real tracking evidence.", "warn");
    resetBirdieProfile();
    renderAiControls();
  } catch (error) {
    const isCurrentDemo = sourceOperations.isCurrent(sourceOperation, "demo");
    if (stream) globalThis.CameraAccess.stopStream(stream);
    if (state.ai.stream === stream) state.ai.stream = null;
    if (els.cameraFeed.srcObject === stream) els.cameraFeed.srcObject = null;
    if (!isCurrentDemo) return;
    sourceOperations.cancel();
    setAiStatus("Demo unavailable", "warn");
    showVideoEmpty("Demo unavailable", error.message || "This browser cannot create a demo stream.");
    renderAiControls();
  }
}

function loadVideoFile(event) {
  if (state.match.recording) return;
  const [file] = event.target.files;
  if (!file) return;
  stopCameraStream();
  releaseSourceUrl();
  resetMatchSession("clip");
  state.ai.review.lastVerdict = null;
  state.ai.review.lastAnalyzedVideoTime = null;
  state.match.sourceUrl = URL.createObjectURL(file);
  state.match.startedIso = new Date(file.lastModified || Date.now()).toISOString();
  state.match.sessionId = window.crypto?.randomUUID?.() || `${Date.now()}`;
  state.match.recordingBlob = file;
  els.cameraFeed.srcObject = null;
  els.cameraFeed.removeAttribute("crossorigin");
  els.cameraFeed.crossOrigin = "";
  els.cameraFeed.src = state.match.sourceUrl;
  els.cameraFeed.controls = true;
  els.cameraFeed.muted = true;
  els.cameraFeed.autoplay = true;
  els.cameraFeed.loop = true;
  setReviewPlaybackRate(1);
  els.cameraFeed.play().catch(() => {});
  els.videoEmpty.classList.add("hidden");
  setAiStatus("Clip loaded", "live");
  setClipSourceHint(`${file.name || "Local clip"} loaded. Start the tracker, then label birdie, glare, misses, and worn-shuttle moments.`);
  resetBirdieProfile();
  renderAiControls();
}

function loadVideoUrl() {
  if (!hasAi || state.match.recording) return;
  const rawUrl = (els.videoUrl?.value || "").trim();
  if (!rawUrl) {
    setClipSourceHint("Paste a direct .mp4, .webm, .mov, or similar video URL first.", "warn");
    els.videoUrl?.focus();
    return;
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(rawUrl);
  } catch (error) {
    setClipSourceHint("That does not look like a valid full URL. Use something like https://example.com/rally.mp4.", "warn");
    els.videoUrl?.focus();
    return;
  }

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    setClipSourceHint("Use an http or https video URL, or load a local file with Clip.", "warn");
    els.videoUrl?.focus();
    return;
  }

  stopCameraStream();
  releaseSourceUrl();
  resetMatchSession("clip");
  state.ai.review.lastVerdict = null;
  state.ai.review.lastAnalyzedVideoTime = null;
  state.match.sourceUrl = parsedUrl.href;
  state.match.startedIso = new Date().toISOString();
  state.match.sessionId = window.crypto?.randomUUID?.() || `${Date.now()}`;
  state.match.recordingBlob = null;
  els.cameraFeed.srcObject = null;
  els.cameraFeed.crossOrigin = "anonymous";
  els.cameraFeed.src = state.match.sourceUrl;
  els.cameraFeed.controls = true;
  els.cameraFeed.muted = true;
  els.cameraFeed.autoplay = true;
  els.cameraFeed.loop = true;
  setReviewPlaybackRate(1);
  els.cameraFeed.play().catch(() => {});
  els.videoEmpty.classList.add("hidden");
  setAiStatus("URL clip loaded", "live");
  const directVideo = isLikelyDirectVideoUrl(parsedUrl.href);
  setClipSourceHint(
    directVideo
      ? "Online clip loaded. If tracking reports frame blocked, download it and load it with Clip."
      : "Loaded as an online clip, but this may be a web page instead of a raw video file. Direct .mp4/.webm links work best.",
    directVideo ? "" : "warn"
  );
  if (state.ai.validation) {
    state.ai.validation.message = "Online clip loaded. Start the tracker and label real birdie, false-target, miss, and worn-shuttle frames.";
  }
  resetBirdieProfile();
  renderAiControls();
}

async function loadOpenAiConfig() {
  if (!hasAi || !els.askOpenAi) return;

  try {
    const response = await fetch("/api/ai-config", { cache: "no-store" });
    const config = await response.json();
    state.ai.openAi.enabled = Boolean(config.enabled);
    state.ai.openAi.mode = config.mode || "disabled";
    state.ai.openAi.model = config.model || "";
  } catch (error) {
    state.ai.openAi.enabled = false;
    state.ai.openAi.mode = "disabled";
    state.ai.openAi.model = "";
  }

  renderAiControls();
}

function captureFrameDataUrl(maxWidth = 768, quality = 0.76) {
  if (!hasAi || els.cameraFeed.readyState < 2) return null;

  const videoWidth = els.cameraFeed.videoWidth || 640;
  const videoHeight = els.cameraFeed.videoHeight || 360;
  const scale = Math.min(1, maxWidth / Math.max(1, videoWidth));
  evidenceCanvas.width = Math.max(1, Math.round(videoWidth * scale));
  evidenceCanvas.height = Math.max(1, Math.round(videoHeight * scale));

  try {
    evidenceCtx.drawImage(els.cameraFeed, 0, 0, evidenceCanvas.width, evidenceCanvas.height);
    return evidenceCanvas.toDataURL("image/jpeg", quality);
  } catch (error) {
    if (handleVideoFrameAccessError(error)) return null;
    return null;
  }
}

function captureVideoFrame() {
  return captureFrameDataUrl(768, 0.76);
}

function bufferEvidenceFrame(now) {
  if (now - state.ai.lastEvidenceAt < 180) return;
  const image = captureFrameDataUrl(480, 0.62);
  if (!image) return;
  state.ai.lastEvidenceAt = now;
  state.ai.evidenceFrames.push({ time: now, image });
  if (state.ai.evidenceFrames.length > 18) state.ai.evidenceFrames.shift();
}

function closestEvidenceFrame(targetTime) {
  let best = null;
  let bestDistance = Infinity;
  state.ai.evidenceFrames.forEach(frame => {
    const distance = Math.abs(frame.time - targetTime);
    if (distance < bestDistance) {
      best = frame;
      bestDistance = distance;
    }
  });
  return best?.image || null;
}

function collectCallEvidence(now) {
  return {
    before: closestEvidenceFrame(now - 750),
    impact: closestEvidenceFrame(now) || captureFrameDataUrl(480, 0.66),
    after: null
  };
}

function scheduleAfterEvidence(callId) {
  setTimeout(() => {
    const call = state.ai.lastCall;
    if (!call || call.id !== callId) return;
    call.evidence.after = captureFrameDataUrl(480, 0.62) || closestEvidenceFrame(performance.now());
    syncCallEvidencePackage(call);
    renderAiCall();
  }, 420);
}

function compactCandidate(candidate) {
  if (!candidate) return null;
  return {
    courtX: Number(candidate.courtX.toFixed(4)),
    courtY: Number(candidate.courtY.toFixed(4)),
    displayX: Number(candidate.displayX.toFixed(4)),
    displayY: Number(candidate.displayY.toFixed(4)),
    confidence: Number(candidate.confidence.toFixed(3)),
    speed: Number(candidate.speed.toFixed(3)),
    identity: Number((candidate.identityScore || state.ai.identity.confidence).toFixed(3)),
    shuttleShape: Number((candidate.shuttleShapeScore || 0).toFixed(3)),
    silhouetteAsymmetry: Number((candidate.shapeAsymmetry || 0).toFixed(3)),
    damagedFeather: Number((candidate.damagedFeatherScore || 0).toFixed(3)),
    missingFeather: Number((candidate.missingFeatherScore || 0).toFixed(3)),
    ruffledFeather: Number((candidate.ruffledFeatherScore || 0).toFixed(3)),
    trajectoryShape: Number((candidate.trajectoryShapeScore || 0).toFixed(3)),
    trajectoryJitter: Number((candidate.trajectoryJitter || 0).toFixed(3)),
    reacquired: Boolean(candidate.reacquired),
    reacquisitionProof: Number((candidate.reacquisitionProofScore ?? (candidate.reacquired ? 0 : 1)).toFixed(3)),
    reacquisitionPrediction: Number((candidate.reacquisitionPredictionScore || 0).toFixed(3)),
    reacquisitionPathDistance: Number((candidate.reacquisitionPathDistance || 0).toFixed(4)),
    confidenceBreakdown: trackerConfidenceBreakdown(candidate),
    ambiguousHolds: state.ai.identity.switchHolds
  };
}

function openAiJudgeContext() {
  return {
    teams: [teamName(0), teamName(1)],
    score: [...state.score],
    mode: state.mode,
    server: teamName(state.server),
    correctServeSide: correctServeSide(),
    declaredServeSide: state.declaredSide,
    serveCheck: state.serveCheck,
    nearSide: state.nearSide,
    lastHitter: teamName(state.ai.lastHitter),
    teamANearSide: state.ai.teamANearSide,
    hasCalibration: state.ai.calibration.length === 4,
    heuristicCandidate: compactCandidate(state.ai.lastCandidate),
    heuristicCall: state.ai.lastCall?.source === "Local tracker"
      ? {
          source: state.ai.lastCall.source,
          call: state.ai.lastCall.isIn ? "in" : "out",
          confidence: Number(state.ai.lastCall.confidence.toFixed(3)),
          landing: {
            x: Number(state.ai.lastCall.x.toFixed(4)),
            y: Number(state.ai.lastCall.y.toFixed(4))
          }
        }
      : null
  };
}

function courtToDisplay(courtX, courtY) {
  if (state.ai.calibration.length !== 4) {
    return { x: courtX, y: courtY };
  }

  const [tl, tr, br, bl] = state.ai.calibration;
  const topX = tl.x + (tr.x - tl.x) * courtX;
  const topY = tl.y + (tr.y - tl.y) * courtX;
  const bottomX = bl.x + (br.x - bl.x) * courtX;
  const bottomY = bl.y + (br.y - bl.y) * courtX;
  return {
    x: topX + (bottomX - topX) * courtY,
    y: topY + (bottomY - topY) * courtY
  };
}

function frameJudgeLabel() {
  return state.ai.openAi.mode === "mock" ? "Mock" : "OpenAI";
}

function renderOpenAiLandingResult(call) {
  placeLandingMarker(call.x, call.y);
  const label = call.isIn ? "In" : "Out";
  const xText = `${Math.round(call.x * 100)}%`;
  const yText = `${Math.round(call.y * 100)}%`;
  const judgeLabel = frameJudgeLabel();
  const detail = call.note || `Frame reviewed by ${judgeLabel}.`;
  const marginText = call.quality?.lineMarginPercent <= 6
    ? ` Nearest line: ${call.quality.nearestLine}, ${call.quality.lineMarginPercent}% court margin.`
    : "";
  els.lineResult.className = `line-result ${call.isIn ? "in" : "out"}`;
  els.lineResult.innerHTML = `
    <strong>${judgeLabel}: ${label}</strong>
    <span>${escapeHtml(detail)} Landing at ${xText} width and ${yText} length.${escapeHtml(marginText)}</span>
  `;
}

function applyOpenAiResult(result) {
  const judgeLabel = frameJudgeLabel();
  if (!result || result.call === "unknown") {
    const reason = result?.reasoning ? `: ${result.reasoning}` : ".";
    setAiStatus(`${judgeLabel} unsure`, "warn");
    state.log.unshift(`${judgeLabel} was unsure${reason}`);
    recordMatchEvent("call", `${judgeLabel}: Review needed`, result?.reasoning || "The frame was not clear enough.");
    renderLog();
    return;
  }

  const x = clamp(result.landing?.x ?? state.ai.lastCandidate?.courtX ?? 0.5);
  const y = clamp(result.landing?.y ?? state.ai.lastCandidate?.courtY ?? 0.5);
  const verdict = landingVerdict(x, y);
  const readiness = smartCourtReadiness();
  const display = courtToDisplay(x, y);
  const callTime = performance.now();
  const call = {
    id: Date.now(),
    x,
    y,
    displayX: display.x,
    displayY: display.y,
    isIn: result.call === "in",
    confidence: clamp(result.confidence ?? 0.5),
    applied: false,
    source: judgeLabel,
    note: result.reasoning || "",
    lastHitter: state.ai.lastHitter,
    matchTime: currentMatchTime(),
    evidence: collectCallEvidence(callTime),
    quality: {
      calibrated: state.ai.calibration.length === 4,
      stable: state.ai.frameStats.stable && callTime >= state.ai.sceneHoldUntil,
      trackQuality: state.ai.trackQuality,
      lineMargin: verdict.lineMargin,
      lineMarginPercent: verdict.lineMarginPercent,
      nearestLine: verdict.nearestLine,
      closeLine: verdict.closeLine,
      smartCourtReady: readiness.canAutoScore,
      smartCourtScore: readiness.score,
      smartCourtIssues: readiness.issues,
      smartCourtChecks: readiness.checks
    }
  };
  call.evidencePackage = buildCallEvidencePackage(call);

  state.ai.lastCall = call;
  state.ai.lastCallAt = performance.now();
  setAiStatus(call.isIn ? `${judgeLabel} called in` : `${judgeLabel} called out`, call.isIn ? "live" : "warn");
  renderOpenAiLandingResult(call);
  const callEvent = recordMatchEvent(
    "call",
    `${judgeLabel}: ${call.isIn ? "In" : "Out"}`,
    call.note || `Frame reviewed by ${judgeLabel}.`,
    {
      x: call.x,
      y: call.y,
      isIn: call.isIn,
      confidence: call.confidence,
      lineMargin: Number(verdict.lineMargin.toFixed(4)),
      lineMarginPercent: verdict.lineMarginPercent,
      nearestLine: verdict.nearestLine,
      closeLine: verdict.closeLine,
      smartCourtReady: readiness.canAutoScore,
      smartCourtScore: readiness.score,
      smartCourtChecks: readiness.checks,
      evidencePackage: call.evidencePackage
    }
  );
  call.eventId = callEvent?.id || null;
  syncCallEvidencePackage(call);
  renderAiCall();
  drawOverlay();
  scheduleAfterEvidence(call.id);

  if (shouldAutoScoreCall(call)) {
    call.autoApplied = true;
    applyAiCall("verified");
  } else {
    setAiStatus("Review required", "warn");
  }
}

async function requestOpenAiCall() {
  if (!hasAi || state.ai.openAi.judging) return;

  if (!state.ai.openAi.enabled) {
    setAiStatus("Frame review off", "warn");
    return;
  }

  if (!hasVideoSource()) {
    setAiStatus("Load video", "warn");
    showVideoEmpty("No video", "Start the camera or load a clip.");
    renderAiControls();
    return;
  }

  const imageDataUrl = captureVideoFrame();
  if (!imageDataUrl) {
    setAiStatus("Wait for frame", "warn");
    return;
  }

  state.ai.openAi.judging = true;
  setAiStatus(`${frameJudgeLabel()} reviewing`, "live");
  renderAiControls();
  const contextKey = frameReviewContextKey();
  const operation = frameReviewOperations.begin(contextKey);

  try {
    const response = await fetch("/api/ai-judge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: operation.signal,
      body: JSON.stringify({
        imageDataUrl,
        context: openAiJudgeContext()
      })
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || `OpenAI request failed with ${response.status}.`);
    }

    if (!frameReviewOperations.isCurrent(operation, frameReviewContextKey())) return;
    applyOpenAiResult(data.call);
  } catch (error) {
    if (error.name === "AbortError" || !frameReviewOperations.isCurrent(operation, frameReviewContextKey())) return;
    setAiStatus(`${frameJudgeLabel()} error`, "warn");
    state.log.unshift(`${frameJudgeLabel()} error: ${error.message}`);
    renderLog();
  } finally {
    if (frameReviewOperations.current === operation) {
      frameReviewOperations.finish(operation);
      state.ai.openAi.judging = false;
      renderAiControls();
    }
  }
}

function resizeVisionCanvas() {
  if (!hasAi) return null;
  const rect = els.videoStage.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (els.visionCanvas.width !== width || els.visionCanvas.height !== height) {
    els.visionCanvas.width = width;
    els.visionCanvas.height = height;
  }

  const ctx = els.visionCanvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width: rect.width, height: rect.height };
}

function drawOverlay(candidate = null) {
  if (!hasAi) return;
  const { ctx, width, height } = resizeVisionCanvas();
  ctx.clearRect(0, 0, width, height);

  const drawZoneLabel = (text, x, y, {
    fill = "#ffffff",
    background = "rgba(16, 33, 29, 0.72)",
    paddingX = 6,
    paddingY = 3
  } = {}) => {
    ctx.save();
    ctx.font = "800 9px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const metrics = ctx.measureText ? ctx.measureText(text) : { width: text.length * 6 };
    const labelWidth = Math.max(30, metrics.width + paddingX * 2);
    const labelHeight = 15 + paddingY;
    ctx.fillStyle = background;
    ctx.fillRect(x - labelWidth / 2, y - labelHeight / 2, labelWidth, labelHeight);
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  };

  if (state.ai.calibration.length) {
    ctx.save();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(255, 223, 110, 0.95)";
    ctx.fillStyle = "rgba(255, 223, 110, 0.18)";
    ctx.beginPath();
    state.ai.calibration.forEach((point, index) => {
      const px = point.x * width;
      const py = point.y * height;
      if (index === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    if (state.ai.calibration.length === 4) ctx.closePath();
    ctx.fill();
    ctx.stroke();

    state.ai.calibration.forEach((point, index) => {
      const px = point.x * width;
      const py = point.y * height;
      ctx.beginPath();
      ctx.arc(px, py, 10, 0, Math.PI * 2);
      ctx.fillStyle = "#ffdf6e";
      ctx.fill();
      ctx.fillStyle = "#10211d";
      ctx.font = "700 10px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(calibrationLabels[index], px, py);
    });
    ctx.restore();
  }

  if (state.ai.distractionZones.length) {
    ctx.save();
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    state.ai.distractionZones.forEach((zone, index) => {
      const px = zone.x * width;
      const py = zone.y * height;
      const radius = zone.radius * Math.min(width, height);
      ctx.beginPath();
      ctx.arc(px, py, Math.max(10, radius), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(184, 59, 52, 0.1)";
      ctx.strokeStyle = "rgba(239, 91, 67, 0.9)";
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#ff8a76";
      ctx.font = "800 9px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`MASK ${index + 1}`, px, py);
      ctx.setLineDash([6, 5]);
    });
    ctx.restore();
  }

  const learnedHotspots = validationFalseTargetHotspots().slice(0, 12);
  const activeCooldowns = pruneOperatorFalseTargetCooldowns(performance.now());
  if (learnedHotspots.length || activeCooldowns.length) {
    ctx.save();
    ctx.lineWidth = 2;
    learnedHotspots.forEach((hotspot, index) => {
      const px = hotspot.displayX * width;
      const py = hotspot.displayY * height;
      const radius = Math.max(11, hotspot.radius * Math.min(width, height));
      const isGear = hotspot.kind === "gear/racket";
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fillStyle = isGear
        ? "rgba(151, 105, 255, 0.08)"
        : "rgba(255, 166, 66, 0.09)";
      ctx.strokeStyle = isGear
        ? "rgba(151, 105, 255, 0.62)"
        : "rgba(255, 166, 66, 0.68)";
      ctx.setLineDash([4, 5]);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      drawZoneLabel(
        hotspot.saved ? `SAVED ${index + 1}` : `FALSE ${index + 1}`,
        px,
        py,
        {
          fill: isGear ? "#d8c7ff" : "#ffd29b",
          background: isGear ? "rgba(46, 31, 82, 0.76)" : "rgba(82, 45, 13, 0.76)"
        }
      );
    });

    activeCooldowns.forEach(cooldown => {
      const px = cooldown.displayX * width;
      const py = cooldown.displayY * height;
      const radius = Math.max(12, cooldown.radius * Math.min(width, height));
      const progress = clamp((Number(cooldown.expiresAt) - performance.now()) / 4500);
      ctx.beginPath();
      ctx.arc(px, py, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(255, 110, 88, 0.88)";
      ctx.setLineDash([]);
      ctx.stroke();
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px, py, radius + 4, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 110, 88, 0.35)";
      ctx.stroke();
      drawZoneLabel("REJECTED", px, py, {
        fill: "#ffd1c8",
        background: "rgba(83, 27, 22, 0.8)"
      });
    });
    ctx.restore();
  }

  const activePlayerZones = (state.ai.players?.zones || []).filter(zone => zone.confidence >= 0.28);
  if (activePlayerZones.length) {
    ctx.save();
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 5]);
    activePlayerZones.forEach(zone => {
      const px = zone.displayX * width;
      const py = zone.displayY * height;
      const rx = Math.max(20, zone.radiusX * width);
      const ry = Math.max(18, zone.radiusY * height);
      ctx.beginPath();
      if (ctx.ellipse) {
        ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
      } else {
        ctx.arc(px, py, Math.max(rx, ry), 0, Math.PI * 2);
      }
      ctx.fillStyle = zone.team === 0
        ? "rgba(14, 124, 134, 0.08)"
        : "rgba(117, 87, 170, 0.08)";
      ctx.strokeStyle = zone.team === 0
        ? "rgba(83, 220, 255, 0.58)"
        : "rgba(255, 223, 110, 0.58)";
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = zone.team === 0 ? "#53dcff" : "#ffdf6e";
      ctx.font = "800 9px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${teamName(zone.team).slice(0, 10)} ZONE`, px, py);
      ctx.setLineDash([8, 5]);
    });
    ctx.restore();
  }

  if (state.ai.tracking && state.ai.lastCandidate && state.ai.searchRegion.mode !== "full") {
    const search = state.ai.searchRegion;
    const startX = search.startX * width;
    const startY = search.startY * height;
    const endX = search.endX * width;
    const endY = search.endY * height;
    const radius = Math.max(9, search.radius * Math.min(width, height));
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineWidth = radius * 2;
    ctx.strokeStyle = search.mode === "focused"
      ? "rgba(83, 220, 255, 0.1)"
      : "rgba(255, 223, 110, 0.1)";
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = search.mode === "focused"
      ? "rgba(83, 220, 255, 0.58)"
      : "rgba(255, 223, 110, 0.62)";
    ctx.beginPath();
    ctx.arc(endX, endY, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = search.mode === "focused" ? "#53dcff" : "#ffdf6e";
    ctx.font = "800 9px system-ui";
    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    ctx.fillText(search.mode === "focused" ? "FOCUSED SEARCH" : "WIDENING SEARCH", endX + 7, endY - radius - 3);
    ctx.restore();
  }

  if (state.ai.trail.length > 1) {
    ctx.save();
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(83, 220, 255, 0.85)";
    ctx.beginPath();
    state.ai.trail.forEach((point, index) => {
      const px = point.displayX * width;
      const py = point.displayY * height;
      if (index === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.restore();
  }

  if (state.ai.tracking && state.ai.lastCandidate && state.ai.trail.length > 1) {
    const prediction = predictBirdiePosition(performance.now());
    if (prediction) {
      const fromX = state.ai.lastCandidate.displayX * width;
      const fromY = state.ai.lastCandidate.displayY * height;
      const toX = prediction.displayX * width;
      const toY = prediction.displayY * height;
      ctx.save();
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = "rgba(255, 223, 110, 0.82)";
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(toX, toY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(toX, toY, 5, 0, Math.PI * 2);
      ctx.stroke();
      if (state.ai.missedFrames > 0) {
        const uncertaintyRadius = Math.max(10, prediction.uncertainty * Math.min(width, height));
        ctx.globalAlpha = 0.68;
        ctx.beginPath();
        ctx.arc(toX, toY, uncertaintyRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#ffdf6e";
        ctx.font = "800 10px system-ui";
        ctx.textAlign = "left";
        ctx.textBaseline = "bottom";
        ctx.fillText("PREDICTED", toX + 8, toY - 7);
      }
      ctx.restore();
    }
  }

  if (state.ai.identity.ambiguous && state.ai.identity.runnerUp) {
    const runner = state.ai.identity.runnerUp;
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(255, 138, 118, 0.92)";
    ctx.beginPath();
    ctx.arc(runner.displayX * width, runner.displayY * height, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#ff9a87";
    ctx.font = "800 9px system-ui";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("DECOY?", runner.displayX * width + 15, runner.displayY * height);
    ctx.restore();
  }

  if (candidate) {
    ctx.save();
    const px = candidate.displayX * width;
    const py = candidate.displayY * height;
    ctx.lineWidth = 3;
    ctx.strokeStyle = state.ai.birdieProfile ? "#ffdf6e" : "#53dcff";
    ctx.fillStyle = state.ai.birdieProfile
      ? "rgba(255, 223, 110, 0.2)"
      : "rgba(83, 220, 255, 0.2)";
    ctx.beginPath();
    ctx.arc(px, py, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = state.ai.birdieProfile ? "#ffdf6e" : "#53dcff";
    ctx.font = "800 11px system-ui";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("BIRDIE", px + 18, py);
    ctx.restore();
  }

  if (state.ai.selectingBirdie) {
    ctx.save();
    ctx.fillStyle = "rgba(16, 33, 29, 0.78)";
    ctx.fillRect(14, 14, 216, 34);
    ctx.fillStyle = "#ffdf6e";
    ctx.font = "800 13px system-ui";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("Click the center of the birdie", 26, 31);
    ctx.restore();
  }

  if (state.ai.validation?.correctingMissedBirdie) {
    ctx.save();
    ctx.fillStyle = "rgba(36, 32, 12, 0.82)";
    ctx.fillRect(14, 14, 258, 34);
    ctx.fillStyle = "#ffdf6e";
    ctx.font = "800 13px system-ui";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("Click the missed birdie to teach it", 26, 31);
    ctx.restore();
  }

  if (state.ai.selectingDistraction) {
    ctx.save();
    ctx.fillStyle = "rgba(54, 18, 15, 0.82)";
    ctx.fillRect(14, 14, 250, 34);
    ctx.fillStyle = "#ff9a87";
    ctx.font = "800 13px system-ui";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("Click the light or reflection to mask", 26, 31);
    ctx.restore();
  }

  if (state.ai.lastCall?.displayX !== undefined) {
    ctx.save();
    const call = state.ai.lastCall;
    const px = call.displayX * width;
    const py = call.displayY * height;
    ctx.lineWidth = 4;
    ctx.strokeStyle = call.isIn ? "#8ff0a4" : "#ff9a7d";
    ctx.beginPath();
    ctx.arc(px, py, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawScoreboardOverlay(ctx, width, height, false);
}

function mapToCourt(displayX, displayY) {
  if (state.ai.calibration.length !== 4) {
    return { x: displayX, y: displayY };
  }

  const [tl, tr, br, bl] = state.ai.calibration;
  let u = clamp(displayX);
  let v = clamp(displayY);

  for (let i = 0; i < 10; i += 1) {
    const topX = tl.x + (tr.x - tl.x) * u;
    const topY = tl.y + (tr.y - tl.y) * u;
    const bottomX = bl.x + (br.x - bl.x) * u;
    const bottomY = bl.y + (br.y - bl.y) * u;
    const x = topX + (bottomX - topX) * v;
    const y = topY + (bottomY - topY) * v;
    const fx = x - displayX;
    const fy = y - displayY;

    const duX = (tr.x - tl.x) * (1 - v) + (br.x - bl.x) * v;
    const duY = (tr.y - tl.y) * (1 - v) + (br.y - bl.y) * v;
    const dvX = bottomX - topX;
    const dvY = bottomY - topY;
    const determinant = duX * dvY - duY * dvX;
    if (Math.abs(determinant) < 0.000001) break;

    const deltaU = (fx * dvY - fy * dvX) / determinant;
    const deltaV = (duX * fy - duY * fx) / determinant;
    u -= deltaU;
    v -= deltaV;
  }

  return { x: u, y: v };
}

function teamForCourtSide(courtY) {
  const nearSide = courtY >= center;
  if (nearSide) return state.ai.teamANearSide ? 0 : 1;
  return state.ai.teamANearSide ? 1 : 0;
}

function shotOriginZone(point) {
  if (!point) return "unknown";
  const depth = Math.abs(point.courtY - center);
  const depthLabel = depth < 0.15 ? "front" : depth < 0.32 ? "mid" : "rear";
  const widthLabel = point.courtX < 0.34 ? "left" : point.courtX > 0.66 ? "right" : "center";
  return `${depthLabel}-${widthLabel}`;
}

function classifyShotFlight(points, crossing, shotIndex = 0) {
  const samples = points
    .filter(point => Number.isFinite(point.courtX) && Number.isFinite(point.courtY))
    .slice(-36);
  const origin = samples[0] || crossing;
  const duration = samples.length > 1
    ? Math.max(0, (samples[samples.length - 1].time - samples[0].time) / 1000)
    : 0;
  let distance = 0;
  let peakSpeed = Number(crossing?.speed) || 0;
  samples.forEach((point, index) => {
    peakSpeed = Math.max(peakSpeed, Number(point.speed) || 0);
    if (!index) return;
    distance += Math.hypot(
      point.courtX - samples[index - 1].courtX,
      point.courtY - samples[index - 1].courtY
    );
  });

  const crossingSpeed = Number(crossing?.speed) || peakSpeed;
  const originDepth = Math.abs(origin.courtY - center);
  const lateralTravel = Math.abs((crossing?.courtX ?? origin.courtX) - origin.courtX);
  const deceleration = peakSpeed / Math.max(0.08, crossingSpeed);
  let type = "Clear/Lift";
  let ruleStrength = 0.55;

  if (
    shotIndex === 0 &&
    originDepth >= 0.12 &&
    originDepth <= 0.4 &&
    peakSpeed < 0.95
  ) {
    type = "Serve";
    ruleStrength = 0.66;
  } else if (peakSpeed >= 1.2 && crossingSpeed >= 0.7) {
    type = "Smash";
    ruleStrength = clamp(0.68 + (peakSpeed - 1.2) * 0.16, 0.68, 0.92);
  } else if (originDepth <= 0.17 && crossingSpeed <= 0.56) {
    type = "Net";
    ruleStrength = 0.72;
  } else if (originDepth >= 0.24 && crossingSpeed <= 0.5 && deceleration >= 1.25) {
    type = "Drop";
    ruleStrength = 0.7;
  } else if (crossingSpeed >= 0.7 && lateralTravel <= 0.38) {
    type = "Drive";
    ruleStrength = 0.69;
  } else {
    ruleStrength = clamp(0.58 + Math.max(0, deceleration - 1) * 0.08, 0.58, 0.8);
  }

  const sampleConfidence = clamp((samples.length - 2) / 8);
  const confidence = clamp(
    ruleStrength * 0.58 +
    sampleConfidence * 0.2 +
    state.ai.trackQuality * 0.16 +
    (state.ai.calibration.length === 4 ? 0.06 : 0),
    0.35,
    0.96
  );

  return {
    type,
    confidence,
    originZone: shotOriginZone(origin),
    originX: Number(origin.courtX.toFixed(4)),
    originY: Number(origin.courtY.toFixed(4)),
    crossingX: Number((crossing?.courtX ?? origin.courtX).toFixed(4)),
    crossingY: Number((crossing?.courtY ?? origin.courtY).toFixed(4)),
    speed: Number(crossingSpeed.toFixed(3)),
    peakSpeed: Number(peakSpeed.toFixed(3)),
    distance: Number(distance.toFixed(3)),
    duration: Number(duration.toFixed(3)),
    sampleCount: samples.length
  };
}

function updateShotFlight(previous, current, now) {
  if (!previous || !current) return;
  const flight = state.ai.rally.flightPoints;
  if (!flight.length) flight.push(previous);
  const latest = flight[flight.length - 1];
  if (latest?.time !== previous.time) flight.push(previous);

  const prior = flight.length > 1 ? flight[flight.length - 2] : null;
  const previousDelta = prior ? previous.courtY - prior.courtY : 0;
  const currentDelta = current.courtY - previous.courtY;
  const reversal = Boolean(
    prior &&
    Math.sign(previousDelta) !== 0 &&
    Math.sign(currentDelta) !== 0 &&
    Math.sign(previousDelta) !== Math.sign(currentDelta) &&
    Math.abs(previousDelta) >= 0.006 &&
    Math.abs(currentDelta) >= 0.006 &&
    Math.abs(previous.courtY - center) >= 0.08 &&
    current.speed >= 0.16 &&
    now - state.ai.rally.lastContactAt >= 140
  );

  if (reversal) {
    state.ai.lastHitter = teamForShotOrigin(previous);
    state.ai.rally.lastContactAt = now;
    state.ai.rally.flightPoints = [previous, current];
  } else {
    flight.push(current);
    if (flight.length > 40) flight.shift();
  }
}

function updateLastHitterFromCrossing(previous, current) {
  if (!previous) return;
  const previousSide = previous.courtY >= center ? "near" : "far";
  const currentSide = current.courtY >= center ? "near" : "far";
  if (previousSide === currentSide || current.speed < 0.2) return;
  const crossingTime = currentMatchTime();
  if (
    state.ai.rally.lastCrossingAt > 0 &&
    crossingTime - state.ai.rally.lastCrossingAt < 0.16
  ) return;

  state.ai.lastHitter = teamForShotOrigin(previous);
  const shot = classifyShotFlight(
    state.ai.rally.flightPoints.length ? state.ai.rally.flightPoints : [previous, current],
    current,
    state.ai.rally.shots
  );
  if (!state.ai.rally.startedAt) state.ai.rally.startedAt = crossingTime;
  state.ai.rally.lastCrossingAt = crossingTime;
  state.ai.rally.shots += 1;
  state.ai.rally.peakSpeed = Math.max(state.ai.rally.peakSpeed, shot.peakSpeed);
  state.ai.rally.shotMix[shot.type] = (state.ai.rally.shotMix[shot.type] || 0) + 1;
  state.ai.rally.shotLog.push({
    number: state.ai.rally.shots,
    hitter: state.ai.lastHitter,
    ...shot
  });
  recordMatchEvent(
    "shot",
    `${shot.type}: ${teamName(state.ai.lastHitter)}`,
    `Shot ${state.ai.rally.shots} from ${shot.originZone.replace("-", " ")} at ${shot.peakSpeed.toFixed(2)} court lengths per second.`,
    {
      hitter: state.ai.lastHitter,
      rallyShot: state.ai.rally.shots,
      shotType: shot.type,
      shotConfidence: Number(shot.confidence.toFixed(3)),
      originZone: shot.originZone,
      originX: shot.originX,
      originY: shot.originY,
      speed: shot.speed,
      peakSpeed: shot.peakSpeed,
      flightDistance: shot.distance,
      flightDuration: shot.duration,
      hitterSource: state.ai.players.lastAttribution.source,
      hitterConfidence: state.ai.players.lastAttribution.confidence
    }
  );
  state.ai.rally.flightPoints = [current];
  renderAiControls();
}

function weightedTrackVelocity(samples, key) {
  const latestTime = samples[samples.length - 1]?.time || 0;
  let weightSum = 0;
  let timeSum = 0;
  let valueSum = 0;

  samples.forEach((sample, index) => {
    const recency = (index + 1) / samples.length;
    const weight = (0.35 + recency * recency) * (0.45 + (sample.confidence || 0.5));
    const time = (sample.time - latestTime) / 1000;
    weightSum += weight;
    timeSum += time * weight;
    valueSum += sample[key] * weight;
  });

  if (!weightSum) return 0;
  const meanTime = timeSum / weightSum;
  const meanValue = valueSum / weightSum;
  let numerator = 0;
  let denominator = 0;

  samples.forEach((sample, index) => {
    const recency = (index + 1) / samples.length;
    const weight = (0.35 + recency * recency) * (0.45 + (sample.confidence || 0.5));
    const time = (sample.time - latestTime) / 1000;
    numerator += weight * (time - meanTime) * (sample[key] - meanValue);
    denominator += weight * (time - meanTime) ** 2;
  });

  return denominator > 0.000001 ? numerator / denominator : 0;
}

function updateMotionModel() {
  const samples = state.ai.trail
    .filter(point => !point.manualSeed)
    .slice(-8);
  const model = state.ai.motionModel;
  const last = samples[samples.length - 1];

  if (!last) {
    model.mode = "searching";
    model.confidence *= 0.8;
    return;
  }

  if (samples.length < 2) {
    model.lastUpdatedAt = last.time;
    model.mode = "acquiring";
    model.confidence = Math.max(model.confidence * 0.7, 0.12);
    return;
  }

  const measuredVx = weightedTrackVelocity(samples, "displayX");
  const measuredVy = weightedTrackVelocity(samples, "displayY");
  let measuredAx = 0;
  let measuredAy = 0;

  if (samples.length >= 3) {
    const p0 = samples[samples.length - 3];
    const p1 = samples[samples.length - 2];
    const p2 = samples[samples.length - 1];
    const dt1 = Math.max(0.016, (p1.time - p0.time) / 1000);
    const dt2 = Math.max(0.016, (p2.time - p1.time) / 1000);
    const accelerationDt = Math.max(0.016, (dt1 + dt2) / 2);
    measuredAx = clamp(
      ((p2.displayX - p1.displayX) / dt2 - (p1.displayX - p0.displayX) / dt1) / accelerationDt,
      -8,
      8
    );
    measuredAy = clamp(
      ((p2.displayY - p1.displayY) / dt2 - (p1.displayY - p0.displayY) / dt1) / accelerationDt,
      -8,
      8
    );
  }

  const velocityRate = model.confidence ? 0.42 : 1;
  const accelerationRate = model.confidence ? 0.18 : 0.35;
  model.vx += (measuredVx - model.vx) * velocityRate;
  model.vy += (measuredVy - model.vy) * velocityRate;
  model.ax += (measuredAx - model.ax) * accelerationRate;
  model.ay += (measuredAy - model.ay) * accelerationRate;
  model.confidence = clamp(
    state.ai.trackQuality * 0.48 +
    clamp((samples.length - 1) / 5) * 0.32 +
    (last.confidence || 0.5) * 0.2,
    0.12,
    0.98
  );
  model.uncertainty = clamp(
    0.025 + (1 - model.confidence) * 0.075 + state.ai.missedFrames * 0.012,
    0.025,
    0.34
  );
  model.lastUpdatedAt = last.time;
  model.mode = state.ai.missedFrames ? "predicting" : "locked";
}

function predictBirdiePosition(now) {
  const trail = state.ai.trail;
  const last = trail[trail.length - 1] || state.ai.lastCandidate;
  if (!last) return null;

  const model = state.ai.motionModel;
  const previous = trail.length > 1 ? trail[trail.length - 2] : null;
  const elapsed = clamp((now - last.time) / 1000, 0, 0.42);
  let vx = model.vx;
  let vy = model.vy;
  let ax = model.ax;
  let ay = model.ay;

  if (model.confidence < 0.2 && previous) {
    const sampleTime = Math.max(0.016, (last.time - previous.time) / 1000);
    vx = (last.displayX - previous.displayX) / sampleTime;
    vy = (last.displayY - previous.displayY) / sampleTime;
    ax = 0;
    ay = 0;
  }

  const accelerationHorizon = Math.min(elapsed, 0.18);
  const displayX = last.displayX + vx * elapsed + 0.5 * ax * accelerationHorizon ** 2;
  const displayY = last.displayY + vy * elapsed + 0.5 * ay * accelerationHorizon ** 2;
  const uncertainty = clamp(
    model.uncertainty +
    elapsed * (0.06 + Math.hypot(vx, vy) * 0.035) +
    state.ai.missedFrames * 0.009,
    0.035,
    0.38
  );

  return {
    displayX,
    displayY,
    vx,
    vy,
    uncertainty,
    confidence: model.confidence
  };
}

function createFullSearchRegion() {
  return {
    mode: "full",
    startX: 0.5,
    startY: 0.5,
    endX: 0.5,
    endY: 0.5,
    radius: 1,
    coverage: 1
  };
}

function trackingSearchRegion(predicted) {
  const last = state.ai.lastCandidate;
  const trackEstablished = Boolean(
    last &&
    predicted &&
    state.ai.candidateStreak >= 2 &&
    state.ai.motionModel.confidence >= 0.28 &&
    state.ai.missedFrames < 18
  );
  if (!trackEstablished) return createFullSearchRegion();

  const misses = state.ai.missedFrames;
  const speed = Math.hypot(predicted.vx || 0, predicted.vy || 0);
  const widening = 1 + Math.min(14, misses) * 0.11;
  const radius = clamp(
    (0.05 + predicted.uncertainty * 0.82 + Math.min(0.07, speed * 0.018)) * widening,
    0.075,
    0.44
  );
  const segmentLength = Math.hypot(
    predicted.displayX - last.displayX,
    predicted.displayY - last.displayY
  );
  const coverage = clamp(
    Math.PI * radius ** 2 + segmentLength * radius * 2,
    0.01,
    1
  );

  return {
    mode: misses ? "widening" : "focused",
    startX: clamp(last.displayX),
    startY: clamp(last.displayY),
    endX: clamp(predicted.displayX),
    endY: clamp(predicted.displayY),
    radius,
    coverage
  };
}

function pointInSearchRegion(displayX, displayY, region = state.ai.searchRegion) {
  if (!region || region.mode === "full") return true;
  const segmentX = region.endX - region.startX;
  const segmentY = region.endY - region.startY;
  const segmentLengthSquared = segmentX ** 2 + segmentY ** 2;
  const projection = segmentLengthSquared > 0.000001
    ? clamp(
      ((displayX - region.startX) * segmentX + (displayY - region.startY) * segmentY) /
      segmentLengthSquared
    )
    : 0;
  const closestX = region.startX + segmentX * projection;
  const closestY = region.startY + segmentY * projection;
  return Math.hypot(displayX - closestX, displayY - closestY) <= region.radius;
}

function searchRegionPathDistance(displayX, displayY, region = state.ai.searchRegion) {
  if (!region || region.mode === "full") {
    return { distance: 0, projection: 0.5, radius: 1 };
  }
  const segmentX = region.endX - region.startX;
  const segmentY = region.endY - region.startY;
  const segmentLengthSquared = segmentX ** 2 + segmentY ** 2;
  const projection = segmentLengthSquared > 0.000001
    ? clamp(
      ((displayX - region.startX) * segmentX + (displayY - region.startY) * segmentY) /
      segmentLengthSquared
    )
    : 0;
  const closestX = region.startX + segmentX * projection;
  const closestY = region.startY + segmentY * projection;
  return {
    distance: Math.hypot(displayX - closestX, displayY - closestY),
    projection,
    radius: region.radius || 1
  };
}

function updateBirdieProfileFromCandidate(candidate, {
  force = false,
  source = "tracking",
  colorRate = 0.035,
  conditionRateScale = 1,
  shapeRate = 0.025,
  areaRate = 0.025
} = {}) {
  const profile = state.ai.birdieProfile;
  if (!profile || !candidate) return false;

  const hasColor = [
    candidate.avgR,
    candidate.avgG,
    candidate.avgB,
    candidate.avgBright,
    candidate.avgSaturation,
    candidate.avgWhite
  ].map(Number).every(Number.isFinite);

  if (
    !force &&
    (
      candidate.manualSeed ||
      candidate.confidence < 0.54 ||
      candidate.appearance < 0.42 ||
      candidate.avgDiff < 5 ||
      !hasColor
    )
  ) return false;

  let changed = false;
  const safeColorRate = clamp(Number(colorRate) || 0.035, 0.005, 0.18);
  if (hasColor) {
    profile.r += (Number(candidate.avgR) - profile.r) * safeColorRate;
    profile.g += (Number(candidate.avgG) - profile.g) * safeColorRate;
    profile.b += (Number(candidate.avgB) - profile.b) * safeColorRate;
    profile.brightness += (Number(candidate.avgBright) - profile.brightness) * safeColorRate;
    profile.saturation += (Number(candidate.avgSaturation) - profile.saturation) * safeColorRate;
    profile.whiteScore += (Number(candidate.avgWhite) - profile.whiteScore) * safeColorRate;
    changed = true;
  }
  if (Number.isFinite(candidate.damagedFeatherScore)) {
    const missingFeatherScore = Number.isFinite(Number(candidate.missingFeatherScore))
      ? clamp(Number(candidate.missingFeatherScore))
      : 0;
    const ruffledFeatherScore = Number.isFinite(Number(candidate.ruffledFeatherScore))
      ? clamp(Number(candidate.ruffledFeatherScore))
      : 0;
    const conditionRate = clamp(
      (candidate.damagedFeatherScore >= 0.22 ? 0.12 : 0.045) * (Number(conditionRateScale) || 1),
      0.025,
      0.24
    );
    profile.damagedFeatherAverage = profile.damagedFeatherAverage === undefined
      ? candidate.damagedFeatherScore
      : profile.damagedFeatherAverage + (candidate.damagedFeatherScore - profile.damagedFeatherAverage) * conditionRate;
    profile.maxDamagedFeatherScore = Math.max(
      Number(profile.maxDamagedFeatherScore) || 0,
      candidate.damagedFeatherScore
    );
    profile.missingFeatherAverage = profile.missingFeatherAverage === undefined
      ? missingFeatherScore
      : profile.missingFeatherAverage + (missingFeatherScore - profile.missingFeatherAverage) * conditionRate;
    profile.maxMissingFeatherScore = Math.max(
      Number(profile.maxMissingFeatherScore) || 0,
      missingFeatherScore
    );
    profile.ruffledFeatherAverage = profile.ruffledFeatherAverage === undefined
      ? ruffledFeatherScore
      : profile.ruffledFeatherAverage + (ruffledFeatherScore - profile.ruffledFeatherAverage) * conditionRate;
    profile.maxRuffledFeatherScore = Math.max(
      Number(profile.maxRuffledFeatherScore) || 0,
      ruffledFeatherScore
    );
    profile.conditionSamples = (profile.conditionSamples || 0) + 1;
    if (Math.max(candidate.damagedFeatherScore, ruffledFeatherScore) >= 0.34) {
      profile.ruffledFrames = (profile.ruffledFrames || 0) + 1;
    }
    profile.shapeTolerance = clamp(
      0.1 +
      (profile.damagedFeatherAverage || 0) * 0.34 +
      (profile.ruffledFrames || 0) / Math.max(8, profile.conditionSamples || 1) * 0.08,
      0.1,
      0.34
    );
    changed = true;
  }
  if (
    candidate.shapeConfidence >= 0.24 &&
    Number.isFinite(Number(candidate.shapeAsymmetry)) &&
    Number.isFinite(Number(candidate.shapeTaper)) &&
    Number.isFinite(Number(candidate.density))
  ) {
    const safeShapeRate = clamp(Number(shapeRate) || 0.025, 0.005, 0.14);
    profile.shapeAsymmetry = profile.shapeAsymmetry === undefined
      ? candidate.shapeAsymmetry
      : profile.shapeAsymmetry + (candidate.shapeAsymmetry - profile.shapeAsymmetry) * safeShapeRate;
    profile.shapeTaper = profile.shapeTaper === undefined
      ? candidate.shapeTaper
      : profile.shapeTaper + (candidate.shapeTaper - profile.shapeTaper) * safeShapeRate;
    profile.shapeDensity = profile.shapeDensity === undefined
      ? candidate.density
      : profile.shapeDensity + (candidate.density - profile.shapeDensity) * safeShapeRate;
    changed = true;
  }

  if (!candidate.closeCandidate && Number.isFinite(Number(candidate.count)) && candidate.count < 150) {
    const safeAreaRate = clamp(Number(areaRate) || 0.025, 0.005, 0.14);
    profile.area += (candidate.count - profile.area) * safeAreaRate;
    changed = true;
  }

  if (changed && source === "validation") {
    profile.validationConfirmedSamples = (Number(profile.validationConfirmedSamples) || 0) + 1;
    profile.lastValidationAt = new Date().toISOString();
  }
  return changed;
}

function refineBirdieProfileFromValidationCandidate(candidate, sampleId = "") {
  if (!candidate) {
    return {
      updated: false,
      seeded: false,
      reason: "No candidate was available to learn from."
    };
  }

  let seeded = false;
  if (!state.ai.birdieProfile) {
    const seededProfile = createBirdieProfileFromCandidate(candidate, { source: "validation" });
    if (!seededProfile) {
      return {
        updated: false,
        seeded: false,
        reason: "The confirmed birdie candidate did not include enough color/shape detail to seed a profile."
      };
    }
    state.ai.birdieProfile = seededProfile;
    seeded = true;
  }

  const before = birdieProfileLearningSummary();
  const updated = updateBirdieProfileFromCandidate(candidate, {
    force: true,
    source: "validation",
    colorRate: seeded ? 0.05 : 0.085,
    conditionRateScale: 1.45,
    shapeRate: 0.06,
    areaRate: 0.055
  });
  if (updated) {
    state.ai.trackQuality = Math.max(state.ai.trackQuality, seeded ? 0.78 : 0.72);
    const displayX = Number(candidate.displayX);
    const displayY = Number(candidate.displayY);
    if (Number.isFinite(displayX) && Number.isFinite(displayY)) {
      state.ai.birdieProfile.seedDisplayX = clamp(displayX);
      state.ai.birdieProfile.seedDisplayY = clamp(displayY);
      const court = mapToCourt(displayX, displayY);
      state.ai.birdieProfile.seedCourtX = Number.isFinite(Number(candidate.courtX)) ? Number(candidate.courtX) : court.x;
      state.ai.birdieProfile.seedCourtY = Number.isFinite(Number(candidate.courtY)) ? Number(candidate.courtY) : court.y;
    }
  }
  const after = birdieProfileLearningSummary();
  return {
    updated,
    seeded,
    sampleId,
    before,
    after,
    condition: shuttleConditionSummary(state.ai.birdieProfile, candidate)
  };
}

function shuttleConditionSummary(profile = state.ai.birdieProfile, candidate = state.ai.lastCandidate) {
  const liveScore = Number(candidate?.damagedFeatherScore) || 0;
  const learnedScore = Number(profile?.damagedFeatherAverage) || 0;
  const maxScore = Number(profile?.maxDamagedFeatherScore) || 0;
  const missingScore = clamp(Math.max(
    Number(candidate?.missingFeatherScore) || 0,
    (Number(profile?.missingFeatherAverage) || 0) * 0.88,
    (Number(profile?.maxMissingFeatherScore) || 0) * 0.42
  ));
  const ruffledScore = clamp(Math.max(
    Number(candidate?.ruffledFeatherScore) || 0,
    (Number(profile?.ruffledFeatherAverage) || 0) * 0.88,
    (Number(profile?.maxRuffledFeatherScore) || 0) * 0.42
  ));
  const score = clamp(Math.max(liveScore, learnedScore * 0.88, maxScore * 0.42, missingScore * 0.9, ruffledScore * 0.9));
  const samples = Number(profile?.conditionSamples) || 0;
  const ruffledFrames = Number(profile?.ruffledFrames) || 0;
  const dominantDetail = missingScore >= Math.max(0.24, ruffledScore * 1.08)
    ? `missing-feather asymmetry ${Math.round(missingScore * 100)}%`
    : ruffledScore >= 0.24
      ? `ruffled-fringe signature ${Math.round(ruffledScore * 100)}%`
      : `ruffled-feather signature ${Math.round(score * 100)}%`;
  if (score >= 0.42 || (samples >= 3 && learnedScore >= 0.32)) {
    return {
      score: Number(score.toFixed(3)),
      label: "Worn/ruffled",
      className: "warn",
      detail: `${dominantDetail}; tracker is using damaged-shuttle tolerance.`,
      samples,
      ruffledFrames,
      missingFeatherScore: Number(missingScore.toFixed(3)),
      ruffledFeatherScore: Number(ruffledScore.toFixed(3))
    };
  }
  if (score >= 0.2 || (samples >= 3 && learnedScore >= 0.16)) {
    return {
      score: Number(score.toFixed(3)),
      label: "Slight wear",
      className: "",
      detail: `${Math.round(score * 100)}% feather irregularity; still shuttle-like.`,
      samples,
      ruffledFrames,
      missingFeatherScore: Number(missingScore.toFixed(3)),
      ruffledFeatherScore: Number(ruffledScore.toFixed(3))
    };
  }
  return {
    score: Number(score.toFixed(3)),
    label: profile ? "Normal" : "Unknown",
    className: profile ? "good" : "",
    detail: profile
      ? "No strong missing-feather or ruffled-skirt signature learned yet."
      : "Lock or acquire a shuttle to estimate condition.",
    samples,
    ruffledFrames,
    missingFeatherScore: Number(missingScore.toFixed(3)),
    ruffledFeatherScore: Number(ruffledScore.toFixed(3))
  };
}

function updateFrameStats(
  now,
  meanBrightness,
  motionRatio,
  strongMotionRatio,
  stable,
  temporalReady = state.ai.frameStats.temporalReady,
  ghostRatio = state.ai.frameStats.ghostRatio
) {
  const stats = state.ai.frameStats;
  const dt = stats.lastFrameAt ? now - stats.lastFrameAt : 0;
  if (dt > 4 && dt < 1000) {
    const instantFps = clamp(1000 / dt, 1, 120);
    stats.fps = stats.fps ? stats.fps * 0.82 + instantFps * 0.18 : instantFps;
  }
  stats.lastFrameAt = now;
  stats.meanBrightness = meanBrightness;
  stats.motionRatio = motionRatio;
  stats.strongMotionRatio = strongMotionRatio;
  stats.stable = stable;
  stats.temporalReady = temporalReady;
  stats.ghostRatio = ghostRatio;
  stats.exposure = exposureLabel(meanBrightness);
  updateCameraHealth();
}

function temporalMotionDifference(current, previous, older = null) {
  const rawDifference = Math.abs(current - previous);
  if (older === null || older === undefined) return rawDifference;
  const currentForeground = Math.min(current - previous, current - older);
  return Math.max(0, currentForeground);
}

function shuttleSilhouetteMetrics(
  componentPixels,
  count,
  width,
  meanPixelX,
  meanPixelY,
  majorVariance,
  minorVariance,
  principalAngle,
  density,
  motionAlignment
) {
  const shapeConfidence = clamp((count - 3) / 24);
  if (count < 4 || majorVariance < 0.08) {
    return {
      asymmetry: 0,
      taper: 0,
      score: 0.42,
      confidence: shapeConfidence
    };
  }

  const axisX = Math.cos(principalAngle);
  const axisY = Math.sin(principalAngle);
  const sideX = -axisY;
  const sideY = axisX;
  const standardDeviation = Math.sqrt(Math.max(0.0001, majorVariance));
  let thirdMoment = 0;
  let positiveCount = 0;
  let negativeCount = 0;
  let positiveWidth = 0;
  let negativeWidth = 0;

  for (let offset = 0; offset < count; offset += 1) {
    const index = componentPixels[offset];
    const x = index % width;
    const y = Math.floor(index / width);
    const centeredX = x - meanPixelX;
    const centeredY = y - meanPixelY;
    const along = centeredX * axisX + centeredY * axisY;
    const across = Math.abs(centeredX * sideX + centeredY * sideY);
    thirdMoment += along ** 3;
    if (along >= 0) {
      positiveCount += 1;
      positiveWidth += across;
    } else {
      negativeCount += 1;
      negativeWidth += across;
    }
  }

  const skewness = Math.abs(
    (thirdMoment / count) / Math.max(0.001, standardDeviation ** 3)
  );
  const endImbalance = Math.abs(positiveCount - negativeCount) / count;
  const averagePositiveWidth = positiveCount ? positiveWidth / positiveCount : 0;
  const averageNegativeWidth = negativeCount ? negativeWidth / negativeCount : 0;
  const taper = Math.abs(averagePositiveWidth - averageNegativeWidth) /
    Math.max(0.35, averagePositiveWidth + averageNegativeWidth);
  const asymmetry = clamp(
    clamp(skewness / 1.65) * 0.5 +
    endImbalance * 0.18 +
    taper * 0.44
  );
  const elongation = Math.sqrt(
    Math.max(0.0001, majorVariance) / Math.max(0.0001, minorVariance)
  );
  const elongatedFlight = clamp((elongation - 1.05) / 2.6) * motionAlignment;
  const openSkirt = clamp((0.86 - density) / 0.58);
  const measuredScore = clamp(
    asymmetry * 0.5 +
    elongatedFlight * 0.3 +
    openSkirt * 0.2
  );

  return {
    asymmetry,
    taper,
    score: 0.42 + (measuredScore - 0.42) * shapeConfidence,
    confidence: shapeConfidence
  };
}

function damagedFeatherToleranceScore({
  silhouette,
  density,
  brightnessTexture,
  whiteTexture,
  avgWhite,
  avgSaturation,
  avgDiff,
  elongation,
  motionAlignment,
  nearTrackedTarget = false,
  profile = null
}) {
  return featherIntegritySignals({
    silhouette,
    density,
    brightnessTexture,
    whiteTexture,
    avgWhite,
    avgSaturation,
    avgDiff,
    elongation,
    motionAlignment,
    nearTrackedTarget,
    profile
  }).score;
}

function featherIntegritySignals({
  silhouette,
  density,
  brightnessTexture,
  whiteTexture,
  avgWhite,
  avgSaturation,
  avgDiff,
  elongation,
  motionAlignment,
  nearTrackedTarget = false,
  profile = null
}) {
  const textureScore = clamp(brightnessTexture * 0.58 + whiteTexture * 0.42);
  const asymmetryScore = clamp((silhouette.asymmetry - 0.14) / 0.5);
  const taperScore = clamp((silhouette.taper - 0.12) / 0.46);
  const openSkirtScore = clamp((0.72 - density) / 0.46);
  const motionFringeScore = clamp((elongation - 1.05) / 2.8) * motionAlignment;
  const irregularSkirtScore = clamp(
    asymmetryScore * 0.38 +
    taperScore * 0.34 +
    openSkirtScore * 0.18 +
    motionFringeScore * 0.1
  );
  const shuttleColorScore = clamp((avgWhite - 0.22) / 0.42) *
    clamp((0.52 - avgSaturation) / 0.42);
  const motionProof = nearTrackedTarget
    ? 0.62
    : clamp((avgDiff - 7) / 56);
  const profileTolerance = profile
    ? clamp(0.1 + (Number(profile.damagedFeatherAverage) || 0) * 0.28 + (Number(profile.shapeTolerance) || 0) * 0.18)
    : 0;
  const missingFeatherScore = clamp(
    asymmetryScore * 0.44 +
    taperScore * 0.26 +
    openSkirtScore * 0.14 +
    textureScore * 0.1 +
    motionProof * 0.06
  ) * shuttleColorScore;
  const ruffledFeatherScore = clamp(
    textureScore * 0.34 +
    openSkirtScore * 0.24 +
    taperScore * 0.2 +
    motionFringeScore * 0.12 +
    motionProof * 0.1
  ) * shuttleColorScore;
  const score = clamp(
    textureScore * 0.38 +
    irregularSkirtScore * 0.34 +
    motionProof * 0.18 +
    shuttleColorScore * 0.1 +
    profileTolerance +
    Math.max(missingFeatherScore, ruffledFeatherScore) * 0.12
  ) * shuttleColorScore;

  return {
    score: clamp(score),
    missingFeatherScore: clamp(missingFeatherScore),
    ruffledFeatherScore: clamp(ruffledFeatherScore),
    textureScore: clamp(textureScore),
    irregularSkirtScore,
    shuttleColorScore,
    motionProof
  };
}

function candidateIdentityMetrics(
  displayX,
  displayY,
  now,
  predicted,
  appearance = 0.5,
  shuttleShape = 0.42
) {
  const last = state.ai.lastCandidate;
  if (!last) {
    return {
      directionScore: 0.5,
      speedScore: 0.5,
      identityScore: clamp(0.38 + appearance * 0.24 + shuttleShape * 0.16),
      displaySpeed: 0
    };
  }

  const dt = Math.max(0.016, (now - last.time) / 1000);
  const actualX = displayX - last.displayX;
  const actualY = displayY - last.displayY;
  const actualDistance = Math.hypot(actualX, actualY);
  const displaySpeed = actualDistance / dt;
  const expectedX = state.ai.motionModel.vx * dt;
  const expectedY = state.ai.motionModel.vy * dt;
  const expectedDistance = Math.hypot(expectedX, expectedY);
  let directionScore = 0.55;

  if (actualDistance > 0.002 && expectedDistance > 0.002 && state.ai.motionModel.confidence >= 0.25) {
    const cosine = clamp(
      (actualX * expectedX + actualY * expectedY) /
      Math.max(0.000001, actualDistance * expectedDistance),
      -1,
      1
    );
    directionScore = (cosine + 1) / 2;
    const nearContactZone = Math.abs(last.courtY - center) >= 0.16;
    if (nearContactZone && cosine < -0.15) {
      directionScore = Math.max(directionScore, 0.48);
    }
  }

  const expectedSpeed = Math.hypot(state.ai.motionModel.vx, state.ai.motionModel.vy);
  const speedScore = expectedSpeed > 0.04 && displaySpeed > 0.01
    ? Math.exp(-Math.abs(Math.log(displaySpeed / expectedSpeed)) * 0.72)
    : 0.55;
  const predictionScore = predicted
    ? clamp(1 - Math.hypot(displayX - predicted.displayX, displayY - predicted.displayY) /
      Math.max(0.05, predicted.uncertainty * 1.35))
    : 0.45;
  const identityScore = clamp(
    predictionScore * 0.4 +
    directionScore * 0.21 +
    speedScore * 0.15 +
    appearance * 0.14 +
    shuttleShape * 0.1
  );

  return { directionScore, speedScore, identityScore, displaySpeed };
}

function angleDifference(a, b) {
  let diff = a - b;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function trajectoryShapeMetrics(current, {
  samples = state.ai.trail,
  flightContinuity = null
} = {}) {
  const points = [
    ...(Array.isArray(samples) ? samples : []),
    current
  ]
    .filter(point => (
      point &&
      Number.isFinite(Number(point.displayX ?? point.courtX)) &&
      Number.isFinite(Number(point.displayY ?? point.courtY)) &&
      Number.isFinite(Number(point.time))
    ))
    .slice(-7)
    .map(point => ({
      x: Number(point.displayX ?? point.courtX),
      y: Number(point.displayY ?? point.courtY),
      time: Number(point.time),
      confidence: clamp(Number(point.confidence) || 0.5)
    }));

  if (points.length < 4) {
    return {
      score: 0.55,
      smoothness: 0.55,
      curvatureConsistency: 0.55,
      speedConsistency: 0.55,
      progress: 0.55,
      jitter: 0,
      sampleCount: points.length,
      reject: false
    };
  }

  const segments = [];
  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const point = points[index];
    const dt = Math.max(0.016, (point.time - previous.time) / 1000);
    const dx = point.x - previous.x;
    const dy = point.y - previous.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 0.001) continue;
    segments.push({
      dx,
      dy,
      distance,
      speed: distance / dt,
      heading: Math.atan2(dy, dx)
    });
  }

  if (segments.length < 3) {
    return {
      score: 0.55,
      smoothness: 0.55,
      curvatureConsistency: 0.55,
      speedConsistency: 0.55,
      progress: 0.55,
      jitter: 0,
      sampleCount: points.length,
      reject: false
    };
  }

  const turns = [];
  for (let index = 1; index < segments.length; index += 1) {
    turns.push(angleDifference(segments[index].heading, segments[index - 1].heading));
  }
  const absTurns = turns.map(turn => Math.abs(turn));
  const averageTurn = absTurns.reduce((sum, turn) => sum + turn, 0) / Math.max(1, absTurns.length);
  const meanTurn = turns.reduce((sum, turn) => sum + turn, 0) / Math.max(1, turns.length);
  const turnVariance = turns.reduce((sum, turn) => sum + (turn - meanTurn) ** 2, 0) / Math.max(1, turns.length);
  let alternatingTurns = 0;
  for (let index = 1; index < turns.length; index += 1) {
    if (
      Math.sign(turns[index]) !== Math.sign(turns[index - 1]) &&
      Math.abs(turns[index]) >= 0.22 &&
      Math.abs(turns[index - 1]) >= 0.22
    ) {
      alternatingTurns += 1;
    }
  }

  const speeds = segments.map(segment => segment.speed).filter(speed => Number.isFinite(speed) && speed > 0.001);
  const speedJumps = [];
  for (let index = 1; index < speeds.length; index += 1) {
    speedJumps.push(Math.abs(Math.log(Math.max(0.03, speeds[index] / Math.max(0.03, speeds[index - 1])))));
  }
  const averageSpeedJump = speedJumps.length
    ? speedJumps.reduce((sum, jump) => sum + jump, 0) / speedJumps.length
    : 0;
  const netDistance = Math.hypot(
    points[points.length - 1].x - points[0].x,
    points[points.length - 1].y - points[0].y
  );
  const totalDistance = segments.reduce((sum, segment) => sum + segment.distance, 0);
  const progress = clamp(netDistance / Math.max(0.001, totalDistance));
  const smoothness = clamp(1 - averageTurn / 1.35);
  const curvatureConsistency = clamp(1 - Math.sqrt(turnVariance) / 1.15);
  const speedConsistency = clamp(1 - averageSpeedJump / 1.25);
  const sampleSupport = clamp((points.length - 3) / 4);
  const jitter = clamp(
    alternatingTurns * 0.26 +
    clamp((averageTurn - 0.55) / 1.35) * 0.34 +
    clamp((0.66 - progress) / 0.46) * 0.24 +
    clamp((averageSpeedJump - 0.58) / 1.1) * 0.16
  );
  const score = clamp(
    smoothness * 0.3 +
    curvatureConsistency * 0.22 +
    speedConsistency * 0.2 +
    progress * 0.18 +
    sampleSupport * 0.1 -
    jitter * 0.22
  );
  const contactOverride = Boolean(flightContinuity?.contactOverride);
  const establishedMidFlight = Boolean(
    state.ai.candidateStreak >= 4 &&
    state.ai.motionModel.confidence >= 0.42 &&
    state.ai.missedFrames <= 2 &&
    !contactOverride
  );
  const reject = Boolean(
    establishedMidFlight &&
    score < 0.3 &&
    (
      alternatingTurns >= 2 ||
      jitter >= 0.58 ||
      (progress < 0.42 && averageTurn > 0.9)
    )
  );

  return {
    score: roundedEvidenceNumber(score),
    smoothness: roundedEvidenceNumber(smoothness),
    curvatureConsistency: roundedEvidenceNumber(curvatureConsistency),
    speedConsistency: roundedEvidenceNumber(speedConsistency),
    progress: roundedEvidenceNumber(progress),
    jitter: roundedEvidenceNumber(jitter),
    averageTurn: roundedEvidenceNumber(averageTurn),
    alternatingTurns,
    sampleCount: points.length,
    reject
  };
}

function flightContinuityMetrics(displayX, displayY, courtX, courtY, now, predicted) {
  const last = state.ai.lastCandidate;
  const model = state.ai.motionModel;
  if (!last) {
    return {
      score: 0.55,
      acceleration: 0,
      predictionDistance: predicted ? Math.hypot(displayX - predicted.displayX, displayY - predicted.displayY) : Infinity,
      reverse: false,
      contactOverride: false,
      reject: false
    };
  }

  const dt = Math.max(0.016, (now - last.time) / 1000);
  const vx = (displayX - last.displayX) / dt;
  const vy = (displayY - last.displayY) / dt;
  const expectedVx = model.confidence >= 0.2 ? model.vx : vx;
  const expectedVy = model.confidence >= 0.2 ? model.vy : vy;
  const speed = Math.hypot(vx, vy);
  const expectedSpeed = Math.hypot(expectedVx, expectedVy);
  const acceleration = Math.hypot(vx - expectedVx, vy - expectedVy) / dt;
  const predictionDistance = predicted
    ? Math.hypot(displayX - predicted.displayX, displayY - predicted.displayY)
    : Infinity;
  const lastCourtY = last.courtY ?? last.displayY;
  const currentCourtY = courtY ?? displayY;
  const nearNetContact = Math.abs(lastCourtY - center) <= 0.055 || Math.abs(currentCourtY - center) <= 0.055;
  const deepContact = Math.abs(lastCourtY - center) >= 0.16 || Math.abs(currentCourtY - center) >= 0.16;
  const playerInfluence = Math.max(
    playerBodyInfluence(displayX, displayY),
    playerBodyInfluence(last.displayX, last.displayY)
  );
  const recentContact = state.ai.rally.lastContactAt &&
    now - state.ai.rally.lastContactAt >= 0 &&
    now - state.ai.rally.lastContactAt <= 220;
  const contactOverride = Boolean(
    deepContact ||
    playerInfluence > 0.18 ||
    (nearNetContact && playerInfluence > 0.12) ||
    recentContact
  );
  const dot = vx * expectedVx + vy * expectedVy;
  const reverse = expectedSpeed > 0.08 && speed > 0.08 && dot < -expectedSpeed * speed * 0.18;
  const speedRatio = expectedSpeed > 0.04 && speed > 0.01
    ? speed / expectedSpeed
    : 1;
  const tolerance = (contactOverride ? 42 : 20) +
    Math.min(18, state.ai.missedFrames * 3.2) +
    (model.confidence < 0.45 ? 10 : 0);
  const accelerationScore = clamp(1 - Math.max(0, acceleration - tolerance * 0.45) / Math.max(1, tolerance * 1.45));
  const predictionLimit = predicted
    ? Math.max(0.055, predicted.uncertainty * (contactOverride ? 3.1 : 1.85) + state.ai.missedFrames * 0.014)
    : 0.18;
  const predictionScore = predicted
    ? clamp(1 - predictionDistance / predictionLimit)
    : 0.55;
  const speedScore = clamp(1 - Math.max(0, Math.abs(Math.log(Math.max(0.08, speedRatio)))) / 1.25);
  const reversalScore = reverse && !contactOverride ? 0.08 : 0.78;
  const score = clamp(
    predictionScore * 0.42 +
    accelerationScore * 0.28 +
    speedScore * 0.18 +
    reversalScore * 0.12
  );
  const establishedMidFlight = state.ai.candidateStreak >= 3 &&
    model.confidence >= 0.42 &&
    state.ai.missedFrames <= 4 &&
    !contactOverride;
  const abruptAcceleration = acceleration > tolerance * 1.75 &&
    predictionDistance > predictionLimit * 0.58;
  const abruptReversal = reverse &&
    predictionDistance > predictionLimit * 0.45;
  const abruptSpeedJump = speedRatio > 2.9 &&
    predictionDistance > predictionLimit * 0.62;

  return {
    score,
    acceleration,
    predictionDistance,
    reverse,
    contactOverride,
    reject: Boolean(establishedMidFlight && (abruptAcceleration || abruptReversal || abruptSpeedJump))
  };
}

function reacquisitionProofMetrics({
  displayX,
  displayY,
  predicted,
  searchRegion = state.ai.searchRegion,
  identity,
  flightContinuity,
  shuttleEvidence = 0,
  falseTargetRisk = 0
} = {}) {
  const missed = Number(state.ai.missedFrames) || 0;
  const required = Boolean(
    missed > 0 &&
    state.ai.lastCandidate &&
    state.ai.candidateStreak >= 2 &&
    state.ai.motionModel.confidence >= 0.28
  );
  const predictionDistance = predicted
    ? Math.hypot(displayX - predicted.displayX, displayY - predicted.displayY)
    : Infinity;
  const predictionLimit = predicted
    ? Math.max(
      0.055,
      predicted.uncertainty * (1.35 + Math.min(0.65, missed * 0.035)) +
      Math.min(0.14, missed * 0.011)
    )
    : 0.16;
  const predictionScore = predicted
    ? clamp(1 - predictionDistance / predictionLimit)
    : 0.42;
  const path = searchRegionPathDistance(displayX, displayY, searchRegion);
  const corridorScore = searchRegion?.mode === "full"
    ? 0.55
    : clamp(1 - path.distance / Math.max(0.04, path.radius * 0.96));
  const identityScore = clamp(Number(identity?.identityScore) || 0);
  const continuityScore = clamp(Number(flightContinuity?.score) || 0);
  const evidenceScore = clamp(Number(shuttleEvidence) || 0);
  const riskScore = clamp(Number(falseTargetRisk) || 0);
  const score = clamp(
    predictionScore * 0.34 +
    corridorScore * 0.16 +
    continuityScore * 0.18 +
    identityScore * 0.16 +
    evidenceScore * 0.16 -
    riskScore * 0.2
  );
  const strictRecovery = required && missed <= 20;
  const reject = Boolean(
    strictRecovery &&
    (
      (
        score < 0.36 &&
        predictionScore < 0.24 &&
        evidenceScore < 0.58
      ) ||
      (
        riskScore > 0.62 &&
        predictionScore < 0.42 &&
        evidenceScore < 0.66
      )
    )
  );

  return {
    required,
    score: roundedEvidenceNumber(required ? score : 1),
    predictionScore: roundedEvidenceNumber(predictionScore),
    predictionDistance: roundedEvidenceNumber(predictionDistance, 4),
    predictionLimit: roundedEvidenceNumber(predictionLimit, 4),
    corridorScore: roundedEvidenceNumber(corridorScore),
    pathDistance: roundedEvidenceNumber(path.distance, 4),
    falseTargetRisk: roundedEvidenceNumber(riskScore),
    reject
  };
}

function candidateCompetitionDecision(best, runnerUp, minimumScore) {
  if (!best || best.score < minimumScore) {
    return { candidate: null, ambiguous: false, margin: 0 };
  }
  if (!runnerUp || runnerUp.score < minimumScore - 5) {
    return { candidate: best, ambiguous: false, margin: Infinity };
  }

  const scoreMargin = best.score - runnerUp.score;
  const identityMargin = best.identityScore - runnerUp.identityScore;
  const separation = Math.hypot(
    best.displayX - runnerUp.displayX,
    best.displayY - runnerUp.displayY
  );
  const trackEstablished = Boolean(
    state.ai.lastCandidate &&
    state.ai.candidateStreak >= 2 &&
    state.ai.motionModel.confidence >= 0.28
  );
  const ambiguous = trackEstablished &&
    separation >= 0.035 &&
    scoreMargin < 5.5 &&
    identityMargin < 0.1 &&
    best.identityScore < 0.76;

  return {
    candidate: ambiguous ? null : best,
    ambiguous,
    margin: Number(scoreMargin.toFixed(3))
  };
}

function candidateAcquisitionStrength(candidate) {
  if (!candidate) return 0;
  return clamp(
    (candidate.shuttleShapeScore || 0) * 0.28 +
    Math.max(candidate.corkSkirtContrastScore || 0, candidate.damagedFeatherScore || 0) * 0.24 +
    (candidate.motionBlurScore || 0) * 0.12 +
    (candidate.identityScore || 0) * 0.12 +
    (candidate.continuityScore || 0) * 0.1 +
    clamp((candidate.localContrast || 0) / 58) * 0.08 +
    clamp((candidate.avgDiff || 0) / 90) * 0.06
  );
}

function acquisitionProofDecision(candidate, now) {
  if (!candidate) return null;
  if (!state.ai.acquisitionProof) state.ai.acquisitionProof = createAcquisitionProofState();
  if (state.ai.birdieProfile || state.ai.lastCandidate) {
    state.ai.acquisitionProof.pending = null;
    state.ai.acquisitionProof.streak = 0;
    candidate.acquisitionProofScore = 1;
    return candidate;
  }

  const proof = state.ai.acquisitionProof;
  const strength = candidateAcquisitionStrength(candidate);
  candidate.acquisitionProofScore = Number(strength.toFixed(3));
  const needsAcquisitionProof = Boolean(
    strength < 0.42 &&
    (candidate.corkSkirtContrastScore || 0) < 0.12 &&
    (candidate.motionBlurScore || 0) < 0.12 &&
    (candidate.shuttleShapeScore || 0) < 0.34
  );
  const immediateBirdieSignature = Boolean(
    !needsAcquisitionProof ||
    strength >= 0.64 ||
    (
      candidate.corkSkirtContrastScore >= 0.2 &&
      candidate.shuttleShapeScore >= 0.42 &&
      candidate.avgDiff >= 18
    ) ||
    (
      candidate.damagedFeatherScore >= 0.34 &&
      candidate.avgDiff >= 14 &&
      candidate.avgWhite >= 0.28
    )
  );

  if (immediateBirdieSignature) {
    proof.pending = null;
    proof.streak = 1;
    return candidate;
  }

  const pending = proof.pending;
  if (pending) {
    const dt = Math.max(0.016, (now - pending.time) / 1000);
    const distance = Math.hypot(
      candidate.displayX - pending.displayX,
      candidate.displayY - pending.displayY
    );
    const speed = distance / dt;
    const appearanceStable = Math.abs(candidate.avgWhite - pending.avgWhite) < 0.32 &&
      Math.abs(candidate.avgBright - pending.avgBright) < 82;
    const plausibleStep = distance >= 0.012 &&
      distance <= 0.24 &&
      speed >= 0.12 &&
      speed <= 7.5;
    const strengthened = strength >= Math.max(0.28, pending.strength * 0.82);

    if (plausibleStep && appearanceStable && strengthened) {
      proof.pending = null;
      proof.streak += 1;
      candidate.acquisitionProofScore = Number(Math.max(strength, 0.52).toFixed(3));
      candidate.acquisitionProvedBy = "two-frame";
      return candidate;
    }

    proof.rejectedFlashes += 1;
    noteTrackerRejection("acquisitionFlash");
  }

  proof.pending = {
    displayX: candidate.displayX,
    displayY: candidate.displayY,
    avgWhite: candidate.avgWhite,
    avgBright: candidate.avgBright,
    strength,
    time: now
  };
  proof.streak = 0;
  return null;
}

function detectShuttle(imageData, now) {
  const { data, width, height } = imageData;
  const total = width * height;
  const gray = new Uint8ClampedArray(total);
  const previous = state.ai.lastFrame?.length === total ? state.ai.lastFrame : null;
  const previous2 = state.ai.priorFrame?.length === total ? state.ai.priorFrame : null;
  const profile = state.ai.birdieProfile;
  const predicted = predictBirdiePosition(now);
  const searchRegion = trackingSearchRegion(predicted);
  const validationHotspots = validationFalseTargetHotspots();
  state.ai.searchRegion = searchRegion;
  const learnedBrightMask = (
    state.ai.learnedBrightMask &&
    state.ai.learnedBrightWidth === width &&
    state.ai.learnedBrightHeight === height
  ) ? state.ai.learnedBrightMask : null;
  if (
    !state.ai.staticBrightMap ||
    state.ai.staticBrightWidth !== width ||
    state.ai.staticBrightHeight !== height
  ) {
    state.ai.staticBrightMap = new Uint8Array(total);
    state.ai.staticBrightWidth = width;
    state.ai.staticBrightHeight = height;
  }
  const staticBrightMap = state.ai.staticBrightMap;

  if (!previous) {
    let brightnessSum = 0;
    for (let i = 0, pixel = 0; i < data.length; i += 4, pixel += 1) {
      const features = pixelFeatures(data[i], data[i + 1], data[i + 2]);
      gray[pixel] = Math.round(features.brightness);
      if (features.brightness > 205 && features.whiteScore > 0.58) {
        staticBrightMap[pixel] = 1;
      }
      brightnessSum += gray[pixel];
    }
    state.ai.lastFrame = gray;
    state.ai.priorFrame = null;
    updateFrameStats(now, brightnessSum / Math.max(1, total), 0, 0, true, false, 0);
    return null;
  }

  const binary = new Uint8Array(total);
  const diffMap = new Uint8Array(total);
  const brightMap = new Uint8Array(total);
  const whiteMap = new Uint8Array(total);
  const saturationMap = new Uint8Array(total);
  const appearanceMap = new Uint8Array(total);
  const redMap = new Uint8Array(total);
  const greenMap = new Uint8Array(total);
  const blueMap = new Uint8Array(total);
  let brightnessSum = 0;
  let changedPixels = 0;
  let strongChangedPixels = 0;
  let rejectedGhostPixels = 0;

  for (let i = 0, pixel = 0; i < data.length; i += 4, pixel += 1) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const features = pixelFeatures(r, g, b);
    const brightness = Math.round(features.brightness);
    const saturation = features.saturation;
    const rawDiff = Math.abs(brightness - previous[pixel]);
    const diff = temporalMotionDifference(
      brightness,
      previous[pixel],
      previous2 ? previous2[pixel] : null
    );
    const whiteScore = features.whiteScore;
    const motionScore = clamp((diff - 14) / 56);
    let appearance = whiteScore;

    if (profile) {
      const colorDistance = Math.hypot(r - profile.r, g - profile.g, b - profile.b);
      const colorScore = clamp(1 - colorDistance / 205);
      const brightnessScore = clamp(1 - Math.abs(brightness - profile.brightness) / 155);
      const saturationScore = clamp(1 - Math.abs(saturation - profile.saturation) / 0.58);
      appearance = colorScore * 0.58 + brightnessScore * 0.25 + saturationScore * 0.17;
    }

    gray[pixel] = brightness;
    diffMap[pixel] = diff;
    brightMap[pixel] = brightness;
    whiteMap[pixel] = Math.round(whiteScore * 255);
    saturationMap[pixel] = Math.round(saturation * 255);
    appearanceMap[pixel] = Math.round(appearance * 255);
    redMap[pixel] = r;
    greenMap[pixel] = g;
    blueMap[pixel] = b;
    brightnessSum += brightness;
    if (rawDiff > 18) changedPixels += 1;
    if (rawDiff > 38) strongChangedPixels += 1;
    if (previous2 && rawDiff > 18 && diff <= 7) rejectedGhostPixels += 1;

    const displayX = (pixel % width) / width;
    const displayY = Math.floor(pixel / width) / height;
    const distanceFromPrediction = predicted
      ? Math.hypot(displayX - predicted.displayX, displayY - predicted.displayY)
      : Infinity;
    const predictionRadius = predicted
      ? predicted.uncertainty
      : 0.07 + Math.min(0.22, state.ai.missedFrames * 0.016);
    const nearPrediction = distanceFromPrediction <= predictionRadius;
    const insideSearchCorridor = pointInSearchRegion(displayX, displayY, searchRegion);
    const persistentWhite = brightness > 205 && whiteScore > 0.58 && diff < 7;
    if (persistentWhite && !nearPrediction) {
      staticBrightMap[pixel] = Math.min(255, staticBrightMap[pixel] + 1);
    } else if (staticBrightMap[pixel]) {
      staticBrightMap[pixel] = Math.max(0, staticBrightMap[pixel] - (nearPrediction ? 4 : 1));
    }
    const staticGlare = (
      staticBrightMap[pixel] >= 10 ||
      learnedBrightMask?.[pixel] > 0
    ) && !nearPrediction;
    const manualDistraction = shouldSuppressDistraction(
      displayX,
      displayY,
      motionScore,
      nearPrediction
    );

    const movingBirdie = profile
      ? motionScore > 0.035 && appearance > 0.25 && brightness > 48
      : motionScore > 0.05 && whiteScore > 0.2 && brightness > 96 && saturation < 0.48;
    const heldLockedBirdie = Boolean(
      profile &&
      state.ai.lastCandidate &&
      nearPrediction &&
      appearance > 0.58 &&
      (
        diff > 2 ||
        (
          state.ai.wasMoving &&
          state.ai.candidateStreak >= 2 &&
          state.ai.identity.confidence >= 0.45
        )
      )
    );

    if (
      insideSearchCorridor &&
      (movingBirdie || heldLockedBirdie) &&
      !staticGlare &&
      !manualDistraction
    ) {
      binary[pixel] = 1;
    }
  }

  state.ai.priorFrame = previous;
  state.ai.lastFrame = gray;
  const meanBrightness = brightnessSum / Math.max(1, total);
  const motionRatio = changedPixels / Math.max(1, total);
  const strongMotionRatio = strongChangedPixels / Math.max(1, total);
  const temporalReady = Boolean(previous2);
  const ghostRatio = rejectedGhostPixels / Math.max(1, total);
  const previousMean = state.ai.frameStats.meanBrightness;
  const exposureJump = previousMean > 0 &&
    Math.abs(meanBrightness - previousMean) > 16 &&
    motionRatio > 0.22;
  const globalSceneMotion = strongMotionRatio > 0.16 || motionRatio > 0.34 || exposureJump;

  if (globalSceneMotion) {
    state.ai.sceneHoldUntil = now + 320;
    staticBrightMap.fill(0);
    state.ai.rally.flightPoints = [];
    state.ai.rally.lastContactAt = 0;
    updateFrameStats(now, meanBrightness, motionRatio, strongMotionRatio, false, temporalReady, ghostRatio);
    return null;
  }

  if (now < state.ai.sceneHoldUntil) {
    updateFrameStats(now, meanBrightness, motionRatio, strongMotionRatio, false, temporalReady, ghostRatio);
    return null;
  }

  updateFrameStats(now, meanBrightness, motionRatio, strongMotionRatio, true, temporalReady, ghostRatio);
  updatePlayerZonesFromMotion(diffMap, brightMap, width, height, now);

  const visited = new Uint8Array(total);
  const stack = new Int32Array(total);
  const componentPixels = new Int32Array(total);
  let best = null;
  let runnerUp = null;

  for (let start = 0; start < total; start += 1) {
    if (!binary[start] || visited[start]) continue;

    let stackSize = 0;
    stack[stackSize] = start;
    stackSize += 1;
    visited[start] = 1;

    let count = 0;
    let sumX = 0;
    let sumY = 0;
    let sumXX = 0;
    let sumYY = 0;
    let sumXY = 0;
    let sumDiff = 0;
    let sumBright = 0;
    let sumBrightSquared = 0;
    let sumWhite = 0;
    let sumWhiteSquared = 0;
    let sumSaturation = 0;
    let sumAppearance = 0;
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let minX = width;
    let maxX = 0;
    let minY = height;
    let maxY = 0;

    while (stackSize) {
      stackSize -= 1;
      const index = stack[stackSize];
      const x = index % width;
      const y = Math.floor(index / width);
      componentPixels[count] = index;
      count += 1;
      sumX += x;
      sumY += y;
      sumXX += x * x;
      sumYY += y * y;
      sumXY += x * y;
      sumDiff += diffMap[index];
      sumBright += brightMap[index];
      sumBrightSquared += brightMap[index] ** 2;
      sumWhite += whiteMap[index];
      sumWhiteSquared += whiteMap[index] ** 2;
      sumSaturation += saturationMap[index];
      sumAppearance += appearanceMap[index];
      sumR += redMap[index];
      sumG += greenMap[index];
      sumB += blueMap[index];
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);

      const neighbors = [index - 1, index + 1, index - width, index + width];
      for (const neighbor of neighbors) {
        if (
          neighbor < 0 ||
          neighbor >= total ||
          visited[neighbor] ||
          !binary[neighbor]
        ) continue;
        if (neighbor === index - 1 && x === 0) continue;
        if (neighbor === index + 1 && x === width - 1) continue;
        visited[neighbor] = 1;
        stack[stackSize] = neighbor;
        stackSize += 1;
      }
    }

    const boxWidth = maxX - minX + 1;
    const boxHeight = maxY - minY + 1;
    const boxArea = boxWidth * boxHeight;
    const diagonal = Math.hypot(boxWidth, boxHeight);
    const density = count / Math.max(1, boxArea);
    const aspect = boxWidth / Math.max(1, boxHeight);
    const closeCandidate = count > 130 || boxWidth > width * 0.12 || boxHeight > height * 0.16;

    if (count < (profile ? 1 : 2)) continue;
    if (closeCandidate) {
      if (count > total * 0.16) continue;
      if (boxWidth > width * 0.48 || boxHeight > height * 0.58) continue;
      if (diagonal > Math.min(width, height) * 0.64) continue;
      if (density < 0.035) continue;
      if (count > 120 && density > 0.9) continue;
    } else {
      if (count > 130) continue;
      if (boxWidth > width * 0.12 || boxHeight > height * 0.16) continue;
      if (diagonal > Math.min(width, height) * 0.22) continue;
      if (density < 0.055) continue;
    }

    if (diagonal < 1) continue;
    if (aspect > 7.5 || aspect < 0.13) continue;

    const meanPixelX = sumX / count;
    const meanPixelY = sumY / count;
    const displayX = meanPixelX / width;
    const displayY = meanPixelY / height;
    const court = mapToCourt(displayX, displayY);
    const courtLine = courtLineProximity(court.x, court.y);
    const netTape = netTapeProximity(court.y);
    const avgDiff = sumDiff / count;
    const avgBright = sumBright / count;
    const avgWhite = sumWhite / (count * 255);
    const avgSaturation = sumSaturation / (count * 255);
    const avgAppearance = sumAppearance / (count * 255);
    const brightVariance = Math.max(0, sumBrightSquared / count - avgBright ** 2);
    const whiteMean = sumWhite / count;
    const whiteVariance = Math.max(0, sumWhiteSquared / count - whiteMean ** 2);
    const brightnessTexture = clamp(Math.sqrt(brightVariance) / 42);
    const whiteTexture = clamp(Math.sqrt(whiteVariance) / 64);
    const avgR = sumR / count;
    const avgG = sumG / count;
    const avgB = sumB / count;
    const covarianceX = Math.max(0, sumXX / count - meanPixelX ** 2);
    const covarianceY = Math.max(0, sumYY / count - meanPixelY ** 2);
    const covarianceXY = sumXY / count - meanPixelX * meanPixelY;
    const covarianceTrace = covarianceX + covarianceY;
    const covarianceRoot = Math.sqrt(
      Math.max(0, (covarianceX - covarianceY) ** 2 + 4 * covarianceXY ** 2)
    );
    const majorVariance = Math.max(0.0001, (covarianceTrace + covarianceRoot) / 2);
    const minorVariance = Math.max(0.0001, (covarianceTrace - covarianceRoot) / 2);
    const elongation = Math.sqrt(majorVariance / minorVariance);
    const principalAngle = 0.5 * Math.atan2(2 * covarianceXY, covarianceX - covarianceY);
    let motionAlignment = 0.5;
    if (state.ai.lastCandidate) {
      const motionX = displayX - state.ai.lastCandidate.displayX;
      const motionY = displayY - state.ai.lastCandidate.displayY;
      if (Math.hypot(motionX, motionY) > 0.002) {
        const motionAngle = Math.atan2(motionY, motionX);
        motionAlignment = Math.abs(Math.cos(motionAngle - principalAngle));
      }
    }
    const silhouette = shuttleSilhouetteMetrics(
      componentPixels,
      count,
      width,
      meanPixelX,
      meanPixelY,
      majorVariance,
      minorVariance,
      principalAngle,
      density,
      motionAlignment
    );

    if (
      state.ai.calibration.length === 4 &&
      (court.x < -0.22 || court.x > 1.22 || court.y < -0.22 || court.y > 1.22)
    ) continue;

    let ringCount = 0;
    let ringBright = 0;
    let ringWhite = 0;
    const margin = 5;
    const ringMinX = Math.max(0, minX - margin);
    const ringMaxX = Math.min(width - 1, maxX + margin);
    const ringMinY = Math.max(0, minY - margin);
    const ringMaxY = Math.min(height - 1, maxY + margin);

    for (let y = ringMinY; y <= ringMaxY; y += 1) {
      for (let x = ringMinX; x <= ringMaxX; x += 1) {
        if (x >= minX && x <= maxX && y >= minY && y <= maxY) continue;
        const index = y * width + x;
        ringCount += 1;
        ringBright += brightMap[index];
        ringWhite += whiteMap[index];
      }
    }

    const backgroundBright = ringCount ? ringBright / ringCount : avgBright;
    const backgroundWhite = ringCount ? ringWhite / (ringCount * 255) : 0;
    const localContrast = avgBright - backgroundBright;
    const predictionDistance = predicted
      ? Math.hypot(displayX - predicted.displayX, displayY - predicted.displayY)
      : Infinity;
    const lastAge = state.ai.lastCandidate ? Math.max(0.016, (now - state.ai.lastCandidate.time) / 1000) : 0.016;
    const predictionGate = (predicted?.uncertainty || 0.1) +
      Math.min(0.34, (state.ai.lastCandidate?.speed || 0) * lastAge * 1.65) +
      Math.min(0.25, state.ai.missedFrames * 0.018);
    const nearTrackedTarget = predictionDistance <= predictionGate;
    const playerInfluence = playerBodyInfluence(displayX, displayY);
    const likelyPlayerBody = Boolean(
      playerInfluence > 0.34 &&
      (
        closeCandidate ||
        count > Math.max(34, (profile?.area || 8) * 3.2) ||
        boxWidth > width * 0.05 ||
        boxHeight > height * 0.075
      )
    );
    if (likelyPlayerBody && playerInfluence > 0.32 && !nearTrackedTarget) {
      noteTrackerRejection("playerBody");
      continue;
    }

    if (profile) {
      if (avgAppearance < 0.28) continue;
      if (
        state.ai.lastCandidate &&
        state.ai.candidateStreak >= 2 &&
        state.ai.missedFrames < 12 &&
        predictionDistance > predictionGate * 1.5
      ) continue;
      if (avgDiff < 3 && !nearTrackedTarget) continue;
    } else {
      if (avgWhite < (closeCandidate ? 0.32 : 0.27)) continue;
      if (avgSaturation > (closeCandidate ? 0.4 : 0.46)) continue;
      if (avgDiff < 15) continue;
    }

    const nearSizeScore = closeCandidate
      ? clamp((count - 24) / 280) * clamp((total * 0.16 - count) / (total * 0.1))
      : clamp((count - 1) / 14) * clamp((132 - count) / 86);
    const learnedSizeScore = profile?.area
      ? Math.exp(-Math.abs(Math.log(Math.max(1, count) / Math.max(1, profile.area))) * 0.38)
      : nearSizeScore;
    const shapeScore = closeCandidate
      ? clamp((density - 0.035) / 0.24) * clamp((0.9 - density) / 0.34)
      : clamp((density - 0.05) / 0.3) * clamp((0.9 - density) / 0.38);
    const aspectScore = clamp((aspect - 0.13) / 0.72) * clamp((7.6 - aspect) / 2.8);
    const contrastScore = clamp((localContrast + 12) / 58);
    const backgroundPenalty = backgroundWhite > 0.35 ? (backgroundWhite - 0.35) * 24 : 0;
    const flatLightPenalty = density > 0.86 && localContrast < 36 ? (density - 0.86) * 72 : 0;
    const glareBlobPenalty = (
      !profile &&
      density > 0.72 &&
      avgBright > 226 &&
      avgDiff < 38
    ) ? 12 : 0;
    const edgePenalty = minX <= 1 || minY <= 1 || maxX >= width - 2 || maxY >= height - 2
      ? closeCandidate ? 16 : 10
      : 0;
    const playerBodyPenalty = !nearTrackedTarget && playerInfluence > 0.24
      ? playerInfluence * (likelyPlayerBody ? 34 : 18)
      : 0;
    const continuityScore = predicted ? clamp(1 - predictionDistance / Math.max(0.08, predictionGate * 1.2)) : 0.35;
    const motionScore = clamp(avgDiff / 72);
    const flightShapeScore = clamp((elongation - 1.15) / 3.2) * motionAlignment;
    const misalignedStreakPenalty = elongation > 4.2 && motionAlignment < 0.32 ? 8 : 0;
    const featherIntegrity = featherIntegritySignals({
      silhouette,
      density,
      brightnessTexture,
      whiteTexture,
      avgWhite,
      avgSaturation,
      avgDiff,
      elongation,
      motionAlignment,
      nearTrackedTarget,
      profile
    });
    const damagedFeatherScore = featherIntegrity.score;
    const profileSilhouetteScore = (
      profile?.shapeAsymmetry !== undefined &&
      profile?.shapeDensity !== undefined &&
      silhouette.confidence >= 0.2
    )
      ? clamp(
        Math.exp(-Math.abs(silhouette.asymmetry - profile.shapeAsymmetry) * 2.4) * 0.58 +
        Math.exp(-Math.abs(density - profile.shapeDensity) * 3.1) * 0.42
      )
      : silhouette.score;
    const learnedSilhouetteScore = profile
      ? Math.max(
        profileSilhouetteScore,
        clamp(silhouette.score * 0.44 + damagedFeatherScore * 0.62)
      )
      : Math.max(
        profileSilhouetteScore,
        clamp(silhouette.score * 0.58 + damagedFeatherScore * 0.46)
      );
    const corkSkirtContrastScore = clamp(
      brightnessTexture * 0.52 +
      whiteTexture * 0.28 +
      silhouette.asymmetry * 0.16 +
      silhouette.taper * 0.16 +
      damagedFeatherScore * 0.16
    );
    const blurLengthScore = clamp((elongation - 1.75) / 3.25);
    const blurAlignmentScore = clamp((motionAlignment - 0.36) / 0.56);
    const blurMotionScore = clamp((avgDiff - 10) / 72);
    const blurTaperScore = clamp(
      silhouette.asymmetry * 0.65 +
      silhouette.taper * 0.85 +
      (1 - density) * 0.18
    );
    const motionBlurScore = clamp(
      blurLengthScore *
      blurAlignmentScore *
      blurMotionScore *
      (0.34 + blurTaperScore * 0.88)
    );
    const expectedShuttleArea = Math.max(5, profile?.area || state.ai.lastCandidate?.count || 9);
    const validationHotspot = validationHotspotInfluence(displayX, displayY, validationHotspots);
    const operatorCooldown = operatorFalseTargetCooldownInfluence(displayX, displayY, now);
    const validationHotspotTrusted = Boolean(
      validationHotspot.hotspot &&
      (validationHotspot.hotspot.count >= 2 || validationHotspot.hotspot.confidence >= 0.74)
    );
    const validationHotspotEvidence = clamp(
      learnedSilhouetteScore * 0.43 +
      corkSkirtContrastScore * 0.32 +
      damagedFeatherScore * 0.3 +
      motionBlurScore * 0.18
    );
    const validationHotspotBirdieOverride = Boolean(
      validationHotspot.influence > 0.12 &&
      (
        nearTrackedTarget ||
        validationHotspotEvidence >= (profile ? 0.56 : 0.62) ||
        (
          profile &&
          learnedSilhouetteScore >= 0.58 &&
          corkSkirtContrastScore >= 0.34 &&
          (
            damagedFeatherScore >= 0.22 ||
            motionBlurScore >= 0.22 ||
            avgAppearance >= 0.58
          )
        )
      )
    );
    const operatorCooldownBirdieOverride = Boolean(
      operatorCooldown.influence > 0.12 &&
      (
        nearTrackedTarget ||
        validationHotspotEvidence >= (profile ? 0.54 : 0.6) ||
        (
          profile &&
          learnedSilhouetteScore >= 0.56 &&
          corkSkirtContrastScore >= 0.32 &&
          (
            damagedFeatherScore >= 0.2 ||
            motionBlurScore >= 0.2 ||
            avgAppearance >= 0.56
          )
        )
      )
    );
    const operatorCooldownWeakCandidate = Boolean(
      operatorCooldown.influence > 0.68 &&
      !nearTrackedTarget &&
      !operatorCooldownBirdieOverride &&
      validationHotspotEvidence < (profile ? 0.48 : 0.42)
    );
    if (operatorCooldownWeakCandidate) {
      noteTrackerRejection("operatorFalseTarget");
      continue;
    }
    const validationHotspotWeakCandidate = Boolean(
      validationHotspotTrusted &&
      validationHotspot.influence > 0.72 &&
      !nearTrackedTarget &&
      !validationHotspotBirdieOverride &&
      validationHotspotEvidence < (profile ? 0.44 : 0.38)
    );
    if (validationHotspotWeakCandidate) {
      noteTrackerRejection("validationHotspot");
      continue;
    }
    const compactPlayerGear = Boolean(
      !closeCandidate &&
      count <= Math.max(28, expectedShuttleArea * 2.6) &&
      avgWhite > 0.32 &&
      corkSkirtContrastScore < 0.24 &&
      learnedSilhouetteScore < 0.62 &&
      (density > 0.48 || elongation < 1.9)
    );
    const playerGearInfluence = compactPlayerGear
      ? clamp(playerInfluence / 0.36) * clamp((0.24 - corkSkirtContrastScore) / 0.24)
      : 0;
    const likelyPlayerGear = Boolean(
      !nearTrackedTarget &&
      playerInfluence > 0.18 &&
      playerGearInfluence > 0.16
    );
    if (!profile && likelyPlayerGear) {
      noteTrackerRejection("playerGear");
      continue;
    }
    const racketSweepInfluence = clamp(playerInfluence / 0.42) *
      clamp((diagonal / Math.min(width, height) - 0.055) / 0.13) *
      clamp((elongation - 1.75) / 2.85);
    const likelyRacketSweep = Boolean(
      playerInfluence > 0.16 &&
      racketSweepInfluence > 0.18 &&
      count > Math.max(12, expectedShuttleArea * 1.7) &&
      avgDiff > 12 &&
      avgWhite > 0.24 &&
      (
        motionBlurScore < 0.24 ||
        silhouette.asymmetry < 0.22 ||
        silhouette.taper < 0.2
      )
    );
    if (
      likelyRacketSweep &&
      (
        !nearTrackedTarget ||
        count > Math.max(20, expectedShuttleArea * 2.35) ||
        learnedSilhouetteScore < 0.54
      )
    ) {
      noteTrackerRejection("racketSweep");
      continue;
    }
    const untrackedBrightStreakLikely = Boolean(
      !profile &&
      !state.ai.lastCandidate &&
      elongation > 2.15 &&
      avgWhite > 0.44 &&
      avgSaturation < 0.22 &&
      learnedSilhouetteScore < 0.68
    );
    if (untrackedBrightStreakLikely) {
      if (courtLine.influence > 0.34) {
        noteTrackerRejection("courtLineTape");
      } else if (netTape.influence > 0.34) {
        noteTrackerRejection("netTape");
      } else {
        noteTrackerRejection("uniformLightStreak");
      }
      continue;
    }
    const uniformLightStreakLikely = Boolean(
      !profile &&
      !nearTrackedTarget &&
      elongation > 2.65 &&
      motionAlignment <= 0.62 &&
      avgWhite > 0.5 &&
      density > 0.58 &&
      silhouette.asymmetry < 0.16 &&
      silhouette.taper < 0.18
    );
    if (uniformLightStreakLikely) {
      noteTrackerRejection("uniformLightStreak");
      continue;
    }
    const horizontalAxisAlignment = Math.abs(Math.cos(principalAngle));
    const netTapeLikeShape = netTape.nearNet && (
      horizontalAxisAlignment >= 0.78 ||
      boxWidth >= boxHeight * 2.35
    );
    const likelyNetTape = Boolean(
      !nearTrackedTarget &&
      netTape.influence > 0.34 &&
      netTapeLikeShape &&
      avgWhite > 0.42 &&
      silhouette.asymmetry < 0.24 &&
      motionBlurScore < 0.18
    );
    if (!profile && likelyNetTape && learnedSilhouetteScore < 0.58) {
      noteTrackerRejection("netTape");
      continue;
    }
    const lineLikeShape = courtLine.nearLine && (
      elongation >= 2.45 ||
      boxWidth >= boxHeight * 2.4 ||
      boxHeight >= boxWidth * 2.4
    );
    const likelyCourtLineTape = Boolean(
      !nearTrackedTarget &&
      courtLine.influence > 0.42 &&
      lineLikeShape &&
      avgWhite > 0.45 &&
      silhouette.asymmetry < 0.22
    );
    if (!profile && likelyCourtLineTape && learnedSilhouetteScore < 0.54) {
      noteTrackerRejection("courtLineTape");
      continue;
    }
    if (
      !profile &&
      !nearTrackedTarget &&
      playerInfluence > 0.24 &&
      learnedSilhouetteScore < 0.58
    ) {
      noteTrackerRejection("playerBody");
      continue;
    }
    const compactGlareLikely = (
      silhouette.confidence >= 0.32 &&
      silhouette.asymmetry < 0.1 &&
      elongation < 1.35 &&
      density > 0.54 &&
      avgBright > 232
    );
    if (!profile && compactGlareLikely) {
      noteTrackerRejection("compactGlare");
      if (corkSkirtContrastScore < 0.18) noteTrackerRejection("smoothLightBlob");
      continue;
    }
    const compactGlarePenalty = compactGlareLikely ? 18 * silhouette.confidence : 0;
    const smoothLightBlobPenalty = !profile &&
      avgWhite > 0.56 &&
      corkSkirtContrastScore < 0.18 &&
      learnedSilhouetteScore < 0.58
      ? (0.18 - corkSkirtContrastScore) * 42
      : 0;
    if (smoothLightBlobPenalty > 0) noteTrackerRejection("smoothLightBlob");
    const courtLinePenalty = !nearTrackedTarget && courtLine.influence > 0.2
      ? courtLine.influence * (likelyCourtLineTape ? 28 : 9)
      : 0;
    const netTapePenalty = !nearTrackedTarget && netTape.influence > 0.18
      ? netTape.influence * (likelyNetTape ? 30 : 8)
      : 0;
    const racketSweepPenalty = racketSweepInfluence > 0.1
      ? racketSweepInfluence * (likelyRacketSweep ? 34 : 12)
      : 0;
    const playerGearPenalty = playerGearInfluence > 0.08
      ? playerGearInfluence * (likelyPlayerGear ? 26 : 10)
      : 0;
    const validationHotspotPenalty = !nearTrackedTarget && validationHotspot.influence > 0.12
      ? validationHotspot.influence *
        (validationHotspotTrusted ? 24 : 12) *
        clamp(1 - validationHotspotEvidence) *
        (validationHotspotBirdieOverride ? 0.32 : 1)
      : 0;
    const operatorCooldownPenalty = !nearTrackedTarget && operatorCooldown.influence > 0.12
      ? operatorCooldown.influence *
        22 *
        clamp(1 - validationHotspotEvidence) *
        (operatorCooldownBirdieOverride ? 0.28 : 1)
      : 0;
    const identity = candidateIdentityMetrics(
      displayX,
      displayY,
      now,
      predicted,
      profile ? avgAppearance : avgWhite,
      learnedSilhouetteScore
    );
    const flightContinuity = flightContinuityMetrics(
      displayX,
      displayY,
      court.x,
      court.y,
      now,
      predicted
    );
    const trajectoryShape = trajectoryShapeMetrics(
      {
        displayX,
        displayY,
        courtX: court.x,
        courtY: court.y,
        time: now,
        confidence: identity.identityScore
      },
      { flightContinuity }
    );
    const reacquisitionFalseTargetRisk = clamp(Math.max(
      validationHotspot.influence && !validationHotspotBirdieOverride
        ? validationHotspot.influence
        : 0,
      operatorCooldown.influence && !operatorCooldownBirdieOverride
        ? operatorCooldown.influence
        : 0,
      playerGearInfluence,
      racketSweepInfluence,
      courtLine.influence,
      netTape.influence
    ));
    const reacquisitionShuttleEvidence = clamp(
      learnedSilhouetteScore * 0.28 +
      corkSkirtContrastScore * 0.22 +
      damagedFeatherScore * 0.18 +
      motionBlurScore * 0.14 +
      (profile ? avgAppearance : avgWhite) * 0.1 +
      motionScore * 0.08
    );
    const reacquisitionProof = reacquisitionProofMetrics({
      displayX,
      displayY,
      predicted,
      searchRegion,
      identity,
      flightContinuity,
      shuttleEvidence: reacquisitionShuttleEvidence,
      falseTargetRisk: reacquisitionFalseTargetRisk
    });
    if (
      reacquisitionProof.reject &&
      learnedSilhouetteScore < (profile ? 0.74 : 0.66) &&
      identity.identityScore < 0.78
    ) {
      noteTrackerRejection("reacquisitionPath");
      continue;
    }
    if (
      flightContinuity.reject &&
      learnedSilhouetteScore < (profile ? 0.76 : 0.66) &&
      identity.identityScore < 0.78
    ) continue;
    if (
      trajectoryShape.reject &&
      learnedSilhouetteScore < (profile ? 0.72 : 0.64) &&
      identity.identityScore < 0.78 &&
      motionBlurScore < 0.38
    ) continue;
    if (
      state.ai.lastCandidate &&
      state.ai.candidateStreak >= 3 &&
      state.ai.missedFrames < 10 &&
      state.ai.motionModel.confidence >= 0.35 &&
      identity.identityScore < 0.24
    ) continue;
    let score = profile
      ? avgAppearance * 38 +
        motionScore * 23 +
        learnedSizeScore * 9 +
        shapeScore * 8 +
        aspectScore * 6 +
        contrastScore * 8 +
        continuityScore * 28 +
        flightContinuity.score * 10 +
        flightShapeScore * 7 +
        motionBlurScore * 12 +
        corkSkirtContrastScore * 8 +
        damagedFeatherScore * 8 +
        learnedSilhouetteScore * 13 +
        identity.identityScore * 18
      : avgWhite * 30 +
        motionScore * 30 +
        nearSizeScore * 12 +
        shapeScore * 10 +
        aspectScore * 7 +
        contrastScore * 9 +
        continuityScore * 14 +
        flightContinuity.score * 8 +
        flightShapeScore * 6 +
        motionBlurScore * 10 +
        corkSkirtContrastScore * 8 +
        damagedFeatherScore * 7 +
        learnedSilhouetteScore * 16 +
        identity.identityScore * 14;
    score += trajectoryShape.score * (profile ? 7 : 5);
    score -= Math.max(0, 0.42 - trajectoryShape.score) * (profile ? 10 : 8);
    if (reacquisitionProof.required) {
      score += reacquisitionProof.score * 13;
      score -= Math.max(0, 0.48 - reacquisitionProof.score) * 24;
    }

    const flightContinuityPenalty = flightContinuity.reject
      ? 20
      : Math.max(0, 0.42 - flightContinuity.score) * 18;
    score -= backgroundPenalty +
      flatLightPenalty +
      glareBlobPenalty +
      compactGlarePenalty +
      smoothLightBlobPenalty +
      misalignedStreakPenalty +
      playerBodyPenalty +
      courtLinePenalty +
      netTapePenalty +
      racketSweepPenalty +
      playerGearPenalty +
      validationHotspotPenalty +
      operatorCooldownPenalty +
      flightContinuityPenalty +
      edgePenalty;
    if (identity.directionScore < 0.18 && state.ai.motionModel.confidence >= 0.5) score -= 9;
    if (identity.speedScore < 0.16 && state.ai.motionModel.confidence >= 0.5) score -= 7;
    if (closeCandidate) score -= profile ? 2 : 8;

    const rankedCandidate = {
      displayX,
      displayY,
      courtX: court.x,
      courtY: court.y,
      count,
      avgDiff,
      avgBright,
      avgWhite,
      avgSaturation,
      avgR,
      avgG,
      avgB,
      appearance: avgAppearance,
      density,
      elongation,
      motionAlignment,
      shapeAsymmetry: silhouette.asymmetry,
      shapeTaper: silhouette.taper,
      shuttleShapeScore: learnedSilhouetteScore,
      shapeConfidence: silhouette.confidence,
      motionBlurScore,
      corkSkirtContrastScore,
      damagedFeatherScore,
      featherIntegrityScore: damagedFeatherScore,
      missingFeatherScore: featherIntegrity.missingFeatherScore,
      ruffledFeatherScore: featherIntegrity.ruffledFeatherScore,
      playerGearInfluence: Number(playerGearInfluence.toFixed(3)),
      likelyPlayerGear,
      racketSweepInfluence: Number(racketSweepInfluence.toFixed(3)),
      likelyRacketSweep,
      validationHotspotInfluence: Number(validationHotspot.influence.toFixed(3)),
      validationHotspotKind: validationHotspot.hotspot?.kind || null,
      validationHotspotSamples: validationHotspot.hotspot?.count || 0,
      validationHotspotPenalty: Number(validationHotspotPenalty.toFixed(3)),
      validationHotspotBirdieOverride,
      operatorFalseTargetCooldownInfluence: Number(operatorCooldown.influence.toFixed(3)),
      operatorFalseTargetCooldownPenalty: Number(operatorCooldownPenalty.toFixed(3)),
      operatorFalseTargetCooldownOverride: operatorCooldownBirdieOverride,
      localContrast,
      predictionDistance,
      continuityScore,
      directionScore: identity.directionScore,
      speedScore: identity.speedScore,
      identityScore: identity.identityScore,
      flightContinuityScore: flightContinuity.score,
      flightAcceleration: Number(flightContinuity.acceleration.toFixed(3)),
      flightContactOverride: flightContinuity.contactOverride,
      abruptFlightRejected: flightContinuity.reject,
      trajectoryShapeScore: trajectoryShape.score,
      trajectorySmoothnessScore: trajectoryShape.smoothness,
      trajectoryJitter: trajectoryShape.jitter,
      trajectoryProgress: trajectoryShape.progress,
      trajectorySampleCount: trajectoryShape.sampleCount,
      trajectoryReject: trajectoryShape.reject,
      reacquisitionProofScore: reacquisitionProof.score,
      reacquisitionPredictionScore: reacquisitionProof.predictionScore,
      reacquisitionPathDistance: reacquisitionProof.pathDistance,
      reacquisitionRequired: reacquisitionProof.required,
      playerInfluence,
      courtLineInfluence: Number(courtLine.influence.toFixed(3)),
      nearestCourtLine: courtLine.nearestLine,
      netTapeInfluence: Number(netTape.influence.toFixed(3)),
      nearNetTape: netTape.nearNet,
      displaySpeed: identity.displaySpeed,
      closeCandidate,
      score,
      confidence: 0,
      speed: 0,
      time: now
    };
    if (!best || rankedCandidate.score > best.score) {
      runnerUp = best;
      best = rankedCandidate;
    } else if (!runnerUp || rankedCandidate.score > runnerUp.score) {
      runnerUp = rankedCandidate;
    }
  }

  const minimumScore = profile ? 36 : 38;
  const competition = candidateCompetitionDecision(best, runnerUp, minimumScore);
  state.ai.identity.ambiguous = competition.ambiguous;
  state.ai.identity.margin = competition.margin;
  state.ai.identity.runnerUp = runnerUp
    ? { displayX: runnerUp.displayX, displayY: runnerUp.displayY, score: runnerUp.score }
    : null;
  if (competition.ambiguous) {
    state.ai.identity.switchHolds += 1;
    state.ai.identity.confidence *= 0.94;
    return null;
  }
  best = competition.candidate;
  if (!best) {
    state.ai.identity.ambiguous = false;
    return null;
  }
  best = acquisitionProofDecision(best, now);
  if (!best) {
    state.ai.identity.ambiguous = false;
    return null;
  }

  if (state.ai.lastCandidate) {
    const dt = Math.max(16, now - state.ai.lastCandidate.time) / 1000;
    best.speed = Math.hypot(
      best.courtX - state.ai.lastCandidate.courtX,
      best.courtY - state.ai.lastCandidate.courtY
    ) / dt;
  }

  best.confidence = clamp(
    0.18 +
    clamp((best.score - minimumScore) / 55) * 0.34 +
    (profile ? best.appearance : best.avgWhite) * 0.2 +
    best.continuityScore * 0.16 +
    best.identityScore * 0.12 +
    clamp(best.avgDiff / 90) * 0.08 +
    clamp((best.elongation - 1.1) / 3.2) * best.motionAlignment * 0.05 +
    best.motionBlurScore * 0.06 +
    best.corkSkirtContrastScore * 0.05 +
    best.damagedFeatherScore * 0.04 +
    best.shuttleShapeScore * best.shapeConfidence * 0.06 +
    Math.min(0.08, state.ai.candidateStreak * 0.012) +
    (state.ai.calibration.length === 4 ? 0.06 : 0),
    0.12,
    0.98
  );
  best.identityMargin = competition.margin;

  return best;
}

function createSyntheticVisionFrame({
  width = 160,
  height = 90,
  exposure = 0,
  birdieX = null,
  birdieY = null,
  includeLight = true,
  lightBrightness = 248,
  players = [],
  lineGlints = [],
  birdieStreaks = [],
  lightStreaks = [],
  racketStreaks = [],
  damagedBirdies = [],
  decoys = []
} = {}) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      const courtStripe = (Math.floor(x / 18) + Math.floor(y / 14)) % 2;
      data[index] = clamp(24 + exposure + courtStripe * 6, 0, 255);
      data[index + 1] = clamp(76 + exposure + courtStripe * 8, 0, 255);
      data[index + 2] = clamp(54 + exposure + courtStripe * 5, 0, 255);
      data[index + 3] = 255;
    }
  }

  const paintCircle = (centerX, centerY, radius, color) => {
    for (let y = Math.max(0, centerY - radius); y <= Math.min(height - 1, centerY + radius); y += 1) {
      for (let x = Math.max(0, centerX - radius); x <= Math.min(width - 1, centerX + radius); x += 1) {
        if (Math.hypot(x - centerX, y - centerY) > radius) continue;
        const index = (y * width + x) * 4;
        data[index] = color[0];
        data[index + 1] = color[1];
        data[index + 2] = color[2];
      }
    }
  };

  const paintRect = (centerX, centerY, rectWidth, rectHeight, color, patterned = false) => {
    const left = Math.max(0, Math.round(centerX - rectWidth / 2));
    const right = Math.min(width - 1, Math.round(centerX + rectWidth / 2));
    const top = Math.max(0, Math.round(centerY - rectHeight / 2));
    const bottom = Math.min(height - 1, Math.round(centerY + rectHeight / 2));
    for (let y = top; y <= bottom; y += 1) {
      for (let x = left; x <= right; x += 1) {
        if (patterned && (x + y) % 4 === 0) continue;
        const index = (y * width + x) * 4;
        const shade = patterned ? ((x + y) % 7) * 2 : 0;
        data[index] = clamp(color[0] - shade, 0, 255);
        data[index + 1] = clamp(color[1] - shade, 0, 255);
        data[index + 2] = clamp(color[2] - shade, 0, 255);
      }
    }
  };

  const paintStreak = ({
    fromX,
    fromY,
    toX,
    toY,
    radius = 0.014,
    color = [248, 248, 238],
    tapered = false,
    patterned = false
  }) => {
    const startX = clamp(fromX ?? 0.45) * (width - 1);
    const startY = clamp(fromY ?? 0.5) * (height - 1);
    const endX = clamp(toX ?? 0.55) * (width - 1);
    const endY = clamp(toY ?? 0.48) * (height - 1);
    const segmentX = endX - startX;
    const segmentY = endY - startY;
    const segmentLengthSquared = Math.max(0.0001, segmentX ** 2 + segmentY ** 2);
    const baseRadius = Math.max(1, radius * Math.min(width, height));
    const left = Math.max(0, Math.floor(Math.min(startX, endX) - baseRadius - 2));
    const right = Math.min(width - 1, Math.ceil(Math.max(startX, endX) + baseRadius + 2));
    const top = Math.max(0, Math.floor(Math.min(startY, endY) - baseRadius - 2));
    const bottom = Math.min(height - 1, Math.ceil(Math.max(startY, endY) + baseRadius + 2));

    for (let y = top; y <= bottom; y += 1) {
      for (let x = left; x <= right; x += 1) {
        const projection = clamp(
          ((x - startX) * segmentX + (y - startY) * segmentY) / segmentLengthSquared
        );
        const closestX = startX + segmentX * projection;
        const closestY = startY + segmentY * projection;
        const taperRadius = tapered
          ? baseRadius * (0.38 + (1 - projection) * 0.92)
          : baseRadius;
        const distance = Math.hypot(x - closestX, y - closestY);
        if (distance > taperRadius) continue;
        if (patterned && (x + y) % 5 === 0) continue;
        const index = (y * width + x) * 4;
        const fade = tapered ? Math.round(projection * 18 + distance * 5) : 0;
        data[index] = clamp(color[0] - fade, 0, 255);
        data[index + 1] = clamp(color[1] - fade, 0, 255);
        data[index + 2] = clamp(color[2] - fade, 0, 255);
      }
    }

    if (tapered) {
      paintCircle(Math.round(startX), Math.round(startY), Math.max(1, Math.round(baseRadius * 0.7)), [248, 249, 239]);
      paintCircle(Math.round(endX), Math.round(endY), 1, [212, 216, 202]);
    }
  };

  if (includeLight) {
    paintCircle(
      Math.round(width * 0.15),
      Math.round(height * 0.14),
      6,
      [lightBrightness, lightBrightness, Math.max(0, lightBrightness - 7)]
    );
  }

  players.forEach(player => {
    const x = Math.round(clamp(player.x) * (width - 1));
    const y = Math.round(clamp(player.y) * (height - 1));
    const rectWidth = Math.max(4, Math.round((player.width || 0.16) * width));
    const rectHeight = Math.max(6, Math.round((player.height || 0.24) * height));
    paintRect(
      x,
      y,
      rectWidth,
      rectHeight,
      player.color || [232, 238, 230],
      player.patterned !== false
    );
  });

  racketStreaks.forEach(streak => {
    paintStreak({
      ...streak,
      color: streak.color || [236, 241, 232],
      tapered: false,
      patterned: streak.patterned !== false
    });
  });

  lineGlints.forEach(glint => {
    const x = Math.round(clamp(glint.x ?? 0.5) * (width - 1));
    const y = Math.round(clamp(glint.y ?? 0.5) * (height - 1));
    const rectWidth = Math.max(1, Math.round((glint.width || 0.012) * width));
    const rectHeight = Math.max(1, Math.round((glint.height || 0.09) * height));
    paintRect(
      x,
      y,
      rectWidth,
      rectHeight,
      glint.color || [246, 247, 238],
      glint.patterned === true
    );
  });

  lightStreaks.forEach(streak => {
    paintStreak({
      ...streak,
      color: streak.color || [252, 252, 248],
      tapered: false,
      patterned: streak.patterned === true
    });
  });

  if (birdieX !== null && birdieY !== null) {
    const x = Math.round(clamp(birdieX) * (width - 1));
    const y = Math.round(clamp(birdieY) * (height - 1));
    paintCircle(x, y, 2, [247, 248, 238]);
    paintCircle(Math.max(0, x - 2), Math.min(height - 1, y + 2), 1, [218, 221, 207]);
  }

  damagedBirdies.forEach(birdie => {
    const x = Math.round(clamp(birdie.x ?? 0.5) * (width - 1));
    const y = Math.round(clamp(birdie.y ?? 0.5) * (height - 1));
    const scale = Math.max(0.75, Number(birdie.scale) || 1);
    const missing = Math.max(0, Math.round(Number(birdie.missingFeathers) || 0));
    const ruffle = clamp(Number(birdie.ruffle) || 0);
    const featherOffsets = [
      [-3, 2],
      [-2, 3],
      [-1, 3],
      [0, 4],
      [1, 3],
      [2, 2],
      [3, 1]
    ];
    paintCircle(x, y, Math.max(1, Math.round(2 * scale)), [247, 248, 238]);
    featherOffsets.forEach(([offsetX, offsetY], index) => {
      if (index < missing) return;
      const jitterX = Math.round((index % 2 ? 1 : -1) * ruffle * 2);
      const jitterY = Math.round(((index + 1) % 3 - 1) * ruffle * 2);
      const featherX = Math.max(0, Math.min(width - 1, x + Math.round(offsetX * scale) + jitterX));
      const featherY = Math.max(0, Math.min(height - 1, y + Math.round(offsetY * scale) + jitterY));
      const shade = 9 + index * 3 + Math.round(ruffle * 12);
      paintCircle(
        featherX,
        featherY,
        Math.max(1, Math.round((index % 3 === 0 ? 1.4 : 1) * scale)),
        [clamp(226 - shade, 0, 255), clamp(230 - shade, 0, 255), clamp(214 - shade, 0, 255)]
      );
    });
    if (ruffle > 0.35) {
      paintCircle(Math.max(0, x - 4), Math.min(height - 1, y + 1), 1, [235, 238, 225]);
      paintCircle(Math.min(width - 1, x + 4), Math.min(height - 1, y + 3), 1, [214, 219, 205]);
    }
  });

  birdieStreaks.forEach(streak => {
    paintStreak({
      ...streak,
      color: streak.color || [247, 248, 238],
      tapered: streak.tapered !== false,
      patterned: streak.patterned === true
    });
  });

  decoys.forEach(decoy => {
    const x = Math.round(clamp(decoy.x) * (width - 1));
    const y = Math.round(clamp(decoy.y) * (height - 1));
    const radius = Math.max(1, Math.round(decoy.radius || 3));
    paintCircle(x, y, radius, decoy.color || [252, 252, 247]);
  });

  return { data, width, height };
}

function runVisionCheck() {
  if (!hasAi || state.ai.visionCheck.running) return;
  state.ai.visionCheck.running = true;
  state.ai.visionCheck.result = null;
  renderAiControls();
  updateCameraHealth(true);

  const snapshot = {
    score: [...state.score],
    server: state.server,
    log: [...state.log],
    history: state.history.map(item => ({
      ...item,
      score: Array.isArray(item.score) ? [...item.score] : item.score,
      log: Array.isArray(item.log) ? [...item.log] : item.log
    })),
    matchEvents: state.match.events.map(event => ({
      ...event,
      score: Array.isArray(event.score) ? [...event.score] : event.score
    })),
    matchSourceMode: state.match.sourceMode,
    matchStartedAt: state.match.startedAt,
    matchStartedIso: state.match.startedIso,
    matchSessionId: state.match.sessionId,
    matchElapsed: state.match.elapsed,
    challenges: [...state.match.challenges],
    challengePending: state.match.challengePending ? { ...state.match.challengePending } : null,
    mode: state.mode,
    serveCheck: state.serveCheck,
    nearSide: state.nearSide,
    teamANearSide: state.ai.teamANearSide,
    venue: { ...state.ai.venue },
    lastFrame: state.ai.lastFrame,
    priorFrame: state.ai.priorFrame,
    staticBrightMap: state.ai.staticBrightMap?.slice() || null,
    staticBrightWidth: state.ai.staticBrightWidth,
    staticBrightHeight: state.ai.staticBrightHeight,
    learnedBrightMask: state.ai.learnedBrightMask,
    learnedBrightWidth: state.ai.learnedBrightWidth,
    learnedBrightHeight: state.ai.learnedBrightHeight,
    distractionZones: state.ai.distractionZones.map(zone => ({ ...zone })),
    falseTargetCooldowns: (state.ai.falseTargetCooldowns || []).map(cooldown => ({ ...cooldown })),
    lastCandidate: state.ai.lastCandidate,
    trail: state.ai.trail,
    motionModel: { ...state.ai.motionModel },
    identity: {
      ...state.ai.identity,
      runnerUp: state.ai.identity.runnerUp ? { ...state.ai.identity.runnerUp } : null
    },
    acquisitionProof: {
      ...state.ai.acquisitionProof,
      pending: state.ai.acquisitionProof?.pending ? { ...state.ai.acquisitionProof.pending } : null
    },
    rejectionAudit: { ...(state.ai.rejectionAudit || createRejectionAuditState()) },
    validation: {
      samples: (state.ai.validation?.samples || []).map(sample => ({ ...sample })),
      conditionTags: { ...(state.ai.validation?.conditionTags || createValidationState().conditionTags) },
      message: state.ai.validation?.message || ""
    },
    players: {
      zones: state.ai.players.zones.map(zone => ({ ...zone })),
      lastAttribution: { ...state.ai.players.lastAttribution }
    },
    searchRegion: { ...state.ai.searchRegion },
    review: { ...state.ai.review },
    birdieProfile: state.ai.birdieProfile,
    trackQuality: state.ai.trackQuality,
    candidateStreak: state.ai.candidateStreak,
    missedFrames: state.ai.missedFrames,
    stableSince: state.ai.stableSince,
    wasMoving: state.ai.wasMoving,
    maxSpeed: state.ai.maxSpeed,
    lastCall: state.ai.lastCall,
    lastCallAt: state.ai.lastCallAt,
    rally: {
      ...state.ai.rally,
      flightPoints: [...state.ai.rally.flightPoints],
      shotMix: { ...state.ai.rally.shotMix },
      shotLog: state.ai.rally.shotLog.map(shot => ({ ...shot }))
    },
    sceneHoldUntil: state.ai.sceneHoldUntil,
    frameStats: state.ai.frameStats,
    calibration: state.ai.calibration,
    calibrationQuality: state.ai.calibrationQuality,
    calibrationIssue: state.ai.calibrationIssue,
    autoScore: state.ai.autoScore,
    aiStatusText: els.aiStatus.textContent,
    aiStatusClass: els.aiStatus.className
  };

  const failures = [];
  let stationaryLightIgnored = false;
  let flickeringGlareIgnored = false;
  let singleFrameFlashHeld = false;
  let multiFrameAcquisitionValid = false;
  let movingBirdieDetected = false;
  let cameraMotionSuppressed = false;
  let uncertainCallHeld = false;
  let verifiedCallHeldForReview = false;
  let lineMarginDiagnosticsValid = false;
  let closeLineAutoScoreHeld = false;
  let weakFlightProofCallHeld = false;
  let smartCourtReadinessValid = false;
  let smartCourtGateBlocksAutoScore = false;
  let validationTrustGateValid = false;
  let validationSourceCoverageValid = false;
  let validationFrameEvidenceCoverageValid = false;
  let validationProofQualityCoverageValid = false;
  let validationTrackProofCoverageValid = false;
  let validationDiversityCoverageValid = false;
  let validationProofDossierValid = false;
  let onlineClipUrlFlowValid = false;
  let clipReviewControlsValid = false;
  let frameReviewVerdictValid = false;
  let frameSuggestionValidationValid = false;
  let validationSampleLogValid = false;
  let smartCourtWornConditionGateValid = false;
  let reviewDecisionScoringCorrect = false;
  let challengeReviewWorkflowValid = false;
  let rejectionAuditValid = false;
  let rejectionAuditSummaryValid = false;
  let callEvidencePackageValid = false;
  let trackerConfidenceBreakdownValid = false;
  let liveBirdieProofReadoutValid = false;
  let validationWorkflowValid = false;
  let falseTargetImmediateReleaseValid = false;
  let falseTargetCooldownPreventsRelatchValid = false;
  let validationRecommendationsValid = false;
  let validationConditionCoverageValid = false;
  let validationConditionTagWorkflowValid = false;
  let conditionSpecificSmartCourtGateValid = false;
  let validationMaskHotspotsValid = false;
  let validationHotspotSuppressionValid = false;
  let nearValidationHotspotBirdieStillDetected = false;
  let validationBirdieProfileLearningValid = false;
  let missedBirdieCorrectionLearningValid = false;
  let rejectionAuditSummary = null;
  let smoothedTrajectoryValid = false;
  let occlusionDoesNotCallLanding = false;
  let settledLandingAccepted = false;
  let unstableLandingRejected = false;
  let shotClassificationValid = false;
  let shotAnalyticsValid = false;
  let calibrationValidationValid = false;
  let venueMaskRoundTripValid = false;
  let persistentLightLearningValid = false;
  let distractionFeedbackValid = false;
  let venueDistractionPersistenceValid = false;
  let venueValidationHotspotPersistenceValid = false;
  let decoyIdentityValid = false;
  let ambiguousTargetHeld = false;
  let temporalGhostRejected = false;
  let temporalLandingHoldValid = false;
  let movingRoundGlareIgnored = false;
  let shuttleShapeWinsCompetition = false;
  let smoothBlobRejected = false;
  let corkSkirtContrastValid = false;
  let missingFeatherBirdieDetected = false;
  let ruffledFeatherBirdieDetected = false;
  let featherIntegritySignalValid = false;
  let shuttleConditionAdaptiveValid = false;
  let playerZonesDetected = false;
  let playerBodyRejected = false;
  let playerHitterAttributionValid = false;
  let playerGearRejected = false;
  let nearPlayerBirdieStillDetected = false;
  let racketSweepRejected = false;
  let postContactBirdieStillDetected = false;
  let courtLineGlintRejected = false;
  let nearLineBirdieStillDetected = false;
  let netTapeRejected = false;
  let nearNetBirdieStillDetected = false;
  let motionBlurredBirdieDetected = false;
  let uniformLightStreakRejected = false;
  let midFlightJumpRejected = false;
  let contactReversalAllowed = false;
  let focusedSearchCorridorValid = false;
  let searchCorridorFallbackValid = false;
  let offPathDistractorExcluded = false;
  let reacquisitionPathProofValid = false;
  let trajectoryShapeScoringValid = false;

  const diverseValidationPositions = [
    [0.22, 0.22],
    [0.48, 0.38],
    [0.74, 0.56],
    [0.35, 0.72],
    [0.62, 0.28],
    [0.82, 0.48],
    [0.18, 0.66],
    [0.55, 0.82]
  ];
  const realValidationSourceSequence = ["camera", "clip", "review"];
  const createRealValidationSample = (index, overrides = {}) => {
    const [displayX, displayY] = diverseValidationPositions[index % diverseValidationPositions.length];
    const baseCandidate = {
      displayX,
      displayY,
      courtX: displayX,
      courtY: displayY,
      confidence: 0.86,
      speed: 0.42,
      identityScore: 0.82,
      directionScore: 0.68,
      speedScore: 0.64,
      shuttleShapeScore: 0.72,
      corkSkirtContrastScore: 0.68,
      damagedFeatherScore: 0.08,
      featherIntegrityScore: 0.08,
      missingFeatherScore: 0.04,
      ruffledFeatherScore: 0.04,
      motionBlurScore: 0.64,
      acquisitionProofScore: 0.74,
      flightContinuityScore: 0.58,
      continuityScore: 0.62,
      avgWhite: 0.64,
      playerGearInfluence: 0.02,
      racketSweepInfluence: 0.01,
      courtLineInfluence: 0.02,
      netTapeInfluence: 0.01
    };
    const sample = {
      id: `real-validation-${index}`,
      label: "birdieTracked",
      sourceMode: realValidationSourceSequence[index % realValidationSourceSequence.length],
      matchTime: index * 4,
      videoTime: index * 4,
      ...overrides
    };
    sample.candidate = overrides.candidate === null
      ? null
      : { ...baseCandidate, ...(overrides.candidate || {}) };
    if (overrides.trackSegment !== null && sample.candidate) {
      const trackPoints = Array.from({ length: 5 }, (_, step) => {
        const trackX = clamp(displayX - 0.05 + step * 0.025);
        const trackY = clamp(displayY - 0.04 + step * 0.02);
        return {
          displayX: Number(trackX.toFixed(4)),
          displayY: Number(trackY.toFixed(4)),
          courtX: Number(trackX.toFixed(4)),
          courtY: Number(trackY.toFixed(4)),
          time: index * 400 + step * 35,
          speed: Number((0.22 + step * 0.03).toFixed(3))
        };
      });
      sample.trackSegment = overrides.trackSegment || {
        points: trackPoints,
        pointCount: trackPoints.length,
        duration: 140,
        distance: 0.128,
        peakSpeed: 0.34,
        continuityScore: 0.58,
        acquisitionProofScore: 0.74,
        motionQuality: 0.62,
        multiFrame: true
      };
    }
    if (overrides.thumbnail !== null) {
      sample.thumbnail = overrides.thumbnail || `data:image/jpeg;base64,selftest-frame-${index}`;
    }
    if (overrides.frameEvidence !== null) {
      sample.frameEvidence = overrides.frameEvidence || buildValidationFrameEvidence({
        thumbnail: sample.thumbnail,
        sourceMode: sample.sourceMode,
        sourceId: "self-test-validation",
        videoTime: sample.videoTime,
        matchTime: sample.matchTime,
        videoWidth: 640,
        videoHeight: 360,
        duration: 60
      });
    }
    return sample;
  };
  const createRealValidationSamples = (count = 8, mapper = () => ({})) => (
    Array.from({ length: count }, (_, index) => createRealValidationSample(index, mapper(index) || {}))
  );

  try {
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.birdieProfile = null;
    state.ai.learnedBrightMask = null;
    state.ai.learnedBrightWidth = 0;
    state.ai.learnedBrightHeight = 0;
    state.ai.distractionZones = [];
    state.ai.falseTargetCooldowns = [];
    state.ai.candidateStreak = 0;
    state.ai.missedFrames = 0;
    state.ai.calibration = [];

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.sceneHoldUntil = 0;
    resetPlayerTracking();
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame(), 1000);
    const lightOnly = detectShuttle(createSyntheticVisionFrame(), 1033);
    stationaryLightIgnored = lightOnly === null;
    if (!stationaryLightIgnored) failures.push("stationary light was selected");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.staticBrightMap = null;
    state.ai.staticBrightWidth = 0;
    state.ai.staticBrightHeight = 0;
    for (let frameIndex = 0; frameIndex < 12; frameIndex += 1) {
      detectShuttle(createSyntheticVisionFrame(), 1100 + frameIndex * 33);
    }
    const flickeringLight = detectShuttle(
      createSyntheticVisionFrame({ lightBrightness: 228 }),
      1500
    );
    flickeringGlareIgnored = flickeringLight === null;
    if (!flickeringGlareIgnored) failures.push("persistent flickering glare was selected");

    state.ai.lastCandidate = null;
    state.ai.birdieProfile = null;
    state.ai.acquisitionProof = createAcquisitionProofState();
    const weakFlash = {
      displayX: 0.42,
      displayY: 0.46,
      avgWhite: 0.55,
      avgBright: 236,
      avgDiff: 24,
      localContrast: 32,
      shuttleShapeScore: 0.28,
      corkSkirtContrastScore: 0.08,
      motionBlurScore: 0.04,
      identityScore: 0.42,
      continuityScore: 0.34,
      score: 45,
      time: 1600
    };
    const heldFlash = acquisitionProofDecision(weakFlash, 1600);
    singleFrameFlashHeld = Boolean(
      heldFlash === null &&
      state.ai.acquisitionProof.pending &&
      state.ai.acquisitionProof.rejectedFlashes === 0
    );
    const secondFlashWrongPath = acquisitionProofDecision({
      ...weakFlash,
      displayX: 0.82,
      displayY: 0.18,
      avgWhite: 0.54,
      avgBright: 238,
      time: 1633
    }, 1633);
    singleFrameFlashHeld = singleFrameFlashHeld && Boolean(
      secondFlashWrongPath === null &&
      state.ai.acquisitionProof.rejectedFlashes === 1
    );
    if (!singleFrameFlashHeld) failures.push("single-frame flash was not held pending acquisition proof");
    const firstBirdieProof = acquisitionProofDecision({
      ...weakFlash,
      displayX: 0.34,
      displayY: 0.56,
      avgWhite: 0.72,
      avgBright: 232,
      localContrast: 48,
      shuttleShapeScore: 0.32,
      corkSkirtContrastScore: 0.1,
      identityScore: 0.58,
      continuityScore: 0.4,
      time: 1700
    }, 1700);
    const provedBirdie = acquisitionProofDecision({
      ...weakFlash,
      displayX: 0.42,
      displayY: 0.52,
      avgWhite: 0.7,
      avgBright: 228,
      localContrast: 50,
      shuttleShapeScore: 0.33,
      corkSkirtContrastScore: 0.11,
      identityScore: 0.6,
      continuityScore: 0.44,
      time: 1733
    }, 1733);
    multiFrameAcquisitionValid = Boolean(
      firstBirdieProof === null &&
      provedBirdie &&
      provedBirdie.acquisitionProvedBy === "two-frame"
    );
    if (!multiFrameAcquisitionValid) failures.push("two-frame birdie acquisition proof did not accept a plausible track");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.acquisitionProof = createAcquisitionProofState();
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({ birdieX: 0.34, birdieY: 0.55 }), 2000);
    const movingBirdie = detectShuttle(
      createSyntheticVisionFrame({ birdieX: 0.55, birdieY: 0.48 }),
      2033
    );
    movingBirdieDetected = Boolean(
      movingBirdie &&
      Math.abs(movingBirdie.displayX - 0.55) < 0.08 &&
      Math.abs(movingBirdie.displayY - 0.48) < 0.1
    );
    if (!movingBirdieDetected) failures.push("moving birdie was not acquired");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false }), 2150);
    const movingRoundGlare = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      decoys: [{ x: 0.66, y: 0.42, radius: 3, color: [253, 253, 251] }]
    }), 2183);
    movingRoundGlareIgnored = movingRoundGlare === null;
    if (!movingRoundGlareIgnored) failures.push("round moving glare was mistaken for the birdie");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    resetPlayerTracking();
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false }), 2190);
    const smoothBlob = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      decoys: [{ x: 0.46, y: 0.52, radius: 2, color: [246, 246, 242] }]
    }), 2223);
    smoothBlobRejected = smoothBlob === null;
    if (!smoothBlobRejected) failures.push("smooth white blob lacked birdie texture but was selected");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    resetPlayerTracking();
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false, birdieX: 0.4, birdieY: 0.56 }), 2230);
    const texturedBirdie = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      birdieX: 0.48,
      birdieY: 0.52
    }), 2263);
    corkSkirtContrastValid = Boolean(
      texturedBirdie &&
      texturedBirdie.corkSkirtContrastScore >= 0.12 &&
      Math.abs(texturedBirdie.displayX - 0.48) < 0.07 &&
      Math.abs(texturedBirdie.displayY - 0.52) < 0.08
    );
    if (!corkSkirtContrastValid) failures.push("two-tone cork/skirt birdie texture was not recognized");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    state.ai.acquisitionProof = createAcquisitionProofState();
    resetPlayerTracking();
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      damagedBirdies: [{ x: 0.38, y: 0.57, missingFeathers: 2, ruffle: 0.25 }]
    }), 2268);
    const missingFeatherBirdie = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      damagedBirdies: [{ x: 0.49, y: 0.52, missingFeathers: 2, ruffle: 0.3 }]
    }), 2301);
    missingFeatherBirdieDetected = Boolean(
      missingFeatherBirdie &&
      Math.abs(missingFeatherBirdie.displayX - 0.49) < 0.08 &&
      Math.abs(missingFeatherBirdie.displayY - 0.52) < 0.09 &&
      missingFeatherBirdie.damagedFeatherScore >= 0.18 &&
      missingFeatherBirdie.missingFeatherScore >= 0.16 &&
      missingFeatherBirdie.corkSkirtContrastScore >= 0.12
    );
    if (!missingFeatherBirdieDetected) failures.push("birdie with missing feathers was not accepted as a shuttle");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    state.ai.acquisitionProof = createAcquisitionProofState();
    resetPlayerTracking();
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false, birdieX: 0.39, birdieY: 0.56 }), 2310);
    const cleanProfileBirdie = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      birdieX: 0.45,
      birdieY: 0.54
    }), 2343);
    if (cleanProfileBirdie) {
      state.ai.lastCandidate = cleanProfileBirdie;
      state.ai.trail = [
        { ...cleanProfileBirdie, displayX: 0.39, displayY: 0.56, courtX: 0.39, courtY: 0.56, time: 2310 },
        cleanProfileBirdie
      ];
      state.ai.trackQuality = 0.84;
      state.ai.candidateStreak = 3;
      state.ai.birdieProfile = {
        r: cleanProfileBirdie.avgR,
        g: cleanProfileBirdie.avgG,
        b: cleanProfileBirdie.avgB,
        brightness: cleanProfileBirdie.avgBright,
        saturation: cleanProfileBirdie.avgSaturation,
        whiteScore: cleanProfileBirdie.avgWhite,
        area: cleanProfileBirdie.count,
        shapeAsymmetry: cleanProfileBirdie.shapeAsymmetry,
        shapeDensity: cleanProfileBirdie.density
      };
      updateMotionModel();
    }
    const ruffledFeatherBirdie = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      damagedBirdies: [{ x: 0.51, y: 0.51, missingFeathers: 1, ruffle: 0.82 }]
    }), 2376);
    ruffledFeatherBirdieDetected = Boolean(
      ruffledFeatherBirdie &&
      Math.abs(ruffledFeatherBirdie.displayX - 0.51) < 0.09 &&
      Math.abs(ruffledFeatherBirdie.displayY - 0.51) < 0.09 &&
      ruffledFeatherBirdie.damagedFeatherScore >= 0.22 &&
      ruffledFeatherBirdie.ruffledFeatherScore >= 0.2 &&
      ruffledFeatherBirdie.identityScore >= 0.36
    );
    if (!ruffledFeatherBirdieDetected) failures.push("ruffled feather birdie was rejected after a clean birdie profile was learned");
    featherIntegritySignalValid = Boolean(
      missingFeatherBirdieDetected &&
      ruffledFeatherBirdieDetected &&
      missingFeatherBirdie.featherIntegrityScore === missingFeatherBirdie.damagedFeatherScore &&
      ruffledFeatherBirdie.featherIntegrityScore === ruffledFeatherBirdie.damagedFeatherScore &&
      missingFeatherBirdie.missingFeatherScore >= ruffledFeatherBirdie.missingFeatherScore * 0.72 &&
      ruffledFeatherBirdie.ruffledFeatherScore >= missingFeatherBirdie.ruffledFeatherScore * 0.72
    );
    if (!featherIntegritySignalValid) failures.push("feather integrity signals did not distinguish missing and ruffled shuttle evidence");

    state.ai.birdieProfile = {
      r: 247,
      g: 248,
      b: 238,
      brightness: 244,
      saturation: 0.04,
      whiteScore: 0.9,
      area: 10,
      shapeAsymmetry: 0.24,
      shapeDensity: 0.42,
      seedDisplayX: 0.5,
      seedDisplayY: 0.52,
      damagedFeatherAverage: 0,
      maxDamagedFeatherScore: 0,
      conditionSamples: 0,
      ruffledFrames: 0,
      shapeTolerance: 0.1
    };
    Array.from({ length: 12 }, (_, index) => 0.58 + (index % 3) * 0.04).forEach((score, index) => {
      updateBirdieProfileFromCandidate({
        avgR: 238,
        avgG: 240,
        avgB: 226,
        avgBright: 236,
        avgWhite: 0.78,
        avgSaturation: 0.06,
        avgDiff: 22 + index,
        appearance: 0.74,
        confidence: 0.82,
        damagedFeatherScore: score,
        shapeConfidence: 0.34,
        shapeAsymmetry: 0.42,
        shapeTaper: 0.36,
        density: 0.36,
        closeCandidate: false,
        count: 9
      });
    });
    const learnedCondition = shuttleConditionSummary(state.ai.birdieProfile, null);
    const wornSeed = createBirdieSeed(state.ai.birdieProfile);
    shuttleConditionAdaptiveValid = Boolean(
      state.ai.birdieProfile.conditionSamples === 12 &&
      state.ai.birdieProfile.ruffledFrames === 12 &&
      state.ai.birdieProfile.damagedFeatherAverage > 0.42 &&
      state.ai.birdieProfile.shapeTolerance > 0.24 &&
      learnedCondition.label === "Worn/ruffled" &&
      wornSeed?.damagedFeatherScore > 0.42
    );
    if (!shuttleConditionAdaptiveValid) failures.push("shuttle condition profile did not adapt to repeated ruffled-feather detections");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.birdieProfile = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    resetPlayerTracking();
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false }), 2210);
    const playerBodyCandidate = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      players: [{ x: 0.52, y: 0.78, width: 0.22, height: 0.28, color: [242, 244, 232] }]
    }), 2243);
    const nearTeam = teamForCourtSide(0.78);
    const nearPlayerZone = state.ai.players.zones[nearTeam];
    playerZonesDetected = Boolean(
      nearPlayerZone &&
      nearPlayerZone.confidence >= 0.35 &&
      nearPlayerZone.displayY > 0.58 &&
      nearPlayerZone.motionPixels > 40
    );
    playerBodyRejected = playerBodyCandidate === null;
    const playerAttributedTeam = teamForShotOrigin({ courtX: 0.52, courtY: 0.78 });
    playerHitterAttributionValid = Boolean(
      playerAttributedTeam === nearTeam &&
      state.ai.players.lastAttribution.source === "player-zone" &&
      state.ai.players.lastAttribution.confidence >= 0.35
    );
    if (!playerZonesDetected) failures.push("large player motion did not create a player zone");
    if (!playerBodyRejected) failures.push("moving player body was mistaken for the birdie");
    if (!playerHitterAttributionValid) failures.push("shot hitter attribution did not use the player zone");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    resetPlayerTracking();
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    const gearTeam = teamForCourtSide(0.8);
    state.ai.players.zones[gearTeam] = {
      ...state.ai.players.zones[gearTeam],
      team: gearTeam,
      confidence: 0.8,
      motionPixels: 105,
      displayX: 0.55,
      displayY: 0.78,
      courtX: 0.55,
      courtY: 0.78,
      radiusX: 0.2,
      radiusY: 0.2,
      lastUpdatedAt: 2260
    };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false }), 2260);
    const playerGearCandidate = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      decoys: [{ x: 0.58, y: 0.8, radius: 2, color: [247, 248, 242] }]
    }), 2293);
    playerGearRejected = playerGearCandidate === null;
    if (!playerGearRejected) failures.push("small white player gear was mistaken for the birdie");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    resetPlayerTracking();
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    state.ai.players.zones[gearTeam] = {
      ...state.ai.players.zones[gearTeam],
      team: gearTeam,
      confidence: 0.8,
      motionPixels: 105,
      displayX: 0.55,
      displayY: 0.78,
      courtX: 0.55,
      courtY: 0.78,
      radiusX: 0.2,
      radiusY: 0.2,
      lastUpdatedAt: 2298
    };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false }), 2298);
    state.ai.lastCandidate = {
      displayX: 0.44,
      displayY: 0.74,
      courtX: 0.44,
      courtY: 0.74,
      confidence: 0.9,
      speed: 0.92,
      time: 2298
    };
    state.ai.trail = [
      { displayX: 0.36, displayY: 0.79, courtX: 0.36, courtY: 0.79, confidence: 0.84, speed: 0.86, time: 2232 },
      { displayX: 0.4, displayY: 0.765, courtX: 0.4, courtY: 0.765, confidence: 0.87, speed: 0.9, time: 2265 },
      state.ai.lastCandidate
    ];
    state.ai.trackQuality = 0.86;
    state.ai.candidateStreak = 4;
    updateMotionModel();
    const nearPlayerBirdie = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      birdieX: 0.5,
      birdieY: 0.71,
      decoys: [{ x: 0.58, y: 0.8, radius: 2, color: [247, 248, 242] }]
    }), 2331);
    nearPlayerBirdieStillDetected = Boolean(
      nearPlayerBirdie &&
      Math.abs(nearPlayerBirdie.displayX - 0.5) < 0.08 &&
      Math.abs(nearPlayerBirdie.displayY - 0.71) < 0.08 &&
      nearPlayerBirdie.playerGearInfluence < 0.55
    );
    if (!nearPlayerBirdieStillDetected) failures.push("real birdie near player gear was over-suppressed");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    resetPlayerTracking();
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    const racketTeam = teamForCourtSide(0.76);
    state.ai.players.zones[racketTeam] = {
      ...state.ai.players.zones[racketTeam],
      team: racketTeam,
      confidence: 0.78,
      motionPixels: 120,
      displayX: 0.54,
      displayY: 0.76,
      courtX: 0.54,
      courtY: 0.76,
      radiusX: 0.2,
      radiusY: 0.2,
      lastUpdatedAt: 2300
    };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false }), 2300);
    const racketSweepOnly = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      racketStreaks: [{
        fromX: 0.44,
        fromY: 0.78,
        toX: 0.68,
        toY: 0.69,
        radius: 0.012,
        color: [238, 244, 234]
      }]
    }), 2333);
    racketSweepRejected = racketSweepOnly === null;
    if (!racketSweepRejected) failures.push("bright racket sweep was mistaken for the birdie");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    resetPlayerTracking();
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    state.ai.players.zones[racketTeam] = {
      ...state.ai.players.zones[racketTeam],
      team: racketTeam,
      confidence: 0.78,
      motionPixels: 120,
      displayX: 0.54,
      displayY: 0.76,
      courtX: 0.54,
      courtY: 0.76,
      radiusX: 0.2,
      radiusY: 0.2,
      lastUpdatedAt: 2360
    };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false }), 2360);
    state.ai.lastCandidate = {
      displayX: 0.45,
      displayY: 0.72,
      courtX: 0.45,
      courtY: 0.72,
      confidence: 0.9,
      speed: 1.05,
      time: 2360
    };
    state.ai.trail = [
      { displayX: 0.37, displayY: 0.78, courtX: 0.37, courtY: 0.78, confidence: 0.84, speed: 0.96, time: 2294 },
      { displayX: 0.41, displayY: 0.75, courtX: 0.41, courtY: 0.75, confidence: 0.87, speed: 1.02, time: 2327 },
      state.ai.lastCandidate
    ];
    state.ai.trackQuality = 0.86;
    state.ai.candidateStreak = 4;
    updateMotionModel();
    const postContactBirdie = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      birdieX: 0.51,
      birdieY: 0.68,
      racketStreaks: [{
        fromX: 0.58,
        fromY: 0.78,
        toX: 0.72,
        toY: 0.69,
        radius: 0.012,
        color: [238, 244, 234]
      }]
    }), 2393);
    postContactBirdieStillDetected = Boolean(
      postContactBirdie &&
      Math.abs(postContactBirdie.displayX - 0.51) < 0.08 &&
      Math.abs(postContactBirdie.displayY - 0.68) < 0.08 &&
      postContactBirdie.racketSweepInfluence < 0.5
    );
    if (!postContactBirdieStillDetected) failures.push("real birdie after racket contact was over-suppressed");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    resetPlayerTracking();
    state.ai.calibration = [];
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false }), 2248);
    const lineGlint = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      lineGlints: [{
        x: singlesSideline,
        y: 0.56,
        width: 0.012,
        height: 0.11,
        color: [248, 248, 240]
      }]
    }), 2281);
    courtLineGlintRejected = lineGlint === null;
    if (!courtLineGlintRejected) failures.push("white court-line tape was mistaken for the birdie");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    resetPlayerTracking();
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false }), 2290);
    const nearLineBirdie = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      birdieX: singlesSideline + 0.018,
      birdieY: 0.56
    }), 2323);
    nearLineBirdieStillDetected = Boolean(
      nearLineBirdie &&
      Math.abs(nearLineBirdie.displayX - (singlesSideline + 0.018)) < 0.06 &&
      Math.abs(nearLineBirdie.displayY - 0.56) < 0.08
    );
    if (!nearLineBirdieStillDetected) failures.push("real birdie near a court line was over-suppressed");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    resetPlayerTracking();
    state.ai.calibration = [];
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false }), 2328);
    const netTapeOnly = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      lineGlints: [{
        x: 0.34,
        y: center,
        width: 0.2,
        height: 0.012,
        color: [250, 250, 244]
      }]
    }), 2361);
    netTapeRejected = netTapeOnly === null;
    if (!netTapeRejected) failures.push("white net tape was mistaken for the birdie");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    resetPlayerTracking();
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    const staticNetTape = {
      x: 0.56,
      y: center,
      width: 0.2,
      height: 0.012,
      color: [250, 250, 244]
    };
    detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      lineGlints: [staticNetTape]
    }), 2368);
    const nearNetBirdie = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      lineGlints: [staticNetTape],
      birdieX: 0.56,
      birdieY: center + 0.024
    }), 2401);
    nearNetBirdieStillDetected = Boolean(
      nearNetBirdie &&
      Math.abs(nearNetBirdie.displayX - 0.56) < 0.07 &&
      Math.abs(nearNetBirdie.displayY - (center + 0.024)) < 0.08
    );
    if (!nearNetBirdieStillDetected) failures.push("real birdie near the net tape was over-suppressed");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    resetPlayerTracking();
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false }), 2330);
    const uniformLightStreak = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      lightStreaks: [{
        fromX: 0.28,
        fromY: 0.26,
        toX: 0.43,
        toY: 0.3,
        radius: 0.016,
        color: [253, 253, 248]
      }]
    }), 2363);
    uniformLightStreakRejected = uniformLightStreak === null;
    if (!uniformLightStreakRejected) failures.push("uniform moving light streak was mistaken for shuttle blur");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.staticBrightMap = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    resetPlayerTracking();
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false }), 2370);
    state.ai.lastCandidate = {
      displayX: 0.42,
      displayY: 0.56,
      courtX: 0.42,
      courtY: 0.56,
      confidence: 0.9,
      speed: 1.1,
      time: 2370
    };
    state.ai.trail = [
      { displayX: 0.34, displayY: 0.6, courtX: 0.34, courtY: 0.6, confidence: 0.84, speed: 1.0, time: 2304 },
      { displayX: 0.38, displayY: 0.58, courtX: 0.38, courtY: 0.58, confidence: 0.87, speed: 1.05, time: 2337 },
      state.ai.lastCandidate
    ];
    state.ai.trackQuality = 0.86;
    state.ai.candidateStreak = 4;
    updateMotionModel();
    const blurredBirdie = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      birdieStreaks: [{
        fromX: 0.44,
        fromY: 0.55,
        toX: 0.51,
        toY: 0.515,
        radius: 0.016
      }]
    }), 2403);
    motionBlurredBirdieDetected = Boolean(
      blurredBirdie &&
      Math.abs(blurredBirdie.displayX - 0.47) < 0.09 &&
      Math.abs(blurredBirdie.displayY - 0.535) < 0.08 &&
      blurredBirdie.motionBlurScore >= 0.12 &&
      blurredBirdie.elongation > 1.7
    );
    if (!motionBlurredBirdieDetected) failures.push("motion-blurred shuttle was not tracked as a birdie");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    resetPlayerTracking();
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false }), 2250);
    const shapeWinner = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      birdieX: 0.42,
      birdieY: 0.56,
      decoys: [{ x: 0.68, y: 0.42, radius: 3, color: [253, 253, 251] }]
    }), 2283);
    shuttleShapeWinsCompetition = Boolean(
      shapeWinner &&
      Math.abs(shapeWinner.displayX - 0.42) < 0.06 &&
      Math.abs(shapeWinner.displayY - 0.56) < 0.08 &&
      shapeWinner.shapeConfidence >= 0.24 &&
      shapeWinner.shuttleShapeScore > 0.18
    );
    if (!shuttleShapeWinsCompetition) failures.push("shuttle silhouette did not beat a moving round glare");

    const temporalForeground = temporalMotionDifference(242, 48, 52);
    const temporalGhost = temporalMotionDifference(52, 242, 52);
    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({ birdieX: null, birdieY: null }), 2500);
    detectShuttle(createSyntheticVisionFrame({ birdieX: 0.32, birdieY: 0.56 }), 2533);
    const ghostResistantBirdie = detectShuttle(
      createSyntheticVisionFrame({ birdieX: 0.52, birdieY: 0.49 }),
      2566
    );
    temporalGhostRejected = Boolean(
      temporalForeground > 170 &&
      temporalGhost === 0 &&
      ghostResistantBirdie &&
      Math.abs(ghostResistantBirdie.displayX - 0.52) < 0.07 &&
      Math.abs(ghostResistantBirdie.displayY - 0.49) < 0.08 &&
      state.ai.frameStats.temporalReady &&
      state.ai.frameStats.ghostRatio > 0
    );
    if (!temporalGhostRejected) failures.push("three-frame motion did not reject the birdie's previous-position ghost");

    if (ghostResistantBirdie) {
      state.ai.lastCandidate = ghostResistantBirdie;
      state.ai.trail = [
        {
          ...ghostResistantBirdie,
          displayX: 0.48,
          courtX: 0.48,
          time: 2533
        },
        ghostResistantBirdie
      ];
      state.ai.motionModel = createMotionModel();
      state.ai.trackQuality = 0.86;
      state.ai.candidateStreak = 4;
      state.ai.wasMoving = true;
      state.ai.identity = createIdentityState();
      state.ai.identity.confidence = 0.82;
      state.ai.birdieProfile = {
        r: ghostResistantBirdie.avgR,
        g: ghostResistantBirdie.avgG,
        b: ghostResistantBirdie.avgB,
        brightness: ghostResistantBirdie.avgBright,
        saturation: ghostResistantBirdie.avgSaturation,
        whiteScore: ghostResistantBirdie.avgWhite,
        area: ghostResistantBirdie.count
      };
      updateMotionModel();
      const heldLandingBirdie = detectShuttle(
        createSyntheticVisionFrame({ birdieX: 0.52, birdieY: 0.49 }),
        2599
      );
      temporalLandingHoldValid = Boolean(
        heldLandingBirdie &&
        Math.abs(heldLandingBirdie.displayX - 0.52) < 0.06 &&
        heldLandingBirdie.identityScore >= 0.45
      );
    }
    if (!temporalLandingHoldValid) failures.push("three-frame filtering erased a settled tracked birdie");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({ exposure: 0 }), 3000);
    const cameraShift = detectShuttle(createSyntheticVisionFrame({ exposure: 68 }), 3033);
    cameraMotionSuppressed = cameraShift === null && !state.ai.frameStats.stable;
    if (!cameraMotionSuppressed) failures.push("whole-scene change was not suppressed");

    state.ai.trail = [
      { displayX: 0.3, displayY: 0.58, time: 4000, confidence: 0.86 },
      { displayX: 0.35, displayY: 0.55, time: 4033, confidence: 0.89 },
      { displayX: 0.4, displayY: 0.52, time: 4066, confidence: 0.92 }
    ];
    state.ai.lastCandidate = state.ai.trail[state.ai.trail.length - 1];
    state.ai.motionModel = createMotionModel();
    state.ai.trackQuality = 0.84;
    state.ai.missedFrames = 1;
    updateMotionModel();
    const predictedBirdie = predictBirdiePosition(4099);
    smoothedTrajectoryValid = Boolean(
      predictedBirdie &&
      predictedBirdie.displayX > 0.425 &&
      predictedBirdie.displayX < 0.49 &&
      predictedBirdie.displayY < 0.51 &&
      predictedBirdie.confidence >= 0.5
    );
    if (!smoothedTrajectoryValid) failures.push("smoothed trajectory prediction was invalid");

    const corridorStreak = state.ai.candidateStreak;
    const corridorMisses = state.ai.missedFrames;
    state.ai.candidateStreak = 4;
    state.ai.missedFrames = 0;
    const focusedCorridor = trackingSearchRegion(predictedBirdie);
    state.ai.missedFrames = 10;
    const widenedCorridor = trackingSearchRegion(predictBirdiePosition(4099));
    state.ai.missedFrames = 18;
    const fallbackCorridor = trackingSearchRegion(predictBirdiePosition(4099));
    focusedSearchCorridorValid = Boolean(
      focusedCorridor.mode === "focused" &&
      focusedCorridor.coverage < 0.34 &&
      pointInSearchRegion(predictedBirdie.displayX, predictedBirdie.displayY, focusedCorridor) &&
      !pointInSearchRegion(0.92, 0.08, focusedCorridor)
    );
    searchCorridorFallbackValid = Boolean(
      widenedCorridor.mode === "widening" &&
      widenedCorridor.radius > focusedCorridor.radius &&
      widenedCorridor.coverage > focusedCorridor.coverage &&
      fallbackCorridor.mode === "full"
    );
    state.ai.candidateStreak = corridorStreak;
    state.ai.missedFrames = corridorMisses;
    if (!focusedSearchCorridorValid) failures.push("stable birdie track did not create a focused search corridor");
    if (!searchCorridorFallbackValid) failures.push("search corridor did not widen and fall back during occlusion");

    state.ai.candidateStreak = 5;
    state.ai.missedFrames = 0;
    state.ai.motionModel.confidence = 0.76;
    const smoothTrajectorySamples = [
      { displayX: 0.28, displayY: 0.62, courtX: 0.28, courtY: 0.62, time: 5000, confidence: 0.82 },
      { displayX: 0.34, displayY: 0.58, courtX: 0.34, courtY: 0.58, time: 5033, confidence: 0.84 },
      { displayX: 0.4, displayY: 0.545, courtX: 0.4, courtY: 0.545, time: 5066, confidence: 0.86 },
      { displayX: 0.46, displayY: 0.515, courtX: 0.46, courtY: 0.515, time: 5099, confidence: 0.88 }
    ];
    const smoothTrajectory = trajectoryShapeMetrics(
      { displayX: 0.52, displayY: 0.492, courtX: 0.52, courtY: 0.492, time: 5132, confidence: 0.9 },
      {
        samples: smoothTrajectorySamples,
        flightContinuity: { contactOverride: false }
      }
    );
    const zigZagTrajectory = trajectoryShapeMetrics(
      { displayX: 0.52, displayY: 0.66, courtX: 0.52, courtY: 0.66, time: 5132, confidence: 0.4 },
      {
        samples: [
          { displayX: 0.28, displayY: 0.62, courtX: 0.28, courtY: 0.62, time: 5000, confidence: 0.62 },
          { displayX: 0.34, displayY: 0.48, courtX: 0.34, courtY: 0.48, time: 5033, confidence: 0.58 },
          { displayX: 0.4, displayY: 0.65, courtX: 0.4, courtY: 0.65, time: 5066, confidence: 0.54 },
          { displayX: 0.46, displayY: 0.46, courtX: 0.46, courtY: 0.46, time: 5099, confidence: 0.5 }
        ],
        flightContinuity: { contactOverride: false }
      }
    );
    trajectoryShapeScoringValid = Boolean(
      smoothTrajectory.score >= 0.62 &&
      smoothTrajectory.jitter <= 0.18 &&
      !smoothTrajectory.reject &&
      zigZagTrajectory.score < 0.3 &&
      zigZagTrajectory.jitter >= 0.58 &&
      zigZagTrajectory.reject
    );
    if (!trajectoryShapeScoringValid) failures.push("trajectory shape scoring did not separate smooth shuttle flight from zig-zag bright motion");

    const callBeforeOcclusion = state.ai.lastCall;
    state.ai.wasMoving = true;
    state.ai.maxSpeed = 0.62;
    state.ai.stableSince = 0;
    state.ai.missedFrames = 8;
    handleCandidate(null, 4132);
    occlusionDoesNotCallLanding = state.ai.lastCall === callBeforeOcclusion;
    if (!occlusionDoesNotCallLanding) failures.push("temporary occlusion was mistaken for a landing");

    state.ai.wasMoving = true;
    state.ai.maxSpeed = 0.62;
    state.ai.trackQuality = 0.84;
    state.ai.stableSince = 5000;
    state.ai.trail = [
      { courtX: 0.5, courtY: 0.76, speed: 0.05, time: 5000 },
      { courtX: 0.504, courtY: 0.758, speed: 0.04, time: 5110 },
      { courtX: 0.498, courtY: 0.762, speed: 0.05, time: 5220 },
      { courtX: 0.502, courtY: 0.759, speed: 0.03, time: 5330 },
      { courtX: 0.499, courtY: 0.761, speed: 0.04, time: 5440 },
      { courtX: 0.501, courtY: 0.76, speed: 0.03, time: 5550 }
    ];
    const settledCandidate = {
      courtX: 0.5,
      courtY: 0.76,
      speed: 0.03,
      confidence: 0.9,
      time: 5660
    };
    settledLandingAccepted = shouldDeclareTrackedLanding(settledCandidate, 5660);
    if (!settledLandingAccepted) failures.push("settled landing evidence was rejected");

    state.ai.trail = [
      { courtX: 0.4, courtY: 0.64, speed: 0.07, time: 6000 },
      { courtX: 0.54, courtY: 0.72, speed: 0.05, time: 6110 },
      { courtX: 0.42, courtY: 0.81, speed: 0.06, time: 6220 },
      { courtX: 0.57, courtY: 0.69, speed: 0.04, time: 6330 },
      { courtX: 0.44, courtY: 0.8, speed: 0.05, time: 6440 },
      { courtX: 0.56, courtY: 0.7, speed: 0.04, time: 6550 }
    ];
    state.ai.stableSince = 6000;
    const unstableCandidate = {
      courtX: 0.43,
      courtY: 0.79,
      speed: 0.03,
      confidence: 0.9,
      time: 6660
    };
    unstableLandingRejected = !shouldDeclareTrackedLanding(unstableCandidate, 6660);
    if (!unstableLandingRejected) failures.push("unstable track was accepted as a landing");

    state.ai.trackQuality = 0.88;
    const syntheticSmash = classifyShotFlight([
      { courtX: 0.45, courtY: 0.2, speed: 0.5, time: 7000 },
      { courtX: 0.47, courtY: 0.3, speed: 1.5, time: 7060 },
      { courtX: 0.49, courtY: 0.4, speed: 1.3, time: 7120 }
    ], { courtX: 0.5, courtY: 0.51, speed: 1.1, time: 7180 }, 2);
    const syntheticNet = classifyShotFlight([
      { courtX: 0.51, courtY: 0.62, speed: 0.32, time: 7300 },
      { courtX: 0.5, courtY: 0.57, speed: 0.3, time: 7370 },
      { courtX: 0.5, courtY: 0.53, speed: 0.28, time: 7440 }
    ], { courtX: 0.5, courtY: 0.49, speed: 0.27, time: 7510 }, 3);
    shotClassificationValid =
      syntheticSmash.type === "Smash" &&
      syntheticSmash.confidence >= 0.55 &&
      syntheticNet.type === "Net" &&
      syntheticNet.confidence >= 0.55;
    if (!shotClassificationValid) {
      failures.push(
        `badminton shot classification was invalid (${syntheticSmash.type} ${syntheticSmash.confidence.toFixed(2)}, ${syntheticNet.type} ${syntheticNet.confidence.toFixed(2)})`
      );
    }
    const syntheticShotSummary = summarizeShotEvents([
      { shotType: "Smash", hitter: 0, peakSpeed: 1.5 },
      { shotType: "Net", hitter: 1, peakSpeed: 0.34 },
      { shotType: "Smash", hitter: 0, peakSpeed: 1.32 }
    ]);
    state.ai.rally = {
      shots: 2,
      startedAt: 0,
      lastCrossingAt: 0,
      peakSpeed: 1.5,
      flightPoints: [],
      lastContactAt: 0,
      shotMix: { Smash: 1, Net: 1 },
      shotLog: [
        { number: 1, type: "Smash" },
        { number: 2, type: "Net" }
      ]
    };
    const syntheticRallySummary = finishCurrentRally();
    shotAnalyticsValid =
      syntheticShotSummary.topType === "Smash" &&
      syntheticShotSummary.fastest === 1.5 &&
      syntheticShotSummary.byPlayer[0].total === 2 &&
      syntheticRallySummary.shots === 2 &&
      syntheticRallySummary.shotMix.Smash === 1 &&
      syntheticRallySummary.shotsDetail.length === 2;
    if (!shotAnalyticsValid) failures.push("shot or rally analytics aggregation was invalid");

    const validCalibration = calibrationAssessment([
      { x: 0.16, y: 0.12 },
      { x: 0.84, y: 0.14 },
      { x: 0.93, y: 0.9 },
      { x: 0.08, y: 0.88 }
    ]);
    const crossedCalibration = calibrationAssessment([
      { x: 0.16, y: 0.12 },
      { x: 0.93, y: 0.9 },
      { x: 0.84, y: 0.14 },
      { x: 0.08, y: 0.88 }
    ]);
    calibrationValidationValid =
      validCalibration.valid &&
      validCalibration.quality >= 42 &&
      !crossedCalibration.valid;
    if (!calibrationValidationValid) failures.push("court calibration validation was invalid");

    const sourceMask = new Uint8Array(32);
    sourceMask.fill(1, 3, 8);
    sourceMask.fill(1, 15, 19);
    sourceMask[29] = 1;
    const decodedMask = decodeBinaryMask(encodeBinaryMask(sourceMask), sourceMask.length);
    venueMaskRoundTripValid = sourceMask.every((value, index) => value === decodedMask[index]);
    if (!venueMaskRoundTripValid) failures.push("learned light mask could not be saved and restored");

    const learningCounts = new Uint8Array(25);
    learningCounts[12] = 16;
    learningCounts[2] = 5;
    const learnedMask = buildLearnedLightMask(learningCounts, 5, 5, 18);
    persistentLightLearningValid =
      learnedMask[12] === 1 &&
      learnedMask[11] === 1 &&
      learnedMask[13] === 1 &&
      learnedMask[7] === 1 &&
      learnedMask[17] === 1 &&
      learnedMask[2] === 0;
    if (!persistentLightLearningValid) failures.push("fixed-light learning threshold or dilation was invalid");

    state.ai.distractionZones = sanitizeDistractionZones([
      { x: 0.24, y: 0.18, radius: 0.055, label: "Ceiling light" }
    ]);
    distractionFeedbackValid =
      shouldSuppressDistraction(0.24, 0.18, 0.2, false) &&
      !shouldSuppressDistraction(0.24, 0.18, 0.2, true) &&
      !shouldSuppressDistraction(0.24, 0.18, 0.72, false) &&
      !shouldSuppressDistraction(0.6, 0.6, 0.2, false) &&
      sanitizeDistractionZones([
        { x: -1, y: 2, radius: 0.4, label: "Clamped" }
      ])[0].radius === 0.12;
    if (!distractionFeedbackValid) failures.push("manual distraction feedback suppressed a predicted or fast birdie");

    state.ai.calibration = [
      { x: 0.16, y: 0.12 },
      { x: 0.84, y: 0.14 },
      { x: 0.93, y: 0.9 },
      { x: 0.08, y: 0.88 }
    ];
    state.ai.calibrationQuality = calibrationAssessment(state.ai.calibration);
    const venueWithDistraction = venueSetupRecord();
    venueDistractionPersistenceValid =
      venueWithDistraction?.distractionZones?.length === 1 &&
      venueWithDistraction.distractionZones[0].label === "Ceiling light";
    if (!venueDistractionPersistenceValid) failures.push("venue profile did not preserve distraction feedback");

    state.ai.validation = createValidationState();
    state.ai.venue.validationHotspots = [];
    state.ai.lastCandidate = {
      displayX: 0.32,
      displayY: 0.22,
      courtX: 0.31,
      courtY: 0.23,
      confidence: 0.76,
      speed: 0.08,
      identityScore: 0.28,
      shuttleShapeScore: 0.18,
      corkSkirtContrastScore: 0.05,
      damagedFeatherScore: 0.03,
      motionBlurScore: 0.04,
      acquisitionProofScore: 0.22,
      flightContinuityScore: 0.18,
      playerGearInfluence: 0.02,
      racketSweepInfluence: 0.01,
      courtLineInfluence: 0.01,
      netTapeInfluence: 0.01
    };
    const venueFalseTargetA = recordValidationSample("falseLight", { allowNoVideo: true, capture: false });
    state.ai.lastCandidate = {
      ...state.ai.lastCandidate,
      displayX: 0.335,
      displayY: 0.228,
      courtX: 0.33,
      courtY: 0.24
    };
    const venueFalseTargetB = recordValidationSample("falseLight", { allowNoVideo: true, capture: false });
    const venueWithValidationHotspot = venueSetupRecord();
    const savedValidationHotspots = venueWithValidationHotspot?.validationHotspots || [];
    state.ai.validation = createValidationState();
    state.ai.venue.validationHotspots = sanitizeValidationHotspots(savedValidationHotspots);
    const restoredHotspotInfluence = validationHotspotInfluence(0.328, 0.224);
    const restoredHotspotReport = buildValidationReport();
    venueValidationHotspotPersistenceValid = Boolean(
      venueFalseTargetA &&
      venueFalseTargetB &&
      savedValidationHotspots.length === 1 &&
      state.ai.venue.validationHotspots.length === 1 &&
      validationFalseTargetHotspots().length === 1 &&
      restoredHotspotInfluence.influence > 0.7 &&
      restoredHotspotInfluence.hotspot?.saved &&
      restoredHotspotReport.venue.validationHotspots === 1 &&
      restoredHotspotReport.falseTargetHotspots?.[0]?.saved
    );
    if (!venueValidationHotspotPersistenceValid) failures.push("venue profile did not preserve validated false-target hotspot memory");
    state.ai.validation = createValidationState();
    state.ai.venue.validationHotspots = [];
    state.ai.calibration = [];
    state.ai.calibrationQuality = null;

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.staticBrightMap = null;
    state.ai.lastCandidate = {
      displayX: 0.4,
      displayY: 0.55,
      courtX: 0.4,
      courtY: 0.55,
      confidence: 0.9,
      speed: 0.8,
      time: 8000
    };
    state.ai.trail = [
      {
        displayX: 0.32,
        displayY: 0.58,
        courtX: 0.32,
        courtY: 0.58,
        confidence: 0.88,
        speed: 0.7,
        time: 7967
      },
      state.ai.lastCandidate
    ];
    state.ai.trackQuality = 0.86;
    state.ai.candidateStreak = 4;
    state.ai.missedFrames = 0;
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    updateMotionModel();
    detectShuttle(createSyntheticVisionFrame({
      birdieX: 0.4,
      birdieY: 0.55,
      decoys: [{ x: 0.72, y: 0.24, radius: 3 }]
    }), 8000);
    const identityWinner = detectShuttle(createSyntheticVisionFrame({
      birdieX: 0.48,
      birdieY: 0.52,
      decoys: [{ x: 0.72, y: 0.52, radius: 3 }]
    }), 8033);
    decoyIdentityValid = Boolean(
      identityWinner &&
      Math.abs(identityWinner.displayX - 0.48) < 0.06 &&
      Math.abs(identityWinner.displayY - 0.52) < 0.07 &&
      identityWinner.identityScore >= 0.48
    );
    offPathDistractorExcluded = Boolean(
      state.ai.searchRegion.mode === "focused" &&
      !pointInSearchRegion(0.72, 0.52, state.ai.searchRegion)
    );
    if (!decoyIdentityValid) failures.push("moving bright decoy stole the established birdie track");
    if (!offPathDistractorExcluded) failures.push("off-path moving distractor remained inside the focused search area");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.staticBrightMap = null;
    state.ai.birdieProfile = null;
    state.ai.lastCandidate = {
      displayX: 0.42,
      displayY: 0.56,
      courtX: 0.42,
      courtY: 0.56,
      confidence: 0.9,
      speed: 1.2,
      time: 9200
    };
    state.ai.trail = [
      { displayX: 0.34, displayY: 0.6, courtX: 0.34, courtY: 0.6, confidence: 0.86, speed: 1.0, time: 9134 },
      { displayX: 0.38, displayY: 0.58, courtX: 0.38, courtY: 0.58, confidence: 0.88, speed: 1.1, time: 9167 },
      state.ai.lastCandidate
    ];
    state.ai.trackQuality = 0.88;
    state.ai.candidateStreak = 5;
    state.ai.missedFrames = 6;
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    updateMotionModel();
    const recoveryPrediction = predictBirdiePosition(9299);
    const recoveryRegion = trackingSearchRegion(recoveryPrediction);
    const onPathRecoveryProof = reacquisitionProofMetrics({
      displayX: recoveryPrediction.displayX + 0.006,
      displayY: recoveryPrediction.displayY + 0.004,
      predicted: recoveryPrediction,
      searchRegion: recoveryRegion,
      identity: { identityScore: 0.72 },
      flightContinuity: { score: 0.74 },
      shuttleEvidence: 0.66,
      falseTargetRisk: 0.04
    });
    const offPathRecoveryProof = reacquisitionProofMetrics({
      displayX: recoveryPrediction.displayX + 0.24,
      displayY: recoveryPrediction.displayY + 0.16,
      predicted: recoveryPrediction,
      searchRegion: recoveryRegion,
      identity: { identityScore: 0.12 },
      flightContinuity: { score: 0.14 },
      shuttleEvidence: 0.18,
      falseTargetRisk: 0.74
    });
    detectShuttle(createSyntheticVisionFrame({ includeLight: false }), 9266);
    const reacquiredBirdie = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      birdieX: recoveryPrediction.displayX,
      birdieY: recoveryPrediction.displayY,
      decoys: [{ x: clamp(recoveryPrediction.displayX + 0.24), y: clamp(recoveryPrediction.displayY + 0.16), radius: 2 }]
    }), 9299);
    reacquisitionPathProofValid = Boolean(
      onPathRecoveryProof.required &&
      onPathRecoveryProof.score >= 0.6 &&
      !onPathRecoveryProof.reject &&
      offPathRecoveryProof.required &&
      offPathRecoveryProof.score < 0.36 &&
      offPathRecoveryProof.reject &&
      reacquiredBirdie &&
      reacquiredBirdie.reacquisitionRequired &&
      reacquiredBirdie.reacquisitionProofScore >= 0.48 &&
      Math.abs(reacquiredBirdie.displayX - recoveryPrediction.displayX) < 0.08 &&
      Math.abs(reacquiredBirdie.displayY - recoveryPrediction.displayY) < 0.08
    );
    if (!reacquisitionPathProofValid) failures.push("reacquisition proof did not prefer the predicted shuttle path after occlusion");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.staticBrightMap = null;
    state.ai.birdieProfile = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    resetPlayerTracking();
    state.ai.rally.lastContactAt = 0;
    state.ai.candidateStreak = 0;
    state.ai.missedFrames = 0;
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false }), 10066);
    state.ai.lastCandidate = {
      displayX: 0.44,
      displayY: 0.52,
      courtX: 0.44,
      courtY: 0.52,
      confidence: 0.9,
      speed: 1.55,
      time: 10066
    };
    state.ai.trail = [
      { displayX: 0.34, displayY: 0.58, courtX: 0.34, courtY: 0.58, confidence: 0.86, speed: 1.2, time: 10000 },
      { displayX: 0.39, displayY: 0.55, courtX: 0.39, courtY: 0.55, confidence: 0.88, speed: 1.3, time: 10033 },
      state.ai.lastCandidate
    ];
    state.ai.trackQuality = 0.88;
    state.ai.candidateStreak = 5;
    updateMotionModel();
    const abruptJumpPrediction = predictBirdiePosition(10099);
    const abruptJumpMetrics = flightContinuityMetrics(
      0.49,
      0.56,
      0.49,
      0.56,
      10099,
      abruptJumpPrediction
    );
    const abruptJumpCandidate = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      birdieX: 0.49,
      birdieY: 0.56
    }), 10099);
    midFlightJumpRejected = Boolean(
      abruptJumpMetrics.reject &&
      abruptJumpCandidate === null
    );
    if (!midFlightJumpRejected) failures.push("abrupt mid-flight bright target jump was not held");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.staticBrightMap = null;
    state.ai.birdieProfile = null;
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    resetPlayerTracking();
    state.ai.rally.lastContactAt = 0;
    state.ai.candidateStreak = 0;
    state.ai.missedFrames = 0;
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false }), 11066);
    state.ai.lastCandidate = {
      displayX: 0.52,
      displayY: 0.72,
      courtX: 0.52,
      courtY: 0.72,
      confidence: 0.9,
      speed: 1.0,
      time: 11066
    };
    state.ai.trail = [
      { displayX: 0.5, displayY: 0.66, courtX: 0.5, courtY: 0.66, confidence: 0.86, speed: 0.8, time: 11000 },
      { displayX: 0.51, displayY: 0.69, courtX: 0.51, courtY: 0.69, confidence: 0.88, speed: 0.9, time: 11033 },
      state.ai.lastCandidate
    ];
    state.ai.trackQuality = 0.88;
    state.ai.candidateStreak = 5;
    updateMotionModel();
    const contactPrediction = predictBirdiePosition(11099);
    const contactMetrics = flightContinuityMetrics(
      0.51,
      0.69,
      0.51,
      0.69,
      11099,
      contactPrediction
    );
    const contactCandidate = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      birdieX: 0.51,
      birdieY: 0.69
    }), 11099);
    contactReversalAllowed = Boolean(
      contactMetrics.contactOverride &&
      !contactMetrics.reject &&
      contactCandidate &&
      Math.abs(contactCandidate.displayX - 0.51) < 0.06 &&
      Math.abs(contactCandidate.displayY - 0.69) < 0.08
    );
    if (!contactReversalAllowed) failures.push("likely player-contact shuttle reversal was over-suppressed");

    state.ai.lastCandidate = {
      displayX: 0.5,
      displayY: 0.5,
      courtX: 0.5,
      courtY: 0.5,
      time: 9000
    };
    state.ai.candidateStreak = 4;
    state.ai.motionModel.confidence = 0.8;
    const ambiguousDecision = candidateCompetitionDecision(
      { displayX: 0.55, displayY: 0.48, score: 62, identityScore: 0.66 },
      { displayX: 0.7, displayY: 0.4, score: 59.5, identityScore: 0.62 },
      38
    );
    const clearDecision = candidateCompetitionDecision(
      { displayX: 0.55, displayY: 0.48, score: 62, identityScore: 0.86 },
      { displayX: 0.7, displayY: 0.4, score: 59.5, identityScore: 0.5 },
      38
    );
    ambiguousTargetHeld =
      ambiguousDecision.ambiguous &&
      ambiguousDecision.candidate === null &&
      !clearDecision.ambiguous &&
      clearDecision.candidate?.identityScore === 0.86;
    if (!ambiguousTargetHeld) failures.push("ambiguous targets were not held for another frame");

    state.ai.autoScore = true;
    state.mode = "singles";
    state.serveCheck = false;
    state.nearSide = true;
    const clearInsideLine = landingVerdict(0.5, 0.5);
    const closeInsideLine = landingVerdict(singlesSideline + 0.008, 0.5);
    const closeOutsideLine = landingVerdict(singlesSideline - 0.006, 0.5);
    lineMarginDiagnosticsValid = Boolean(
      clearInsideLine.isIn &&
      clearInsideLine.lineMargin > 0.3 &&
      closeInsideLine.isIn &&
      closeInsideLine.closeLine &&
      closeInsideLine.lineMargin > 0 &&
      closeInsideLine.nearestLine === "left sideline" &&
      !closeOutsideLine.isIn &&
      closeOutsideLine.closeLine &&
      closeOutsideLine.lineMargin < 0
    );
    if (!lineMarginDiagnosticsValid) failures.push("line-margin diagnostics did not identify close inside/outside calls");

    state.ai.calibration = [
      { x: 0.16, y: 0.12 },
      { x: 0.84, y: 0.14 },
      { x: 0.93, y: 0.9 },
      { x: 0.08, y: 0.88 }
    ];
    state.ai.calibrationQuality = calibrationAssessment(state.ai.calibration);
    state.ai.birdieProfile = {
      r: 247,
      g: 248,
      b: 238,
      brightness: 246,
      saturation: 0.04,
      whiteScore: 0.92,
      area: 12
    };
    state.ai.trackQuality = 0.86;
    state.ai.searchRegion = {
      mode: "focused",
      startX: 0.42,
      startY: 0.46,
      endX: 0.52,
      endY: 0.5,
      radius: 0.08,
      coverage: 0.18
    };
    state.ai.venue.learnedLightPixels = 22;
    state.ai.frameStats = {
      ...state.ai.frameStats,
      meanBrightness: 112,
      motionRatio: 0.02,
      strongMotionRatio: 0.01,
      stable: true,
      exposure: "Good",
      fps: 30,
      temporalReady: true,
      ghostRatio: 0,
      lastFrameAt: 9600,
      uiUpdatedAt: 0
    };
    state.ai.sceneHoldUntil = 0;
    const readySmartCourt = smartCourtReadiness();
    const unreadySearch = state.ai.searchRegion;
    state.ai.searchRegion = createFullSearchRegion();
    state.ai.frameStats.temporalReady = false;
    const notReadySmartCourt = smartCourtReadiness();
    state.ai.searchRegion = unreadySearch;
    state.ai.frameStats.temporalReady = true;
    smartCourtReadinessValid = Boolean(
      !readySmartCourt.canAutoScore &&
      readySmartCourt.score >= 74 &&
      readySmartCourt.issues.some(issue => issue.includes("validation")) &&
      !notReadySmartCourt.canAutoScore &&
      notReadySmartCourt.issues.some(issue => issue.includes("temporal")) &&
      notReadySmartCourt.issues.some(issue => issue.includes("focused"))
    );
    if (!smartCourtReadinessValid) failures.push("SmartCourt readiness did not distinguish ready and unsafe setups");

    const marginalCall = {
      confidence: 0.7,
      applied: false,
      source: "AI",
      evidence: { impact: "synthetic" },
      quality: {
        calibrated: true,
        stable: true,
        trackQuality: 0.82,
        trackPointCount: 5,
        flightContinuityScore: 0.62,
        trajectoryShapeScore: 0.64,
        acquisitionProofScore: 0.74,
        reacquisitionProofScore: 1,
        lineMargin: 0.07,
        lineMarginPercent: 7,
        closeLine: false
      }
    };
    uncertainCallHeld = !shouldAutoScoreCall(marginalCall) &&
      callReviewTier(marginalCall).key === "review";
    if (!uncertainCallHeld) failures.push("marginal call was not held for review");

    const closeLineCall = {
      confidence: 0.96,
      applied: false,
      source: "AI",
      evidence: { impact: "synthetic" },
      quality: {
        calibrated: true,
        stable: true,
        trackQuality: 0.9,
        trackPointCount: 5,
        flightContinuityScore: 0.68,
        trajectoryShapeScore: 0.68,
        acquisitionProofScore: 0.8,
        reacquisitionProofScore: 1,
        lineMargin: 0.008,
        lineMarginPercent: 0.8,
        nearestLine: "left sideline",
        closeLine: true
      }
    };
    closeLineAutoScoreHeld = !shouldAutoScoreCall(closeLineCall) &&
      callReviewTier(closeLineCall).key === "review" &&
      reviewReason(closeLineCall).includes("left sideline");
    if (!closeLineAutoScoreHeld) failures.push("close-line call was not held for review");

    const unreadyCall = {
      confidence: 0.96,
      applied: false,
      source: "AI",
      evidence: { impact: "synthetic" },
      quality: {
        calibrated: true,
        stable: true,
        trackQuality: 0.9,
        trackPointCount: 5,
        flightContinuityScore: 0.68,
        trajectoryShapeScore: 0.66,
        acquisitionProofScore: 0.8,
        reacquisitionProofScore: 1,
        lineMargin: 0.08,
        lineMarginPercent: 8,
        nearestLine: "near back line",
        closeLine: false,
        smartCourtReady: false,
        smartCourtScore: 58,
        smartCourtIssues: ["let temporal filter learn", "build a focused shuttle track"]
      }
    };
    smartCourtGateBlocksAutoScore = !shouldAutoScoreCall(unreadyCall) &&
      callReviewTier(unreadyCall).key === "review" &&
      reviewReason(unreadyCall).includes("SmartCourt");
    if (!smartCourtGateBlocksAutoScore) failures.push("SmartCourt readiness did not block unsafe auto-scoring");

    const verifiedCall = {
      confidence: 0.94,
      applied: false,
      source: "AI",
      evidence: { impact: "synthetic" },
      quality: {
        calibrated: true,
        stable: true,
        trackQuality: 0.86,
        trackPointCount: 5,
        flightContinuityScore: 0.68,
        trajectoryShapeScore: 0.66,
        acquisitionProofScore: 0.8,
        reacquisitionProofScore: 1,
        lineMargin: 0.08,
        lineMarginPercent: 8,
        nearestLine: "near back line",
        closeLine: false,
        smartCourtReady: true,
        smartCourtScore: readySmartCourt.score
      }
    };
    verifiedCallHeldForReview = !shouldAutoScoreCall(verifiedCall) &&
      callReviewTier(verifiedCall).key === "verified" &&
      reviewReason(verifiedCall).includes("Human review");
    if (!verifiedCallHeldForReview) failures.push("experimental-pass call did not stay behind human review");

    const weakFlightCall = {
      confidence: 0.95,
      applied: false,
      source: "AI",
      evidence: { impact: "synthetic" },
      quality: {
        calibrated: true,
        stable: true,
        trackQuality: 0.9,
        trackPointCount: 1,
        flightContinuityScore: 0.24,
        trajectoryShapeScore: 0.18,
        acquisitionProofScore: 0.2,
        reacquisitionProofScore: 0.22,
        lineMargin: 0.08,
        lineMarginPercent: 8,
        nearestLine: "near back line",
        closeLine: false,
        smartCourtReady: true,
        smartCourtScore: readySmartCourt.score
      }
    };
    weakFlightProofCallHeld = Boolean(
      !shouldAutoScoreCall(weakFlightCall) &&
      callReviewTier(weakFlightCall).key !== "verified" &&
      reviewReason(weakFlightCall).includes("flight proof")
    );
    if (!weakFlightProofCallHeld) failures.push("weak shuttle flight proof did not hold an otherwise confident call for review");

    state.ai.validation = {
      samples: [
        { label: "falseLight" },
        { label: "missedBirdie" },
        { label: "falseGear" }
      ],
      message: ""
    };
    const validationBlockedSmartCourt = smartCourtReadiness();
    const validationHeldCall = {
      confidence: 0.96,
      applied: false,
      source: "AI",
      evidence: { impact: "synthetic" },
      quality: {
        calibrated: true,
        stable: true,
        trackQuality: 0.9,
        lineMargin: 0.08,
        lineMarginPercent: 8,
        nearestLine: "near back line",
        closeLine: false,
        smartCourtReady: validationBlockedSmartCourt.canAutoScore,
        smartCourtScore: validationBlockedSmartCourt.score,
        smartCourtIssues: validationBlockedSmartCourt.issues,
        smartCourtChecks: validationBlockedSmartCourt.checks
      }
    };
    const validationHeldEvidence = buildCallEvidencePackage(validationHeldCall, {
      candidate: {
        identityScore: 0.82,
        shuttleShapeScore: 0.68,
        corkSkirtContrastScore: 0.62,
        damagedFeatherScore: 0.2,
        motionBlurScore: 0.4,
        acquisitionProofScore: 0.8,
        flightContinuityScore: 0.7
      }
    });
    state.ai.validation = {
      samples: createRealValidationSamples(8),
      message: ""
    };
    const validationTrustedSmartCourt = smartCourtReadiness();
    validationTrustGateValid = Boolean(
      !validationBlockedSmartCourt.canAutoScore &&
      validationBlockedSmartCourt.issues.some(issue => issue.includes("validation")) &&
      validationBlockedSmartCourt.checks.validationTrust.blocksAutoScore &&
      !shouldAutoScoreCall(validationHeldCall) &&
      callReviewTier(validationHeldCall).key === "review" &&
      reviewReason(validationHeldCall).includes("validation") &&
      validationHeldEvidence.gates.some(gate => (
        gate.label === "Validation trust" &&
        gate.status === "bad" &&
        gate.detail.includes("validation")
      )) &&
      validationTrustedSmartCourt.canAutoScore &&
      validationTrustedSmartCourt.checks.validationTrust.trusted
    );
    if (!validationTrustGateValid) failures.push("validation trust did not distinguish weak and complete evidence");

    const noVideoProofSamples = Array.from({ length: 8 }, () => ({
      label: "birdieTracked",
      sourceMode: "score"
    }));
    const realProofSamples = createRealValidationSamples(8, index => ({
      sourceMode: index < 3 ? "camera" : index < 6 ? "clip" : "review"
    }));
    const mixedSourceCoverage = validationSourceCoverage([
      { label: "birdieTracked", sourceMode: "clip" },
      { label: "birdieTracked", sourceMode: "review" },
      { label: "birdieTracked", sourceMode: "score" },
      { label: "missedBirdie" }
    ]);
    const noVideoTrust = validationTrustSummary(noVideoProofSamples);
    const realVideoTrust = validationTrustSummary(realProofSamples);
    const noVideoRecommendations = validationActionRecommendations(noVideoProofSamples);
    state.ai.validation = {
      samples: realProofSamples,
      message: ""
    };
    renderValidationLab();
    const realSourceReport = buildValidationReport();
    validationSourceCoverageValid = Boolean(
      mixedSourceCoverage.total === 4 &&
      mixedSourceCoverage.realSamples === 2 &&
      mixedSourceCoverage.nonVideoSamples === 2 &&
      mixedSourceCoverage.sourceModes.clip === 1 &&
      mixedSourceCoverage.sourceModes.review === 1 &&
      mixedSourceCoverage.sourceModes.score === 1 &&
      mixedSourceCoverage.sourceModes.unknown === 1 &&
      !validationSummary(noVideoProofSamples).realClipReady &&
      noVideoTrust.blocksAutoScore &&
      !noVideoTrust.trusted &&
      noVideoTrust.issues.some(issue => issue.includes("real camera")) &&
      noVideoRecommendations.some(item => item.key === "real-footage-samples") &&
      realVideoTrust.trusted &&
      realVideoTrust.sourceCoverage.realSourceReady &&
      realVideoTrust.sourceCoverage.realSamples === 8 &&
      realVideoTrust.frameEvidenceCoverage.frameEvidenceReady &&
      realVideoTrust.proofQualityCoverage.proofQualityReady &&
      realVideoTrust.trackProofCoverage.trackProofReady &&
      realSourceReport.sourceCoverage?.realSamples === 8 &&
      realSourceReport.frameEvidenceCoverage?.frameEvidenceReady &&
      realSourceReport.proofQualityCoverage?.proofQualityReady &&
      realSourceReport.trackProofCoverage?.trackProofReady &&
      realSourceReport.diversityCoverage?.rallyDiversityReady &&
      els.validationRealSamples?.textContent === "8/8" &&
      els.validationRealSamples?.className === "good" &&
      els.validationFrameEvidence?.textContent === "8/8" &&
      els.validationFrameEvidence?.className === "good" &&
      els.validationProofQuality?.textContent === "6/6" &&
      els.validationProofQuality?.className === "good" &&
      els.validationTrackProof?.textContent === "6/6" &&
      els.validationTrackProof?.className === "good" &&
      els.validationDiversity?.textContent === "3/3" &&
      els.validationDiversity?.className === "good"
    );
    if (!validationSourceCoverageValid) failures.push("validation source coverage did not require real camera/clip/review samples");

    const objectiveProofSamples = createRealValidationSamples(8, index => {
      if (index === 0) {
        return {
          id: "objective-missing-feather-proof",
          candidate: {
            damagedFeatherScore: 0.52,
            featherIntegrityScore: 0.52,
            missingFeatherScore: 0.38,
            ruffledFeatherScore: 0.06
          },
          birdieProfileRefinement: {
            condition: {
              label: "Worn/ruffled",
              score: 0.52,
              missingFeatherScore: 0.38,
              ruffledFeatherScore: 0.06
            }
          }
        };
      }
      if (index === 1) {
        return {
          id: "objective-ruffled-feather-proof",
          candidate: {
            damagedFeatherScore: 0.5,
            featherIntegrityScore: 0.5,
            missingFeatherScore: 0.05,
            ruffledFeatherScore: 0.36
          },
          birdieProfileRefinement: {
            condition: {
              label: "Worn/ruffled",
              score: 0.5,
              missingFeatherScore: 0.05,
              ruffledFeatherScore: 0.36
            }
          }
        };
      }
      return {};
    });
    const partialDossier = validationProofDossier(realProofSamples);
    const objectiveDossier = validationProofDossier(objectiveProofSamples);
    state.ai.validation = {
      samples: objectiveProofSamples,
      message: ""
    };
    renderValidationLab();
    const objectiveReport = buildValidationReport();
    validationProofDossierValid = Boolean(
      partialDossier.ready &&
      !partialDossier.objectiveReady &&
      !partialDossier.imperfectReady &&
      partialDossier.missingGates.includes("missing-feather-proof") &&
      partialDossier.missingGates.includes("ruffled-feather-proof") &&
      objectiveDossier.ready &&
      objectiveDossier.objectiveReady &&
      objectiveDossier.imperfectReady &&
      objectiveDossier.readyGates === objectiveDossier.totalGates &&
      objectiveReport.version === 8 &&
      objectiveReport.proofDossier?.objectiveReady &&
      objectiveReport.proofDossier?.readyGates === objectiveReport.proofDossier?.totalGates &&
      els.validationProofGates?.textContent === "8/8" &&
      els.validationProofGates?.className === "good"
    );
    if (!validationProofDossierValid) failures.push("validation proof dossier did not expose complete objective and imperfect-shuttle gates");

    const duplicateFrameEvidence = buildValidationFrameEvidence({
      thumbnail: "data:image/jpeg;base64,repeated-real-frame",
      sourceMode: "clip",
      sourceId: "self-test-duplicate-frame",
      videoTime: 4,
      matchTime: 4,
      videoWidth: 640,
      videoHeight: 360,
      duration: 60
    });
    const duplicateFrameSamples = createRealValidationSamples(8, () => ({
      thumbnail: "data:image/jpeg;base64,repeated-real-frame",
      frameEvidence: duplicateFrameEvidence
    }));
    const duplicateFrameCoverage = validationFrameEvidenceCoverage(duplicateFrameSamples);
    const duplicateFrameTrust = validationTrustSummary(duplicateFrameSamples);
    const duplicateFrameRecommendations = validationActionRecommendations(duplicateFrameSamples);
    validationFrameEvidenceCoverageValid = Boolean(
      !duplicateFrameCoverage.frameEvidenceReady &&
      duplicateFrameCoverage.frameEvidenceSamples === 8 &&
      duplicateFrameCoverage.distinctFrames === 1 &&
      validationDiversityCoverage(duplicateFrameSamples).rallyDiversityReady &&
      duplicateFrameTrust.blocksAutoScore &&
      !duplicateFrameTrust.trusted &&
      duplicateFrameTrust.issues.some(issue => issue.includes("distinct real frame")) &&
      duplicateFrameRecommendations.some(item => item.key === "frame-evidence") &&
      validationFrameEvidenceCoverage(realProofSamples).frameEvidenceReady &&
      realVideoTrust.trusted
    );
    if (!validationFrameEvidenceCoverageValid) failures.push("validation frame evidence did not reject duplicate real-frame samples");

    const weakProofSamples = createRealValidationSamples(8, () => ({
      candidate: {
        confidence: 0.66,
        speed: 0.08,
        identityScore: 0.14,
        directionScore: 0.12,
        speedScore: 0.16,
        shuttleShapeScore: 0.12,
        corkSkirtContrastScore: 0.04,
        damagedFeatherScore: 0.02,
        featherIntegrityScore: 0.02,
        missingFeatherScore: 0.01,
        ruffledFeatherScore: 0.01,
        motionBlurScore: 0.04,
        acquisitionProofScore: 0.12,
        flightContinuityScore: 0.16,
        continuityScore: 0.18,
        avgWhite: 0.78,
        validationHotspotInfluence: 0.74,
        validationHotspotBirdieOverride: false,
        playerGearInfluence: 0.38,
        racketSweepInfluence: 0.26,
        courtLineInfluence: 0.08,
        netTapeInfluence: 0.04
      }
    }));
    const weakProofCoverage = validationBirdieProofCoverage(weakProofSamples);
    const weakProofTrust = validationTrustSummary(weakProofSamples);
    const weakProofRecommendations = validationActionRecommendations(weakProofSamples);
    validationProofQualityCoverageValid = Boolean(
      !weakProofCoverage.proofQualityReady &&
      weakProofCoverage.strongProofSamples === 0 &&
      weakProofCoverage.riskyProofSamples >= 6 &&
      validationFrameEvidenceCoverage(weakProofSamples).frameEvidenceReady &&
      validationDiversityCoverage(weakProofSamples).rallyDiversityReady &&
      weakProofTrust.blocksAutoScore &&
      !weakProofTrust.trusted &&
      weakProofTrust.issues.some(issue => issue.includes("birdie-vs-light")) &&
      weakProofRecommendations.some(item => item.key === "proof-quality") &&
      validationBirdieProofCoverage(realProofSamples).proofQualityReady &&
      realVideoTrust.trusted
    );
    if (!validationProofQualityCoverageValid) failures.push("validation proof quality did not reject light-like real samples");

    const singleFrameTrackSamples = createRealValidationSamples(8, () => ({
      trackSegment: {
        points: [{ displayX: 0.5, displayY: 0.52, courtX: 0.5, courtY: 0.52, time: 0, speed: 0.02 }],
        pointCount: 1,
        duration: 0,
        distance: 0,
        peakSpeed: 0.02,
        continuityScore: 0.18,
        acquisitionProofScore: 0.16,
        motionQuality: 0.18,
        multiFrame: false
      }
    }));
    const singleFrameTrackCoverage = validationTrackProofCoverage(singleFrameTrackSamples);
    const singleFrameTrackTrust = validationTrustSummary(singleFrameTrackSamples);
    const singleFrameTrackRecommendations = validationActionRecommendations(singleFrameTrackSamples);
    validationTrackProofCoverageValid = Boolean(
      !singleFrameTrackCoverage.trackProofReady &&
      singleFrameTrackCoverage.multiFrameSamples === 0 &&
      validationFrameEvidenceCoverage(singleFrameTrackSamples).frameEvidenceReady &&
      validationBirdieProofCoverage(singleFrameTrackSamples).proofQualityReady &&
      validationDiversityCoverage(singleFrameTrackSamples).rallyDiversityReady &&
      singleFrameTrackTrust.blocksAutoScore &&
      !singleFrameTrackTrust.trusted &&
      singleFrameTrackTrust.issues.some(issue => issue.includes("multi-frame")) &&
      singleFrameTrackRecommendations.some(item => item.key === "track-proof") &&
      validationTrackProofCoverage(realProofSamples).trackProofReady &&
      realVideoTrust.trusted
    );
    if (!validationTrackProofCoverageValid) failures.push("validation track proof did not reject single-frame real samples");

    const clusteredRealSamples = Array.from({ length: 8 }, (_, index) => ({
      label: "birdieTracked",
      sourceMode: "clip",
      matchTime: index * 0.5,
      videoTime: index * 0.5,
      thumbnail: `data:image/jpeg;base64,clustered-frame-${index}`,
      frameEvidence: buildValidationFrameEvidence({
        thumbnail: `data:image/jpeg;base64,clustered-frame-${index}`,
        sourceMode: "clip",
        sourceId: "self-test-clustered",
        videoTime: index * 0.5,
        matchTime: index * 0.5,
        videoWidth: 640,
        videoHeight: 360,
        duration: 60
      }),
      candidate: {
        displayX: 0.5,
        displayY: 0.52,
        courtX: 0.5,
        courtY: 0.52,
        confidence: 0.86,
        speed: 0.42,
        identityScore: 0.82,
        directionScore: 0.68,
        speedScore: 0.64,
        shuttleShapeScore: 0.72,
        corkSkirtContrastScore: 0.68,
        damagedFeatherScore: 0.08,
        featherIntegrityScore: 0.08,
        missingFeatherScore: 0.04,
        ruffledFeatherScore: 0.04,
        motionBlurScore: 0.64,
        acquisitionProofScore: 0.74,
        flightContinuityScore: 0.58,
        continuityScore: 0.62,
        avgWhite: 0.64,
        playerGearInfluence: 0.02,
        racketSweepInfluence: 0.01,
        courtLineInfluence: 0.02,
        netTapeInfluence: 0.01
      },
      trackSegment: {
        points: Array.from({ length: 5 }, (_, step) => ({
          displayX: Number((0.45 + step * 0.025).toFixed(4)),
          displayY: Number((0.48 + step * 0.02).toFixed(4)),
          courtX: Number((0.45 + step * 0.025).toFixed(4)),
          courtY: Number((0.48 + step * 0.02).toFixed(4)),
          time: index * 400 + step * 35,
          speed: Number((0.22 + step * 0.03).toFixed(3))
        })),
        pointCount: 5,
        duration: 140,
        distance: 0.128,
        peakSpeed: 0.34,
        continuityScore: 0.58,
        acquisitionProofScore: 0.74,
        motionQuality: 0.62,
        multiFrame: true
      }
    }));
    const clusteredCoverage = validationDiversityCoverage(clusteredRealSamples);
    const clusteredTrust = validationTrustSummary(clusteredRealSamples);
    const diverseCoverage = validationDiversityCoverage(realProofSamples);
    const diversityRecommendations = validationActionRecommendations(clusteredRealSamples);
    validationDiversityCoverageValid = Boolean(
      !clusteredCoverage.rallyDiversityReady &&
      clusteredCoverage.positionZones === 1 &&
      clusteredCoverage.timeSpan < 12 &&
      clusteredTrust.blocksAutoScore &&
      !clusteredTrust.trusted &&
      clusteredTrust.issues.some(issue => issue.includes("diverse rally")) &&
      diversityRecommendations.some(item => item.key === "rally-diversity") &&
      diverseCoverage.rallyDiversityReady &&
      diverseCoverage.positionZones >= 3 &&
      realVideoTrust.trusted
    );
    if (!validationDiversityCoverageValid) failures.push("validation diversity coverage did not reject clustered real samples");

    state.ai.birdieProfile = {
      r: 245,
      g: 246,
      b: 235,
      brightness: 241,
      saturation: 0.06,
      whiteScore: 0.84,
      area: 12,
      damagedFeatherAverage: 0.5,
      maxDamagedFeatherScore: 0.62,
      conditionSamples: 10,
      ruffledFrames: 6,
      shapeTolerance: 0.3
    };
    state.ai.validation = {
      samples: createRealValidationSamples(8, index => ({
        id: `clean-worn-gate-${index}`,
        candidate: { damagedFeatherScore: 0.05 }
      })),
      message: ""
    };
    const wornBlockedSmartCourt = smartCourtReadiness();
    const wornBlockedCall = {
      confidence: 0.96,
      applied: false,
      source: "AI",
      evidence: { impact: "synthetic" },
      quality: {
        calibrated: true,
        stable: true,
        trackQuality: 0.9,
        lineMargin: 0.08,
        lineMarginPercent: 8,
        nearestLine: "near back line",
        closeLine: false,
        smartCourtReady: wornBlockedSmartCourt.canAutoScore,
        smartCourtScore: wornBlockedSmartCourt.score,
        smartCourtIssues: wornBlockedSmartCourt.issues,
        smartCourtChecks: wornBlockedSmartCourt.checks
      }
    };
    const wornBlockedEvidence = buildCallEvidencePackage(wornBlockedCall, {
      candidate: {
        identityScore: 0.82,
        shuttleShapeScore: 0.7,
        corkSkirtContrastScore: 0.64,
        damagedFeatherScore: 0.52,
        motionBlurScore: 0.38,
        acquisitionProofScore: 0.8,
        flightContinuityScore: 0.7
      }
    });
    state.ai.validation = {
      samples: createRealValidationSamples(8, index => {
        if (index < 6) {
          return {
            id: `worn-gate-clean-${index}`,
            candidate: { damagedFeatherScore: 0.07 }
          };
        }
        if (index === 6) {
          return {
            id: "worn-gate-a",
            candidate: { damagedFeatherScore: 0.48 },
            birdieProfileRefinement: { condition: { label: "Worn/ruffled", score: 0.48 } }
          };
        }
        return {
          id: "worn-gate-b",
          label: "missedBirdie",
          missedBirdieCorrection: { corrected: true },
          candidate: { damagedFeatherScore: 0.52 },
          birdieProfileRefinement: { condition: { label: "Worn/ruffled", score: 0.52 } }
        };
      }),
      message: ""
    };
    const wornTrustedSmartCourt = smartCourtReadiness();
    smartCourtWornConditionGateValid = Boolean(
      !wornBlockedSmartCourt.canAutoScore &&
      wornBlockedSmartCourt.issues.some(issue => issue.includes("worn")) &&
      wornBlockedSmartCourt.checks.wornShuttleNeedsValidation &&
      wornBlockedSmartCourt.checks.conditionCoverage.wornRuffled === 0 &&
      !shouldAutoScoreCall(wornBlockedCall) &&
      wornBlockedEvidence.gates.some(gate => (
        gate.label === "Worn shuttle proof" &&
        gate.status === "warn" &&
        gate.detail.includes("validate worn")
      )) &&
      wornTrustedSmartCourt.canAutoScore &&
      wornTrustedSmartCourt.checks.conditionCoverage.wornCoverageReady &&
      wornTrustedSmartCourt.checks.conditionCoverage.wornRuffled === 2 &&
      !wornTrustedSmartCourt.checks.wornShuttleNeedsValidation
    );
    if (!smartCourtWornConditionGateValid) failures.push("SmartCourt did not require worn/ruffled shuttle validation");

    reviewDecisionScoringCorrect =
      scoringTeamForCall({ isIn: true, lastHitter: 0 }) === 0 &&
      scoringTeamForCall({ isIn: false, lastHitter: 0 }) === 1;
    if (!reviewDecisionScoringCorrect) failures.push("review verdict mapped to the wrong scoring team");

    state.score = [0, 0];
    state.server = 0;
    state.log = [];
    state.history = [];
    state.match.events = [];
    state.match.sourceMode = "score";
    resetChallengeState();
    const challengedCall = {
      id: 4242,
      x: 0.52,
      y: 0.82,
      displayX: 0.52,
      displayY: 0.82,
      isIn: false,
      confidence: 0.74,
      applied: false,
      source: "AI",
      lastHitter: 0,
      evidence: { impact: "synthetic" },
      quality: { calibrated: true, stable: true, trackQuality: 0.83, lineMargin: 0.08, lineMarginPercent: 8, nearestLine: "near back line", closeLine: false }
    };
    state.ai.lastCall = challengedCall;
    beginAiChallenge(0);
    const challengeStarted = Boolean(
      state.match.challengePending &&
      state.match.challenges[0] === challengeLimit - 1 &&
      challengedCall.challenge?.status === "pending"
    );
    overturnPendingAiCall();
    const challengeEvents = state.match.events.filter(event => event.type === "challenge");
    challengeReviewWorkflowValid = Boolean(
      challengeStarted &&
      challengedCall.applied &&
      challengedCall.reviewDecision === "overturned" &&
      challengedCall.challenge?.status === "successful" &&
      state.match.challengePending === null &&
      state.match.challenges[0] === challengeLimit &&
      state.score[0] === 1 &&
      state.score[1] === 0 &&
      challengeEvents.some(event => event.successful === true && event.remainingChallenges === challengeLimit)
    );
    if (!challengeReviewWorkflowValid) failures.push("challenge review workflow did not restore a successful challenge and score the corrected point");

    const audit = state.ai.rejectionAudit || {};
    rejectionAuditSummary = { ...audit };
    rejectionAuditValid = Boolean(
      audit.acquisitionFlash >= 1 &&
      audit.playerGear >= 1 &&
      audit.racketSweep >= 1 &&
      audit.courtLineTape >= 1 &&
      audit.netTape >= 1 &&
      audit.uniformLightStreak >= 1
    );
    if (!rejectionAuditValid) failures.push("tracker rejection audit did not record expected false-positive categories");
    const auditReadout = summarizeRejectionAudit(audit);
    rejectionAuditSummaryValid = Boolean(
      auditReadout.total >= 6 &&
      auditReadout.text !== "Clean" &&
      auditReadout.title.includes("rejected non-birdie")
    );
    if (!rejectionAuditSummaryValid) failures.push("tracker rejection audit summary did not produce a usable readout");
    const strongBirdieProofCandidate = {
      identityScore: 0.82,
      directionScore: 0.68,
      speedScore: 0.64,
      shuttleShapeScore: 0.72,
      corkSkirtContrastScore: 0.68,
      damagedFeatherScore: 0.41,
      featherIntegrityScore: 0.41,
      missingFeatherScore: 0.36,
      ruffledFeatherScore: 0.24,
      motionBlurScore: 0.64,
      acquisitionProofScore: 0.74,
      flightContinuityScore: 0.58,
      continuityScore: 0.62,
      avgWhite: 0.64,
      playerGearInfluence: 0.02,
      racketSweepInfluence: 0.01,
      courtLineInfluence: 0.02,
      netTapeInfluence: 0.01
    };
    const strongBirdieBreakdown = trackerConfidenceBreakdown(strongBirdieProofCandidate);
    const falseTargetProofCandidate = {
      identityScore: 0.16,
      directionScore: 0.18,
      speedScore: 0.22,
      shuttleShapeScore: 0.12,
      corkSkirtContrastScore: 0.04,
      damagedFeatherScore: 0.02,
      featherIntegrityScore: 0.02,
      motionBlurScore: 0.03,
      acquisitionProofScore: 0.12,
      flightContinuityScore: 0.16,
      continuityScore: 0.18,
      avgWhite: 0.78,
      validationHotspotInfluence: 0.82,
      validationHotspotBirdieOverride: false,
      playerGearInfluence: 0.42,
      racketSweepInfluence: 0.28,
      courtLineInfluence: 0.08,
      netTapeInfluence: 0.04
    };
    const falseTargetBreakdown = trackerConfidenceBreakdown(falseTargetProofCandidate);
    trackerConfidenceBreakdownValid = Boolean(
      strongBirdieBreakdown.birdieScore > 0.48 &&
      strongBirdieBreakdown.birdieScore > strongBirdieBreakdown.falseTargetRisk &&
      ["Birdie-like", "Plausible birdie"].includes(strongBirdieBreakdown.label) &&
      strongBirdieBreakdown.primaryProof !== "none" &&
      falseTargetBreakdown.falseTargetRisk > 0.58 &&
      falseTargetBreakdown.falseTargetRisk > falseTargetBreakdown.birdieScore &&
      falseTargetBreakdown.label === "False-target risk" &&
      falseTargetBreakdown.risks.length >= 2
    );
    if (!trackerConfidenceBreakdownValid) failures.push("tracker confidence breakdown did not separate birdie proof from false-target risk");
    updateBirdieReadout(strongBirdieProofCandidate);
    const strongProofText = els.birdieProof?.textContent || "";
    const strongProofTitle = els.birdieProof?.title || "";
    const strongProofClass = els.birdieProof?.className || "";
    updateBirdieReadout(falseTargetProofCandidate);
    const falseProofText = els.birdieProof?.textContent || "";
    const falseProofTitle = els.birdieProof?.title || "";
    const falseProofClass = els.birdieProof?.className || "";
    liveBirdieProofReadoutValid = Boolean(
      strongProofText.endsWith("%") &&
      strongProofClass === strongBirdieBreakdown.className &&
      strongProofTitle.includes("birdie proof") &&
      strongProofTitle.includes("Strongest proof") &&
      falseProofText.endsWith("%") &&
      falseProofClass === "warn" &&
      falseProofTitle.includes("false-target risk") &&
      falseProofTitle.includes("Risks:")
    );
    if (!liveBirdieProofReadoutValid) failures.push("live birdie proof readout did not show birdie-vs-light confidence");
    const evidencePackage = buildCallEvidencePackage(
      {
        id: 5150,
        x: 0.48,
        y: 0.91,
        isIn: true,
        confidence: 0.94,
        applied: false,
        source: "AI",
        evidence: { before: "synthetic-before", impact: "synthetic-impact", after: "synthetic-after" },
        quality: {
          calibrated: true,
          stable: true,
          trackQuality: 0.86,
          trackPointCount: 5,
          flightContinuityScore: 0.58,
          trajectoryShapeScore: 0.64,
          acquisitionProofScore: 0.74,
          reacquisitionProofScore: 1,
          lineMargin: 0.08,
          lineMarginPercent: 8,
          nearestLine: "near back line",
          closeLine: false,
          smartCourtReady: true,
          smartCourtScore: readySmartCourt.score,
          smartCourtIssues: []
        }
      },
      {
        audit,
        candidate: {
          identityScore: 0.82,
          shuttleShapeScore: 0.72,
          corkSkirtContrastScore: 0.68,
          damagedFeatherScore: 0.41,
          featherIntegrityScore: 0.41,
          missingFeatherScore: 0.36,
          ruffledFeatherScore: 0.24,
          motionBlurScore: 0.64,
          acquisitionProofScore: 0.74,
          flightContinuityScore: 0.58,
          trajectoryShapeScore: 0.64,
          trajectorySampleCount: 5
        }
      }
    );
    callEvidencePackageValid = Boolean(
      evidencePackage?.tier === "verified" &&
      evidencePackage.readiness.replayFrames === 3 &&
      evidencePackage.falseTargetAudit.total >= 6 &&
      evidencePackage.birdieTracking.shuttleShapeScore === 0.72 &&
      evidencePackage.birdieTracking.missingFeatherScore === 0.36 &&
      evidencePackage.birdieTracking.confidenceBreakdown?.birdieScore > 0.48 &&
      evidencePackage.gates.some(gate => gate.label === "Birdie-vs-light" && gate.detail.includes("false-target risk")) &&
      evidencePackage.gates.some(gate => gate.label === "Shuttle shape" && gate.detail.includes("missing-feather")) &&
      evidencePackage.gates.some(gate => gate.label === "Birdie lock" && gate.status === "good") &&
      evidencePackage.gates.some(gate => gate.label === "Flight proof" && gate.status === "good") &&
      evidencePackage.readiness.flightProofReady &&
      evidencePackage.gates.some(gate => gate.label === "False-target audit" && gate.value !== "Clean") &&
      evidencePackage.summary.includes("false-target")
    );
    if (!callEvidencePackageValid) failures.push("call evidence package did not summarize birdie review proof");

    state.ai.validation = createValidationState();
    state.match.events = [];
    state.match.sourceMode = "clip";
    state.ai.trackQuality = 0.88;
    state.ai.lastCandidate = {
      displayX: 0.44,
      displayY: 0.62,
      courtX: 0.45,
      courtY: 0.64,
      confidence: 0.86,
      speed: 0.42,
      identityScore: 0.84,
      shuttleShapeScore: 0.7,
      corkSkirtContrastScore: 0.66,
      motionBlurScore: 0.58,
      acquisitionProofScore: 0.74,
      flightContinuityScore: 0.62,
      playerGearInfluence: 0.05,
      racketSweepInfluence: 0.03,
      courtLineInfluence: 0.02,
      netTapeInfluence: 0.01
    };
    const trackedSample = recordValidationSample("birdieTracked", { allowNoVideo: true, capture: false });
    state.ai.lastCandidate = {
      ...state.ai.lastCandidate,
      displayX: 0.71,
      displayY: 0.18,
      courtX: 0.7,
      courtY: 0.2,
      confidence: 0.79,
      shuttleShapeScore: 0.22,
      corkSkirtContrastScore: 0.08
    };
    const falseLightSample = recordValidationSample("falseLight", { allowNoVideo: true, capture: false });
    state.ai.lastCandidate = null;
    const missedSample = recordValidationSample("missedBirdie", { allowNoVideo: true, capture: false });
    const validationReport = buildValidationReport();
    const validationEvents = state.match.events.filter(event => event.type === "validation");
    validationWorkflowValid = Boolean(
      trackedSample &&
      falseLightSample &&
      missedSample &&
      validationReport.summary.total === 3 &&
      validationReport.summary.birdieTracked === 1 &&
      validationReport.summary.falseLight === 1 &&
      validationReport.summary.falseTargets === 1 &&
      validationReport.summary.missedBirdie === 1 &&
      validationReport.samples.length === 3 &&
      validationReport.samples.some(sample => sample.candidate?.confidenceBreakdown?.birdieScore > 0.4) &&
      validationEvents.length === 3 &&
      validationEvents.every(event => event.validationSummary?.total >= 1)
    );
    if (!validationWorkflowValid) failures.push("real-clip validation workflow did not record birdie, miss, and false-target samples");
    falseTargetImmediateReleaseValid = Boolean(
      falseLightSample?.falseTargetRejection?.released &&
      falseLightSample.falseTargetRejection.label === "falseLight" &&
      falseLightSample.falseTargetRejection.candidate?.displayX === 0.71 &&
      falseLightSample.falseTargetRejection.cooldown?.displayX === 0.71 &&
      state.ai.lastCandidate === null &&
      state.ai.trail.length === 0 &&
      state.ai.candidateStreak === 0 &&
      state.ai.motionModel.mode === "searching" &&
      state.ai.rejectionAudit.operatorFalseTarget >= 1 &&
      validationEvents.some(event => (
        event.validationSampleId === falseLightSample.id &&
        event.falseTargetRejection?.released
      ))
    );
    if (!falseTargetImmediateReleaseValid) failures.push("false-target validation label did not immediately release the bad tracker target");

    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.staticBrightMap = null;
    state.ai.staticBrightWidth = 0;
    state.ai.staticBrightHeight = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false }), 12400);
    const relatchedFalseTarget = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      decoys: [
        { x: 0.71, y: 0.18, radius: 3, color: [252, 252, 247] }
      ]
    }), 12433);
    const falseTargetCooldown = operatorFalseTargetCooldownInfluence(0.71, 0.18, 12433);
    falseTargetCooldownPreventsRelatchValid = Boolean(
      relatchedFalseTarget === null &&
      falseTargetCooldown.influence > 0.7 &&
      state.ai.rejectionAudit.operatorFalseTarget >= 2
    );
    if (!falseTargetCooldownPreventsRelatchValid) failures.push("fresh operator false-target cooldown did not prevent immediate relatch");

    state.ai.validation = createValidationState();
    state.ai.falseTargetCooldowns = [];
    state.ai.birdieProfile = null;
    state.ai.validation.samples = [
      {
        id: "rec-false-a",
        label: "falseLight",
        labelText: "False light / glare",
        createdAt: new Date().toISOString(),
        candidate: { displayX: 0.62, displayY: 0.2, confidence: 0.78 }
      },
      {
        id: "rec-false-b",
        label: "falseLight",
        labelText: "False light / glare",
        createdAt: new Date().toISOString(),
        candidate: { displayX: 0.635, displayY: 0.21, confidence: 0.8 }
      },
      { id: "rec-miss-a", label: "missedBirdie", labelText: "Missed birdie", createdAt: new Date().toISOString() },
      { id: "rec-miss-b", label: "missedBirdie", labelText: "Missed birdie", createdAt: new Date().toISOString() }
    ];
    const recommendations = validationActionRecommendations();
    const recommendationReport = buildValidationReport();
    validationRecommendationsValid = Boolean(
      recommendations.length >= 3 &&
      recommendations[0]?.key === "mask-false-targets" &&
      recommendations.some(item => item.key === "correct-misses" && item.action.includes("Click missed birdie")) &&
      recommendations.some(item => item.key === "lock-birdie") &&
      recommendationReport.recommendations?.some(item => item.key === "mask-false-targets") &&
      recommendationReport.falseTargetHotspots?.length === 1
    );
    if (!validationRecommendationsValid) failures.push("validation recommendations did not prioritize masks, missed-birdie correction, and birdie profile teaching");

    state.ai.validation = createValidationState();
    state.ai.falseTargetCooldowns = [];
    state.ai.birdieProfile = {
      r: 245,
      g: 246,
      b: 235,
      brightness: 241,
      saturation: 0.06,
      whiteScore: 0.82,
      area: 12,
      damagedFeatherAverage: 0.48,
      maxDamagedFeatherScore: 0.58,
      conditionSamples: 8,
      ruffledFrames: 5,
      shapeTolerance: 0.28
    };
    state.ai.validation.samples = [
      {
        id: "condition-clean",
        label: "birdieTracked",
        labelText: "Birdie tracked",
        createdAt: new Date().toISOString(),
        candidate: { displayX: 0.42, displayY: 0.56, damagedFeatherScore: 0.06 }
      },
      {
        id: "condition-worn",
        label: "birdieTracked",
        labelText: "Birdie tracked",
        createdAt: new Date().toISOString(),
        candidate: { displayX: 0.5, displayY: 0.52, damagedFeatherScore: 0.46, missingFeatherScore: 0.31, ruffledFeatherScore: 0.24 },
        birdieProfileRefinement: {
          updated: true,
          condition: { label: "Worn/ruffled", score: 0.46, missingFeatherScore: 0.31, ruffledFeatherScore: 0.24 },
          after: { damagedFeatherAverage: 0.46, maxDamagedFeatherScore: 0.52, missingFeatherAverage: 0.31, ruffledFeatherAverage: 0.24 }
        }
      },
      {
        id: "condition-corrected-worn",
        label: "missedBirdie",
        labelText: "Missed birdie",
        createdAt: new Date().toISOString(),
        candidate: { displayX: 0.57, displayY: 0.49, damagedFeatherScore: 0.5, missingFeatherScore: 0.22, ruffledFeatherScore: 0.38 },
        missedBirdieCorrection: { corrected: true, displayX: 0.57, displayY: 0.49 },
        birdieProfileRefinement: {
          updated: true,
          condition: { label: "Worn/ruffled", score: 0.5, missingFeatherScore: 0.22, ruffledFeatherScore: 0.38 },
          after: { damagedFeatherAverage: 0.5, maxDamagedFeatherScore: 0.58, missingFeatherAverage: 0.22, ruffledFeatherAverage: 0.38 }
        }
      }
    ];
    const conditionCoverage = validationShuttleConditionCoverage();
    const conditionRecommendations = validationActionRecommendations();
    const conditionReport = buildValidationReport();
    renderValidationLab();
    validationConditionCoverageValid = Boolean(
      conditionCoverage.totalBirdieEvidence === 3 &&
      conditionCoverage.confirmedTracked === 2 &&
      conditionCoverage.correctedMisses === 1 &&
      conditionCoverage.clean === 1 &&
      conditionCoverage.wornRuffled === 2 &&
      conditionCoverage.missingFeatherEvidence === 1 &&
      conditionCoverage.ruffledFeatherEvidence === 2 &&
      conditionCoverage.missingFeatherReady &&
      conditionCoverage.ruffledFeatherReady &&
      conditionCoverage.conditionSpecificReady &&
      conditionCoverage.wornCoverageReady &&
      conditionRecommendations.some(item => item.key === "worn-shuttle" && item.className === "good") &&
      conditionReport.conditionCoverage?.wornRuffled === 2 &&
      conditionReport.conditionCoverage?.conditionSpecificReady &&
      conditionReport.summary.conditionCoverage?.wornCoverageReady &&
      els.validationWornSamples?.textContent === "2 · M1/R2" &&
      els.validationWornSamples?.className === "good"
    );
    if (!validationConditionCoverageValid) failures.push("validation did not summarize worn/ruffled shuttle coverage correctly");

    state.ai.validation = createValidationState();
    state.match.events = [];
    state.match.sourceMode = "clip";
    state.match.sessionId = "condition-tag-self-test";
    state.ai.lastCandidate = {
      displayX: 0.44,
      displayY: 0.54,
      courtX: 0.44,
      courtY: 0.54,
      confidence: 0.88,
      speed: 0.34,
      identityScore: 0.8,
      shuttleShapeScore: 0.66,
      corkSkirtContrastScore: 0.6,
      damagedFeatherScore: 0.07,
      missingFeatherScore: 0.04,
      ruffledFeatherScore: 0.04,
      acquisitionProofScore: 0.72,
      flightContinuityScore: 0.62,
      continuityScore: 0.58
    };
    toggleValidationConditionTag("missingFeather");
    toggleValidationConditionTag("ruffledFeathers");
    const taggedSampleA = recordValidationSample("birdieTracked", { allowNoVideo: true, capture: false });
    const taggedSampleB = recordValidationSample("birdieTracked", {
      allowNoVideo: true,
      capture: false,
      candidate: {
        ...state.ai.lastCandidate,
        displayX: 0.58,
        displayY: 0.48,
        courtX: 0.58,
        courtY: 0.48
      }
    });
    const taggedConditionCoverage = validationShuttleConditionCoverage();
    const taggedProofDossier = validationProofDossier();
    const taggedReport = buildValidationReport();
    renderValidationLab();
    validationConditionTagWorkflowValid = Boolean(
      state.ai.validation.conditionTags.missingFeather &&
      state.ai.validation.conditionTags.ruffledFeathers &&
      taggedSampleA?.conditionTags?.missingFeather &&
      taggedSampleA?.conditionTags?.ruffledFeathers &&
      taggedSampleB?.conditionTags?.missingFeather &&
      taggedSampleB?.conditionTags?.ruffledFeathers &&
      taggedConditionCoverage.wornRuffled === 2 &&
      taggedConditionCoverage.missingFeatherEvidence === 2 &&
      taggedConditionCoverage.ruffledFeatherEvidence === 2 &&
      taggedConditionCoverage.conditionSpecificReady &&
      taggedProofDossier.imperfectReady &&
      taggedReport.samples?.every(sample => sample.conditionTags?.missingFeather && sample.conditionTags?.ruffledFeathers) &&
      state.match.events.some(event => event.conditionTags?.missingFeather && event.conditionTags?.ruffledFeathers) &&
      els.validationConditionTagHint?.textContent.includes("missing feather") &&
      els.validationConditionTagHint?.textContent.includes("ruffled feathers")
    );
    if (!validationConditionTagWorkflowValid) failures.push("validation condition tags did not create missing/ruffled shuttle proof");

    state.ai.birdieProfile = {
      r: 245,
      g: 246,
      b: 235,
      brightness: 241,
      saturation: 0.06,
      whiteScore: 0.82,
      area: 12,
      damagedFeatherAverage: 0.46,
      maxDamagedFeatherScore: 0.56,
      missingFeatherAverage: 0.42,
      maxMissingFeatherScore: 0.48,
      ruffledFeatherAverage: 0.08,
      maxRuffledFeatherScore: 0.16,
      conditionSamples: 6,
      ruffledFrames: 2,
      shapeTolerance: 0.28
    };
    state.ai.validation = {
      samples: createRealValidationSamples(8, index => index < 2
        ? {
            id: `ruffled-only-${index}`,
            candidate: { damagedFeatherScore: 0.5, missingFeatherScore: 0.04, ruffledFeatherScore: 0.38 },
            birdieProfileRefinement: { condition: { label: "Worn/ruffled", score: 0.5, missingFeatherScore: 0.04, ruffledFeatherScore: 0.38 } }
          }
        : {
            id: `ruffled-only-clean-${index}`,
            candidate: { damagedFeatherScore: 0.06, missingFeatherScore: 0.03, ruffledFeatherScore: 0.04 }
          }
      ),
      message: ""
    };
    const missingSpecificSmartCourt = smartCourtReadiness();
    const missingSpecificRecommendations = validationActionRecommendations();
    conditionSpecificSmartCourtGateValid = Boolean(
      !missingSpecificSmartCourt.canAutoScore &&
      missingSpecificSmartCourt.checks.conditionCoverage.wornCoverageReady &&
      missingSpecificSmartCourt.checks.conditionCoverage.ruffledFeatherReady &&
      !missingSpecificSmartCourt.checks.conditionCoverage.missingFeatherReady &&
      missingSpecificSmartCourt.checks.missingConditionNeedsValidation &&
      missingSpecificSmartCourt.issues.some(issue => issue.includes("missing-feather")) &&
      missingSpecificRecommendations.some(item => item.key === "missing-feather-proof")
    );
    if (!conditionSpecificSmartCourtGateValid) failures.push("SmartCourt did not require missing-feather proof for a missing-feather shuttle");

    state.ai.validation = createValidationState();
    state.ai.distractionZones = [];
    state.match.events = [];
    state.match.sourceMode = "clip";
    state.ai.birdieProfile = null;
    state.ai.trackQuality = 0.78;
    state.ai.lastCandidate = {
      displayX: 0.71,
      displayY: 0.18,
      courtX: 0.7,
      courtY: 0.2,
      confidence: 0.79,
      speed: 0.12,
      identityScore: 0.36,
      shuttleShapeScore: 0.22,
      corkSkirtContrastScore: 0.08,
      motionBlurScore: 0.08,
      acquisitionProofScore: 0.32,
      flightContinuityScore: 0.28,
      playerGearInfluence: 0.04,
      racketSweepInfluence: 0.02,
      courtLineInfluence: 0.08,
      netTapeInfluence: 0.01
    };
    const glareSampleA = recordValidationSample("falseLight", { allowNoVideo: true, capture: false });
    state.ai.lastCandidate = {
      ...state.ai.lastCandidate,
      displayX: 0.735,
      displayY: 0.19,
      courtX: 0.73,
      courtY: 0.22
    };
    const glareSampleB = recordValidationSample("falseLight", { allowNoVideo: true, capture: false });
    state.ai.lastCandidate = {
      ...state.ai.lastCandidate,
      displayX: 0.26,
      displayY: 0.68,
      courtX: 0.27,
      courtY: 0.66,
      confidence: 0.72,
      shuttleShapeScore: 0.18,
      corkSkirtContrastScore: 0.05,
      playerGearInfluence: 0.76,
      racketSweepInfluence: 0.5
    };
    const gearSample = recordValidationSample("falseGear", { allowNoVideo: true, capture: false });
    const validationHotspots = validationFalseTargetHotspots();
    const maskReadiness = validationMaskReadiness();
    const maskResult = applyValidationTargetMasks();
    const maskReport = buildValidationReport();
    const maskEvents = state.match.events.filter(event => event.type === "validation" && event.label === "Validation masks applied");
    validationMaskHotspotsValid = Boolean(
      glareSampleA &&
      glareSampleB &&
      gearSample &&
      validationHotspots.length === 2 &&
      validationHotspots.some(hotspot => hotspot.count === 2 && hotspot.kind === "light/glare") &&
      validationHotspots.some(hotspot => hotspot.count === 1 && hotspot.kind === "gear/racket") &&
      maskReadiness.maskable === 2 &&
      maskResult?.added?.length === 2 &&
      state.ai.distractionZones.length === 2 &&
      state.ai.distractionZones.some(zone => zone.label === "Validated glare") &&
      state.ai.distractionZones.some(zone => zone.label === "Validated gear") &&
      maskReport.falseTargetHotspots?.length === 2 &&
      maskEvents.some(event => (
        event.validationMasksAdded === 2 &&
        event.validationHotspots?.length === 2 &&
        event.validationSummary?.falseTargets === 3
      ))
    );
    if (!validationMaskHotspotsValid) failures.push("validation false-target samples did not create reusable mask hotspots");

    state.ai.validation = createValidationState();
    state.ai.distractionZones = [];
    state.ai.rejectionAudit = createRejectionAuditState();
    state.ai.birdieProfile = null;
    state.ai.lastCandidate = {
      displayX: 0.79,
      displayY: 0.16,
      courtX: 0.79,
      courtY: 0.16,
      confidence: 0.74,
      speed: 0.1,
      identityScore: 0.3,
      shuttleShapeScore: 0.18,
      corkSkirtContrastScore: 0.06,
      damagedFeatherScore: 0.04,
      motionBlurScore: 0.05,
      acquisitionProofScore: 0.28,
      flightContinuityScore: 0.22,
      playerGearInfluence: 0.02,
      racketSweepInfluence: 0.01,
      courtLineInfluence: 0.02,
      netTapeInfluence: 0.01
    };
    const hotspotSampleA = recordValidationSample("falseLight", { allowNoVideo: true, capture: false });
    state.ai.lastCandidate = {
      ...state.ai.lastCandidate,
      displayX: 0.805,
      displayY: 0.168,
      courtX: 0.805,
      courtY: 0.168
    };
    const hotspotSampleB = recordValidationSample("falseLight", { allowNoVideo: true, capture: false });
    state.ai.falseTargetCooldowns = [];
    resetAiMotion();
    state.ai.validation.message = "";
    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.staticBrightMap = null;
    state.ai.staticBrightWidth = 0;
    state.ai.staticBrightHeight = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({ includeLight: false }), 12600);
    const validatedGlareCandidate = detectShuttle(
      createSyntheticVisionFrame({
        includeLight: false,
        decoys: [
          { x: 0.798, y: 0.164, radius: 3, color: [252, 252, 247] }
        ]
      }),
      12633
    );
    const hotspotInfluence = validationHotspotInfluence(0.798, 0.164, validationFalseTargetHotspots());
    validationHotspotSuppressionValid = Boolean(
      hotspotSampleA &&
      hotspotSampleB &&
      hotspotInfluence.influence > 0.7 &&
      hotspotInfluence.hotspot?.count === 2 &&
      validatedGlareCandidate === null &&
      state.ai.rejectionAudit.validationHotspot >= 1
    );
    if (!validationHotspotSuppressionValid) failures.push("validated false-target hotspot did not suppress a learned glare decoy");

    state.ai.validation = createValidationState();
    state.ai.venue.validationHotspots = sanitizeValidationHotspots([
      {
        displayX: 0.58,
        displayY: 0.46,
        radius: 0.065,
        count: 3,
        kind: "light/glare",
        labels: { falseLight: 3, falseGear: 0 },
        confidence: 0.88,
        latestAt: new Date().toISOString(),
        suggestedLabel: "Validated glare",
        saved: true
      }
    ]);
    state.ai.distractionZones = [];
    state.ai.birdieProfile = {
      r: 247,
      g: 248,
      b: 238,
      brightness: 244,
      saturation: 0.04,
      whiteScore: 0.9,
      area: 11,
      shapeAsymmetry: 0.28,
      shapeTaper: 0.24,
      shapeDensity: 0.42,
      seedDisplayX: 0.5,
      seedDisplayY: 0.52,
      damagedFeatherAverage: 0.28,
      maxDamagedFeatherScore: 0.44,
      conditionSamples: 6,
      ruffledFrames: 3,
      shapeTolerance: 0.22
    };
    state.ai.lastCandidate = null;
    state.ai.trail = [];
    state.ai.motionModel = createMotionModel();
    state.ai.identity = createIdentityState();
    state.ai.acquisitionProof = createAcquisitionProofState();
    resetPlayerTracking();
    state.ai.lastFrame = null;
    state.ai.priorFrame = null;
    state.ai.staticBrightMap = null;
    state.ai.staticBrightWidth = 0;
    state.ai.staticBrightHeight = 0;
    state.ai.sceneHoldUntil = 0;
    state.ai.frameStats = { ...snapshot.frameStats, meanBrightness: 0, lastFrameAt: 0, fps: 0 };
    detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      damagedBirdies: [{ x: 0.5, y: 0.52, missingFeathers: 1, ruffle: 0.4 }]
    }), 12720);
    const hotspotBirdie = detectShuttle(createSyntheticVisionFrame({
      includeLight: false,
      damagedBirdies: [{ x: 0.58, y: 0.46, missingFeathers: 1, ruffle: 0.72 }]
    }), 12753);
    nearValidationHotspotBirdieStillDetected = Boolean(
      hotspotBirdie &&
      Math.abs(hotspotBirdie.displayX - 0.58) < 0.08 &&
      Math.abs(hotspotBirdie.displayY - 0.46) < 0.08 &&
      hotspotBirdie.validationHotspotInfluence > 0.7 &&
      hotspotBirdie.validationHotspotBirdieOverride &&
      hotspotBirdie.damagedFeatherScore >= 0.22
    );
    if (!nearValidationHotspotBirdieStillDetected) failures.push("real ruffled birdie inside a validation hotspot was over-suppressed");
    state.ai.venue.validationHotspots = [];

    state.ai.validation = createValidationState();
    state.ai.distractionZones = [];
    state.match.events = [];
    state.match.sourceMode = "clip";
    state.ai.birdieProfile = null;
    state.ai.trackQuality = 0.28;
    state.ai.lastCandidate = {
      displayX: 0.48,
      displayY: 0.57,
      courtX: 0.49,
      courtY: 0.59,
      count: 13,
      avgDiff: 34,
      avgBright: 232,
      avgWhite: 0.67,
      avgSaturation: 0.13,
      avgR: 244,
      avgG: 246,
      avgB: 235,
      appearance: 0.72,
      density: 0.44,
      elongation: 1.86,
      motionAlignment: 0.63,
      shapeAsymmetry: 0.38,
      shapeTaper: 0.33,
      shuttleShapeScore: 0.64,
      shapeConfidence: 0.48,
      motionBlurScore: 0.3,
      corkSkirtContrastScore: 0.55,
      damagedFeatherScore: 0.52,
      featherIntegrityScore: 0.52,
      missingFeatherScore: 0.34,
      ruffledFeatherScore: 0.42,
      acquisitionProofScore: 0.76,
      flightContinuityScore: 0.68,
      confidence: 0.89,
      speed: 0.38,
      identityScore: 0.82,
      playerGearInfluence: 0.03,
      racketSweepInfluence: 0.02,
      courtLineInfluence: 0.01,
      netTapeInfluence: 0.01,
      time: 12700
    };
    const validationLearnedSample = recordValidationSample("birdieTracked", { allowNoVideo: true, capture: false });
    const learnedValidationCondition = shuttleConditionSummary(state.ai.birdieProfile, state.ai.lastCandidate);
    const profileLearningReport = buildValidationReport();
    const profileLearningEvents = state.match.events.filter(event => event.type === "validation");
    validationBirdieProfileLearningValid = Boolean(
      validationLearnedSample?.birdieProfileRefinement?.updated &&
      validationLearnedSample.birdieProfileRefinement.seeded &&
      state.ai.birdieProfile &&
      state.ai.birdieProfile.validationConfirmedSamples === 1 &&
      state.ai.birdieProfile.conditionSamples >= 2 &&
      state.ai.birdieProfile.damagedFeatherAverage >= 0.5 &&
      state.ai.birdieProfile.missingFeatherAverage >= 0.3 &&
      state.ai.birdieProfile.ruffledFeatherAverage >= 0.38 &&
      state.ai.birdieProfile.shapeTolerance >= 0.27 &&
      state.ai.trackQuality >= 0.78 &&
      learnedValidationCondition.label === "Worn/ruffled" &&
      profileLearningReport.tracker.profileLearning.validationConfirmedSamples === 1 &&
      profileLearningReport.tracker.shuttleCondition.label === "Worn/ruffled" &&
      profileLearningEvents.some(event => (
        event.validationSampleId === validationLearnedSample.id &&
        event.birdieProfileRefinement?.updated &&
        event.birdieProfileRefinement?.condition?.label === "Worn/ruffled"
      ))
    );
    if (!validationBirdieProfileLearningValid) failures.push("validated birdie sample did not seed/refine the worn-shuttle profile");

    state.ai.validation = createValidationState();
    state.match.events = [];
    state.match.sourceMode = "clip";
    state.ai.birdieProfile = null;
    state.ai.trackQuality = 0.12;
    const missedCorrectionProfile = {
      r: 243,
      g: 245,
      b: 233,
      brightness: 238,
      saturation: 0.07,
      whiteScore: 0.74,
      area: 12,
      shapeAsymmetry: 0.36,
      shapeTaper: 0.32,
      shapeDensity: 0.43,
      damagedFeatherAverage: 0.46,
      maxDamagedFeatherScore: 0.5,
      conditionSamples: 3,
      ruffledFrames: 2,
      shapeTolerance: 0.24
    };
    const missedCorrectionCandidate = correctedBirdieCandidateFromProfile(
      missedCorrectionProfile,
      0.46,
      0.58,
      12840
    );
    const correctedMissSample = recordValidationSample("missedBirdie", {
      allowNoVideo: true,
      capture: false,
      candidate: missedCorrectionCandidate,
      correctedBirdie: true,
      correction: {
        displayX: 0.46,
        displayY: 0.58,
        courtX: missedCorrectionCandidate?.courtX,
        courtY: missedCorrectionCandidate?.courtY,
        source: "self-test"
      }
    });
    const correctedMissReport = buildValidationReport();
    const correctedMissEvents = state.match.events.filter(event => event.type === "validation");
    missedBirdieCorrectionLearningValid = Boolean(
      missedCorrectionCandidate &&
      correctedMissSample?.label === "missedBirdie" &&
      correctedMissSample.trackerHadCandidate === false &&
      correctedMissSample.missedBirdieCorrection?.corrected &&
      correctedMissSample.missedBirdieCorrection?.source === "self-test" &&
      correctedMissSample.birdieProfileRefinement?.updated &&
      correctedMissSample.birdieProfileRefinement?.seeded &&
      state.ai.birdieProfile &&
      state.ai.birdieProfile.validationConfirmedSamples === 1 &&
      state.ai.birdieProfile.damagedFeatherAverage >= 0.44 &&
      state.ai.birdieProfile.shapeTolerance >= 0.24 &&
      correctedMissReport.summary.missedBirdie === 1 &&
      correctedMissReport.tracker.profileLearning.validationConfirmedSamples === 1 &&
      correctedMissEvents.some(event => (
        event.validationSampleId === correctedMissSample.id &&
        event.missedBirdieCorrection?.corrected &&
        event.birdieProfileRefinement?.updated
      ))
    );
    if (!missedBirdieCorrectionLearningValid) failures.push("missed-birdie correction did not record a miss while teaching the shuttle profile");

    els.videoUrl.value = "https://example.com/badminton-rally.mp4";
    loadVideoUrl();
    onlineClipUrlFlowValid = Boolean(
      state.match.sourceMode === "clip" &&
      state.match.sourceUrl === "https://example.com/badminton-rally.mp4" &&
      state.match.recordingBlob === null &&
      els.cameraFeed.src === "https://example.com/badminton-rally.mp4" &&
      els.cameraFeed.crossOrigin === "anonymous" &&
      els.clipSourceHint?.textContent.includes("Online clip loaded") &&
      state.ai.validation?.message.includes("Online clip loaded")
    );
    if (!onlineClipUrlFlowValid) failures.push("online clip URL flow did not load a direct video URL as a validation clip");

    els.cameraFeed.readyState = 2;
    els.cameraFeed.duration = 10;
    els.cameraFeed.currentTime = 5;
    els.cameraFeed.paused = true;
    state.ai.frameStats.fps = 30;
    state.ai.review.lastAnalyzedVideoTime = null;
    renderClipReviewControls();
    const reviewInitiallyEnabled = Boolean(
      !els.reviewStepBack.disabled &&
      !els.reviewStepForward.disabled &&
      !els.reviewAnalyzeFrame.disabled &&
      !els.reviewPlayPause.disabled &&
      !els.reviewSpeed.disabled &&
      els.reviewFrameTime.textContent.includes("5.00s / 10.00s")
    );
    setReviewPlaybackRate(0.25);
    const slowMotionApplied = els.cameraFeed.playbackRate === 0.25 && els.reviewSpeed.value === "0.25";
    seekReviewFrame(1);
    const steppedTime = els.cameraFeed.currentTime;
    const steppedOneFrame = Math.abs(steppedTime - (5 + 1 / 30)) < 0.001;
    analyzeReviewFrame();
    const analyzedTime = state.ai.review.lastAnalyzedVideoTime;
    const analyzedReadout = els.reviewFrameTime.textContent;
    toggleReviewPlayback();
    const playbackStarted = !els.cameraFeed.paused && els.reviewPlayPause.textContent === "Pause";
    toggleReviewPlayback();
    const playbackPaused = els.cameraFeed.paused && els.reviewPlayPause.textContent === "Play";
    clipReviewControlsValid = Boolean(
      reviewInitiallyEnabled &&
      slowMotionApplied &&
      steppedOneFrame &&
      Math.abs(analyzedTime - steppedTime) < 0.001 &&
      analyzedReadout.includes("analyzed") &&
      playbackStarted &&
      playbackPaused
    );
    if (!clipReviewControlsValid) failures.push("clip review frame controls did not step, analyze, and toggle playback correctly");

    const falseTargetVerdict = frameReviewVerdict({
      confidence: 0.72,
      identityScore: 0.18,
      directionScore: 0.12,
      speedScore: 0.1,
      shuttleShapeScore: 0.1,
      corkSkirtContrastScore: 0.03,
      damagedFeatherScore: 0.02,
      featherIntegrityScore: 0.02,
      motionBlurScore: 0.02,
      flightContinuityScore: 0.06,
      acquisitionProofScore: 0.08,
      avgWhite: 0.84,
      playerGearInfluence: 0.08,
      racketSweepInfluence: 0.04,
      validationHotspotInfluence: 0.82,
      validationHotspotBirdieOverride: false
    });
    const missingFeatherVerdict = frameReviewVerdict({
      confidence: 0.9,
      identityScore: 0.84,
      directionScore: 0.66,
      speedScore: 0.62,
      shuttleShapeScore: 0.74,
      corkSkirtContrastScore: 0.66,
      damagedFeatherScore: 0.48,
      featherIntegrityScore: 0.48,
      missingFeatherScore: 0.36,
      ruffledFeatherScore: 0.1,
      motionBlurScore: 0.56,
      flightContinuityScore: 0.58,
      acquisitionProofScore: 0.78,
      trajectoryShapeScore: 0.62,
      avgWhite: 0.64
    });
    const noCandidateVerdict = frameReviewVerdict(null);
    state.ai.review.lastVerdict = missingFeatherVerdict;
    renderClipReviewControls();
    frameReviewVerdictValid = Boolean(
      falseTargetVerdict.className === "bad" &&
      falseTargetVerdict.label.includes("false target") &&
      falseTargetVerdict.suggestedAction.includes("False") &&
      missingFeatherVerdict.className === "good" &&
      missingFeatherVerdict.label.includes("missing-feather") &&
      missingFeatherVerdict.suggestedAction.includes("Missing feather") &&
      noCandidateVerdict.className === "warn" &&
      noCandidateVerdict.label.includes("No shuttle") &&
      els.reviewFrameVerdict?.textContent.includes("missing-feather") &&
      els.reviewFrameVerdict?.className.includes("good")
    );
    if (!frameReviewVerdictValid) failures.push("frame review verdict did not distinguish birdie, false target, and damaged-shuttle proof");

    state.ai.validation = createValidationState();
    state.match.events = [];
    state.match.sourceMode = "clip";
    state.ai.lastCandidate = {
      displayX: 0.52,
      displayY: 0.5,
      courtX: 0.52,
      courtY: 0.5,
      confidence: 0.9,
      speed: 0.32,
      identityScore: 0.84,
      directionScore: 0.66,
      speedScore: 0.62,
      shuttleShapeScore: 0.74,
      corkSkirtContrastScore: 0.66,
      damagedFeatherScore: 0.48,
      featherIntegrityScore: 0.48,
      missingFeatherScore: 0.36,
      ruffledFeatherScore: 0.1,
      motionBlurScore: 0.56,
      flightContinuityScore: 0.58,
      acquisitionProofScore: 0.78,
      trajectoryShapeScore: 0.62
    };
    state.ai.review.lastVerdict = frameReviewVerdict(state.ai.lastCandidate);
    renderClipReviewControls();
    const suggestedMissingSample = useReviewFrameSuggestion();
    state.ai.lastCandidate = {
      displayX: 0.7,
      displayY: 0.18,
      confidence: 0.72,
      identityScore: 0.18,
      shuttleShapeScore: 0.1,
      corkSkirtContrastScore: 0.03,
      damagedFeatherScore: 0.02,
      featherIntegrityScore: 0.02,
      avgWhite: 0.84,
      validationHotspotInfluence: 0.82,
      validationHotspotBirdieOverride: false
    };
    state.ai.review.lastVerdict = frameReviewVerdict(state.ai.lastCandidate);
    renderClipReviewControls();
    const suggestedFalseSample = useReviewFrameSuggestion();
    const suggestionCoverage = validationShuttleConditionCoverage();
    frameSuggestionValidationValid = Boolean(
      !els.reviewUseSuggestion.disabled &&
      suggestedMissingSample?.label === "birdieTracked" &&
      suggestedMissingSample.conditionTags?.missingFeather &&
      !suggestedMissingSample.conditionTags?.ruffledFeathers &&
      suggestedFalseSample?.label === "falseLight" &&
      suggestionCoverage.missingFeatherEvidence === 1 &&
      state.match.events.some(event => event.validationSampleId === suggestedMissingSample.id) &&
      state.match.events.some(event => event.validationSampleId === suggestedFalseSample.id)
    );
    if (!frameSuggestionValidationValid) failures.push("frame suggestion did not save the suggested validation label and condition proof");

    renderValidationLab();
    const sampleLogItems = validationSampleLogItems();
    validationSampleLogValid = Boolean(
      sampleLogItems.length === 2 &&
      sampleLogItems.every(item => item.thumbnail.startsWith("data:image/")) &&
      sampleLogItems.some(item => item.label === "Birdie tracked" && item.condition.includes("missing")) &&
      sampleLogItems.some(item => item.label === "False light / glare" && item.proof.includes("false-target")) &&
      els.validationSampleLog?.innerHTML.includes("<img") &&
      els.validationSampleLog?.innerHTML.includes("Birdie tracked") &&
      els.validationSampleLog?.innerHTML.includes("False light / glare") &&
      els.validationSampleLog?.innerHTML.includes("missing feather")
    );
    if (!validationSampleLogValid) failures.push("validation sample log did not summarize saved proof samples");
  } catch (error) {
    failures.push(error.message || "vision check failed");
  } finally {
    state.score = [...snapshot.score];
    state.server = snapshot.server;
    state.log = [...snapshot.log];
    state.history = snapshot.history.map(item => ({
      ...item,
      score: Array.isArray(item.score) ? [...item.score] : item.score,
      log: Array.isArray(item.log) ? [...item.log] : item.log
    }));
    state.match.events = snapshot.matchEvents.map(event => ({
      ...event,
      score: Array.isArray(event.score) ? [...event.score] : event.score
    }));
    state.match.sourceMode = snapshot.matchSourceMode;
    state.match.startedAt = snapshot.matchStartedAt;
    state.match.startedIso = snapshot.matchStartedIso;
    state.match.sessionId = snapshot.matchSessionId;
    state.match.elapsed = snapshot.matchElapsed;
    state.match.challenges = [...snapshot.challenges];
    state.match.challengePending = snapshot.challengePending ? { ...snapshot.challengePending } : null;
    state.mode = snapshot.mode;
    state.serveCheck = snapshot.serveCheck;
    state.nearSide = snapshot.nearSide;
    state.ai.teamANearSide = snapshot.teamANearSide;
    state.ai.venue = { ...snapshot.venue };
    state.ai.lastFrame = snapshot.lastFrame;
    state.ai.priorFrame = snapshot.priorFrame;
    state.ai.staticBrightMap = snapshot.staticBrightMap;
    state.ai.staticBrightWidth = snapshot.staticBrightWidth;
    state.ai.staticBrightHeight = snapshot.staticBrightHeight;
    state.ai.learnedBrightMask = snapshot.learnedBrightMask;
    state.ai.learnedBrightWidth = snapshot.learnedBrightWidth;
    state.ai.learnedBrightHeight = snapshot.learnedBrightHeight;
    state.ai.distractionZones = snapshot.distractionZones;
    state.ai.falseTargetCooldowns = snapshot.falseTargetCooldowns.map(cooldown => ({ ...cooldown }));
    state.ai.lastCandidate = snapshot.lastCandidate;
    state.ai.trail = snapshot.trail;
    state.ai.motionModel = snapshot.motionModel;
    state.ai.identity = snapshot.identity;
    state.ai.acquisitionProof = snapshot.acquisitionProof;
    state.ai.rejectionAudit = snapshot.rejectionAudit;
    state.ai.validation = {
      samples: snapshot.validation.samples.map(sample => ({ ...sample })),
      conditionTags: { ...snapshot.validation.conditionTags },
      message: snapshot.validation.message
    };
    state.ai.players = {
      zones: snapshot.players.zones.map(zone => ({ ...zone })),
      lastAttribution: { ...snapshot.players.lastAttribution }
    };
    state.ai.searchRegion = snapshot.searchRegion;
    state.ai.review = { ...snapshot.review };
    state.ai.birdieProfile = snapshot.birdieProfile;
    state.ai.trackQuality = snapshot.trackQuality;
    state.ai.candidateStreak = snapshot.candidateStreak;
    state.ai.missedFrames = snapshot.missedFrames;
    state.ai.stableSince = snapshot.stableSince;
    state.ai.wasMoving = snapshot.wasMoving;
    state.ai.maxSpeed = snapshot.maxSpeed;
    state.ai.lastCall = snapshot.lastCall;
    state.ai.lastCallAt = snapshot.lastCallAt;
    state.ai.rally = snapshot.rally;
    state.ai.sceneHoldUntil = snapshot.sceneHoldUntil;
    state.ai.frameStats = snapshot.frameStats;
    state.ai.calibration = snapshot.calibration;
    state.ai.calibrationQuality = snapshot.calibrationQuality;
    state.ai.calibrationIssue = snapshot.calibrationIssue;
    state.ai.autoScore = snapshot.autoScore;
    els.aiStatus.textContent = snapshot.aiStatusText;
    els.aiStatus.className = snapshot.aiStatusClass;
  }

  state.ai.visionCheck.running = false;
  state.ai.visionCheck.result = {
    passed: failures.length === 0,
    stationaryLightIgnored,
    flickeringGlareIgnored,
    singleFrameFlashHeld,
    multiFrameAcquisitionValid,
    movingBirdieDetected,
    cameraMotionSuppressed,
    smoothedTrajectoryValid,
    occlusionDoesNotCallLanding,
    settledLandingAccepted,
    unstableLandingRejected,
    shotClassificationValid,
    shotAnalyticsValid,
    calibrationValidationValid,
    venueMaskRoundTripValid,
    persistentLightLearningValid,
    distractionFeedbackValid,
    venueDistractionPersistenceValid,
    venueValidationHotspotPersistenceValid,
    decoyIdentityValid,
    ambiguousTargetHeld,
    temporalGhostRejected,
    temporalLandingHoldValid,
    movingRoundGlareIgnored,
    shuttleShapeWinsCompetition,
    smoothBlobRejected,
    corkSkirtContrastValid,
    missingFeatherBirdieDetected,
    ruffledFeatherBirdieDetected,
    featherIntegritySignalValid,
    shuttleConditionAdaptiveValid,
    playerZonesDetected,
    playerBodyRejected,
    playerHitterAttributionValid,
    playerGearRejected,
    nearPlayerBirdieStillDetected,
    racketSweepRejected,
    postContactBirdieStillDetected,
    courtLineGlintRejected,
    nearLineBirdieStillDetected,
    netTapeRejected,
    nearNetBirdieStillDetected,
    motionBlurredBirdieDetected,
    uniformLightStreakRejected,
    midFlightJumpRejected,
    contactReversalAllowed,
    focusedSearchCorridorValid,
    searchCorridorFallbackValid,
    offPathDistractorExcluded,
    reacquisitionPathProofValid,
    trajectoryShapeScoringValid,
    uncertainCallHeld,
    verifiedCallHeldForReview,
    lineMarginDiagnosticsValid,
    closeLineAutoScoreHeld,
    weakFlightProofCallHeld,
    smartCourtReadinessValid,
    smartCourtGateBlocksAutoScore,
    validationTrustGateValid,
    validationSourceCoverageValid,
    validationFrameEvidenceCoverageValid,
    validationProofQualityCoverageValid,
    validationTrackProofCoverageValid,
    validationDiversityCoverageValid,
    validationProofDossierValid,
    onlineClipUrlFlowValid,
    clipReviewControlsValid,
    frameReviewVerdictValid,
    frameSuggestionValidationValid,
    validationSampleLogValid,
    smartCourtWornConditionGateValid,
    reviewDecisionScoringCorrect,
    challengeReviewWorkflowValid,
    rejectionAuditValid,
    rejectionAuditSummaryValid,
    callEvidencePackageValid,
    trackerConfidenceBreakdownValid,
    liveBirdieProofReadoutValid,
    validationWorkflowValid,
    falseTargetImmediateReleaseValid,
    falseTargetCooldownPreventsRelatchValid,
    validationRecommendationsValid,
    validationConditionCoverageValid,
    validationConditionTagWorkflowValid,
    conditionSpecificSmartCourtGateValid,
    validationMaskHotspotsValid,
    validationHotspotSuppressionValid,
    nearValidationHotspotBirdieStillDetected,
    validationBirdieProfileLearningValid,
    missedBirdieCorrectionLearningValid,
    rejectionAudit: rejectionAuditSummary || createRejectionAuditState(),
    failures
  };
  renderAiControls();
  updateCameraHealth(true);
}

function registerAiLanding(candidate, source = "AI") {
  const now = performance.now();
  if (!candidate || now - state.ai.lastCallAt < 2600) return;

  const confidence = clamp(candidate.confidence + Math.min(0.16, state.ai.maxSpeed / 6), 0.15, 0.98);
  if (confidence < 0.46) return;

  placeLandingMarker(candidate.courtX, candidate.courtY);
  const verdict = renderLandingResult(candidate.courtX, candidate.courtY, source);
  const readiness = smartCourtReadiness();
  const call = {
    id: Date.now(),
    x: candidate.courtX,
    y: candidate.courtY,
    displayX: candidate.displayX,
    displayY: candidate.displayY,
    isIn: verdict.isIn,
    confidence,
    applied: false,
    source,
    lastHitter: state.ai.lastHitter,
    matchTime: currentMatchTime(),
    evidence: collectCallEvidence(now),
    quality: {
      calibrated: state.ai.calibration.length === 4,
      stable: state.ai.frameStats.stable && now >= state.ai.sceneHoldUntil,
      trackQuality: state.ai.trackQuality,
      trackPointCount: state.ai.trail.length,
      flightContinuityScore: roundedEvidenceNumber(candidate.flightContinuityScore),
      trajectoryShapeScore: roundedEvidenceNumber(candidate.trajectoryShapeScore),
      acquisitionProofScore: roundedEvidenceNumber(candidate.acquisitionProofScore),
      reacquisitionProofScore: roundedEvidenceNumber(candidate.reacquisitionProofScore, 3, candidate.reacquired ? 0 : 1),
      lineMargin: verdict.lineMargin,
      lineMarginPercent: verdict.lineMarginPercent,
      nearestLine: verdict.nearestLine,
      closeLine: verdict.closeLine,
      smartCourtReady: readiness.canAutoScore,
      smartCourtScore: readiness.score,
      smartCourtIssues: readiness.issues,
      smartCourtChecks: readiness.checks
    }
  };
  call.evidencePackage = buildCallEvidencePackage(call);
  const callEvent = recordMatchEvent(
    "call",
    `${source}: ${call.isIn ? "In" : "Out"}`,
    `Tracked landing at ${Math.round(call.x * 100)}% width and ${Math.round(call.y * 100)}% length.`,
    {
      x: call.x,
      y: call.y,
      isIn: call.isIn,
      confidence: call.confidence,
      lineMargin: Number(verdict.lineMargin.toFixed(4)),
      lineMarginPercent: verdict.lineMarginPercent,
      nearestLine: verdict.nearestLine,
      closeLine: verdict.closeLine,
      smartCourtReady: readiness.canAutoScore,
      smartCourtScore: readiness.score,
      smartCourtChecks: readiness.checks,
      evidencePackage: call.evidencePackage
    }
  );
  call.eventId = callEvent?.id || null;
  syncCallEvidencePackage(call);

  state.ai.lastCall = call;
  state.ai.lastCallAt = now;
  state.ai.wasMoving = false;
  state.ai.stableSince = 0;
  state.ai.maxSpeed = 0;
  state.ai.missedFrames = 0;
  setAiStatus(verdict.isIn ? "Tracker suggests in" : "Tracker suggests out", verdict.isIn ? "live" : "warn");
  renderAiCall();
  drawOverlay(candidate);
  scheduleAfterEvidence(call.id);

  if (shouldAutoScoreCall(call)) {
    call.autoApplied = true;
    applyAiCall("verified");
  } else {
    setAiStatus("Review required", "warn");
  }
}

function trackedLandingEvidence(candidate, now) {
  if (!candidate || !state.ai.stableSince) {
    return { settled: false, duration: 0, radius: Infinity, samples: 0 };
  }

  const points = [...state.ai.trail, candidate]
    .filter(point => point.time >= state.ai.stableSince && point.time <= now)
    .slice(-24);
  const duration = points.length > 1
    ? points[points.length - 1].time - points[0].time
    : 0;
  if (points.length < 5 || duration < 500) {
    return { settled: false, duration, radius: Infinity, samples: points.length };
  }

  const centroid = points.reduce((total, point) => ({
    x: total.x + point.courtX,
    y: total.y + point.courtY
  }), { x: 0, y: 0 });
  centroid.x /= points.length;
  centroid.y /= points.length;
  const radius = points.reduce((largest, point) => Math.max(
    largest,
    Math.hypot(point.courtX - centroid.x, point.courtY - centroid.y)
  ), 0);
  const averageSpeed = points.reduce((total, point) => total + (point.speed || 0), 0) / points.length;

  return {
    settled: radius <= 0.052 && averageSpeed <= 0.105,
    duration,
    radius,
    averageSpeed,
    samples: points.length
  };
}

function shouldDeclareTrackedLanding(candidate, now) {
  const evidence = trackedLandingEvidence(candidate, now);
  return Boolean(
    state.ai.wasMoving &&
    state.ai.maxSpeed > 0.24 &&
    state.ai.trackQuality >= 0.54 &&
    candidate.confidence >= 0.5 &&
    candidate.speed < 0.08 &&
    evidence.settled
  );
}

function handleCandidate(candidate, now) {
  if (!candidate) {
    state.ai.missedFrames += 1;
    state.ai.candidateStreak = Math.max(0, state.ai.candidateStreak - 1);
    state.ai.trackQuality *= state.ai.missedFrames > 4 ? 0.88 : 0.96;
    state.ai.motionModel.confidence *= state.ai.missedFrames > 12 ? 0.9 : 0.97;
    state.ai.motionModel.uncertainty = clamp(
      state.ai.motionModel.uncertainty + 0.012,
      0.03,
      0.38
    );
    state.ai.motionModel.mode = state.ai.missedFrames > 20 ? "reacquiring" : "predicting";
    if (state.ai.identity.ambiguous) {
      setAiStatus("Holding birdie identity", "warn");
      updateBirdieReadout();
      drawOverlay();
      return;
    }
    if (now < state.ai.sceneHoldUntil) {
      state.ai.wasMoving = false;
      state.ai.stableSince = 0;
      state.ai.maxSpeed = 0;
      setAiStatus("Stabilizing camera", "warn");
      updateBirdieReadout();
      drawOverlay();
      return;
    }
    if (
      state.ai.lastCandidate &&
      state.ai.missedFrames <= 20 &&
      state.ai.motionModel.confidence >= 0.3
    ) {
      setAiStatus("Predicting occluded birdie", "warn");
    } else if (state.ai.missedFrames > 20) {
      setAiStatus("Reacquiring birdie", "warn");
    }
    if (state.ai.missedFrames > 36) {
      state.ai.lastCandidate = null;
      state.ai.trail = [];
      state.ai.motionModel = createMotionModel();
      state.ai.searchRegion = createFullSearchRegion();
      state.ai.rally.flightPoints = [];
      state.ai.rally.lastContactAt = 0;
      state.ai.wasMoving = false;
      state.ai.stableSince = 0;
      state.ai.maxSpeed = 0;
    }
    updateBirdieReadout();
    drawOverlay();
    return;
  }

  const missedBeforeDetection = state.ai.missedFrames;
  state.ai.identity.ambiguous = false;
  state.ai.identity.confidence = clamp(
    state.ai.identity.confidence * 0.62 +
    candidate.identityScore * 0.38,
    0,
    0.99
  );
  candidate.reacquired = missedBeforeDetection > 0;
  if (candidate.reacquired) {
    candidate.confidence = clamp(
      candidate.confidence - Math.min(0.14, missedBeforeDetection * 0.006),
      0.12,
      0.98
    );
  }
  state.ai.missedFrames = 0;
  if (state.ai.tracking && els.aiStatus.textContent === "Stabilizing camera") {
    setAiStatus(state.ai.birdieProfile ? "Tracking birdie" : "Finding birdie", "live");
  }
  if (candidate.reacquired) {
    setAiStatus("Birdie reacquired", "live");
  }
  state.ai.candidateStreak += 1;
  state.ai.trackQuality = clamp(
    state.ai.trackQuality * 0.72 +
    candidate.confidence * 0.2 +
    candidate.continuityScore * 0.08,
    0,
    0.99
  );
  updateShotFlight(state.ai.lastCandidate, candidate, now);
  updateLastHitterFromCrossing(state.ai.lastCandidate, candidate);

  if (candidate.speed > 0.24) {
    state.ai.wasMoving = true;
    state.ai.maxSpeed = Math.max(state.ai.maxSpeed, candidate.speed);
    state.ai.stableSince = 0;
  } else if (state.ai.wasMoving && candidate.speed < 0.08 && candidate.confidence > 0.42) {
    if (!state.ai.stableSince) state.ai.stableSince = now;
    if (!state.ai.review?.frameAnalysis && now - state.ai.stableSince > 650 && shouldDeclareTrackedLanding(candidate, now)) {
      registerAiLanding(candidate, "Local tracker");
    }
  } else if (candidate.speed > 0.1) {
    state.ai.stableSince = 0;
  }

  state.ai.lastCandidate = candidate;
  state.ai.trail.push(candidate);
  if (state.ai.trail.length > 28) state.ai.trail.shift();
  updateMotionModel();
  updateBirdieProfileFromCandidate(candidate);
  updateBirdieReadout(candidate);
  drawOverlay(candidate);
}

function analyzeCurrentVideoFrame(now = performance.now(), options = {}) {
  if (!hasAi || els.cameraFeed.readyState < 2) return null;
  const bufferEvidence = options.bufferEvidence !== false;
  const runLandingLogic = options.runLandingLogic !== false;
  const previousTracking = state.ai.tracking;
  const previousFrameAnalysis = Boolean(state.ai.review?.frameAnalysis);
  if (!runLandingLogic) state.ai.tracking = false;
  state.ai.review.frameAnalysis = !runLandingLogic;
  try {
    const stage = els.videoStage.getBoundingClientRect();
    const analysisWidth = 300;
    const analysisHeight = Math.max(124, Math.round(analysisWidth * (stage.height / Math.max(1, stage.width))));
    analysisCanvas.width = analysisWidth;
    analysisCanvas.height = analysisHeight;
    analysisCtx.drawImage(els.cameraFeed, 0, 0, analysisWidth, analysisHeight);
    if (bufferEvidence) bufferEvidenceFrame(now);
    const frame = analysisCtx.getImageData(0, 0, analysisWidth, analysisHeight);
    const candidate = detectShuttle(frame, now);
    handleCandidate(candidate, now);
    return candidate;
  } catch (error) {
    if (handleVideoFrameAccessError(error)) return null;
    throw error;
  } finally {
    state.ai.review.frameAnalysis = previousFrameAnalysis;
    if (!runLandingLogic) state.ai.tracking = previousTracking;
  }
}

function analyzeReviewFrame() {
  if (!hasReviewableVideoSource()) {
    setAiStatus("Load clip", "warn");
    return null;
  }
  if (els.cameraFeed.readyState < 2) {
    setAiStatus("Frame loading", "warn");
    renderClipReviewControls();
    return null;
  }
  const candidate = analyzeCurrentVideoFrame(performance.now(), {
    bufferEvidence: true,
    runLandingLogic: false
  });
  state.ai.review.analyzeAfterSeek = false;
  const videoTime = Number.isFinite(els.cameraFeed.currentTime) ? els.cameraFeed.currentTime : null;
  state.ai.review.lastAnalyzedVideoTime = videoTime;
  state.ai.review.lastVerdict = frameReviewVerdict(candidate);
  setAiStatus(candidate ? "Frame analyzed" : "No birdie in frame", candidate ? "live" : "warn");
  renderAiControls();
  return candidate;
}

function useReviewFrameSuggestion() {
  if (!hasAi) return null;
  const verdict = state.ai.review?.lastVerdict;
  if (!verdict?.sampleLabel) {
    state.ai.validation.message = "Analyze a clearer frame before using a suggestion.";
    renderAiControls();
    return null;
  }
  const sample = recordValidationSample(verdict.sampleLabel, {
    conditionTags: verdict.conditionTags || undefined
  });
  if (sample) {
    state.ai.validation.message = `${validationLabelInfo(verdict.sampleLabel).label} saved from frame suggestion. ${verdict.label}.`;
  }
  renderAiControls();
  return sample;
}

function seekReviewFrame(direction) {
  if (!hasReviewableVideoSource()) return;
  const current = Number.isFinite(els.cameraFeed.currentTime) ? els.cameraFeed.currentTime : 0;
  const duration = Number.isFinite(els.cameraFeed.duration) ? els.cameraFeed.duration : current + 1;
  const step = reviewFrameStepSeconds() * Math.sign(direction || 1);
  els.cameraFeed.pause();
  state.match.replayEnd = null;
  state.ai.review.analyzeAfterSeek = true;
  els.cameraFeed.currentTime = clamp(current + step, 0, Math.max(0, duration));
  setAiStatus("Review frame", "live");
  renderClipReviewControls();
}

function toggleReviewPlayback() {
  if (!hasReviewableVideoSource()) return;
  if (els.cameraFeed.paused || els.cameraFeed.ended) {
    els.cameraFeed.play().catch(() => setAiStatus("Play blocked", "warn"));
  } else {
    els.cameraFeed.pause();
  }
  renderClipReviewControls();
}

function trackFrame(now) {
  if (!state.ai.tracking) return;

  if (els.cameraFeed.readyState >= 2 && !els.cameraFeed.paused && !els.cameraFeed.ended) {
    analyzeCurrentVideoFrame(now);
  } else {
    drawOverlay();
  }

  scheduleTrackFrame();
}

function scheduleTrackFrame() {
  if (!state.ai.tracking) return;
  if (typeof els.cameraFeed.requestVideoFrameCallback === "function") {
    state.ai.animationKind = "video";
    state.ai.animationId = els.cameraFeed.requestVideoFrameCallback(trackFrame);
  } else {
    state.ai.animationKind = "animation";
    state.ai.animationId = requestAnimationFrame(trackFrame);
  }
}

function startTracking() {
  if (!hasAi) return;
  if (state.ai.tracking) return;
  if (!hasVideoSource()) {
    setAiStatus("Load video", "warn");
    showVideoEmpty("No video", "Start the camera or load a clip.");
    return;
  }
  state.ai.tracking = true;
  resetAiMotion();
  setAiStatus(state.ai.birdieProfile ? "Tracking birdie" : "Finding birdie", "live");
  renderAiControls();
  scheduleTrackFrame();
}

function stopTracking() {
  if (!hasAi) return;
  state.ai.tracking = false;
  if (state.ai.animationId !== null) {
    if (state.ai.animationKind === "video" && typeof els.cameraFeed.cancelVideoFrameCallback === "function") {
      els.cameraFeed.cancelVideoFrameCallback(state.ai.animationId);
    } else {
      cancelAnimationFrame(state.ai.animationId);
    }
  }
  state.ai.animationId = null;
  state.ai.animationKind = "none";
  setAiStatus("Paused", "idle");
  renderAiControls();
  updateBirdieReadout();
  drawOverlay();
}

function toggleTracking() {
  if (state.ai.tracking) stopTracking();
  else startTracking();
}

function beginCalibration() {
  if (!hasAi) return;
  state.ai.calibrating = !state.ai.calibrating;
  if (state.ai.calibrating) {
    state.ai.selectingBirdie = false;
    state.ai.selectingDistraction = false;
    if (state.ai.validation) state.ai.validation.correctingMissedBirdie = false;
    state.ai.calibration = [];
    state.ai.calibrationQuality = null;
    state.ai.calibrationIssue = "";
    state.ai.venue.message = "";
    setAiStatus("Pick TL", "live");
  } else {
    setAiStatus(state.ai.calibration.length === 4 ? "Calibrated" : "Idle", state.ai.calibration.length === 4 ? "live" : "idle");
  }
  renderAiControls();
  drawOverlay();
}

function clearCalibration() {
  if (!hasAi) return;
  state.ai.calibration = [];
  state.ai.calibrationQuality = null;
  state.ai.calibrationIssue = "";
  state.ai.learnedBrightMask = null;
  state.ai.learnedBrightWidth = 0;
  state.ai.learnedBrightHeight = 0;
  state.ai.distractionZones = [];
  state.ai.venue.learnedLightPixels = 0;
  state.ai.venue.message = "Current court calibration and learned lights were cleared.";
  state.ai.calibrating = false;
  state.ai.selectingBirdie = false;
  state.ai.selectingDistraction = false;
  setAiStatus(state.ai.tracking ? "Tracking" : "Idle", state.ai.tracking ? "live" : "idle");
  resetAiMotion();
  renderAiControls();
  drawOverlay();
}

function handleCalibrationClick(event) {
  if (!hasAi) return;
  if (!state.ai.calibrating) return;
  const rect = els.videoStage.getBoundingClientRect();
  state.ai.calibration.push({
    x: clamp((event.clientX - rect.left) / rect.width),
    y: clamp((event.clientY - rect.top) / rect.height)
  });

  if (state.ai.calibration.length >= 4) {
    state.ai.calibrating = false;
    const assessment = calibrationAssessment(state.ai.calibration);
    if (assessment.valid) {
      state.ai.calibrationQuality = assessment;
      state.ai.calibrationIssue = "";
      state.ai.venue.message = `Court calibrated at ${assessment.quality}% geometry quality.`;
      setAiStatus("Calibrated", "live");
      resetAiMotion();
    } else {
      state.ai.calibration = [];
      state.ai.calibrationQuality = null;
      state.ai.calibrationIssue = assessment.issue;
      state.ai.venue.message = "";
      setAiStatus("Calibration rejected", "warn");
    }
  } else {
    setAiStatus(`Pick ${calibrationLabels[state.ai.calibration.length]}`, "live");
  }

  renderAiControls();
  drawOverlay();
}

function handleVideoStageClick(event) {
  if (state.ai.selectingDistraction) {
    const rect = els.videoStage.getBoundingClientRect();
    const x = clamp((event.clientX - rect.left) / rect.width);
    const y = clamp((event.clientY - rect.top) / rect.height);
    state.ai.selectingDistraction = false;
    addDistractionZone(x, y, { label: "Manual mask" });
    setAiStatus("Distraction masked", "live");
    return;
  }
  if (state.ai.validation?.correctingMissedBirdie) {
    handleMissedBirdieCorrectionClick(event);
    return;
  }
  if (state.ai.selectingBirdie) {
    lockBirdieFromClick(event);
    return;
  }
  handleCalibrationClick(event);
}

function beginAiChallenge(team) {
  if (!hasAi) return;
  const call = state.ai.lastCall;
  if (!canStartChallenge(team, call)) return;

  state.match.challenges[team] = Math.max(0, state.match.challenges[team] - 1);
  const pending = {
    team,
    callId: call.id,
    originalIsIn: call.isIn,
    callEventId: call.eventId || null,
    openedAt: Number(currentMatchTime().toFixed(3))
  };
  state.match.challengePending = pending;
  call.challenge = {
    team,
    status: "pending",
    originalIsIn: call.isIn,
    openedAt: pending.openedAt,
    remainingAfterStart: state.match.challenges[team]
  };

  const event = recordMatchEvent(
    "challenge",
    `${teamName(team)} challenge`,
    `${teamName(team)} challenged the ${call.isIn ? "in" : "out"} shuttle call.`,
    {
      team,
      callId: call.id,
      callEventId: call.eventId || null,
      originalIsIn: call.isIn,
      remainingChallenges: state.match.challenges[team]
    }
  );
  pending.eventId = event?.id || null;
  call.challenge.eventId = pending.eventId;

  setAiStatus("Challenge review", "warn");
  renderAiCall();
  if (call.eventId && ["clip", "review"].includes(state.match.sourceMode)) {
    replayPendingAiCall();
  }
}

function finalizeAiChallenge(call, decision) {
  const pending = activeChallengeForCall(call);
  if (!pending) return null;

  const team = pending.team;
  const successful = decision === "overturned";
  if (successful) {
    state.match.challenges[team] = Math.min(challengeLimit, state.match.challenges[team] + 1);
  }

  const outcome = {
    team,
    successful,
    status: successful ? "successful" : "unsuccessful",
    originalIsIn: pending.originalIsIn,
    finalIsIn: call.isIn,
    remainingAfter: state.match.challenges[team],
    resolvedAt: Number(currentMatchTime().toFixed(3))
  };
  call.challenge = {
    ...(call.challenge || {}),
    ...outcome,
    decision
  };
  state.match.challengePending = null;

  recordMatchEvent(
    "challenge",
    `${teamName(team)} challenge ${challengeOutcomeText(successful)}`,
    successful
      ? `${teamName(team)} keeps the challenge after review changed the call to ${call.isIn ? "in" : "out"}.`
      : `${teamName(team)} loses one challenge because the original call stood.`,
    {
      team,
      callId: call.id,
      decision,
      successful,
      originalIsIn: pending.originalIsIn,
      finalIsIn: call.isIn,
      remainingChallenges: state.match.challenges[team]
    }
  );

  return outcome;
}

function cancelAiChallenge(call, reason = "voided") {
  const pending = activeChallengeForCall(call);
  if (!pending) return null;

  const team = pending.team;
  state.match.challenges[team] = Math.min(challengeLimit, state.match.challenges[team] + 1);
  const outcome = {
    team,
    status: "voided",
    successful: null,
    originalIsIn: pending.originalIsIn,
    finalIsIn: call.isIn,
    remainingAfter: state.match.challenges[team],
    resolvedAt: Number(currentMatchTime().toFixed(3))
  };
  call.challenge = {
    ...(call.challenge || {}),
    ...outcome,
    reason
  };
  state.match.challengePending = null;

  recordMatchEvent(
    "challenge",
    `${teamName(team)} challenge voided`,
    `${teamName(team)} challenge was restored because the review was ${reason}.`,
    {
      team,
      callId: call.id,
      decision: "voided",
      successful: null,
      originalIsIn: pending.originalIsIn,
      finalIsIn: call.isIn,
      remainingChallenges: state.match.challenges[team],
      reason
    }
  );

  return outcome;
}

function applyAiCall(decision = "accepted") {
  if (!hasAi) return;
  const call = state.ai.lastCall;
  if (!call || call.applied || isGameOver()) return;
  const winner = scoringTeamForCall(call);
  call.applied = true;
  call.reviewDecision = decision;
  const challengeOutcome = finalizeAiChallenge(call, decision);
  syncCallEvidencePackage(call);
  recordMatchEvent(
    "review",
    decision === "overturned" ? "Line call overturned" : "Line call accepted",
    `${call.source || "AI"} ${call.isIn ? "in" : "out"} call at ${Math.round(call.confidence * 100)}% confidence.`,
    {
      callId: call.id,
      decision,
      isIn: call.isIn,
      confidence: call.confidence,
      challengeTeam: challengeOutcome?.team,
      challengeSuccessful: challengeOutcome?.successful,
      evidencePackage: call.evidencePackage
    }
  );
  addPoint(
    winner,
    `gets the point after ${decision === "overturned" ? "review overturned the call to" : `${call.source || "AI"} called the shuttle`} ${call.isIn ? "in" : "out"}`
  );
  setAiStatus(
    decision === "verified"
      ? "Verified & scored"
      : decision === "overturned"
        ? "Overturned & scored"
        : "Accepted & scored",
    "live"
  );
  renderAiCall();
}

function overturnPendingAiCall() {
  const call = state.ai.lastCall;
  if (!call || call.applied) return;
  call.originalIsIn = call.isIn;
  call.isIn = !call.isIn;
  placeLandingMarker(call.x, call.y);
  els.lineResult.className = `line-result ${call.isIn ? "in" : "out"}`;
  els.lineResult.innerHTML = `
    <strong>Review: ${call.isIn ? "In" : "Out"}</strong>
    <span>Overturned the original ${call.originalIsIn ? "in" : "out"} verdict.</span>
  `;
  applyAiCall("overturned");
}

function replayPendingAiCall() {
  const call = state.ai.lastCall;
  if (!call?.eventId) return;
  seekToMatchEvent(call.eventId, 4);
}

function dismissPendingAiCall() {
  const call = state.ai.lastCall;
  if (!call || call.applied) return;
  cancelAiChallenge(call, "dismissed");
  recordMatchEvent(
    "review",
    "Line call dismissed",
    `${call.source || "AI"} call was not used for scoring.`,
    { callId: call.id, decision: "dismissed", evidencePackage: syncCallEvidencePackage(call) }
  );
  clearAiCall();
  setAiStatus("Call dismissed", "idle");
}

function clearAiCall() {
  if (!hasAi) return;
  cancelFrameReview();
  if (state.ai.lastCall && !state.ai.lastCall.applied) {
    cancelAiChallenge(state.ai.lastCall, "cleared");
  }
  state.ai.lastCall = null;
  els.aiCall.textContent = "Waiting";
  els.aiConfidence.textContent = "--";
  els.aiLanding.textContent = "--";
  els.applyAiCall.disabled = true;
  renderCallReview();
  drawOverlay();
  renderRules();
}

document.querySelectorAll("[data-mode]").forEach(button => {
  button.addEventListener("click", () => {
    state.mode = button.dataset.mode;
    syncControls();
    render();
  });
});

document.querySelectorAll("[data-declared-side]").forEach(button => {
  button.addEventListener("click", () => {
    state.declaredSide = button.dataset.declaredSide;
    syncControls();
    render();
  });
});

document.querySelectorAll("[data-ai-hitter]").forEach(button => {
  button.addEventListener("click", () => {
    state.ai.lastHitter = Number(button.dataset.aiHitter);
    renderAiControls();
  });
});

document.querySelector("#pointA").addEventListener("click", () => addPoint(0));
document.querySelector("#pointB").addEventListener("click", () => addPoint(1));
document.querySelector("#faultA").addEventListener("click", () => addFault(0));
document.querySelector("#faultB").addEventListener("click", () => addFault(1));

document.querySelector("#resetMatch").addEventListener("click", () => {
  pushHistory();
  state.score = [0, 0];
  state.server = 0;
  state.log = [];
  resetChallengeState();
  recordMatchEvent("match", "Score reset", "A new game was started.");
  resetAiCall();
  els.landingMarker.classList.add("hidden");
  els.lineResult.className = "line-result";
  els.lineResult.innerHTML = defaultLineResult;
  render();
});

document.querySelector("#undo").addEventListener("click", () => {
  const previous = state.history.pop();
  if (previous) restore(previous);
});

els.serveCheck.addEventListener("change", () => {
  state.serveCheck = els.serveCheck.checked;
  render();
});

els.nearSide.addEventListener("change", () => {
  state.nearSide = els.nearSide.checked;
  render();
});

if (hasAi) {
  els.autoScoreAi.addEventListener("change", () => {
    state.ai.autoScore = els.autoScoreAi.checked;
    renderAiControls();
  });

  els.teamANearSide.addEventListener("change", () => {
    state.ai.teamANearSide = els.teamANearSide.checked;
    resetPlayerTracking();
    renderAiControls();
    drawOverlay(state.ai.lastCandidate);
  });

  els.startCamera.addEventListener("click", startCamera);
  els.startDemoCamera.addEventListener("click", startDemoCamera);
  els.clipButton.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      els.videoFile.click();
    }
  });
  els.videoFile.addEventListener("change", loadVideoFile);
  if (els.loadVideoUrl) els.loadVideoUrl.addEventListener("click", loadVideoUrl);
  if (els.videoUrl) {
    els.videoUrl.addEventListener("keydown", event => {
      if (event.key === "Enter") {
        event.preventDefault();
        loadVideoUrl();
      }
    });
  }
  els.toggleTracking.addEventListener("click", toggleTracking);
  els.calibrateCourt.addEventListener("click", beginCalibration);
  els.clearCalibration.addEventListener("click", clearCalibration);
  els.lockBirdie.addEventListener("click", beginBirdieLock);
  els.maskDistraction.addEventListener("click", beginDistractionMask);
  els.maskCurrentTarget.addEventListener("click", maskCurrentTarget);
  els.undoDistraction.addEventListener("click", undoDistractionZone);
  els.scanLights.addEventListener("click", learnCourtLights);
  els.saveSetup.addEventListener("click", saveVenueSetup);
  els.loadSetup.addEventListener("click", () => loadVenueSetup());
  els.clearSavedSetup.addEventListener("click", clearSavedVenueSetup);
  els.venueName.addEventListener("input", () => {
    state.ai.venue.name = els.venueName.value.slice(0, 40);
    state.ai.venue.message = "";
    renderVenueSetup();
  });
  els.visionCheck.addEventListener("click", runVisionCheck);
  if (els.tagMissingFeather) {
    els.tagMissingFeather.addEventListener("click", () => toggleValidationConditionTag("missingFeather"));
  }
  if (els.tagRuffledFeathers) {
    els.tagRuffledFeathers.addEventListener("click", () => toggleValidationConditionTag("ruffledFeathers"));
  }
  if (els.reviewStepBack) els.reviewStepBack.addEventListener("click", () => seekReviewFrame(-1));
  if (els.reviewAnalyzeFrame) els.reviewAnalyzeFrame.addEventListener("click", analyzeReviewFrame);
  if (els.reviewUseSuggestion) els.reviewUseSuggestion.addEventListener("click", useReviewFrameSuggestion);
  if (els.reviewPlayPause) els.reviewPlayPause.addEventListener("click", toggleReviewPlayback);
  if (els.reviewStepForward) els.reviewStepForward.addEventListener("click", () => seekReviewFrame(1));
  if (els.reviewSpeed) {
    els.reviewSpeed.addEventListener("change", () => setReviewPlaybackRate(els.reviewSpeed.value));
  }
  els.validateBirdieTracked.addEventListener("click", () => recordValidationSample("birdieTracked"));
  els.validateMissedBirdie.addEventListener("click", () => recordValidationSample("missedBirdie"));
  els.correctMissedBirdie.addEventListener("click", beginMissedBirdieCorrection);
  els.validateFalseLight.addEventListener("click", () => recordValidationSample("falseLight"));
  els.validateFalseGear.addEventListener("click", () => recordValidationSample("falseGear"));
  els.maskValidationTargets.addEventListener("click", applyValidationTargetMasks);
  els.exportValidation.addEventListener("click", exportValidationReport);
  els.clearValidation.addEventListener("click", clearValidationSamples);
  els.videoStage.addEventListener("click", handleVideoStageClick);
  els.recordMatch.addEventListener("click", startMatchRecording);
  els.stopRecording.addEventListener("click", stopMatchRecording);
  els.replayLast.addEventListener("click", replayLastMatchEvent);
  els.downloadRecording.addEventListener("click", downloadMatchRecording);
  els.exportMatch.addEventListener("click", exportMatchReport);
  els.saveMatch.addEventListener("click", saveCurrentMatch);
  els.highlightReel.addEventListener("click", playHighlightReel);
  els.broadcastOverlay.addEventListener("change", () => {
    state.match.broadcastOverlay = els.broadcastOverlay.checked;
    drawOverlay(state.ai.lastCandidate);
    renderMatchStudio();
  });
  els.matchTimeline.addEventListener("click", handleMatchEventClick);
  els.matchEvents.addEventListener("click", handleMatchEventClick);
  els.matchLibrary.addEventListener("click", handleMatchLibraryClick);
  document.querySelectorAll("[data-match-tag]").forEach(button => {
    button.addEventListener("click", () => {
      recordMatchEvent("tag", button.dataset.matchTag, `Tagged at score ${state.score[0]}-${state.score[1]}.`);
    });
  });
  els.applyAiCall.addEventListener("click", () => applyAiCall("accepted"));
  els.acceptAiCall.addEventListener("click", () => applyAiCall("accepted"));
  els.overturnAiCall.addEventListener("click", overturnPendingAiCall);
  els.replayAiCall.addEventListener("click", replayPendingAiCall);
  els.dismissAiCall.addEventListener("click", dismissPendingAiCall);
  els.challengeAiA.addEventListener("click", () => beginAiChallenge(0));
  els.challengeAiB.addEventListener("click", () => beginAiChallenge(1));
  els.clearAiCall.addEventListener("click", clearAiCall);
  if (els.askOpenAi) {
    els.askOpenAi.addEventListener("click", requestOpenAiCall);
    loadOpenAiConfig();
  }
}

els.teamNames.forEach(input => input.addEventListener("input", render));
els.court.addEventListener("click", markLanding);
els.court.addEventListener("keydown", event => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    const rect = els.court.getBoundingClientRect();
    markLanding({ clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 4 });
  }
});

if (hasAi) {
  els.cameraFeed.addEventListener("loadedmetadata", () => {
    els.videoEmpty.classList.add("hidden");
    drawOverlay();
    renderClipReviewControls();
    renderMatchStudio();
  });

  els.cameraFeed.addEventListener("error", () => {
    const urlSource = state.match.sourceMode === "clip" && state.match.sourceUrl && !state.match.sourceUrl.startsWith("blob:");
    if (!urlSource) return;
    const message = "The online video URL could not be loaded. Use a direct raw video file link, or download the clip and load it with Clip.";
    setClipSourceHint(message, "warn");
    if (state.ai.validation) state.ai.validation.message = message;
    setAiStatus("URL blocked", "warn");
    renderAiControls();
  });

  els.cameraFeed.addEventListener("pause", () => {
    if (state.ai.tracking && !state.ai.stream) stopTracking();
    renderClipReviewControls();
  });

  els.cameraFeed.addEventListener("play", () => {
    renderClipReviewControls();
  });

  els.cameraFeed.addEventListener("seeked", () => {
    if (state.ai.review?.analyzeAfterSeek) {
      state.ai.review.analyzeAfterSeek = false;
      analyzeReviewFrame();
    } else {
      renderClipReviewControls();
    }
  });

  els.cameraFeed.addEventListener("timeupdate", () => {
    if (
      state.match.replayEnd !== null &&
      els.cameraFeed.currentTime >= state.match.replayEnd
    ) {
      els.cameraFeed.pause();
      state.match.replayEnd = null;
      if (state.match.highlightPlaying) advanceHighlightReel();
    }
    renderClipReviewControls();
    renderMatchStudio();
  });
}

window.addEventListener("resize", drawOverlay);
window.addEventListener("beforeunload", releaseSourceUrl);

if (hasAi) loadVenueSetup({ silent: true });
syncControls();
render();
drawOverlay();
renderMatchStudio();
refreshMatchLibrary();
