# Runtime

Vite builds a relative-path static entry. Three.js uses WebGL 2. All runtime dependencies are local. A fixed district with planar collision needs no rigid body library.

- world.ts defines blocks, prop colliders, bounds, visibility samples and independent axis movement. Positions are meters on X/Z, up is Y. North decreases Z. Region and cast tables are future content descriptors.
- city.ts batches deterministic geometry by material, shape and 35 m cell. render.ts activates batches by range, uses renderer frustum culling, shares character geometry and samples the chase arm for occlusion. A single sun casts shadows above Low. effects.ts reuses 64 debris slots.
- main.ts owns input, mode switching, browser storage, HUD scheduling and frame integration. Frame time caps at 100 ms with movement substeps up to 1/60 s. Paused screens suspend mission time. cinema.ts interpolates keyframes. Both skip and completion call the same transition.
- game.ts defines the version 1 snapshot, mission index, guard conditions and reward mutations. ai.ts owns transient guard and companion state. ui.ts renders menus and a heading-relative radar. audio.ts generates oscillator envelopes after user input.
- Storage keys are dominion and dominionOptions. Save on checkpoints, every 12 simulation seconds, active page exit and manual request. decode rejects inconsistent snapshots. For v2 add an explicit v1 migration ahead of validation and round-trip representative campaigns. Never use client storage as a trusted multiplayer authority.

Before a second district, extract world data into loadable descriptors, add per-region state and a disposal boundary for textures, instanced geometry and actors. The current scene lives for the tab lifetime.
