"""Build Olea 05 (haute-parfumerie fluted crystal flacon, heavy glass base, curved dip tube & cotton-paper label) -> parfem.glb."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
import bmesh
from mathutils import Vector
from common import (
    reset_scene, make_mat, lathe, rounded_box, cylinder, torus, swept_tube,
    make_group, empty, set_parent_keep, bake_product_ao, export_glb, from_bmesh
)

OUT = Path(__file__).resolve().parent.parent / 'models' / 'parfem.glb'


def super_lathe(name, profile, material, segs=192, flute=0.0, y_scale=0.60, flatten_front_label=False, uv_scale=1.0):
    bm = bmesh.new()
    rings = []
    arc = [0.0]
    for i in range(1, len(profile)):
        arc.append(arc[-1] + math.hypot(profile[i][0] - profile[i - 1][0], profile[i][1] - profile[i - 1][1]))
    for r, z in profile:
        ring = []
        for i in range(segs):
            a = 2.0 * math.pi * i / segs
            ca, sa = math.cos(a), math.sin(a)
            shape = 1.0
            if flute > 0 and 0.30 < z < 1.88:
                fz = min(1.0, (z - 0.30) / 0.14, (1.88 - z) / 0.14)
                fz = fz * fz * (3.0 - 2.0 * fz)
                fl_amt = flute * (0.45 + 0.55 * math.cos(36.0 * a)) * fz
                if flatten_front_label and sa < -0.15 and 0.54 < z < 1.66:
                    # Smoothly flatten flutes behind the front cotton-paper label panel
                    fx = max(0.0, min(1.0, (abs(ca) - 0.56) / 0.18))
                    fzz = max(0.0, min(1.0, min(z - 0.54, 1.66 - z) / 0.12))
                    # fz_out = 1 outside label vertical band, 0 inside label band
                    keep = max(fx, 1.0 - fzz)
                    fl_amt *= keep * keep * (3.0 - 2.0 * keep)
                shape = 1.0 + fl_amt
            x = math.copysign(abs(ca) ** 0.56, ca) * r * shape
            y = math.copysign(abs(sa) ** 0.56, sa) * r * shape * y_scale
            ring.append(bm.verts.new((x, y, z)))
        rings.append(ring)
    uv = bm.loops.layers.uv.verify()
    for j in range(len(profile) - 1):
        for i in range(segs):
            i2 = (i + 1) % segs
            try:
                f = bm.faces.new([rings[j][i], rings[j][i2], rings[j + 1][i2], rings[j + 1][i]])
                for lp, coord in zip(f.loops, [
                    (i / segs * 4.0, arc[j] * uv_scale),
                    ((i + 1) / segs * 4.0, arc[j] * uv_scale),
                    ((i + 1) / segs * 4.0, arc[j + 1] * uv_scale),
                    (i / segs * 4.0, arc[j + 1] * uv_scale),
                ]):
                    lp[uv].uv = coord
            except ValueError:
                pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    return from_bmesh(name, bm, material=material, smooth=True, uv_scale=None)


def make_label_card(name, loc, width, height, depth, material):
    """Flat cotton-paper label card with exact [0, 1] x [0, 1] planar UVs on its front (-Y) face."""
    hw, hd, hh = width * 0.5, depth * 0.5, height * 0.5
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(width, depth, height), verts=bm.verts)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        for lp in f.loops:
            u = (lp.vert.co.x + hw) / width
            v = (lp.vert.co.z + hh) / height
            lp[uv].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, v)))
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    bpy.context.scene.collection.objects.link(obj)
    obj.data.materials.append(material)
    return obj


def main():
    reset_scene()
    m_crystal = make_mat('mat_crystal', color=(0.98, 0.99, 1.0), metal=0.0, rough=0.02, ior=1.52, transmission=0.98, alpha=1.0)
    m_elixir = make_mat('mat_elixir', color=(0.76, 0.36, 0.06), metal=0.0, rough=0.05, ior=1.36, transmission=0.0, alpha=1.0)
    m_brass = make_mat('mat_brass', color=(0.94, 0.74, 0.38), metal=1.0, rough=0.14)
    m_chrome = make_mat('mat_chrome', color=(0.92, 0.93, 0.95), metal=1.0, rough=0.07)
    m_cap = make_mat('mat_cap_lacquer', color=(0.05, 0.045, 0.042), metal=0.18, rough=0.22, coat=0.9, coat_rough=0.05)
    m_label_paper = make_mat('mat_label_paper', color=(0.94, 0.91, 0.85), metal=0.0, rough=0.90)
    m_seam = make_mat('mat_seam', color=(0.05, 0.048, 0.05), metal=0.2, rough=0.52)
    m_tube = make_mat('mat_dip_tube', color=(0.96, 0.95, 0.92), metal=0.0, rough=0.25, transmission=0.55, alpha=0.55)

    # ---- Outer sculpted architectural fluted crystal flacon (sloped shoulders, resting at Z = 0) ----
    glass_prof = [
        (0.001, 0.0), (0.76, 0.0), (0.855, 0.015), (0.910, 0.065),
        (0.935, 0.14), (0.940, 0.28), (0.940, 1.82), (0.930, 1.91),
        (0.895, 2.00), (0.815, 2.08), (0.680, 2.145), (0.515, 2.185),
        (0.355, 2.210), (0.265, 2.235), (0.238, 2.275), (0.232, 2.34), (0.001, 2.34),
    ]
    super_lathe('flacon_glass', glass_prof, m_crystal, segs=192, flute=0.022, y_scale=0.60, flatten_front_label=True)

    # ---- Subtle concave crystal punt dome inside heavy solid clear glass base ----
    punt_prof = [
        (0.001, 0.34), (0.28, 0.335), (0.56, 0.315), (0.75, 0.280),
        (0.83, 0.255), (0.83, 0.365), (0.001, 0.365),
    ]
    # Note: keep base clarity via liquid starting cleanly at z = 0.38 above the heavy glass slab!

    # ---- Inner shaped Beer-Lambert amber liquid body with curved top meniscus ----
    liquid_prof = [
        (0.001, 0.38), (0.68, 0.385), (0.79, 0.415), (0.828, 0.475),
        (0.836, 0.56), (0.836, 1.80), (0.824, 1.845), (0.78, 1.856),
        (0.54, 1.836), (0.001, 1.830),
    ]
    super_lathe('flacon_liquid', liquid_prof, m_elixir, segs=128, flute=0.0, y_scale=0.57)

    # ---- Gracefully curved capillary dip tube reaching toward bottom-right corner ----
    tube_pts = [
        (0.0, 0.0, 2.30),
        (0.0, 0.0, 1.85),
        (0.04, 0.0, 1.25),
        (0.16, 0.0, 0.72),
        (0.32, 0.0, 0.43),
    ]
    swept_tube('dip_tube', tube_pts, 0.020, m_tube, closed=False, res_u=16, bevel_res=8)

    # ---- part_collar ----
    c1 = cylinder('collar_base', (0, 0, 2.35), 0.250, 0.145, m_brass, segs=64, bevel_w=0.020)
    c2 = cylinder('collar_neck', (0, 0, 2.46), 0.188, 0.10, m_seam, segs=48, bevel_w=0.010)
    make_group('part_collar', [c1, c2], loc=(0, 0, 2.39))

    # ---- part_pump (machined brass atomizer head + dark nozzle) ----
    p1 = cylinder('pump_head', (0, 0, 2.60), 0.162, 0.21, m_brass, segs=56, bevel_w=0.020)
    p2 = cylinder('pump_nozzle_ring', (0, -0.162, 2.61), 0.040, 0.030, m_seam, segs=24, rot=(math.pi / 2, 0, 0))
    p3 = cylinder('pump_nozzle_core', (0, -0.174, 2.61), 0.017, 0.018, m_chrome, segs=16, rot=(math.pi / 2, 0, 0))
    make_group('part_pump', [p1, p2, p3], loc=(0, 0, 2.59))

    # ---- part_label (champagne-brass bezel frame + flat matte cotton-paper card cleanly outside front glass) ----
    lbl_frame = rounded_box('label_frame', (0, -0.588, 1.12), (0.98, 0.038, 0.82), 0.020, m_brass, segs=3)
    lbl_paper = make_label_card('label_paper', (0, -0.606, 1.12), 0.92, 0.76, 0.016, m_label_paper)
    g_label = make_group('part_label', [lbl_frame, lbl_paper], loc=(0, -0.59, 1.12))

    # Keep badge_mount node for contract compliance (viewer prints brand onto cotton-paper CanvasTexture)
    bm = empty('badge_mount', loc=(0.0, -0.596, 1.12), rot=(math.pi / 2, 0.0, 0.0), scale=(0.14, 0.14, 0.14))
    set_parent_keep(bm, g_label)

    # ---- part_cap (sleeker weighted fluted magnetic cap, total height ~2.98) ----
    cap_prof = [
        (0.20, 2.38), (0.21, 2.69), (0.295, 2.715), (0.315, 2.40),
        (0.34, 2.36), (0.39, 2.36), (0.415, 2.39), (0.422, 2.435),
        (0.412, 2.86), (0.402, 2.92), (0.382, 2.955), (0.345, 2.975), (0.001, 2.980)
    ]
    def cap_flute(a, r, z):
        if r > 0.39 and 2.44 < z < 2.90:
            return r + 0.010 * math.cos(44.0 * a)
        return r
    cap_body = lathe('cap_body', cap_prof, m_cap, segs=192, radius_fn=cap_flute)
    cap_bot = cylinder('cap_brass_bot', (0, 0, 2.385), 0.418, 0.064, m_brass, segs=80, bevel_w=0.010)
    cap_ring = torus('cap_brass_ring', (0, 0, 2.445), 0.421, 0.009, m_brass, major_segs=80, minor_segs=10)
    cap_top = torus('cap_brass_top', (0, 0, 2.960), 0.376, 0.010, m_brass, major_segs=80, minor_segs=10)
    cap_med = cylinder('cap_medallion', (0, 0, 2.976), 0.25, 0.012, m_brass, segs=64, bevel_w=0.005)
    make_group('part_cap', [cap_body, cap_bot, cap_ring, cap_top, cap_med], loc=(0, 0, 2.36))

    bake_product_ao('parfem', ao_distance=0.35, ao_min=0.30, floor_plane=True, temp_offsets={'part_cap': (0, 0, 1.5)})
    export_glb(str(OUT))


if __name__ == '__main__':
    main()
