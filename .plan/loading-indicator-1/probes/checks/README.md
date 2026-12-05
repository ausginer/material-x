# Checks

Scripts that established the research's measurements, run in the container with `node <script>`. Those that open a browser use the locked `playwright` from the repository's root. Those that import `geometry.ts` expect the [`clip-path` probe](../clip-path/README.md) copied back to `packages/material-x/src/loading-indicator-proto/`, and those that read Storybook also expect `just docs-dev` on port 6006. Those that read the spec video take its path as an argument; the video isn't in the repository.

- `geo-check.ts` — the shapes' geometry against `MaterialShapes.kt`.
- `size.ts` — the size of the morph keyframes as `polygon()`, compressed.
- `simple.mjs`, `pulse2.mjs`, `sync.mjs`, `live.mjs` — renders of the prototype in headless Chromium, paused and live, and the pulse against the measured table.
- `curve-fit.mjs` — the motion tokens' curves against Compose's spring over 650 ms, and a fitted `cubic-bezier()`.
- `fit-overlay.ts` — the overlay's scale and rotation, fitted on the video's rest frames.
- `sweep.mjs` — the overlay's mismatch on early-tick frames by the first tick's time, for one curve.
- `endcheck.mjs` — the rotation that best aligns each frame, at the start and the end of the video's loop.
