# Arcade v6.5 — illustrated athlete models and closer camera

- Regenerated all 320 sprite sheets with slimmer limbs, longer legs, smaller heads, thinner outlines and simple knee/elbow seams instead of mechanical joints. Preserved sprite layout and animation counts.
- Increased near-side character scale, strengthened perspective, lowered the viewing angle, and updated the inverse tap-to-aim projection, ball-height projection, trail geometry and articulated paddle-arm projection together.
- Retained the indoor wood court, blue kitchen, existing doubles format, controls, scoring, physics, AI, networking, audio and Queue v4.4. The camera is wider than the singles reference so both doubles teams fit.
- Validated all 320 sprite sheets, 1,127 ground-projection round trips, JS syntax, 15 local gameplay regression scripts, and a mobile-sized Chromium solo-match start (24 preloaded pages, zero failed loads and no page errors). Physical iPhone and live multiplayer not tested.

Merge the complete package into the existing repository, or merge the graphics-only package to leave the queue manager untouched. Do not delete unrelated repository files.
