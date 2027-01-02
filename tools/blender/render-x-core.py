"""Render the homepage X Core scene and the mobile assistant orb from the deck's own models.

Run:  blender -b --python tools/blender/render-x-core.py -- <repo root> <out dir> [core|orb|all|veins]
      (SAMPLES=48 by default; Cycles, GPU when there is one.)
Uses HERO_x, ROCK_plinth and ROCK_island_1..3 from ai-concierge-preview/media/isle-v1/isle.glb, the lake
environment for reflections and the fjord backdrop. Writes to <out dir>:
  x-core-1600.webp / x-core-960.webp          the X on its plinth with four stones on the water
  x-core-lit-1600.webp / x-core-lit-960.webp  the same frame with every stone lit (the page reveals one at a time)
  x-core-veins-1600.webp / -960.webp           only the X's white veins: white, alpha = vein brightness (the page runs light along them)
  x-core-sky-800.webp                          alpha mask: the sky above the water minus the X (falling digits go there)
  x-core.json                                  where the X's crossing and each stone's pin and base land (0..1)
  orb-900.webp / orb-540.webp                  a glass orb with a binary X inside, on a rock in the water
"""
import bpy, sys, json, math, os, random
import numpy as np
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

args = sys.argv[sys.argv.index('--') + 1:]
root, out = args[:2]
what = args[2] if len(args) > 2 else 'all'
SAMPLES = int(os.environ.get('SAMPLES', '48'))
media = os.path.join(root, 'ai-concierge-preview', 'media', 'isle-v1')
os.makedirs(out, exist_ok=True)

# The four service pillars, left to right as on the homepage: id, x, y (metres; the X stands at the origin, the camera
# looks along +Y), stone scale, which deck rock to copy. Front stones sit outside the back ones, so no label is above
# another stone's label.
STONES = [('ai', -3.9, -1.2, .82, 3), ('ads', -2.6, 2.6, .66, 1), ('web', 2.6, 2.6, .66, 2), ('seo', 3.9, -1.2, .82, 1)]


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(media, 'isle.glb'))


def nodes(m):
    m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    return nt.nodes, nt.links, nt.nodes.new('ShaderNodeOutputMaterial')


def vein_ramp(N, L):
    """The marble's white veins: white on the vein, black elsewhere (object space, so every pass lines up)."""
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1.6, 1.6, 1.6)
    wave = N.new('ShaderNodeTexWave'); wave.wave_type = 'BANDS'; wave.bands_direction = 'DIAGONAL'
    wave.inputs['Scale'].default_value = .55; wave.inputs['Distortion'].default_value = 14.0
    wave.inputs['Detail'].default_value = 9; wave.inputs['Detail Roughness'].default_value = .62
    ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (1, 1, 1, 1)
    ramp.color_ramp.elements[1].position = .006; ramp.color_ramp.elements[1].color = (0, 0, 0, 1)
    L.new(tc.outputs['Object'], mp.inputs['Vector']); L.new(mp.outputs['Vector'], wave.inputs['Vector'])
    L.new(wave.outputs['Fac'], ramp.inputs['Fac'])
    return ramp


def veins_only():
    m = bpy.data.materials.new('veins'); N, L, outn = nodes(m)
    e = N.new('ShaderNodeEmission'); e.inputs['Strength'].default_value = 1
    L.new(vein_ramp(N, L).outputs['Color'], e.inputs['Color']); L.new(e.outputs['Emission'], outn.inputs['Surface'])
    return m


