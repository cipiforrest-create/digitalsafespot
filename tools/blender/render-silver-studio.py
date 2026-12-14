"""Silver Studio assets: the steel X, one glass tile, the studio light for reflections and the backdrop.

Run:  blender -b --python tools/blender/render-silver-studio.py -- <out dir> [glb|env|brushed|backdrop|all]
      (SAMPLES=64 by default for the backdrop; Cycles, GPU when there is one.)
Writes to <out dir>:
  studio.glb               STUDIO_x  the X sculpture (chamfered, flat ends), 4.2 m tall, crossing at the origin
                           STUDIO_tile  a 1 x 1 m tile, 0.14 m deep, small bevel. Materials: face_front (UV = position,
                           so neighbouring tiles join into one page), face_back (UV mirrored in x, read after a half
                           turn about Y), edge (the silver sides)
  studio-env.webp          1024 x 512 equirectangular studio: soft top light, cold blue strips, a faint warm kicker
  studio-brushed.webp      512 x 512 brushed-metal roughness (streaks run along x)
  studio-backdrop-1920.webp / -1080.webp   dark studio, haze and two light shafts (no floor ring, no X: those are 3D)
"""
import bpy, bmesh, sys, os, math
from mathutils import Vector, Matrix

args = sys.argv[sys.argv.index('--') + 1:]
out = args[0]
what = args[1] if len(args) > 1 else 'all'
SAMPLES = int(os.environ.get('SAMPLES', '64'))
os.makedirs(out, exist_ok=True)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def cycles(w, h, samples):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = samples
    s.cycles.use_denoising = True
    try:
        prefs = bpy.context.preferences.addons['cycles'].preferences
        for kind in ('OPTIX', 'CUDA', 'HIP', 'ONEAPI', 'METAL'):
            try:
                prefs.compute_device_type = kind
                prefs.get_devices()
                if any(d.type == kind for d in prefs.devices):
                    for d in prefs.devices: d.use = True
                    s.cycles.device = 'GPU'
                    break
            except TypeError:
                continue
    except Exception:
        pass
    s.render.resolution_x, s.render.resolution_y = w, h
    s.render.resolution_percentage = 100
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    return s


def save_webp(path, quality=86):
    s = bpy.context.scene
    s.render.image_settings.file_format = 'WEBP'
    s.render.image_settings.quality = quality
    s.render.image_settings.color_mode = 'RGB'
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)


def emission(name, color, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*color, 1); e.inputs[1].default_value = strength
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0])
    return m


def plane(name, size, loc, rot, mat):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = (size[0], size[1], 1)
    o.data.materials.append(mat)
    return o


# ---------------------------------------------------------------- models
def build_x():
    # Two bars crossing at the origin, unioned, then cut flat at top and bottom like a typeset X.
    H, W, D, ANG = 4.2, .62, .5, math.radians(31)
    bars = []
    for s in (1, -1):
        bpy.ops.mesh.primitive_cube_add(size=1)
        b = bpy.context.object; b.scale = (W, H / math.cos(ANG) + 1.2, D); b.rotation_euler = (0, 0, s * ANG)
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
        bars.append(b)
    a, b = bars
    m = a.modifiers.new('u', 'BOOLEAN'); m.operation = 'UNION'; m.object = b; m.solver = 'EXACT'
    bpy.context.view_layer.objects.active = a; bpy.ops.object.modifier_apply(modifier='u')
    bpy.data.objects.remove(b)
    bpy.ops.mesh.primitive_cube_add(size=1); cut = bpy.context.object; cut.scale = (H * 2, H, D * 2)
    bpy.ops.object.transform_apply(scale=True)
    m = a.modifiers.new('i', 'BOOLEAN'); m.operation = 'INTERSECT'; m.object = cut; m.solver = 'EXACT'
    bpy.context.view_layer.objects.active = a; bpy.ops.object.modifier_apply(modifier='i')
    bpy.data.objects.remove(cut)
    # A wide single-segment chamfer gives the faceted, machined edges of the reference.
    bv = a.modifiers.new('b', 'BEVEL'); bv.width = .085; bv.segments = 1; bv.limit_method = 'ANGLE'; bv.angle_limit = math.radians(40)
    bpy.context.view_layer.objects.active = a; bpy.ops.object.modifier_apply(modifier='b')
    a.name = 'STUDIO_x'; a.data.name = 'STUDIO_x'
    for p in a.data.polygons: p.use_smooth = False
    # Planar UVs from the front, so the brushed-roughness texture streaks across the faces at one scale.
    bm = bmesh.new(); bm.from_mesh(a.data); uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        for l in f.loops: l[uv].uv = (l.vert.co.x / 2.4 + .5, l.vert.co.y / 2.4 + .5 + l.vert.co.z * .2)
    bm.to_mesh(a.data); bm.free()
    steel = bpy.data.materials.new('steel'); steel.use_nodes = True
    bsdf = steel.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (.62, .64, .68, 1); bsdf.inputs['Metallic'].default_value = 1; bsdf.inputs['Roughness'].default_value = .3
    a.data.materials.append(steel)
    return a


