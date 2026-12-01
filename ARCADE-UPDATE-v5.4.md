# Dinkmaxxing Arcade v5.4

Corrected replacement for v5.3, built from the complete v5.2 Compact update.

- 32 directional sprite sheets with 463 individually rendered pose cells per sheet (14,816 total). Each cell is 128 x 160 pixels. No opacity-blended intermediate images.
- 8 idle, 16 running, 7 split-step, 8 preparation and 16 contact/follow-through/recovery frames for each of the 18 shot profiles (prep and swing counts apply per profile).
- Smooth cancellation of a prepared shot, gradual stop at neutral stride, speed-based gait, and continuous subpixel positioning.
- Atlas dimensions are validated in the browser before drawing; cache-busted requests prevent old v5.3 sprite sheets from being used. Cache trims unused sheets.
- v5.2 gameplay, network implementation, rules, court branding, and controls are unchanged.

Validation: all 32 PNG files decoded and every required cell checked for a nonempty sprite; all shot sequences have distinct intermediate poses. Mobile-sized Chromium renderer test (in-memory assets, no live network): 18 shot sequences, run cycle, cancel recovery and return to idle passed. No page errors. Real iPhone performance and production Render deployment were not tested.

Installation: pull origin in GitHub Desktop, then extract this ZIP and overwrite the existing files in the repository root. Replace the entire arcade-sprites contents. Commit and push main. Do not remove index.html, logo.jpg, arcade-config.js or your existing music file. Both Render services should redeploy if auto-deploy is enabled.
