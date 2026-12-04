# Dinkmaxxing Arcade v6.11

- Green local team and red rivals, including uniforms, accessories and score labels. Team palette follows the local team after online perspective conversion, rather than fixed avatar IDs.
- Larger fluorescent ball (visual scale 1.52 versus 1.17), high-contrast outline, stronger trails and visibility over scene objects. The ball's physical model is unchanged.
- Larger yellow first-bounce and cyan second-bounce markers, with numbered centers, dashed predictions, solid actual bounce rings and expanded impact rings.
- Larger player-side charge and timing meters, drawn above scene geometry, with visible percentage for the local player. Thicker shot-button charge ring and visible control-panel power bar.
- Camera, character rig, shot logic, controls, physics, multiplayer server and queue manager remain unchanged.
- Local mobile-sized Chromium in-page test verified serving, charging and a rally with actual first bounce and predicted second bounce; no page errors. Live deployment and physical iPhone not tested.

Extract into the existing repository and replace matching files, then commit/push. Preserve any deployment-specific arcade-config.js settings.
