# Dinkmaxxing Arcade v4.3 — Fault feedback and 2D athlete sprites

- Faults now use a short two-tone descending sound for both teams. The court-top banner shows the actual reason and rally outcome (point, second serve or side out). The banner lasts about 2.3 seconds in wall-clock time; the final match screen leaves time for the final fault to be seen. Practice success retains its positive cue.
- The server publishes the reason and winning team with each completed rally. Clients translate the winning team into their local perspective and play each event only once.
- Procedural 2D athlete sprites replace the previous rounded character shapes. Shaded jerseys, shorts, shoes, faces/back-of-head, caps and outlined paddles distinguish the players. Each shot has its own preparation and follow-through pose, with exaggerated overhead smash, low crouched dink, extended drive, compact block/reset and lift motions. Blended animation uses the existing motion and focus speed; the paddle face aligns with actual contact. Existing nameplates and YOU highlight remain. Intent text is secondary and moves away from the overhead paddle. The existing disguised-shot mechanic remains.
- Gameplay physics, scoring, AI, charging and Tactical Focus rules are unchanged.

Deploy all archive files to the existing repository and redeploy the frontend and server. The config file, queue page and logo remain unchanged and are not included in the update archive.

Local verification: 12 previous engine scripts, new authoritative fault regression, four-client WebSocket integration and rematch, mobile Chromium 18-pose rendering and solo fault display, synthetic online fault message replay and both team perspectives. Physical iPhone audio and live Render not tested. Sprites are procedural canvas artwork, not imported photographic sprite sheets.
