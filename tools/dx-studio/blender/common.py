"""Shared Blender 5.3 modeling & glTF export helpers for Digital X 3D Studio.

Coordinate convention in Blender:
  +X = Right
  -Y = Front (toward viewer -> maps to +Z in Three.js with export_yup=True)
  +Z = Up    (resting base sits at Z=0 -> maps to Y=0 in Three.js)
"""
import math
import os
import bpy
import bmesh
from mathutils import Matrix, Vector, Euler


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.unit_settings.scale_length = 1.0
    return scene


_mat_cache = {}


def clear_mat_cache():
    _mat_cache.clear()


def make_mat(name, color=(0.75, 0.75, 0.75), metal=0.0, rough=0.45,
             ior=1.45, alpha=1.0, transmission=0.0, coat=0.0, coat_rough=0.05,
             sheen=0.0, sheen_rough=0.5, emit=(0.0, 0.0, 0.0), emit_strength=0.0):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name=name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    if bsdf:
        inp = bsdf.inputs
        if 'Base Color' in inp:
            inp['Base Color'].default_value = (*color, 1.0)
        if 'Metallic' in inp:
            inp['Metallic'].default_value = metal
        if 'Roughness' in inp:
            inp['Roughness'].default_value = rough
        if 'IOR' in inp:
            inp['IOR'].default_value = ior
        if 'Alpha' in inp:
            inp['Alpha'].default_value = alpha
        if 'Transmission Weight' in inp:
            inp['Transmission Weight'].default_value = transmission
        if 'Coat Weight' in inp:
            inp['Coat Weight'].default_value = coat
        if 'Coat Roughness' in inp:
            inp['Coat Roughness'].default_value = coat_rough
        if 'Sheen Weight' in inp:
            inp['Sheen Weight'].default_value = sheen
        if 'Sheen Roughness' in inp:
            inp['Sheen Roughness'].default_value = sheen_rough
        if 'Emission Color' in inp and emit_strength > 0:
            inp['Emission Color'].default_value = (*emit, 1.0)
        if 'Emission Strength' in inp and emit_strength > 0:
            inp['Emission Strength'].default_value = emit_strength
    _mat_cache[name] = m
    return m


def link_obj(obj, parent=None):
    if obj.name not in bpy.context.scene.collection.objects:
        bpy.context.scene.collection.objects.link(obj)
    if parent is not None:
        set_parent_keep(obj, parent)
    return obj


def set_parent_keep(child, parent):
    bpy.context.view_layer.update()
    mw = child.matrix_world.copy()
    child.parent = parent
    child.matrix_parent_inverse = parent.matrix_world.inverted()
    child.matrix_world = mw


def empty(name, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), parent=None):
    e = bpy.data.objects.new(name, None)
    e.empty_display_type = 'PLAIN_AXES'
    e.empty_display_size = 0.15
    e.location = loc
    e.rotation_euler = rot
    e.scale = scale
    bpy.context.scene.collection.objects.link(e)
    if parent is not None:
        e.parent = parent
    return e


def smooth_obj(obj, angle_deg=None):
    if obj.type != 'MESH' or not obj.data.polygons:
        return obj
    if angle_deg is None:
        for p in obj.data.polygons:
            p.use_smooth = True
    else:
        lim = math.radians(angle_deg)
        for p in obj.data.polygons:
            p.use_smooth = True
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        bm.edges.ensure_lookup_table()
        for e in bm.edges:
            if len(e.link_faces) == 2:
                ang = e.link_faces[0].normal.angle(e.link_faces[1].normal, 0.0)
                if ang > lim:
                    e.smooth = False
        bm.to_mesh(obj.data)
        bm.free()
    return obj


def apply_modifiers(obj):
    if not obj.modifiers:
        return obj
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return obj


def add_bevel(obj, width=0.01, segments=3, angle_deg=35, apply=True):
    mod = obj.modifiers.new('Bevel', 'BEVEL')
    mod.width = width
    mod.segments = segments
    mod.limit_method = 'ANGLE'
    mod.angle_limit = math.radians(angle_deg)
    mod.use_clamp_overlap = True
    if apply:
        apply_modifiers(obj)
    return obj


