# Arcade v3.3 — Fluid player animation

Based on v3.2. Rendering only: continuous direction-sensitive foot cycles, eased
ready stance and charge poses, shoulder rotation, animated counterbalance arm,
contact-synchronized impact, eased follow-through and recovery for all 13 shots.
Visual state is kept separately from game physics and network state. Existing
shot profiles, timing meters, kitchen behavior, music, scoring, controls and
network protocol are unchanged.

If v3.2 is installed, replace only `arcade.html` in the GitHub repository root.
Otherwise upload the complete archive (the same file layout as the v3.2 update).
Keep your existing `index.html`, `arcade-config.js`, logo and Render settings.

Tests: JavaScript syntax; local Chromium mobile-size renderer with all 13
preparation/strike/recovery poses; existing server simulation, assist, tactical,
scoring, speed, bounce and kitchen tests. Browser file/HTTP navigation was blocked
by this environment, so the renderer was loaded inline for the visual tests.
Live WebSocket, actual-device and sustained frame-rate tests were not performed.
No live deployment was changed.
