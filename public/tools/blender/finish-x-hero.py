"""Measure the X's crossing from the render's alpha and write web sizes.

Run:  blender -b --python tools/blender/finish-x-hero.py -- <render dir> <output dir>
The crossing is where each row of the X is one solid run of pixels; its centre is the hairline's start.
"""
import bpy, sys, json, os
src, out = sys.argv[sys.argv.index('--') + 1:][:2]
img = bpy.data.images.load(os.path.join(src, 'x-hero.png'))
w, h = img.size; px = list(img.pixels)  # RGBA floats, bottom row first
mids = []
for y in range(h):
    row = px[y * w * 4:(y + 1) * w * 4]; runs = []; inside = False
    for x in range(w):
        a = row[x * 4 + 3] > .5
        if a and not inside: start = x; inside = True
        if not a and inside: runs.append((start, x)); inside = False
    if inside: runs.append((start, w))
    runs = [r for r in runs if r[1] - r[0] > 8]
    if len(runs) == 1: mids.append((y, (runs[0][0] + runs[0][1]) / 2))
# The longest stretch of single-run rows in the middle third is the crossing (ignores the arm tips).
mid = [m for m in mids if h * .3 < m[0] < h * .7]
cy = sum(m[0] for m in mid) / len(mid); cx = sum(m[1] for m in mid) / len(mid)
crossing = [round(cx / w, 4), round(1 - cy / h, 4)]
os.makedirs(out, exist_ok=True)
for width in (1400, 760):
    im = img.copy(); im.scale(width, round(h * width / w))
    im.file_format = 'WEBP'; im.filepath_raw = os.path.join(out, f'x-hero-{width}.webp')
    bpy.context.scene.render.image_settings.quality = 82
    im.save(filepath=im.filepath_raw, quality=82)
json.dump({'crossing': crossing, 'size': [w, h], 'rows': len(mid)}, open(os.path.join(out, 'x-hero.json'), 'w'))
print('CROSSING', crossing, len(mid))
