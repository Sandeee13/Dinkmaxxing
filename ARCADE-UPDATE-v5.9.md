# Dinkmaxxing Arcade v5.9: performance, multiplayer and court audio

Cumulative update based on v5.8. Preserve your existing queue manager index.html, logo.jpg, and arcade-config.js. Extract the ZIP into the local repository, commit, push, and redeploy both Render services.

## Performance and multiplayer
- 24 priority sprite pages are requested before a solo match or during multiplayer lobby/ready flow. Loads use two concurrent asynchronous decodes, an existing byte-budgeted cache, a nine-second timeout, and existing motion/arm fallback if an asset fails. Other directions and shot variants continue loading on demand; all 320 pages remain included, not all decoded at once.
- Render on the browser's animation callback cadence, including 120 Hz where available. Under sustained overload the adaptive controller can lower resolution or cap high-refresh rendering at 60 FPS. The 120 Hz physics step, authoritative server snapshot cadence and game rules are unchanged.
- Adaptive backing resolution uses a bounded scale of 0.72–1.15 times the baseline device-pixel ratio cap (1.25), and hysteresis. No per-frame layout measurement is needed.
- Local movement replay starts at the estimated snapshot timestamp rather than subtracting another one-way delay. Replay uses bounded simulation steps; remote motion uses endpoint-bounded velocity-aware interpolation, with bounded extrapolation. Reconciliation uses error-sensitive correction and court bounds. Actual network latency still depends on the connection and server.
- Browser console: arcadePerfStats() reports frame gaps, draw cost, cache counters, render dimensions, estimated refresh rate, cap state and preload progress.

## Audio
- Distance-based footsteps, speed-dependent cadence and intensity; braking/reversal squeaks with cooldowns.
- Paddle impact brightness, noise and volume vary with contact quality, power and shot type. Stereo pan and distance attenuation for paddle contacts, bounces, perfect-shot cues and movement. Falls back to centered audio if StereoPannerNode is unavailable.
- Subtle synthesized outdoor wind-like ambience. Independent Court sounds toggle in solo/online pause menu controls ambience and footwork; music and existing haptics are unchanged. No added audio downloads or new dependencies.

## Verification
- All 14 engine tests and four local server-network tests passed, using the local Playwright-bundled ws test shim (deployment uses the existing ws dependency).
- Mobile-sized Chromium test verified 24/24 priority sprite pages loaded, synthesized footstep/brake triggers, distance gain, and adaptive resolution (455×581 to 400×512 under synthetic load). HTTP navigation was blocked in the test environment, so the browser harness loaded the actual local sprite bytes as data URLs and injected scripts. Physical 120 Hz, iPhone Safari, actual audio perception, and live Render multiplayer have not been tested.
- No change to the 320 sprite images or server simulation physics.
