# Arcade v2.3

Upload the contents of this ZIP to the root of Sandeee13/Dinkmaxxing on the main branch. Both existing Render services should auto-deploy. Preserve index.html, logo.jpg and arcade-config.js already in the repository. This package includes the v2.2 network improvements and needs no new Render service or configuration.

## Movement assist
Manual movement remains 14.5 ft/s in real time. Automatic interception speed is reduced from 13.8 to 11.2 simulation ft/s; support positioning from 7 to 5.6. Assisted travel is limited to 4.5 ft for the receiver and 2.5 ft for support per ball flight, shared across both roles. New flights reset the budget. Both solo and online use this behavior; bots are unchanged.

## Touch controls
Viewport restrictions, touch-action CSS and scoped non-passive gesture guards prevent accidental pinch and double-tap zoom during play. The lobby inputs use 16px text to prevent focus zoom. Independent pointer controls remain enabled. Some browser accessibility settings override page zoom restrictions.

## Local checks
Engine, assist budget, lag compensation, four-client WebSocket, mixed games, delayed network and reconnection tests passed. Browser touch emulation verified pinch, double-tap, simultaneous joystick and shot input, and pause menu. Physical iPhone Safari and live Render tests remain outstanding. WebSocket tests used a locally bundled ws implementation rather than installing from npm in this environment.
