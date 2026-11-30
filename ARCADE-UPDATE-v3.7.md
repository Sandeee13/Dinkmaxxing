# Arcade v3.7: Timing and AI

- Focus begins when the forecast reachable tactical contact is within a charge-specific lead window, based on the charge duration and green zone. It is still 68% speed, limited to 0.98 s, once per flight with a cooldown. Serves and mandatory opening bounces do not activate Focus.
- The green power range now extends to 0.95 on the power scale. The original shot-specific physical power is capped across the extra green range, so soft shots remain soft. The final 5% still permits overcharge. Contact timing and reach are separate from the power range.
- The incoming ball height ruler uses the selected shot's height band and displays feet above the floor. HIT requires legal contact, suitable height and green power. CHARGE indicates a focus opportunity when not charging; BOUNCE means a mandatory bounce is still due. The height meter is a guide, not a promise of perfect timing.
- AI chooses weighted shot plans from predicted contact height, pace and opponents' court positions, and looks for gaps. Difficulty-dependent reaction delays, targeting errors and existing movement limits remain. No claim of perfect competitive balance is made.
- Clean planned shots retain minimum clearance over the simulated 3 ft net, correcting a v3.6 profile inconsistency. Deliberate low-quality faults remain possible.

## Deploy
Upload this ZIP's extracted contents to the existing Dinkmaxxing GitHub repository root. Commit to main; wait for both existing Render services to deploy. Leave existing arcade-config.js and queue manager files unchanged. No configuration or dependency changes needed.

## Validation
Eleven local server-engine regression scripts passed: test, assist, tactics, scoring, kitchen, advanced, focus, lag, speed, bounce and timing. The new timing test covers safe green-zone power, overcharging, delayed focus activation and AI reaction time. The earlier tests' hard-coded v3.5 focus and pre-v3.6 physics constants were updated to the actual profiles. A phone-sized Chromium test verified the incoming ball ruler, charge range and HIT cue. Live WebSocket and physical iPhone tests were not performed; ws was unavailable locally. No live deployment was performed.
