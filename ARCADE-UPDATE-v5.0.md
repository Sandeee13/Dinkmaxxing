# Dinkmaxxing Arcade v5.0 | Canvas 2.5D

## Install
Extract and copy `arcade.html`, `arcade-online.js`, `arcade-server/`, and the entire `arcade-sprites/` folder into the existing GitHub repository, preserving folder structure. The existing queue `index.html`, `logo.jpg`, music and `arcade-config.js` must remain intact. Redeploy both Render services. No new server dependencies. The optional `tools/generate-athletes.py` is a development-only asset generator requiring Python and Pillow; it is not run by Render.

## Features
- Perspective-projected blue court, near/far scaling, baked surroundings, net mesh, painter's depth sorting, separate ground shadows and projected bounce/aim markers. Pointer aim uses the inverse of the camera projection, including Focus zoom.
- 32 offline rasterized PNG atlases, four athletes (male and female on each team), eight directions each, 228 cells per direction (7,296 total). Each of the 18 shots has four preparation and eight swing/recovery frames; separate ready, run and split-step frames. Stylized shaded 2D art, not photorealistic. Contact artwork uses fixed poses; impact rings use the exact game-world contact location.
- Lazy direction loading, nearest loaded orientation fallback and bounded atlas cache. Compressed atlas files total approximately 3 MB; initial four core atlases are loaded on menu startup. No runtime 3D engine.
- Focus: 60% simulation speed (was 68%), same 0.98 second maximum duration, subtle 2.5% camera zoom, softened scenery and stronger cinematic shading. Solo and multiplayer share the same rate.
- Based on v4.8, the last completed online-stability release; the earlier experimental v4.9 online tuning was not included. Existing 40% assist, forgiving contact, strategy, scoring and input protocol remain unchanged except for the Focus speed adjustment.

## Local checks
17 engine/network scripts passed using local Node and Playwright's bundled WebSocket library. Mobile Chromium: projection round-trip, actual tap-to-aim, running solo rally, 32 atlas loads, no page errors after fixing a bounce-effect rendering bug. HTTP route/MIME verified locally. Live Render, physical iPhone performance and the exact feel of the revised Focus speed remain unverified. Pre-rendered frames are stylized and fixed; they do not reproduce the earlier photorealistic concept art.
