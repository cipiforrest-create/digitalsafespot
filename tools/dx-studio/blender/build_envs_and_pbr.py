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


def blur_periodic(arr, passes=1):
    """Smooth periodic 3x3 Gaussian blur to remove pixel-static noise before Sobel normals."""
    out = arr
    for _ in range(passes):
        c = out
        n = np.roll(out, 1, axis=0)
        s = np.roll(out, -1, axis=0)
        e = np.roll(out, -1, axis=1)
        w = np.roll(out, 1, axis=1)
        ne = np.roll(n, -1, axis=1)
        nw = np.roll(n, 1, axis=1)
        se = np.roll(s, -1, axis=1)
        sw = np.roll(s, 1, axis=1)
        out = (4.0 * c + 2.0 * (n + s + e + w) + (ne + nw + se + sw)) / 16.0
    return out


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
        # (normal_strength, rough_lo, rough_hi, invert_rough, blur_passes)
        'leather': (1.5, 0.42, 0.66, True, 2),
        'linen':   (1.2, 0.86, 0.97, True, 2),
        'boucle':  (1.6, 0.88, 0.99, True, 2),
        'walnut':  (0.7, 0.36, 0.58, True, 1),
        'marble':  (0.5, 0.18, 0.36, False, 1),
        'knit':    (1.4, 0.82, 0.95, True, 2),
    }
    for name, (n_str, r_lo, r_hi, inv_r, blurs) in specs.items():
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
        h_smooth = blur_periodic(h_norm, passes=blurs)
        nrm = sobel_normal(h_smooth, strength=n_str)
        r_src = (1.0 - h_smooth) if inv_r else h_smooth
        rgh = np.clip(r_lo + (r_hi - r_lo) * r_src, 0.04, 1.0)
        rgh_rgb = np.stack([rgh, rgh, rgh], axis=-1)

        save_webp(seam, PBR / f'{name}_col.webp', quality=86)
        save_webp(nrm, PBR / f'{name}_nrm.webp', quality=88)
        save_webp(rgh_rgb, PBR / f'{name}_rgh.webp', quality=82)

    # Procedural anisotropic brushed metal (horizontal streaks, 512x512 seamless)
    rng = np.random.default_rng(42)
    N = 512
    row_noise = rng.normal(0.5, 0.16, (N, 1)).astype(np.float32)
    fine = rng.normal(0.0, 0.032, (N, N)).astype(np.float32)
    x = np.linspace(0, 2 * math.pi, N, endpoint=False, dtype=np.float32)[None, :]
    wave = 0.045 * np.sin(x * 3.0 + rng.uniform(0, 6.28, (N, 1)).astype(np.float32))
    brushed = row_noise + wave + fine
    for s in (1, 2, 4, 8):
        brushed = 0.5 * brushed + 0.25 * (np.roll(brushed, s, axis=1) + np.roll(brushed, -s, axis=1))
    b_lo, b_hi = np.percentile(brushed, 2), np.percentile(brushed, 98)
    b_h = np.clip((brushed - b_lo) / max(1e-4, b_hi - b_lo), 0.0, 1.0)
    save_webp(sobel_normal(b_h, strength=0.65), PBR / 'brushed_nrm.webp', quality=88)
    br = np.clip(0.20 + 0.18 * (1.0 - b_h), 0.06, 1.0)
    save_webp(np.stack([br, br, br], axis=-1), PBR / 'brushed_rgh.webp', quality=82)

    # Procedural radial spun aluminum & smooth Swiss sunburst watch dial (zero moire!)
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / (N - 1) - 0.5
    rr = np.hypot(xx, yy)
    aa = np.arctan2(yy, xx)
    radial = 0.5 + 0.24 * np.sin(rr * 2.0 * math.pi * 120.0) + 0.10 * np.sin(rr * 2.0 * math.pi * 220.0)
    rad_mix = blur_periodic(np.clip(radial, 0.0, 1.0), passes=1)
    save_webp(sobel_normal(rad_mix, strength=0.65), PBR / 'radial_nrm.webp', quality=88)
    rr_rgh = np.clip(0.19 + 0.15 * (1.0 - rad_mix), 0.06, 1.0)
    save_webp(np.stack([rr_rgh, rr_rgh, rr_rgh], axis=-1), PBR / 'radial_rgh.webp', quality=82)

    # Smooth Swiss sunburst dial: radially faded low-frequency angular brushing
    fade = np.clip((rr - 0.04) / 0.16, 0.0, 1.0)
    sun_raw = (
        0.5
        + 0.22 * np.sin(aa * 2.0 + 0.6)
        + 0.14 * np.sin(aa * 4.0 - 1.1)
        + 0.08 * np.sin(aa * 8.0 + 0.3)
        + 0.04 * np.sin(aa * 16.0 + 1.9)
    )
    sun_mix = 0.5 + (np.clip(sun_raw, 0.0, 1.0) - 0.5) * fade
    sun_mix = blur_periodic(sun_mix, passes=2)
    save_webp(sobel_normal(sun_mix, strength=0.35), PBR / 'sunburst_nrm.webp', quality=88)


