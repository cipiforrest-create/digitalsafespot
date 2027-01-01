# Cinematic journey

One continuous camera flight, filmed and driven by the scroll, published at `/cinematic-journey/` (Bosnian), `/cinematic-journey/en/` and `/cinematic-journey/de/`.

The flight leaves the stone X in the fjord, follows the line of light along the walkway, past the tablet, through the glass corridor and the gallery, up in the lift, through the clouds and into the space station. There are no cuts. Scrolling moves through the footage picture by picture, in both directions. At each of the eight stops the footage lands exactly on a sharp picture with depth, moving water, drifting sky and light running along its lines.

| File | What it holds |
| --- | --- |
| `copy.ts` | All text, labels and links, in three languages |
| `flight.ts` | Scroll smoothing and the slow-down near each stop |
| `film.ts` | The WebGL 2 picture: footage, in-between pictures, living stops, label positions |
| `reel.ts` | Decodes one flight picture by picture (WebCodecs, or a video element where that is missing) |
| `main.ts` | Scroll, tour, keyboard, touch, labels and the still-picture fallback |
| `page.ts`, `journey.css` | Page template and styles |
| `film-source/` | The tools that turn a video and the pictures into the media files |

Run `npm run build:journey` after a change, then copy `cinematic-journey/` to `public/cinematic-journey/`. The folder works on its own: copy it to any host that serves `.webp`, `.mp4`, `.bin`, `.json`, `.js` and `.css`.

## Media in `cinematic-journey/media/`

- `N-still.webp`: shown while loading, without WebGL 2, or with data saving on.
- `film/N.webp`, `film/N-s.webp`: the sharp picture of a stop. `-map` marks water (red), sky and mist (green) and lines of light (blue), `-z` is the distance.
- `film/clip-N.mp4`: the flight from stop N to the next one. `-p` is a tall window that follows the subject, for upright phones. `-s` is for tablets and phones on their side, `-v` is VP9 for browsers without H.264.
- `film/clip-N-flow.bin`: how each picture moves into the next, so slow scrolling stays smooth.
- `film/clips.json`: where every picture sits in its file, the pace of each flight and where phones look.

A visitor only downloads one version of each flight. The first one loads before the page comes alive, the others follow in the background, the next one needed always first.

## Replacing the footage

1. Split the video into pictures: `ffmpeg -i flight.mp4 pictures/%04d.png`.
2. `python film-source/sharpen.py` raises them from 720p to 1080p (optional).
3. `python film-source/cut.py` cuts the flight at the stops and makes it land on the sharp pictures. Set the picture number of each stop in `STOPS`.
4. `python film-source/clip.py` writes the files of one flight. `LOOK` says where upright phones look.
5. `python film-source/stop.py` writes the files of one stop.

The tools need Python with OpenCV, NumPy and SciPy, plus PyTorch for `sharpen.py`, and ffmpeg.

## Checking it

- `npx tsx --test concierge/tests/journey.test.ts`
- `?journey=stills` shows the version without WebGL.
- `?journey=force` runs WebGL on software renderers, which are refused otherwise.
