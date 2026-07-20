"""Small-object motion detection and bounded temporal association.

This is an intentionally transparent baseline. It is useful for stable-camera
experiments and for exercising the product pipeline, but it is not a trained
badminton model and must not be treated as line-judge evidence.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from math import hypot
from statistics import fmean

import cv2
import numpy as np


@dataclass(frozen=True, slots=True)
class Candidate:
    x: float
    y: float
    area: float
    confidence: float
    width: int = 0
    height: int = 0
    brightness: float = 0.0
    motion: float = 0.0


@dataclass(frozen=True, slots=True)
class TrackPoint:
    frame: int
    x: float
    y: float
    confidence: float
    observed: bool = True


@dataclass(frozen=True, slots=True)
class CompletedTrack:
    id: int
    points: tuple[TrackPoint, ...]
    quality: float
    mean_speed: float


@dataclass(slots=True)
class _ActiveTrack:
    id: int
    points: list[TrackPoint] = field(default_factory=list)
    velocity_x: float = 0.0
    velocity_y: float = 0.0
    missed: int = 0

    def predicted_position(self, frame: int) -> tuple[float, float]:
        last = self.points[-1]
        elapsed = max(1, frame - last.frame)
        return (
            last.x + self.velocity_x * elapsed,
            last.y + self.velocity_y * elapsed,
        )

    def append(self, frame: int, candidate: Candidate) -> None:
        if self.points:
            last = self.points[-1]
            elapsed = max(1, frame - last.frame)
            measured_x = (candidate.x - last.x) / elapsed
            measured_y = (candidate.y - last.y) / elapsed
            smoothing = 0.55 if len(self.points) > 1 else 0.0
            self.velocity_x = smoothing * self.velocity_x + (1 - smoothing) * measured_x
            self.velocity_y = smoothing * self.velocity_y + (1 - smoothing) * measured_y
        self.points.append(TrackPoint(frame, candidate.x, candidate.y, candidate.confidence))
        self.missed = 0


class MotionDetector:
    """Find small, bright regions that changed between adjacent frames."""

    def __init__(
        self,
        *,
        motion_threshold: int = 24,
        brightness_threshold: int = 185,
        min_area: int = 2,
        max_area: int = 180,
        max_candidates: int = 24,
    ) -> None:
        self.motion_threshold = int(motion_threshold)
        self.brightness_threshold = int(brightness_threshold)
        self.min_area = int(min_area)
        self.max_area = int(max_area)
        self.max_candidates = int(max_candidates)

    def detect(self, previous: np.ndarray, current: np.ndarray) -> list[Candidate]:
        if previous.shape != current.shape:
            raise ValueError("Adjacent frames must have the same shape.")
        if current.ndim != 3 or current.shape[2] != 3:
            raise ValueError("Frames must be BGR color images.")

        previous_gray = cv2.cvtColor(previous, cv2.COLOR_BGR2GRAY)
        current_gray = cv2.cvtColor(current, cv2.COLOR_BGR2GRAY)
        difference = cv2.absdiff(previous_gray, current_gray)
        moving = difference >= self.motion_threshold
        bright = current_gray >= self.brightness_threshold
        mask = np.where(moving & bright, 255, 0).astype(np.uint8)

        count, _labels, stats, centroids = cv2.connectedComponentsWithStats(mask, connectivity=8)
        candidates: list[Candidate] = []
        for component in range(1, count):
            x, y, width, height, area = stats[component]
            area = int(area)
            if area < self.min_area or area > self.max_area:
                continue
            if width < 1 or height < 1:
                continue

            region_mask = mask[y : y + height, x : x + width] > 0
            brightness = float(current_gray[y : y + height, x : x + width][region_mask].mean())
            motion = float(difference[y : y + height, x : x + width][region_mask].mean())
            compactness = area / max(1, width * height)
            aspect_ratio = max(width, height) / max(1, min(width, height))
            shape_score = compactness * min(1.0, 3.0 / aspect_ratio)
            brightness_score = max(0.0, min(1.0, (brightness - self.brightness_threshold) / max(1, 255 - self.brightness_threshold)))
            motion_score = max(0.0, min(1.0, motion / 160.0))
            size_score = max(0.0, 1.0 - abs(area - 12) / max(12, self.max_area))
            confidence = (
                0.34 * brightness_score
                + 0.30 * motion_score
                + 0.22 * shape_score
                + 0.14 * size_score
            )
            center_x, center_y = centroids[component]
            candidates.append(
                Candidate(
                    x=float(center_x),
                    y=float(center_y),
                    area=float(area),
                    confidence=float(max(0.0, min(1.0, confidence))),
                    width=int(width),
                    height=int(height),
                    brightness=brightness,
                    motion=motion,
                )
            )

        candidates.sort(key=lambda candidate: candidate.confidence, reverse=True)
        return candidates[: self.max_candidates]


class TrajectoryTracker:
    """Associate detections with constant-velocity tracks using bounded state."""

    def __init__(
        self,
        *,
        max_distance: float = 36.0,
        max_gap: int = 3,
        min_track_points: int = 6,
        max_active_tracks: int = 32,
        max_completed_tracks: int = 64,
        minimum_candidate_confidence: float = 0.18,
    ) -> None:
        self.max_distance = float(max_distance)
        self.max_gap = int(max_gap)
        self.min_track_points = int(min_track_points)
        self.max_active_tracks = int(max_active_tracks)
        self.max_completed_tracks = int(max_completed_tracks)
        if self.max_completed_tracks < 1:
            raise ValueError("max_completed_tracks must be positive.")
        self.minimum_candidate_confidence = float(minimum_candidate_confidence)
        self._next_id = 1
        self._active: list[_ActiveTrack] = []
        self._completed: list[_ActiveTrack] = []
        self._finished = False

    def update(self, frame: int, candidates: list[Candidate]) -> None:
        if self._finished:
            raise RuntimeError("Cannot update a finished tracker.")
        usable = [
            candidate
            for candidate in candidates
            if candidate.confidence >= self.minimum_candidate_confidence
        ]

        possible_matches: list[tuple[float, int, int]] = []
        for track_index, track in enumerate(self._active):
            predicted_x, predicted_y = track.predicted_position(frame)
            gate = self.max_distance * (1 + 0.45 * track.missed)
            for candidate_index, candidate in enumerate(usable):
                distance = hypot(candidate.x - predicted_x, candidate.y - predicted_y)
                if distance <= gate:
                    confidence_credit = candidate.confidence * gate * 0.15
                    possible_matches.append((distance - confidence_credit, track_index, candidate_index))
        possible_matches.sort()

        matched_tracks: set[int] = set()
        matched_candidates: set[int] = set()
        for _cost, track_index, candidate_index in possible_matches:
            if track_index in matched_tracks or candidate_index in matched_candidates:
                continue
            self._active[track_index].append(frame, usable[candidate_index])
            matched_tracks.add(track_index)
            matched_candidates.add(candidate_index)

        survivors: list[_ActiveTrack] = []
        for track_index, track in enumerate(self._active):
            if track_index not in matched_tracks:
                track.missed += 1
            if track.missed > self.max_gap:
                self._retire(track)
            else:
                survivors.append(track)
        self._active = survivors

        for candidate_index, candidate in enumerate(usable):
            if candidate_index in matched_candidates:
                continue
            track = _ActiveTrack(self._next_id)
            self._next_id += 1
            track.append(frame, candidate)
            self._active.append(track)

        if len(self._active) > self.max_active_tracks:
            self._active.sort(key=self._live_track_score, reverse=True)
            retired = self._active[self.max_active_tracks :]
            for track in retired:
                self._retire(track)
            self._active = self._active[: self.max_active_tracks]

    def finish(self) -> list[CompletedTrack]:
        if not self._finished:
            for track in self._active:
                self._retire(track)
            self._active = []
            self._finished = True
        completed = [
            self._to_completed(track)
            for track in self._completed
            if len(track.points) >= self.min_track_points
        ]
        completed.sort(key=lambda track: (track.quality, len(track.points)), reverse=True)
        return completed

    def _retire(self, track: _ActiveTrack) -> None:
        if len(track.points) < self.min_track_points:
            return
        self._completed.append(track)
        if len(self._completed) > self.max_completed_tracks:
            self._completed.sort(key=self._live_track_score, reverse=True)
            del self._completed[self.max_completed_tracks :]

    @staticmethod
    def _speeds(track: _ActiveTrack) -> list[float]:
        speeds = []
        for previous, current in zip(track.points, track.points[1:]):
            elapsed = max(1, current.frame - previous.frame)
            speeds.append(hypot(current.x - previous.x, current.y - previous.y) / elapsed)
        return speeds

    def _live_track_score(self, track: _ActiveTrack) -> float:
        mean_confidence = fmean(point.confidence for point in track.points)
        speed = fmean(self._speeds(track)) if len(track.points) > 1 else 0.0
        return len(track.points) * mean_confidence * (0.45 + min(1.0, speed / 4.0))

    def _to_completed(self, track: _ActiveTrack) -> CompletedTrack:
        speeds = self._speeds(track)
        mean_speed = fmean(speeds) if speeds else 0.0
        mean_confidence = fmean(point.confidence for point in track.points)
        length_score = min(1.0, len(track.points) / max(self.min_track_points * 2, 1))
        motion_score = min(1.0, mean_speed / 4.0)
        quality = mean_confidence * (0.35 + 0.65 * motion_score) * (0.55 + 0.45 * length_score)
        return CompletedTrack(
            id=track.id,
            points=tuple(track.points),
            quality=float(max(0.0, min(1.0, quality))),
            mean_speed=float(mean_speed),
        )
