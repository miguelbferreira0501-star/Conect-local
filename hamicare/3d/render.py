# blender -b out/lumbi.blend -P render.py -- acao:frame acao:frame ...  (gera out/r_<acao>_<frame>.png)
import bpy, sys, os, math
from mathutils import Vector
args = sys.argv[sys.argv.index('--') + 1:]
OUT = os.path.join(os.path.dirname(bpy.data.filepath))
sc = bpy.context.scene
eng = os.environ.get('ENG', 'BLENDER_EEVEE_NEXT')
sc.render.engine = eng
if eng == 'CYCLES':
    sc.cycles.samples = int(os.environ.get('SAMPLES', '24')); sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
else:
    sc.eevee.taa_render_samples = 32
R = int(os.environ.get('RES', '540'))
sc.render.resolution_x = R; sc.render.resolution_y = int(R * float(os.environ.get('ASPECT', '1')))
sc.render.film_transparent = False
sc.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.86, 0.82, 1.0, 1); bg.inputs[1].default_value = 0.75
# luzes suaves
def light(name, loc, energy, size):
    d = bpy.data.lights.new(name, 'AREA'); d.energy = energy; d.size = size
    o = bpy.data.objects.new(name, d); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 1.0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
light('key', (-2.5, -4, 4), 200, 4); light('fill', (3, -3, 2), 90, 4); light('rim', (0, 4, 3), 120, 3)
# chão
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0)); fl = bpy.context.active_object
m = bpy.data.materials.new('chao'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.85, 0.8, 0.98, 1)
fl.data.materials.append(m)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = float(os.environ.get('LENS', '80'))
yaw = math.radians(float(os.environ.get('YAW', '-20')))
dist = float(os.environ.get('DIST', '6.2'))
cam.location = (dist * math.sin(-yaw) * -1, -dist * math.cos(yaw), 1.5)
cam.rotation_euler = (Vector((0, 0, 0.95)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
arm = bpy.data.objects['Lumbi']
for t in arm.animation_data.nla_tracks: t.mute = True
for a in args:
    name, f = a.split(':')
    arm.animation_data.action = bpy.data.actions[name]
    sc.frame_set(int(f))
    sc.render.filepath = os.path.join(OUT, f'r_{name}_{f}.png')
    bpy.ops.render.render(write_still=True)