def _make_feathered_card_mat(name, col, strength, feathered=True):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mnt = mat.node_tree
    mnt.nodes.clear()
    out = mnt.nodes.new('ShaderNodeOutputMaterial')
    em = mnt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = (*col, 1.0)
    mnt.links.new(em.outputs['Emission'], out.inputs['Surface'])

    if feathered and strength > 0.1:
        # Soft-edge silk scrim falloff from card center (0.5, 0.5) -> edges 0.0
        tc = mnt.nodes.new('ShaderNodeTexCoord')
        sep = mnt.nodes.new('ShaderNodeSeparateXYZ')
        mnt.links.new(tc.outputs['UV'], sep.inputs['Vector'])

        sub_x = mnt.nodes.new('ShaderNodeMath')
        sub_x.operation = 'SUBTRACT'
        sub_x.inputs[1].default_value = 0.5
        mnt.links.new(sep.outputs['X'], sub_x.inputs[0])

        abs_x = mnt.nodes.new('ShaderNodeMath')
        abs_x.operation = 'ABSOLUTE'
        mnt.links.new(sub_x.outputs['Value'], abs_x.inputs[0])

        sub_y = mnt.nodes.new('ShaderNodeMath')
        sub_y.operation = 'SUBTRACT'
        sub_y.inputs[1].default_value = 0.5
        mnt.links.new(sep.outputs['Y'], sub_y.inputs[0])

        abs_y = mnt.nodes.new('ShaderNodeMath')
        abs_y.operation = 'ABSOLUTE'
        mnt.links.new(sub_y.outputs['Value'], abs_y.inputs[0])

        # Soft rectangular softbox falloff: smoothstep on X and Y independently
        rx = mnt.nodes.new('ShaderNodeMapRange')
        rx.interpolation_type = 'SMOOTHERSTEP'
        rx.inputs['From Min'].default_value = 0.24
        rx.inputs['From Max'].default_value = 0.50
        rx.inputs['To Min'].default_value = 1.0
        rx.inputs['To Max'].default_value = 0.0
        mnt.links.new(abs_x.outputs['Value'], rx.inputs['Value'])

        ry = mnt.nodes.new('ShaderNodeMapRange')
        ry.interpolation_type = 'SMOOTHERSTEP'
        ry.inputs['From Min'].default_value = 0.24
        ry.inputs['From Max'].default_value = 0.50
        ry.inputs['To Min'].default_value = 1.0
        ry.inputs['To Max'].default_value = 0.0
        mnt.links.new(abs_y.outputs['Value'], ry.inputs['Value'])

        mul = mnt.nodes.new('ShaderNodeMath')
        mul.operation = 'MULTIPLY'
        mnt.links.new(rx.outputs['Result'], mul.inputs[0])
        mnt.links.new(ry.outputs['Result'], mul.inputs[1])

        scale = mnt.nodes.new('ShaderNodeMath')
        scale.operation = 'MULTIPLY'
        scale.inputs[1].default_value = strength
        mnt.links.new(mul.outputs['Value'], scale.inputs[0])
        mnt.links.new(scale.outputs['Value'], em.inputs['Strength'])
    else:
        em.inputs['Strength'].default_value = strength
    return mat


