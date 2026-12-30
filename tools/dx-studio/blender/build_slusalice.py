"""Build Forma 01 (luxury over-ear wireless headphones) in Blender 5.3 -> slusalice.glb."""
import math
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler
from common import (
    reset_scene, make_mat, smooth_obj, box_uv, lathe, rounded_box,
    cylinder, cylinder_between, torus, swept_tube, make_group, join_into,
    empty, set_parent_keep, bake_product_ao, export_glb, from_bmesh
)

OUT = Path(__file__).resolve().parent.parent / 'models' / 'slusalice.glb'


def oval_cup_lathe(name, profile, material, segs=72, y_scale=0.82, uv_scale=1.2, mirror_x=False):
    """Revolve around local X axis (so cup faces ±X) with oval vertical elongation.
    mirror_x negates X coordinates directly in bmesh so objects keep positive (1,1,1) scale."""
    bm = bmesh.new()
    rings = []
    arc = [0.0]
    for i in range(1, len(profile)):
        arc.append(arc[-1] + math.hypot(profile[i][0] - profile[i - 1][0], profile[i][1] - profile[i - 1][1]))
    xsgn = -1.0 if mirror_x else 1.0
    for r, x in profile:
        ring = []
        for i in range(segs):
            a = 2.0 * math.pi * i / segs
            y = r * math.sin(a) * y_scale
            z = r * math.cos(a)
            ring.append(bm.verts.new((xsgn * x, y, z)))
        rings.append(ring)
    uv = bm.loops.layers.uv.verify()
    for j in range(len(profile) - 1):
        for i in range(segs):
            i2 = (i + 1) % segs
            try:
                f = bm.faces.new([rings[j][i], rings[j][i2], rings[j + 1][i2], rings[j + 1][i]])
                for lp, (u, v) in zip(f.loops, [
                    (i / segs * uv_scale, arc[j] * uv_scale),
                    ((i + 1) / segs * uv_scale, arc[j] * uv_scale),
                    ((i + 1) / segs * uv_scale, arc[j + 1] * uv_scale),
                    (i / segs * uv_scale, arc[j + 1] * uv_scale),
                ]):
                    lp[uv].uv = (u, v)
            except ValueError:
                pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return from_bmesh(name, bm, material=material, smooth=True, uv_scale=uv_scale)


def build_headband(m_knit, m_leather, m_chrome, m_metal, m_seam):
    objs = []
    # Sculpted curved headband cushion with flattened inner face & rounded top
    bm = bmesh.new()
    u_segs, v_segs = 56, 28
    R = 1.15
    a_max = 1.14
    rings = []
    for i in range(u_segs + 1):
        u = i / u_segs
        t = -a_max + 2.0 * a_max * u
        cx = R * math.sin(t)
        cz = R * math.cos(t)
        taper = 1.0 - 0.16 * max(0.0, 1.0 - min(u, 1.0 - u) * 7.5) ** 2
        w_r = 0.135 * taper
        d_y = 0.285 * taper
        nx, nz = math.sin(t), math.cos(t)
        ring = []
        for j in range(v_segs):
            v = 2.0 * math.pi * j / v_segs
            rad_off = w_r * (math.cos(v) * (0.92 if math.cos(v) > 0 else 0.72))
            y_off = d_y * math.sin(v)
            ring.append(bm.verts.new((cx + nx * rad_off, y_off, cz + nz * rad_off)))
        rings.append(ring)
    for i in range(u_segs):
        for j in range(v_segs):
            j2 = (j + 1) % v_segs
            bm.faces.new([rings[i][j], rings[i + 1][j], rings[i + 1][j2], rings[i][j2]])
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    band = from_bmesh('headband_cushion', bm, material=m_knit, smooth=True, uv_scale=2.2)
    objs.append(band)

    # Refined fine stitched leather piping ribs flanking the headband arch
    for y_off in (-0.118, 0.118):
        pts = []
        for i in range(32):
            t = -a_max + 2.0 * a_max * (i / 31)
            pts.append((1.270 * math.sin(t), y_off, 1.270 * math.cos(t)))
        objs.append(swept_tube(f'band_welt_{y_off:.2f}', pts, 0.0065, m_leather, res_u=14, bevel_res=6))

    # Telescoping stainless steel arms, anodized collars & chamfered hinge pins
    for s in (-1, 1):
        t0 = s * 1.12
        p_cap = Vector((R * math.sin(t0), 0.0, R * math.cos(t0)))
        dir_v = Vector((s * math.cos(t0), 0.0, -s * math.sin(t0))).normalized()
        objs.append(cylinder_between(f'arm_cap_{s}', p_cap - dir_v * 0.04, p_cap + dir_v * 0.06, 0.145, m_metal, segs=36, bevel_w=0.018))
        p_arm1 = p_cap + dir_v * 0.05
        p_arm2 = Vector((s * 1.12, 0.0, -0.02))
        objs.append(cylinder_between(f'arm_rod_{s}', p_arm1, p_arm2, 0.072, m_chrome, segs=32, bevel_w=0.008))
        p_col1 = p_arm2 + Vector((0, 0, 0.11))
        p_col2 = p_arm2 - Vector((0, 0, 0.16))
        objs.append(cylinder_between(f'arm_collar_{s}', p_col1, p_col2, 0.095, m_metal, segs=32, bevel_w=0.014))
        objs.append(cylinder_between(f'arm_stem_{s}', p_col2, Vector((s * 1.07, 0.0, -0.34)), 0.064, m_chrome, segs=24, bevel_w=0.006))
        # Pivot yoke cradle + micro-chamfered stainless hinge pin
        objs.append(cylinder(f'arm_yoke_{s}', (s * 1.07, 0.0, -0.34), 0.088, 0.095, m_chrome, segs=28, rot=(0, math.pi / 2, 0), bevel_w=0.014))
        objs.append(cylinder(f'arm_hinge_pin_{s}', (s * 1.07, 0.0, -0.34), 0.036, 0.125, m_seam, segs=20, rot=(0, math.pi / 2, 0), bevel_w=0.006))
    return objs


