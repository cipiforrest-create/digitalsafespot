"""Build Meko 06 (sculpted Italian modular linen sofa with boucle throw pillows & walnut legs) in Blender 5.3 -> sofa.glb."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
import bmesh
from mathutils import Vector, Euler
from common import (
    reset_scene, make_mat, smooth_obj, box_uv, rounded_box, cylinder,
    swept_tube, make_group, empty, set_parent_keep, bake_product_ao, export_glb, from_bmesh
)

OUT = Path(__file__).resolve().parent.parent / 'models' / 'sofa.glb'


def plush_cushion(name, loc, size, radius, loft, mat, rot=(0, 0, 0), soft=0.0, uv_scale=1.15):
    """Subdivided softly crowned sofa cushion with optional organic feather dents."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(radius, min(size) * 0.44),
                    offset_type='OFFSET', segments=4, profile=0.5, affect='EDGES', clamp_overlap=True)
    bmesh.ops.subdivide_edges(bm, edges=list(bm.edges), cuts=2, use_grid_fill=True)
    hx, hy, hz = size[0] * 0.5, size[1] * 0.5, size[2] * 0.5
    for v in bm.verts:
        u = max(-1.0, min(1.0, v.co.x / max(1e-4, hx)))
        w = max(-1.0, min(1.0, v.co.y / max(1e-4, hy)))
        t = max(-1.0, min(1.0, v.co.z / max(1e-4, hz)))
        fu, fw, ft = 1.0 - u * u, 1.0 - w * w, 1.0 - t * t
        # Soft crown along Z (thickness) and slight belly along Y/X
        v.co.z += math.copysign(loft * fu * fw, v.co.z) * (abs(t) ** 0.5)
        v.co.y += math.copysign(loft * 0.45 * fu * ft, v.co.y) * (abs(w) ** 0.5)
        v.co.x += math.copysign(loft * 0.25 * fw * ft, v.co.x) * (abs(u) ** 0.5)
        if soft > 0:
            dent = soft * fu * fw * (math.sin(u * 3.1 + loc[0] * 2.0) + 0.65 * math.cos(w * 2.7 - u * 1.8))
            v.co.z += math.copysign(dent, v.co.z) * (abs(t) ** 0.6)
    return from_bmesh(name, bm, material=mat, loc=loc, rot=rot, smooth=True, uv_scale=uv_scale)


def cushion_welt(name, loc, hx, hy, r, z_off, mat, rot=(0, 0, 0), plane='XY', thick=0.014):
    """Continuous piped edge seam following rounded rectangular cushion perimeter."""
    pts = []
    corners = [(hx - r, hy - r, 0), (-hx + r, hy - r, math.pi / 2), (-hx + r, -hy + r, math.pi), (hx - r, -hy + r, 3 * math.pi / 2)]
    eu = Euler(rot, 'XYZ').to_matrix()
    for cx, cy, a0 in corners:
        for i in range(6):
            a = a0 + (math.pi / 2) * (i / 5.0)
            px = cx + r * math.cos(a)
            py = cy + r * math.sin(a)
            local = Vector((px, py, z_off)) if plane == 'XY' else Vector((px, z_off, py))
            wp = Vector(loc) + (eu @ local)
            pts.append((wp.x, wp.y, wp.z))
    return swept_tube(name, pts, thick, mat, closed=True, res_u=8, bevel_res=5, uv_scale=2.0)


