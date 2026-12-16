# Game

## Rise of Dominion · The Broken World

[Play on GitHub Pages](https://ztrace054-x.github.io/Game/) · Desktop keyboard and mouse, WebGL 2.

Start with New Game. Enter skips the opening. Follow the amber diamond north along Market Street. Recruit Leon on the left sidewalk. Watch the radar for cells and red Wardens.

| Input | Action |
|---|---|
| WASD, left Shift, Space | Walk, sprint, jump |
| Mouse, wheel | Look and zoom. Click the scene to capture the mouse or right-drag if capture is denied |
| E, Q | Interact, confirm a green shelter preview, cancel preview |
| F / G / C | Hold or follow, regroup, squad orders |
| 1, 2, click, R | Unarmed, Arc, pulse in facing direction, recharge |
| I, P or Esc | Journal and inventory, pause menu with respawn and saves |

After claiming Market Ward, press **M** to travel to Blackstone. Find the shift ledger, enter Maya’s shed from the east, then gather the squad at the yellow whistle pad. Salvage two marked crates and build inside Bay 9. Press E near the bench to tune the Arc. M also returns you to Ironhaven.

### Act III · The Frontier

Claim Kiln Nine, press **M** and choose **Travel to Ashwood**. Read the gauge by the bridge and cross to meet Elias. Gather all three supplies. Use **H** to eat. Low energy limits sprinting. Walk into the marked clearing and press **B** to build. Rotate with **T**, confirm a green placement with **E** or cancel with **Q**. The bar on the preview marks the entrance. Use **E** inside the cabin or near a fire to rest. **B** near a structure also offers dismantling. Put the cabin back before restoring the spillway.

One save slot per browser origin. Clearing site storage removes the save. Continue resumes the current mission with guard health preserved and positions reset. Use Low graphics on slower systems.

### Development

Use Node 24 or 26 and npm. Run npm ci and npm run dev. For release run npm test, npm run build, npx playwright install chromium --only-shell and npm run smoke. Serve dist over HTTP. Relative assets support GitHub Pages under /Game/.

See [handoff](docs/HANDOFF.md), [design](docs/GAME_DESIGN.md), [story](docs/STORY_BIBLE.md), [architecture](docs/ARCHITECTURE.md) and [licenses](docs/ASSET_LICENSES.md).
