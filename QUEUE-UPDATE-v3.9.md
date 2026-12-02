# Queue v3.9 — Mixed-result teams

Within the existing fairness, partnership, availability, rest and immediate quartet-repeat constraints, the result preference is now:
1. W+L vs W+L (each side has a winner and loser from their respective latest completed games).
2. W+W vs W+W or L+L vs L+L.
3. Other compositions, including unknown results.

Immediate former partners remain prohibited. Busy players are not assigned a speculative win or loss for their next match. Existing locked lineups are not rearranged. Three-match look-ahead, shared session, undo, WebSocket synchronization, and existing v3.8 UI are retained. Arcade is unchanged.

Validation: targeted result preference/fallback and unknown result tests passed, plus 211 assignments over two full partner cycles each for 8, 12, and 16 players. The broader look-ahead test completed 37 configurations (4–21 players with one and three courts, plus 22 players with one court) with full partner coverage and count gap <=1 before the execution limit; remaining configurations were not verified in this run. Browser/server matchmaking source parity and inline JS syntax checked. Live Render and physical device testing not performed. Result preferences are conditional, not guaranteed; locked lineups and fairness can prevent mixed-result teams.

Merge into existing repository and push both services. Deploy between sessions, because server state is ephemeral.
