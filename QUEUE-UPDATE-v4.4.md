# Queue v4.4: Role-based entry

- Host navigation excludes My session; personal selection and assignment alerts are spectator-only.
- New spectators must select an existing player before accessing session tabs.
- Selection opens My session directly. Returning spectators reuse their saved identity for the same session on that browser.
- Pre-start spectators can choose a name and see the waiting state until the host starts.
- Other read-only tabs remain available after selection. Normal live updates preserve the current tab.
- Existing match statistics, alerts, styling, matchmaking and server code are unchanged.

Only index.html needs replacement if v4.3 is installed. The archive includes all v4.3 files.

Validation: JavaScript syntax and mobile Chromium harness tests for host role, first-time player entry, personal statistics, navigation, returning player routing, pre-start entry and cleared identity. Live QR scanning and native iPhone Safari not tested. Player identity is a local viewing preference, not authentication.
