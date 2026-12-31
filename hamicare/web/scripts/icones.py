#!/usr/bin/env python3
"""Gera TODOS os ícones do app (web, iPhone, Android, telas de carregamento e loja) a partir de assets/icone-original.png.
A cor do quadrado é a cara do Lumbi. Uso, na pasta web: python3 scripts/icones.py"""
from glob import glob
import re
import numpy as np
from PIL import Image, ImageDraw

L = Image.LANCZOS
o = np.asarray(Image.open('assets/icone-original.png').convert('RGB'), float).copy()
N = o.shape[0]
CREME, ROSA, LINGUA, MARROM = (254, 228, 190), (253, 163, 160), (253, 155, 153), (78, 41, 26)
VERDE = (200, 242, 153)
# tira as manchinhas da imagem: cada área fica com uma cor só (as bordas suaves ficam como estão)
lingua = o[780:980, 480:770]
lingua[np.abs(lingua - LINGUA).max(2) <= 12] = LINGUA
for cor in (CREME, ROSA, MARROM):
    igual = np.abs(o - cor).max(2) <= 9
    if cor == ROSA:
        igual[780:980, 480:770] = False
    o[igual] = cor
arte = Image.fromarray(np.uint8(o))

SOBE = 45  # o rosto vinha um pouco baixo no quadrado
M = 700  # sobra em volta, para o ícone do Android, que pede uma margem
# tela maior com as bochechas completas (na arte elas saem pelas laterais)
g = Image.new('RGB', ((N + 2 * M) * 2,) * 2, CREME)
d = ImageDraw.Draw(g)
for cx in (91, N - 91):
    d.ellipse([(v + M) * 2 for v in (cx - 166, 778 - 113, cx + 166, 778 + 113)], fill=ROSA)
g = g.resize((N + 2 * M,) * 2, L)
g.paste(arte, (M, M))


def corte(lado, tam):
    """Quadrado centrado no rosto; lado = quanto da arte aparece (1 = o quadrado original)."""
    r = N * lado / 2
    c = M + N / 2
    return g.resize((tam, tam), L, box=(c - r, c - r + SOBE, c + r, c + r + SOBE))


def mascara(tam, raio):
    m = Image.new('L', (tam * 4,) * 2, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, tam * 4 - 1, tam * 4 - 1), raio * tam * 4, fill=255)
    return m.resize((tam, tam), L)


cheio = lambda t: corte(1, t)
for f in ('assets/icon-only.png', 'assets/logo.png', 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'):
    cheio(1024).save(f, optimize=True)
cheio(180).save('public/apple-touch-icon.png', optimize=True)
cheio(192).save('public/hami-icon-192.png', optimize=True)
cheio(512).save('public/hami-icon-512.png', optimize=True)
cheio(512).save('../docs/lojas/icone-512.png', optimize=True)
corte(1.12, 512).save('public/hami-icon-maskable-512.png', optimize=True)
cheio(360).save('src/assets/brand/lumbi-icon.webp', quality=92, method=6)

R = 'android/app/src/main/res/'
for f in glob(R + 'mipmap-*/ic_launcher*.png'):
    t = Image.open(f).width
    if 'foreground' in f:  # 108 de 108: só os 72 do meio aparecem, e o celular ainda corta em círculo
        corte(1.5 * 1.08, t).convert('RGBA').save(f, optimize=True)
    elif 'round' in f:
        i = corte(1.08, t)
        i.putalpha(mascara(t, 0.5))
        i.save(f, optimize=True)
    else:
        cheio(t).save(f, optimize=True)
f = R + 'values/ic_launcher_background.xml'
s = open(f).read()
open(f, 'w').write(re.sub(r'#[0-9A-Fa-f]{6}', '#%02X%02X%02X' % CREME, s))

# tela de carregamento: o ícone de cantos redondos no verde do app
for f in glob(R + 'drawable*/splash.png') + glob('ios/App/App/Assets.xcassets/Splash.imageset/*.png'):
    w, h = Image.open(f).size
    t = round(min(w, h) * 0.28)
    i = Image.new('RGB', (w, h), VERDE)
    i.paste(cheio(t), ((w - t) // 2, (h - t) // 2), mascara(t, 0.23))
    i.save(f, optimize=True)
