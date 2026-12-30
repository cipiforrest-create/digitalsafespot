"""Process Nano Banana backdrops + PBR texture photos and bake matching Cycles IBL domes.

Run:
  "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" --factory-startup --background --python tools/dx-studio/blender/build_envs_and_pbr.py
"""
import math
import os
import sys
from pathlib import Path

import bpy
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / 'raw'
MEDIA = ROOT / 'media'
PBR = MEDIA / 'pbr'
ENV = MEDIA / 'env'
PBR.mkdir(parents=True, exist_ok=True)
ENV.mkdir(parents=True, exist_ok=True)


def load_rgb(path, size=None):
    img = bpy.data.images.load(str(path), check_existing=False)
    if size is not None:
        img.scale(size[0], size[1])
    w, h = img.size[0], img.size[1]
    arr = np.array(img.pixels[:], dtype=np.float32).reshape((h, w, 4))[:, :, :3]
    bpy.data.images.remove(img)
    # Blender stores bottom-to-top; flip vertically for standard top-down processing
    return arr[::-1].copy()


def save_webp(arr_rgb, path, quality=86):
    """arr_rgb: H x W x 3 float32 in [0, 1] top-to-bottom."""
    h, w, _ = arr_rgb.shape
    flipped = np.clip(arr_rgb[::-1], 0.0, 1.0)
    rgba = np.ones((h, w, 4), dtype=np.float32)
    rgba[:, :, :3] = flipped
    img = bpy.data.images.new('tmp_save', width=w, height=h, alpha=False)
    img.pixels.foreach_set(rgba.ravel())
    img.filepath_raw = str(path)
    img.file_format = 'WEBP'
    s = bpy.context.scene
    s.render.image_settings.file_format = 'WEBP'
    s.render.image_settings.quality = quality
    s.render.image_settings.color_mode = 'RGB'
    s.view_settings.view_transform = 'Standard'
    s.view_settings.look = 'None'
    img.save_render(str(path), scene=s)
    bpy.data.images.remove(img)
    print(f"SAVED {path.relative_to(ROOT)}: {w}x{h} ({os.path.getsize(path):,} B)")


