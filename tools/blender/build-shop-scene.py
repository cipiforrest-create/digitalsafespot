"""Digital X Shop: the exhibition scene (brand X, five category islands and their objects) for the live page and its posters.

Run:  blender -b --factory-startup --python tools/blender/build-shop-scene.py -- <repo root> <out dir> [glb|stills|frame|all]
      SAMPLES=48 (Cycles samples), PCT=100 (resolution %, PCT=30 for a framing check). CPU is fine.
Inputs:  ai-concierge-preview/media/isle-v1/isle.glb (HERO_x, ROCK_plinth, ROCK_island_1..3, lake-360.webp)
         ai-concierge-preview/media/shop-v1/backdrop-1920.webp (generated plate, reference 12a)
Visual target: tools/previews/shop/refs (01a desktop, 02a mobile, 05a X finish, 07a-11a the five objects).
Writes to <out dir>:
  shop.glb                      X, plinth, islands, objects, glass panels (Y up, metres; water at y = 0)
  shop-scene.json               cameras, the X crossing, island tops and their screen anchors for each poster
  poster-desktop.png            1920x1080, the end state of the opening sequence (the page's LCP image and fallback)
  poster-mobile.png             780x1386
  assembler-core.png            1200x900, the X core for the X Assembler
Every name the page animates is stable: SHOP_x, ISL_<id>, OBJ_<id> and their parts (see the build_* functions).
"""
import bpy, bmesh, sys, os, json, math, random
import numpy as np
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

args = sys.argv[sys.argv.index('--') + 1:]
root, out = args[:2]
what = args[2] if len(args) > 2 else 'all'
SAMPLES = int(os.environ.get('SAMPLES', '48'))
ISLE = os.path.join(root, 'ai-concierge-preview', 'media', 'isle-v1')
SHOP = os.path.join(root, 'ai-concierge-preview', 'media', 'shop-v1')
os.makedirs(out, exist_ok=True)
random.seed(7)

# Category islands (Blender: X right, Y away from the camera, Z up; the X stands at the origin).
# id, x, y, scale, source rock, yaw (degrees). Layout of reference 01a: Web upper left, AI upper right,
# Automation lower left, Growth lower centre, Content lower right.
ISLANDS = [('web', 2, 20), ('ai', 3, -35), ('automation', 1, 70), ('growth', 2, 140), ('content', 3, 200)]
# Where each island top lands on each poster (0..1 of the frame, from the top left) and its scale. The world position
# is solved from the camera, so the page's composition is set here, in screen terms, per breakpoint.
LAYOUTS = {
    'desktop': {'web': (.4, .585, .95), 'ai': (.875, .575, .92), 'automation': (.2, .8, .86), 'growth': (.47, .87, .84), 'content': (.83, .81, .86)},
    'mobile': {'web': (.8, .575, .46), 'ai': (.63, .64, .46), 'automation': (.46, .715, .46), 'growth': (.31, .8, .46), 'content': (.17, .9, .46)},
}
# The hero mark's outline in film pixels (y down), the same polygon the homepage deck extrudes.
X_OUTLINE = [(262, 88), (358, 83), (425, 172), (503, 82), (598, 90), (460, 221), (565, 350), (492, 349), (422, 262), (350, 349), (277, 349), (392, 220)]
TOP_Z = .3   # island tops stand this far above the water (times the island's scale)
OBJ_SCALE = 1.25   # objects and panels relative to their island


# ---------------------------------------------------------------- materials
def nodes(m):
    m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    return nt.nodes, nt.links, nt.nodes.new('ShaderNodeOutputMaterial')


def principled(name, color, metal=0., rough=.5, **extra):
    m = bpy.data.materials.new(name); N, L, o = nodes(m); b = N.new('ShaderNodeBsdfPrincipled')
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    for k, v in extra.items(): b.inputs[k].default_value = v
    L.new(b.outputs['BSDF'], o.inputs['Surface']); return m


def emission(name, strength, color=(1, 1, 1)):
    m = bpy.data.materials.new(name); N, L, o = nodes(m); e = N.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = (*color, 1); e.inputs['Strength'].default_value = strength
    L.new(e.outputs['Emission'], o.inputs['Surface']); return m


def basalt():
    """Wet dark basalt (same recipe as render-x-core.py) for the rough sides of every island."""
    m = bpy.data.materials.new('MAT_basalt'); N, L, o = nodes(m)
    b = N.new('ShaderNodeBsdfPrincipled'); tc = N.new('ShaderNodeTexCoord')
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 3.5; n1.inputs['Detail'].default_value = 12
    n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 1.2; n2.inputs['Detail'].default_value = 4
    col = N.new('ShaderNodeValToRGB'); col.color_ramp.elements[0].color = (.012, .012, .013, 1)
    col.color_ramp.elements[1].color = (.07, .07, .072, 1)
    rough = N.new('ShaderNodeMapRange'); rough.inputs['To Min'].default_value = .35; rough.inputs['To Max'].default_value = .85
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .7; bump.inputs['Distance'].default_value = .05
    L.new(tc.outputs['Object'], n1.inputs['Vector']); L.new(tc.outputs['Object'], n2.inputs['Vector'])
    L.new(n1.outputs['Fac'], col.inputs['Fac']); L.new(col.outputs['Color'], b.inputs['Base Color'])
    L.new(n2.outputs['Fac'], rough.inputs['Value']); L.new(rough.outputs['Result'], b.inputs['Roughness'])
    L.new(n1.outputs['Fac'], bump.inputs['Height']); L.new(bump.outputs['Normal'], b.inputs['Normal'])
    L.new(b.outputs['BSDF'], o.inputs['Surface']); return m


