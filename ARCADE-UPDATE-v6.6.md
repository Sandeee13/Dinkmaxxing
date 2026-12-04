# Arcade v6.6: Articulated vector characters

Replaced the pre-rendered character sprite renderer with original live Canvas vector characters: flat tan skin, dark outlines, rounded limbs and simple knee/elbow seams, blue sleeveless jersey and light shorts, dark jersey and teal cap, red paddles, white shoes and bright headbands. New side-on preparation, bent-knee stance, opposite-arm extension, weight shift and follow-through use the existing shot and movement states. Contact correction remains render-only. The source reference consists of still images; motion between poses is an interpretation, not recovered animation.

The v6.5 court/camera, controls, AI, scoring, physics, and server are preserved. The Queue v4.4 HTML and all server files are byte-for-byte unchanged. The online menu only changes preparation text; the old asset-preload API now resolves without downloads. Legacy sprite PNGs and generator tools are not needed in v6.6 and are omitted from the package. Existing installations may leave them in place; do not delete unrelated repository files.

Local validation: all 15 gameplay regression scripts passed, and mobile-sized Chromium started a solo match with no page errors. All 72 shot type / side / prep-or-swing render combinations were exercised. This is a short local rendering check, not sustained real-phone or live multiplayer testing.