def marble():
    """Black marble with white veins that glow a little (same recipe as the SEO page's X)."""
    m = bpy.data.materials.new('marble'); N, L, outn = nodes(m)
    bsdf = N.new('ShaderNodeBsdfPrincipled'); ramp = vein_ramp(N, L)
    base = N.new('ShaderNodeMix'); base.data_type = 'RGBA'; base.blend_type = 'ADD'; base.inputs['Factor'].default_value = 1
    base.inputs['A'].default_value = (.012, .013, .015, 1)
    veins = N.new('ShaderNodeMath'); veins.operation = 'MULTIPLY'; veins.inputs[1].default_value = .6
    L.new(ramp.outputs['Color'], base.inputs['B'])
    L.new(ramp.outputs['Color'], veins.inputs[0]); L.new(base.outputs['Result'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = .12; bsdf.inputs['Coat Weight'].default_value = .6
    bsdf.inputs['Coat Roughness'].default_value = .05; bsdf.inputs['Emission Color'].default_value = (1, 1, 1, 1)
    L.new(veins.outputs['Value'], bsdf.inputs['Emission Strength']); L.new(bsdf.outputs['BSDF'], outn.inputs['Surface'])
    return m


def basalt():
    """Wet dark basalt: rough faces with glossy wet patches and a strong bump."""
    m = bpy.data.materials.new('basalt'); N, L, outn = nodes(m)
    bsdf = N.new('ShaderNodeBsdfPrincipled'); tc = N.new('ShaderNodeTexCoord')
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 3.5; n1.inputs['Detail'].default_value = 12
    n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 1.2; n2.inputs['Detail'].default_value = 4
    col = N.new('ShaderNodeValToRGB'); col.color_ramp.elements[0].color = (.012, .012, .013, 1)
    col.color_ramp.elements[1].color = (.07, .07, .072, 1)
    rough = N.new('ShaderNodeMapRange'); rough.inputs['To Min'].default_value = .35; rough.inputs['To Max'].default_value = .85
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .7; bump.inputs['Distance'].default_value = .05
    L.new(tc.outputs['Object'], n1.inputs['Vector']); L.new(tc.outputs['Object'], n2.inputs['Vector'])
    L.new(n1.outputs['Fac'], col.inputs['Fac']); L.new(col.outputs['Color'], bsdf.inputs['Base Color'])
    L.new(n2.outputs['Fac'], rough.inputs['Value']); L.new(rough.outputs['Result'], bsdf.inputs['Roughness'])
    L.new(n1.outputs['Fac'], bump.inputs['Height']); L.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
    L.new(bsdf.outputs['BSDF'], outn.inputs['Surface'])
    return m


def water(rings):
    """Near-black glossy water; concentric ripples spread from each (x, y, inner radius) in rings."""
    m = bpy.data.materials.new('water'); N, L, outn = nodes(m)
    bsdf = N.new('ShaderNodeBsdfPrincipled'); bsdf.inputs['Base Color'].default_value = (.002, .002, .0025, 1)
    bsdf.inputs['Roughness'].default_value = .03; bsdf.inputs['IOR'].default_value = 1.33
    tc = N.new('ShaderNodeTexCoord')
    fine = N.new('ShaderNodeTexNoise'); fine.inputs['Scale'].default_value = 9; fine.inputs['Detail'].default_value = 6
    total = N.new('ShaderNodeMath'); total.operation = 'MULTIPLY'; total.inputs[1].default_value = .12
    L.new(tc.outputs['Object'], fine.inputs['Vector']); L.new(fine.outputs['Fac'], total.inputs[0])
    acc = total.outputs['Value']
    for cx, cy, r0 in rings:
        d = N.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; d.inputs[1].default_value = (cx, cy, 0)
        L.new(tc.outputs['Object'], d.inputs[0])
        f = N.new('ShaderNodeMath'); f.operation = 'MULTIPLY'; f.inputs[1].default_value = 16.0
        s = N.new('ShaderNodeMath'); s.operation = 'SINE'
        fall = N.new('ShaderNodeMapRange'); fall.inputs['From Min'].default_value = r0
        fall.inputs['From Max'].default_value = r0 + 2.4; fall.inputs['To Min'].default_value = 1; fall.inputs['To Max'].default_value = 0
        mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'
        add = N.new('ShaderNodeMath'); add.operation = 'ADD'
        L.new(d.outputs['Value'], f.inputs[0]); L.new(f.outputs['Value'], s.inputs[0])
        L.new(d.outputs['Value'], fall.inputs['Value']); L.new(s.outputs['Value'], mul.inputs[0])
        L.new(fall.outputs['Result'], mul.inputs[1]); L.new(acc, add.inputs[0]); L.new(mul.outputs['Value'], add.inputs[1])
        acc = add.outputs['Value']
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .22; bump.inputs['Distance'].default_value = .02
    L.new(acc, bump.inputs['Height']); L.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
    L.new(bsdf.outputs['BSDF'], outn.inputs['Surface'])
    return m


def emission(name, strength, color=(1, 1, 1, 1)):
    m = bpy.data.materials.new(name); N, L, outn = nodes(m)
    e = N.new('ShaderNodeEmission'); e.inputs['Color'].default_value = color; e.inputs['Strength'].default_value = strength
    L.new(e.outputs['Emission'], outn.inputs['Surface'])
    return m


def world():
    w = bpy.data.worlds.new('lake'); bpy.context.scene.world = w; w.use_nodes = True
    env = w.node_tree.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(media, 'lake-360.webp'))
    bg = w.node_tree.nodes['Background']; bg.inputs['Strength'].default_value = .55
    w.node_tree.links.new(env.outputs['Color'], bg.inputs['Color'])


def backdrop(y, water_z, width):
    """The fjord photo as a far wall; its horizon (57% down the image) sits on the water line."""
    h = width * 1152 / 2048
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, y, water_z + .57 * h - h / 2), rotation=(math.radians(90), 0, 0))
    p = bpy.context.object; p.scale = (width, h, 1); p.name = 'backdrop'
    m = bpy.data.materials.new('backdrop'); N, L, outn = nodes(m)
    tex = N.new('ShaderNodeTexImage'); tex.image = bpy.data.images.load(os.path.join(media, 'backdrop-2048.webp'))
    e = N.new('ShaderNodeEmission'); e.inputs['Strength'].default_value = .9
    L.new(tex.outputs['Color'], e.inputs['Color']); L.new(e.outputs['Emission'], outn.inputs['Surface'])
    p.data.materials.append(m)
    p.visible_shadow = False; p.visible_diffuse = False


