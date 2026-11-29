# Arcade v2.5: Kitchen Rally music

Upload the ZIP contents to the root of Sandeee13/Dinkmaxxing on main. If already on v2.4, the only changed/new files are arcade.html, arcade-online.js, arcade-server/server.cjs and Skibidinks-Kitchen-Rally.mp3. Keep your existing arcade-config.js and queue manager. Wait for both existing Render services to redeploy.

The original MP3 is decoded once on the device after a user gesture, loops locally and does not travel over the multiplayer WebSocket. Music is at 14% linear gain and ducks to 4.2% for paddle/bounce/score sounds; the game SFX are unchanged. Music is silent on menus and when the document is hidden. Toggle music in the pause menu; the preference is stored locally. If loading or decoding fails, the match continues without music.

Browser autoplay policies may require a tap before any sound plays; iPhone Safari hardware verification is still needed.
