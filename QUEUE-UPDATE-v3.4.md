# Dinkmaxxing Queue v3.4 — Shared live sessions

## Install into the existing GitHub repository

Extract the entire archive separately and copy its contents into the existing repository, merging the `arcade-server` directory. Replace `index.html` and `arcade-server/server.cjs`; keep every other existing file (including Arcade, its engine, package.json, config, assets and logo). Commit and push using GitHub Desktop. Wait for both the static Dinkmaxxing site and its existing Arcade Node service to deploy. The existing Arcade build and start commands do not change. No new dependency or additional Render service is needed.

The server integration is based on the v6.2 Arcade release. Its only modifications are the queue API require and early HTTP route; if your repository contains a newer or customized Arcade server, merge those two lines instead of overwriting your custom server. The `/play` WebSocket and Arcade engine are untouched. Default live queue backend: `https://dinkmaxxing-arcade.onrender.com`. Default QR destination: `https://dinkmaxxing.onrender.com/`. For a different public queue URL, configure `QUEUE_PUBLIC_URL` on the backend and adjust the `API` constant in index.html if the backend hostname also changes.

## Use

- Local mode still works on one device. Its undo stack has no fixed action limit, subject to browser storage capacity.
- Press Share live session either before starting or to share the current local queue. The shared session begins with the imported queue state; prior local undo history remains local. All subsequent shared changes can be undone, including reset, player management, configuration, start and results. Undo restores the actual prior state, including the locked lineup, without recalculating it.
- Scan the QR or share the spectator URL. The URL has a random session ID, never the private host credential. Anyone with that link can see player names and match history, so share only with intended viewers.
- The host credential is saved in the creating browser's local storage. The same browser can reopen the session or choose Resume shared session. Other browsers and phones are spectators. Losing/clearing the credential loses host access; no automatic host transfer is provided.
- Spectators poll for changes every two seconds while connected. Host actions use an authenticated server command, revision check and unique idempotency key. If a network request is retried, the same request ID is reused; conflicting stale commands are rejected and the UI refreshes before the host selects again.
- Disconnected hosts cannot change the live queue until the server is reachable. Returning to local mode does not terminate the shared session; the two modes remain separate.

## Storage limitations

Live sessions and their undo history are held by the server. By default they are in memory, so a free Render instance restarting, spinning down, or redeploying can lose live sessions. For persistence across restarts, configure `QUEUE_DATA_DIR` to a persistent disk directory on the existing Node service; disk availability depends on the hosting plan. Do not use a nonpersistent filesystem directory and assume it will survive redeployments. Sessions expire seven days after the last accepted command; there is no fixed undo-count limit within a retained session, but memory/disk capacity still applies. Start a new shared room for a new club session when appropriate. Room capacity is 64 concurrent retained sessions. Host credentials are hashed server-side and never returned to spectators.

## Validation

`node arcade-server/test-queue-shared.cjs` uses a real local HTTP server to test host authorization, spectator isolation, simultaneous conflicting commands, idempotent retries, exact locked lineup promotion, 41 consecutive undos, reset undo, fair assigned-game counts and QR SVG generation. Additional local checks decoded the QR to the exact spectator URL, verified optional disk restoration across a process restart and tested host and spectator UI with separate mobile-sized Chromium page harnesses connected to the real API through a local bridge (direct navigation was blocked in the test sandbox). Browser harness also verified local undo and restoration of saved host credentials. No live Render deployment, real phone-to-phone network, or full Arcade integration runtime was tested in this environment; the packaged server changes were syntax-checked and compared with the v6.2 source. Matchmaking engine is identical to v3.3.
