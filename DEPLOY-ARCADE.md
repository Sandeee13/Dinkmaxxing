# Dinkmaxxing with Arcade v2.1 multiplayer

This package integrates Arcade v1.5-derived gameplay into the saved Dinkmaxxing v2.8 queue manager. Arcade uses a separate HTML page and does not modify queue storage or matchmaking. The original Render static-site configuration is retained.

## Existing website (recommended)

1. Back up the existing GitHub repository `Sandeee13/Dinkmaxxing` (download ZIP or create a branch). Review the included `index.html` against your current copy. The queue version in this package is the latest locally available v2.8; if you have newer changes, copy only the `.arcade-link` CSS and the Arcade anchor from the provided index instead of overwriting newer code.
2. Extract the package. Upload its contents at the repository root (not inside an extra folder). Keep `logo.jpg` and the existing `render.yaml`. The existing Render static site will deploy the Arcade link and its frontend.
3. In the Render dashboard, select **New > Web Service**, connect `Sandeee13/Dinkmaxxing`, choose `main`, select Node, and use the settings below. Keep the existing static service running. Choose Free unless you intentionally want a paid plan.

| Setting | Value |
|---|---|
| Name | Choose an available name, e.g. `dinkmaxxing-arcade` |
| Region | Singapore, if available |
| Root Directory | Leave blank |
| Build Command | `npm --prefix arcade-server install --omit=dev` |
| Start Command | `node arcade-server/server.cjs` |
| Health Check Path | `/health` |
| Instance | Free (subject to Render availability and limits) |

4. Wait for the service to become live. Copy its actual HTTPS URL. Check `/health` on that URL; it should return `{ "ok": true, "rooms": 0 }` when no rooms are active.
5. Edit `arcade-config.js` in GitHub: set `window.DINK_ARCADE_BACKEND` to the new service's actual HTTPS URL. Example format only: `window.DINK_ARCADE_BACKEND = "https://YOUR-SERVICE.onrender.com";`. Commit. Your existing static service auto-deploys this change. The frontend will connect to the new service's `/play` WebSocket endpoint.
6. Open your original site at `https://dinkmaxxing.onrender.com`, tap Arcade, then Start match. Solo play does not need the multiplayer service. Choose Online doubles or Mixed doubles, share the room code, select seats and mark Ready. The host starts once enough players are ready.

The server can also serve the full website itself at its new URL, but your original queue session is stored under the original domain and won't automatically transfer to a different origin. The recommended separate-static-site approach preserves that storage.

## Local run

From the extracted folder, install Node.js 20 or newer, then run:

```
npm --prefix arcade-server install
npm --prefix arcade-server test
npm --prefix arcade-server run test:network
node arcade-server/server.cjs
```

Open `http://localhost:10000` in a browser. Use separate browser tabs or devices connected to the local server (a locally hosted browser must be on the same origin, or localhost/127.0.0.1). For local LAN tests, open the server's LAN IP directly from each phone and permit the port through the local firewall. Clear the `arcade-config.js` backend URL for local testing.

## Modes and limits

- Solo: existing local AI game, no network needed after files are loaded.
- Online doubles: exactly four human players, private six-digit code.
- Mixed doubles: two or three human players plus AI; four humans are also permitted.
- Private rooms: create or join by code; choose an empty seat in either team and ready up. Host can start only when all connected humans are ready. AI takes over disconnected seats. Rejoining a match already in progress is not supported in this prototype.
- Server authoritative: fixed-step simulation, 30 Hz state snapshots, client movement prediction/reconciliation, shot buffering. Full network lag compensation/rollback is not implemented. Free hosting may sleep; rooms are in memory and are lost on a server restart. Competitive play, performance, and physical-device latency need live tests.
- The WebSocket dependency (`ws`) is installed by Render, rather than included in the browser frontend. No external game assets or game engine are required.

## Verification and animation update

- The engine unit tests and real loopback WebSocket protocol tests passed with four separate clients, including room code, readiness gating, two- and three-human mixed rooms, team selection, synchronized charge and serve, human return, movement and disconnect-to-AI.
- The local test environment could not download npm packages, so the protocol test used the locally installed Playwright bundle of `ws`. The release uses the normal `ws` dependency on Render.
- Chromium rendered all ten shot poses distinctly and started solo mode without JavaScript errors. Chromium HTTP access to the local test server was blocked by environment policy; browser-to-server end-to-end testing and real iPhone testing remain outstanding.
- The new animations are drawn in Canvas, including short dink pushes, wide drives, drop scoops, high lob lifts, overhead smashes, compact resets and four different serve motions. Remote human charging poses are shared with other players.

## Live acceptance test

1. Open the new backend URL with `/health` appended; confirm a JSON response with `ok: true`. If it is asleep, allow it to wake before joining a room.
2. On four phones open the **original** Dinkmaxxing URL and tap Arcade > Start match. One creates Online doubles; the other three choose Join private room and enter its code. Each picks an empty seat, then Ready. The host taps Start match.
3. Check each player is at the bottom on their own phone. Charge and release a serve; check that all devices see the same ball, bounce and score, and that a receiver can return the ball. Try moving and charging simultaneously.
4. Close one browser mid-rally. The other three should see an AI take over its slot. Finish the rally.
5. Repeat with two and then three humans in Mixed doubles. Check that vacant slots are AI. Test Solo with the backend URL unset or unavailable.

If joining fails, verify the `arcade-config.js` URL is the actual Web Service URL (not the existing static service), open `/health`, and check the new service Logs for errors. If the lobby still shows old code after a deploy, reload Safari. If your GitHub index has newer queue changes, merge only the Arcade link and its CSS instead of replacing the queue manager.
