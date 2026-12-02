# Queue v4.1: Mixed-team priority and automatic alerts

Winner + loser vs winner + loser is the sole preferred result pattern. Equal assigned-game counts, immediate partner changes and partnership-cycle coverage remain protected; among the planner's diversity-ranked candidates, mixed teams rank ahead of soft rest, repeated-group, opponent and waiting-time preferences. No bonus for winner-only or loser-only matches or other result patterns. When mixed teams cannot be scheduled within these constraints, use normal neutral matchmaking, without a new result-based rotation block. The locked next lineup is preserved; currently playing or unplayed players have unknown next results. The three-assignment look-ahead remains active.

Personal match-ready sound and vibration are automatic, with no toggles. Browser interaction is still needed to unlock audio and vibration requires browser support. Same assignment alerts are deduplicated. No rest-time display. Existing court UI, shared sessions, undo, and Arcade preserved.

Validation: 211 assignments across two full partnership cycles for 8, 12 and 16 players; 38 completed configurations of broader look-ahead test (4–22 players, one or three courts) achieved full coverage with assigned counts within one and valid locked lineups. Remaining four configurations timed out; full test not completed. Shared API, selection, WebSocket and mobile browser harness tests passed (audio and vibration dispatch simulated, not physical devices). JavaScript syntax and ZIP integrity checked. Live Render untested.

Install by merging all files into repository and pushing; both Render services redeploy. Deploy outside a live session.