def light(name, kind, loc, energy, size, target=(0, 0, 0), glossy=True):
    """glossy=False keeps a helper light out of reflections (no white shapes in the water or the glass)."""
    d = bpy.data.lights.new(name, kind); d.energy = energy
    if kind == 'AREA': d.size = size
    elif kind == 'SUN': d.angle = math.radians(size)
    else: d.shadow_soft_size = size
    if kind == 'SPOT': d.spot_size = math.radians(30); d.spot_blend = .6
    o = bpy.data.objects.new(name, d); bpy.context.collection.objects.link(o); o.location = loc
    o.visible_glossy = glossy
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


def camera(loc, target, lens, w, h):
    cd = bpy.data.cameras.new('cam'); cd.lens = lens
    cam = bpy.data.objects.new('cam', cd); bpy.context.collection.objects.link(cam); cam.location = loc
    cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc = bpy.context.scene; sc.camera = cam; sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.resolution_percentage = int(os.environ.get('PCT', '100'))  # PCT=30 for a quick framing check
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
    sc.render.engine = 'CYCLES'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
    sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    try:
        prefs = bpy.context.preferences.addons['cycles'].preferences; prefs.get_devices()
        for t in ('OPTIX', 'CUDA', 'HIP', 'ONEAPI'):
            try:
                prefs.compute_device_type = t
                if any(d.type == t for d in prefs.devices):
                    for d in prefs.devices: d.use = True
                    sc.cycles.device = 'GPU'; break
            except TypeError: pass
    except Exception: pass
    return cam


def world_box(o):
    pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
    return Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts))), \
        Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))


def render(path):
    bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True)


def save_webp(png, stem, widths, quality=80):
    img = bpy.data.images.load(png); w, h = img.size
    for width in widths:
        im = img.copy(); im.scale(width, round(h * width / w))
        im.file_format = 'WEBP'; im.filepath_raw = os.path.join(out, f'{stem}-{width}.webp')
        im.save(filepath=im.filepath_raw, quality=quality)


def project(cam, p):
    v = world_to_camera_view(bpy.context.scene, cam, Vector(p)); return [round(v.x, 4), round(1 - v.y, 4)]