def brushed(name, color, rough, aniso):
    """Brushed metal: anisotropic highlights along the face, a light clear coat (reference 05a)."""
    return principled(name, color, 1., rough, **{'Anisotropic': aniso, 'Coat Weight': .35, 'Coat Roughness': .08})


def water(rings):
    """Near-black mirror water with soft rings around the islands (render-x-core.py recipe)."""
    m = bpy.data.materials.new('water'); N, L, o = nodes(m)
    b = N.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (.002, .002, .0025, 1)
    b.inputs['Roughness'].default_value = .03; b.inputs['IOR'].default_value = 1.33
    tc = N.new('ShaderNodeTexCoord'); fine = N.new('ShaderNodeTexNoise')
    fine.inputs['Scale'].default_value = 9; fine.inputs['Detail'].default_value = 6
    acc = N.new('ShaderNodeMath'); acc.operation = 'MULTIPLY'; acc.inputs[1].default_value = .12
    L.new(tc.outputs['Object'], fine.inputs['Vector']); L.new(fine.outputs['Fac'], acc.inputs[0]); acc = acc.outputs['Value']
    for cx, cy, r0 in rings:
        d = N.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; d.inputs[1].default_value = (cx, cy, 0)
        L.new(tc.outputs['Object'], d.inputs[0])
        f = N.new('ShaderNodeMath'); f.operation = 'MULTIPLY'; f.inputs[1].default_value = 16.0
        s = N.new('ShaderNodeMath'); s.operation = 'SINE'
        fall = N.new('ShaderNodeMapRange'); fall.inputs['From Min'].default_value = r0
        fall.inputs['From Max'].default_value = r0 + 2.0; fall.inputs['To Min'].default_value = 1; fall.inputs['To Max'].default_value = 0
        mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; add = N.new('ShaderNodeMath'); add.operation = 'ADD'
        L.new(d.outputs['Value'], f.inputs[0]); L.new(f.outputs['Value'], s.inputs[0]); L.new(d.outputs['Value'], fall.inputs['Value'])
        L.new(s.outputs['Value'], mul.inputs[0]); L.new(fall.outputs['Result'], mul.inputs[1])
        L.new(acc, add.inputs[0]); L.new(mul.outputs['Value'], add.inputs[1]); acc = add.outputs['Value']
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .2; bump.inputs['Distance'].default_value = .02
    L.new(acc, bump.inputs['Height']); L.new(bump.outputs['Normal'], b.inputs['Normal'])
    L.new(b.outputs['BSDF'], o.inputs['Surface']); return m


def materials():
    M = {}
    M['basalt'] = basalt()
    M['top'] = principled('MAT_top', (.012, .012, .013), 0., .07, **{'Coat Weight': 1., 'Coat Roughness': .03})
    M['ring'] = emission('MAT_ring', 2.6)
    M['chrome'] = brushed('MAT_chrome', (.6, .61, .63), .24, .55)      # the X's broad faces
    M['bevel'] = principled('MAT_bevel', (.9, .9, .91), 1., .05)       # its mirror-polished chamfers
    M['alu'] = brushed('MAT_alu', (.55, .56, .58), .3, .4)
    M['glass'] = principled('MAT_glass', (1, 1, 1), 0., .02, **{'Transmission Weight': 1., 'IOR': 1.45})
    M['frost'] = principled('MAT_frost', (1, 1, 1), 0., .28, **{'Transmission Weight': 1., 'IOR': 1.45})
    M['dark'] = principled('MAT_dark', (.004, .004, .005), 0., .04, **{'Coat Weight': 1.})
    M['light'] = emission('MAT_light', 6.0)
    M['edge'] = emission('MAT_edge', .55)
    M['panel'] = principled('MAT_panel', (1, 1, 1), 0., .1, **{'Transmission Weight': 1., 'IOR': 1.2})
    M['path'] = emission('MAT_path', 4.0)
    return M


# ---------------------------------------------------------------- helpers
def link(o):
    bpy.context.collection.objects.link(o); return o


def mesh_obj(name, bm, mat, parent=None):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = False
    o = link(bpy.data.objects.new(name, me)); o.data.materials.append(mat)
    if parent: o.parent = parent
    return o


def box(name, size, mat, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, bevel=0.):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    o = mesh_obj(name, bm, mat, parent); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]
    if bevel:
        mod = o.modifiers.new('bevel', 'BEVEL'); mod.width = bevel; mod.segments = 2
    return o


def cylinder(name, r, h, mat, verts=32, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, base=False):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=h)
    if base: bmesh.ops.translate(bm, vec=(0, 0, h / 2), verts=bm.verts)   # origin at the bottom (columns grow upward)
    o = mesh_obj(name, bm, mat, parent); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]
    if verts > 8:
        for p in o.data.polygons: p.use_smooth = abs(p.normal.z) < .5
    return o


def torus(name, major, minor, mat, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=48, minor_segments=6, location=loc,
                                     rotation=[math.radians(a) for a in rot])
    o = bpy.context.object; o.name = name; o.data.materials.append(mat)
    if parent: o.parent = parent; o.location = loc
    bpy.ops.object.shade_smooth(); return o


