"""Blender 5.3 compatible converter for gallery (760x760) & thumb (320x320) WebPs.

Run:
  "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" --factory-startup --background --python tools/dx-studio/bake/previews.py -- <work dir>
"""
import os
import sys
from pathlib import Path
import bpy

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
src_dir = Path(argv[0])
media = Path(__file__).resolve().parent.parent / 'media'

scene = bpy.context.scene
scene.view_settings.view_transform = 'Standard'
scene.view_settings.look = 'None'
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.color_mode = 'RGB'

for f in sorted(src_dir.glob('*.png')):
    for folder, size, quality in (('gallery', 760, 86), ('thumb', 320, 82)):
        out_dir = media / folder
        out_dir.mkdir(parents=True, exist_ok=True)
        out_path = out_dir / (f.stem + '.webp')
        img = bpy.data.images.load(str(f), check_existing=False)
        img.scale(size, size)
        scene.render.image_settings.quality = quality
        img.save_render(str(out_path), scene=scene)
        bpy.data.images.remove(img)
        print(f"WROTE {folder}/{out_path.name}: {size}x{size} ({os.path.getsize(out_path):,} B)")