def render_env_dome(name, bg_color, cards, res_x=512, res_y=256):
    """Bake a real 32-bit Radiance .hdr high-contrast studio lighting dome with Blender Cycles."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = 16
    s.cycles.use_denoising = False
    s.render.resolution_x = res_x
    s.render.resolution_y = res_y
    s.render.resolution_percentage = 100
    s.view_settings.view_transform = 'Raw'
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

    for i, item in enumerate(cards):
        size, loc, rot_deg, col, strength = item[:5]
        feathered = item[5] if len(item) > 5 else (strength > 0.5)
        bpy.ops.mesh.primitive_plane_add(
            size=1.0,
            location=loc,
            rotation=tuple(math.radians(a) for a in rot_deg),
        )
        pl = bpy.context.object
        pl.name = f'card_{i}'
        pl.scale = (size[0], size[1], 1.0)
        pl.data.materials.append(_make_feathered_card_mat(f'em_{i}', col, strength, feathered=feathered))

    out_path = ENV / f'env-{name}.hdr'
    s.render.image_settings.file_format = 'HDR'
    s.render.image_settings.color_mode = 'RGB'
    s.render.image_settings.color_depth = '32'
    s.render.filepath = str(out_path)
    bpy.ops.render.render(write_still=True)
    fsize = os.path.getsize(out_path)
    print(f"BAKED {out_path.relative_to(ROOT)}: {res_x}x{res_y} ({fsize:,} B)")
    # Auto-downscale to 256x128 if Radiance HDR exceeds 180 KB
    if fsize > 180_000 and res_x > 256:
        render_env_dome(name, bg_color, cards, res_x=256, res_y=128)


def bake_all_envs():
    # card tuple: (size_xy, location_xyz, rot_deg_xyz, color_rgb, strength[, feathered])
    # Calibrated for AgX + PMREMGenerator: dark ambient negative space (~0.06-0.12)
    # with wide, bright studio softbox banks (14-28 HDR) + black negative-fill flags (0.015).
    # NO flat front beauty fill card -> rich 12:1 photographic contrast with luminous metals!
    domes = {
        'studio': ((0.065, 0.072, 0.085), [
            ((5.5, 10.5), (-6.4, -2.8, 4.2), (108, 0, -58), (1.0, 0.99, 0.97), 24.0, True),     # broad left key bank
            ((3.6, 9.5), (7.2, -1.8, 3.0), (100, 0, 72), (0.82, 0.91, 1.0), 15.0, True),        # cool right edge bank
            ((12.0, 4.2), (0.0, -1.2, 7.2), (174, 0, 0), (0.98, 0.99, 1.0), 18.0, True),        # sleek overhead softbox
            ((9.0, 3.4), (2.2, 6.4, 3.8), (-116, 0, 20), (0.88, 0.93, 1.0), 16.0, True),        # back-top rim strip
            ((6.0, 8.5), (-7.0, 3.4, 1.8), (94, 0, -118), (0.015, 0.015, 0.018), 0.015, False), # negative-fill gobo left-back
            ((5.0, 7.5), (6.5, -5.8, 1.6), (92, 0, 38), (0.015, 0.015, 0.018), 0.015, False),   # negative-fill gobo right-front
            ((22.0, 22.0), (0.0, 0.0, -4.0), (0, 0, 0), (0.11, 0.12, 0.14), 1.0, False),        # subtle concrete floor bounce
        ]),
        'slate': ((0.055, 0.062, 0.075), [
            ((5.2, 9.5), (-6.2, -3.4, 4.5), (114, 0, -52), (1.0, 0.92, 0.80), 26.0, True),      # warm key bank upper-left
            ((3.2, 9.2), (7.0, -2.0, 2.8), (98, 0, 72), (0.76, 0.88, 1.0), 15.0, True),         # cool right kicker
            ((11.5, 3.8), (0.0, -2.4, 7.5), (164, 0, 0), (0.94, 0.96, 1.0), 16.0, True),        # overhead highlight ribbon
            ((7.5, 3.0), (2.4, 6.6, 3.2), (-108, 0, 20), (0.82, 0.90, 1.0), 18.0, True),        # back rim strip
            ((5.5, 8.0), (6.8, -5.2, 1.5), (90, 0, 46), (0.015, 0.015, 0.018), 0.015, False),   # negative-fill right-front
            ((22.0, 22.0), (0.0, 0.0, -4.0), (0, 0, 0), (0.08, 0.085, 0.10), 1.0, False),       # dark slate bounce
        ]),
        'warm': ((0.095, 0.078, 0.064), [
            ((6.0, 10.5), (-6.4, -2.4, 3.8), (108, 0, -60), (1.0, 0.88, 0.70), 26.0, True),     # golden gallery window left
            ((3.4, 9.2), (7.2, -1.5, 2.6), (96, 0, 76), (1.0, 0.92, 0.78), 14.0, True),         # warm right bounce bank
            ((11.0, 4.2), (-0.4, -1.4, 7.4), (170, 0, 0), (1.0, 0.95, 0.86), 17.0, True),       # ceiling silk box
            ((9.5, 3.6), (1.4, 6.6, 3.4), (-110, 0, 12), (1.0, 0.92, 0.78), 18.0, True),        # warm back rim (lights crystal!)
            ((5.5, 8.0), (6.0, -6.2, 1.6), (92, 0, 36), (0.02, 0.016, 0.014), 0.015, False),    # negative-fill right-front
            ((22.0, 22.0), (0.0, 0.0, -4.0), (0, 0, 0), (0.14, 0.10, 0.07), 1.0, False),        # warm walnut bounce
        ]),
        'airport': ((0.065, 0.080, 0.105), [
            ((14.0, 4.4), (0.0, 6.8, 3.2), (-98, 0, 0), (0.72, 0.85, 1.0), 18.0, True),         # twilight glass ribbon
            ((5.0, 9.5), (-5.8, -3.4, 4.8), (120, 0, -46), (1.0, 0.94, 0.86), 22.0, True),      # crisp lounge key bank
            ((3.4, 8.8), (6.6, -2.6, 3.8), (110, 0, 60), (0.82, 0.91, 1.0), 14.0, True),        # cool skylight kicker
            ((11.0, 3.6), (0.0, -1.8, 7.4), (172, 0, 0), (0.95, 0.97, 1.0), 15.0, True),        # architectural soffit strip
            ((5.5, 7.8), (6.2, -5.8, 1.6), (92, 0, 40), (0.015, 0.018, 0.022), 0.015, False),   # negative-fill right
            ((22.0, 22.0), (0.0, 0.0, -4.0), (0, 0, 0), (0.10, 0.115, 0.14), 1.0, False),       # terrazzo bounce
        ]),
        'interior': ((0.14, 0.125, 0.105), [
            ((6.5, 9.0), (-6.8, -2.0, 3.4), (104, 0, -68), (1.0, 0.95, 0.86), 22.0, True),      # sunlit tall window left
            ((12.0, 4.8), (0.0, -1.0, 7.6), (176, 0, 0), (0.98, 0.96, 0.92), 14.0, True),       # daylight ceiling slot
            ((4.5, 7.8), (7.2, 0.4, 2.6), (96, 0, 86), (0.95, 0.90, 0.82), 11.0, True),         # warm wall bounce right
            ((22.0, 22.0), (0.0, 0.0, -4.0), (0, 0, 0), (0.16, 0.13, 0.10), 1.0, False),        # oak floor bounce
        ]),
        'wall': ((0.15, 0.14, 0.12), [
            ((6.5, 9.0), (7.0, -2.2, 3.2), (104, 0, 68), (1.0, 0.96, 0.88), 22.0, True),        # garden window right
            ((12.0, 4.8), (0.0, -0.5, 7.6), (176, 0, 0), (0.98, 0.96, 0.92), 14.0, True),       # ceiling skylight slot
            ((4.2, 7.6), (-6.8, -1.2, 2.8), (100, 0, -78), (0.94, 0.92, 0.88), 11.0, True),     # soft side fill left
            ((22.0, 22.0), (0.0, 0.0, -4.0), (0, 0, 0), (0.16, 0.14, 0.12), 1.0, False),        # limestone floor bounce
        ]),
    }
    for name, (bg_col, cards) in domes.items():
        render_env_dome(name, bg_col, cards)


def main():
    process_pbr_textures()
    bake_all_envs()
    # Remove stale 8-bit LDR WebP env domes
    for old_webp in ENV.glob('env-*.webp'):
        old_webp.unlink()
        print(f"REMOVED stale {old_webp.relative_to(ROOT)}")
    print('ALL HDR ENVS AND CALMED PBR MAPS READY.')


if __name__ == '__main__':
    main()
