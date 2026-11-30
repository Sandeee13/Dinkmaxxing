# Dinkmaxxing Arcade v4.8 — online stability

Deploy together: `arcade.html`, `arcade-online.js`, and `arcade-server/`.
Keep the existing queue manager, logo, and arcade-config.js. Both Render services must redeploy. No new dependencies or hosting settings are required.

- Independent 30/20/15 Hz snapshot scheduling with hysteresis; latency alone does not reduce update frequency. Congested clients skip snapshots rather than accumulating stale game states. Events receive priority. Finished matches use 5 Hz idle snapshots.
- Client motion prediction replays each input interval once; correction is smoothly blended, including when the joystick is released. Remote players use jitter-buffered interpolation and bounded extrapolation. Ball extrapolation cannot predict an unconfirmed net crossing or bounce.
- Snapshot order is checked against server ticks; buffer size adapts to observed network timing (45–155 ms). TCP no-delay is enabled. Shot validation remains server-authoritative with the existing bounded 240 ms history limit in simulation time.
- Separate input/control rate limits, stale-input neutralization at 400 ms, and stale connection termination with temporary AI replacement. Rejoin grace is 45 seconds server-side; client retries for 40 seconds. Session storage retains room credentials within the same tab for refresh recovery. Intentional leave clears them.
- The v4.7 assist, reach, shot timing, animations, court and rules are unchanged.

Local verification: all 16 existing test scripts passed; new test-stability.cjs passed (four WebSocket clients, simulated congestion isolated to one client, stale inputs and same-seat recovery). Mobile Chromium synthetic jitter/reversal test passed with no page errors. Actual production latency, real iPhone Safari behavior, and full browser refresh recovery on Render were not verified. Local WebSocket tests used the ws implementation bundled with the local Playwright installation; production still uses the unchanged package dependency.
