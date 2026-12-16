# Continue Project Dominion · 0.2 The Brotherhood

Workspace ~/Documents/Game on main tracking https://github.com/ztrace054-x/Game. Runtime commit f7af33a257d8814139f6d59158be1cb61d03ff49. Run git rev-parse HEAD for the documentation revision. Documentation-only pushes do not trigger Pages.

Read AGENTS.md. Node 24 or 26. Run npm ci and npm run dev. Validate with npm test, npm run build, npx playwright install chromium --only-shell and npm run smoke. Use a separate browser context to protect the player's save.

- Act I completes at stage 6. Press M to enter Blackstone. Follow the amber markers, approach Maya from the east, regroup both recruits at the whistle, salvage two crates and place a bench in Bay 9. E at the bench tunes the Arc. Clear the collectors and claim the flag. M returns to Market Ward.
- See ARCHITECTURE.md for region and storage boundaries. Keep the v1 fixture, v2 integrity checks and 12-mission regression. PROGRESS.md distinguishes fixed-frame, real-time and deployed coverage. KNOWN_ISSUES.md tracks omissions.
- Next measure per-pass draw calls and frame time on a physical integrated GPU in both districts. Profile actor mesh batching and Low rendering cost first. Run 20 round trips while tracking renderer.info.memory. Verify workshop camera and follower behavior at doorways before adding Ashwood.
- Push validated changes to main. Verify gh run list and gh run view, then open the public game and check the published bundle against dist.

[Live release](https://ztrace054-x.github.io/Game/) verified via [successful Pages run](https://github.com/ztrace054-x/Game/actions/runs/49773783157), matching bundle and browser return from Blackstone to Ironhaven. No owner action required.
0.3 A from a59ae90. Baseline 11 tests/build passed. Batched actor streams, independent follower recovery and Low preset built. Blackstone Low 800×540 Chromium SwiftShader, 12 frames after 4 warm-ups, 157 to 44 calls and 6.0 to 7.9 FPS. Hardware untested. Next integrate Ashwood, then measure repeated transfers.
0.3 integration on 362c278. Ashwood and Act III built, 13 tests passed. First full route exposed a pause on rapid travel. Next verify the pointer-lock fix over 20 round trips, inspect final screenshots and publish.
