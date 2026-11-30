# Dinkmaxxing Arcade v4.4 – Fluid Sprite Animation

Rendering-only update to v4.3. No server, gameplay physics, controls, shot timing, scoring, AI, or sound changes.

- Frame-time-based animation blending for preparation and recovery, and match-clock keyframes for each swing.
- Individual wrist and follow-through poses for all 18 existing shots. Overhead smash, low dink, extended drive and compact block preparation remain distinct.
- Continuous split-step stance width, balance-arm movement, stride cadence, and slight body bob/breathing.
- Paddle face anchored to the recorded contact point at impact, easing into follow-through. Removed the redundant hand-to-ball line.
- Retained the sprite artwork, nameplates, player highlights, perfect-contact effects, and fault banner.

Local verification: JavaScript syntax; all 18 pose profiles at simulated 30, 60 and 120 fps; real mobile Chromium canvas rendering and fault message. Actual device frame rates and live Render gameplay were not measured.

If updating v4.3, replace only arcade.html. The rest of the bundle is unchanged.
