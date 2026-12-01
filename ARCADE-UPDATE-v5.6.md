# Dinkmaxxing Arcade v5.6 — Athletic animation update

Complete update from v5.5. Existing physics, input buffering, scoring, tactical Focus and multiplayer snapshot/prediction code are unchanged.

- Right-handed forehand and cross-body backhand preparation, impact, follow-through and recovery, selected from contact side relative to the player's team (serves remain forehand).
- Eight original directions plus eight pre-rendered halfway movement directions. Continuous turn angles use a bounded turn speed. Shot bodies retain eight directions.
- Four 16-frame footwork cycles: shuffle, crossover, backpedal and lunge. Visual movement is driven by filtered displayed displacement with footwork switching hysteresis. This is a visual change only, not a change to movement physics.
- Arm-free shot body sprites plus a small shaded Canvas paddle-arm overlay. Each shot profile has separate arm and paddle poses. At the impact event the paddle center is constrained to the recorded ball contact position; the correction fades smoothly into follow-through. The arm can visually extend farther on wide-reach arcade contacts. Network snapshots and frame intervals can still affect which contact frame is actually seen.
- 320 paged PNG assets, 33,792 populated cells (some uniform indexing cells duplicate serve variants); retain 96x120 cells, asynchronous loading, two-load queue, LRU cache, and v5.5 render pacing. Missing shot pages use a loaded ready body with the same animated paddle arm until the shot page becomes ready.
- New HTTP sprite route supports intermediate directions and backhand/footwork pages. No runtime 3D engine or new dependencies.

Validation: all 320 pages and 33,792 populated cells verified. JavaScript syntax checks passed. 72 synthetic browser impact cases (18 shots x 2 sides x 2 teams, serve remains forehand) had zero calculated paddle-center error at contact. Shuffle, crossover, backpedal, lunge and running selected correctly in simulated displacement tests. Mobile-sized Chromium screenshot rendered without page errors using a local asset-loading test harness. 13 local engine regression scripts passed. Live multiplayer, physical iPhone and sustained FPS performance not tested. Engine and online client are byte-identical to v5.5.

Installation: extract and replace matching files in the existing GitHub repository, commit and push using GitHub Desktop. Both Render services should redeploy. Keep index.html, logo.jpg and arcade-config.js. This is a complete update; do not upload the ZIP itself.

Rebuild artwork from a v5.5 sprite set with `python tools/build-athletic-sprites.py` followed by `python tools/build-athletic-sprites.py --half`. Do not run the builder on already-updated shot pages as a substitute for the original artwork generator.
