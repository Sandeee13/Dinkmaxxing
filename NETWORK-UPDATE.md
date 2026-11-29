# Arcade v2.2 — networking update

This is a patch for the existing Dinkmaxxing repository (Arcade v2.1). Keep your existing Render services, index.html, logo and arcade-config.js. The patch does not change solo gameplay, the queue manager, the configured backend URL, or the existing deployment commands.

## Install
1. End active online matches before updating: Render restarts erase in-memory rooms.
2. Back up the GitHub repository or make a backup branch.
3. Extract the ZIP. Upload arcade.html, arcade-online.js, the arcade-server folder, and optionally this document to the root of the existing Sandeee13/Dinkmaxxing repository. Replace the corresponding files. Do not delete other files. Commit them together to main.
4. Wait for BOTH existing services (Dinkmaxxing static site and dinkmaxxing-arcade Web Service) to show the new commit as live in Render. If auto-deploy is off, use Manual Deploy > Deploy latest commit for each. No new service or plan upgrade is required.
5. Visit https://dinkmaxxing-arcade.onrender.com/health and check ok:true. Reload https://dinkmaxxing.onrender.com/arcade.html on all phones (close/reopen old tabs). Verify all players use the new client; do not mix old/new clients during testing.
6. Start a private room. Look for the ping display (round-trip ms; J is estimated packet-arrival jitter in ms). Try a 4-player match and a 2- or 3-player mixed match. Temporarily disconnect a phone for a few seconds and restore connectivity without refreshing the page. The slot is reserved for 30 seconds after server detects a disconnect; the client retries for 25 seconds and AI plays in its place. Reconnection cannot recover rooms lost to a server restart or expiry.

## Technical changes
- Adaptive snapshot buffer, nominally 55–160 ms, with interpolation between server states, ball motion prediction capped at 55 ms simulation time and no blending across different hit or bounce events.
- Local manual movement prediction and approximate input-history replay with position reconciliation. Server acknowledges latest input sequence; it does not acknowledge individual physics frames.
- Timestamped and sequenced shots, same-rally and same-shot validation, a server-held history, bounded historical contact validation (maximum 240 ms simulation time) and a 140 ms simulation-time grace before committing a double-bounce result. Historical contact cannot undo a completed point or another accepted shot. This is bounded lag compensation, not full rollback netcode.
- Adaptive server snapshots (nominal 30/20/15 Hz), adaptive input sending with fast changes, rounded floating point values, shared snapshot encoding and backpressure limits. WebSocket remains ordered/reliable; head-of-line blocking and prolonged loss can still cause stalls.
- Ping and packet-arrival jitter display, reconnect token and AI takeover. Reconnect credentials are held in page memory, not persisted across refresh.

## Local test commands (optional)
Install Node.js 20 or newer. In PowerShell at the repository root:

    npm --prefix arcade-server install
    npm --prefix arcade-server test
    npm --prefix arcade-server run test:network
    npm --prefix arcade-server run test:lag
    npm --prefix arcade-server run test:jitter

Tests use a random local server port. The jitter harness schedules delayed inbound/outbound messages over actual local WebSockets, preserving stream order. It does not emulate real ISP routing, radio packet loss or TCP retransmission. Tests in the development environment used a locally bundled WebSocket library because npm download was unavailable; the deployment uses the normal npm dependency. Browser interpolation and retry were exercised separately in mobile Chromium with a mock transport. Live Render, sustained FPS and physical iPhone tests are outstanding.

If the health endpoint is fine but multiplayer is still jittery, compare the ping and J values on each device. High ping with low J indicates steady network delay; high J indicates irregular delivery (not a direct measurement of packet loss). Use stable Wi-Fi when possible. Keep all players on the same current version.
