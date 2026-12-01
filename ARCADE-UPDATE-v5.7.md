# Dinkmaxxing Arcade v5.7 — Ball physics

Complete update based on v5.6. Retains all 320 athletic animation pages, audio, controls, Tactical Focus, scoring, AI and online transport optimizations.

- Spin-dependent effective flight acceleration and pace: positive spin increases downward curvature and makes the ball carry farther forward after bouncing. Backspin reduces rebound height and produces a lower, skidding trajectory. The flight solver still calculates the selected landing target analytically.
- Dead dinks lose almost all horizontal velocity on the first bounce; badly overcharged dead dinks can still pop up. Low bounce height and stretched rebound timing preserve an arcade-friendly return window.
- Contact height, player reach, body positioning, movement and contact quality set a bounded paddle-face loft adjustment. It modifies flight curvature, loft and pace while preserving the chosen aim. Clean kitchen dinks retain tight net clearance. No additional control is required.
- Hard shots briefly squash the drawn ball along its flight direction and then return to a circle. This is visual only, driven by shot age and speed; collision dimensions are unchanged.
- Net tape has deterministic glancing deflection, roll-over, short drop and rejection responses based on crossing height, speed, vertical velocity and spin. Rejected balls stop at the net with a fault. Successful tape contacts update the landing marker and receiver assignment. Serve landing rules still apply.
- Shared solver, spin, rebound and tape functions are identical in the solo client and authoritative multiplayer engine. No new production dependency.

Validation: 14 engine/physics scripts, including 216 controlled flight solutions, 13 actual post-bounce return cases, four tape outcomes and comparative spin/face tests. Four local WebSocket integration scripts passed (test-only Playwright bundled WebSocket implementation; production continues to use its declared ws dependency). Mobile-sized Chromium in-page harness verified the transient compression effect, recovery, loaded sprites and no page errors. Local HTTP navigation was blocked in the test environment. Actual iPhone performance, production Render deployment and live multiplayer on real devices have not been tested. The model uses bounded effective acceleration and extended rebound timing, not a measured professional ball/aerodynamic simulation.

Installation: Extract the ZIP into your existing repository and replace matching files. Keep index.html, logo.jpg and arcade-config.js. Commit and push via GitHub Desktop. Both Render services should redeploy. Do not upload the ZIP itself.
