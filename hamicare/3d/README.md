# Lumbi em 3D

Modelo 3D do Lumbi feito no Blender 4.2, com 12 animações:
parado, andar, acenar, pular, sentar, dormir, amor, triste, chorar, surpreso, bravo, comer.

- `lumbi.blend` — arquivo do Blender (abre direto no Blender 4.2+).
- `lumbi.glb` — exportação glTF com todas as animações (use em sites, apps, Unity, Godot).
- `viewer.html` — página de visualização (model-viewer); sirva a pasta com um servidor local.
- `build.py` — gera o modelo do zero: `blender -b -P build.py`.
- `render.py`, `render_setup.py`, `video.py` — renderizam imagens e o vídeo das animações.