def add_subsurf(obj, levels=1, apply=True):
    mod = obj.modifiers.new('Subsurf', 'SUBSURF')
    mod.levels = levels
    mod.render_levels = levels
    if apply:
        apply_modifiers(obj)
    return obj


def box_uv(obj, scale=1.0):
    """Clean tri-planar box UV projection in object space so PBR textures never stretch."""
    if obj.type != 'MESH':
        return obj
    mesh = obj.data
    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in f.loops:
            co = loop.vert.co
            if ax >= ay and ax >= az:
                u, v = co.y * scale, co.z * scale
            elif ay >= ax and ay >= az:
                u, v = co.x * scale, co.z * scale
            else:
                u, v = co.x * scale, co.y * scale
            loop[uv].uv = (u, v)
    bm.to_mesh(mesh)
    bm.free()
    return obj


def from_bmesh(name, bm, material=None, loc=(0, 0, 0), rot=(0, 0, 0),
               smooth=True, uv_scale=1.0, recalc_normals=True):
    if recalc_normals:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    bpy.context.scene.collection.objects.link(obj)
    if material is not None:
        obj.data.materials.append(material)
    if smooth:
        smooth_obj(obj)
    if uv_scale is not None:
        box_uv(obj, uv_scale)
    return obj


def lathe(name, profile, material, segs=72, closed_ring=True, loc=(0, 0, 0),
          rot=(0, 0, 0), radius_fn=None, smooth=True, uv_scale=1.0, flip_normals=False):
    """Revolve a 2D [(r, z), ...] profile around local Z axis."""
    bm = bmesh.new()
    rings = []
    n_p = len(profile)
    # Accumulate arc length for clean V UV
    arc = [0.0]
    for i in range(1, n_p):
        dr = profile[i][0] - profile[i - 1][0]
        dz = profile[i][1] - profile[i - 1][1]
        arc.append(arc[-1] + math.hypot(dr, dz))

    for j, (r, z) in enumerate(profile):
        ring = []
        for i in range(segs):
            a = 2.0 * math.pi * i / segs
            rad = radius_fn(a, r, z) if radius_fn else r
            x = rad * math.cos(a)
            y = rad * math.sin(a)
            ring.append(bm.verts.new((x, y, z)))
        rings.append(ring)

    bm.verts.ensure_lookup_table()
    uv = bm.loops.layers.uv.verify()
    mean_r = max(0.05, sum(p[0] for p in profile) / max(1, n_p))
    for j in range(n_p - 1):
        for i in range(segs):
            i2 = (i + 1) % segs
            v00, v10 = rings[j][i], rings[j][i2]
            v11, v01 = rings[j + 1][i2], rings[j + 1][i]
            verts = [v00, v01, v11, v10] if flip_normals else [v00, v10, v11, v01]
            try:
                f = bm.faces.new(verts)
                u0 = (i / segs) * 2.0 * math.pi * mean_r * (uv_scale or 1.0)
                u1 = ((i + 1) / segs) * 2.0 * math.pi * mean_r * (uv_scale or 1.0)
                v0 = arc[j] * (uv_scale or 1.0)
                v1 = arc[j + 1] * (uv_scale or 1.0)
                uvs = [(u0, v0), (u0, v1), (u1, v1), (u1, v0)] if flip_normals else [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
                for lp, coord in zip(f.loops, uvs):
                    lp[uv].uv = coord
            except ValueError:
                pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    bpy.context.scene.collection.objects.link(obj)
    if material is not None:
        obj.data.materials.append(material)
    if smooth:
        smooth_obj(obj)
    return obj


def rounded_box(name, loc, size, radius=0.02, material=None, segs=3, rot=(0, 0, 0), uv_scale=1.0, sub=0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(radius, min(size) * 0.45),
                    offset_type='OFFSET', segments=segs, profile=0.5, affect='EDGES', clamp_overlap=True)
    obj = from_bmesh(name, bm, material=material, loc=loc, rot=rot, smooth=True, uv_scale=uv_scale)
    if sub > 0:
        add_subsurf(obj, levels=sub, apply=True)
        box_uv(obj, uv_scale)
    return obj


def cylinder(name, loc, radius, height, material=None, segs=48, rot=(0, 0, 0),
             bevel_w=0.0, bevel_segs=2, uv_scale=1.0):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs,
                          radius1=radius, radius2=radius, depth=height)
    if bevel_w > 0:
        cap_edges = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-4]
        if cap_edges:
            bmesh.ops.bevel(bm, geom=cap_edges, offset=min(bevel_w, radius * 0.4, height * 0.4),
                            offset_type='OFFSET', segments=bevel_segs, profile=0.5, affect='EDGES', clamp_overlap=True)
    return from_bmesh(name, bm, material=material, loc=loc, rot=rot, smooth=True, uv_scale=uv_scale)


