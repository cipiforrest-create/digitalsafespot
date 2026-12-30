"""Build Luma 02 (mid-century fluted ceramic & brass mushroom table lamp) in Blender 5.3 -> lampa.glb."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
from mathutils import Vector, Matrix, Euler
from common import (
    reset_scene, make_mat, lathe, cylinder, torus, swept_tube, make_group, empty,
    bake_product_ao, export_glb
)

OUT = Path(__file__).resolve().parent.parent / 'models' / 'lampa.glb'


def main():
    reset_scene()
    m_enamel = make_mat('mat_enamel', color=(0.76, 0.16, 0.08), metal=0.0, rough=0.14, coat=1.0, coat_rough=0.04)
    m_brass = make_mat('mat_brass', color=(0.94, 0.72, 0.36), metal=1.0, rough=0.14)
    m_opal = make_mat('mat_opal', color=(0.96, 0.92, 0.84), metal=0.0, rough=0.32,
                      emit=(1.0, 0.72, 0.34), emit_strength=1.8)
    m_bulb = make_mat('mat_bulb', color=(1.0, 0.88, 0.65), metal=0.0, rough=0.22,
                      emit=(1.0, 0.74, 0.36), emit_strength=4.5)
    m_rubber = make_mat('mat_rubber', color=(0.04, 0.04, 0.045), metal=0.0, rough=0.72)
    m_seam = make_mat('mat_seam', color=(0.05, 0.05, 0.055), metal=0.25, rough=0.45)

    # ---- Fixed base assembly (resting at Z = 0) ----
    lathe('base_pad', [(0.001, 0.0), (0.64, 0.0), (0.69, 0.025), (0.70, 0.055), (0.001, 0.055)], m_rubber, segs=64)
    lathe('base_brass_foot', [(0.62, 0.048), (0.73, 0.048), (0.755, 0.068), (0.762, 0.105), (0.745, 0.128), (0.68, 0.132)], m_brass, segs=96)

    # Sculpted 48-flute tapered ceramic base
    base_prof = [
        (0.18, 0.125), (0.68, 0.125), (0.732, 0.148), (0.738, 0.19),
        (0.70, 0.27), (0.60, 0.44), (0.48, 0.64), (0.37, 0.86),
        (0.30, 1.08), (0.265, 1.28), (0.255, 1.46), (0.262, 1.56),
        (0.285, 1.60), (0.001, 1.605),
    ]
    def flute_fn(a, r, z):
        if 0.16 < z < 1.56:
            fade = min(1.0, (z - 0.16) / 0.08, (1.56 - z) / 0.08)
            return r + 0.011 * math.cos(48.0 * a) * fade
        return r
    lathe('base_fluted', base_prof, m_enamel, segs=192, radius_fn=flute_fn, smooth=True, uv_scale=1.2)

    # Brass neck collar & stem
    cylinder('neck_collar', (0, 0, 1.62), 0.295, 0.12, m_brass, segs=64, bevel_w=0.018)
    cylinder('neck_stem', (0, 0, 1.98), 0.185, 0.68, m_brass, segs=48, bevel_w=0.014)
    for rz in (1.71, 1.755, 1.80):
        torus(f'neck_ring_{rz:.2f}', (0, 0, rz), 0.195, 0.013, m_brass, major_segs=56, minor_segs=10)

    # ---- part_bulb ----
    b_sock = cylinder('bulb_socket', (0, 0, 2.22), 0.215, 0.34, m_brass, segs=40, bevel_w=0.02)
    b_glass = lathe('bulb_globe', [
        (0.001, 2.34), (0.21, 2.38), (0.31, 2.50), (0.335, 2.66),
        (0.30, 2.81), (0.21, 2.91), (0.001, 2.96)
    ], m_bulb, segs=48)
    make_group('part_bulb', [b_sock, b_glass], loc=(0, 0, 2.55))

    # ---- Subtle braided fabric power cord exiting rear base edge ----
    cord_grommet = cylinder('power_grommet', (0.0, 0.725, 0.045), 0.032, 0.055, m_brass, segs=20, rot=(math.pi / 2, 0, 0), bevel_w=0.008)
    swept_tube('power_cord', [
        (0.0, 0.72, 0.045),
        (0.02, 0.96, 0.025),
        (0.18, 1.32, 0.018),
        (0.42, 1.72, 0.018),
    ], 0.016, m_rubber, res_u=14, bevel_res=6)

    # ---- part_shade (glossy dome + inner reflector lip + rolled brass lip) ----
    shade_prof = [(0.001, 1.96), (1.30, 1.96), (1.42, 1.92), (1.445, 1.915), (1.458, 1.94)]
    for i in range(44):
        ang = (i / 43.0) * (math.pi * 0.495)
        shade_prof.append((1.45 * math.cos(ang), 1.94 + 1.32 * math.sin(ang)))
    shade_prof.append((0.001, 3.265))
    sh_dome = lathe('shade_dome', shade_prof, m_enamel, segs=128)
    sh_lip = torus('shade_lip', (0, 0, 1.92), 1.442, 0.022, m_brass, major_segs=128, minor_segs=16)
    sh_inner_lip = torus('shade_inner_lip', (0, 0, 1.935), 1.39, 0.012, m_brass, major_segs=96, minor_segs=10)
    make_group('part_shade', [sh_dome, sh_lip, sh_inner_lip], loc=(0, 0, 2.5))

    # ---- part_diffuser (frosted opal glass dish) ----
    diff_prof = [
        (0.33, 1.82), (0.33, 1.77), (0.39, 1.75), (0.66, 1.745),
        (1.08, 1.80), (1.33, 1.87), (1.40, 1.92), (1.38, 1.94),
        (1.16, 1.92), (0.62, 1.83), (0.33, 1.82),
    ]
    df_dish = lathe('diffuser_dish', diff_prof, m_opal, segs=96)
    df_ring = torus('diffuser_ring', (0, 0, 1.77), 0.328, 0.018, m_brass, major_segs=64, minor_segs=12)
    make_group('part_diffuser', [df_dish, df_ring], loc=(0, 0, 1.82))

    # ---- part_finial (knurled brass top cap) ----
    fn_base = cylinder('finial_gasket', (0, 0, 3.275), 0.145, 0.025, m_seam, segs=48, bevel_w=0.005)
    fn_nut = cylinder('finial_nut', (0, 0, 3.31), 0.125, 0.06, m_brass, segs=48, bevel_w=0.018)
    make_group('part_finial', [fn_base, fn_nut], loc=(0, 0, 3.28))

    # ---- part_cord (pivoted right at shade exit so it swings naturally on toggle!) ----
    pivot = (0.80, -0.22, 1.86)
    cord_parts = [cylinder('cord_rod', (0.80, -0.22, 1.48), 0.010, 0.76, m_brass, segs=12)]
    for i in range(24):
        bz = 1.82 - i * 0.030
        cord_parts.append(cylinder(f'cord_bead_{i}', (0.80, -0.22, bz), 0.016, 0.016, m_brass, segs=10, bevel_w=0.004))
    bob = lathe('cord_bob', [
        (0.001, 0.99), (0.042, 0.998), (0.058, 1.032), (0.056, 1.095),
        (0.038, 1.132), (0.001, 1.14),
    ], m_brass, segs=32, loc=(0.80, -0.22, 0.0))
    cord_parts.append(bob)
    make_group('part_cord', cord_parts, loc=pivot)

    # Dynamic brand initial mount on lower front fluted base
    bm_pos = (0.0, -0.668, 0.34)
    bm_rot = (math.radians(66), 0.0, 0.0)
    empty('badge_mount', loc=bm_pos, rot=bm_rot, scale=(0.13, 0.13, 0.13))

    bake_product_ao('lampa', ao_distance=0.45, ao_min=0.26, floor_plane=True)
    export_glb(str(OUT))


if __name__ == '__main__':
    main()
