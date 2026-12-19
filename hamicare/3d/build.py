# Lumbi 3D: modelo, esqueleto e animações (rodar: blender -b -P build.py)
import bpy, bmesh, math, os
from mathutils import Vector, Matrix, Euler
OUT = os.path.join(os.path.dirname(__file__), 'out')
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = 24

def mat(name, rgb, rough=0.55, emit=0.0, alpha=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    c = tuple(int(rgb[i:i+2], 16) / 255 for i in (1, 3, 5))
    lin = tuple((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)
    b.inputs['Base Color'].default_value = (*lin, 1)
    b.inputs['Roughness'].default_value = rough
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha; m.blend_method = 'BLEND'
    return m
CREME = mat('pelo_creme', '#FCE6C8', 0.7)
MARROM = mat('pelo_marrom', '#B4743F', 0.7)
OLHO = mat('olho', '#3A2218', 0.25)
BRILHO = mat('brilho', '#FFFFFF', 0.2)
BOCHECHA = mat('bochecha', '#F7AE9B', 0.8)
BOCA = mat('boca', '#4A2A1E', 0.5)
BOCA_DENTRO = mat('boca_dentro', '#E0605E', 0.5)
CORACAO = mat('coracao', '#F25C6B', 0.35)
LAGRIMA = mat('lagrima', '#7CC4F2', 0.1)
ZZZ = mat('zzz', '#86B8F0', 0.4)
PATA = mat('patinha', '#E9C49E', 0.8)

def smooth(o):
    for p in o.data.polygons: p.use_smooth = True
def ellipsoid(name, loc, size, m, seg=48, ring=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=1, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); smooth(o); o.data.materials.append(m); return o
def deform(o, fn):
    for v in o.data.vertices: v.co = fn(v.co.copy())

# ---------- proporções (Z para cima, ele olha para -Y; pés em z=0) ----------
H = dict(cz=1.36, rx=0.64, ry=0.55, rz=0.52)   # cabeça
def head_surf(x, z, push=0.0):
    t = 1 - (x / H['rx']) ** 2 - ((z - H['cz']) / H['rz']) ** 2
    y = -H['ry'] * math.sqrt(max(t, 0.0))
    n = Vector((x / H['rx'] ** 2, y / H['ry'] ** 2, (z - H['cz']) / H['rz'] ** 2)).normalized()
    return Vector((x, y, z)) + n * push, n

# cabeça: elipsoide com o queixo um pouquinho mais largo e o alto achatado
head = ellipsoid('cabeca', (0, 0, H['cz']), (H['rx'], H['ry'], H['rz']), CREME)
def hshape(c):
    rel = c.z / H['rz']
    if rel < -0.2: c.x *= 1 + 0.06 * (-rel - 0.2)
    if rel > 0.5: c.z -= 0.05 * (rel - 0.5)
    return c
deform(head, hshape)

# corpo: pera (mais largo embaixo), barriguinha para frente
body = ellipsoid('corpo', (0, 0.02, 0.56), (0.37, 0.32, 0.5), CREME)
def bshape(c):
    rel = c.z / 0.5
    k = 1 + 0.16 * (-rel) if rel < 0 else 1 - 0.12 * rel
    c.x *= k; c.y *= k
    if c.y < 0: c.y -= 0.03 * max(0, 1 - abs(rel))
    return c
deform(body, bshape)

# pernas e patinhas (pés com dedinhos marcados por uma faixa mais escura embaixo)
legs = {}
for s in (1, -1):
    l = ellipsoid(f'perna.{"L" if s>0 else "R"}', (0.17 * s, -0.04, 0.14), (0.15, 0.17, 0.17), CREME)
    legs[s] = l
# braços: gotinhas penduradas do ombro
arms = {}
for s in (1, -1):
    a = ellipsoid(f'braco.{"L" if s>0 else "R"}', (0, 0, 0), (0.1, 0.1, 0.21), CREME)
    def ash(c):
        if c.z < 0: c.x *= 1.15; c.y *= 1.15
        return c
    deform(a, ash)
    a.rotation_euler = (math.radians(-12), 0, math.radians(18 * s))
    a.location = (0.35 * s, -0.09, 0.66)
    bpy.context.view_layer.update(); bpy.ops.object.select_all(action='DESELECT'); a.select_set(True)
    bpy.context.view_layer.objects.active = a; bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    arms[s] = a

# orelhas: caídas, compridas e achatadas, saem do alto da cabeça
ears = {}
for s in (1, -1):
    e = ellipsoid(f'orelha.{"L" if s>0 else "R"}', (0, 0, 0), (0.22, 0.12, 0.42), MARROM)
    def esh(c):
        if c.z < 0: c.x *= 1 + 0.3 * (-c.z / 0.42); c.y *= 1.1
        return c
    deform(e, esh)
    e.rotation_euler = (math.radians(4), math.radians(-10 * s), math.radians(-30 * s))
    e.location = (0.62 * s, 0.0, 1.4)
    bpy.context.view_layer.update(); bpy.ops.object.select_all(action='DESELECT'); e.select_set(True)
    bpy.context.view_layer.objects.active = e; bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    ears[s] = e

# rabo: feijãozinho curvado marrom atrás
bpy.ops.curve.primitive_bezier_curve_add(location=(0, 0, 0))
tc = bpy.context.active_object; tc.name = 'rabo'
sp = tc.data.splines[0]
pts = [Vector((0.0, 0.28, 0.42)), Vector((0.12, 0.48, 0.62))]
for p, co in zip(sp.bezier_points, pts):
    p.co = co; p.handle_left_type = p.handle_right_type = 'AUTO'
tc.data.bevel_depth = 0.085; tc.data.bevel_resolution = 8; tc.data.use_fill_caps = True
tc.data.resolution_u = 16
tc.data.taper_object = None
sp.bezier_points[0].radius = 0.9; sp.bezier_points[1].radius = 1.35
bpy.ops.object.convert(target='MESH'); tail = bpy.context.active_object; tail.name = 'rabo'
smooth(tail); tail.data.materials.append(MARROM)
tip = ellipsoid('rabo_ponta', (0.12, 0.48, 0.62), (0.115, 0.115, 0.115), MARROM, 24, 16)

# ---------- rostinho (colado na frente da cabeça) ----------
def on_face(name, x, z, size, m, push=0.0, seg=32):
    p, n = head_surf(x, z, push)
    o = ellipsoid(name, p, size, m, seg, seg // 2)
    o.rotation_euler = n.to_track_quat('-Y', 'Z').to_euler()  # o "achatado" (Y) fica na direção da normal
    return o
EYE_X, EYE_Z = 0.235, 1.38
eyes = []
for s in (1, -1):
    eyes.append(on_face(f'olho.{s}', EYE_X * s, EYE_Z, (0.066, 0.035, 0.085), OLHO, -0.012))
    eyes.append(on_face(f'brilho.{s}', EYE_X * s + 0.018 * s, EYE_Z + 0.03, (0.022, 0.012, 0.022), BRILHO, 0.012, 16))
blush = [on_face(f'bochecha.{s}', 0.39 * s, 1.24, (0.1, 0.02, 0.07), BOCHECHA, -0.008) for s in (1, -1)]
nose = on_face('nariz', 0, 1.29, (0.04, 0.025, 0.028), OLHO, 0.0, 24)

def face_curve(name, pts2d, m, depth=0.014, push=0.004):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    spl = cu.splines.new('POLY'); spl.points.add(len(pts2d) - 1)
    for p, (x, z) in zip(spl.points, pts2d):
        q, _ = head_surf(x, z, push); p.co = (*q, 1)
    cu.bevel_depth = depth; cu.bevel_resolution = 4; cu.use_fill_caps = True
    o = bpy.data.objects.new(name, cu); sc.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target='MESH'); o = bpy.context.active_object; smooth(o); o.data.materials.append(m); return o
def arc(cx, cz, w, h, n=14, a0=0, a1=math.pi):
    return [(cx + w * math.cos(a0 + (a1 - a0) * i / n), cz + h * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]
# boquinha "ω"
w_pts = arc(-0.045, 1.245, 0.045, -0.035, 12, math.pi, 2 * math.pi)[::-1] + arc(0.045, 1.245, 0.045, -0.035, 12, math.pi, 2 * math.pi)[1:]
w_pts = [(x, z) for x, z in w_pts]
mouth = face_curve('boca', [(x, z) for x, z in arc(-0.045, 1.25, 0.045, 0.035, 12, math.pi, 2 * math.pi)] + [(x, z) for x, z in arc(0.045, 1.25, 0.045, 0.035, 12, math.pi, 2 * math.pi)][1:], BOCA)
stem = face_curve('boca_risco', [(0, 1.29), (0, 1.255)], BOCA)
# boca aberta (surpreso / chorando)
mouth_o = on_face('boca_aberta', 0, 1.21, (0.055, 0.02, 0.05), BOCA_DENTRO, 0.0, 24)
# olhinhos fechados: feliz "^ ^" e dormindo "u u"
happy = [face_curve(f'olho_feliz.{s}', arc(EYE_X * s, EYE_Z - 0.03, 0.06, 0.06, 14), OLHO, 0.017) for s in (1, -1)]
sleepy = [face_curve(f'olho_dorme.{s}', arc(EYE_X * s, EYE_Z + 0.01, 0.06, -0.035, 14), OLHO, 0.015) for s in (1, -1)]

# ---------- acessórios das emoções ----------
def heart(name, loc, size, m):
    bm = bmesh.new()
    pts = []
    for i in range(48):
        t = 2 * math.pi * i / 48
        x = 16 * math.sin(t) ** 3; z = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        pts.append((x / 17 * size, z / 17 * size))
    vs = [bm.verts.new((x, 0, z)) for x, z in pts]
    f = bm.faces.new(vs)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    sol = o.modifiers.new('esp', 'SOLIDIFY'); sol.thickness = size * 0.5; sol.offset = 0
    bv = o.modifiers.new('arred', 'BEVEL'); bv.width = size * 0.18; bv.segments = 5
    sub = o.modifiers.new('sub', 'SUBSURF'); sub.levels = 2; sub.render_levels = 2
    o.location = loc; o.data.materials.append(m)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    smooth(o); return o
big_heart = heart('coracao', (0, -0.42, 0.62), 0.2, CORACAO)
tears = []
for s in (1, -1):
    p, n = head_surf(EYE_X * s + 0.02 * s, EYE_Z - 0.09, 0.02)
    t = ellipsoid(f'lagrima.{s}', p, (0.035, 0.03, 0.05), LAGRIMA, 16, 10); tears.append(t)
# Zzz: três "Z" achatados
def zee(name, loc, size):
    bpy.ops.object.text_add(location=loc); o = bpy.context.active_object; o.name = name
    o.data.body = 'Z'; o.data.extrude = 0.02; o.data.size = size; o.data.align_x = 'CENTER'
    o.rotation_euler = (math.radians(90), 0, 0)
    bpy.ops.object.convert(target='MESH'); o = bpy.context.active_object; o.data.materials.append(ZZZ); return o
zs = [zee(f'z{i}', (0.45 + 0.13 * i, -0.2, 1.9 + 0.16 * i), 0.14 + 0.05 * i) for i in range(3)]
# coraçõezinhos flutuando (apaixonado)
mini = [heart(f'mini_coracao.{i}', (0.55 * (1 if i % 2 else -1), -0.3, 1.75 + 0.1 * i), 0.07, CORACAO) for i in range(2)]

# ---------- esqueleto ----------
bpy.ops.object.armature_add(location=(0, 0, 0)); arm = bpy.context.active_object; arm.name = 'Lumbi'
arm.data.name = 'Lumbi_esqueleto'
bpy.ops.object.mode_set(mode='EDIT'); eb = arm.data.edit_bones
eb.remove(eb[0])
def bone(name, head, parent=None, length=0.15):
    b = eb.new(name); b.head = head; b.tail = Vector(head) + Vector((0, 0, length)); b.roll = 0
    if parent: b.parent = eb[parent]
    return b
bone('raiz', (0, 0, 0), None, 0.12)
bone('corpo', (0, 0, 0.3), 'raiz', 0.4)
bone('cabeca', (0, 0, 0.92), 'corpo', 0.5)
for s, n in ((1, 'L'), (-1, 'R')):
    bone(f'orelha.{n}', (0.5 * s, 0.0, 1.72), 'cabeca', 0.1)
    bone(f'braco.{n}', (0.3 * s, -0.08, 0.82), 'corpo', 0.1)
    bone(f'perna.{n}', (0.17 * s, -0.04, 0.26), 'raiz', 0.1)
bone('rabo', (0, 0.26, 0.4), 'corpo', 0.1)
bone('olhos', (0, -0.5, EYE_Z), 'cabeca', 0.05)
bone('olhos_feliz', (0, -0.5, EYE_Z), 'cabeca', 0.05)
bone('olhos_dorme', (0, -0.5, EYE_Z), 'cabeca', 0.05)
bone('boca', (0, -0.52, 1.25), 'cabeca', 0.05)
bone('boca_aberta', (0, -0.52, 1.21), 'cabeca', 0.05)
bone('lagrimas', (0, -0.5, EYE_Z - 0.09), 'cabeca', 0.05)
bone('coracao', (0, -0.42, 0.62), 'corpo', 0.05)
bone('zzz', (0.5, -0.2, 1.9), 'cabeca', 0.05)
bone('coracoes', (0, -0.3, 1.8), 'cabeca', 0.05)
bpy.ops.object.mode_set(mode='OBJECT')
for pb in arm.pose.bones: pb.rotation_mode = 'XYZ'

def attach(objs, bname):
    for o in objs:
        mw = o.matrix_world.copy()
        o.parent = arm; o.parent_type = 'BONE'; o.parent_bone = bname
        bpy.context.view_layer.update(); o.matrix_world = mw
attach([body], 'corpo'); attach([head, nose, stem] + blush, 'cabeca')
attach([mouth], 'boca'); attach([mouth_o], 'boca_aberta')
attach([o for o in eyes], 'olhos'); attach(happy, 'olhos_feliz'); attach(sleepy, 'olhos_dorme')
attach(tears, 'lagrimas'); attach([big_heart], 'coracao'); attach(zs, 'zzz'); attach(mini, 'coracoes')
attach([ears[1]], 'orelha.L'); attach([ears[-1]], 'orelha.R')
attach([arms[1]], 'braco.L'); attach([arms[-1]], 'braco.R')
attach([legs[1]], 'perna.L'); attach([legs[-1]], 'perna.R')
attach([tail, tip], 'rabo')

# ---------- animações ----------
P = arm.pose.bones
HIDDEN = ['olhos_feliz', 'olhos_dorme', 'boca_aberta', 'lagrimas', 'coracao', 'zzz', 'coracoes']
D = math.radians
def key(f, name, rot=None, loc=None, scale=None):
    b = P[name]
    if rot is not None: b.rotation_euler = Euler(tuple(D(a) for a in rot)); b.keyframe_insert('rotation_euler', frame=f)
    # ossos apontam para cima: no osso, Y local = Z do mundo e Z local = -Y do mundo
    if loc is not None: b.location = (loc[0], loc[2], -loc[1]); b.keyframe_insert('location', frame=f)
    if scale is not None:
        b.scale = (scale,) * 3 if isinstance(scale, (int, float)) else scale; b.keyframe_insert('scale', frame=f)
def reset():
    for b in P:
        b.rotation_euler = (0, 0, 0); b.location = (0, 0, 0); b.scale = (1, 1, 1)
    for n in HIDDEN: P[n].scale = (0, 0, 0)
def base_keys(f0, f1):
    # todos os ossos com chave no começo e no fim (cada animação fica completa sozinha)
    for f in (f0, f1):
        for b in P:
            for path in ('rotation_euler', 'location', 'scale'): b.keyframe_insert(path, frame=f)
def face(f, mode, hold=None):
    """mode: aberto | feliz | dorme. Troca instantânea (escala 0/1)."""
    vals = {'olhos': 1 if mode == 'aberto' else 0, 'olhos_feliz': 1 if mode == 'feliz' else 0, 'olhos_dorme': 1 if mode == 'dorme' else 0}
    for n, v in vals.items(): key(f, n, scale=v)
def blink(f):
    face(f - 1, 'aberto'); key(f, 'olhos', scale=(1, 1, 0.1)); key(f + 2, 'olhos', scale=(1, 1, 0.1)); key(f + 4, 'olhos', scale=1)
def new_action(name, n):
    reset(); act = bpy.data.actions.new(name); act.use_fake_user = True
    arm.animation_data_create(); arm.animation_data.action = act
    sc.frame_set(1); base_keys(1, n + 1); return act
ACTIONS = []
def done(act, n):
    for fc in act.fcurves:
        for k in fc.keyframe_points: k.interpolation = 'BEZIER'
    # trocas de rosto são instantâneas
    for fc in act.fcurves:
        bn = fc.data_path.split('"')[1]
        if bn in ['olhos', 'olhos_feliz', 'olhos_dorme', 'boca', 'boca_aberta', 'coracao', 'zzz', 'coracoes', 'lagrimas'] and fc.data_path.endswith('scale'):
            for k in fc.keyframe_points: k.interpolation = 'CONSTANT'
    ACTIONS.append((act, n))
def sway(name, n, axis, amp, phase=0.0, steps=8, cycles=1, extra=None):
    for i in range(steps + 1):
        f = 1 + n * i / steps
        a = amp * math.sin(2 * math.pi * cycles * i / steps + phase)
        r = [0, 0, 0]; r[axis] = a
        if extra: r = [r[j] + extra[j] for j in range(3)]
        key(f, name, rot=r)

# 1. parado: respira, orelhas e rabo balançam, pisca
n = 72; a = new_action('parado', n)
for i in range(5):
    f = 1 + n * i / 4; t = i / 4
    key(f, 'corpo', scale=(1, 1, 1 + 0.025 * math.sin(2 * math.pi * 2 * t) ** 2))
sway('cabeca', n, 2, 3); sway('orelha.L', n, 2, 4, 0.6); sway('orelha.R', n, 2, 4, 0.6)
sway('rabo', n, 1, 25, 0, 8, 2)
blink(50); done(a, n)

# 2. andar
n = 24; a = new_action('andar', n)
for i in range(9):
    f = 1 + n * i / 8; t = 2 * math.pi * i / 8
    key(f, 'perna.L', rot=(30 * math.sin(t), 0, 0)); key(f, 'perna.R', rot=(-30 * math.sin(t), 0, 0))
    key(f, 'braco.L', rot=(25 * math.sin(t), 0, 0)); key(f, 'braco.R', rot=(-25 * math.sin(t), 0, 0))
    key(f, 'raiz', loc=(0, 0, 0.04 * abs(math.sin(t))))
    key(f, 'corpo', rot=(0, 0, 4 * math.sin(t))); key(f, 'cabeca', rot=(3, 0, -3 * math.sin(t)))
    key(f, 'orelha.L', rot=(0, 0, 8 * math.sin(t + 1))); key(f, 'orelha.R', rot=(0, 0, 8 * math.sin(t + 1)))
    key(f, 'rabo', rot=(0, 30 * math.sin(2 * t), 0))
done(a, n)

# 3. acenar (tchau)
n = 48; a = new_action('acenar', n)
face(1, 'feliz')
key(1, 'braco.L', rot=(0, 0, 0)); key(7, 'braco.L', rot=(-15, 0, 118))
for i, f in enumerate([13, 19, 25, 31, 37]): key(f, 'braco.L', rot=(-15, 0, 118 + (-25 if i % 2 else 14)))
key(43, 'braco.L', rot=(-15, 0, 118)); key(49, 'braco.L', rot=(0, 0, 0))
key(1, 'cabeca', rot=(0, 0, 0)); key(10, 'cabeca', rot=(0, 0, -8)); key(40, 'cabeca', rot=(0, 0, -8)); key(49, 'cabeca', rot=(0, 0, 0))
sway('rabo', n, 1, 30, 0, 8, 3)
done(a, n)

# 4. pular de alegria
n = 30; a = new_action('pular', n)
face(1, 'feliz')
key(1, 'raiz', loc=(0, 0, 0)); key(5, 'raiz', loc=(0, 0, -0.03)); key(14, 'raiz', loc=(0, 0, 0.45)); key(23, 'raiz', loc=(0, 0, 0)); key(27, 'raiz', loc=(0, 0, -0.02)); key(31, 'raiz', loc=(0, 0, 0))
key(1, 'corpo', scale=1); key(5, 'corpo', scale=(1.08, 1.08, 0.88)); key(10, 'corpo', scale=(0.95, 0.95, 1.08)); key(23, 'corpo', scale=(1.06, 1.06, 0.9)); key(31, 'corpo', scale=1)
for s, n_ in ((1, 'L'), (-1, 'R')):
    key(1, f'braco.{n_}', rot=(0, 0, 0)); key(10, f'braco.{n_}', rot=(0, 0, 140 * s)); key(18, f'braco.{n_}', rot=(0, 0, 120 * s)); key(31, f'braco.{n_}', rot=(0, 0, 0))
    key(1, f'orelha.{n_}', rot=(0, 0, 0)); key(14, f'orelha.{n_}', rot=(0, 0, 25 * s)); key(23, f'orelha.{n_}', rot=(0, 0, -10 * s)); key(31, f'orelha.{n_}', rot=(0, 0, 0))
key(10, 'perna.L', rot=(-25, 0, 0)); key(10, 'perna.R', rot=(20, 0, 0))
sway('rabo', n, 1, 35, 0, 8, 3)
done(a, n)

# 5. sentado
n = 72; a = new_action('sentar', n)
SIT = dict(raiz=(0, 0, -0.2))
for f in (1, n + 1):
    key(f, 'raiz', loc=SIT['raiz'])
    key(f, 'perna.L', rot=(-85, 0, 8), loc=(0, -0.16, 0.06)); key(f, 'perna.R', rot=(-85, 0, -8), loc=(0, -0.16, 0.06))
    key(f, 'braco.L', rot=(-25, 0, -6)); key(f, 'braco.R', rot=(-25, 0, 6))
for i in range(5):
    f = 1 + n * i / 4; t = i / 4
    key(f, 'corpo', scale=(1, 1, 1 + 0.02 * math.sin(2 * math.pi * 2 * t) ** 2))
sway('cabeca', n, 2, 5); sway('rabo', n, 1, 20, 0, 8, 2); blink(40)
done(a, n)

# 6. dormir: sentadinho, cabeça caída, respira devagar, Zzz subindo
n = 96; a = new_action('dormir', n)
face(1, 'dorme')
for f in (1, n + 1):
    key(f, 'raiz', loc=(0, 0, -0.2))
    key(f, 'perna.L', rot=(-85, 0, 8), loc=(0, -0.16, 0.06)); key(f, 'perna.R', rot=(-85, 0, -8), loc=(0, -0.16, 0.06))
    key(f, 'braco.L', rot=(-35, 0, -10)); key(f, 'braco.R', rot=(-35, 0, 10))
    key(f, 'orelha.L', rot=(0, 0, -6)); key(f, 'orelha.R', rot=(0, 0, 6))
for i in range(5):
    f = 1 + n * i / 4
    k = math.sin(math.pi * 2 * i / 4)
    key(f, 'corpo', scale=(1 + 0.02 * k, 1 + 0.02 * k, 1 + 0.035 * k))
    key(f, 'cabeca', rot=(14 + 3 * k, 0, 6))
key(1, 'zzz', scale=0.2, loc=(0, 0, 0)); key(2, 'zzz', scale=0.3); key(30, 'zzz', scale=1, loc=(0.05, 0, 0.12)); key(80, 'zzz', scale=1, loc=(0.12, 0, 0.3)); key(96, 'zzz', scale=0.0, loc=(0.15, 0, 0.36))
for fc in a.fcurves:
    pass
done(a, n)
for fc in a.fcurves:  # Zzz cresce suave (não é troca instantânea)
    if '"zzz"' in fc.data_path:
        for k in fc.keyframe_points: k.interpolation = 'BEZIER'

# 7. amor: abraça um coração, coraçõezinhos em volta
n = 48; a = new_action('amor', n)
face(1, 'feliz')
for f in (1, n + 1):
    key(f, 'coracao', scale=1); key(f, 'coracoes', scale=1)
    key(f, 'braco.L', rot=(-55, 0, -30)); key(f, 'braco.R', rot=(-55, 0, 30))
for i in range(9):
    f = 1 + n * i / 8; t = 2 * math.pi * i / 8
    key(f, 'corpo', rot=(0, 0, 5 * math.sin(t))); key(f, 'cabeca', rot=(0, 0, 8 * math.sin(t)))
    key(f, 'coracao', scale=1 + 0.08 * max(0, math.sin(2 * t)))
    key(f, 'coracoes', loc=(0, 0, 0.05 * math.sin(t)))
sway('rabo', n, 1, 30, 0, 8, 2)
done(a, n)
for fc in a.fcurves:
    if '"coracao"' in fc.data_path:
        for k in fc.keyframe_points: k.interpolation = 'BEZIER'

# 8. triste: cabeça baixa, orelhas murchas, balança devagar
n = 72; a = new_action('triste', n)
for f in (1, n + 1):
    key(f, 'cabeca', rot=(12, 0, 0))
    key(f, 'orelha.L', rot=(0, 0, -10)); key(f, 'orelha.R', rot=(0, 0, 10))
    key(f, 'braco.L', rot=(-15, 0, -8)); key(f, 'braco.R', rot=(-15, 0, 8))
    key(f, 'olhos', scale=(1, 1, 0.75))
sway('corpo', n, 2, 3); sway('rabo', n, 0, 10)
done(a, n)

# 9. chorar: boca aberta, lágrimas escorrendo, soluço
n = 36; a = new_action('chorar', n)
face(1, 'dorme')
for f in (1, n + 1):
    key(f, 'boca', scale=0); key(f, 'boca_aberta', scale=1)
    key(f, 'braco.L', rot=(-60, 0, -35)); key(f, 'braco.R', rot=(-60, 0, 35))
    key(f, 'orelha.L', rot=(0, 0, -8)); key(f, 'orelha.R', rot=(0, 0, 8))
for c in range(2):
    f0 = 1 + c * 18
    key(f0, 'lagrimas', scale=0.0, loc=(0, 0, 0)); key(f0 + 3, 'lagrimas', scale=1, loc=(0, 0, 0)); key(f0 + 15, 'lagrimas', scale=0.7, loc=(0, 0, -0.18)); key(f0 + 17, 'lagrimas', scale=0.0, loc=(0, 0, -0.2))
    key(f0, 'corpo', scale=1); key(f0 + 4, 'corpo', scale=(1.03, 1.03, 0.96)); key(f0 + 9, 'corpo', scale=1)
    key(f0, 'cabeca', rot=(8, 0, -4)); key(f0 + 9, 'cabeca', rot=(8, 0, 4))
done(a, n)
for fc in a.fcurves:
    if '"lagrimas"' in fc.data_path:
        for k in fc.keyframe_points: k.interpolation = 'LINEAR'

# 10. surpreso: pulinho para trás, olhos grandes, boca aberta, patinhas no rosto
n = 36; a = new_action('surpreso', n)
key(1, 'boca', scale=1); key(4, 'boca', scale=0); key(30, 'boca', scale=0); key(33, 'boca', scale=1)
key(1, 'boca_aberta', scale=0); key(4, 'boca_aberta', scale=1); key(30, 'boca_aberta', scale=1); key(33, 'boca_aberta', scale=0)
key(1, 'olhos', scale=1); key(5, 'olhos', scale=1.3); key(28, 'olhos', scale=1.3); key(34, 'olhos', scale=1)
key(1, 'raiz', loc=(0, 0, 0)); key(5, 'raiz', loc=(0, 0.08, 0.12)); key(10, 'raiz', loc=(0, 0.1, 0)); key(37, 'raiz', loc=(0, 0, 0))
for s, n_ in ((1, 'L'), (-1, 'R')):
    key(1, f'braco.{n_}', rot=(0, 0, 0)); key(6, f'braco.{n_}', rot=(-145, 0, -18 * s)); key(30, f'braco.{n_}', rot=(-145, 0, -18 * s)); key(37, f'braco.{n_}', rot=(0, 0, 0))
    key(1, f'orelha.{n_}', rot=(0, 0, 0)); key(5, f'orelha.{n_}', rot=(0, 0, 30 * s)); key(12, f'orelha.{n_}', rot=(0, 0, 5 * s)); key(37, f'orelha.{n_}', rot=(0, 0, 0))
key(1, 'cabeca', rot=(0, 0, 0)); key(5, 'cabeca', rot=(-8, 0, 0)); key(30, 'cabeca', rot=(-8, 0, 0)); key(37, 'cabeca', rot=(0, 0, 0))
done(a, n)
for fc in a.fcurves:
    if '"olhos"' in fc.data_path and fc.data_path.endswith('scale'):
        for k in fc.keyframe_points: k.interpolation = 'BEZIER'

# 11. bravo: braços cruzados, cabeça virada, batendo o pé
n = 48; a = new_action('bravo', n)
for f in (1, n + 1):
    key(f, 'braco.L', rot=(-80, -62, 0)); key(f, 'braco.R', rot=(-74, 62, 0))
    key(f, 'cabeca', rot=(-4, 25, 6)); key(f, 'olhos', scale=(1, 1, 0.6))
for f, r in ((1, 0), (7, -20), (13, 0), (19, -20), (25, 0)):
    key(f, 'perna.R', rot=(r, 0, 0))
key(1, 'corpo', rot=(0, 0, 0)); key(25, 'corpo', rot=(0, 10, 0)); key(49, 'corpo', rot=(0, 0, 0))
done(a, n)

# 12. comer: cabeça mexe, olhinhos felizes
n = 36; a = new_action('comer', n)
face(1, 'feliz')
for f in (1, n + 1):
    key(f, 'braco.L', rot=(-70, 0, -35)); key(f, 'braco.R', rot=(-70, 0, 35))
for i in range(7):
    f = 1 + n * i / 6
    key(f, 'cabeca', rot=(6 if i % 2 else 0, 0, 0))
    key(f, 'boca', scale=(1, 1, 0.6 if i % 2 else 1))
sway('rabo', n, 1, 30, 0, 8, 3)
done(a, n)

# ---------- guarda: cada animação numa faixa NLA (para o GLB levar todas) ----------
arm.animation_data.action = None
for act, n in ACTIONS:
    tr = arm.animation_data.nla_tracks.new(); tr.name = act.name
    st = tr.strips.new(act.name, 1, act); tr.mute = True
arm.animation_data.action = bpy.data.actions['parado']
sc.frame_start, sc.frame_end = 1, 73
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'lumbi.blend'))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'lumbi.glb'), export_format='GLB', export_animations=True,
                          export_animation_mode='ACTIONS', export_force_sampling=True, export_apply=True, export_yup=True)
print('OK', [a.name for a, _ in ACTIONS])