def cylinder_between(name, p1, p2, radius, material=None, segs=24, bevel_w=0.0, uv_scale=1.0):
    v1, v2 = Vector(p1), Vector(p2)
    diff = v2 - v1
    length = diff.length
    if length < 1e-6:
        return None
    mid = (v1 + v2) * 0.5
    quat = Vector((0, 0, 1)).rotation_difference(diff.normalized())
    return cylinder(name, mid, radius, length, material=material, segs=segs,
                    rot=quat.to_euler(), bevel_w=bevel_w, uv_scale=uv_scale)


def torus(name, loc, major_r, minor_r, material=None, major_segs=64, minor_segs=16,
          rot=(0, 0, 0), uv_scale=1.0):
    bpy.ops.mesh.primitive_torus_add(
        align='WORLD', location=loc, rotation=rot,
        major_radius=major_r, minor_radius=minor_r,
        major_segments=major_segs, minor_segments=minor_segs
    )
    obj = bpy.context.active_object
    obj.name = name
    if material is not None:
        obj.data.materials.append(material)
    smooth_obj(obj)
    box_uv(obj, uv_scale)
    return obj


def swept_tube(name, points, radius, material=None, closed=False, res_u=16, bevel_res=8, uv_scale=1.0):
    curve_data = bpy.data.curves.new(name + '_curve', type='CURVE')
    curve_data.dimensions = '3D'
    curve_data.resolution_u = res_u
    curve_data.bevel_depth = radius
    curve_data.bevel_resolution = bevel_res
    curve_data.use_fill_caps = not closed
    spline = curve_data.splines.new('NURBS' if len(points) >= 4 else 'POLY')
    spline.points.add(len(points) - 1)
    for i, p in enumerate(points):
        spline.points[i].co = (p[0], p[1], p[2], 1.0)
    if spline.type == 'NURBS':
        spline.use_endpoint_u = not closed
        spline.order_u = min(4, len(points))
    spline.use_cyclic_u = closed
    cobj = bpy.data.objects.new(name, curve_data)
    bpy.context.scene.collection.objects.link(cobj)
    bpy.ops.object.select_all(action='DESELECT')
    cobj.select_set(True)
    bpy.context.view_layer.objects.active = cobj
    bpy.ops.object.convert(target='MESH')
    obj = bpy.context.active_object
    obj.name = name
    if material is not None:
        obj.data.materials.append(material)
    smooth_obj(obj)
    box_uv(obj, uv_scale)
    return obj


