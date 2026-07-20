import unittest

import numpy as np

from vision.tracking import Candidate, MotionDetector, TrajectoryTracker


class MotionDetectorTests(unittest.TestCase):
    def test_detects_current_bright_moving_object_not_its_old_location(self):
        previous = np.zeros((120, 200, 3), dtype=np.uint8)
        current = previous.copy()
        previous[50:54, 40:44] = 255
        current[53:57, 50:54] = 255

        detector = MotionDetector(
            motion_threshold=20,
            brightness_threshold=180,
            min_area=2,
            max_area=80,
        )
        candidates = detector.detect(previous, current)

        self.assertTrue(candidates)
        best = max(candidates, key=lambda candidate: candidate.confidence)
        self.assertAlmostEqual(best.x, 51.5, delta=2)
        self.assertAlmostEqual(best.y, 54.5, delta=2)

    def test_rejects_large_moving_white_regions_that_cannot_be_a_shuttle(self):
        previous = np.zeros((120, 200, 3), dtype=np.uint8)
        current = previous.copy()
        current[20:80, 30:100] = 255

        detector = MotionDetector(max_area=100)

        self.assertEqual(detector.detect(previous, current), [])


class TrajectoryTrackerTests(unittest.TestCase):
    def test_associates_a_smooth_fast_path_through_bright_distractors(self):
        tracker = TrajectoryTracker(max_distance=24, max_gap=2, min_track_points=5)

        for frame in range(10):
            shuttle = Candidate(
                x=20 + frame * 8,
                y=30 + frame * 3 + 0.25 * frame * frame,
                area=8,
                confidence=0.9,
            )
            distractor = Candidate(
                x=150,
                y=20 + (frame % 2),
                area=10,
                confidence=0.75,
            )
            tracker.update(frame, [distractor, shuttle])

        tracks = tracker.finish()
        best = max(tracks, key=lambda track: track.quality)

        self.assertEqual(len(best.points), 10)
        self.assertAlmostEqual(best.points[-1].x, 92, delta=1)
        self.assertGreater(best.mean_speed, 5)

    def test_closes_a_track_after_a_bounded_gap(self):
        tracker = TrajectoryTracker(max_distance=20, max_gap=1, min_track_points=3)
        for frame in range(3):
            tracker.update(frame, [Candidate(10 + frame * 4, 20, 5, 0.9)])
        tracker.update(3, [])
        tracker.update(4, [])

        tracks = tracker.finish()

        self.assertEqual(len(tracks), 1)
        self.assertEqual(len(tracks[0].points), 3)

    def test_discards_short_tracks_and_bounds_completed_track_memory(self):
        tracker = TrajectoryTracker(
            max_distance=20,
            max_gap=0,
            min_track_points=3,
            max_completed_tracks=2,
        )
        frame = 0
        for series in range(5):
            for offset in range(3):
                tracker.update(
                    frame,
                    [Candidate(10 + offset * 3, 20 + series * 2, 5, 0.9 - series * 0.02)],
                )
                frame += 1
            tracker.update(frame, [])
            frame += 1
        for _ in range(20):
            tracker.update(frame, [Candidate(180, 100, 5, 0.1)])
            frame += 1

        tracks = tracker.finish()

        self.assertEqual(len(tracks), 2)
        self.assertTrue(all(len(track.points) >= 3 for track in tracks))


if __name__ == "__main__":
    unittest.main()
