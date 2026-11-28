# Dinkmaxxing v1.4
Powered by Skibidinks. Standalone continuous pickleball queue for 4–24 players and 1–6 courts.

## Deploy
Upload the files to a GitHub repository with index.html at its root. Import to Vercel using Framework Preset: Other, no build or install command, and root directory `./`. Alternatively upload index.html to a static website host. No backend or dependencies required.

## Use
Add players, choose courts, start the session. Tap the winning team on an active court to record the result and automatically assign the next eligible match. The Up next card previews a possible match when four waiting players can be matched; it may change after new results. Player counts and partner history are kept internally, and standings remain available separately. Undo reverses the result and all resulting court assignments. New session clears history but keeps the roster.

## Fairness
Assigned game counts differ by at most one. During initial rotation, a verified schedule prevents repeated partnerships until both players have partnered with everyone else. After rotation, fewer repeats are preferred. Same-result matches have priority among eligible lineups; mixed matches may be needed to keep rotation and game counts fair. For larger rosters, the initial planner selects among verified match lineups to avoid slow searches. Some courts may wait for eligible players rather than violate fairness. Play continues without a user-defined target.

The app stores data locally in the browser. It is not a synchronized multiplayer dashboard. For an active session created with v1.2, the app attempts to extend its existing rotation; if it cannot verify a schedule, start a new session. Test with `node test.js`.

Version 1.4 changes branding only. The existing `skibiq-v1` local storage key is retained so sessions on the same website and browser can carry over.

## Render deployment
Upload all extracted files to a GitHub repository. In Render create a Static Site from that repo. Use build command `echo 'Static site ready'` and publish directory `public`; optionally set SKIP_INSTALL_DEPS=true. Alternatively create a Blueprint from the repository using render.yaml. No Node server or package.json is needed. The site is publicly accessible after deployment; session data is still local to each browser.
