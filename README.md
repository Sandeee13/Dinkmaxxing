# Dinkmaxxing v2.5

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

Embedded original team selection WAV and supplied Huss Huss Huss MP3 for confirmed wins. No settings or sound toggle added. Audio plays only on user actions, subject to browser/device audio restrictions.

Audio: original paddle tap and ascending chime, predecoded PCM via Web Audio API.
