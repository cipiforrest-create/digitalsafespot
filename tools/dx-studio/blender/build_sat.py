"""Build Tempo 04 (luxury gold dress watch with mechanical movement & sapphire crystal) in Blender 5.3 -> sat.glb."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler
from common import (
    reset_scene, make_mat, lathe, rounded_box, cylinder, cylinder_between,
    torus, gear_mesh, make_group, empty, set_parent_keep, bake_product_ao, export_glb, from_bmesh
)

OUT = Path(__file__).resolve().parent.parent / 'models' / 'sat.glb'


def build_strap(m_leather, m_thread, m_brass, m_seam):
    """Build padded curved leather strap around Y-Z loop (watch face points -Y)."""
    objs = []
    bm = bmesh.new()
    u_segs, v_segs = 96, 28
    # Angle around X axis: watch case occupies front around -Y (a = 0 -> (0, -R, 0))
    # Strap goes from top (a = 0.50) around back (+Y) to bottom (a = 2*pi - 0.50)
    a_start, a_end = 0.52, 2.0 * math.pi - 0.52
    rings = []
    for i in range(u_segs + 1):
        u = i / u_segs
        a = a_start + (a_end - a_start) * u
        # Taper slightly toward the buckle on the back
        taper = 0.98 - 0.14 * (math.sin((a - 0.52) * 0.55) ** 2)
        hw = 0.44 * taper
        hr = 0.068
        cy = 0.22 + 1.00 * math.cos(a) * -1.0  # Watch center near (0, -0.78, 0)
        cz = 1.68 * math.sin(a)
        ny = -math.cos(a)
        nz = math.sin(a)
        ring = []
        for j in range(v_segs):
            v = 2.0 * math.pi * j / v_segs
            x = hw * (math.copysign(abs(math.cos(v)) ** 0.55, math.cos(v)))
            rad = hr * (math.copysign(abs(math.sin(v)) ** 0.65, math.sin(v)))
            ring.append(bm.verts.new((x, cy + ny * rad, cz + nz * rad)))
        rings.append(ring)
    uv = bm.loops.layers.uv.verify()
    for i in range(u_segs):
        for j in range(v_segs):
            j2 = (j + 1) % v_segs
            f = bm.faces.new([rings[i][j], rings[i + 1][j], rings[i + 1][j2], rings[i][j2]])
            for lp, coord in zip(f.loops, [
                (j / v_segs * 2.0, i / u_segs * 6.0),
                (j / v_segs * 2.0, (i + 1) / u_segs * 6.0),
                ((j + 1) / v_segs * 2.0, (i + 1) / u_segs * 6.0),
                ((j + 1) / v_segs * 2.0, i / u_segs * 6.0),
            ]):
                lp[uv].uv = coord
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    objs.append(from_bmesh('strap_leather', bm, material=m_leather, smooth=True, uv_scale=None))

    # Raised saddle stitching on both edges
    for s in (-1, 1):
        for k in range(52):
            u = 0.01 + 0.98 * (k / 52)
            a1 = a_start + (a_end - a_start) * u
            a2 = a1 + 0.042
            def st_pt(a):
                taper = 0.98 - 0.14 * (math.sin((a - 0.52) * 0.55) ** 2)
                return (s * 0.36 * taper, 0.22 - 1.070 * math.cos(a), 1.750 * math.sin(a))
            objs.append(cylinder_between(f'stitch_{s}_{k}', st_pt(a1), st_pt(a2), 0.0085, m_thread, segs=6))

    # Leather keeper loops & brushed gold tang buckle on the back
    for kz in (-0.42, 0.14):
        objs.append(rounded_box(f'keeper_{kz:.2f}', (0.0, 1.21, kz), (0.86, 0.20, 0.105), 0.036, m_leather, segs=3))
    for s in (-1, 1):
        objs.append(rounded_box(f'buckle_side_{s}', (s * 0.42, 1.28, -0.14), (0.052, 0.072, 0.36), 0.02, m_brass, segs=2))
        objs.append(rounded_box(f'buckle_bar_{s}', (0.0, 1.28, -0.14 + s * 0.17), (0.86, 0.062, 0.042), 0.016, m_brass, segs=2))
    objs.append(rounded_box('buckle_tang', (0.0, 1.31, -0.14), (0.052, 0.052, 0.36), 0.018, m_brass, segs=2))
    return objs


def dauphine_hand(name, length, width, y_pos, material):
    bm = bmesh.new()
    # Faceted diamond cross-section sword hand in X-Z plane facing -Y
    p_tail = bm.verts.new((0, y_pos, -length * 0.14))
    p_tip = bm.verts.new((0, y_pos, length))
    p_l = bm.verts.new((-width, y_pos, length * 0.18))
    p_r = bm.verts.new((width, y_pos, length * 0.18))
    p_f = bm.verts.new((0, y_pos - 0.022, length * 0.18))
    p_b = bm.verts.new((0, y_pos + 0.008, length * 0.18))
    for tri in (
        [p_tip, p_f, p_l], [p_tip, p_r, p_f],
        [p_tail, p_l, p_f], [p_tail, p_f, p_r],
        [p_tip, p_l, p_b], [p_tip, p_b, p_r],
        [p_tail, p_b, p_l], [p_tail, p_r, p_b],
    ):
        bm.faces.new(tri)
    return from_bmesh(name, bm, material=material, smooth=False, uv_scale=2.0)


def main():
    reset_scene()
    m_brass = make_mat('mat_brass', color=(0.94, 0.72, 0.36), metal=1.0, rough=0.11)
    m_steel = make_mat('mat_brushed', color=(0.82, 0.83, 0.85), metal=1.0, rough=0.22)
    m_chrome = make_mat('mat_chrome', color=(0.93, 0.94, 0.96), metal=1.0, rough=0.06)
    m_dial = make_mat('mat_dial', color=(0.06, 0.31, 0.25), metal=0.88, rough=0.24, coat=0.45, coat_rough=0.05)
    m_leather = make_mat('mat_leather', color=(0.24, 0.13, 0.085), metal=0.0, rough=0.46)
    m_thread = make_mat('mat_thread', color=(0.66, 0.44, 0.22), metal=0.0, rough=0.72)
    m_sapphire = make_mat('mat_sapphire', color=(0.95, 0.97, 1.0), metal=0.0, rough=0.02, ior=1.77, transmission=0.96, alpha=0.22)
    m_seam = make_mat('mat_seam', color=(0.04, 0.04, 0.045), metal=0.2, rough=0.52)
    m_ruby = make_mat('mat_caliper', color=(0.76, 0.05, 0.08), metal=0.1, rough=0.12, coat=1.0, coat_rough=0.04)

    # Strap & curved lugs
    build_strap(m_leather, m_thread, m_brass, m_seam)
    # Four sculpted organic tapered curved lugs connecting case to spring bars
    for sx in (-1, 1):
        for sz in (-1, 1):
            p_root = Vector((sx * 0.50, -0.62, sz * 0.72))
            p_mid = Vector((sx * 0.49, -0.58, sz * 0.89))
            p_tip = Vector((sx * 0.47, -0.50, sz * 1.04))
            cylinder_between(f'lug_a_{sx}_{sz}', p_root, p_mid, 0.082, m_brass, segs=24, bevel_w=0.016)
            cylinder_between(f'lug_b_{sx}_{sz}', p_mid, p_tip, 0.058, m_brass, segs=24, bevel_w=0.014)
            cylinder(f'springbar_{sx}_{sz}', (sx * 0.44, -0.52, sz * 1.00), 0.044, 0.18, m_chrome, segs=18, rot=(0, math.pi / 2, 0))

    # Case rotated so watch face points directly at -Y (Three.js +Z camera!)
    face_rot = (math.pi / 2, 0.0, 0.0)
    # Case body
    lathe('case_body', [
        (0.001, -0.49), (0.85, -0.49), (0.935, -0.51), (0.978, -0.56),
        (0.985, -0.71), (0.962, -0.748), (0.935, -0.765), (0.001, -0.765)
    ], m_brass, segs=96, rot=face_rot)
    # Wait: with rot=(pi/2, 0, 0), local +Z maps to world -Y! So flip profile Z positive!
    bpy.data.objects.remove(bpy.data.objects['case_body'], do_unlink=True)
    lathe('case_body', [
        (0.001, 0.49), (0.84, 0.49), (0.93, 0.51), (0.975, 0.56),
        (0.982, 0.71), (0.96, 0.745), (0.93, 0.762), (0.001, 0.762)
    ], m_brass, segs=96, rot=face_rot)
    torus('case_band_ring', (0, -0.62, 0), 0.98, 0.009, m_chrome, major_segs=80, minor_segs=10, rot=face_rot)
    # Stepped steel caseback with 8 screw slots
    cylinder('case_back', (0, -0.46, 0), 0.80, 0.08, m_steel, segs=72, rot=face_rot, bevel_w=0.018)
    for i in range(8):
        a = i * math.pi / 4
        cylinder(f'back_screw_{i}', (0.72 * math.cos(a), -0.418, 0.72 * math.sin(a)), 0.025, 0.012, m_seam, segs=12, rot=face_rot)

    # ---- part_bezel + domed sapphire crystal ----
    bz_ring = lathe('bezel_ring', [
        (0.845, 0.732), (0.955, 0.742), (0.972, 0.772), (0.962, 0.796),
        (0.910, 0.822), (0.870, 0.832), (0.852, 0.828), (0.845, 0.798), (0.845, 0.732)
    ], m_brass, segs=112, rot=face_rot)
    bz_glass = lathe('sapphire_crystal', [
        (0.850, 0.808), (0.846, 0.834), (0.81, 0.862), (0.68, 0.896),
        (0.48, 0.924), (0.26, 0.942), (0.001, 0.946)
    ], m_sapphire, segs=96, rot=face_rot)
    make_group('part_bezel', [bz_ring, bz_glass], loc=(0, -0.82, 0))

    # ---- part_crown (knurled gold crown + dial-colored cabochon) ----
    cr_stem = cylinder('crown_stem', (0.99, -0.632, 0), 0.088, 0.14, m_brass, segs=32, rot=(0, math.pi / 2, 0), bevel_w=0.014)
    cr_head = lathe('crown_head', [
        (0.001, 1.02), (0.112, 1.045), (0.128, 1.062), (0.128, 1.138),
        (0.112, 1.155), (0.001, 1.162),
    ], m_brass, segs=96, loc=(0, -0.632, 0), rot=(0, math.pi / 2, 0), radius_fn=lambda a, r, z: r * (1.0 + 0.055 * math.cos(24 * a)))
    cr_cap = cylinder('crown_cabochon', (1.158, -0.632, 0), 0.068, 0.022, m_dial, segs=28, rot=(0, math.pi / 2, 0), bevel_w=0.008)
    make_group('part_crown', [cr_stem, cr_head, cr_cap], loc=(1.04, -0.632, 0))

    # ---- part_movement (rhodium plate + 3 independently pivoted toothed brass gears!) ----
    mv_plate = cylinder('mv_plate', (0, -0.71, 0), 0.78, 0.028, m_steel, segs=64, rot=face_rot, bevel_w=0.004)
    make_group('part_movement', [mv_plate], loc=(0, -0.72, 0))
    gears_spec = [(-0.24, 0.18, 0.30, 30), (0.30, 0.13, 0.22, 24), (0.07, -0.30, 0.26, 28)]
    for gi, (gx, gz, gr, teeth) in enumerate(gears_spec):
        g_obj = gear_mesh(f'gear_body_{gi}', (gx, -0.735, gz), gr, gr * 0.72, gr * 0.18, 0.024, teeth=teeth, spokes=5, material=m_brass, rot=face_rot)
        g_jewel = cylinder(f'gear_jewel_{gi}', (gx, -0.748, gz), 0.036, 0.012, m_ruby, segs=18, rot=face_rot, bevel_w=0.003)
        make_group(f'part_gear_{gi}', [g_obj, g_jewel], loc=(gx, -0.735, gz))

    # ---- part_dial (sunburst dial + applied brass baton indices + small seconds subdial) ----
    d_plate = cylinder('dial_plate', (0, -0.772, 0), 0.855, 0.024, m_dial, segs=112, rot=face_rot)
    d_ring = torus('dial_chapter', (0, -0.787, 0), 0.835, 0.005, m_brass, major_segs=96, minor_segs=8, rot=face_rot)
    dial_objs = [d_plate, d_ring]
    for i in range(60):
        ang = -2.0 * math.pi * i / 60.0
        major = (i % 5 == 0)
        if major and i != 30:
            rx_p, rz_p = math.sin(ang) * 0.695, math.cos(ang) * 0.695
            dial_objs.append(rounded_box(f'idx_maj_{i}', (rx_p, -0.794, rz_p), (0.038, 0.022, 0.175), 0.005, m_brass, segs=1, rot=(0, ang, 0)))
        else:
            rx_p, rz_p = math.sin(ang) * 0.785, math.cos(ang) * 0.785
            dial_objs.append(rounded_box(f'idx_min_{i}', (rx_p, -0.790, rz_p), (0.009, 0.008, 0.045), 0.002, m_brass, segs=1, rot=(0, ang, 0)))

    # Small seconds subdial at 6 o'clock with stepped concentric rim bevel
    sub_disc = cylinder('subdial_disc', (0, -0.788, -0.425), 0.185, 0.012, m_dial, segs=48, rot=face_rot)
    sub_ring = torus('subdial_ring', (0, -0.795, -0.425), 0.185, 0.009, m_brass, major_segs=56, minor_segs=10, rot=face_rot)
    sub_ring_in = torus('subdial_ring_in', (0, -0.793, -0.425), 0.168, 0.004, m_seam, major_segs=48, minor_segs=8, rot=face_rot)
    sub_hand = rounded_box('subdial_hand', (0.035, -0.806, -0.46), (0.010, 0.010, 0.14), 0.002, m_brass, segs=1, rot=(0, 2.24, 0))
    sub_pin = cylinder('subdial_pin', (0, -0.806, -0.425), 0.018, 0.018, m_brass, segs=16, rot=face_rot)
    dial_objs.extend([sub_disc, sub_ring, sub_ring_in, sub_hand, sub_pin])
    g_dial = make_group('part_dial', dial_objs, loc=(0, -0.78, 0))

    # Dynamic brand initial mount at 12 o'clock on dial
    bm = empty('badge_mount', loc=(0.0, -0.795, 0.39), rot=(math.pi / 2, 0.0, 0.0), scale=(0.13, 0.13, 0.13))
    set_parent_keep(bm, g_dial)

    # ---- part_hand_hour & part_hand_min (independently pivoted around dial center!) ----
    h_obj = dauphine_hand('hand_hour_mesh', 0.49, 0.042, -0.835, m_brass)
    m_obj = dauphine_hand('hand_min_mesh', 0.69, 0.030, -0.868, m_brass)
    pin_b = cylinder('hands_pinion', (0, -0.85, 0), 0.052, 0.09, m_brass, segs=24, rot=face_rot)
    pin_c = cylinder('hands_cap', (0, -0.896, 0), 0.025, 0.014, m_chrome, segs=20, rot=face_rot)
    make_group('part_hand_hour', [h_obj], loc=(0, -0.835, 0))
    make_group('part_hand_min', [m_obj, pin_b, pin_c], loc=(0, -0.868, 0))

    # Shift up so bottom of strap sits cleanly on Z = 0
    bpy.context.view_layer.update()
    min_z = min(
        (o.matrix_world @ Vector(c)).z
        for o in bpy.context.scene.objects if o.type == 'MESH'
        for c in o.bound_box
    )
    for o in [obj for obj in bpy.context.scene.objects if obj.parent is None]:
        o.location.z -= min_z

    bpy.context.view_layer.update()
    bake_product_ao('sat', ao_distance=0.32, ao_min=0.28, floor_plane=True, temp_offsets={'part_bezel': (0, -0.6, 0)})
    export_glb(str(OUT))


if __name__ == '__main__':
    main()
