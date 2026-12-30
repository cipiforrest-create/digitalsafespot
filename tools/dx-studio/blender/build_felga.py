"""Build Rota 07 (forged 5-split-Y motorsport alloy wheel, cross-drilled rotor & 6-piston caliper) in Blender 5.3 -> felga.glb."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler
from common import (
    reset_scene, make_mat, lathe, rounded_box, cylinder, torus,
    make_group, empty, set_parent_keep, bake_product_ao, export_glb, from_bmesh, add_subsurf, box_uv
)

OUT = Path(__file__).resolve().parent.parent / 'models' / 'felga.glb'


def build_y_spoke(name, angle, m_alloy, m_diamond):
    """Build one seamless CNC-forged Y-spoke with flush blended fork junction & diamond-cut face."""
    objs = []
    # Smoothly blended stem (rz 0.30..0.72) + two curved Y branches starting flush inside the stem (rz 0.62..1.38)
    for branch in (0, -1, 1):
        split = (branch != 0)
        bm = bmesh.new()
        segs = 18
        profile = [
            (-1.0, -0.148),
            (-1.0, -0.022),
            (-0.76, 0.000),
            (-0.24, 0.018),
            (0.60, 0.006),
            (1.0, -0.022),
            (1.0, -0.148),
        ]
        rings = []
        rot_m = Matrix.Rotation(angle, 3, 'Y')
        for i in range(segs + 1):
            u = i / segs
            if split:
                # Start flush inside the stem crotch with matching depth fy = -0.395, then sweep smoothly outward
                s = u * u * (3.0 - 2.0 * u)
                cx = branch * (0.048 + 0.320 * (u ** 0.92) + 0.022 * math.sin(u * math.pi))
                rz = 0.62 + 0.76 * u
                fy = -0.392 - 0.118 * u + 0.030 * u * u
                # Taper smoothly from buried stem overlap to sleek outer spoke arm
                hw = 0.098 - 0.022 * s + 0.018 * (u ** 3)
                d_scale = 0.92 + 0.08 * math.sin(u * math.pi)
            else:
                cx = 0.0
                rz = 0.30 + 0.43 * u
                fy = -0.295 - 0.105 * u + 0.010 * math.sin(u * math.pi)
                # Slightly flare into the fork crotch so both branches emerge seamlessly with zero flat step!
                hw = 0.145 + 0.022 * (u ** 2)
                d_scale = 1.0
            ring = []
            for px, py in profile:
                v = Vector((cx + hw * px, fy - py * d_scale, rz))
                ring.append(bm.verts.new(rot_m @ v))
            rings.append(ring)

        m_len = len(profile)
        for i in range(segs):
            for j in range(m_len):
                j2 = (j + 1) % m_len
                f = bm.faces.new([rings[i][j], rings[i + 1][j], rings[i + 1][j2], rings[i][j2]])
                f.material_index = 1 if j in (2, 3) else 0
        f0 = bm.faces.new(list(reversed(rings[0])))
        f0.material_index = 0
        f1 = bm.faces.new(rings[-1])
        f1.material_index = 0

        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        obj = from_bmesh(f'{name}_{branch}', bm, material=m_alloy, smooth=True, uv_scale=1.5, recalc_normals=False)
        obj.data.materials.append(m_diamond)
        mod = obj.modifiers.new('Subsurf', 'SUBSURF')
        mod.levels = 2
        mod.render_levels = 2
        bpy.ops.object.select_all(action='DESELECT')
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier='Subsurf')
        box_uv(obj, 1.5)
        objs.append(obj)
    return objs


def main():
    reset_scene()
    m_alloy = make_mat('mat_anodized', color=(0.36, 0.38, 0.42), metal=0.92, rough=0.28, coat=0.65, coat_rough=0.07)
    m_diamond = make_mat('mat_diamond_cut', color=(0.86, 0.87, 0.90), metal=1.0, rough=0.11)
    m_rotor = make_mat('mat_radial_metal', color=(0.68, 0.69, 0.72), metal=0.94, rough=0.25)
    m_chrome = make_mat('mat_chrome', color=(0.92, 0.93, 0.95), metal=1.0, rough=0.07)
    m_brass = make_mat('mat_brass', color=(0.94, 0.72, 0.34), metal=1.0, rough=0.16)
    m_caliper = make_mat('mat_caliper', color=(0.74, 0.04, 0.03), metal=0.15, rough=0.20, coat=1.0, coat_rough=0.03)
    m_grip = make_mat('mat_grip', color=(0.06, 0.062, 0.068), metal=0.1, rough=0.58)
    m_seam = make_mat('mat_seam', color=(0.03, 0.032, 0.036), metal=0.15, rough=0.55)
    m_glaze = make_mat('mat_blackglass', color=(0.03, 0.032, 0.036), metal=0.2, rough=0.08, coat=0.8, coat_rough=0.03)

    # Wheel axis = Y (front faces -Y -> Three.js +Z camera!)
    face_rot = (math.pi / 2, 0.0, 0.0)
    center_z = 1.49  # outer rim radius = 1.485 -> rests cleanly on floor Z = 0!

    # ---- Fixed axle & 6-piston Brembo caliper (do NOT rotate!) ----
    cylinder('fixed_axle', (0, 0.34, 0), 0.30, 0.30, m_grip, segs=48, rot=face_rot, bevel_w=0.01)

    cal_ang = -1.16
    cal_pivot = Matrix.Rotation(cal_ang, 4, 'Y')
    cal_parts = []
    def cal_box(nm, loc, size, rad, mat):
        o = rounded_box(nm, loc, size, rad, mat, segs=3)
        bpy.context.view_layer.update()
        o.matrix_world = cal_pivot @ o.matrix_world
        cal_parts.append(o)
    cal_box('caliper_main', (0, 0.08, 1.07), (0.78, 0.36, 0.35), 0.115, m_caliper)
    cal_box('caliper_face', (0.02, -0.09, 1.11), (0.58, 0.065, 0.16), 0.028, m_caliper)
    cal_box('caliper_pad_back', (0, 0.27, 1.06), (0.60, 0.13, 0.20), 0.045, m_grip)
    # Sculpted 6-piston bridge ribs & brass bleed screws
    for rx in (-0.18, 0.0, 0.18):
        cal_box(f'caliper_rib_{rx:.2f}', (rx, -0.065, 1.19), (0.055, 0.11, 0.052), 0.016, m_caliper)
    for px in (-0.23, 0.21):
        cal_box(f'caliper_pin_{px:.2f}', (px, -0.118, 1.105), (0.026, 0.022, 0.14), 0.008, m_brass)
    cal_box('caliper_bleed', (0.28, -0.02, 1.24), (0.042, 0.042, 0.062), 0.012, m_chrome)
    g_caliper = make_group('part_caliper', cal_parts, loc=(0, 0.08, 0))

    # ---- Rotating Assembly (part_spin_group) ----
    # 1. Cross-drilled vented cast-iron rotor
    r_disc = cylinder('rotor_disc', (0, 0.18, 0), 1.14, 0.115, m_rotor, segs=96, rot=face_rot, bevel_w=0.014)
    r_hat = cylinder('rotor_hat', (0, 0.135, 0), 0.65, 0.05, m_grip, segs=64, rot=face_rot, bevel_w=0.008)
    r_bell = cylinder('rotor_bell', (0, 0.26, 0), 0.70, 0.075, m_grip, segs=72, rot=face_rot, bevel_w=0.02)
    r_rim_b = torus('rotor_edge', (0, 0.122, 0), 1.13, 0.012, m_grip, major_segs=80, minor_segs=8, rot=face_rot)
    rotor_objs = [r_disc, r_hat, r_bell, r_rim_b]
    # 10 floating rotor bobbins
    for j in range(10):
        a = 2.0 * math.pi * j / 10
        rotor_objs.append(cylinder(f'rotor_bobbin_{j}', (0.61 * math.cos(a), 0.285, 0.61 * math.sin(a)), 0.032, 0.020, m_chrome, segs=14, rot=face_rot))
    # Cross-drilled cooling holes (front & back)
    for j in range(20):
        for i in range(3):
            a = 2.0 * math.pi * (j + i * 0.22) / 20.0
            rad = 0.77 + 0.135 * i
            rotor_objs.append(cylinder(f'drill_f_{j}_{i}', (rad * math.cos(a), 0.120, rad * math.sin(a)), 0.024, 0.010, m_seam, segs=8, rot=face_rot))
            rotor_objs.append(cylinder(f'drill_b_{j}_{i}', (rad * math.cos(a), 0.240, rad * math.sin(a)), 0.024, 0.010, m_seam, segs=8, rot=face_rot))
    g_rotor = make_group('part_rotor', rotor_objs, loc=(0, 0.18, 0))

    # 2. Stepped-lip forged barrel + valve stem
    barrel_prof = [
        (1.385, -0.68), (1.46, -0.68), (1.482, -0.655), (1.472, -0.61),
        (1.425, -0.57), (1.40, -0.49), (1.375, -0.42), (1.365, 0.28),
        (1.40, 0.36), (1.42, 0.42), (1.478, 0.46), (1.485, 0.52),
        (1.468, 0.545), (1.425, 0.55), (1.378, 0.52), (1.342, 0.47),
        (1.312, 0.34), (1.310, 0.21), (1.325, -0.52), (1.348, -0.64), (1.385, -0.68),
    ]
    b_mesh = lathe('wheel_barrel', barrel_prof, m_alloy, segs=120, rot=face_rot)
    b_lip_f = torus('barrel_lip_f', (0, -0.535, 0), 1.448, 0.020, m_diamond, major_segs=120, minor_segs=12, rot=face_rot)
    b_lip_i = torus('barrel_lip_i', (0, -0.49, 0), 1.37, 0.014, m_diamond, major_segs=112, minor_segs=10, rot=face_rot)
    b_lip_r = torus('barrel_lip_r', (0, 0.645, 0), 1.46, 0.015, m_chrome, major_segs=96, minor_segs=10, rot=face_rot)
    valve = cylinder('valve_stem', (0.45, -0.36, -1.24), 0.030, 0.16, m_grip, segs=16, rot=(0.45, 0.12, 0), bevel_w=0.008)
    g_barrel = make_group('part_barrel', [b_mesh, b_lip_f, b_lip_i, b_lip_r, valve], loc=(0, 0, 0))

    # 3. Smooth forged 5-split-Y spokes & center bowl
    hub_bowl = lathe('spoke_bowl', [
        (0.001, 0.02), (0.42, 0.055), (0.48, 0.16), (0.515, 0.25),
        (0.492, 0.305), (0.415, 0.33), (0.388, 0.308), (0.33, 0.304),
        (0.22, 0.332), (0.001, 0.338),
    ], m_alloy, segs=88, rot=face_rot)
    spoke_objs = [hub_bowl]
    bolts_groups = []
    for i in range(5):
        a = 2.0 * math.pi * (i + 0.5) / 5.0
        spoke_objs.extend(build_y_spoke(f'yspoke_{i}', a, m_alloy, m_diamond))
        bt = a + math.pi / 5.0
        bx, bz = 0.332 * math.sin(bt), 0.332 * math.cos(bt)
        spoke_objs.append(cylinder(f'lug_seat_{i}', (bx, -0.308, bz), 0.080, 0.044, m_seam, segs=24, rot=face_rot))
        # Individual bolt group pivoted at exact lug axis!
        b_hex = cylinder(f'lug_bolt_{i}', (bx, -0.352, bz), 0.056, 0.048, m_chrome, segs=6, rot=face_rot, bevel_w=0.008)
        b_in = cylinder(f'lug_in_{i}', (bx, -0.376, bz), 0.024, 0.008, m_grip, segs=6, rot=face_rot)
        bolts_groups.append(make_group(f'part_bolts_{i}', [b_hex, b_in], loc=(bx, -0.352, bz)))
    g_spokes = make_group('part_spokes', spoke_objs, loc=(0, -0.30, 0))

    # 4. Center cap + brand badge
    h_base = cylinder('hub_base', (0, -0.34, 0), 0.218, 0.068, m_chrome, segs=56, rot=face_rot, bevel_w=0.012)
    h_face = cylinder('hub_face', (0, -0.375, 0), 0.194, 0.026, m_glaze, segs=56, rot=face_rot, bevel_w=0.008)
    h_ring = torus('hub_ring', (0, -0.388, 0), 0.180, 0.005, m_brass, major_segs=64, minor_segs=8, rot=face_rot)
    g_hub = make_group('part_hub', [h_base, h_face, h_ring], loc=(0, -0.36, 0))

    bm = empty('badge_mount', loc=(0.0, -0.394, 0.0), rot=(math.pi / 2, 0.0, 0.0), scale=(0.175, 0.175, 0.175))
    set_parent_keep(bm, g_hub)

    # Group rotating wheel parts together (caliper stays fixed!)
    spin_group = empty('part_spin_group', loc=(0, 0, 0))
    for g in [g_rotor, g_barrel, g_spokes, g_hub] + bolts_groups:
        set_parent_keep(g, spin_group)

    # Shift entire wheel up so tire/barrel bottom rests cleanly at Z = 0
    bpy.context.view_layer.update()
    min_z = min(
        (o.matrix_world @ Vector(c)).z
        for o in bpy.context.scene.objects if o.type == 'MESH'
        for c in o.bound_box
    )
    for o in [obj for obj in bpy.context.scene.objects if obj.parent is None]:
        o.location.z -= min_z

    bpy.context.view_layer.update()
    bake_product_ao('felga', ao_distance=0.42, ao_min=0.22, floor_plane=True)
    export_glb(str(OUT))


if __name__ == '__main__':
    main()