def build_tile():
    bpy.ops.mesh.primitive_cube_add(size=1)
    t = bpy.context.object; t.scale = (1, 1, .14); bpy.ops.object.transform_apply(scale=True)
    bv = t.modifiers.new('b', 'BEVEL'); bv.width = .045; bv.segments = 3
    bpy.context.view_layer.objects.active = t; bpy.ops.object.modifier_apply(modifier='b')
    t.name = 'STUDIO_tile'; t.data.name = 'STUDIO_tile'
    mats = []
    for name, col, metal, rough in (('face_front', (1, 1, 1), 0, .2), ('face_back', (1, 1, 1), 0, .2), ('edge', (.8, .82, .86), 1, .22)):
        m = bpy.data.materials.new(name); m.use_nodes = True
        p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (*col, 1)
        p.inputs['Metallic'].default_value = metal; p.inputs['Roughness'].default_value = rough
        t.data.materials.append(m); mats.append(m)
    bm = bmesh.new(); bm.from_mesh(t.data)
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal
        # Bevel faces that lean toward the front or back carry the page too, so assembled tiles join without seams.
        f.material_index = 0 if n.z > .15 else 1 if n.z < -.15 else 2
        f.smooth = f.material_index == 2
        for l in f.loops:
            x, y = l.vert.co.x, l.vert.co.y
            # Planar UVs from position: a page of tiles reads as one image. The back is read after a half turn about Y.
            l[uv].uv = (x + .5, y + .5) if f.material_index != 1 else (.5 - x, y + .5)
    bm.to_mesh(t.data); bm.free()
    return t


def export_glb():
    reset()
    x = build_x(); t = build_tile(); t.location.x = 4
    for o in bpy.context.scene.objects: o.select_set(o.name in ('STUDIO_x', 'STUDIO_tile'))
    t.location.x = 0
    bpy.ops.export_scene.gltf(filepath=os.path.join(out, 'studio.glb'), export_format='GLB', use_selection=True,
                              export_apply=True, export_yup=True, export_materials='EXPORT', export_normals=True)
    print('studio.glb written')


# ---------------------------------------------------------------- studio light (equirect)
def render_env():
    reset(); s = cycles(1024, 512, 48)
    s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True
    s.world.node_tree.nodes['Background'].inputs[0].default_value = (.004, .005, .007, 1)
    bpy.ops.object.camera_add(location=(0, 0, 0), rotation=(math.pi / 2, 0, 0))
    cam = bpy.context.object; cam.data.type = 'PANO'
    try: cam.data.panorama_type = 'EQUIRECTANGULAR'
    except AttributeError: cam.data.cycles.panorama_type = 'EQUIRECTANGULAR'
    s.camera = cam
    # Rotating a plane a quarter turn about Y stands it up: its local x becomes height.
    plane('top', (3.2, 1.6), (0, 1, 7), (0, 0, 0), emission('top', (.95, .97, 1), 2.4))
    plane('blueR', (6, .9), (7, 2, 1.2), (0, math.radians(-90), 0), emission('blue', (.25, .55, 1), 2.6))
    plane('blueL', (6, .7), (-7, -1, 1.2), (0, math.radians(90), 0), emission('blue2', (.4, .65, 1), 1.6))
    plane('warm', (5, .8), (-2, 8, .2), (math.radians(90), 0, 0), emission('warm', (1, .72, .45), .9))
    plane('rimB', (10, .35), (0, -8, 3.2), (math.radians(-90), 0, 0), emission('rim', (.75, .88, 1), 2))
    plane('floor', (30, 30), (0, 0, -2.5), (0, 0, 0), emission('floor', (.004, .005, .007), 1))
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'
    save_webp(os.path.join(out, 'studio-env.webp'), 90)


