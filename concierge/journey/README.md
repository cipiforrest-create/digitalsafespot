# Cinematic journey

One continuous WebGL flight through eight places, published at `/cinematic-journey/` (Bosnian), `/cinematic-journey/en/` and `/cinematic-journey/de/`.

| File | What it holds |
| --- | --- |
| `copy.ts` | All text, labels and links, in three languages |
| `scenes.ts` | The camera shot, motion, mist and dust for each place |
| `flight.ts` | Scroll smoothing and the slow-down near each place |
| `main.ts` | Scroll, tour, keyboard, touch, labels and the still-picture fallback |
| `engine.ts`, `shaders.ts` | WebGL rendering |
| `page.ts`, `journey.css` | Page template and styles |

Run `npm run build:journey` after a change. It writes `cinematic-journey/`, which works on its own: copy that folder to any host that serves `.webp`, `.js` and `.css`.

## Media

Each picture `n` is stored in `cinematic-journey/media/` as layers with real depth:

- `n-bg`, `n-a`, `n-b`: colour for the background and up to two foreground objects (`-m` is the phone size)
- `n-geo`: 16-bit inverse depth for every layer, lossless
- `n-mask`: where water moves, sky drifts and light pulses
- `n-still`: the picture shown while loading, without WebGL, or with data saving on
- `scene.json`: field of view, layer positions and a small depth map for placing labels

Depth comes from Depth Anything 3 Mono-Large, cut-outs from SAM 2.1, the areas behind objects from LaMa and the sharper colour from Real-ESRGAN.

## Checking it

- `?journey=stills` shows the version without WebGL.
- `?journey=force` runs WebGL on software renderers, which are refused otherwise.
