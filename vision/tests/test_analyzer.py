import tempfile
import unittest
from pathlib import Path

import cv2
import numpy as np

from vision.analyzer import AnalysisOptions, analyze_video


class VideoAnalyzerTests(unittest.TestCase):
    def test_tracks_a_small_fast_object_in_a_synthetic_video(self):
        with tempfile.TemporaryDirectory() as directory:
            video_path = Path(directory) / "rally.avi"
            writer = cv2.VideoWriter(
                str(video_path),
                cv2.VideoWriter_fourcc(*"MJPG"),
                30,
                (320, 180),
            )
            self.assertTrue(writer.isOpened())
            expected = []
            for frame_index in range(36):
                frame = np.zeros((180, 320, 3), dtype=np.uint8)
                cv2.line(frame, (15, 160), (305, 160), (210, 210, 210), 2)
                x = 30 + frame_index * 5
                y = int(35 + 0.08 * (frame_index - 16) ** 2)
                expected.append((x, y))
                cv2.circle(frame, (x, y), 3, (255, 255, 255), -1)
                writer.write(frame)
            writer.release()

            result = analyze_video(
                video_path,
                AnalysisOptions(
                    max_width=640,
                    min_track_points=8,
                    brightness_threshold=170,
                    motion_threshold=18,
                ),
            )

        self.assertEqual(result["schemaVersion"], 1)
        self.assertEqual(result["engine"], "motion-v1")
        self.assertTrue(result["tracks"])
        best = next(track for track in result["tracks"] if track["id"] == result["bestTrackId"])
        self.assertGreaterEqual(best["pointCount"], 28)
        final_expected_x, final_expected_y = expected[-1]
        self.assertAlmostEqual(best["points"][-1]["x"], final_expected_x, delta=8)
        self.assertAlmostEqual(best["points"][-1]["y"], final_expected_y, delta=8)
        self.assertIn("experimental", result["disclaimer"].lower())

    def test_limits_decoded_frames_and_preserves_the_display_name(self):
        with tempfile.TemporaryDirectory() as directory:
            video_path = Path(directory) / "internal-input.avi"
            writer = cv2.VideoWriter(
                str(video_path),
                cv2.VideoWriter_fourcc(*"MJPG"),
                30,
                (160, 90),
            )
            self.assertTrue(writer.isOpened())
            for frame_index in range(12):
                frame = np.zeros((90, 160, 3), dtype=np.uint8)
                cv2.circle(frame, (20 + frame_index * 4, 40), 2, (255, 255, 255), -1)
                writer.write(frame)
            writer.release()

            result = analyze_video(
                video_path,
                AnalysisOptions(max_frames=5),
                source_name="student-rally.mov",
            )

        self.assertEqual(result["source"]["frameCount"], 5)
        self.assertEqual(result["source"]["fileName"], "student-rally.mov")
        self.assertTrue(any("frame limit" in warning.lower() for warning in result["warnings"]))


if __name__ == "__main__":
    unittest.main()
