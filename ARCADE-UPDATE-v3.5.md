# Arcade v3.5 — Tactical Focus

- Automatic focus moment when a human receiver has a reachable contextual opportunity within the upcoming 0.68 simulation seconds, including eligible first rebounds.
- Eases toward 78% of normal gameplay pace over roughly 0.11 seconds. Active window is at most 0.85 real seconds (plus the short recovery ramp), ending earlier when the ball is returned. One trigger per incoming flight, with a cooldown between triggers. Serves, mandatory opening returns, and AI-only receivers do not trigger it.
- Soft court-edge vignette; controls remain bright and interactive. No blur or camera zoom. Shot charging slows proportionately while focus is active; music and sound effects keep their usual speed.
- Online: the authoritative server computes one shared focus rate for everyone in the room. Clients adapt their render clock and local movement prediction to the shared rate. Network latency can still affect when individual clients see the effect.

## Install
Back up your existing repository. Upload the extracted contents to the repository root, replacing arcade.html, arcade-online.js and arcade-server files. Keep the existing index.html, logo, and arcade-config.js with the live backend URL. Both Render services should redeploy. Reload all clients after both deploys finish.

## Verification
Run `npm --prefix arcade-server run test:focus` and the other engine/network test scripts. Locally, the focus engine tests, existing non-network regression scripts and a mobile Chromium solo rendering check passed. WebSocket dependency unavailable in the local test environment, so live multiplayer synchronization is not verified. Test a 4-human room on Render: the same incoming shot should slow the court for everyone and resume after contact or the focus window. Check that serves do not trigger the effect and that movement/charging remain responsive.
