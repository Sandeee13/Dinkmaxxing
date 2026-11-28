# Dinkmaxxing v2.0

Upload the contents of this ZIP to the root of your GitHub repository. In Render, create a Static Site from that repository (main branch, root directory blank, build command `echo "Ready"`, publish directory `.`). Or use the included render.yaml with a Render Blueprint.

The app stores its queue on the current device, not in a shared backend.

The 12-member Skibidinks roster is preloaded; select attendees before starting. Optional saved names persist locally. Opening lineups are shuffled; opponent variety is a preference after core fairness rules.

The roster bulk button toggles selection of saved roster members; unsaved guests remain selected. The Rules tab is removed. Matchmaking prioritizes all-winner matches, then all-loser matches, then unplayed groups, then mixed matches among eligible lineups. It may wait for active results. Equal assigned games and partner rotation remain hard constraints. Bounded search preserves a verified rotation; a mixed match may still be necessary if a compatible schedule cannot be verified.
