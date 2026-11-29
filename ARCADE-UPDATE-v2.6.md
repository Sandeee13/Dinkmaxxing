# Arcade v2.6: Tactical gameplay

Upload the contents of this folder to the existing Dinkmaxxing GitHub repository, preserving the arcade-server folder structure. Commit to main and allow both existing Render services to redeploy. No changes to the queue manager, arcade-config.js, hosting configuration, or paid plan are required. The ZIP includes the previous music and network updates.

Dink and Drive become Reset and Counter against incoming fast shots. At the kitchen, attackable soft balls can enable Speed-up and legal volley opportunities can enable Roll. High attackable balls enable Smash. Highlighted circles are opportunities, not automatic hits. The chosen shot is locked on pointer-down through release. Reset favors a light charge, balanced positioning and reachable contact; overcharge produces a longer, higher ball and more carry. Each new technique has its own flight profile, swing and impact sound.

Rival preparation labels show the selected AI shot (committed before contact) or a human opponent's actual transmitted charging input. They vanish when no longer preparing. The label is a tell, not a guarantee of contact, and may arrive late on unstable networks. Existing serve options and AI styles remain.

Tests: node test-tactics.cjs, node test.cjs, node test-lag.cjs, node test-assist.cjs, node test-network.cjs and node test-jitter.cjs in arcade-server after installing npm dependencies. Browser controls and rendered rival label were tested in mobile Chromium using controlled rally states. Physical phones and live Render are not verified. Local WebSocket tests used a locally bundled ws copy.
