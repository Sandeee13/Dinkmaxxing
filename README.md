# Dinkmaxxing v2.8

Upload the contents of this ZIP to the root of your GitHub repository. In Render, create a Static Site from that repository (main branch, root directory blank, build command `echo "Ready"`, publish directory `.`). Or use the included render.yaml with a Render Blueprint.

The app stores its queue on the current device, not in a shared backend.

The 12-member Skibidinks roster is preloaded; select attendees before starting. Optional saved names persist locally. Opening lineups are shuffled; opponent variety is a preference after core fairness rules.

The roster bulk button toggles selection of saved roster members; unsaved guests remain selected. The Rules tab is removed. Matchmaking prioritizes all-winner matches, then all-loser matches, then unplayed groups, then mixed matches among eligible lineups. It may wait for active results. Equal assigned games and partner rotation remain hard constraints. Bounded search preserves a verified rotation; a mixed match may still be necessary if a compatible schedule cannot be verified.

## v2.1 design update

Preserves v2.0 JavaScript and local storage keys exactly. Updated responsive CSS, consistent controls, court-board hierarchy, typography, selection contrast and reduced-motion support. Visual pass adapted from [Unslop by Damir Sokolovsky](https://github.com/heydamir/unslop) under CC BY 4.0.

## v2.2 court design

Active courts use an overhead court diagram, four individual name cells, blue playing surface, green winner selection and a single confirm button inside the court card. Matchmaking, state, roster and storage keys are unchanged; only presentation code changed.

## v2.3 session controls

Undo and New session are grouped in the top-right session options menu. Original action handlers, confirmation prompt, matchmaking and storage remain unchanged.

## v2.5 sound effects

Embedded original team selection WAV and ascending chime for confirmed wins. No settings or sound toggle added. Audio plays only on user actions, subject to browser/device audio restrictions.

Audio: original paddle tap and ascending chime, predecoded PCM via Web Audio API.

## v2.6 roster disclosure

Saved roster is collapsed by default. It stays open while selecting attendees, including Add all and Clear all. Other setup, audio and matchmaking behavior are unchanged.

## v2.7 attendance management

Manage players from the session menu. Break/leave affects future assignments only; return and late join use an adjusted rotation level. Actual stats and match history are preserved. After an attendance change, a dynamic scheduler prioritizes available players by adjusted assigned game counts, avoids repeated partners where feasible, then prioritizes winner-only and loser-only groups and opponent variety. The strict full-roster verified rotation remains in use until attendance changes. Undo reverts the latest result or attendance action. New session excludes players marked left and resets attendance for others.

## v2.8 feedback and fair waiting

Team selection requests a brief vibration; winner confirmation requests two pulses, where the browser supports the Vibration API. Screen wake lock is requested automatically for an active visible session, released on reset or page exit, and retried on visibility return or interaction. Use HTTPS. iOS Safari does not support standard web vibration; wake lock is best effort.

Each actual court assignment increments the waiting streak of available, unselected players and resets selected players' streaks. Breaks, departures, and returns reset the streak. Priority favors the longest waiting streaks among otherwise eligible lineups, preserving equal-game and partner-rotation constraints in the verified scheduler; dynamic attendance mode keeps its game-count and partner preferences first. Winner/loser grouping remains a preference after waiting priority. Rest streaks are saved and restored by Undo. Existing sessions begin tracking from the upgrade. It is not a guarantee against successive rests when player counts or rotation constraints prevent it. No UI redesign. Design principles adapted from Unslop by Damir Sokolovsky (CC BY 4.0).
