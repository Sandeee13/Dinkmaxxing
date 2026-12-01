# Dinkmaxxing Arcade v6.1

Complete cumulative arcade update based on v6.0. Preserve the repository's existing queue-manager files (index.html, logo.jpg) and arcade-config.js. Deploy both services together.

- Short court-only shake for powerful smashes (up to about 2 logical pixels, 0.16 simulation seconds). Court tap aiming compensates for the shake. Reduced-motion preference disables shake, dust, paddle trails and vibration.
- Lightweight paddle trails during rapid articulated swings; short paddle-head oscillation on low-quality or stretched contact. This is visual feedback, not a separate physical sweet-spot model.
- Projected ball holes rotate with signed simulated spin; height-dependent soft ground shadow and close-to-ground contact shadow.
- Small bounded dust particles during sharp braking or reversal. Net-tape flash at the recorded net impact location, including near-tape faults; no collision changes.
- Five-minute same-slot reconnect reservation, increased from 45 seconds. AI takes over temporarily; reconnect is automatic within the same tab, and a saved local browser credential offers a Rejoin match button on the match chooser when reopening the game. Intentional leave clears the credential. Active seats cannot be claimed by a second connection. Score and ongoing match are preserved; the match continues during absence and may finish. Server restarts/redeployments discard in-memory rooms. Browser storage must be available for reopening recovery.
- All 320 existing sprite sheets retained. No extra assets, dependencies, or ambience audio.

Validation: 19 baseline local test scripts passed; added rejoin test passed (five-minute deadline, active seat and invalid/expired token rejection, same-slot restoration preserving score and clock). Mobile-sized Chromium synthetic effect checks passed; actual iPhone, sustained FPS, browser-reopen end-to-end recovery and live Render networking not tested. Local WebSocket tests used the locally available ws implementation via the Playwright bundle; production dependency unchanged.
