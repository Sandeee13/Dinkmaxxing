# Dinkmaxxing Arcade v3.9 — Ball timing visuals

Visual-only update on top of v3.8. Replace arcade.html if v3.8 is already deployed.

- Removes the numeric ball height ruler. Ball elevation is shown by separation from its ground shadow, a thin vertical tether, and a softer/larger shadow at high elevation.
- Yellow ball: normal flight. Amber ring: upcoming contact within the recommended charge lead, or a held shot outside its contact band. Green outline: appropriate height and legal reach, but power is not yet in the green zone. Solid green with a ring: charge and recommended legal contact align. Coral ring: overcharged.
- Uses the held/queued shot's contact height band and existing charge/power mechanics. When no shot is selected, the suggested return is used. Contact cues are evaluated on both descending flight and the first rebound, respecting the two-bounce and kitchen volley rules. Ordinary teammate or opponent returns do not display personal hit cues unless the user is preparing a return.
- Retains the existing bounce markers, character charge meters, vignette and Tactical Focus. No simulation or server changes.

Local mobile Chromium checks: pre-contact cue, falling and rebounding hit windows, high/ground/undercharged/overcharged states, mandatory bounce, illegal kitchen volley, outgoing and teammate shot cues, actual green rendering and removal of numeric height text. Physical iPhone and live multiplayer not tested.
