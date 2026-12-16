# 2026-12-16 · The Frontier 0.3

Release 4f479b7. Checkpoints 362c278 (actor batching) and bae055d (integration). [Actions succeeded](https://github.com/ztrace054-x/Game/actions/runs/49776794221). Published JS matched dist byte for byte. Live Chromium continued a v2 Kiln fixture, traveled to Ashwood, skipped the cinematic and reached Needle Ford with schema 3 and no console errors.

- Baseline build and 11 unit tests passed. Final strict build, 13 unit tests and two Playwright tests passed with zero skips. JS 598.86 kB, 159.06 kB gzip.
- The accelerated route earns the first 12 missions, projects that checkpoint into the previous v2 schema, reloads it and completes six more. It covers malformed-slot recovery, three recruits, building rejection and confirmation, entry, rest, fire, capture, reload and return. GPU draws are suppressed during fast-forward. A separate ordinary frame loop checks movement and manual saving. An initial travel run paused on delayed pointer unlock. Tracking actual capture and ignoring stale releases fixed the regression.
- Ashwood after round trips 1, 10 and 20 reported the same 17 geometries, 3 textures, 8 programs and 67 calls on Low. These are renderer counters only. Local Medium [approach](screens/ashwood.jpg), [crossing](screens/ford.jpg) and [camp](screens/camp.jpg) were rendered with representative saved positions and visually inspected. Fixed a sign overlapping the ford label.
- Stationary Blackstone entrance, Chromium 160.0.8195.19 ANGLE SwiftShader, Low, 800×540 viewport, 12 animation frame intervals after four warm-ups. Baseline 157 calls/frame, 6.0 FPS. After batching and Low adjustments 44 calls, 7.9 FPS. Final short sample 44 calls, 10.6 FPS. Timing varies with host load. No integrated-GPU result.

# 2026-12-16 · The Brotherhood 0.2

Runtime f7af33a. Checkpoints c427ada (migration and progression) and 6e04069 (integrated campaign). The initial 0.1 build and all nine original cases passed before changes. Final strict build, 11 unit tests and two Chromium tests passed, none skipped. JavaScript 580.85 kB or 152.17 kB gzip.

[Pages run](https://github.com/ztrace054-x/Game/actions/runs/49773783157) succeeded. Published JS matched local dist byte for byte. Chromium loaded a stage 7 fixture on Pages and returned to Ironhaven via the map without losing the mission. The same short software-rendered sample measured 8.0 FPS live.

The accelerated Playwright campaign completed all twelve missions, recovered the backup after simulated save corruption, exercised Maya, squad commands, construction cancellation, tuning, both claims and repeated travel after reload. GPU draws are suppressed during fast-forward. A separate real-time browser test covered opening, movement, pause and manual save. No console errors in the passing tests. Corrected a rail running into the shed and isolated screenshot fixtures from page-exit autosaves.

[Title](screens/brotherhood.jpg), [Blackstone](screens/blackstone.jpg) and [workbench](screens/workshop.jpg) captured on local production preview at Medium. Local Low, 800×540 viewport, stationary Blackstone entrance on headless Chromium 160.0.8195.19, ANGLE Vulkan SwiftShader software rendering. After four warm-up frames, 12 requestAnimationFrame intervals took 1841 ms (6.5 FPS). Short diagnostic only. No hardware result or measured speedup.

# 2026-12-16 · Ironhaven 0.1

Published runtime 080c028. [Actions run](https://github.com/ztrace054-x/Game/actions/runs/49770673130) succeeded. Deployed JavaScript SHA-256 matched the local bundle. [Menu](screens/menu.jpg) and [gameplay](screens/market.jpg) captured from the published page in headless Chromium. Source under src totals 1,947 lines including CSS. Production JS 566.77 kB, 146.62 kB gzip.

Verified strict typecheck and Vite build, nine Vitest cases and two Playwright tests. No failures or skips on the final run. The campaign test uses fixed browser frames and suppresses GPU draws during fast-forward. It checks settings, intro and skip, movement, recruitment and hold, collection, purchase, preview cancellation, shelter, encounter, claim, manual save and Continue after reload. The second test uses ordinary animation frames, actual rendering, movement, pause and save. No browser errors recorded in the passing runs. The public smoke covered New Game through first objective only.

An early selector timed out and a duplicate preview process conflicted. The final harness uses text selectors and one preview. A route hit a lamp. Adjusted the path to pass beside it. Raised the camera aim point to clear Adrian's head. Added rail support collisions and rejection of unaffordable purchase checkpoints.
