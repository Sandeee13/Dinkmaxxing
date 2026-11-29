# Arcade v2.7 — Early tactical cues

- Tactical controls anticipate opponent preparation and look ahead across the incoming trajectory and first bounce. A cue is an opportunity, not guaranteed contact.
- Confirmed tactical options persist through the incoming flight instead of depending on immediate paddle reach. An available Smash may take priority as a high ball is recognized. The selected kind remains locked while charging.
- Multiplayer tactical cues read the freshest received server state, independently of the interpolation buffer used to draw movement.
- Releasing a contextual shot during a rival's preparation buffers it briefly for the next incoming shot. It expires after roughly 1.7 seconds, or when the rally changes. A new charge cancels the buffered selection. Actual contact, timing, charge, and rules still apply.
- AI commits to its intended return earlier when a future contact is predicted. Human opponents can change or cancel their preparation, and network latency still affects when their intent is received.

## Deploy
Upload the contents of this archive to the existing Dinkmaxxing GitHub repository, preserving the directory structure. Commit to main and let both Render services redeploy. No configuration change is needed. The existing queue manager and arcade-config.js are intentionally excluded.

## Verification
Local engine, tactical, movement assist, historical contact, four-client WebSocket, variable latency/jitter, mixed-mode, reconnect, and Chromium mobile-emulation tests passed. The browser multiplayer cue test used simulated transport. Physical iPhones and the live Render deployment have not been tested with this update. Local WebSocket tests used the installed Playwright-bundled ws implementation; the deployment uses the existing npm dependency.
