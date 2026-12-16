# Runtime

Vite builds a relative-path static entry. Three.js uses WebGL 2. All runtime dependencies are local. Movement uses bounded substeps and horizontal collision with a sampled heightfield in Ashwood.

- world.ts defines blocks, prop colliders, bounds, visibility samples and independent axis movement. Positions are meters on X/Z, up is Y. North decreases Z. Region and cast tables are future content descriptors.
- city.ts batches deterministic geometry by material, shape and 35 m cell. render.ts activates batches by range, uses renderer frustum culling, shares character geometry and samples the chase arm for occlusion. A single sun casts shadows above Low. effects.ts reuses 64 debris slots.
- main.ts owns input, mode switching, browser storage, HUD scheduling and frame integration. Frame time caps at 100 ms with movement substeps up to 1/60 s. Paused screens suspend mission time. cinema.ts interpolates keyframes. Both skip and completion call the same transition.
- game.ts defines the version 3 snapshot, mission index, guard conditions and reward mutations. ai.ts owns transient guard and companion state. ui.ts renders menus and a heading-relative radar. audio.ts generates oscillator envelopes after user input.
- Storage keys are dominion and dominionOptions. Save on checkpoints, every 12 simulation seconds, active page exit and manual request. decode rejects inconsistent snapshots. Version 1 migrates via v2. Version 2 preserves its district checkpoint and resets cleared Kiln guards for the new spillway encounter. The previous valid slot rolls to dominionBackup. Malformed data is archived as dominionInvalid on the next save. Guard health persists, while AI positions reset on travel. Never use client storage as a trusted multiplayer authority.

Region 0 uses Market Ward blocks and the saved shelter. Region 1 uses factory solids, intact crates and the bench. Pass terrain(s) for movement, sight and camera queries. district.load retires the old instance buffers, unique sign planes, textures and materials, retaining shared geometry and a fixed actor pool. Districts generate synchronously.

Region 2 uses frontier.ts for terrain, the obstacle grid, inventory accounting and cabin-local collision. ashwood.ts feeds the existing instance builder. Persistent low-count camp meshes toggle with state. Character hierarchies supply transforms to two shared instance streams. Low reduces resolution and omits shadows, point lights and startup antialiasing. The optional ?stats URL exposes renderer counters on the canvas for the repeated-travel browser test.
