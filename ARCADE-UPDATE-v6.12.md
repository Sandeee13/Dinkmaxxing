# Dinkmaxxing Arcade v6.12 — Shot animation and net depth

- All 18 shots have independent render-only choreography: paddle orientation at preparation/contact/follow-through, torso twist, knee bend, weight shift, stance, elbow spread, free-arm movement and recovery timing. Existing hand/contact profiles and impact alignment are retained; shot preparation uses the actual selected shot instead of substituting a dink for some opponent shots.
- The ball and held serve ball are now included in world-depth scene sorting. Far-side balls are drawn before the net; near-side balls afterward. Trail segments crossing the net plane are split at the crossing, and trail particles respect the same depth order. Mesh contrast is slightly stronger while remaining transparent.
- Existing camera, slim model geometry, team colors, charging indicators, landing indicators, controls, shot physics, queue and server are preserved.
- JavaScript syntax passed. Local mobile-sized Chromium in-page test rendered 1,728 model pose combinations across 18 distinct shot profiles without page errors and verified actual draw order on both sides of the net. The net preview is a staged scene rendered by the actual game, not an edited image. Real-device performance and deployed multiplayer have not been tested.

Extract into the existing repository, replacing matching files. Preserve deployment-specific arcade-config.js settings.
