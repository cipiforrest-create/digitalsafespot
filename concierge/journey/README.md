# Cinematic journey

One continuous camera flight, filmed and driven by the scroll, published at `/cinematic-journey/` (Bosnian), `/cinematic-journey/en/` and `/cinematic-journey/de/`.

The flight leaves the stone X in the fjord, follows the line of light along the walkway, past the tablet, through the glass corridor and the gallery, up in the lift, through the clouds and into the space station. There are no cuts. Scrolling moves through the footage picture by picture, in both directions. At each of the eight stops the footage lands exactly on a sharp picture with depth, moving water, drifting sky and light running along its lines. There the names of services, works and modules stand on the objects themselves as tabs. They light up in turn and lead to the pages of the website. White digits fall in the background. When scrolling ends between two stops, the camera glides on to the next one.

Upright windows get their own tall version of the flight, in which every stop shows all of its tabs.

| File | What it holds |
| --- | --- |
| `copy.ts` | All text, labels and links, in three languages |
| `places.ts` | Where every tab stands: on the glass of an object, or as a small sign tied to it with a line of light |
| `flight.ts` | Scroll smoothing and the slow-down near each stop |
| `film.ts` | The WebGL 2 picture: footage, in-between pictures, living stops, falling digits, places on the screen |
| `reel.ts` | Decodes one flight picture by picture (WebCodecs, or a video element where that is missing) |
| `main.ts` | Scroll, tour, keyboard, touch, tabs and the still-picture fallback |
| `page.ts`, `journey.css` | Page template and styles |
| `film-source/` | The tools that turn a video and the pictures into the media files |

Run `npm run build:journey` after a change, then copy `cinematic-journey/` to `public/cinematic-journey/`. The folder works on its own: copy it to any host that serves `.webp`, `.mp4`, `.bin`, `.json`, `.js` and `.css`.

## Media in `cinematic-journey/media/`

- `N-still.webp`: shown while loading, without WebGL 2, or with data saving on.
- `film/N.webp`, `film/N-s.webp`: the sharp picture of a stop. `-map` marks water (red), sky and mist (green) and lines of light (blue), `-z` is the distance. The same with `-t` is the tall picture for upright windows.
- `film/clip-N.mp4`: the flight from stop N to the next one. `-p` is the tall flight (864 × 1920) for upright windows. `-s` is for tablets and phones on their side, `-v` is VP9 for browsers without H.264.
- `film/clip-N-flow.bin`, `film/clip-N-pflow.bin`: how each picture moves into the next, so slow scrolling stays smooth.
- `film/clips.json`: where every picture sits in its file, the pace of each flight and where narrower wide windows look.

A visitor only downloads one version of each flight. The first one loads before the page comes alive, the others follow in the background, the next one needed always first.

## Replacing the footage

1. Split the video into pictures: `ffmpeg -i flight.mp4 pictures/%04d.png`.
2. `python film-source/sharpen.py` raises them from 720p to 1080p (optional), `calm.py` removes the dark lines that sharpening leaves around edges.
3. `python film-source/cut.py` cuts the flight at the stops and makes it land on the sharp pictures. Set the picture number of each stop in `STOPS`.
4. `python film-source/tall.py` joins each picture with its extended surroundings, `tallclip.py` makes the tall version of one flight and `tallstop.py` the tall files of one stop.
5. `python film-source/clip.py` writes the files of one flight.
6. `python film-source/stop.py` writes the files of one stop.
7. Set the places of the tabs in `places.ts`.

The tools need Python with OpenCV, NumPy and SciPy, plus PyTorch for `sharpen.py`, and ffmpeg.

## Checking it

- `npx tsx --test concierge/tests/journey.test.ts`
- `?journey=stills` shows the version without WebGL.
- `?journey=force` runs WebGL on software renderers, which are refused otherwise.
