import bpy, os
exec(open('/tmp/claude-0/-home-user-Conect-local/ff45fe80-1af9-5dba-86fc-328b48bd5477/scratchpad/bl/render_setup.py').read())
arm = bpy.data.objects['Lumbi']
for t in arm.animation_data.nla_tracks: t.mute = True
ORDER = ['parado','acenar','andar','pular','amor','sentar','comer','surpreso','triste','chorar','bravo','dormir']
VD = os.path.join(OUT, 'vid'); os.makedirs(VD, exist_ok=True)
idx = 0; labels = []
only = os.environ.get('ONLY')
for name in ORDER:
    act = bpy.data.actions[name]; n = int(act.frame_range[1]) - 1
    reps = 3 if name == 'andar' else (2 if n <= 36 else 1)
    arm.animation_data.action = act
    for r in range(reps):
        for f in range(1, n + 1):
            idx += 1
            labels.append(name)
            p = os.path.join(VD, f'{idx:05d}.png')
            if only and idx > int(only): break
            if os.path.exists(p): continue
            sc.frame_set(f); sc.render.filepath = p
            bpy.ops.render.render(write_still=True)
open(os.path.join(VD, 'labels.txt'), 'w').write('\n'.join(labels))