def plane(name, w, h, mat, rect=None, loc=(0, 0, 0), rot=(90, 0, 0), parent=None):
    """A flat face (facing -Y once rotated 90 degrees about X), its UVs mapped onto `rect` of the UI atlas."""
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=.5)
    bmesh.ops.scale(bm, vec=(w, h, 1), verts=bm.verts)
    uv = bm.loops.layers.uv.new('UVMap')
    for f in bm.faces:
        for lp in f.loops:
            u, v = lp.vert.co.x / w + .5, lp.vert.co.y / h + .5
            if rect: u, v = rect[0] + u * (rect[2] - rect[0]), rect[1] + v * (rect[3] - rect[1])
            lp[uv].uv = (u, v)
    o = mesh_obj(name, bm, mat, parent); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; return o


def empty(name, loc=(0, 0, 0), parent=None, rot=(0, 0, 0)):
    o = link(bpy.data.objects.new(name, None)); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]
    if parent: o.parent = parent
    return o


def world_box(o):
    pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
    return Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts))), \
        Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))


def poster_only(o):
    """Light that the page draws itself (paths, nodes, glows): in the posters, not in the GLB."""
    o['poster_only'] = True; return o


# ---------------------------------------------------------------- the UI atlas (browser, phone, tablet, photo)
ATLAS = 1024
RECT = {'browser': (0, 0, 512, 320), 'phone': (512, 0, 672, 320), 'tablet': (672, 0, 928, 336), 'photo': (0, 512, 384, 1000)}


def uv_rect(key):
    x0, y0, x1, y1 = RECT[key]; return (x0 / ATLAS, y0 / ATLAS, x1 / ATLAS, y1 / ATLAS)


