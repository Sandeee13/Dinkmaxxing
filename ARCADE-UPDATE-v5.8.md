# Dinkmaxxing Arcade 5.8

Complete cumulative arcade update from v5.7. Extract and overlay the repository root, preserving index.html, logo.jpg and arcade-config.js. Redeploy both Render services.

- Baked satin court lighting, net shadow and cached soft player shadows; no live reflection renderer.
- Articulated paddle faces, edge guards and grips; sleeve trim and wristbands on articulated shot poses. Existing movement sprite artwork remains unchanged.
- Spin-, speed- and quality-dependent trails, with rotating ball markings and retained perfect-contact effects.
- Optional local haptics via the browser Vibration API, when supported. Shot-specific audio intensity scales with contact quality and compression.
- Explicit shot buffering extended from 1.55 to 1.85 simulation seconds; pending shots remain tied to the current incoming flight in multiplayer. No automatic selection or hitting without input.
- Earlier visible AI prep and shared acceleration/braking model in solo, server and local prediction. Manual top speed unchanged; kitchen momentum rules retained.
- Updated tests for finite acceleration and retreat timing. Local engine and networking regressions passed; network tests used a local WebSocket implementation shim because the production dependency was not installed in the test environment. Mobile-sized Chromium smoke test passed. Real iPhone, physical haptics, sustained FPS and deployed Render latency not measured.
