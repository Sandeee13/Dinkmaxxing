# Arcade v2.9: earlier tactical cues and 11-point matches

Upload these files to the existing GitHub repository on main. Keep index.html, logo.jpg, arcade-config.js and Render settings unchanged. Both Render services should automatically redeploy. Existing matches will end if the server restarts.

- Match target is 11, win by two, in solo and online modes. Side-out scoring remains unchanged.
- Defensive cues appear on fast rally attacks without waiting for the player to move into range. Soft kitchen exchanges offer Speed-up earlier. Roll and Smash are offered when the future flight supports the applicable contact type. Cues remain stable during a flight segment, and are reevaluated after the first bounce. Opponent preparation can preview Reset/Counter or Speed-up. These are suggestions; the server still validates actual height, reach, kitchen rules and opening two-bounce requirements, with a standard-shot fallback when applicable.
- All serves and opening returns retain standard controls. Movement assist, music, no-zoom, rematches, queue navigation and networking remain unchanged.
- Local tests: mobile Chromium contextual controls and scoring, server contact matrix, server 11-point scoring, assist, four-client WebSocket networking and rematch, jitter and historical contact. Real iPhone Safari and live Render remain untested. The local WebSocket tests use the bundled Playwright ws implementation; Render installs the declared dependency.