def ui_atlas():
    """Abstract page layouts drawn as soft white blocks on dark glass (references 07a), plus a mountain photo (11a)."""
    a = np.zeros((ATLAS, ATLAS, 4), dtype=np.float32)

    def fill(x0, y0, x1, y1, v, alpha, r=4):
        ys, xs = np.mgrid[y0:y1, x0:x1]
        dx = np.maximum(np.maximum(x0 + r - xs, xs - (x1 - 1 - r)), 0); dy = np.maximum(np.maximum(y0 + r - ys, ys - (y1 - 1 - r)), 0)
        inside = (np.hypot(dx, dy) <= r)
        a[y0:y1, x0:x1][inside] = (v, v, v, alpha)

    def wave(x0, y0, x1, y1, phase):
        xs = np.arange(x0, x1); mid = (y0 + y1) / 2; amp = (y1 - y0) * .28
        for k, (ph, br) in enumerate(((phase, 1.), (phase + 1.7, .7))):
            ys = mid + amp * np.sin((xs - x0) / (x1 - x0) * math.tau * .9 + ph)
            for x, y in zip(xs, ys):
                for t in range(-2, 3):
                    yy = int(round(y + t))
                    if y0 <= yy < y1: a[yy, x] = np.maximum(a[yy, x], (br, br, br, br * (1 - abs(t) / 3)))

    def page(x0, y0, x1, y1, cols):
        """One layout; image rows count from the bottom (Blender), so the 'top' bar sits at high y."""
        w, h = x1 - x0, y1 - y0; pad = max(6, w // 18)
        fill(x0, y0, x1, y1, .1, .55, r=10)                                   # dark glass sheet
        fill(x0 + pad, y1 - pad - h // 22, x0 + pad + w // 3, y1 - pad, .85, .9, r=3)        # title line
        hero = (x0 + pad, y0 + int(h * .38), x1 - pad, y1 - pad - h // 12)
        fill(*hero, .55, .55, r=8); wave(hero[0] + 4, hero[1] + 4, hero[2] - 4, hero[3] - 4, x0 * .01)
        cw = (w - pad * (cols + 1)) // cols
        for c in range(cols):
            cx = x0 + pad + c * (cw + pad); fill(cx, y0 + int(h * .1), cx + cw, y0 + int(h * .32), .7, .62, r=6)

    page(*RECT['browser'], 3); page(*RECT['phone'], 1); page(*RECT['tablet'], 3)
    # The photo frame: a square crop of the shop's own backdrop plate, in monochrome.
    img = bpy.data.images.load(os.path.join(SHOP, 'backdrop-1920.webp')); w, h = img.size
    px = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)
    x0, y0, x1, y1 = RECT['photo']; tw, th = x1 - x0, y1 - y0
    sx = np.linspace(w * .68, w * .97, tw).astype(int); sy = np.linspace(h * .3, h * .98, th).astype(int)
    crop = px[sy][:, sx, :3].mean(axis=2) ** .8 * 1.6
    a[y0:y1, x0:x1, :3] = np.clip(crop, 0, 1)[..., None]; a[y0:y1, x0:x1, 3] = 1
    im = bpy.data.images.new('ui-atlas', ATLAS, ATLAS, alpha=True); im.pixels.foreach_set(a.ravel())
    im.file_format = 'PNG'; im.filepath_raw = os.path.join(out, 'ui-atlas.png'); im.save(); im.pack()
    return im


def screen_material(atlas):
    """Unlit screen content: colour and alpha from the atlas (the page swaps in its own, sharper canvas)."""
    m = bpy.data.materials.new('MAT_screen'); N, L, o = nodes(m)
    t = N.new('ShaderNodeTexImage'); t.image = atlas; t.interpolation = 'Linear'
    b = N.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (0, 0, 0, 1)
    b.inputs['Emission Strength'].default_value = 1.4; b.inputs['Roughness'].default_value = .2
    L.new(t.outputs['Color'], b.inputs['Emission Color']); L.new(t.outputs['Color'], b.inputs['Base Color'])
    L.new(t.outputs['Alpha'], b.inputs['Alpha']); L.new(b.outputs['BSDF'], o.inputs['Surface']); return m


# ---------------------------------------------------------------- islands
def carve(o, top_frac):
    """Cut the rock flat at top_frac of its height and cap the cut: material 0 basalt sides, 1 polished top."""
    me = o.data; bm = bmesh.new(); bm.from_mesh(me)
    zs = [v.co.z for v in bm.verts]; zc = min(zs) + (max(zs) - min(zs)) * top_frac
    res = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, zc), plane_no=(0, 0, 1), clear_outer=True)
    edges = [e for e in res['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
    made = bmesh.ops.holes_fill(bm, edges=edges, sides=0)['faces']
    for f in bm.faces: f.material_index = 0
    for f in made: f.material_index = 1; f.smooth = False
    bmesh.ops.triangulate(bm, faces=made)
    bm.to_mesh(me); bm.free(); return zc


def prepare_rocks(M):
    """Decimated, carved copies of the deck's three rocks and the plinth: shared meshes, one per source."""
    rocks = {}
    for name, ratio, frac in (('ROCK_island_1', .45, .72), ('ROCK_island_2', .45, .72), ('ROCK_island_3', .45, .72), ('ROCK_plinth', .3, .62)):
        o = bpy.data.objects[name]; o.location = (0, 0, 0)
        bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = o; o.select_set(True)
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        lo, hi = world_box(o); c = (lo + hi) / 2
        for v in o.data.vertices: v.co -= Vector((c.x, c.y, 0))
        d = o.modifiers.new('decimate', 'DECIMATE'); d.ratio = ratio
        bpy.ops.object.modifier_apply(modifier=d.name); o.select_set(False)
        zc = carve(o, frac)
        o.data.materials.clear(); o.data.materials.append(M['basalt']); o.data.materials.append(M['top'])
        for v in o.data.vertices: v.co.z -= zc              # the top sits at z = 0 in the mesh
        rocks[name] = o
    return rocks


def top_radius(o):
    """Radius of the polished cap (its nearest rim vertex), in world space."""
    mw = o.matrix_world; c = mw.translation; tops = [mw @ v.co for v in o.data.vertices if abs(v.co.z) < 1e-4]
    return min((Vector((p.x - c.x, p.y - c.y, 0))).length for p in tops) if tops else .6


def island(cid, src, yaw, rocks, M):
    """An island at unit scale; apply_layout() moves and scales it (r = cap radius at scale 1)."""
    rock = rocks[f'ROCK_island_{src}']
    o = link(bpy.data.objects.new(f'ISL_{cid}', rock.data)); o.rotation_euler = (0, 0, math.radians(yaw))
    bpy.context.view_layer.update(); r = top_radius(o)
    ring = torus(f'ISL_{cid}_ring', r * .93, .008, M['ring'], loc=(0, 0, .004)); ring.parent = o; ring.location = (0, 0, .004)
    return o, r


# ---------------------------------------------------------------- the five objects (origin = island top centre)
def obj_web(parent, M, atlas_mat):
    """07a: three fanned glass browser panes, a tablet and a phone showing the same layout."""
    g = empty('OBJ_web', parent=parent)
    for i in range(3):
        pane = empty(f'OBJ_web_pane_{i}', loc=(-.34 + i * .15, .16 - i * .16, .62 - i * .1), rot=(0, 0, -16), parent=g)
        box(f'OBJ_web_pane_{i}_glass', (.86, .016, .54), M['frost'], parent=pane, bevel=.006)
        box(f'OBJ_web_pane_{i}_bar', (.86, .02, .055), M['alu'], loc=(0, 0, .3), parent=pane, bevel=.006)
        plane(f'OBJ_web_pane_{i}_screen', .82, .5, atlas_mat, uv_rect('browser'), loc=(0, -.01, -.01), parent=pane)
    tab = empty('OBJ_web_tablet', loc=(.46, -.12, .36), rot=(0, 0, -8), parent=g)
    box('OBJ_web_tablet_body', (.42, .022, .56), M['alu'], parent=tab, bevel=.012)
    plane('OBJ_web_tablet_screen', .38, .52, atlas_mat, uv_rect('tablet'), loc=(0, -.013, 0), parent=tab)
    ph = empty('OBJ_web_phone', loc=(.2, -.3, .25), rot=(0, 0, -6), parent=g)
    box('OBJ_web_phone_body', (.17, .016, .34), M['alu'], parent=ph, bevel=.01)
    plane('OBJ_web_phone_screen', .15, .31, atlas_mat, uv_rect('phone'), loc=(0, -.009, 0), parent=ph)
    return g


def obj_ai(parent, M):
    """08a: a chrome sphere cut into tilted bands over a dark core full of light nodes, on a ring cradle."""
    g = empty('OBJ_ai', parent=parent)
    torus('OBJ_ai_cradle', .46, .016, M['alu'], loc=(0, 0, .12), rot=(10, 0, 0)).parent = g
    bpy.data.objects['OBJ_ai_cradle'].location = (0, 0, .12)
    orb = empty('OBJ_ai_orb', loc=(0, 0, .56), rot=(0, 14, 0), parent=g)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=.36); core = bpy.context.object
    core.name = 'OBJ_ai_core'; core.data.materials.append(M['dark']); bpy.ops.object.shade_smooth(); core.parent = orb; core.location = (0, 0, 0)
    cuts = [-.44, -.27, -.12, .02, .17, .44]; gap = .035
    for i in range(len(cuts) - 1):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=.44); s = bpy.context.object
        bm = bmesh.new(); bm.from_mesh(s.data)
        lo_cut, hi_cut = cuts[i] + (gap / 2 if i else 0), cuts[i + 1] - (gap / 2 if i < len(cuts) - 2 else 0)
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, hi_cut), plane_no=(0, 0, 1), clear_outer=True)
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, lo_cut), plane_no=(0, 0, -1), clear_outer=True)
        bm.to_mesh(s.data); bm.free()
        sol = s.modifiers.new('solid', 'SOLIDIFY'); sol.thickness = .018; sol.offset = -1
        s.name = f'OBJ_ai_band_{i}'; s.data.materials.append(M['bevel']); bpy.ops.object.shade_smooth()
        s.parent = orb; s.location = (0, 0, 0)
    # Light nodes inside the gaps (the page draws its own, instanced, and lights them in sequence).
    for k in range(70):
        th = random.uniform(0, math.tau); z = random.choice(cuts[1:-1]) + random.uniform(-.012, .012)
        r = math.sqrt(max(.37 ** 2 - z * z, .01)); size = random.choice((.006, .008, .012))
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=size, location=(r * math.cos(th), r * math.sin(th), z))
        n = bpy.context.object; n.data.materials.append(M['light']); n.parent = orb; poster_only(n)
    return g