def build_earcup(s, m_metal, m_radial, m_chrome, m_knit, m_grip, m_seam, m_copper):
    """Build one articulated earcup centered near (±1.02, 0, -0.78), tilted slightly inward.
    Always keeps positive (1, 1, 1) scale via mirror_x in bmesh."""
    tag = 'R' if s > 0 else 'L'
    mir = (s < 0)
    cup_center = Vector((s * 1.01, 0.0, -0.76))
    tilt = Euler((0.03, -s * 0.13, -s * 0.08), 'XYZ')
    def place(obj):
        obj.rotation_euler = tilt
        obj.location = cup_center
        return obj

    # Outer sculpted oval anodized aluminum shell (with radial spun face)
    shell_prof = [
        (0.001, 0.375), (0.16, 0.372), (0.34, 0.362), (0.50, 0.344),
        (0.64, 0.314), (0.72, 0.278), (0.742, 0.254), (0.745, 0.238),
        (0.68, 0.234), (0.001, 0.234),
    ]
    shell = place(oval_cup_lathe(f'shell_body_{tag}', shell_prof, m_radial, segs=72, uv_scale=1.15, mirror_x=mir))

    # Diamond-cut chrome bezel ring
    trim_prof = [
        (0.71, 0.228), (0.748, 0.228), (0.768, 0.238), (0.766, 0.256),
        (0.746, 0.264), (0.718, 0.258), (0.71, 0.238),
    ]
    trim = place(oval_cup_lathe(f'trim_ring_{tag}', trim_prof, m_chrome, segs=72, mirror_x=mir))

    # Main earcup housing + shadow seam + fine recessed acoustic mic slots
    cup_prof = [
        (0.001, -0.07), (0.64, -0.07), (0.725, -0.05), (0.762, -0.015),
        (0.778, 0.045), (0.776, 0.14), (0.764, 0.20), (0.748, 0.228),
        (0.001, 0.228),
    ]
    cup_body = place(oval_cup_lathe(f'cup_body_{tag}', cup_prof, m_metal, segs=72, uv_scale=1.2, mirror_x=mir))
    cup_seam = place(oval_cup_lathe(f'cup_seam_{tag}', [(0.735, 0.220), (0.766, 0.222), (0.766, 0.234), (0.735, 0.234)], m_seam, segs=64, mirror_x=mir))
    cup_parts = [cup_body, cup_seam]

    # Fine recessed ANC microphone grille slot along front-lower rim
    mic_local = Vector((s * 0.11, -0.60, -0.31))
    mic_pos = cup_center + (tilt.to_matrix() @ mic_local)
    mic_rot = (tilt.to_matrix() @ Euler((math.radians(65), 0.0, 0.0), 'XYZ').to_matrix()).to_euler()
    cup_parts.append(rounded_box(f'mic_slot_{tag}', mic_pos, (0.045, 0.016, 0.145), 0.006, m_seam, segs=2, rot=mic_rot))

    # Knurled digital crown & button on right earcup
    if s > 0:
        cr_rot = Euler((0.55, 0.25, 0.0), 'XYZ')
        cr_pos = cup_center + Vector((0.06, -0.31, 0.68))
        crown = cylinder('digital_crown', cr_pos, 0.095, 0.125, m_chrome, segs=40, rot=cr_rot, bevel_w=0.014)
        crown_ring = cylinder('digital_crown_base', cr_pos - Vector((0, -0.02, 0.05)), 0.072, 0.06, m_seam, segs=32, rot=cr_rot)
        anc_btn = cylinder('anc_button', cup_center + Vector((0.08, -0.45, 0.49)), 0.048, 0.052, m_chrome, segs=24, rot=Euler((0.88, 0.22, 0.0), 'XYZ'), bevel_w=0.010)
        cup_parts.extend([crown, crown_ring, anc_btn])

    # Internal acoustic driver baffle & copper voice coil ring
    drv_prof = [
        (0.001, -0.105), (0.42, -0.105), (0.64, -0.10), (0.70, -0.088),
        (0.71, -0.055), (0.65, -0.048), (0.001, -0.048),
    ]
    drv_body = place(oval_cup_lathe(f'drv_body_{tag}', drv_prof, m_grip, segs=64, mirror_x=mir))
    drv_coil = place(oval_cup_lathe(f'drv_coil_{tag}', [(0.16, -0.108), (0.28, -0.108), (0.295, -0.125), (0.16, -0.125)], m_copper, segs=48, mirror_x=mir))
    drv_dome = place(oval_cup_lathe(f'drv_dome_{tag}', [(0.001, -0.138), (0.11, -0.132), (0.17, -0.108), (0.001, -0.108)], m_seam, segs=40, mirror_x=mir))

    # Plush sculpted memory foam ear cushion
    pad_prof = [
        (0.35, -0.105), (0.50, -0.085), (0.64, -0.095), (0.72, -0.125),
        (0.758, -0.185), (0.768, -0.255), (0.752, -0.325), (0.710, -0.378),
        (0.635, -0.408), (0.545, -0.412), (0.458, -0.394), (0.392, -0.352),
        (0.355, -0.285), (0.345, -0.205), (0.35, -0.105),
    ]
    pad = place(oval_cup_lathe(f'pad_body_{tag}', pad_prof, m_knit, segs=72, uv_scale=2.6, mirror_x=mir))

    # Create named pivot groups matching studio-three.js contract
    g_shell = make_group(f'part_shell_{tag}', [shell], loc=cup_center)
    g_trim = make_group(f'part_trim_{tag}', [trim], loc=cup_center)
    g_cup = make_group(f'part_cup_{tag}', cup_parts, loc=cup_center)
    g_drv = make_group(f'part_driver_{tag}', [drv_body, drv_coil, drv_dome], loc=cup_center)
    g_pad = make_group(f'part_pad_{tag}', [pad], loc=cup_center)

    # Dynamic brand initial mount on right earcup outer shell
    if s > 0:
        bm_pos = cup_center + (tilt.to_matrix() @ Vector((0.382, 0.0, 0.0)))
        bm_rot = (tilt.to_matrix() @ Euler((math.pi / 2, 0.0, math.pi / 2), 'XYZ').to_matrix()).to_euler()
        bm_obj = empty('badge_mount', loc=bm_pos, rot=bm_rot, scale=(0.24, 0.24, 0.24))
        set_parent_keep(bm_obj, g_shell)

    return [g_shell, g_trim, g_cup, g_drv, g_pad]


