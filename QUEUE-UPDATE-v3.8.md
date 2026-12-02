# Queue v3.8 — Result-aware partner rotation

- Removed Later matches disclosure entirely for hosts and spectators. The internal three-match look-ahead still runs.
- Equal assigned games and the no-immediate-repeat-partner eligibility rules remain unchanged. The next lineup is still locked.
- The planner can choose the order of unused round-robin rounds while retaining the remaining partners within each round. With an unchanged roster divisible by four and clean cycle history, this preserves complete partner cycles. Other roster sizes use the bounded search.
- Prefer four players with the same known last result after partnership coverage, availability, rest and immediate quartet-repeat penalties. Subsequent forecasts do not receive credit for speculative results. Historical opponent repetition is also penalized. No claim of global optimization or guaranteed winner-only matches is made.
- Players still on court do not have a known result for their next assignment; locked previews cannot be reshuffled after a result simply to improve grouping.
- Results, undo, WebSocket synchronization and Arcade v6.2 retained.

Validation: 42 roster/court configurations, 2,335 assignments, 6,939 projected checks, all full partner coverage, max assigned count gap 1; additional 211 assignment checks covering two full partnership cycles each for 8, 12 and 16 players. Targeted winner/loser-only fixtures passed. Shared API, selection and WebSocket tests passed using local ws shim; mobile-sized Chromium bridge harness passed (no later-matches markup, internal forecasts retained). Real phones and production Render not tested. In a controlled comparison of 16 players and one court, same-result assignments with known results increased from 19 to 49 of 117; in an 8-player one-court scenario none were possible under the tested rotation. Results vary. With 12 players and one court the comparison decreased from 3 to 0, illustrating the limits of constrained and locked schedules. Avoid deploying during a live session; server memory remains ephemeral.

Merge all files into the existing repo and push to redeploy both services.