def make_group(name, children, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    g = empty(name, loc=loc, rot=rot, parent=parent)
    for c in children:
        if c is not None:
            set_parent_keep(c, g)
    return g


def join_into(objs, name):
    valid = [o for o in objs if o is not None and o.type == 'MESH']
    if not valid:
        return None
    if len(valid) == 1:
        valid[0].name = name
        return valid[0]
    bpy.ops.object.select_all(action='DESELECT')
    for o in valid:
        o.select_set(True)
    bpy.context.view_layer.objects.active = valid[0]
    bpy.ops.object.join()
    res = bpy.context.active_object
    res.name = name
    return res


def gear_mesh(name, center, outer_r, inner_r, hole_r, thickness, teeth=28, spokes=5, material=None, rot=(0, 0, 0)):
    """Build a crisp watchmaking cogwheel with real involute-style teeth and spoked cutouts."""
    bm = bmesh.new()
    segs = teeth * 4
    root_r = outer_r * 0.89
    ring_out = []
    ring_in = []
    for i in range(segs):
        a = 2.0 * math.pi * i / segs
        phase = i % 4
        r = outer_r if phase in (1, 2) else root_r
        # Slight bevel tapering on tooth tips
        if phase == 1:
            a += (2.0 * math.pi / segs) * 0.14
        elif phase == 2:
            a -= (2.0 * math.pi / segs) * 0.14
        ring_out.append((r * math.cos(a), r * math.sin(a)))
        ring_in.append((inner_r * math.cos(a), inner_r * math.sin(a)))

    hz = thickness * 0.5
    v_ob = [bm.verts.new((x, y, -hz)) for x, y in ring_out]
    v_ot = [bm.verts.new((x, y, hz)) for x, y in ring_out]
    v_ib = [bm.verts.new((x, y, -hz)) for x, y in ring_in]
    v_it = [bm.verts.new((x, y, hz)) for x, y in ring_in]
    for i in range(segs):
        j = (i + 1) % segs
        bm.faces.new([v_ob[i], v_ob[j], v_ot[j], v_ot[i]])
        bm.faces.new([v_ib[j], v_ib[i], v_it[i], v_it[j]])
        bm.faces.new([v_it[i], v_it[j], v_ot[j], v_ot[i]])
        bm.faces.new([v_ib[j], v_ib[i], v_ob[i], v_ob[j]])

    # Center hub ring
    h_segs = 24
    v_hb = [bm.verts.new((hole_r * math.cos(2 * math.pi * i / h_segs), hole_r * math.sin(2 * math.pi * i / h_segs), -hz)) for i in range(h_segs)]
    v_ht = [bm.verts.new((hole_r * math.cos(2 * math.pi * i / h_segs), hole_r * math.sin(2 * math.pi * i / h_segs), hz)) for i in range(h_segs)]
    hub_out = hole_r + (inner_r - hole_r) * 0.25
    v_hub_b = [bm.verts.new((hub_out * math.cos(2 * math.pi * i / h_segs), hub_out * math.sin(2 * math.pi * i / h_segs), -hz)) for i in range(h_segs)]
    v_hub_t = [bm.verts.new((hub_out * math.cos(2 * math.pi * i / h_segs), hub_out * math.sin(2 * math.pi * i / h_segs), hz)) for i in range(h_segs)]
    for i in range(h_segs):
        j = (i + 1) % h_segs
        bm.faces.new([v_hb[j], v_hb[i], v_ht[i], v_ht[j]])
        bm.faces.new([v_hub_b[i], v_hub_b[j], v_hub_t[j], v_hub_t[i]])
        bm.faces.new([v_ht[i], v_ht[j], v_hub_t[j], v_hub_t[i]])
        bm.faces.new([v_hb[j], v_hb[i], v_hub_b[i], v_hub_b[j]])

    # Spokes
    spoke_w = outer_r * 0.095
    spoke_len = (inner_r - hub_out) + outer_r * 0.06
    spoke_mid = (inner_r + hub_out) * 0.5
    for s in range(spokes):
        ang = 2.0 * math.pi * s / spokes
        m = Matrix.Rotation(ang, 4, 'Z') @ Matrix.Translation((spoke_mid, 0, 0)) @ Matrix.Diagonal((spoke_len, spoke_w, thickness * 0.92, 1.0))
        bmesh.ops.create_cube(bm, size=1.0, matrix=m)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = from_bmesh(name, bm, material=material, loc=center, rot=rot, smooth=False, uv_scale=2.0)
    return obj


def export_glb(filepath, normalize=False):
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format='GLB',
        use_selection=False,
        export_apply=False,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials='EXPORT',
        export_cameras=False,
        export_lights=False,
        export_image_format='WEBP',
        export_image_quality=85,
    )
    size = os.path.getsize(filepath)
    print(f"EXPORTED {os.path.basename(filepath)}: {size:,} bytes")
    return size