def obj_automation(parent, M):
    """09a: four glass cubes on a rising diagonal, joined by machined joints, a light tube running through them."""
    g = empty('OBJ_automation', parent=parent)
    pts = [(-.42, 0, .17), (-.14, .02, .45), (.13, .04, .74), (.4, .06, 1.02)]
    for i, p in enumerate(pts):
        c = empty(f'OBJ_automation_cube_{i}', loc=p, rot=(0, 45 if i == 2 else 0, 0), parent=g)
        box(f'OBJ_automation_cube_{i}_glass', (.3, .3, .3), M['glass'], parent=c, bevel=.004)
        bpy.ops.mesh.primitive_cube_add(size=.302); fr = bpy.context.object; fr.name = f'OBJ_automation_cube_{i}_frame'
        w = fr.modifiers.new('wire', 'WIREFRAME'); w.thickness = .014; w.use_even_offset = True
        fr.data.materials.append(M['alu']); fr.parent = c; fr.location = (0, 0, 0)
    for i in range(3):
        a, b = Vector(pts[i]), Vector(pts[i + 1]); mid = (a + b) / 2; d = b - a
        j = cylinder(f'OBJ_automation_joint_{i}', .034, d.length * .42, M['alu'], verts=16, loc=mid, parent=g)
        j.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    cd = bpy.data.curves.new('auto_tube', 'CURVE'); cd.dimensions = '3D'; sp = cd.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for bp, p in zip(sp.bezier_points, pts): bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    cd.bevel_depth = .011; tube = link(bpy.data.objects.new('OBJ_automation_tube', cd)); tube.data.materials.append(M['light'])
    tube.parent = g; poster_only(tube)
    return g


def obj_growth(parent, M):
    """10a: five hexagonal crystal columns rising left to right, a light core in the tallest."""
    g = empty('OBJ_growth', parent=parent)
    heights = (.26, .4, .56, .74, 1.0)
    for i, h in enumerate(heights):
        cylinder(f'OBJ_growth_col_{i}', .1, h, M['glass'], verts=6, loc=(-.44 + i * .22, -.02 * i, 0), rot=(0, 0, 30), parent=g, base=True)
    cylinder('OBJ_growth_core', .022, .96, M['light'], verts=8, loc=(.44, -.08, .02), parent=g, base=True)
    return g


def obj_content(parent, M, atlas_mat):
    """11a: five frames fanned like an exhibition: a photo, a serif A, a play mark, a waveform and a blank."""
    g = empty('OBJ_content', parent=parent)
    W, H = .46, .58
    for i in range(5):
        f = empty(f'OBJ_content_frame_{i}', loc=(-.42 + i * .05, -.02 * i, .06), rot=(0, 0, -50 + i * 20), parent=g)
        box(f'OBJ_content_frame_{i}_glass', (W, .012, H), M['frost'], loc=(W / 2, 0, H / 2), parent=f, bevel=.004)
        box(f'OBJ_content_frame_{i}_edge', (.008, .016, H), M['alu'], loc=(W, 0, H / 2), parent=f)
        if i == 0: plane('OBJ_content_photo', W - .04, H - .04, atlas_mat, uv_rect('photo'), loc=(W / 2, -.008, H / 2), parent=f)
        if i == 1:
            fd = bpy.data.curves.new('A', 'FONT'); fd.body = 'A'; fd.size = .5; fd.extrude = .012; fd.align_x = 'CENTER'
            font = 'C:/Windows/Fonts/georgia.ttf'
            if os.path.exists(font): fd.font = bpy.data.fonts.load(font)
            t = link(bpy.data.objects.new('OBJ_content_A', fd)); t.rotation_euler = (math.radians(90), 0, 0)
            bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = t; t.select_set(True); bpy.ops.object.convert(target='MESH'); t.select_set(False)
            t.data.materials.append(M['alu']); t.parent = f; t.location = (W / 2, -.02, .13)
        if i == 2:
            bm = bmesh.new(); vs = [bm.verts.new(p) for p in ((-.06, 0, -.075), (.08, 0, 0), (-.06, 0, .075))]; bm.faces.new(vs)
            o = mesh_obj('OBJ_content_play', bm, M['bevel'], f); o.location = (W / 2, -.014, H / 2)
            sol = o.modifiers.new('solid', 'SOLIDIFY'); sol.thickness = .014
        if i == 3:
            for k in range(13):
                h = .03 + .17 * math.exp(-((k - 6) / 3.2) ** 2) * (.6 + .4 * math.sin(k * 2.3) ** 2)
                box(f'OBJ_content_wave_{k}', (.012, .006, h), M['light'], loc=(W / 2 - .15 + k * .025, -.01, H / 2), parent=f)
    return g


