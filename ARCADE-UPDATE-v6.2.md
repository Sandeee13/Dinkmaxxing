# Dinkmaxxing Arcade v6.2 — Advanced Serve and Receive Mechanics

Complete cumulative update based on v6.1. Keep the existing queue manager, logo, and deployment configuration. Extract, copy the package contents into the repository, commit, and push. Both Render services must redeploy.

- First-return trajectories transfer incoming horizontal pace, spin, lateral motion, contact height and balance into outgoing speed, depth and loft. Poor low slice/topspin contact can catch the net; excess charge against fast serves risks long returns. Clean receives retain safe net clearance.
- Serve-specific drive charge ranges: power 34–68%, topspin 48–78%, slice 55–85%, lob 67–94%. Other return shots adjust these bands. Timing cues use achievable rebound heights and preferred rising/descending phases.
- The receiving hint appears above the court. Buffered shots seek a preferred timing window with an emergency-contact fallback. Manual release remains available for legal contact. AI uses the same receive profiles.
- Compact power receive, controlled topspin receive, low-to-high slice receive and fuller lob receive articulated arm poses. Existing sprite assets and movement engine retained.
- Existing 40% movement assist, 1.85 simulation-second shot buffer, contact reach, two-bounce rule and v6.1 reconnect window retained. Outdoor ambience remains removed.

Validation: 21 local test scripts passed (network tests used the local Playwright-bundled ws shim; deployed dependency unchanged). New test-receive.cjs checks solo/server parity, four actual serve rebound profiles, trajectory and spin differences, low slice fault potential and legal first-bounce return. Mobile-sized Chromium in-page test checks distinct charge bands, contact cues, four paddle poses and Canvas draw. Actual iPhone and production Render multiplayer not tested. Physics and charge windows are arcade balancing, not measured professional biomechanics.
