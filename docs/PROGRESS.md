# 2026-12-16 · The Brotherhood 0.2

Runtime f7af33a. Checkpoints c427ada (migration and progression) and 6e04069 (integrated campaign). The initial 0.1 build and all nine original cases passed before changes. Final strict build, 11 unit tests and two Chromium tests passed, none skipped. JavaScript 580.85 kB or 152.17 kB gzip.

[Pages run](https://github.com/ztrace054-x/Game/actions/runs/49773783157) succeeded. Published JS matched local dist byte for byte. Chromium loaded a stage 7 fixture on Pages and returned to Ironhaven via the map without losing the mission. The same short software-rendered sample measured 8.0 FPS live.

The accelerated Playwright campaign completed all twelve missions, recovered the backup after simulated save corruption, exercised Maya, squad commands, construction cancellation, tuning, both claims and repeated travel after reload. GPU draws are suppressed during fast-forward. A separate real-time browser test covered opening, movement, pause and manual save. No console errors in the passing tests. Corrected a rail running into the shed and isolated screenshot fixtures from page-exit autosaves.

[Title](screens/brotherhood.jpg), [Blackstone](screens/blackstone.jpg) and [workbench](screens/workshop.jpg) captured on local production preview at Medium. Local Low, 800×540 viewport, stationary Blackstone entrance on headless Chromium 160.0.8195.19, ANGLE Vulkan SwiftShader software rendering. After four warm-up frames, 12 requestAnimationFrame intervals took 1841 ms (6.5 FPS). Short diagnostic only. No hardware result or measured speedup.

# 2026-12-16 · Ironhaven 0.1

Published runtime 080c028. [Actions run](https://github.com/ztrace054-x/Game/actions/runs/49770673130) succeeded. Deployed JavaScript SHA-256 matched the local bundle. [Menu](screens/menu.jpg) and [gameplay](screens/market.jpg) captured from the published page in headless Chromium. Source under src totals 1,947 lines including CSS. Production JS 566.77 kB, 146.62 kB gzip.

Verified strict typecheck and Vite build, nine Vitest cases and two Playwright tests. No failures or skips on the final run. The campaign test uses fixed browser frames and suppresses GPU draws during fast-forward. It checks settings, intro and skip, movement, recruitment and hold, collection, purchase, preview cancellation, shelter, encounter, claim, manual save and Continue after reload. The second test uses ordinary animation frames, actual rendering, movement, pause and save. No browser errors recorded in the passing runs. The public smoke covered New Game through first objective only.

An early selector timed out and a duplicate preview process conflicted. The final harness uses text selectors and one preview. A route hit a lamp. Adjusted the path to pass beside it. Raised the camera aim point to clear Adrian's head. Added rail support collisions and rejection of unaffordable purchase checkpoints.
0.3 A from a59ae90. Baseline 11 tests/build passed. Batched actor streams, independent follower recovery and Low preset built. Blackstone Low 800×540 Chromium SwiftShader, 12 frames after 4 warm-ups, 157 to 44 calls and 6.0 to 7.9 FPS. Hardware untested. Next integrate Ashwood, then measure repeated transfers.

0.3 B–D on 362c278. Integrated the third region, six missions, Elias, camp kit, survival and v3 migration. Strict production build and 13 unit tests passed. Accelerated campaign reached the spillway and reloaded, then encountered a delayed pointer unlock on repeated travel. Fix applied. Next verify final campaign, renderer counters and Pages.
