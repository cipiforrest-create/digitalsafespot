# Cinematic journey

One continuous WebGL flight through one connected 3D world, published at `/cinematic-journey/` (Bosnian), `/cinematic-journey/en/` and `/cinematic-journey/de/`.

There are no cuts and no cross-fades. One line of light leaves the stone X in the fjord, runs along the walkway, past the tablet, through the glass corridor and the gallery, up the lift shaft, through the clouds and into the space station. The camera follows it, and the next stop is always in sight from the one before.

| File | What it holds |
| --- | --- |
| `copy.ts` | All text, labels and links, in three languages |
| `path.ts` | The camera flight: where it is, where it looks and the lens at every moment, with phone framing |
| `flight.ts` | Scroll smoothing and the slow-down near each stop |
| `world.ts` | Loads the world file and gives every part its material: stone, glass, light, screens, mist, station |
| `draw.ts` | The line drawings on the glass panels |
| `shaders.ts` | Materials, sky, clouds, reflections, bloom and tone |
| `engine.ts` | Renderer: mirrored floor and water, quality control, picking |
| `main.ts` | Scroll, tour, keyboard, touch, labels and the still-picture fallback |
| `page.ts`, `journey.css` | Page template and styles |

Run `npm run build:journey` after a change. It writes `cinematic-journey/`, which works on its own: copy that folder to any host that serves `.webp`, `.webm`, `.mp4`, `.bin`, `.js` and `.css`.

## Changing the flight

Every stop is a whole number in `path.ts`; the keys between two stops shape the way there. Headings are used instead of aim points, so the view never whips round when the camera passes something close. `concierge/tests/journey.test.ts` fails if the flight stands still, jumps or turns too fast.

## Media

- `world.bin`, `world-s.bin`: all geometry with baked light, for computers and phones. Gzip: a length, a JSON list of parts, then packed numbers.
- `lm-a`, `lm-h`: baked light for the buildings and the station hall, stored as a logarithm.
- `sky`, `space`, `cloud`, `env-*`: storm sky (stored as a square root to keep the dark steps), Earth, cloud noise and the surroundings used in reflections.
- `stone`, `cliff`, `slate`, `granite`, `moss`, `water-n`: surfaces. `-n` holds the normal and roughness, `-s` is the phone size.
- `asst`, `asst-z`: the digital assistant and her depth.
- `watch`, `villa`, `moda`, `parfem`: loops from our own cinematic pages, shown in the gallery.
- `n-still`: pictures taken from this world, shown while loading, without WebGL 2, or with data saving on.

The light was traced with Blender Cycles and cleaned with Intel Open Image Denoise. `world-source/` holds the scripts and lists every source.

## Checking it

- `?journey=stills` shows the version without WebGL.
- `?journey=force` runs WebGL on software renderers, which are refused otherwise.
