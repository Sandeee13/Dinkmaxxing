# Dinkmaxxing Queue v3.2 — Equal games first

Replace only `index.html` in the repository. Existing local session data, roster, logo and Arcade files remain unchanged.

## Scheduling rule

The four lowest actual assigned-game counts among active attendees determine the required count profile for every new match. Games in progress count as one assigned game; a locked preview does not. If a lower-count player is still on court and a fair quartet cannot form, the scheduler waits. Legacy rotation offsets are ignored, so a new or returning player is not credited with games they did not play.

Among fair quartets, immediate previous partnerships remain prohibited. Minimize consecutive games, then favor matching recent winners or recent losers, waiting time and partner/opponent diversity. Courts may be held idle for fairness. If no active game can finish to resolve the rest constraint, a minimum-repeat fair lineup may be used, with a notice. If the strict partner constraint prevents every fair quartet, the app waits rather than selecting higher-count players. Attendance changes and migration can require catch-up games and can make exact equality mathematically impossible at a given point.

For a stable roster starting from zero, assigned game counts always differ by at most one. Exact equality is possible after every N/gcd(N,4) doubles matches (N = number of attendees). Completed counts can temporarily differ while games are in progress. The app displays the assigned-game range on the queue screen. Equal counts apply to participation, not elapsed playing minutes.

## Validation

9,026 simulated assignments across 4–24 players and 1–6 configured courts, with randomized outcomes and court finish order. Maximum assigned-count gap: 1. All 1,749 mathematically equal-count checkpoints reached exact equality. 5,440 locked-lineup promotions checked. No immediate repeat partners, double-bookings or deadlocks in fixed-roster tests. 577 assignments with at least eight attendees required some rest-rule relaxation (fairness first). A late-arrival test caught up to within one game, including ignoring a legacy offset. Mobile-sized Chromium harness passed locked queue, simulated reload, result promotion, undo, attendance and court reservation checks. Actual iPhone and live Render behavior not tested.
