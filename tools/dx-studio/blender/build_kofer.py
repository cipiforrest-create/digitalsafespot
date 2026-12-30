"""Build Via 03 (grooved satin polycarbonate & brushed-aluminum carry-on suitcase) in Blender 5.3 -> kofer.glb."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler
from common import (
    reset_scene, make_mat, rounded_box, cylinder, cylinder_between,
    make_group, empty, set_parent_keep, bake_product_ao, export_glb, from_bmesh
)

OUT = Path(__file__).resolve().parent.parent / 'models' / 'kofer.glb'


def ribbed_shell(name, y_sign, m_poly, m_chrome):
    """Build one half-shell facing y_sign (-1 front, +1 back) with crisp 3D Rimowa-style vertical ribs."""
    w, h, d = 1.94, 2.48, 0.56
    hx, hz = w * 0.5, h * 0.5
    nx, nz = 96, 36
    # Dense parametric grooved outer shell face + rounded bevel return walls
    bm = bmesh.new()
    rings = []
    # Build front/back grid spanning X in [-hx, hx], Z in [-hz, hz] with rounded corner pull-in
    r_c = 0.21
    def corner_offset(x, z):
        ax, az = abs(x), abs(z)
        ix = max(0.0, ax - (hx - r_c))
        iz = max(0.0, az - (hz - r_c))
        dist = math.hypot(ix, iz)
        if dist > r_c:
            sc = r_c / dist
            nx_c = (hx - r_c) + ix * sc
            nz_c = (hz - r_c) + iz * sc
            return math.copysign(nx_c, x), math.copysign(nz_c, z), 0.0
        edge = min(r_c - dist, r_c) / r_c
        return x, z, math.sqrt(max(0.0, 1.0 - (1.0 - edge) ** 2))

    # Create dense rounded box via 2D outer face grid extruded back to mating seam y=0
    grid_front = []
    grid_mid = []
    grid_back = []
    for j in range(nz + 1):
        vz = -hz + h * (j / nz)
        rf, rm, rb = [], [], []
        for i in range(nx + 1):
            vx = -hx + w * (i / nx)
            px, pz, dome = corner_offset(vx, vz)
            # Edge chamfer drop near perimeter
            fx = max(0.0, min(1.0, (hx - abs(px)) / 0.14))
            fz = max(0.0, min(1.0, (hz - abs(pz)) / 0.16))
            edge_k = min(fx, fz)
            edge_s = edge_k * edge_k * (3.0 - 2.0 * edge_k)
            # 9 crisp iconic vertical luggage ribs across the shell face
            rib_zone = max(0.0, min(1.0, (hx - 0.18 - abs(px)) / 0.09)) * max(0.0, min(1.0, (hz - 0.22 - abs(pz)) / 0.14))
            rib_fade = rib_zone * rib_zone * (3.0 - 2.0 * rib_zone)
            # Slightly flatter valleys with raised rounded ridges
            rib_wave = 0.5 + 0.5 * math.cos(px * 2.0 * math.pi / 0.19)
            rib_h = 0.038 * (rib_wave ** 1.35) * rib_fade
            y_outer = y_sign * (0.02 + d * (0.82 + 0.18 * edge_s) + rib_h)
            y_mid = y_sign * (0.02 + d * 0.72)
            y_base = y_sign * 0.02
            rf.append(bm.verts.new((px, y_outer, pz)))
            rm.append(bm.verts.new((px, y_mid, pz)))
            rb.append(bm.verts.new((px, y_base, pz)))
        grid_front.append(rf)
        grid_mid.append(rm)
        grid_back.append(rb)

    # Outer ribbed face
    for j in range(nz):
        for i in range(nx):
            v00, v10 = grid_front[j][i], grid_front[j][i + 1]
            v11, v01 = grid_front[j + 1][i + 1], grid_front[j + 1][i]
            bm.faces.new([v00, v10, v11, v01] if y_sign < 0 else [v00, v01, v11, v10])

    # Perimeter side walls (connecting front rim -> mid -> back mating seam)
    def wall_loop(g):
        pts = [g[0][i] for i in range(nx + 1)]
        pts += [g[j][nx] for j in range(1, nz + 1)]
        pts += [g[nz][i] for i in range(nx - 1, -1, -1)]
        pts += [g[j][0] for j in range(nz - 1, 0, -1)]
        return pts

    wf, wm, wb = wall_loop(grid_front), wall_loop(grid_mid), wall_loop(grid_back)
    n_w = len(wf)
    for k in range(n_w):
        k2 = (k + 1) % n_w
        bm.faces.new([wf[k], wm[k], wm[k2], wf[k2]])
        bm.faces.new([wm[k], wb[k], wb[k2], wm[k2]])

    # Inner mating cap at y_base so shell is closed & solid
    for j in range(nz):
        for i in range(nx):
            v00, v10 = grid_back[j][i], grid_back[j][i + 1]
            v11, v01 = grid_back[j + 1][i + 1], grid_back[j + 1][i]
            bm.faces.new([v00, v01, v11, v10] if y_sign < 0 else [v00, v10, v11, v01])

    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = from_bmesh(name, bm, material=m_poly, smooth=True, uv_scale=1.1, recalc_normals=False)

    # Corner aluminum reinforcement guards + micro-rivets
    extras = []
    for sx in (-1, 1):
        for sz in (-1, 1):
            extras.append(rounded_box(
                f'{name}_guard_{sx}_{sz}',
                (sx * (hx - 0.14), y_sign * (d * 0.88 + 0.02), sz * (hz - 0.14)),
                (0.29, 0.16, 0.29), 0.068, m_chrome, segs=3
            ))
            for dx, dz in ((0.0, 0.095), (0.095, 0.0)):
                rx = sx * (hx - 0.095 - dx)
                rz = sz * (hz - 0.095 - dz)
                extras.append(cylinder(f'{name}_riv_{sx}_{sz}_{dx:.2f}', (rx, y_sign * (d + 0.03), rz), 0.018, 0.028, m_chrome, segs=16, rot=(math.pi / 2, 0, 0), bevel_w=0.005))
    return [obj] + extras


def spinner_wheel(prefix, x, y, m_rubber, m_chrome, m_trim, m_seam):
    parts = [
        rounded_box(f'{prefix}_mount', (x, y, 0.36), (0.31, 0.30, 0.13), 0.045, m_trim, segs=3),
        cylinder(f'{prefix}_stem', (x, y, 0.24), 0.088, 0.16, m_chrome, segs=24, bevel_w=0.01),
        rounded_box(f'{prefix}_fork', (x, y, 0.18), (0.072, 0.145, 0.19), 0.024, m_rubber, segs=2),
    ]
    for s in (-1, 1):
        wx = x + s * 0.088
        parts.append(cylinder(f'{prefix}_tire_{s}', (wx, y, 0.142), 0.142, 0.086, m_rubber, segs=32, rot=(0, math.pi / 2, 0), bevel_w=0.022))
        parts.append(cylinder(f'{prefix}_hub_{s}', (wx + s * 0.044, y, 0.142), 0.086, 0.018, m_chrome, segs=24, rot=(0, math.pi / 2, 0), bevel_w=0.004))
        parts.append(cylinder(f'{prefix}_cap_{s}', (wx + s * 0.052, y, 0.142), 0.042, 0.010, m_seam, segs=16, rot=(0, math.pi / 2, 0)))
    return parts


def main():
    reset_scene()
    m_poly = make_mat('mat_poly', color=(0.48, 0.56, 0.57), metal=0.45, rough=0.31, coat=0.45, coat_rough=0.14)
    m_chrome = make_mat('mat_chrome', color=(0.90, 0.91, 0.93), metal=1.0, rough=0.08)
    m_trim = make_mat('mat_trim', color=(0.24, 0.25, 0.27), metal=0.68, rough=0.32)
    m_rubber = make_mat('mat_rubber', color=(0.05, 0.052, 0.058), metal=0.0, rough=0.64)
    m_seam = make_mat('mat_seam', color=(0.03, 0.032, 0.036), metal=0.1, rough=0.58)
    m_liner = make_mat('mat_linen', color=(0.22, 0.23, 0.25), metal=0.0, rough=0.88, sheen=0.4)
    m_strap = make_mat('mat_leather', color=(0.20, 0.18, 0.17), metal=0.0, rough=0.55)
    m_brass = make_mat('mat_brass', color=(0.90, 0.68, 0.36), metal=0.95, rough=0.18)

    body_z = 1.62
    def shift_z(objs, dz):
        for o in objs:
            o.location.z += dz
        return objs

    # ---- Back shell (fixed) ----
    back_parts = shift_z(ribbed_shell('back_shell', 1, m_poly, m_chrome), body_z)
    # Interior liner + crossed compression straps
    back_parts.append(rounded_box('back_liner', (0, 0.44, body_z), (1.84, 0.04, 2.38), 0.014, m_liner, segs=1))
    for s in (-1, 1):
        back_parts.append(rounded_box(f'strap_{s}', (0, 0.16, body_z), (0.095, 0.022, 2.48), 0.008, m_strap, segs=1, rot=(0, s * 0.56, 0)))
        back_parts.extend(spinner_wheel(f'wheel_b_{s}', s * 0.72, 0.30, m_rubber, m_chrome, m_trim, m_seam))
    back_parts.append(rounded_box('buckle_base', (0, 0.13, body_z), (0.24, 0.045, 0.18), 0.018, m_brass, segs=2))
    back_parts.append(rounded_box('buckle_btn', (0, 0.105, body_z), (0.16, 0.025, 0.11), 0.010, m_seam, segs=2))

    # Gasket frame & side carry handle & dual TSA locks
    for s in (-1, 1):
        back_parts.append(rounded_box(f'gasket_side_{s}', (s * 0.99, 0.0, body_z), (0.036, 0.068, 2.12), 0.012, m_rubber, segs=2))
        back_parts.append(rounded_box(f'gasket_tb_{s}', (0.0, 0.0, body_z + s * 1.25), (1.62, 0.068, 0.036), 0.012, m_rubber, segs=2))
    for lz in (body_z - 0.62, body_z + 0.62):
        back_parts.append(rounded_box(f'lock_body_{lz:.2f}', (1.01, 0.0, lz), (0.06, 0.36, 0.34), 0.022, m_trim, segs=2))
        back_parts.append(rounded_box(f'lock_plate_{lz:.2f}', (1.045, -0.02, lz), (0.024, 0.24, 0.24), 0.010, m_chrome, segs=2))
    back_parts.append(rounded_box('side_handle', (1.08, 0.0, body_z), (0.095, 0.11, 0.68), 0.04, m_strap, segs=3))
    for sz in (-0.31, 0.31):
        back_parts.append(rounded_box(f'side_h_mount_{sz:.2f}', (1.02, 0.0, body_z + sz), (0.08, 0.14, 0.12), 0.03, m_trim, segs=2))

    # Telescoping handle bezel & two sliding stages
    for s in (-1, 1):
        back_parts.append(rounded_box(f'tele_bezel_{s}', (s * 0.38, 0.29, 2.89), (0.17, 0.14, 0.07), 0.025, m_seam, segs=2))
    s1 = [rounded_box(f'tele_s1_{s}', (s * 0.38, 0.29, 2.82), (0.088, 0.082, 0.56), 0.018, m_chrome, segs=2) for s in (-1, 1)]
    make_group('part_handle_stage1', s1, loc=(0, 0.29, 2.89))

    s2 = [rounded_box(f'tele_s2_{s}', (s * 0.38, 0.29, 2.91), (0.074, 0.068, 0.56), 0.016, m_chrome, segs=2) for s in (-1, 1)]
    s2.append(rounded_box('tele_grip', (0.0, 0.29, 3.21), (0.94, 0.145, 0.135), 0.052, m_strap, segs=4))
    s2.append(rounded_box('tele_button', (0.0, 0.29, 3.28), (0.31, 0.082, 0.025), 0.010, m_chrome, segs=2))
    make_group('part_handle_stage2', s2, loc=(0, 0.29, 3.21))

    # ---- Front Lid (pivoted along left hinge spine x = -0.99, y = 0.0) ----
    lid_parts = shift_z(ribbed_shell('front_shell', -1, m_poly, m_chrome), body_z)
    lid_parts.append(rounded_box('front_liner', (0, -0.44, body_z), (1.84, 0.04, 2.38), 0.014, m_liner, segs=1))
    for s in (-1, 1):
        lid_parts.extend(spinner_wheel(f'wheel_f_{s}', s * 0.72, -0.30, m_rubber, m_chrome, m_trim, m_seam))
        lid_parts.append(rounded_box(f'top_h_post_{s}', (s * 0.36, -0.10, 2.90), (0.14, 0.20, 0.10), 0.03, m_trim, segs=2))
        lid_parts.append(rounded_box(f'top_h_arm_{s}', (s * 0.35, -0.10, 2.98), (0.08, 0.12, 0.16), 0.026, m_chrome, segs=2))
    lid_parts.append(rounded_box('top_handle', (0.0, -0.10, 3.06), (0.80, 0.155, 0.11), 0.045, m_strap, segs=4))
    lid_parts.append(rounded_box('logo_frame', (0.0, -0.60, 2.32), (0.48, 0.042, 0.23), 0.020, m_trim, segs=3))
    lid_parts.append(rounded_box('logo_plate', (0.0, -0.625, 2.32), (0.44, 0.020, 0.19), 0.010, m_rubber, segs=2))

    # Hinge pivot on left spine
    g_lid = make_group('part_lid', lid_parts, loc=(-0.99, 0.0, body_z))

    # Brand badge parented to lid so it opens with the suitcase!
    bm = empty('badge_mount', loc=(0.0, -0.638, 2.32), rot=(math.pi / 2, 0.0, 0.0), scale=(0.13, 0.13, 0.13))
    set_parent_keep(bm, g_lid)

    # ---- Inner zipped divider (also parented to lid hinge) ----
    div_mesh = rounded_box('divider_panel', (0.0, -0.09, body_z), (1.76, 0.032, 2.24), 0.012, m_liner, segs=1)
    div_zip_t = rounded_box('divider_zip_t', (0.0, -0.068, body_z + 0.78), (1.64, 0.018, 0.022), 0.005, m_chrome, segs=1)
    div_zip_b = rounded_box('divider_zip_b', (0.0, -0.068, body_z - 0.78), (1.64, 0.018, 0.022), 0.005, m_chrome, segs=1)
    div_pull = rounded_box('divider_pull', (0.68, -0.055, body_z + 0.78), (0.048, 0.022, 0.105), 0.008, m_brass, segs=1)
    make_group('part_divider', [div_mesh, div_zip_t, div_zip_b, div_pull], loc=(-0.99, 0.0, body_z))

    bake_product_ao('kofer', ao_distance=0.42, ao_min=0.30, floor_plane=True)
    export_glb(str(OUT))


if __name__ == '__main__':
    main()
