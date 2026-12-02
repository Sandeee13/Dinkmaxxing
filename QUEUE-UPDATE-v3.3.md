# Dinkmaxxing Queue v3.3 — Partner diversity

Replace only `index.html` in your existing repository. The storage key, roster, match history, logo and Arcade are unchanged.

## Scheduling

1. Select the four lowest assigned-game counts among active attendees (including games in progress, excluding reservations).
2. Never repeat either player's most recent partner.
3. Prefer two never-before-used partnerships, then minimize the most-used partnership and total prior pairings. For stable rosters divisible by four, use a circle-method partner rotation as a tie-break. For other rosters and existing histories, use the history-based matcher.
4. Prefer players already free, then minimize consecutive games, prefer waiting players, result-group matches and opponent diversity among equivalent partner choices.

The next lineup may include someone currently playing, but never starts until all four players are free. The locked lineup is kept when a result is confirmed or the page is reloaded. Its result-group label may update after results are recorded. Attendance changes can invalidate a reservation. This prevents permanent groups of four at the cost of occasional consecutive games, mixed-result matches and idle courts. Courts continue to reserve a four-person bench where possible.

For a fresh stable roster of 4, 8, 12, 16, 20 or 24, the circle rotation covers every partner once in N-1 games per player, or N(N-1)/4 total matches. Other group sizes may need additional matches; actual coverage depends on attendance and previous history. Equal assigned-game counts differ by at most one for unchanged attendance starting at zero. Late arrivals may need catch-up games. Actual completed games and assigned games can differ while matches are in progress.

## Validation

126 fixed-roster configurations (4–24 players, 1–6 configured courts), randomized winners and court finish order, 16,489 assignments. All configurations achieved full partner coverage during the simulation. No double-bookings, immediate repeat partnerships or deadlocks. Maximum assigned-game gap: one. 13,232 locked-lineup promotions checked. In the 8-player configurations, full coverage occurred after 14 matches; for 12 players, after 33. 2,790 assignments with at least eight attendees included a player who had not sat out an intervening assignment; strict rest was secondary to diversity. Mobile-sized Chromium page harness verified eight-player coverage, locked busy-player reservation, simulated reload, exact lineup promotion, undo and attendance. Actual iPhone and live Render deployment are untested.
