# Queue v4.0: My session

Adds a personal view to shared sessions without modifying matchmaking, the server, or Arcade.

- Choose your name when joining, or open My session from the navigation. Your choice is saved locally per shared session and does not grant host permissions.
- See your active court, current teams, and locked upcoming match when assigned. Your own name is outlined on the court diagram.
- Completed games and unique completed-match partners (out of the other registered players) are shown. No rest-time tracking or display is added.
- Opt in independently to sound and vibration alerts. A new active court assignment triggers a toast and the enabled alerts, even when viewing the main queue. Repeated snapshots, reconnects and restoring the same assignment do not repeat the alert. The alert is not triggered merely by selecting a winner or entering the upcoming lineup.
- Browser audio and vibration restrictions apply. Keep the page open; background push notifications are not provided. Vibration is disabled where the browser does not expose that API.

Validation: inline JavaScript syntax checks and a mobile-sized Chromium harness with two separate spectator contexts receiving simulated live snapshots. Checked independent name/preferences, upcoming/current transition, completed counts, alert dispatch and deduplication, offline state, and read-only court controls. Physical audio/vibration and live Render deployment not tested. All server and Arcade files are unchanged from v3.9.

Installation: merge the full package into the repository and push. Only index.html and this release note changed from v3.9.