# ---------------------------------------------------------------- brushed roughness
def render_brushed():
    reset(); s = cycles(512, 512, 8); s.cycles.use_denoising = False
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'
    bpy.ops.object.camera_add(location=(0, 0, 2)); cam = bpy.context.object
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 1; s.camera = cam
    m = bpy.data.materials.new('brush'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2, 260, 1)
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 6; nz.inputs['Detail'].default_value = 8
    ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = .3; ramp.color_ramp.elements[0].color = (.18, .18, .18, 1)
    ramp.color_ramp.elements[1].position = .72; ramp.color_ramp.elements[1].color = (.52, .52, .52, 1)
    em = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial')
    L = nt.links.new; L(tc.outputs['Generated'], mp.inputs[0]); L(mp.outputs[0], nz.inputs[0]); L(nz.outputs['Fac'], ramp.inputs[0])
    L(ramp.outputs[0], em.inputs[0]); L(em.outputs[0], o.inputs[0])
    plane('p', (1, 1), (0, 0, 0), (0, 0, math.pi / 2), m)
    save_webp(os.path.join(out, 'studio-brushed.webp'), 90)


# ---------------------------------------------------------------- backdrop
def render_backdrop():
    reset(); s = cycles(1920, 1080, SAMPLES)
    s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True
    s.world.node_tree.nodes['Background'].inputs[0].default_value = (.003, .004, .006, 1)
    bpy.ops.object.camera_add(location=(0, -14, .9), rotation=(math.radians(88), 0, 0))
    cam = bpy.context.object; cam.data.lens = 34; s.camera = cam
    # Back wall with soft vertical panels, a glossy floor that catches the shafts.
    wall = bpy.data.materials.new('wall'); wall.use_nodes = True
    p = wall.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (.03, .035, .045, 1); p.inputs['Roughness'].default_value = .55
    plane('wall', (40, 16), (0, 9, 4), (math.radians(90), 0, 0), wall)
    for i, x in enumerate((-11, -5.5, 5.5, 11)):
        plane(f'panel{i}', (.16, 12), (x, 8.8, 4), (math.radians(90), 0, 0), emission(f'pn{i}', (.55, .72, 1), .08))
    floor = bpy.data.materials.new('floor'); floor.use_nodes = True
    p = floor.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (.012, .014, .018, 1)
    p.inputs['Roughness'].default_value = .16; p.inputs['Metallic'].default_value = .4
    plane('floor', (60, 40), (0, 0, -2.6), (0, 0, 0), floor)
    # Haze, lit by two spots from above: cold blue right, neutral left. Their beams are the light shafts.
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 2, 3)); vol = bpy.context.object; vol.scale = (40, 24, 14)
    vm = bpy.data.materials.new('haze'); vm.use_nodes = True; nt = vm.node_tree
    nt.nodes.remove(nt.nodes['Principled BSDF'])
    sc = nt.nodes.new('ShaderNodeVolumePrincipled'); sc.inputs['Density'].default_value = .028
    nt.links.new(sc.outputs[0], nt.nodes['Material Output'].inputs['Volume']); vol.data.materials.append(vm)
    for loc, rot, col, energy in (((9, 1, 11), (math.radians(28), math.radians(32), 0), (.55, .75, 1), 52000),
                                  ((-10, 3, 11), (math.radians(24), math.radians(-30), 0), (.9, .93, 1), 26000),
                                  ((0, 6, 12), (math.radians(8), 0, 0), (.6, .78, 1), 14000)):
        bpy.ops.object.light_add(type='SPOT', location=loc, rotation=rot)
        L = bpy.context.object.data; L.energy = energy; L.color = col; L.spot_size = math.radians(22); L.spot_blend = .6
        L.shadow_soft_size = .4
    s.cycles.volume_step_rate = 2
    save_webp(os.path.join(out, 'studio-backdrop-1920.webp'), 84)
    s.render.resolution_percentage = 50
    save_webp(os.path.join(out, 'studio-backdrop-960.webp'), 84)


# ---------------------------------------------------------------- page textures
def convert_pages():
    # The two 1920 x 1080 page designs (the "before" and "after" reference images) as 1600 and 960 wide WebP.
    # Usage: ... -- <out dir> pages <dir with 01-before.png and 02-after.png>
    src = args[2]
    for name, target in (('01-before.png', 'page-before'), ('02-after.png', 'page-after')):
        for w in (1600, 960):
            img = bpy.data.images.load(os.path.join(src, name))
            img.scale(w, round(w * img.size[1] / img.size[0]))
            img.filepath_raw = os.path.join(out, f'{target}-{w}.webp'); img.file_format = 'WEBP'
            s = bpy.context.scene; s.render.image_settings.file_format = 'WEBP'; s.render.image_settings.quality = 82
            s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'  # pass pixels through untouched
            img.save_render(img.filepath_raw, scene=s)
            bpy.data.images.remove(img)


jobs = {'glb': export_glb, 'env': render_env, 'brushed': render_brushed, 'backdrop': render_backdrop, 'pages': convert_pages}
for name, job in jobs.items():
    if what == name or (what == 'all' and name != 'pages'):
        job()
print('done', what)
