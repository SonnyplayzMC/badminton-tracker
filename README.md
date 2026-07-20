# Badminton Tracker

A local scoreboard, browser camera experiment, and batch video-analysis lab.

## Quick start

Install the free Python vision runtime once:

```sh
npm run setup:vision
```

Then start the loopback-only server:

```sh
npm start
```

Open:

- [http://127.0.0.1:4173/analyze.html](http://127.0.0.1:4173/analyze.html) for uploaded-video analysis.
- [http://127.0.0.1:4173/ai.html](http://127.0.0.1:4173/ai.html) for the camera experiment.
- [http://127.0.0.1:4173/index.html](http://127.0.0.1:4173/index.html) for manual scoring.

Do not double-click the HTML files. Browsers grant camera access on localhost or HTTPS, and the video analyzer needs the local server and Python worker.

## Video analyzer

The analyzer can:

1. Preview an MP4, MOV, WebM, MKV, M4V, or AVI clip.
2. Stream it to this computer's loopback server with a 250 MB default limit.
3. Decode frames with OpenCV and preserve the source aspect ratio while shrinking only videos wider than 960 pixels.
4. Find small bright moving regions and link temporally consistent candidates.
5. Draw the best candidate tracks over video playback and export timestamped JSON.
6. Cancel work without allowing a stale result to overwrite the UI.

Only one analysis process runs at a time and two more jobs may wait. Temporary uploads are isolated per job and removed after completion, failure, cancellation, or shutdown.

The default safety ceiling is 18,000 decoded frames. Split a long match into rally clips; this improves both tracking quality and reviewability.

`motion-v1` is a transparent walking skeleton, not a trained shuttle detector. It works best with a fixed tripod, a clear court, good light, and a shuttle large enough to occupy several pixels. It may track shoes, lights, people, or court markings. Automatic scoring remains disabled.

See [docs/TRACKING_RESEARCH.md](docs/TRACKING_RESEARCH.md) for the researched model direction, licensing notes, and the evidence required before claiming real accuracy.

## Camera experiment

On `ai.html`, press **Camera**, grant permission, then press **Start tracker**. **Demo feed** is synthetic and proves only that the UI pipeline runs.

The original browser tracker downsamples frames and uses brightness, motion, shape, and trajectory rules. It is not a trained model. A phone cannot connect to the loopback server as shipped; a phone deployment needs HTTPS and an explicit network/privacy design.

## Cost and optional cloud review

Video tracking is entirely local and costs $0 per clip beyond the computer's electricity. OpenCV and NumPy are open-source dependencies.

The separate one-frame review on `ai.html` defaults to `AI_JUDGE_MODE=mock`, so it makes no network request and costs $0. Live OpenAI review is opt-in through `.env.local`; it reviews one still image per button press and is deliberately not used as a 30-frame-per-second tracker.

Never commit `.env.local` or API keys.

## Tests

```sh
npm test
```

The suite covers camera lifecycle, request ordering, scoring safety, API boundaries, upload limits, queueing, cancellation, browser result helpers, small-object detection, temporal association, and a synthetic video pipeline.

Passing synthetic tests proves software plumbing—not badminton accuracy. Real claims require held-out labeled footage across viewpoints, resolution, lighting, blur, and occlusion.
