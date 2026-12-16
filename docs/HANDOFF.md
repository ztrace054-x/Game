# Continue Project Dominion

Workspace ~/Documents/Game. Branch main tracks https://github.com/ztrace054-x/Game. Runtime and verified release revision 080c0288a6ce8787ef80da09711ee2ed62275de4. Use git rev-parse HEAD for the latest documentation revision. Documentation-only pushes do not redeploy.

[Live release](https://ztrace054-x.github.io/Game/) verified through New Game, intro skip and Market Ward. [Run 49770673130](https://github.com/ztrace054-x/Game/actions/runs/49770673130) passed. No owner setup remains.

1. Read AGENTS.md and check git status -sb. Use Node 24 or 26. Run npm ci and npm run dev.
2. Follow the amber marker through missions 1–6. See README.md for controls. Local saves belong to the current origin. Test in a separate browser context to protect progress.
3. Run npm test and npm run build. Install the test browser once with npx playwright install chromium --only-shell. Run npm run smoke against the production preview. See PROGRESS.md for test boundaries and KNOWN_ISSUES.md for gaps.
4. Next, profile Low on an integrated GPU, test camera and companion navigation at corners, add a death/Continue regression and persist encounter state with a v1 migration. Then introduce a region loader and disposal tests before building Kiln Nine, Maya and the workshop. Preserve the working Market Ward path.
5. Push tested code to main. Check gh run list, gh run view and open the public page. Keep this file aligned with the last verified build.

Implemented in this release are the real-time intro, third-person district, six linked missions, Leon, rechargeable Arc, Wardens, shelter, territory income, menus, radar, settings, procedural audio and local checkpoints. The remaining four acts are story and region definitions. See STORY_BIBLE.md for proposed choices and ARCHITECTURE.md for state boundaries.
0.2 checkpoint A from 57396e4. Schema v2, region collisions, travel and Act II rules pass tsc and 10 unit tests. Next wire the scenes, controls and actors. Not yet deployed.

0.2 integration on c427ada. Two rendered districts, Maya, commands, travel, salvage, bench tuning and second capture passed the accelerated Chromium campaign (12 missions, reload and repeated transfers). Next correct rail/shed overlap, inspect workshop, run final suite and publish.
From 6e04069, corrected rail geometry, validated backup recovery and inspected the bench and industrial arrival. Strict build, 11 unit and 2 Chromium tests passed. Next verify Pages.
