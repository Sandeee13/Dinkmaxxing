# Dinkmaxxing Arcade v4.2 — Match Strategy

Install over v4.1 by replacing the matching files at the repository root. The archive contains the complete Arcade frontend and authoritative multiplayer server; leave the queue manager's index.html, logo and arcade-config.js untouched. Redeploy both Render services.

- Deeper default serves and returns, correct assisted serve receiver, receiving-side kitchen approach and serving-side baseline coverage during the opening two shots.
- Trajectory-based approach safety: low drops and resets allow incremental advance, high or overcharged soft shots discourage rushing forward. Baseline drive/partner approach remains available.
- Contact-height and positioning consequences: lower attacks lose quality and pace, transition-zone attacks at the feet are harder to return, moving/off-center contacts and chicken-wing returns lose control, mishit soft balls can float higher, and defensive shots absorb more spin. Green attack cues are more selective.
- AI: weighted shot choices for height, depth and pace; deep returns; transition resets; simple repeated-shot memory; backhand, moving-player and middle-gap targeting; predicted out-ball judgment; lob coverage and selective attack. Existing reaction delays and errors remain.
- Ball flight: bounded lateral curvature for slice and roll; spin-dependent rebound and carry; lower soft rebounds with stretched timing; near-net-cord deflection instead of an automatic fault in eligible cases. Existing net clearance safeguards remain.
- Footwork: short split-step preparation, lateral shuffle, retreating stride, lunge, more pronounced loading, overhead, compact defensive and follow-through poses. Motion is blended and remains focus-aware. A brief continuous inward movement after a volley can cause a kitchen momentum fault.
- ATP, Erne and poaching were intentionally not added.

The simulation is arcade-tuned, not a complete real-world ball aerodynamics or foot-contact model. Momentum detection approximates continuous inward movement in a short window; the AI reads simplified shot history, not a full learned model. No changes to the queue manager, 11-point scoring, or the existing four shot buttons.

Validation: twelve engine regression scripts (including the new strategy regression), four-client WebSocket integration, four-player rematch, and phone-sized Chromium render checks for all eighteen shot animation profiles. Some existing tests were updated for the intentionally changed approach distances and rebound parameters. Live Render and physical iPhone gameplay have not been tested.
