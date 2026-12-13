"""Render the marble X used by the Answer Signal hero (SEO page) from the deck's own model.

Run:  blender -b --python tools/blender/render-x-hero.py -- <repo root> <out dir>
Uses HERO_x from ai-concierge-preview/media/isle-v1/isle.glb and lake-360.webp for reflections. Writes:
  x-hero.png        transparent render (converted to WebP by the build step below)
  x-hero.json       where the X's crossing lands in the image (0..1), for the hairline start
"""
import bpy, sys, json, math, os
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

root, out = sys.argv[sys.argv.index('--') + 1:][:2]
media = os.path.join(root, 'ai-concierge-preview', 'media', 'isle-v1')
os.makedirs(out, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(media, 'isle.glb'))
for o in list(bpy.data.objects):
    if o.name != 'HERO_x': bpy.data.objects.remove(o, do_unlink=True)
x = bpy.data.objects['HERO_x']
bpy.context.view_layer.objects.active = x
bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
x.location = (0, 0, 0)
x.rotation_euler = (0, 0, math.radians(-24))
bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
bev = x.modifiers.new('bevel', 'BEVEL'); bev.width = .04; bev.segments = 4; bev.limit_method = 'ANGLE'

# Black marble: dark polished base, white veins from distorted waves; the veins glow a little (the "signal").
m = bpy.data.materials.new('marble'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
for n in list(N): N.remove(n)
outn = N.new('ShaderNodeOutputMaterial'); bsdf = N.new('ShaderNodeBsdfPrincipled')
tc = N.new('ShaderNodeTexCoord'); mapn = N.new('ShaderNodeMapping'); mapn.inputs['Scale'].default_value = (1.6, 1.6, 1.6)
wave = N.new('ShaderNodeTexWave'); wave.wave_type = 'BANDS'; wave.bands_direction = 'DIAGONAL'
wave.inputs['Scale'].default_value = .55; wave.inputs['Distortion'].default_value = 14.0; wave.inputs['Detail'].default_value = 9; wave.inputs['Detail Roughness'].default_value = .62
noise = N.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value = 3.2; noise.inputs['Detail'].default_value = 8
ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = .0; ramp.color_ramp.elements[0].color = (1, 1, 1, 1)
ramp.color_ramp.elements[1].position = .014; ramp.color_ramp.elements[1].color = (0, 0, 0, 1)
fine = N.new('ShaderNodeValToRGB'); fine.color_ramp.elements[0].position = .48; fine.color_ramp.elements[0].color = (0, 0, 0, 1)
fine.color_ramp.elements[1].position = .52; fine.color_ramp.elements[1].color = (.012, .013, .015, 1)
mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'ADD'; mix.inputs['Factor'].default_value = 1
base = N.new('ShaderNodeMix'); base.data_type = 'RGBA'; base.inputs['Factor'].default_value = 1; base.blend_type = 'ADD'
base.inputs['A'].default_value = (.012, .013, .015, 1)
L.new(tc.outputs['Object'], mapn.inputs['Vector']); L.new(mapn.outputs['Vector'], wave.inputs['Vector']); L.new(mapn.outputs['Vector'], noise.inputs['Vector'])
L.new(wave.outputs['Fac'], ramp.inputs['Fac']); L.new(noise.outputs['Fac'], fine.inputs['Fac'])
L.new(ramp.outputs['Color'], mix.inputs['A']); L.new(fine.outputs['Color'], mix.inputs['B'])
veins = N.new('ShaderNodeMath'); veins.operation = 'MULTIPLY'; veins.inputs[1].default_value = 2.2
L.new(ramp.outputs['Color'], veins.inputs[0])
L.new(mix.outputs['Result'], base.inputs['B']); L.new(base.outputs['Result'], bsdf.inputs['Base Color'])
bsdf.inputs['Roughness'].default_value = .12; bsdf.inputs['Coat Weight'].default_value = .6; bsdf.inputs['Coat Roughness'].default_value = .05
bsdf.inputs['Emission Color'].default_value = (1, 1, 1, 1); L.new(veins.outputs['Value'], bsdf.inputs['Emission Strength'])
L.new(bsdf.outputs['BSDF'], outn.inputs['Surface'])
x.data.materials.clear(); x.data.materials.append(m)

# Lake environment for reflections; dark background is not rendered (transparent film).
w = bpy.data.worlds.new('lake'); bpy.context.scene.world = w; w.use_nodes = True
env = w.node_tree.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(media, 'lake-360.webp'))
bg = w.node_tree.nodes['Background']; bg.inputs['Strength'].default_value = .8
w.node_tree.links.new(env.outputs['Color'], bg.inputs['Color'])

def light(name, loc, energy, size, rot):
    d = bpy.data.lights.new(name, 'AREA'); d.energy = energy; d.size = size
    o = bpy.data.objects.new(name, d); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]
light('key', (-3.5, -3.0, 4.0), 500, 3, (55, 0, -45))
light('top', (.4, 1.8, 4.2), 2600, .35, (-25, 0, 0))
light('rim', (3.4, 1.4, 1.2), 2400, .3, (80, 0, 112))
light('rimL', (-3.4, 1.2, .2), 1600, .3, (85, 0, -110))
light('slit', (0, -2.5, -1.2), 300, 4, (-60, 0, 0))

cam_d = bpy.data.cameras.new('cam'); cam_d.lens = 46
cam = bpy.data.objects.new('cam', cam_d); bpy.context.collection.objects.link(cam)
cam.location = (-1.1, -6.4, .55)
cam.rotation_euler = (Vector((0.0, 0, .05)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
sc = bpy.context.scene; sc.camera = cam
sc.render.resolution_x, sc.render.resolution_y = 1400, 1600
sc.render.film_transparent = True
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
sc.render.engine = 'CYCLES'; sc.cycles.samples = int(os.environ.get('SAMPLES', '96')); sc.cycles.use_denoising = True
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
sc.render.filepath = os.path.join(out, 'x-hero.png')
bpy.ops.render.render(write_still=True)

# The crossing: centre of the X's bounding box (front face), mapped into the image.
bpy.context.view_layer.update()
local = sum((Vector(c) for c in x.bound_box), Vector()) / 8
front = x.matrix_world @ (local + Vector((0, -x.dimensions.y / 2, 0)))
p = world_to_camera_view(sc, cam, front)
json.dump({'crossing': [round(p.x, 4), round(1 - p.y, 4)], 'size': [sc.render.resolution_x, sc.render.resolution_y]}, open(os.path.join(out, 'x-hero.json'), 'w'))
print('CROSSING', p.x, 1 - p.y, 'device', sc.cycles.device)
