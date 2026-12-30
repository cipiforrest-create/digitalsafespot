"""Build Olea 05 (luxury fluted crystal perfume flacon with liquid, dip tube & magnetic cap) in Blender 5.3 -> parfem.glb."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
from mathutils import Vector
from common import (
    reset_scene, make_mat, lathe, rounded_box, cylinder, torus,
    make_group, empty, set_parent_keep, export_glb
)

OUT = Path(__file__).resolve().parent.parent / 'models' / 'parfem.glb'


def superellipse_fn(flute=0.0, y_scale=0.64):
    def fn(a, r, z):
        ca, sa = math.cos(a), math.sin(a)
        shape = 1.0
        if flute > 0 and 0.19 < z < 2.02:
            fade = min(1.0, (z - 0.19) / 0.12, (2.02 - z) / 0.12)
            shape = 1.0 + flute * (0.45 + 0.55 * math.cos(40.0 * a)) * fade
        # Return radius scaled for superellipse corners
        sx = math.copysign(abs(ca) ** 0.58, ca) * r * shape
        sy = math.copysign(abs(sa) ** 0.58, sa) * r * shape * y_scale
        return math.hypot(sx, sy)
    return fn


def super_lathe(name, profile, material, segs=180, flute=0.0, y_scale=0.64, uv_scale=1.0):
    import bmesh
    from common import from_bmesh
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
            if flute > 0 and 0.19 < z < 2.02:
                fade = min(1.0, (z - 0.19) / 0.12, (2.02 - z) / 0.12)
                shape = 1.0 + flute * (0.45 + 0.55 * math.cos(40.0 * a)) * fade
            x = math.copysign(abs(ca) ** 0.58, ca) * r * shape
            y = math.copysign(abs(sa) ** 0.58, sa) * r * shape * y_scale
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


def main():
    reset_scene()
    m_crystal = make_mat('mat_crystal', color=(0.98, 0.99, 1.0), metal=0.0, rough=0.03, ior=1.54, transmission=0.98, alpha=0.35)
    m_elixir = make_mat('mat_elixir', color=(0.86, 0.44, 0.10), metal=0.0, rough=0.04, ior=1.36, transmission=0.88, alpha=0.82)
    m_brass = make_mat('mat_brass', color=(0.95, 0.73, 0.36), metal=1.0, rough=0.12)
    m_chrome = make_mat('mat_chrome', color=(0.92, 0.93, 0.95), metal=1.0, rough=0.07)
    m_cap = make_mat('mat_cap_lacquer', color=(0.04, 0.036, 0.034), metal=0.18, rough=0.22, coat=0.9, coat_rough=0.05)
    m_ivory = make_mat('mat_ivory', color=(0.92, 0.87, 0.78), metal=0.0, rough=0.68)
    m_seam = make_mat('mat_seam', color=(0.05, 0.048, 0.05), metal=0.2, rough=0.52)
    m_tube = make_mat('mat_dip_tube', color=(0.96, 0.95, 0.92), metal=0.0, rough=0.28, transmission=0.55, alpha=0.55)

    # ---- Outer heavy fluted crystal flacon (resting at Z = 0) ----
    glass_prof = [
        (0.001, 0.0), (0.82, 0.0), (0.93, 0.018), (0.995, 0.075),
        (1.022, 0.16), (1.025, 0.25), (1.025, 1.94), (1.018, 2.02),
        (0.995, 2.09), (0.945, 2.15), (0.84, 2.21), (0.58, 2.26),
        (0.32, 2.29), (0.26, 2.34), (0.245, 2.42), (0.001, 2.42),
    ]
    super_lathe('flacon_glass', glass_prof, m_crystal, segs=180, flute=0.016, y_scale=0.64)

    # ---- Inner shaped liquid body with thick glass foot clearance ----
    liquid_prof = [
        (0.001, 0.22), (0.84, 0.22), (0.91, 0.26), (0.925, 0.34),
        (0.925, 1.91), (0.91, 1.94), (0.001, 1.942),
    ]
    super_lathe('flacon_liquid', liquid_prof, m_elixir, segs=120, flute=0.0, y_scale=0.62)

    # ---- Capillary dip tube curving slightly inside liquid ----
    cylinder('dip_tube', (0.0, 0.0, 1.32), 0.026, 2.16, m_tube, segs=16)

    # ---- part_collar ----
    c1 = cylinder('collar_base', (0, 0, 2.44), 0.262, 0.16, m_brass, segs=60, bevel_w=0.022)
    c2 = cylinder('collar_neck', (0, 0, 2.56), 0.198, 0.11, m_seam, segs=48, bevel_w=0.010)
    make_group('part_collar', [c1, c2], loc=(0, 0, 2.48))

    # ---- part_pump (machined brass atomizer head + dark nozzle) ----
    p1 = cylinder('pump_head', (0, 0, 2.71), 0.172, 0.23, m_brass, segs=56, bevel_w=0.020)
    p2 = cylinder('pump_nozzle_ring', (0, -0.172, 2.72), 0.042, 0.032, m_seam, segs=24, rot=(math.pi / 2, 0, 0))
    p3 = cylinder('pump_nozzle_core', (0, -0.184, 2.72), 0.018, 0.020, m_chrome, segs=16, rot=(math.pi / 2, 0, 0))
    make_group('part_pump', [p1, p2, p3], loc=(0, 0, 2.70))

    # ---- part_label (beveled brass frame + cotton paper cartouche + brand badge) ----
    lbl_frame = rounded_box('label_frame', (0, -0.662, 1.18), (1.18, 0.056, 1.00), 0.028, m_brass, segs=3)
    lbl_paper = rounded_box('label_paper', (0, -0.692, 1.18), (1.13, 0.030, 0.95), 0.014, m_ivory, segs=2)
    lbl_in1 = rounded_box('label_trim_1', (0, -0.708, 1.18), (1.03, 0.010, 0.86), 0.004, m_brass, segs=1)
    lbl_in2 = rounded_box('label_trim_2', (0, -0.712, 1.18), (1.00, 0.010, 0.83), 0.004, m_ivory, segs=1)
    lbl_bar_l = rounded_box('label_bar_l', (-0.14, -0.718, 0.96), (0.18, 0.010, 0.014), 0.004, m_brass, segs=1)
    lbl_bar_r = rounded_box('label_bar_r', (0.14, -0.718, 0.96), (0.18, 0.010, 0.014), 0.004, m_brass, segs=1)
    lbl_dia = rounded_box('label_diamond', (0.0, -0.718, 0.96), (0.036, 0.010, 0.036), 0.004, m_brass, segs=1, rot=(0, math.pi / 4, 0))
    g_label = make_group('part_label', [lbl_frame, lbl_paper, lbl_in1, lbl_in2, lbl_bar_l, lbl_bar_r, lbl_dia], loc=(0, -0.69, 1.18))

    bm = empty('badge_mount', loc=(0.0, -0.722, 1.24), rot=(math.pi / 2, 0.0, 0.0), scale=(0.16, 0.16, 0.16))
    set_parent_keep(bm, g_label)

    # ---- part_cap (weighted fluted magnetic cap) ----
    cap_prof = [
        (0.21, 2.49), (0.22, 2.86), (0.31, 2.89), (0.33, 2.51),
        (0.36, 2.47), (0.42, 2.47), (0.448, 2.50), (0.456, 2.55),
        (0.445, 3.08), (0.436, 3.15), (0.415, 3.19), (0.375, 3.21), (0.001, 3.215)
    ]
    def cap_flute(a, r, z):
        if r > 0.42 and 2.56 < z < 3.14:
            return r + 0.011 * math.cos(48.0 * a)
        return r
    cap_body = lathe('cap_body', cap_prof, m_cap, segs=192, radius_fn=cap_flute)
    cap_bot = cylinder('cap_brass_bot', (0, 0, 2.49), 0.452, 0.072, m_brass, segs=80, bevel_w=0.010)
    cap_ring = torus('cap_brass_ring', (0, 0, 2.56), 0.456, 0.010, m_brass, major_segs=80, minor_segs=10)
    cap_top = torus('cap_brass_top', (0, 0, 3.195), 0.408, 0.012, m_brass, major_segs=80, minor_segs=10)
    cap_med = cylinder('cap_medallion', (0, 0, 3.215), 0.28, 0.014, m_brass, segs=64, bevel_w=0.005)
    make_group('part_cap', [cap_body, cap_bot, cap_ring, cap_top, cap_med], loc=(0, 0, 2.47))

    export_glb(str(OUT))


if __name__ == '__main__':
    main()
