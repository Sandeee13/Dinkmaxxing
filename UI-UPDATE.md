# Dinkmaxxing UI refresh

Complete runnable release based on the latest local stability update (queue v4.7 with single-game corrections, Arcade v6.12).

## Install

Extract the ZIP and upload the files and folders at its root to your existing GitHub repository. Replace matching files; preserve paths and keep existing Git history. Commit together. Allow the static site and the Arcade/shared-session server to redeploy. Existing Render configuration and `arcade-config.js` are retained. Do not reset browser storage or delete live-session data. Back up the current commit and any important sessions before deploying.

For a local static preview, serve the root directory with `python -m http.server 8080` and open `http://localhost:8080`. For the Node server, run `cd arcade-server`, `npm install`, then `npm start` (Node 20+). The bundled configuration retains the existing remote backend URL; local multiplayer needs a matching local backend configuration.

## Interface changes

- Updated typography, spacing, responsive navigation, court cards, touch targets, status indicators, and player management rows.
- Retained the blue overhead court, green selection state, team-specific swap buttons, winner confirmation, existing views and session options.
- Upcoming teams now appear side-by-side with names on separate lines.
- Manual game partner selection now uses an inline picker rather than a native dropdown; no number-of-games input or automatic keyboard. Unknown partner is still allowed.
- More consistent dialog spacing and confirmation buttons, sticky player column in standings, and coordinated Arcade menu and scoreboard styling.
- No changes to queue rules, state schema, network protocol, authoritative game physics, shot controls, or camera.

## Verification

- Chromium at 320×640, 390×844, 430×932, 768×1024 and 1440×900: setup, courts, player management, manual picker, standings, history and swap all checked for horizontal document overflow and runtime errors.
- Mobile Chromium regression: numbered single-game credit, both partners credited, unique swap options, one picker at a time, no duplicate active players, saved session restored.
- Browser/server engine parity test passed across five roster sizes. Solo Arcade draw loop smoke test passed.
- The previous stability report is included; its six WebSocket suites remain unverified because the dependency was unavailable in the testing environment. Actual iOS Safari and production multiplayer still need device testing.

This is the full runnable application package, including the client, server, tests, assets and deployment configuration. It is not a clone of every historical GitHub file or Git history. No node_modules folder is bundled; use npm install when running the server.
