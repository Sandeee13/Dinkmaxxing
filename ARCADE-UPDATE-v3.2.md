# Arcade v3.2: Kitchen play and timing feedback
Based on v3.1. Upload the ZIP contents to the existing GitHub repository root and commit to main; retain existing queue files and arcade-config.js. Both Render services auto-deploy; reload all clients after deployment.

- Dink default aims across court when off center; horizontal drag adjusts relative to that default. Dink flight uses a lower net-clearing effective curvature and angled rebounds carry farther laterally. Dink landings remain subject to normal out rules.
- AI and assisted movement intercept from behind the ball and stay behind the kitchen line until the first bounce permits shallow-ball retrieval. Retreat begins after the shot. Manual movement and its speed remain unchanged. Legal post-bounce smashes are retained.
- Vertical player-adjacent shot-power meter, shot-specific green recommended charge zone, contact-ready outline for the local player, feedback from actual contact and power (perfect, soft reset, pop-up, late, off balance, overcharged, light contact, good). These are arcade cues, not a guarantee of success. Opponent charge and feedback are shared in existing player snapshots.
- Stylized articulated player models (head, shirt, shorts, legs, shoes, elbows, paddle arm); existing distinct shot animation profiles retained.

Tests: node engine, assist, tactics, speed, bounce, scoring and kitchen tests passed. Chromium phone-sized injected-page rendering passed without JavaScript errors. Live WebSocket regression and physical iPhone testing not performed in this environment (ws dependency unavailable locally). Render deployment not performed.
