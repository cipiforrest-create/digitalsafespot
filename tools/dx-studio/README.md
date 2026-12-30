# 3D Studio

Source of the eight interactive product viewers under `/3d-proizvodi/<slug>/`. The gallery page `/3d-proizvodi/` is a normal
site page in `concierge/znanje/build.mjs`. `npm run build` calls `buildStudio('public')` after `publish.mjs`.

| Path | Purpose |
|---|---|
| `products.mjs` | Product names, slugs and gallery order |
| `build.mjs` | Hashed shared files, the eight pages, and the single-file copy behind "Preuzmi svoj 3D demo" |
| `src/shapes.js`, `src/collection.js` | Geometry |
| `src/film.js`, `media/film/<slug>/` | The lamp, the suitcase, the sofa and the kitchen: filmed frames from closed to open, picked by the parts slider |
| `src/inside.js` | Order and distance of the moving parts |
| `src/light.js`, `src/render.js` | Materials, light, shadows, WebGL and the fallback without WebGL |
| `src/app.js`, `src/tour.js`, `src/page.html`, `src/style.css` | Interface |
| `light/<id>.bin` | Modelled products: baked ambient occlusion, one byte per vertex for four opening stages |
| `media/` | Backgrounds, material textures, gallery images and thumbnails |

## After changing geometry or part movement

The light files must match the mesh, otherwise the product loses its soft shadows (`tests/dx-studio.test.mjs` fails).

```sh
node tools/dx-studio/bake/meshes.cjs /tmp/dx-bake
for id in 0 3 4 6; do python3 tools/dx-studio/bake/occlusion.py /tmp/dx-bake $id; done   # pip install bpy numpy
node tools/dx-studio/bake/previews.mjs /tmp/dx-previews && python3 tools/dx-studio/bake/previews.py /tmp/dx-previews
```

`bake/detail.py` regenerates the leather, linen and boucle relief in `media/detail.webp`.

## Replacing a filmed product

The four filmed products come from 720x1280 videos. Set the closed frame, the fully open frame and the crop at the top of `bake/film.mjs` (a video that turns before it opens can be read backwards from its closing half, like the suitcase), then:

```sh
node tools/dx-studio/bake/film.mjs sofa video.mp4      # needs ffmpeg with libwebp
```

This writes the frames, the gallery image and the thumbnail. If the length changes, update the seconds in `src/film.js`; if the crop changes, update `--film` (width/height) in `src/style.css`, where `--side` and `--foot` narrow the soft edge for a product that nearly fills the frame. The downloaded copy carries every second frame.

## Rules

- The lamp, the suitcase, the sofa and the kitchen never turn: they only open, close and come apart. They have one finish and no extra options. The other four turn, closed or open.
- Copy is Bosnian. The products are concepts, so no dimensions or specifications are claimed.