def throw_pillow(name, loc, size, mat, rot=(0, 0, 0), uv_scale=1.7):
    """Knife-edged sculpted scatter cushion with naturally pinched corners."""
    bm = bmesh.new()
    segs = 26
    hx, hy, hz = size[0] * 0.5, size[1] * 0.5, size[2] * 0.5
    for s in (-1, 1):
        grid = []
        for j in range(segs + 1):
            b = -math.cos(j * math.pi / segs)
            row = []
            for i in range(segs + 1):
                a = -math.cos(i * math.pi / segs)
                pull = 1.0 - 0.08 * (1.0 - b * b) * a * a
                rise = 1.0 - 0.08 * (1.0 - a * a) * b * b
                loft = max(0.0, 1.0 - a * a) ** 0.54 * max(0.0, 1.0 - b * b) ** 0.54
                crease = 0.016 * math.sin(7.0 * a + 2.0 * b) * (b ** 4) + 0.014 * math.sin(6.5 * b - 2.5 * a) * (a ** 4)
                row.append(bm.verts.new((a * hx * pull, s * (hz * loft * (1.0 + crease * 3.0) + 0.004), b * hy * rise)))
            grid.append(row)
        for j in range(segs):
            for i in range(segs):
                v00, v10, v11, v01 = grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]
                bm.faces.new([v00, v10, v11, v01] if s < 0 else [v00, v01, v11, v10])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    return from_bmesh(name, bm, material=mat, loc=loc, rot=rot, smooth=True, uv_scale=uv_scale)


