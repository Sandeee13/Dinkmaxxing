# Dinkmaxxing Arcade v3.1 — Rebound timing and audio

Upload the contents of this ZIP to the existing Dinkmaxxing repository's main branch. Both existing Render deployments should auto-deploy. Keep the existing index.html, arcade-config.js and logo.jpg; this update does not contain or replace those files. Refresh each player's browser after both services are live.

- Solo and authoritative multiplayer physics use the same extended first-rebound calculation. Rebound duration is at least 30% longer for soft shots and 25% longer for other shots; low rebounds have a minimum playable apex. Post-bounce forward velocity is reduced to preserve the intended total carry distance. Incoming flight speed and shot trajectories to the first landing are unchanged.
- Human paddle reach after bounce increases from 3.0 to 3.3 simulation feet. Pre-bounce reach and AI reach remain unchanged. Actual return still requires legal contact, and a second bounce still ends the rally (existing bounded network lag compensation retained).
- First-bounce tonal gain .055 -> .135 and noise gain .065 -> .15. A higher, sharper transient and a longer music duck make the first bounce easier to hear. Second-bounce and paddle impact settings unchanged. Online first bounce is triggered from the rendered snapshot history, once per shot.
- Local tests: all 13 shot types, previous shot speed tests, scoring, movement assist, tactics, bounded historical contact, four-client WebSocket lobby/returns/reconnect, mixed mode and rematches. Chromium inlined-source playback verified Web Audio gain envelopes and bounce sound deduplication. Network tests used Playwright's local bundled ws module; production dependency remains unchanged. Physical iPhone and live Render playback are untested.

Run the new reproducible test with `node arcade-server/test-bounce.cjs`. Window timings refer to time at playable height, assuming the player is within reach; they are not guaranteed reaction times.
