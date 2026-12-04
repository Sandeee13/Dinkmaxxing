# Dinkmaxxing Arcade v6.3 — Flat cartoon graphics

Graphics-only update based on Arcade v6.2 from the complete Queue v4.4 archive.

- All 320 athlete sheets are re-rendered with flat fills, dark ink contours, headbands, simplified clothing and contrasting red paddle faces. The original 33,792 populated cells, sheet dimensions, pose timings, and projection are preserved.
- Indoor wood floor, navy-blue kitchen, block-style crowd, white net trim and illustrated shadows. The original court coordinates and aim mapping are unchanged.
- Existing dynamic paddle arm retains its contact calculation and is drawn using matching cartoon outlines.
- Sprite cache-busting query updated. The existing memory limits, rendering quality controller and load priorities are unchanged.
- UI/CSS, scoring, physics, controls, audio, network client and server, queue manager and deployment configuration are unchanged from the base archive.

## Installation
Use the graphics-only ZIP to preserve your currently installed queue version. Merge the files, replacing arcade.html, the arcade-sprites folder contents and the updated offline sprite-generation scripts. Do not delete existing repository files. The full package includes Queue v4.4, so use it only if you also want that queue version.

## Validation
Verified all 320 PNG dimensions and 33,792 populated cells against the original atlas layout. Node syntax check passed. Fifteen local physics/gameplay regression scripts passed. A mobile Chromium in-page harness loaded all 24 priority sprites and entered a solo doubles serve with no JavaScript errors. Direct browser navigation was blocked in this environment; the test used embedded sprite data instead. Actual iPhone performance and live multiplayer were not retested. The existing camera is deliberately retained, so the game is not a pixel-identical reproduction of the reference's closer singles framing.
