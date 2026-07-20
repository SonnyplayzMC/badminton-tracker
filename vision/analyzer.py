"""Decode a video and produce experimental shuttle trajectory candidates."""

from __future__ import annotations

from dataclasses import dataclass
from math import isfinite
from pathlib import Path
from time import perf_counter
from typing import Callable

import cv2

from .tracking import MotionDetector, TrajectoryTracker


@dataclass(frozen=True, slots=True)
class AnalysisOptions:
    max_width: int = 960
    max_frames: int = 18_000
    max_output_tracks: int = 6
    motion_threshold: int = 24
    brightness_threshold: int = 185
    min_candidate_area: int = 2
    max_candidate_area: int = 180
    max_candidates: int = 24
    max_track_distance: float = 42.0
    max_track_gap: int = 3
    min_track_points: int = 6
    progress_interval_frames: int = 15


ProgressCallback = Callable[[dict], None]


def _safe_number(value: float, fallback: float = 0.0) -> float:
    return float(value) if isfinite(value) else fallback


def analyze_video(
    input_path: str | Path,
    options: AnalysisOptions | None = None,
    progress_callback: ProgressCallback | None = None,
    *,
    source_name: str | None = None,
) -> dict:
    options = options or AnalysisOptions()
    input_path = Path(input_path)
    capture = cv2.VideoCapture(str(input_path))
    if not capture.isOpened():
        raise ValueError("OpenCV could not decode this video. Try MP4/H.264, MOV, WebM, MKV, or AVI.")

    if options.max_frames < 1:
        capture.release()
        raise ValueError("max_frames must be positive.")
    if options.max_output_tracks < 1:
        capture.release()
        raise ValueError("max_output_tracks must be positive.")

    started = perf_counter()
    try:
        source_width = int(capture.get(cv2.CAP_PROP_FRAME_WIDTH))
        source_height = int(capture.get(cv2.CAP_PROP_FRAME_HEIGHT))
        fps = _safe_number(capture.get(cv2.CAP_PROP_FPS), 0.0)
        advertised_frames = int(max(0, capture.get(cv2.CAP_PROP_FRAME_COUNT)))
        if source_width <= 0 or source_height <= 0:
            raise ValueError("The video does not contain a decodable picture track.")
        if fps <= 0:
            fps = 30.0

        scale = min(1.0, options.max_width / source_width) if options.max_width > 0 else 1.0
        analysis_width = max(1, int(round(source_width * scale)))
        analysis_height = max(1, int(round(source_height * scale)))
        scaled_area = scale * scale
        detector = MotionDetector(
            motion_threshold=options.motion_threshold,
            brightness_threshold=options.brightness_threshold,
            min_area=max(1, int(round(options.min_candidate_area * scaled_area))),
            max_area=max(4, int(round(options.max_candidate_area * max(scaled_area, 0.15)))),
            max_candidates=options.max_candidates,
        )
        tracker = TrajectoryTracker(
            max_distance=max(8.0, options.max_track_distance * max(scale, 0.35)),
            max_gap=options.max_track_gap,
            min_track_points=options.min_track_points,
        )

        previous = None
        processed_frames = 0
        while processed_frames < options.max_frames:
            ok, frame = capture.read()
            if not ok:
                break
            if scale != 1.0:
                frame = cv2.resize(frame, (analysis_width, analysis_height), interpolation=cv2.INTER_AREA)
            candidates = detector.detect(previous, frame) if previous is not None else []
            tracker.update(processed_frames, candidates)
            previous = frame
            processed_frames += 1

            if progress_callback and processed_frames % max(1, options.progress_interval_frames) == 0:
                advertised_total = min(advertised_frames, options.max_frames) if advertised_frames else 0
                total = max(advertised_total, processed_frames)
                progress_callback(
                    {
                        "type": "progress",
                        "progress": min(0.99, processed_frames / total) if total else 0.0,
                        "processedFrames": processed_frames,
                        "totalFrames": advertised_total,
                    }
                )
    finally:
        capture.release()

    if processed_frames == 0:
        raise ValueError("The video opened but contained no decodable frames.")

    completed_tracks = tracker.finish()[: options.max_output_tracks]
    inverse_scale = 1.0 / scale
    tracks = []
    for track in completed_tracks:
        points = []
        for point in track.points:
            x = max(0.0, min(source_width - 1.0, point.x * inverse_scale))
            y = max(0.0, min(source_height - 1.0, point.y * inverse_scale))
            points.append(
                {
                    "frame": point.frame,
                    "timeSeconds": round(point.frame / fps, 6),
                    "x": round(x, 3),
                    "y": round(y, 3),
                    "normalizedX": round(x / source_width, 7),
                    "normalizedY": round(y / source_height, 7),
                    "confidence": round(point.confidence, 5),
                    "observed": point.observed,
                }
            )
        tracks.append(
            {
                "id": track.id,
                "pointCount": len(points),
                "startTimeSeconds": points[0]["timeSeconds"],
                "endTimeSeconds": points[-1]["timeSeconds"],
                "quality": round(track.quality, 5),
                "meanSpeedPixelsPerFrame": round(track.mean_speed * inverse_scale, 3),
                "points": points,
            }
        )

    elapsed = max(0.000001, perf_counter() - started)
    warnings = [
        "This motion baseline assumes a stable camera and may confuse players, lights, shoes, and court lines with the shuttle.",
        "Timestamps currently assume constant frame rate; preserve decoder presentation timestamps before evaluating variable-frame-rate phone video.",
    ]
    if not tracks:
        warnings.insert(0, "No trajectory met the minimum track-length requirement.")
    if processed_frames >= options.max_frames:
        warnings.append(
            f"Analysis stopped at the configured {options.max_frames}-frame limit; split longer videos into rally clips."
        )
    if analysis_width < 640:
        warnings.append("The source video is low resolution for a distant shuttlecock.")

    if progress_callback:
        progress_callback(
            {
                "type": "progress",
                "progress": 1.0,
                "processedFrames": processed_frames,
                "totalFrames": processed_frames,
            }
        )

    return {
        "schemaVersion": 1,
        "engine": "motion-v1",
        "engineVersion": "1.0.0",
        "source": {
            "fileName": (source_name or input_path.name).replace("\\", "/").rsplit("/", 1)[-1],
            "width": source_width,
            "height": source_height,
            "fps": round(fps, 5),
            "frameCount": processed_frames,
            "durationSeconds": round(processed_frames / fps, 5),
            "analysisWidth": analysis_width,
            "analysisHeight": analysis_height,
        },
        "processing": {
            "elapsedSeconds": round(elapsed, 5),
            "framesPerSecond": round(processed_frames / elapsed, 3),
            "framesProcessed": processed_frames,
        },
        "bestTrackId": tracks[0]["id"] if tracks else None,
        "tracks": tracks,
        "warnings": warnings,
        "disclaimer": "Experimental candidate tracking only. This is not validated for automatic scoring or line judging.",
    }
