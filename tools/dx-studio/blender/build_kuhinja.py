"""Build Lina 08 (bespoke walnut & matte-lacquer architectural kitchen + waterfall marble island) in Blender 5.3 -> kuhinja.glb."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
from mathutils import Vector
from common import (
    reset_scene, make_mat, lathe, rounded_box, cylinder, torus, swept_tube,
    make_group, empty, bake_product_ao, export_glb
)

OUT = Path(__file__).resolve().parent.parent / 'models' / 'kuhinja.glb'


def main():
    reset_scene()
    m_walnut = make_mat('mat_walnut', color=(0.50, 0.34, 0.21), metal=0.0, rough=0.45, coat=0.18, coat_rough=0.26)
    m_lacquer = make_mat('mat_lacquer', color=(0.43, 0.46, 0.35), metal=0.0, rough=0.38, coat=0.16, coat_rough=0.26)
    m_marble = make_mat('mat_marble', color=(0.94, 0.92, 0.89), metal=0.0, rough=0.20, coat=0.38, coat_rough=0.08)
    m_steel = make_mat('mat_brushed', color=(0.80, 0.81, 0.83), metal=0.96, rough=0.22)
    m_brass = make_mat('mat_brass', color=(0.92, 0.70, 0.36), metal=1.0, rough=0.18)
    m_glass = make_mat('mat_blackglass', color=(0.025, 0.027, 0.032), metal=0.12, rough=0.06, coat=0.85, coat_rough=0.03)
    m_ivory = make_mat('mat_ivory', color=(0.92, 0.89, 0.84), metal=0.0, rough=0.32, coat=0.65, coat_rough=0.10)
    m_grip = make_mat('mat_grip', color=(0.06, 0.062, 0.066), metal=0.0, rough=0.62)
    m_seam = make_mat('mat_seam', color=(0.03, 0.032, 0.035), metal=0.2, rough=0.48)
    m_cloth = make_mat('mat_linen', color=(0.84, 0.78, 0.69), metal=0.0, rough=0.90, sheen=0.48)
    m_led = make_mat('mat_led', color=(1.0, 0.86, 0.64), metal=0.0, rough=0.25, emit=(1.0, 0.76, 0.42), emit_strength=3.8)
    m_leaf = make_mat('mat_lacquer_leaf', color=(0.24, 0.31, 0.20), metal=0.0, rough=0.58)

    Z0 = 1.284  # Shift old vertical center up so base rests at Z = 0!
    def door_panel(name, x, y, z, w, h, mat=m_lacquer):
        # Crisp 18mm architectural shadow-gap reveal between cabinet fronts
        return rounded_box(name, (x, y, z + Z0), (w - 0.018, 0.058, h - 0.018), 0.006, mat, segs=2, uv_scale=0.6)

    # ---- Architectural carcass & back wall ----
    rounded_box('back_carcass', (0, 0.66, -0.034 + Z0), (4.54, 0.095, 2.50), 0.009, m_walnut, segs=1, uv_scale=0.45)
    rounded_box('toe_kick', (0, 0.34, -1.217 + Z0), (4.46, 0.50, 0.136), 0.008, m_grip, segs=1)
    rounded_box('lower_floor', (0.58, 0.31, -1.163 + Z0), (3.32, 0.60, 0.056), 0.008, m_walnut, segs=1)
    rounded_box('roof_slab', (0, 0.305, 1.218 + Z0), (4.53, 0.72, 0.043), 0.008, m_walnut, segs=1)
    for s in (-1, 1):
        rounded_box(f'side_gable_{s}', (2.25 * s, 0.31, -0.006 + Z0), (0.048, 0.69, 2.43), 0.006, m_walnut, segs=1)
    for i in range(7):
        rounded_box(f'lower_div_{i}', (-1.062 + i * 0.549, 0.314, -0.777 + Z0), (0.024, 0.59, 0.77), 0.004, m_walnut, segs=1)

    # ---- Tall Pantry (left) with shelves & brass-lid storage jars ----
    for dx in (-0.266, 0.266):
        rounded_box(f'pantry_wall_{dx:.2f}', (-1.943 + dx, 0.319, 0.025 + Z0), (0.025, 0.58, 2.36), 0.004, m_walnut, segs=1)
    for i in range(5):
        sy = -1.126 + i * 0.438 + Z0
        rounded_box(f'pantry_shelf_{i}', (-1.943, 0.307, sy), (0.516, 0.56, 0.028), 0.004, m_walnut, segs=1)
        for d in (-1, 1):
            ax = -1.943 + d * 0.107
            cylinder(f'jar_{i}_{d}', (ax, 0.177, sy + 0.14), 0.085, 0.25, m_glass if i % 2 else m_ivory, segs=20, bevel_w=0.01)
            cylinder(f'jar_lid_{i}_{d}', (ax, 0.177, sy + 0.278), 0.089, 0.032, m_brass, segs=20, bevel_w=0.005)
    pantry_top = door_panel('pantry_top', -1.943, -0.023, 0.921, 0.559, 0.569, m_walnut)
    empty('badge_mount', loc=(-1.943, -0.060, 0.921 + Z0), rot=(math.pi / 2, 0.0, 0.0), scale=(0.14, 0.14, 0.14))

    # part_pantry pivoted at left hinge!
    p_door = door_panel('pantry_door', -1.943, -0.023, -0.275, 0.559, 1.79, m_walnut)
    p_hdl = rounded_box('pantry_handle', (-1.769, -0.084, -0.132 + Z0), (0.016, 0.042, 0.69), 0.005, m_brass, segs=2)
    make_group('part_pantry', [p_door, p_hdl], loc=(-2.215, -0.048, -0.275 + Z0))

    # ---- Oven Tower ----
    rounded_box('oven_carcass', (-1.363, 0.319, 0.028 + Z0), (0.569, 0.60, 2.365), 0.010, m_walnut, segs=1)
    door_panel('oven_top', -1.363, -0.023, 0.921, 0.578, 0.569, m_walnut)
    door_panel('oven_bot', -1.363, -0.023, -0.664, 0.578, 1.003, m_walnut)
    rounded_box('oven_body', (-1.363, -0.033, 0.227 + Z0), (0.57, 0.08, 0.776), 0.011, m_glass, segs=2)
    # Beveled stainless architectural oven trim bars
    for tz in (0.608, -0.154):
        rounded_box(f'oven_trim_{tz:.2f}', (-1.363, -0.075, tz + Z0), (0.574, 0.016, 0.016), 0.004, m_steel, segs=2)
    rounded_box('oven_window', (-1.363, -0.077, 0.153 + Z0), (0.463, 0.014, 0.35), 0.007, m_seam, segs=2)
    for ry in (0.094, 0.16, 0.225):
        rounded_box(f'oven_rack_{ry:.2f}', (-1.363, -0.085, ry + Z0), (0.40, 0.008, 0.008), 0.001, m_steel, segs=1)
    rounded_box('oven_ctrl', (-1.363, -0.078, 0.511 + Z0), (0.527, 0.020, 0.094), 0.004, m_grip, segs=1)
    for d in (-1, 1):
        cylinder(f'oven_knob_{d}', (-1.363 + d * 0.19, -0.106, 0.507 + Z0), 0.034, 0.044, m_steel, segs=22, rot=(math.pi / 2, 0, 0), bevel_w=0.008)
    rounded_box('oven_display', (-1.363, -0.094, 0.514 + Z0), (0.102, 0.010, 0.024), 0.002, m_ivory, segs=1)
    rounded_box('oven_handle', (-1.363, -0.134, 0.40 + Z0), (0.485, 0.028, 0.028), 0.010, m_steel, segs=2)
    for dx in (-0.195, 0.195):
        rounded_box(f'oven_hpost_{dx:.2f}', (-1.363 + dx, -0.105, 0.395 + Z0), (0.027, 0.078, 0.029), 0.006, m_steel, segs=1)

    # ---- Backsplash, Upper Cabinets & LED strip ----
    rounded_box('backsplash', (0.58, 0.607, -0.005 + Z0), (3.302, 0.038, 0.82), 0.006, m_marble, segs=1, uv_scale=0.38)
    for rz in (0.335, 0.772, 1.194):
        rounded_box(f'upper_shelf_{rz:.2f}', (0.58, 0.445, rz + Z0), (3.293, 0.344, 0.024), 0.004, m_walnut, segs=1)
    for j in range(7):
        rounded_box(f'upper_div_{j}', (-1.062 + j * 0.549, 0.446, 0.77 + Z0), (0.022, 0.345, 0.88), 0.004, m_walnut, segs=1)
    rounded_box('led_strip', (0.58, 0.324, 0.312 + Z0), (3.22, 0.042, 0.016), 0.003, m_led, segs=1)

    # 5 Upper lift-up flaps (pivoted along top edge!) + interior crockery
    for j in range(5):
        x = -0.788 + 0.549 * j
        for h in (0.35, 0.788):
            st = (j + (2 if h > 0.6 else 0)) % 4
            if st == 1:
                for n in range(5):
                    cylinder(f'uplate_{j}_{h:.2f}_{n}', (x, 0.435, h + 0.028 * n + 0.014 + Z0), 0.175, 0.022, m_ivory, segs=22, bevel_w=0.006)
            else:
                for d in (-1, 1):
                    ax = x + 0.115 * d
                    cylinder(f'umug_{j}_{h:.2f}_{d}', (ax, 0.435, h + 0.08 + Z0), 0.080, 0.145, m_walnut if st == 2 else (m_ivory if st == 0 else m_glass), segs=18, bevel_w=0.008)
        fl = door_panel(f'flap_{j}', x, 0.234, 0.77, 0.548, 0.872, m_lacquer)
        make_group(f'part_flap_{j}', [fl], loc=(x, 0.21, 1.195 + Z0))

    # Open right display niche
    rounded_box('niche_back', (1.957, 0.482, 0.772 + Z0), (0.535, 0.058, 0.863), 0.008, m_walnut, segs=1)
    door_panel('niche_top', 1.957, 0.234, 1.046, 0.546, 0.34, m_lacquer)
    for nz in (0.347, 0.583, 0.884):
        rounded_box(f'niche_sh_{nz:.2f}', (1.957, 0.347, nz + Z0), (0.535, 0.309, 0.022), 0.005, m_walnut, segs=1)
    for n in range(4):
        cylinder(f'niche_pl_{n}', (1.84, 0.298, 0.372 + 0.028 * n + Z0), 0.095, 0.024, m_ivory, segs=22, bevel_w=0.006)
    lathe('niche_bowl', [(0.001, 0), (0.07, 0), (0.15, 0.07), (0.154, 0.095), (0.14, 0.095), (0.09, 0.045), (0.001, 0.028)], m_ivory, segs=32, loc=(1.95, 0.29, 0.597 + Z0))

    # ---- Lower Drawers (0..5) & Doors (0..3) ----
    door_idx = 0
    for j in range(6):
        x = -0.788 + 0.549 * j
        if j < 2:
            for row in range(3):
                di = j * 3 + row
                dz = -0.777 + (0.255 - row * 0.255)
                box_parts = [
                    rounded_box(f'drw_bot_{di}', (x, 0.27, dz - 0.091 + Z0), (0.491, 0.52, 0.026), 0.004, m_walnut, segs=1),
                    rounded_box(f'drw_b_{di}', (x, 0.518, dz + Z0), (0.484, 0.024, 0.167), 0.004, m_walnut, segs=1),
                    rounded_box(f'drw_l_{di}', (x - 0.233, 0.27, dz + Z0), (0.023, 0.52, 0.169), 0.004, m_walnut, segs=1),
                    rounded_box(f'drw_r_{di}', (x + 0.233, 0.27, dz + Z0), (0.023, 0.52, 0.169), 0.004, m_walnut, segs=1),
                    door_panel(f'drw_f_{di}', x, -0.023, dz, 0.548, 0.255, m_lacquer),
                    rounded_box(f'drw_h_{di}', (x, -0.068, dz + 0.088 + Z0), (0.23, 0.026, 0.011), 0.003, m_brass, segs=1),
                ]
                for div_i in (-1, 0, 1):
                    box_parts.append(rounded_box(f'drw_div_{di}_{div_i}', (x + div_i * 0.128, 0.271, dz - 0.046 + Z0), (0.020, 0.45, 0.070), 0.003, m_walnut, segs=1))
                make_group(f'part_drawer_{di}', box_parts, loc=(x, 0.0, dz + Z0))
        else:
            # Interior shelf + pot
            rounded_box(f'cab_sh_{j}', (x, 0.324, -0.794 + Z0), (0.515, 0.55, 0.028), 0.004, m_walnut, segs=1)
            if j in (3, 4):
                cylinder(f'pot_{j}', (x, 0.295, -0.675 + Z0), 0.138, 0.22, m_steel, segs=24, bevel_w=0.012)
            for n in range(3):
                cylinder(f'bpl_{j}_{n}', (x, 0.243, -1.115 + n * 0.032 + Z0), 0.175, 0.024, m_ivory, segs=20, bevel_w=0.006)
            d_front = door_panel(f'cab_door_{door_idx}', x, -0.023, -0.777, 0.548, 0.769, m_lacquer)
            d_hdl = rounded_box(f'cab_h_{door_idx}', (x, -0.068, -0.777 + 0.345 + Z0), (0.23, 0.026, 0.011), 0.003, m_brass, segs=1)
            s = 1 if door_idx % 2 else -1
            hinge_x = x + s * 0.265
            make_group(f'part_door_{door_idx}', [d_front, d_hdl], loc=(hinge_x, -0.053, -0.777 + Z0))
            door_idx += 1

    # ---- Marble Countertop, Recessed Sink, Gooseneck Faucet, Hob & Styling Props ----
    def slab(nm, x0, x1, y0, y1):
        return rounded_box(nm, ((x0 + x1) * 0.5, (y0 + y1) * 0.5, -0.354 + Z0), (x1 - x0, y1 - y0, 0.069), 0.006, m_marble, segs=2, uv_scale=0.45)
    slab('ctr_l', -1.057, 0.73, -0.124, 0.609)
    slab('ctr_r', 1.468, 2.235, -0.124, 0.609)
    slab('ctr_b', 0.73, 1.468, 0.433, 0.609)
    slab('ctr_f', 0.73, 1.468, -0.124, -0.005)
    rounded_box('sink_bot', (1.102, 0.214, -0.354 + Z0), (0.749, 0.464, 0.022), 0.006, m_grip, segs=1)
    cylinder('sink_drain', (1.12, 0.302, -0.340 + Z0), 0.044, 0.008, m_seam, segs=18)
    for sx in (0.733, 1.467):
        rounded_box(f'sink_w_{sx:.2f}', (sx, 0.214, -0.335 + Z0), (0.024, 0.452, 0.039), 0.005, m_steel, segs=1)
    for sy in (-0.004, 0.432):
        rounded_box(f'sink_s_{sy:.2f}', (1.102, sy, -0.332 + Z0), (0.752, 0.023, 0.046), 0.005, m_steel, segs=1)
    # Arched gooseneck faucet
    cylinder('faucet_stem', (1.107, 0.508, -0.16 + Z0), 0.020, 0.36, m_steel, segs=16, bevel_w=0.004)
    cylinder('faucet_base', (1.107, 0.508, -0.29 + Z0), 0.040, 0.09, m_steel, segs=20, bevel_w=0.006)
    f_pts = [(1.107, 0.374 + 0.134 * math.cos(t * math.pi), 0.018 + 0.138 * math.sin(t * math.pi) + Z0) for t in [i / 14 for i in range(15)]]
    swept_tube('faucet_arch', f_pts, 0.018, m_steel, res_u=12, bevel_res=6)
    cylinder('faucet_tip', (1.107, 0.240, -0.026 + Z0), 0.024, 0.09, m_steel, segs=16, bevel_w=0.004)
    # Flush glass induction hob
    rounded_box('hob_glass', (-0.453, 0.233, -0.304 + Z0), (0.96, 0.486, 0.026), 0.010, m_glass, segs=2)
    for dx in (-0.22, 0.22):
        for dy in (0.129, 0.345):
            torus(f'hob_ring_{dx:.2f}_{dy:.2f}', (-0.446 + dx, dy, -0.289 + Z0), 0.088, 0.004, m_steel, major_segs=32, minor_segs=6)
    # Styling props: soap bottle, cutting board, plate stack, ceramic olive vase
    lathe('soap_bottle', [(0.001, 0), (0.08, 0), (0.098, 0.05), (0.072, 0.13), (0.044, 0.16), (0.042, 0.19), (0.001, 0.19)], m_glass, segs=24, loc=(1.943, 0.411, -0.321 + Z0))
    cylinder('soap_pump', (1.943, 0.411, -0.105 + Z0), 0.019, 0.06, m_brass, segs=14)
    rounded_box('soap_spout', (1.92, 0.411, -0.08 + Z0), (0.095, 0.026, 0.014), 0.004, m_glass, segs=1)
    cylinder('cut_board', (0.504, 0.546, -0.145 + Z0), 0.182, 0.028, m_walnut, segs=44, rot=(math.pi / 2, 0, 0), bevel_w=0.006)
    for i in range(4):
        cylinder(f'ctr_plate_{i}', (0.293, 0.192, -0.31 + i * 0.022 + Z0), 0.162, 0.018, m_ivory, segs=28, bevel_w=0.005)
    lathe('vase_olive', [(0.001, 0), (0.09, 0), (0.125, 0.065), (0.12, 0.12), (0.056, 0.195), (0.055, 0.245), (0.001, 0.245)], m_glass, segs=28, loc=(-0.906, 0.321, -0.321 + Z0))
    for i in range(6):
        a = i * 1.08
        tx = -0.906 + 0.16 * math.cos(a)
        ty = 0.321 + 0.14 * math.sin(a)
        tz = 0.12 + 0.16 * math.sin(i * 1.9) + Z0
        swept_tube(f'twig_{i}', [(-0.906, 0.321, -0.12 + Z0), (tx, ty, tz)], 0.005, m_walnut, res_u=4, bevel_res=4)
        for j in range(3):
            f = 0.45 + j * 0.22
            lx = -0.906 + (tx + 0.906) * f
            ly = 0.321 + (ty - 0.321) * f
            lz = (-0.12 + Z0) + (tz - (-0.12 + Z0)) * f
            rounded_box(f'leaf_{i}_{j}', (lx, ly, lz), (0.065, 0.030, 0.014), 0.006, m_leaf, segs=1, rot=(0.3, 0.5 * (1 if j % 2 else -1), a))

    # ---- Removable Waterfall Island + 2 Barstools + Fruit Bowl (part_island) ----
    isl = [
        rounded_box('isl_body', (0.21, -1.37, -0.861 + Z0), (2.18, 0.65, 0.82), 0.012, m_walnut, segs=2, uv_scale=0.5),
        rounded_box('isl_toe', (0.21, -1.37, -1.234 + Z0), (2.02, 0.59, 0.098), 0.009, m_grip, segs=1),
        rounded_box('isl_top', (0.21, -1.507, -0.381 + Z0), (2.33, 1.01, 0.085), 0.012, m_marble, segs=2, uv_scale=0.45),
    ]
    for d in (-1, 1):
        isl.append(rounded_box(f'isl_fall_{d}', (0.21 + d * 1.124, -1.494, -0.846 + Z0), (0.078, 0.974, 0.878), 0.009, m_marble, segs=2, uv_scale=0.45))
    # Fluted walnut front slats on island
    for j in range(36):
        isl.append(rounded_box(f'isl_slat_{j}', (-0.84 + j * 0.060, -1.694, -0.82 + Z0), (0.042, 0.045, 0.775), 0.008, m_walnut, segs=1))
    # 2 sculpted barstools
    for sx in (-0.259, 0.678):
        isl.append(cylinder(f'st_base_{sx:.2f}', (sx, -2.136, -0.653 + Z0), 0.238, 0.068, m_walnut, segs=32, bevel_w=0.012))
        isl.append(cylinder(f'st_pad_{sx:.2f}', (sx, -2.136, -0.594 + Z0), 0.229, 0.064, m_cloth, segs=36, bevel_w=0.028))
        isl.append(torus(f'st_ring_{sx:.2f}', (sx, -2.136, -1.055 + Z0), 0.223, 0.012, m_brass, major_segs=36, minor_segs=8))
        for i in (-1, 1):
            for k in (-1, 1):
                from common import cylinder_between
                isl.append(cylinder_between(f'st_leg_{sx:.2f}_{i}_{k}', (sx + i * 0.175, -2.136 + k * 0.175, 0.0), (sx + i * 0.118, -2.136 + k * 0.118, -0.676 + Z0), 0.018, m_glass, segs=10))
    # Wooden fruit bowl + ceramic apples
    isl.append(lathe('isl_bowl', [(0.001, 0), (0.10, 0), (0.19, 0.04), (0.258, 0.13), (0.246, 0.136), (0.188, 0.08), (0.105, 0.02), (0.001, 0.018)], m_walnut, segs=40, loc=(0.777, -1.529, -0.338 + Z0)))
    for ax, ay in ((0.68, -1.503), (0.796, -1.605), (0.858, -1.469)):
        isl.append(lathe(f'fruit_{ax:.2f}', [(0.001, -0.065), (0.052, -0.045), (0.070, 0.0), (0.050, 0.048), (0.001, 0.062)], m_ivory, segs=18, loc=(ax, ay, -0.232 + Z0)))
    make_group('part_island', isl, loc=(0.21, -1.50, 0.0))

    bake_product_ao('kuhinja', ao_distance=0.40, ao_min=0.34, floor_plane=True)
    export_glb(str(OUT))


if __name__ == '__main__':
    main()
