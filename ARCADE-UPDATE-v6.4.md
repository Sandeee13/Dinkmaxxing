# Arcade v6.4 — articulated puppet models

Graphics-only update built from Queue v4.4 / Arcade v6.3. Four avatars now have rounded puppet heads, visible shoulder, elbow, wrist, knee and ankle joints, tapered limb segments and contrasting clothing. Runtime paddle arm uses matching joint pivots. Existing arena, controls, projection, animation timings, paddle contact coordinates, physics, sound, queue, networking and configuration remain unchanged. Sprite URLs use v=64 to bypass cached graphics.

Validation: all 320 pages decode and retain their original dimensions; 33,792 populated cells verified. All 15 local gameplay regression scripts passed. Mobile-sized Chromium harness loaded 24 priority pages and entered the serve phase without script errors. No native iPhone or live Render multiplayer testing performed. The same 96×120 sprite cell resolution and doubles camera are retained.

Install: merge the graphics-only package into the existing repository. Complete package also includes Queue v4.4. Do not delete unrelated local files. Commit and push. Deploy between sessions.
