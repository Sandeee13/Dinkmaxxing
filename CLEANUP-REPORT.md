# Dinkmaxxing maintenance update

Queue v4.7 + latest single-game / swap fixes; Arcade v6.12. This is a targeted stability and cleanup pass, not a gameplay redesign.

## Installation

Extract the update ZIP and upload its contents to the existing GitHub repository, keeping paths intact. Replace the existing files where present. Commit all files together so the browser and shared-session server use matching queue rules. Allow Render to redeploy. The ZIP is an incremental update, not a standalone app. Do not delete the existing repo or reset session storage. Keep a backup of the current commit before deployment.

The latest GitHub index (blob 44572b4f8b15e937cbfc4cf00c87d0f1e81428c8) matches the recovered single-game file. Arcade and networking sources match the latest complete backup. The deployed repository's queue-engine and queue-state were older than the recovered v4.7 backup, so this update also restores the missing server-side manual-game, break and swap logic. The current logo.JPG is retained; both uppercase and lowercase filenames are supported. No assets or existing deployment settings are overwritten.

## Changes

- Matchmaking: reuse existing computed models for readiness, reservations and break replacement; avoid redundant quartet sorting when all game counts are equal; reject candidates whose leading rank is already worse; reduce temporary history arrays and path creation. The ranking order, beam width and horizon are unchanged. Existing equal-count, partner diversity, mixed-result and opponent diversity priorities remain as implemented.
- Browser: aggregate completed game, win and loss statistics in one history traversal; retain numbered one-game entries and partner credit. Protect the manual-game modal against a changed live session or revision; block stacked dialogs; guard the swap confirmation against double submission. No visual redesign.
- Shared sessions: bring server engine/state in sync with the latest browser engine; keep the same saved state format, endpoints, revision checks, idempotency and undo history. Avoid redundant cached snapshot writes and unnecessary spectator/host serialization. Accept valid UUID v4 request IDs as well as the existing hex IDs. Narrow the heartbeat watchdog to open sockets.
- Arcade: reuse interpolated actor poses within each draw frame; remove an empty render-loop call and unused timestamp. The authoritative physics engine, online prediction, input protocol, camera settings, shot mechanics and art remain unchanged. No claims of lower production latency or faster device FPS are made.
- Repository: add `npm run test:all` in arcade-server; add a browser/server engine parity test and four missing queue regression tests. Retain historical changelogs, generators and assets because deleting them would add unnecessary deployment or rollback risk. No broad file restructuring or asset purge was performed.

## Verification

- 26 of 32 Node test suites passed (25 existing suites and one new parity suite). Six suites require `ws` and could not start in the restricted environment. The package dependency remains unchanged at ws 8.18.3.
- Full lookahead test: 2,346 assignments, 6,972 valid forecast checks, all 42 roster/court scenarios reached full partner coverage, maximum game-count gap 1. These figures are for the supplied simulation's uninterrupted attendance scenarios, not a guarantee after manual corrections or absences.
- Compared the prior and updated queue engines on 18 deterministic fixtures with 4–24 players; identical model and forecast outputs. The new parity test also checks both engine implementations across five roster sizes.
- Eight focused queue regression suites were rerun after the final optimization, including shared HTTP API authorization, idempotency, undo, swap and manual-game credit.
- Mobile-sized headless Chromium (390×844): single numbered manual game, both partners credited, unique swap options, only one picker open, no duplicate active players, state restored using an in-memory storage shim. Both app scripts passed Node syntax checks. Browser test used injected HTML because local navigation was blocked by the environment.
- Solo Arcade rendered successfully in the same Chromium environment. A short run produced 120 measured draws, mean 0.99 ms draw duration and 16.7 ms p95 frame gap. These are smoke-test measurements, not a production benchmark. Queue microbenchmark results varied across warm-up runs; no fixed speedup claim is justified.

## Remaining deployment checks

Run `cd arcade-server && npm install && npm run test:all` in a normal environment before deploying if possible. The six blocked suites are jitter, network, queue WebSocket, rejoin, rematch and stability. Test an actual iPhone, a shared session with host and spectator, reconnect behavior, and a four-person online Arcade match on Render. No direct production deployment, true iOS Safari test, or live network benchmark was performed. Existing persisted sessions and undo data should remain compatible; back up important active sessions before redeploying, especially if the server is configured without persistent storage.