def main():
    reset_scene()
    m_linen = make_mat('mat_linen', color=(0.90, 0.84, 0.75), metal=0.0, rough=0.92, sheen=0.55, sheen_rough=0.6)
    m_boucle = make_mat('mat_boucle', color=(0.72, 0.42, 0.24), metal=0.0, rough=0.96, sheen=0.88, sheen_rough=0.5)
    m_walnut = make_mat('mat_walnut', color=(0.45, 0.29, 0.17), metal=0.0, rough=0.46, coat=0.14, coat_rough=0.28)
    m_brass = make_mat('mat_brass', color=(0.92, 0.70, 0.36), metal=1.0, rough=0.16)

    # ---- Fixed rear backrest ----
    back_panel = rounded_box('rear_rail', (0, 0.72, 0.56), (3.18, 0.30, 0.38), 0.05, m_linen, segs=3, uv_scale=1.2)
    back_cushion = plush_cushion('back_panel', (0, 0.69, 1.18), (3.34, 0.36, 1.08), 0.10, 0.02, m_linen, rot=(0.066, 0, 0), uv_scale=1.15)
    back_welt = cushion_welt('back_welt', (0, 0.69, 1.18), 1.65, 0.52, 0.085, -0.17, m_linen, rot=(0.066, 0, 0), plane='XZ')
    make_group('part_backrest', [back_panel, back_cushion, back_welt], loc=(0, 0.70, 1.18))

    # Back legs (fixed)
    for d in (-1, 1):
        cylinder(f'leg_back_{d}', (d * 1.56, 0.61, 0.175), 0.072, 0.31, m_walnut, segs=28, bevel_w=0.012)
        cylinder(f'ferrule_back_{d}', (d * 1.56, 0.61, 0.02), 0.074, 0.04, m_brass, segs=24, bevel_w=0.006)
        # Right front leg fixed; left front leg belongs to chaise slide
        if d > 0:
            cylinder(f'leg_front_R', (1.56, -0.61, 0.175), 0.072, 0.31, m_walnut, segs=28, bevel_w=0.012)
            cylinder(f'ferrule_front_R', (1.56, -0.61, 0.02), 0.074, 0.04, m_brass, segs=24, bevel_w=0.006)

    # ---- Left & Right modular halves ----
    for d in (-1, 1):
        tag = 'R' if d > 0 else 'L'
        bx = 0.73 * d

        # Armrest
        arm_rail = rounded_box(f'arm_wood_{tag}', (d * 1.65, -0.04, 0.32), (0.42, 1.46, 0.10), 0.036, m_walnut, segs=2)
        arm_pad = plush_cushion(f'arm_pad_{tag}', (d * 1.72, -0.035, 0.90), (0.43, 1.70, 1.18), 0.095, 0.022, m_linen, rot=(0, d * 0.018, 0), uv_scale=1.15)
        arm_welts = [
            cushion_welt(f'arm_wf_{tag}', (d * 1.72, -0.035, 0.90), 0.20, 0.57, 0.07, -0.83, m_linen, rot=(0, d * 0.018, 0), plane='XZ'),
            cushion_welt(f'arm_wb_{tag}', (d * 1.72, -0.035, 0.90), 0.20, 0.57, 0.07, 0.83, m_linen, rot=(0, d * 0.018, 0), plane='XZ'),
        ]
        arm_objs = [arm_rail, arm_pad] + arm_welts
        if d > 0:
            tag_wood = rounded_box('brand_tag_wood', (1.72, -0.89, 0.61), (0.125, 0.024, 0.085), 0.010, m_walnut, segs=2)
            arm_objs.append(tag_wood)
        g_arm = make_group(f'part_arm_{tag}', arm_objs, loc=(d * 1.72, -0.035, 0.90))
        if d > 0:
            bm = empty('badge_mount', loc=(1.72, -0.906, 0.61), rot=(math.pi / 2, 0.0, 0.0), scale=(0.048, 0.048, 0.048))
            set_parent_keep(bm, g_arm)

        # Back bolster cushion (softly upholstered loft & generous bevels)
        bol_rot = (0.195, 0.0, 0.0)
        bol = plush_cushion(f'bolster_{tag}', (bx, 0.31, 1.35), (1.44, 0.40, 1.07), 0.165, 0.088, m_linen, rot=bol_rot, soft=0.014, uv_scale=1.15)
        bol_w = cushion_welt(f'bolster_welt_{tag}', (bx, 0.31, 1.35), 0.68, 0.50, 0.125, -0.18, m_linen, rot=bol_rot, plane='XZ', thick=0.012)
        make_group(f'part_bolster_{tag}', [bol, bol_w], loc=(bx, 0.31, 1.35))

        # Frame, support & deep plush seat cushion
        fr_obj = rounded_box(f'frame_{tag}', (bx, 0.0, 0.31), (1.47, 1.68, 0.11), 0.048, m_walnut, segs=4)
        sp_obj = plush_cushion(f'support_{tag}', (bx, -0.02, 0.51), (1.45, 1.66, 0.33), 0.068, 0.024, m_linen, uv_scale=1.15)
        st_obj = plush_cushion(f'seat_{tag}', (bx, -0.18, 0.87), (1.44, 1.44, 0.38), 0.110, 0.082, m_linen, soft=0.012, uv_scale=1.15)
        st_wt = cushion_welt(f'seat_wt_{tag}', (bx, -0.18, 0.87), 0.69, 0.69, 0.085, 0.175, m_linen, plane='XY', thick=0.012)
        st_wb = cushion_welt(f'seat_wb_{tag}', (bx, -0.18, 0.87), 0.69, 0.69, 0.085, -0.175, m_linen, plane='XY', thick=0.012)

        if d < 0:
            # Left module front leg & chaise-extension group!
            leg_fl = cylinder('leg_front_L', (-1.56, -0.61, 0.175), 0.072, 0.31, m_walnut, segs=28, bevel_w=0.012)
            fer_fl = cylinder('ferrule_front_L', (-1.56, -0.61, 0.02), 0.074, 0.04, m_brass, segs=24, bevel_w=0.006)
            make_group('part_chaise_leg_L', [leg_fl, fer_fl], loc=(-1.56, -0.61, 0.175))
        make_group(f'part_frame_{tag}', [fr_obj], loc=(bx, 0.0, 0.31))
        make_group(f'part_support_{tag}', [sp_obj], loc=(bx, -0.02, 0.51))
        make_group(f'part_seat_{tag}', [st_obj, st_wt, st_wb], loc=(bx, -0.18, 0.87))

    # ---- Sculpted knife-edged boucle throw pillows ----
    pil_r = throw_pillow('pillow_R', (1.06, -0.22, 1.44), (0.82, 0.78, 0.34), m_boucle, rot=(0.28, 0.18, 0.42), uv_scale=1.6)
    make_group('part_scatter_R', [pil_r], loc=(1.06, -0.22, 1.44))
    pil_l = throw_pillow('pillow_L', (-1.04, -0.20, 1.43), (0.82, 0.78, 0.34), m_boucle, rot=(0.31, -0.19, -0.35), uv_scale=1.6)
    make_group('part_scatter_L', [pil_l], loc=(-1.04, -0.20, 1.43))

    bake_product_ao('sofa', ao_distance=0.55, ao_min=0.26, floor_plane=True)
    export_glb(str(OUT))


if __name__ == '__main__':
    main()