def crossing_from_mask(png):
    """Where each row of the X is one solid run: the arms meet. Its centre is the light path's start."""
    img = bpy.data.images.load(png); w, h = img.size
    a = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)[::-1, :, 3] > .5  # top row first
    rows = np.where(a.any(axis=1))[0]; top, bottom = rows.min(), rows.max(); hits = []
    for y in range(top + (bottom - top) // 4, bottom - (bottom - top) // 4):
        edges = np.diff(np.concatenate(([0], a[y].astype(np.int8), [0])))
        starts, ends = np.where(edges == 1)[0], np.where(edges == -1)[0]
        runs = [(s, e) for s, e in zip(starts, ends) if e - s > 4]
        if len(runs) == 1: hits.append((y, (runs[0][0] + runs[0][1]) / 2))
    cy = sum(t[0] for t in hits) / len(hits); cx = sum(t[1] for t in hits) / len(hits)
    return [round(cx / w, 4), round(cy / h, 4)], len(hits)


def save_rgba(img, path, quality=85):
    sc = bpy.context.scene; f = sc.render.image_settings
    f.file_format = 'WEBP'; f.color_mode = 'RGBA'; f.quality = quality
    img.save_render(path, scene=sc)
    f.file_format = 'PNG'


def alpha_webp(png, stem, widths):
    """White pixels whose alpha is the render's brightness: a mask the page can light without a blend mode."""
    src = bpy.data.images.load(png); w, h = src.size
    px = np.array(src.pixels[:], dtype=np.float32).reshape(h, w, 4)
    a = np.clip(px[:, :, :3].max(axis=2), 0, 1)
    rgba = np.ones((h, w, 4), dtype=np.float32); rgba[:, :, 3] = a
    for width in widths:
        im = bpy.data.images.new(stem, w, h, alpha=True, float_buffer=True); im.pixels[:] = rgba.ravel()
        im.scale(width, round(h * width / w)); save_rgba(im, os.path.join(out, f'{stem}-{width}.webp'))


def sky_mask(png, horizon):
    """Alpha mask for the falling digits: the sky down to just below the horizon, minus the X (so they pass behind it)."""
    img = bpy.data.images.load(png); w, h = img.size
    xa = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)[:, :, 3]  # bottom row first
    small = 800; sh = round(h * small / w)
    ys = (np.arange(sh) + .5) / sh * h; xs = (np.arange(small) + .5) / small * w
    xa = xa[ys.astype(int)][:, xs.astype(int)]
    grow = np.maximum.reduce([np.roll(np.roll(xa, dy, 0), dx, 1) for dy in (-2, 0, 2) for dx in (-2, 0, 2)])
    top = 1 - (np.arange(sh) + .5) / sh  # 0 at the top of the picture (rows are bottom first)
    fade = np.clip((horizon + .04 - top) / .22, 0, 1) * np.clip(top / .06 + .35, 0, 1)
    alpha = (1 - grow) * fade[:, None]
    out_img = bpy.data.images.new('sky', small, sh, alpha=True)
    px = np.ones((sh, small, 4), dtype=np.float32); px[:, :, 3] = alpha
    out_img.pixels[:] = px.ravel(); save_rgba(out_img, os.path.join(out, 'x-core-sky-800.webp'))


def build_core():
    reset()
    keep = {'HERO_x', 'ROCK_plinth', 'ROCK_island_1', 'ROCK_island_2', 'ROCK_island_3'}
    for o in list(bpy.data.objects):
        if o.name not in keep: bpy.data.objects.remove(o, do_unlink=True)
    rock_m, marble_m = basalt(), marble()
    plinth = bpy.data.objects['ROCK_plinth']; plinth.data.materials.clear(); plinth.data.materials.append(rock_m)
    plinth.location = (0, 0, 0); bpy.context.view_layer.update()
    lo, hi = world_box(plinth); water_z = lo.z + .45 * (hi.z - lo.z); top = hi.z
    x = bpy.data.objects['HERO_x']
    bpy.context.view_layer.objects.active = x; bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
    x.location = (0, -.2, top + x.dimensions.z / 2 - .18)
    bev = x.modifiers.new('bevel', 'BEVEL'); bev.width = .04; bev.segments = 4; bev.limit_method = 'ANGLE'
    x.data.materials.clear(); x.data.materials.append(marble_m)
    stones = {}
    for sid, sx, sy, s, src in STONES:
        o = bpy.data.objects[f'ROCK_island_{src}']; c = o.copy(); c.data = o.data.copy(); c.name = f'stone_{sid}'
        bpy.context.collection.objects.link(c); c.data.materials.clear(); c.data.materials.append(rock_m)
        c.scale = (s, s, s * .95); c.rotation_euler = (0, 0, random.uniform(0, math.tau)); c.location = (sx, sy, 0)
        bpy.context.view_layer.update(); clo, chi = world_box(c)
        c.location.z += (water_z + .55 * s) - chi.z
        stones[sid] = c
    for i in (1, 2, 3): bpy.data.objects.remove(bpy.data.objects[f'ROCK_island_{i}'], do_unlink=True)
    bpy.context.view_layer.update()
    bpy.ops.mesh.primitive_plane_add(size=160, location=(0, 40, water_z)); wat = bpy.context.object; wat.name = 'water'
    rings = [(0, 0, 2.6)] + [(sx, sy, .95 * s) for _, sx, sy, s, _ in STONES]
    wat.data.materials.append(water(rings))
    backdrop(100, water_z, 190)
    world()
    light('moon', 'SUN', (0, 16, 7), 1.3, 1.2, (0, 0, 0))  # low behind: a glitter path on the water
    light('key', 'AREA', (-6, -7, 6), 140, 5, (0, 0, 1), glossy=False)
    light('front', 'AREA', (0, -5, 2.6), 160, 2.5, (0, 0, 2.2), glossy=False)  # the X's face, not the plinth top
    light('rimL', 'SPOT', (-4, 1.8, 3.2), 700, .05, (0, -.2, 2.2))
    light('rimR', 'SPOT', (4, 1.8, 3.2), 700, .05, (0, -.2, 2.2))
    cam = camera((0, -10.5, 3.2), (0, .8, 1.35), 30, 1600, 900)
    return cam, x, stones, water_z


