# Dinkmaxxing Arcade v5.5 — Frame pacing update

Complete upgrade from v5.4. All 463 poses per athlete/direction (14,816 overall) retained; raster frames are now 96×120 rather than 128×160. A direction's locomotion and shots are stored in four separate pages (128 pages total). Motion pages are warmed progressively; shot pages are decoded asynchronously in a two-load queue with a byte-limited cache. If a new shot page is not ready, an already-loaded direction/pose is used temporarily. This avoids repeatedly decoding 39 MB atlases during a rally.

- Render every available refresh on typical 60 Hz displays, cap higher-refresh displays near 60 FPS, interpolate solo player/ball positions between fixed physics steps.
- Retain the 120 Hz simulation, rules, shots, court projection, and Tactical Focus slowdown. Remove the per-frame full-canvas CSS filter while retaining the vignette, zoom, and softened environment.
- Remove forced layout reads when tactical shot pads change; avoid reallocating canvas for unchanged dimensions.
- Keep online playout monotonic, reducing stop-start interpolation while retaining existing prediction, snapshots, and reconnect logic.
- Server serves the new sprite filenames. Existing queue index.html, logo.jpg and arcade-config.js are not included and must remain unchanged.

Testing: 128 PNGs validated, JavaScript syntax checks passed, 12 local engine regression scripts passed. In one 6.5-second mobile-sized Chromium run per version, average draw intervals were 20.76 ms (v5.4) and 17.02 ms (v5.5); average JS draw time 6.86 ms and 0.60 ms; gaps above 25 ms 15 and 6; largest gaps 681.8 and 73 ms. This is a synthetic local comparison, not a measurement on iPhone or Render. Live online tests were not performed. Diagnostic: window.arcadePerfStats() in the browser console reports recent frame timing and sprite cache statistics.

Install by extracting and copying into the existing GitHub repository, replacing matching files, committing and pushing. Both Render services need to redeploy. Old unsuffixed sprite PNGs (athlete-0-0.png, etc.) are no longer used; optional to delete them from the repository. Do not delete the new suffixed files.
