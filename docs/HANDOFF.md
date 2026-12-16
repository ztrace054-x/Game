# Continue Project Dominion · 0.3 The Frontier

~/Documents/Game on main tracking https://github.com/ztrace054-x/Game. Runtime bae055d, published release 4f479b7647fc71f9f277713decbd6cf8abeaba51. Use git rev-parse HEAD for the latest docs revision. [Pages](https://ztrace054-x.github.io/Game/) and [Actions](https://github.com/ztrace054-x/Game/actions/runs/49776794221) verified. No owner action.

1. Read AGENTS.md and git status -sb. Use Node 24 or 26. Run npm ci and npm run dev. Use a separate browser context to protect player saves.
2. Run npm test and npm run build. Install the test browser once with npx playwright install chromium --only-shell. Run npm run smoke. The fixed-frame route covers 18 missions including a v2 checkpoint, rest, construction, capture and 20 regional round trips. See PROGRESS.md for test boundaries.
3. Market Ward opens regional travel at stage 6. After Kiln Nine at stage 12, M opens Ashwood. Cross to Elias, collect three nodes, B to build, T to rotate, E to confirm or rest, H to eat. Clear the spillway to reach stage 18. See ARCHITECTURE.md and KNOWN_ISSUES.md before expanding.
4. Next measure hardware frame time and GPU memory on an integrated GPU, particularly forest shadows, terrain triangles and transitions. Test camera movement inside rotated cabins. Then extend the region registry and v3 migration fixtures for Crimson Harbor and Nova. Preserve the three-region regression.
5. Push validated runtime changes to main. Check gh run list, gh run view, and the live page. Documentation-only pushes skip Pages.