def panel(cid, parent, M, r):
    """01b: a tall frosted display panel behind the object, edged with a hairline of light."""
    p = empty(f'PANEL_{cid}', loc=(0, r * .72, 0), parent=parent)
    w, h = .8, 1.05
    box(f'PANEL_{cid}_glass', (w, .02, h), M['panel'], loc=(0, 0, h / 2 + .02), parent=p, bevel=.006)
    for n, (sx, sz, lx, lz) in enumerate(((w, .008, 0, h + .02), (w, .008, 0, .02), (.008, h, -w / 2, h / 2 + .02), (.008, h, w / 2, h / 2 + .02))):
        box(f'PANEL_{cid}_edge_{n}', (max(sx, .005) if sx > .01 else .005, .022, max(sz, .005) if sz > .01 else .005), M['edge'], loc=(lx, 0, lz), parent=p)
    return p


# ---------------------------------------------------------------- scene assembly
def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(ISLE, 'isle.glb'))
    keep = {'HERO_x', 'ROCK_plinth', 'ROCK_island_1', 'ROCK_island_2', 'ROCK_island_3'}
    for o in list(bpy.data.objects):
        if o.name not in keep: bpy.data.objects.remove(o, do_unlink=True)
    M = materials(); atlas = ui_atlas(); atlas_mat = screen_material(atlas)
    rocks = prepare_rocks(M)
    # Plinth: the carved rock, its polished top at z = .36, a ring of light around it.
    plinth = rocks['ROCK_plinth']; plinth.name = 'SHOP_plinth'; plinth.scale = (1.0, 1.08, 1.0); plinth.location = (0, .2, .36)
    bpy.context.view_layer.update(); pr = top_radius(plinth)
    ring = torus('SHOP_plinth_ring', pr * .95, .014, M['ring'], loc=(0, 0, .004)); ring.parent = plinth; ring.location = (0, 0, .004)
    # The brand X: the hero mark's silhouette (X_OUTLINE in concierge/client/deck.ts), extruded solid, 4 m wide,
    # bevelled with mirror chamfers (material slot 1), standing on the plinth top.
    bpy.data.objects.remove(bpy.data.objects['HERO_x'], do_unlink=True)
    k = 4.0 / (598 - 262); depth = .9
    bm = bmesh.new(); vs = [bm.verts.new(((px - 430) * k, -depth / 2, -(py - 220) * k)) for px, py in X_OUTLINE]
    f = bm.faces.new(vs); bmesh.ops.recalc_face_normals(bm, faces=[f])
    if f.normal.y > 0: f.normal_flip()
    ext = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, depth, 0), verts=[v for v in ext['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bmesh.ops.triangulate(bm, faces=[g for g in bm.faces if len(g.verts) > 4])
    x = mesh_obj('SHOP_x', bm, M['chrome']); x.data.materials.append(M['bevel'])
    bev = x.modifiers.new('bevel', 'BEVEL'); bev.width = .05; bev.segments = 3; bev.limit_method = 'ANGLE'; bev.material = 1
    bpy.context.view_layer.update(); print('XDIM', tuple(round(v, 3) for v in x.dimensions))
    x.location = (0, .1, .36 - min(v.co.z for v in x.data.vertices) - .03)
    # Light at the crossing (reference 05a's seam): a small glow the page replaces with its own sprite.
    bpy.context.view_layer.update(); xl, xh = world_box(x)
    crossing = Vector((0, xl.y - .02, x.location.z + .02))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.05, location=crossing); poster_only(bpy.context.object).data.materials.append(emission('spark', 30))
    # Islands, objects, panels.
    builders = {'web': lambda p: obj_web(p, M, atlas_mat), 'ai': lambda p: obj_ai(p, M), 'automation': lambda p: obj_automation(p, M),
                'growth': lambda p: obj_growth(p, M), 'content': lambda p: obj_content(p, M, atlas_mat)}
    islands = {}
    for cid, src, yaw in ISLANDS:
        isl, r = island(cid, src, yaw, rocks, M)
        holder = empty(f'HOLD_{cid}')                       # objects face the camera: no yaw here
        builders[cid](holder); panel(cid, holder, M, r)
        islands[cid] = (isl, holder, r)
    for n in ('ROCK_island_1', 'ROCK_island_2', 'ROCK_island_3'): bpy.data.objects.remove(rocks[n], do_unlink=True)
    bpy.context.view_layer.update()
    return M, x, crossing, islands


def ray_to_plane(cam, u, v, z):
    """The world point at height z seen at (u, v) of the frame (0..1 from the top left), lens shift included."""
    bpy.context.view_layer.update(); f = cam.data.view_frame(scene=bpy.context.scene)   # tr, br, bl, tl (camera space)
    tr, br, bl, tl = f; top = tl.lerp(tr, u); bottom = bl.lerp(br, u); p = cam.matrix_world @ top.lerp(bottom, v)
    o = cam.matrix_world.translation; d = p - o; t = (z - o.z) / d.z; return o + d * t


def use_frame(key):
    """The scene resolution decides the camera frame (view_frame, world_to_camera_view): set it before any solve."""
    sc = bpy.context.scene; sc.render.resolution_x, sc.render.resolution_y = CAMERAS[key][3]; bpy.context.view_layer.update()


def apply_layout(key, cam, crossing, islands, M):
    """Place the islands where LAYOUTS[key] puts them on this camera's frame and redraw the poster light paths."""
    use_frame(key); tops = {}
    for cid, (u, v, s) in LAYOUTS[key].items():
        isl, holder, r = islands[cid]; z = TOP_Z * s; p = ray_to_plane(cam, u, v, z)
        isl.scale = (s, s, s); isl.location = (p.x, p.y, z); holder.scale = (s * OBJ_SCALE,) * 3; holder.location = (p.x, p.y, z + .004 * s)
        tops[cid] = (Vector((p.x, p.y, z)), r * s, s)
    bpy.context.view_layer.update()
    for o in [o for o in bpy.data.objects if o.name.startswith('path_')]: bpy.data.objects.remove(o, do_unlink=True)
    for cid, (top, r, s) in tops.items():
        cd = bpy.data.curves.new(f'path_{cid}', 'CURVE'); cd.dimensions = '3D'; sp = cd.splines.new('BEZIER'); sp.bezier_points.add(1)
        for bp in sp.bezier_points: bp.handle_left_type = bp.handle_right_type = 'FREE'
        a, b = crossing, top + Vector((0, 0, .02)); mid = (a + b) / 2; mid.z = max(.18, b.z + .1)
        sp.bezier_points[0].co = a; sp.bezier_points[1].co = b
        sp.bezier_points[0].handle_right = a.lerp(mid, .75); sp.bezier_points[1].handle_left = b.lerp(mid, .7)
        sp.bezier_points[0].handle_left = a; sp.bezier_points[1].handle_right = b
        cd.bevel_depth = .0055; cd.bevel_resolution = 2; o = link(bpy.data.objects.new(f'path_{cid}', cd)); o.data.materials.append(M['path']); poster_only(o)
    return tops


def environment(M, tops):
    bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 50, 0)); w = bpy.context.object; w.name = 'water'; poster_only(w)
    w.data.materials.append(water([(0, .2, 2.7)] + [(t.x, t.y, r * 1.05) for t, r, s in tops.values()]))
    # The plate as a far wall: its horizon (60.5% down the image) on the water line.
    width = 230; h = width * 822 / 1914; y = 110
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, y, .605 * h - h / 2), rotation=(math.radians(90), 0, 0))
    p = bpy.context.object; p.scale = (width, h, 1); p.name = 'backdrop'; poster_only(p)
    m = bpy.data.materials.new('backdrop'); N, L, o = nodes(m); t = N.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(os.path.join(SHOP, 'backdrop-1920.webp')); e = N.new('ShaderNodeEmission'); e.inputs['Strength'].default_value = 1.0
    L.new(t.outputs['Color'], e.inputs['Color']); L.new(e.outputs['Emission'], o.inputs['Surface']); p.data.materials.append(m)
    p.visible_shadow = False; p.visible_diffuse = False
    wd = bpy.data.worlds.new('lake'); bpy.context.scene.world = wd; wd.use_nodes = True
    env = wd.node_tree.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(ISLE, 'lake-360.webp'))
    bg = wd.node_tree.nodes['Background']; bg.inputs['Strength'].default_value = .65; wd.node_tree.links.new(env.outputs['Color'], bg.inputs['Color'])
    light('moon', 'SUN', (6, 30, 9), 1.2, 1.0, (0, 0, 0))
    light('key', 'AREA', (-7, -8, 7), 260, 6, (0, 0, 1.6), glossy=False)
    light('face', 'AREA', (1.5, -6, 3.4), 320, 3.2, (0, 0, 2.2))        # the broad sheen across the X's faces
    light('sheen', 'AREA', (0, -4.5, 7.5), 650, 6, (0, 0, 1.8))         # 05a: a soft gradient from the top of each face
    light('base', 'AREA', (0, -4.2, 1.4), 260, 4, (0, .2, .5))  # a soft sheen on the lower arms and the plinth top
    light('rimL', 'SPOT', (-4.5, 3, 4), 900, .05, (0, 0, 2.2)); light('rimR', 'SPOT', (4.5, 3, 4), 900, .05, (0, 0, 2.2))
    for cid, (t, r, s) in tops.items():
        light(f'over_{cid}', 'POINT', (t.x, t.y - .9, t.z + 1.5), 45, .3, (t.x, t.y, t.z), glossy=False).name = f'over_{cid}'