def make_seamless(arr):
    """Cosine-windowed offset cross-fade so edges wrap seamlessly with zero visible seams."""
    h, w, c = arr.shape
    shifted = np.roll(np.roll(arr, h // 2, axis=0), w // 2, axis=1)
    wy = 0.5 - 0.5 * np.cos(2.0 * math.pi * np.linspace(0, 1, h, endpoint=False, dtype=np.float32))
    wx = 0.5 - 0.5 * np.cos(2.0 * math.pi * np.linspace(0, 1, w, endpoint=False, dtype=np.float32))
    mask = (wy[:, None] * wx[None, :])[:, :, None]
    # Normalize blend slightly to keep contrast
    m = np.clip(mask * 1.15 - 0.075, 0.0, 1.0)
    return arr * m + shifted * (1.0 - m)


def sobel_normal(height, strength=2.5):
    """Periodic Sobel tangent-space normal map from [0,1] heightfield (top-to-bottom)."""
    tl = np.roll(np.roll(height, 1, axis=0), 1, axis=1)
    tc = np.roll(height, 1, axis=0)
    tr = np.roll(np.roll(height, 1, axis=0), -1, axis=1)
    ml = np.roll(height, 1, axis=1)
    mr = np.roll(height, -1, axis=1)
    bl = np.roll(np.roll(height, -1, axis=0), 1, axis=1)
    bc = np.roll(height, -1, axis=0)
    br = np.roll(np.roll(height, -1, axis=0), -1, axis=1)

    dx = (tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl)
    dy = (bl + 2.0 * bc + br) - (tl + 2.0 * tc + tr)
    nx = -dx * strength
    ny = dy * strength  # OpenGL +Y up
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    rgb = np.stack([nx * inv_len * 0.5 + 0.5, ny * inv_len * 0.5 + 0.5, nz * inv_len * 0.5 + 0.5], axis=-1)
    return np.clip(rgb, 0.0, 1.0)


def process_backdrops():
    for name in ('slate', 'studio', 'warm', 'interior', 'wall', 'airport'):
        src = RAW / f'bg-{name}.jpg'
        if not src.exists():
            print('MISSING:', src)
            continue
        arr = load_rgb(src, size=(1024, 1024))
        save_webp(arr, MEDIA / f'{name}.webp', quality=86)


def process_pbr_textures():
    specs = {
        # (normal_strength, rough_lo, rough_hi, invert_rough)
        'leather': (3.0, 0.38, 0.62, True),
        'linen':   (2.8, 0.84, 0.96, True),
        'boucle':  (3.6, 0.88, 0.99, True),
        'walnut':  (0.85, 0.34, 0.56, True),
        'marble':  (0.65, 0.16, 0.34, False),
        'knit':    (2.6, 0.80, 0.94, True),
    }
    for name, (n_str, r_lo, r_hi, inv_r) in specs.items():
        src = RAW / f'tex-{name}.jpg'
        if not src.exists():
            print('MISSING:', src)
            continue
        arr = load_rgb(src, size=(512, 512))
        if name == 'walnut':
            # Keep vertical wood planks seamless horizontally by simple edge blend in Y only
            h, w, _ = arr.shape
            shifted_y = np.roll(arr, h // 2, axis=0)
            wy = (0.5 - 0.5 * np.cos(2.0 * math.pi * np.linspace(0, 1, h, endpoint=False, dtype=np.float32)))[:, None, None]
            seam = arr * wy + shifted_y * (1.0 - wy)
        else:
            seam = make_seamless(arr)
        lum = seam[:, :, 0] * 0.2126 + seam[:, :, 1] * 0.7152 + seam[:, :, 2] * 0.0722
        lo, hi = np.percentile(lum, 1.0), np.percentile(lum, 99.0)
        h_norm = np.clip((lum - lo) / max(1e-4, hi - lo), 0.0, 1.0)
        nrm = sobel_normal(h_norm, strength=n_str)
        r_src = (1.0 - h_norm) if inv_r else h_norm
        rgh = np.clip(r_lo + (r_hi - r_lo) * r_src, 0.04, 1.0)
        rgh_rgb = np.stack([rgh, rgh, rgh], axis=-1)

        save_webp(seam, PBR / f'{name}_col.webp', quality=86)
        save_webp(nrm, PBR / f'{name}_nrm.webp', quality=88)
        save_webp(rgh_rgb, PBR / f'{name}_rgh.webp', quality=82)

    # Procedural anisotropic brushed metal (horizontal streaks, 512x512 seamless)
    rng = np.random.default_rng(42)
    N = 512
    row_noise = rng.normal(0.5, 0.16, (N, 1)).astype(np.float32)
    fine = rng.normal(0.0, 0.035, (N, N)).astype(np.float32)
    x = np.linspace(0, 2 * math.pi, N, endpoint=False, dtype=np.float32)[None, :]
    wave = 0.05 * np.sin(x * 3.0 + rng.uniform(0, 6.28, (N, 1)).astype(np.float32))
    # Smooth slightly along X via roll average
    brushed = row_noise + wave + fine
    for s in (1, 2, 4, 8):
        brushed = 0.5 * brushed + 0.25 * (np.roll(brushed, s, axis=1) + np.roll(brushed, -s, axis=1))
    b_lo, b_hi = np.percentile(brushed, 2), np.percentile(brushed, 98)
    b_h = np.clip((brushed - b_lo) / max(1e-4, b_hi - b_lo), 0.0, 1.0)
    save_webp(sobel_normal(b_h, strength=0.85), PBR / 'brushed_nrm.webp', quality=88)
    br = np.clip(0.18 + 0.20 * (1.0 - b_h), 0.04, 1.0)
    save_webp(np.stack([br, br, br], axis=-1), PBR / 'brushed_rgh.webp', quality=82)

    # Procedural radial spun aluminum / sunburst dial / rotor grooves (512x512)
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / (N - 1) - 0.5
    rr = np.hypot(xx, yy)
    aa = np.arctan2(yy, xx)
    radial = 0.5 + 0.28 * np.sin(rr * 2.0 * math.pi * 165.0) + 0.14 * np.sin(rr * 2.0 * math.pi * 310.0)
    sunburst = 0.5 + 0.35 * np.sin(aa * 280.0) * (0.4 + 0.6 * np.clip(rr * 2.0, 0.0, 1.0))
    rad_mix = np.clip(radial, 0.0, 1.0)
    sun_mix = np.clip(sunburst, 0.0, 1.0)
    save_webp(sobel_normal(rad_mix, strength=0.95), PBR / 'radial_nrm.webp', quality=88)
    rr_rgh = np.clip(0.18 + 0.16 * (1.0 - rad_mix), 0.05, 1.0)
    save_webp(np.stack([rr_rgh, rr_rgh, rr_rgh], axis=-1), PBR / 'radial_rgh.webp', quality=82)
    save_webp(sobel_normal(sun_mix, strength=0.8), PBR / 'sunburst_nrm.webp', quality=88)


def render_env_dome(name, bg_color, cards):
    """Bake a crisp equirectangular studio/natural lighting dome with Blender Cycles."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = 16
    s.cycles.use_denoising = False
    s.render.resolution_x = 512
    s.render.resolution_y = 256
    s.render.resolution_percentage = 100
    s.view_settings.view_transform = 'Standard'
    s.view_settings.look = 'None'

    w = bpy.data.worlds.new('World')
    s.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes.get('Background')
    bg.inputs[0].default_value = (*bg_color, 1.0)
    bg.inputs[1].default_value = 1.0

    bpy.ops.object.camera_add(location=(0, 0, 0), rotation=(math.pi / 2, 0, 0))
    cam = bpy.context.object
    cam.data.type = 'PANO'
    try:
        cam.data.panorama_type = 'EQUIRECTANGULAR'
    except AttributeError:
        cam.data.cycles.panorama_type = 'EQUIRECTANGULAR'
    s.camera = cam

    for i, (size, loc, rot_deg, col, strength) in enumerate(cards):
        bpy.ops.mesh.primitive_plane_add(
            size=1.0,
            location=loc,
            rotation=tuple(math.radians(a) for a in rot_deg),
        )
        pl = bpy.context.object
        pl.name = f'card_{i}'
        pl.scale = (size[0], size[1], 1.0)
        mat = bpy.data.materials.new(f'em_{i}')
        mat.use_nodes = True
        mnt = mat.node_tree
        mnt.nodes.clear()
        em = mnt.nodes.new('ShaderNodeEmission')
        em.inputs[0].default_value = (*col, 1.0)
        em.inputs[1].default_value = strength
        out = mnt.nodes.new('ShaderNodeOutputMaterial')
        mnt.links.new(em.outputs[0], out.inputs[0])
        pl.data.materials.append(mat)

    out_path = ENV / f'env-{name}.webp'
    s.render.image_settings.file_format = 'WEBP'
    s.render.image_settings.quality = 90
    s.render.image_settings.color_mode = 'RGB'
    s.render.filepath = str(out_path)
    bpy.ops.render.render(write_still=True)
    print(f"BAKED {out_path.relative_to(ROOT)}: {os.path.getsize(out_path):,} B")


def bake_all_envs():
    # card tuple: (size_xy, location_xyz, rot_deg_xyz, color_rgb, strength)
    domes = {
        'slate': ((0.24, 0.28, 0.34), [
            ((10.0, 6.5), (-6.0, -4.5, 5.5), (125, 0, -48), (1.0, 0.92, 0.80), 4.2),  # wide warm key upper-left
            ((6.5, 8.0), (7.5, -3.0, 3.2), (98, 0, 62), (0.76, 0.88, 1.0), 3.6),     # broad cool fill right
            ((12.0, 7.0), (0.0, -4.5, 8.0), (150, 0, 0), (0.94, 0.96, 1.0), 2.8),    # broad overhead softbox
            ((9.0, 5.0), (0.0, -8.0, 1.5), (90, 0, 0), (0.90, 0.93, 0.98), 2.0),     # subtle front beauty fill
            ((18.0, 18.0), (0.0, 0.0, -4.0), (0, 0, 0), (0.14, 0.14, 0.16), 1.0),    # dark stone floor bounce
            ((5.0, 7.0), (3.0, 7.0, 2.5), (-90, 0, 22), (0.82, 0.90, 1.0), 2.2),     # back rim
        ]),
        'studio': ((0.30, 0.32, 0.36), [
            ((12.0, 9.0), (0.0, -1.5, 7.5), (175, 0, 0), (0.98, 0.98, 1.0), 3.4),    # broad skylight
            ((6.0, 9.0), (-7.5, -3.0, 3.0), (105, 0, -60), (1.0, 0.99, 0.97), 4.0),  # broad left softbox
            ((6.0, 9.0), (7.8, -2.5, 2.8), (102, 0, 66), (0.82, 0.91, 1.0), 3.5),    # broad right cool softbox
            ((10.0, 5.5), (0.0, -8.5, 1.5), (90, 0, 0), (0.92, 0.94, 0.98), 2.2),    # front fill card (metals gleam!)
            ((6.0, 7.0), (4.5, 6.5, 3.5), (-115, 0, 35), (0.90, 0.94, 1.0), 2.4),    # back kicker
            ((20.0, 20.0), (0.0, 0.0, -4.0), (0, 0, 0), (0.18, 0.19, 0.21), 1.0),    # concrete floor bounce
        ]),
        'warm': ((0.34, 0.28, 0.22), [
            ((9.5, 7.5), (-7.0, -3.5, 4.5), (118, 0, -52), (1.0, 0.88, 0.70), 4.2),  # golden window left
            ((10.0, 8.0), (0.0, -2.0, 8.0), (168, 0, 0), (1.0, 0.95, 0.86), 2.6),    # soft ceiling
            ((6.5, 8.0), (7.5, -1.5, 2.5), (96, 0, 80), (1.0, 0.92, 0.80), 2.4),     # warm right bounce
            ((9.0, 5.0), (0.0, -8.2, 1.8), (90, 0, 0), (1.0, 0.94, 0.86), 1.9),      # front beauty card
            ((6.0, 6.0), (1.0, 7.0, 3.0), (-105, 0, 0), (0.95, 0.86, 0.74), 1.6),    # taupe back wall
            ((20.0, 20.0), (0.0, 0.0, -4.0), (0, 0, 0), (0.24, 0.16, 0.10), 1.0),    # walnut floor bounce
        ]),
        'interior': ((0.42, 0.37, 0.31), [
            ((11.0, 8.0), (-7.5, -2.5, 3.2), (104, 0, -68), (1.0, 0.95, 0.86), 4.2), # sunlit window left
            ((12.0, 10.0), (0.0, -1.0, 8.0), (175, 0, 0), (0.98, 0.94, 0.89), 2.2),  # plaster ceiling
            ((8.0, 6.5), (7.5, 0.5, 2.5), (95, 0, 88), (0.94, 0.88, 0.80), 1.8),     # warm wall right
            ((20.0, 20.0), (0.0, 0.0, -4.0), (0, 0, 0), (0.34, 0.27, 0.20), 1.0),    # oak/rug bounce
        ]),
        'wall': ((0.42, 0.38, 0.32), [
            ((11.0, 8.0), (7.5, -2.5, 3.0), (104, 0, 68), (1.0, 0.96, 0.88), 4.2),   # garden window right
            ((10.0, 8.0), (-6.5, -1.5, 3.0), (100, 0, -72), (0.94, 0.92, 0.88), 2.0),# soft room fill
            ((12.0, 10.0), (0.0, 0.0, 8.0), (178, 0, 0), (0.98, 0.96, 0.92), 2.2),   # ceiling bounce
            ((20.0, 20.0), (0.0, 0.0, -4.0), (0, 0, 0), (0.36, 0.32, 0.26), 1.0),    # limestone floor
        ]),
        'airport': ((0.24, 0.32, 0.44), [
            ((14.0, 7.0), (0.0, 7.0, 2.8), (-95, 0, 0), (0.68, 0.82, 1.0), 3.4),     # twilight glass wall
            ((8.0, 6.0), (-4.5, -5.5, 6.0), (135, 0, -35), (1.0, 0.94, 0.86), 3.0),  # lounge key light
            ((7.0, 6.0), (5.5, -4.5, 5.5), (135, 0, 48), (0.86, 0.93, 1.0), 2.6),    # cool sky fill
            ((9.0, 5.0), (0.0, -8.5, 1.8), (90, 0, 0), (0.90, 0.94, 1.0), 1.9),      # front beauty fill
            ((20.0, 20.0), (0.0, 0.0, -4.0), (0, 0, 0), (0.18, 0.21, 0.25), 1.0),    # terrazzo floor
        ]),
    }
    for name, (bg_col, cards) in domes.items():
        render_env_dome(name, bg_col, cards)


def main():
    process_backdrops()
    process_pbr_textures()
    bake_all_envs()
    print('ALL ENVS AND PBR MAPS READY.')


if __name__ == '__main__':
    main()
