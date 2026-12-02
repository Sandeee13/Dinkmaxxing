# Queue v3.6: Clean UI and shared winner highlight
- Undo labels no longer show counts; history and unlimited undo are retained.
- Removed routine fairness and next-lineup explanatory copy, selection instructions and sync filler. Forecasts are still available under Later matches; projected entries may change. Relevant attendance and connection warnings remain.
- Host selection is a revision-checked, idempotent authenticated server command. It changes only the transient selection, not match history or the undo stack. All clients receive it through the shared queue state, polling every second while connected (browser background throttling/network delay may increase this).
- Spectators retain the full green highlight but cannot select or confirm. Switching teams changes the highlight for everyone. Confirmation and other state mutations clear it. Undo restores the preceding queue state without resurrecting a stale selection.
- Existing direct winner commands remain supported for older clients; when a selection exists a mismatched confirmation is rejected. No matchmaking or Arcade changes.
- Tests: existing shared API test, new selection API test, mobile Chromium host/spectator harness with real HTTP bridge; tested same green color, switching, spectator reload, exact lineup promotion, host recovery and undo. Production Render and physical phones not tested.
- Deploy entire package over existing repository, including queue-api.cjs. Both Render services must redeploy; deploy between sessions, since free-tier server restarts may discard live rooms.