def main():
    reset_scene()
    m_metal = make_mat('mat_anodized', color=(0.76, 0.75, 0.74), metal=0.92, rough=0.28, coat=0.25, coat_rough=0.18)
    m_radial = make_mat('mat_radial_metal', color=(0.78, 0.77, 0.76), metal=0.96, rough=0.22, coat=0.2, coat_rough=0.16)
    m_chrome = make_mat('mat_chrome', color=(0.90, 0.90, 0.91), metal=1.0, rough=0.07)
    m_knit = make_mat('mat_knit', color=(0.84, 0.82, 0.79), metal=0.0, rough=0.92, sheen=0.65, sheen_rough=0.58)
    m_leather = make_mat('mat_leather', color=(0.26, 0.20, 0.16), metal=0.0, rough=0.52)
    m_grip = make_mat('mat_grip', color=(0.06, 0.062, 0.066), metal=0.0, rough=0.62)
    m_seam = make_mat('mat_seam', color=(0.04, 0.04, 0.045), metal=0.2, rough=0.48)
    m_copper = make_mat('mat_brass', color=(0.88, 0.56, 0.30), metal=0.96, rough=0.22)

    build_headband(m_knit, m_leather, m_chrome, m_metal, m_seam)
    build_earcup(-1, m_metal, m_radial, m_chrome, m_knit, m_grip, m_seam, m_copper)
    build_earcup(1, m_metal, m_radial, m_chrome, m_knit, m_grip, m_seam, m_copper)

    # Shift everything up so resting bottom sits cleanly at Z = 0
    bpy.context.view_layer.update()
    min_z = min(
        (o.matrix_world @ Vector(c)).z
        for o in bpy.context.scene.objects if o.type == 'MESH'
        for c in o.bound_box
    )
    roots = [o for o in bpy.context.scene.objects if o.parent is None]
    for o in roots:
        o.location.z -= min_z
    bpy.context.view_layer.update()

    bake_product_ao('slusalice', ao_distance=0.45, ao_min=0.22, floor_plane=True)
    export_glb(str(OUT))


if __name__ == '__main__':
    main()
