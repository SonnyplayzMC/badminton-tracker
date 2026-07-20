# Badminton shuttle tracking research

## Recommendation

Keep `motion-v1` as the free, debuggable system test. Build the next serious engine around TrackNetV3, but do not replace the baseline until both engines can run against the same labeled clips and metrics.

The product pipeline should remain:

```text
video -> decode -> candidate heatmaps -> trajectory association -> human-reviewed result
                         |                       |
                    model evidence          temporal evidence
```

This separation matters. A detector answers “where might a shuttle be in this frame?” A tracker answers “which detections form one physically plausible flight over time?” Line judging additionally requires court calibration and a defensible landing-event model.

## What is implemented now

- `vision/tracking.py`: adjacent-frame motion/brightness candidates plus bounded constant-velocity association.
- `vision/analyzer.py`: aspect-ratio-preserving video decoding and a versioned JSON result.
- `video-analysis-jobs.js`: bounded uploads, one worker, two queued jobs, a hard processing deadline, progress, cancellation, stale-result protection, terminal-result eviction, and cleanup.
- `video-analyzer.js`: upload/poll/cancel UI, timestamp synchronization, overlays, and export.

It analyzes every decoded frame. A 1920×1080 source is resized to 960×540 by default; a 640×360 source is not enlarged. The older browser experiment's approximately 300-pixel working canvas is unrelated to this new Python path.

## Model research

### TrackNetV3: recommended next engine

The [official TrackNetV3 repository](https://github.com/qaz812345/TrackNetV3) and [paper](https://people.cs.nycu.edu.tw/~yushuen/data/TrackNetV3.pdf) describe an eight-frame heatmap model, a median-background input, and optional trajectory inpainting. The repository is MIT-licensed and reports strong benchmark results and 25.11 FPS, but those numbers are not measurements on this app, this laptop, or casual phone footage.

Integration work is non-trivial: the reference environment is old, some device handling assumes CUDA, input is 512×288, and the checkpoint is distributed separately. No separate license for the pretrained weights or explicit redistribution license for the linked dataset was located during this review. Confirm those rights or train a clean model before commercial distribution.

### Useful comparisons

- [WASB](https://github.com/nttcom/WASB-SBDT) is an MIT-licensed later shuttlecock-detection benchmark and comparison point.
- [TOTNet](https://github.com/AugustRushG/TOTNet) is a newer trajectory-reconstruction research direction, but its published training setup is much heavier than this beginner project needs.
- [MonoTrack](https://github.com/jhwang7628/monotrack) is useful architectural reading, but its Adobe research license is non-commercial, so it is not the default product dependency.

Avoid quietly adding a general detector whose license changes the whole app's obligations. For example, Ultralytics packages are offered under AGPL and enterprise terms; review compatibility before use.

## Proposed TrackNet adapter

Do this behind the same analyzer contract rather than rewriting the UI:

1. Port only inference to current PyTorch and remove CUDA-only assumptions.
2. Load a checkpoint explicitly; never download code or weights during a user request.
3. Decode overlapping eight-frame windows in order.
4. Convert heatmaps into candidate coordinates with confidence and “no shuttle” states.
5. Feed candidates through temporal association or the model's inpainting stage.
6. Emit the existing schema with `engine: "tracknet-v3"`.
7. Benchmark CPU and Apple Metal independently before offering live mode.

Batch upload should remain the first supported path. Live capture should ship only if the target laptop sustains the chosen frame rate without an unbounded frame backlog; otherwise sample frames or clearly label delayed analysis.

## Evidence ladder

### 1. Software correctness

- Upload limits and content handling work.
- Frames preserve order and timestamps.
- Cancellation prevents stale publication.
- Coordinates remain inside the source frame.
- Temporary video files are removed.

### 2. Synthetic vision checks

- Known moving dots produce a temporally ordered track.
- Empty and corrupted clips fail safely.
- Distractors and short flashes do not become long tracks.

Synthetic checks are necessary but cannot establish badminton accuracy.

### 3. Held-out real-video evaluation

Create a small, legally usable dataset that is never tuned on after it becomes the test set. Label shuttle visibility and center position per frame, plus occlusions and landing events. Report:

- visible-shuttle recall;
- false positives per second;
- track coverage;
- localization error in pixels and normalized frame width;
- identity switches or broken trajectories;
- landing-event timing error;
- processing FPS and peak memory on the target computer.

Slice results by resolution, camera distance, fixed versus moving camera, lighting, motion blur, occlusion, and background clutter. Report failures, not just an average.

### 4. Product safety gate

Do not award points automatically until a written acceptance threshold is met on held-out real clips. Until then, present tracks as inspectable suggestions with source timestamps and require a human decision.

## Court and landing analysis

Pixel coordinates are not court coordinates. A user-assisted four-corner calibration can estimate a homography from the flat court plane into a top-down map. That transform helps locate floor contacts and lines, but it does not reconstruct an airborne shuttle's true 3D position. Landing detection needs temporal evidence around the final descent/contact, not merely the last visible pixel.

## Cost and privacy

The implemented OpenCV/NumPy pipeline has no per-video API charge and keeps video on the local machine. A future local TrackNet engine also has no per-call provider fee, though training or GPU hosting can cost money.

Sending every frame to a general cloud vision model is a poor default tracker: it adds upload/privacy concerns, variable latency, per-request cost, and weak frame-to-frame identity guarantees. A multimodal model can still help with an occasional human-triggered explanation or review; it should not be the source of trajectory truth.
