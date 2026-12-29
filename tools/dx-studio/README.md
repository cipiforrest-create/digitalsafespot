# 3D Studio

Source of the eight interactive product viewers under `/3d-proizvodi/<slug>/`. The gallery page `/3d-proizvodi/` is a normal
site page in `concierge/znanje/build.mjs`. `npm run build` calls `buildStudio('public')` after `publish.mjs`.

| Path | Purpose |
|---|---|
| `products.mjs` | Product names, slugs and gallery order |
| `build.mjs` | Hashed shared files, the eight pages, and the single-file copy behind "Preuzmi svoj 3D demo" |
| `src/shapes.js`, `src/collection.js` | Geometry |
| `src/inside.js` | Order and distance of the moving parts |
| `src/light.js`, `src/render.js` | Materials, light, shadows, WebGL and the fallback without WebGL |
| `src/app.js`, `src/tour.js`, `src/page.html`, `src/style.css` | Interface |
| `light/<id>.bin` | Baked ambient occlusion, one byte per vertex for four opening stages |
| `media/` | Backgrounds, material textures, gallery images and thumbnails |

## After changing geometry or part movement

The light files must match the mesh, otherwise the product loses its soft shadows (`tests/dx-studio.test.mjs` fails).

```sh
node tools/dx-studio/bake/meshes.cjs /tmp/dx-bake
for id in 0 1 2 3 4 5 6 7; do python3 tools/dx-studio/bake/occlusion.py /tmp/dx-bake $id; done   # pip install bpy numpy
node tools/dx-studio/bake/previews.mjs /tmp/dx-previews && python3 tools/dx-studio/bake/previews.py /tmp/dx-previews
```

`bake/detail.py` regenerates the leather, linen and boucle relief in `media/detail.webp`.

## Rules

- The sofa and the kitchen keep a fixed camera on every input. The other six turn, closed or open.
- Kitchen fronts pivot on hinges, drawers slide, the worktop stays in place.
- Copy is Bosnian. The products are concepts, so no dimensions or specifications are claimed.
