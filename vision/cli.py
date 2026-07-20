"""Command-line boundary used by the local Node job coordinator."""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import sys

if __package__ in {None, ""}:
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from vision.analyzer import AnalysisOptions, analyze_video


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Analyze a badminton video locally.")
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--max-width", type=int, default=960)
    parser.add_argument("--max-frames", type=int, default=18_000)
    parser.add_argument("--display-name", default=None)
    return parser.parse_args()


def emit_progress(event: dict) -> None:
    print(json.dumps(event, separators=(",", ":")), flush=True)


def main() -> int:
    args = parse_args()
    if not args.input.is_file():
        raise ValueError("Input video does not exist.")
    if args.max_width < 160 or args.max_width > 3840:
        raise ValueError("max-width must be between 160 and 3840 pixels.")
    if args.max_frames < 1 or args.max_frames > 216_000:
        raise ValueError("max-frames must be between 1 and 216000.")

    result = analyze_video(
        args.input,
        AnalysisOptions(max_width=args.max_width, max_frames=args.max_frames),
        emit_progress,
        source_name=args.display_name,
    )
    args.output.parent.mkdir(parents=True, exist_ok=True)
    temporary = args.output.with_suffix(f"{args.output.suffix}.tmp")
    temporary.write_text(json.dumps(result, separators=(",", ":")), encoding="utf-8")
    os.replace(temporary, args.output)
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as error:
        print(str(error), file=sys.stderr)
        raise SystemExit(1)