def core():
    cam, x, stones, water_z = build_core()
    render(os.path.join(out, 'x-core.png'))
    # Lit pass: a light over each stone and two glowing rings on the water around it.
    glow = emission('ring', 2.2)
    for sid, c in stones.items():
        lo, hi = world_box(c); cx, cy = (lo.x + hi.x) / 2, (lo.y + hi.y) / 2; r = max(hi.x - lo.x, hi.y - lo.y) / 2
        for k, (rr, mm) in enumerate(((1.15, glow), (1.45, emission(f'ring2_{sid}', 1.2)))):
            bpy.ops.mesh.primitive_torus_add(major_radius=r * rr, minor_radius=.008 - .002 * k, location=(cx, cy, water_z + .01))
            bpy.context.object.data.materials.append(mm)
        light(f'over_{sid}', 'POINT', (cx, cy - .6, hi.z + 1.3), 220, .25, (cx, cy, hi.z), glossy=False)
        light(f'graze_{sid}', 'AREA', (cx, cy + 1.6, hi.z + .4), 140, .6, (cx, cy, hi.z - .2), glossy=False)
    render(os.path.join(out, 'x-core-lit.png'))
    # Pins: the top of each stone; base: its centre on the water and its radius (fraction of the width).
    info = {'size': [1600, 900], 'stones': {}}
    for sid, c in stones.items():
        lo, hi = world_box(c); cx, cy = (lo.x + hi.x) / 2, (lo.y + hi.y) / 2; r = max(hi.x - lo.x, hi.y - lo.y) / 2
        base = project(cam, (cx, cy, water_z)); edge = project(cam, (cx + r * 1.5, cy, water_z))
        info['stones'][sid] = {'pin': project(cam, (cx, cy, hi.z)), 'base': base, 'r': round(abs(edge[0] - base[0]), 4)}
    # X mask for the crossing: the X alone, transparent film, few samples.
    for o in bpy.data.objects:
        if o.type in ('MESH',) and o.name != x.name: o.hide_render = True
    sc = bpy.context.scene; sc.render.film_transparent = True; sc.cycles.samples = 4; sc.cycles.use_denoising = False
    render(os.path.join(out, 'x-core-mask.png'))
    info['crossing'], info['crossing_rows'] = crossing_from_mask(os.path.join(out, 'x-core-mask.png'))
    info['horizon'] = project(cam, (0, 100, water_z))[1]
    sky_mask(os.path.join(out, 'x-core-mask.png'), info['horizon'])
    # Veins pass: the X alone, only its vein pattern as light, on black, no tone mapping.
    x.data.materials.clear(); x.data.materials.append(veins_only())
    sc.render.film_transparent = False; sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    sc.cycles.samples = 24; sc.render.image_settings.color_mode = 'RGB'
    render(os.path.join(out, 'x-core-veins.png'))
    alpha_webp(os.path.join(out, 'x-core-veins.png'), 'x-core-veins', (1600, 960))
    json.dump(info, open(os.path.join(out, 'x-core.json'), 'w'), indent=1)
    save_webp(os.path.join(out, 'x-core.png'), 'x-core', (1600, 960))
    save_webp(os.path.join(out, 'x-core-lit.png'), 'x-core-lit', (1600, 960))
    print('XCORE', json.dumps(info))


