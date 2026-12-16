# Scope and verification gaps

- Only Market Ward is playable. Distant towers are scenery. The perimeter uses hard bounds. Shops use menus. No interiors, vehicles, civilian simulation, streamed regions or full rigid body physics. Cosmetic props can overlap actors. Jumping does not clear planar blockers.
- One fixed mission sequence, one purchasable item and one shelter type. No branching, selling, upgrades, weather, food, persistent destruction or repeatable encounters. Guard state and Leon's hold order reset on Continue. Leon steers locally and can reposition if stuck. His bond currently increases only at the final claim.
- The Arc uses directional assistance and ignores vertical aim. Audio is synthesized. No voice work. Lighting cycles without a changing sun path. Browser capture and audio policies vary. Use P to pause and right drag for look if needed.
- Save data is local to the site origin. Invalid data disables Continue. There is no cloud backup or older schema migration yet.
- No physical GPU benchmark, Firefox/Safari coverage, audible mix assessment or full-screen test. Natural cinematic completion, prolonged exploration, defeat, jump and camera edge cases still need manual acceptance. Vite warns about the single JS chunk. Actions succeeded with a Node 20 action-runtime deprecation warning. Review action versions on the next CI update.