def light(name, kind, loc, energy, size, target=(0, 0, 0), glossy=True):
    d = bpy.data.lights.new(name, kind); d.energy = energy
    if kind == 'AREA': d.size = size
    elif kind == 'SUN': d.angle = math.radians(size)
    else: d.shadow_soft_size = size
    if kind == 'SPOT': d.spot_size = math.radians(32); d.spot_blend = .6
    o = link(bpy.data.objects.new(name, d)); o.location = loc; o.visible_glossy = glossy
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o


# Poster cameras: location, target, lens (mm), resolution. Desktop keeps the left ~38% calm for the headline.
# Frontal cameras; shift (fraction of the frame) moves the picture so the X sits right of the headline (desktop).
CAMERAS = {
    'desktop': ((0, -12.4, 2.05), (0, 0, 1.85), 32, (1920, 1080), (-.12, 0)),
    'mobile': ((0, -8.2, 2.5), (0, 0, 2.05), 26, (780, 1386), (0, -.15)),
    'assembler': ((0, -9.6, 2.05), (0, 0, 1.95), 42, (1200, 900), (0, 0)),
}


def camera(key):
    loc, target, lens, (w, h), (sx, sy) = CAMERAS[key]
    cd = bpy.data.cameras.new(key); cd.lens = lens; cd.sensor_fit = 'AUTO'; cd.shift_x = sx; cd.shift_y = sy
    cam = link(bpy.data.objects.new('cam_' + key, cd)); cam.location = loc
    cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc = bpy.context.scene; sc.camera = cam; sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.resolution_percentage = int(os.environ.get('PCT', '100'))
    return cam


