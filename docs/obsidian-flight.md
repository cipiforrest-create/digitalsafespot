# Obsidian flight (homepage intro)

One continuous Three.js flight through five stations replaces the former hero, X Core and scroll story. It starts at the
page top and ends right before `#usluge`. Everything after it, the header, the X Signal check, the AI Concierge, forms,
analytics, metadata and the BS/EN/DE routes keep their own code.

## Where things are

| Part | File |
|---|---|
| Markup, services, prices, EN/DE strings | `concierge/home-integration/flight.mjs` |
| Build wiring and the `DX_FLIGHT` switch | `concierge/home-integration/integrate.mjs`, `concierge/publish.mjs` |
| Styles (inlined into the page) | `assets/dx-home/flight.css` |
| Scroll, rail, tour, pause, dialogs, fallbacks | `concierge/client/flight.ts` (mounted from `page-effects.ts`) |
| Scene: camera path, shaders, sculptures | `concierge/client/flight/{world,optics,monuments,passage,scene}.js` |
| Scroll position to camera pose | `concierge/client/flight/pose.ts` |
| Model, textures, still pictures, licence | `ai-concierge-preview/media/flight-v1/` |
| Still renderer and frame scanner | `tools/flight/posters.cjs`, `tools/flight/flash-scan.cjs` |
| Tests | `concierge/tests/flight.test.ts`, `concierge/tests/flight.spec.ts` |

The camera control points in `world.js` (`path`, `gaze`, `islands`) are the approved flight; a unit test pins them.
Prices are written as sentences but checked against the catalogue: a mismatch stops the build.

## How it behaves

- Progress is the page's own scroll position. There is no snapping and no timer; a visitor can stop anywhere.
- One WebGL context, one camera, one loop. The loop stops off screen, in a hidden tab and behind a dialog.
- The still picture is the first paint. The canvas appears only after everything is compiled and one frame is complete.
- `prefers-reduced-motion`: idle animation starts paused and station links jump; the play button overrides it.
- No WebGL, software rendering, Data Saver, a lost context or a device that stays under about 11 frames per second:
  the still pictures take over and every label, link, dialog and control keeps working.
- Without JavaScript the same markup reads as a normal page.

## What caused the flashes, and the fix

| Cause | Fix |
|---|---|
| Lit materials need two programs (with and without station 1's point lights). The second set was compiled when station 1 first left the screen: 19 programs in the middle of the flight | `prepare()` compiles both sets and uploads all textures and geometry before the canvas is shown |
| The reflection was redrawn on every second frame even after a camera jump, so the water could show another station | A moved camera always redraws the reflection (`mirrored`) |
| Automatic quality rebuilt the render targets during travel and could swing between two levels | Changes happen at rest, and a level that proved too heavy is not tried again |
| The visible canvas was resized outside the final render | Size changes are applied inside the paint (kept from the package) |
| Labels were measured on every frame | Sizes are cached and refreshed on resize and font load |
| A phone's browser bar resized the stage | The stage uses the largest viewport height; only the controls keep clear of the bar |
| Still pictures did not match the scene | They are rendered from the scene itself, with a fixed noise seed and the same start time |

## Checking

- `?flight=stats` shows live frame rate, sharpness and GPU counts on a real device. `?flight=stills` forces the pictures.
  `?flight=force` draws the scene even without a graphics chip (tests use it).
- `node tools/flight/flash-scan.cjs http://localhost:PORT [width height]` records every presented frame during load,
  scroll both ways, resize, rotation, pause, menu, dialog and context loss, and reports blank frames and flashes.
- After changing the scene, run `tools/flight/posters.cjs` so the stills match again.

## Rollback

1. **Fastest, no build:** in Vercel, project `digital-x-agency`, promote the deployment that was live before
   (`dpl_Ff5791f4p8CBeNWmPgt4J5gQvLjC`, commit `013a1fb0`).
2. **Switch:** build with the environment variable `DX_FLIGHT=0`. The previous intro comes back with all other changes kept.
3. **Code:** revert the pull request, or restore from the branch `backup/feat-shop-exhibition-2026-12-30` (`013a1fb0`).

Browser specs of the previous intro (`cinema-story`, `x-hero`, `home-v2`, `home-hero`) run only against a `DX_FLIGHT=0` build.
