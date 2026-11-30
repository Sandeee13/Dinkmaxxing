# Dinkmaxxing Arcade v3.4: Advanced Tactics

Upload all files in this ZIP to the existing GitHub repository, retaining the existing index.html and arcade-config.js. Both Render services must redeploy; refresh all players’ browsers. No new dependency or hosting configuration.

- Court coverage shifts laterally toward the ball while maintaining lane separation. Assisted players and AI advance after soft third shots; a baseline drive can trigger a partner approach for shake and bake. Retreat out of the kitchen takes priority over lateral movement.
- Dead dink: short landing and reduced carry; aggressive dink (Attack dink): deeper kitchen target and topspin. Block: absorb fast volleys; Punch: compact fast volley; Flick: wrist attack against a suitable soft ball. Chicken wing: awkward paddle-side shoulder contact penalty, reduced by blocks/resets. These are contextual options and fall back to legal ordinary shots if conditions change.
- Offensive lob targets deep space against forward opponents. Nearby opponent speed-ups, flicks and lobs share a soft preparation cue, with recognizable contact animation.
- Charge meter adds a thin contact-quality strip beside the power bar; green means favorable contact. Feedback uses actual contact height, reach, power and positioning. Early buffering remains enabled. No new permanent controls.
- Original rules, music, movement assist, scoring, rebound windows and networking architecture retained. Arcade approximations are not biomechanical simulations.

Verification: run `npm --prefix arcade-server run test:advanced` along with existing test scripts. Local engine and mobile Chromium simulated-state tests passed. The ws library was unavailable in this environment; real network and iPhone testing were not performed. The deployed site was not changed.