def ribbon(angle, depth):
    """Three lines of binary digits bent along a gentle curve through the orb, tilted by angle (degrees)."""
    hold = bpy.data.objects.new('ribbon', None); bpy.context.collection.objects.link(hold)
    cd = bpy.data.curves.new('path', 'CURVE'); cd.dimensions = '3D'; sp = cd.splines.new('BEZIER'); sp.bezier_points.add(2)
    for p, co in zip(sp.bezier_points, ((-.86, 0, depth), (0, 0, -depth), (.86, 0, depth))):
        p.co = co; p.handle_left_type = p.handle_right_type = 'AUTO'
    path = bpy.data.objects.new('path', cd); bpy.context.collection.objects.link(path); path.parent = hold
    mat = emission('digits', 5.0)
    random.seed(len(bpy.data.objects))
    for row in (-.085, 0, .085):
        fd = bpy.data.curves.new('digits', 'FONT')
        # The curve modifier maps x = 0 to the start of the path, so the text starts there (left aligned).
        fd.body = ''.join(random.choice('01') for _ in range(44)); fd.size = .06; fd.align_x = 'LEFT'; fd.offset_y = row
        t = bpy.data.objects.new('digits', fd); bpy.context.collection.objects.link(t); t.parent = hold
        t.data.materials.append(mat)
        mod = t.modifiers.new('bend', 'CURVE'); mod.object = path; mod.deform_axis = 'POS_X'
    hold.rotation_euler = (math.radians(90), math.radians(angle), 0)
    return hold


def orb():
    reset()
    for o in list(bpy.data.objects):
        if o.name != 'ROCK_island_2': bpy.data.objects.remove(o, do_unlink=True)
    rock = bpy.data.objects['ROCK_island_2']; rock.data.materials.clear(); rock.data.materials.append(basalt())
    rock.location = (0, 0, 0); rock.scale = (1.15, 1.15, 1.0); bpy.context.view_layer.update()
    lo, hi = world_box(rock); water_z = lo.z + .5 * (hi.z - lo.z); top = hi.z
    radius = 1.0; cz = top + radius - .06
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=radius, location=(0, 0, cz))
    sph = bpy.context.object; bpy.ops.object.shade_smooth()
    g = bpy.data.materials.new('glass'); N, L, outn = nodes(g); b = N.new('ShaderNodeBsdfPrincipled')
    b.inputs['Base Color'].default_value = (1, 1, 1, 1); b.inputs['Roughness'].default_value = 0
    b.inputs['IOR'].default_value = 1.45; b.inputs['Transmission Weight'].default_value = 1
    L.new(b.outputs['BSDF'], outn.inputs['Surface']); sph.data.materials.append(g)
    for angle, depth in ((-30, .22), (30, -.22)):
        r = ribbon(angle, depth); r.location = (0, 0, cz)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.035, location=(0, -.05, cz)); bpy.context.object.data.materials.append(emission('spark', 40))
    light('core', 'POINT', (0, -.1, cz), 25, .05, (0, 0, cz), glossy=False)
    bpy.ops.mesh.primitive_plane_add(size=120, location=(0, 30, water_z)); wat = bpy.context.object
    wat.data.materials.append(water([(0, 0, 1.15)]))
    backdrop(70, water_z, 120)
    world()
    light('moon', 'SUN', (0, 14, 6), 2.0, 1.2, (0, 0, 0))
    light('key', 'AREA', (-4.5, -5, 5), 300, 4, (0, 0, cz), glossy=False)
    light('spec', 'SPOT', (-2.2, -3.5, cz + 2.4), 300, .04, (0, 0, cz))
    light('rimR', 'SPOT', (3.5, 1.5, cz + .5), 500, .04, (0, 0, cz))
    light('rimL', 'SPOT', (-3.5, 1.8, cz + .9), 500, .04, (0, 0, cz))
    soft = light('soft', 'AREA', (-2.4, -3.2, cz + 2.8), 220, 1.4, (0, 0, cz)); soft.data.shape = 'DISK'  # round glint, top left
    camera((0, -7.4, cz - .15), (0, 0, cz + .25), 40, 900, 1300)
    render(os.path.join(out, 'orb.png'))
    save_webp(os.path.join(out, 'orb.png'), 'orb', (900, 540))
    print('ORB done')


if what == 'veins': alpha_webp(os.path.join(out, 'x-core-veins.png'), 'x-core-veins', (1600, 960))  # redo the mask only
if what in ('core', 'all'): core()
if what in ('orb', 'all'): orb()
