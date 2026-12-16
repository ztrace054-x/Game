# 2026-12-16 · Ironhaven 0.1

Published runtime 080c028. [Actions run](https://github.com/ztrace054-x/Game/actions/runs/49770673130) succeeded. Deployed JavaScript SHA-256 matched the local bundle. [Menu](screens/menu.jpg) and [gameplay](screens/market.jpg) captured from the published page in headless Chromium. Source under src totals 1,947 lines including CSS. Production JS 566.77 kB, 146.62 kB gzip.

Verified strict typecheck and Vite build, nine Vitest cases and two Playwright tests. No failures or skips on the final run. The campaign test uses fixed browser frames and suppresses GPU draws during fast-forward. It checks settings, intro and skip, movement, recruitment and hold, collection, purchase, preview cancellation, shelter, encounter, claim, manual save and Continue after reload. The second test uses ordinary animation frames, actual rendering, movement, pause and save. No browser errors recorded in the passing runs. The public smoke covered New Game through first objective only.

An early selector timed out and a duplicate preview process conflicted. The final harness uses text selectors and one preview. A route hit a lamp. Adjusted the path to pass beside it. Raised the camera aim point to clear Adrian's head. Added rail support collisions and rejection of unaffordable purchase checkpoints.
0.2 checkpoint A from 57396e4. Schema v2, region collisions, travel and Act II rules pass tsc and 10 unit tests. Next wire the scenes, controls and actors. Not yet deployed.
Checkpoint B on c427ada. Act II integration built and accelerated campaign passed. Rail/shed visual fix and full acceptance pending.
From 6e04069, corrected rail geometry, validated backup recovery and inspected the bench and industrial arrival. Strict build, 11 unit and 2 Chromium tests passed. Next verify Pages.
