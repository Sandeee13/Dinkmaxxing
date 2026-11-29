# Arcade v3.0: shot pace refinement

Based on the v2.9 Arcade update. Upload the ZIP contents to the existing GitHub repository on main. Keep index.html, logo.jpg, arcade-config.js and all Render settings unchanged. Both Render services should automatically redeploy; existing matches will end on server restart. Reload all devices after deployment.

- Fast-shot flight now uses bounded, shot-specific effective downward curvature to avoid unnecessary slowing for net clearance. This is an arcade approximation of topspin and drag, not a calibrated real-world aerodynamic simulation.
- Speed-up and Counter are much faster than Dink and Reset. Drive, Roll, Smash, Power Serve and Topspin Serve have separate pace tuning. Charge level and contact quality affect the attacking pace. Soft-shot profiles and targeting are unchanged.
- Bounce predictions and actual first-bounce physics use the same rebound model; normal profile gravity resumes after impact. Fast-shot motion trails reflect actual speed.
- Solo and multiplayer flight solvers use the same tuning. Tactical legality, contextual cues, 11-point scoring, full assist, music, no-zoom, rematches and queue navigation remain in place.
- Tests: node test-speed.cjs (27 speed-up combinations, relative pace, charge, trajectory and legal landings), test.cjs, test-tactics.cjs, test-lag.cjs, test-assist.cjs, test-scoring.cjs, test-network.cjs, test-jitter.cjs and test-rematch.cjs. Mobile Chromium UI regression checks passed. Local WebSocket tests used the Playwright-bundled ws library. Physical iPhone Safari and live Render testing remain outstanding.