def render_setup():
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True; sc.cycles.adaptive_threshold = .03
    sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False
    sc.cycles.max_bounces = 8; sc.cycles.transmission_bounces = 8; sc.cycles.glossy_bounces = 4
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'; sc.view_settings.exposure = .55
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'


def to_three(v):
    return [round(v.x, 4), round(v.z, 4), round(-v.y, 4)]


def project(cam, p):
    v = world_to_camera_view(bpy.context.scene, cam, Vector(p)); return [round(v.x, 4), round(1 - v.y, 4)]


def camera_info(key):
    loc, target, lens, (w, h), (sx, sy) = CAMERAS[key]
    fov_y = 2 * math.atan(18 / lens) if h > w else 2 * math.atan(18 / lens * h / w)
    # Shift in Blender is a fraction of the larger frame side; the page applies it to its projection matrix.
    big = max(w, h); return {'position': to_three(Vector(loc)), 'target': to_three(Vector(target)), 'fovY': round(math.degrees(fov_y), 3),
                             'size': [w, h], 'shift': [round(sx * big / w, 4), round(sy * big / h, 4)]}


def record(info, key, cam, crossing, tops):
    bpy.context.scene.render.resolution_percentage = 100; use_frame(key)
    info['cameras'][key] = camera_info(key)
    info['anchors'][key] = {'crossing': project(cam, crossing), **{cid: project(cam, t + Vector((0, 0, .02))) for cid, (t, r, s) in tops.items()}}
    if key in LAYOUTS: info['layouts'][key] = {cid: {'top': to_three(t), 'scale': s, 'r': round(r, 4)} for cid, (t, r, s) in tops.items()}


def export_glb():
    bpy.ops.object.select_all(action='DESELECT')
    for o in bpy.data.objects:
        if o.type in ('MESH', 'EMPTY', 'CURVE') and not o.get('poster_only') and o.name not in ('water', 'backdrop'):
            o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(out, 'shop.glb'), export_format='GLB', use_selection=True, export_apply=True,
                              export_yup=True, export_cameras=False, export_lights=False, export_extras=False,
                              export_image_format='WEBP', export_materials='EXPORT')
    print('GLB', os.path.getsize(os.path.join(out, 'shop.glb')) // 1024, 'KB')


if __name__ == '__main__':
    M, x, crossing, islands = build()
    info = {'water': 0, 'crossing': to_three(crossing), 'cameras': {}, 'anchors': {}, 'layouts': {}}
    cams = {key: camera(key) for key in CAMERAS}
    layout = {key: apply_layout(key, cams[key], crossing, islands, M) for key in LAYOUTS}   # solve both layouts
    for key in LAYOUTS: apply_layout(key, cams[key], crossing, islands, M); record(info, key, cams[key], crossing, layout[key])
    tops = apply_layout('desktop', cams['desktop'], crossing, islands, M)                  # the GLB keeps desktop
    record(info, 'assembler', cams['assembler'], crossing, tops)
    json.dump(info, open(os.path.join(out, 'shop-scene.json'), 'w'), indent=1); print('SCENE', json.dumps(info['anchors']))
    if what in ('glb', 'all'): export_glb()
    environment(M, tops); render_setup()
    shots = {'frame': ['desktop'], 'frame-mobile': ['mobile'], 'stills': ['desktop', 'mobile', 'assembler'], 'all': ['desktop', 'mobile', 'assembler']}.get(what, [])
    if what.startswith('frame'): bpy.context.scene.cycles.samples = min(SAMPLES, 12)
    for key in shots:
        bpy.context.scene.camera = cams[key]; sc = bpy.context.scene
        sc.render.resolution_x, sc.render.resolution_y = CAMERAS[key][3]; sc.render.resolution_percentage = int(os.environ.get('PCT', '100'))
        if key in LAYOUTS:
            for cid, (t, r, s) in apply_layout(key, cams[key], crossing, islands, M).items():
                lamp = bpy.data.objects.get(f'over_{cid}')
                if lamp: lamp.location = (t.x, t.y - .9, t.z + 1.5)
        hide = key == 'assembler'                                      # the core alone, without islands
        for o in bpy.data.objects:                                     # phones: the DOM cards replace the glass panels
            if o.name.startswith('PANEL_') or (o.parent and o.parent.name.startswith('PANEL_')): o.hide_render = key == 'mobile'
        for o in bpy.data.objects:
            panelish = o.name.startswith('PANEL_') or (o.parent and o.parent.name.startswith('PANEL_'))
            if panelish: o.hide_render = hide or key == 'mobile'; continue
            if o.name.startswith(('ISL_', 'HOLD_', 'path_', 'over_')) or (o.parent and o.parent.name.startswith(('HOLD_', 'OBJ_', 'ISL_'))):
                o.hide_render = hide
        sc.render.filepath = os.path.join(out, f'poster-{key}.png' if key != 'assembler' else 'assembler-core.png')
        bpy.ops.render.render(write_still=True); print('RENDERED', key)
