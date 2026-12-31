# Prepara os vídeos da história do começo (src/assets/historia) a partir de dois vídeos de 5 s, 720×1280, 24 quadros/s:
# "a" = ele triste e "b" = ele ganhando carinho. Antes, separe os quadros em a/001.png… e b/001.png… (ffmpeg -i video.mp4 a/%03d.png)
# e rode nessa pasta: python3 historia-video.py. Saem 1-triste, 2-carinho, 3-confia, 4-alegria, 5-feliz e cena.png.
# fundo parado e limpo (mediana) + só o cachorrinho se mexendo; mais céu em cima e mais calçada embaixo
import numpy as np, subprocess
from PIL import Image, ImageFilter
from concurrent.futures import ThreadPoolExecutor
def le(n):
    with ThreadPoolExecutor(4) as e:return np.stack(list(e.map(lambda i:np.asarray(Image.open(f'{n}/{i:03d}.png').convert('RGB')),range(1,121))))
A,B=le('a'),le('b')
fundo=np.median(A[::4],0).astype(np.float32)
fb=np.median(B[::4],0).astype(np.float32)
# acerta a cor do segundo vídeo pela parte parada perto dele (caixa e muro)
z=(slice(880,1080),slice(130,560));bias=(fundo[z]-fb[z]).mean((0,1));print('ajuste de cor',bias)
B=np.clip(B.astype(np.float32)+bias,0,255).astype(np.uint8)
s=np.maximum(A.astype(np.float32)[::2].std(0).max(2),B.astype(np.float32)[::2].std(0).max(2))
m=np.uint8((s>7)*255);m[:560]=0;m[875:]=0
m=Image.fromarray(m).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.MinFilter(17)).filter(ImageFilter.GaussianBlur(7))
M=np.asarray(m,np.float32)[...,None]/255;m.save('mascara.png')
T,E,LA=330,90,1150 # céu a mais, calçada a mais, linha onde a calçada começa a esticar
H=1280+T+E
def cena(f):
    r=f*M+fundo*(1-M);o=np.empty((H,720,3),np.float32);o[T:T+LA]=r[:LA];o[:T]=topo;o[T+LA:]=pe;return np.uint8(np.clip(o+.5,0,255))
linha=np.median(fundo[:4],0);linha=np.asarray(Image.fromarray(np.uint8(linha[None])).resize((720,1)),np.float32)
c=np.stack([np.convolve(np.pad(linha[0,118:,j],40,'edge'),np.ones(81)/81,'valid') for j in range(3)],1);linha[0,118:]=linha[0,118:]*0+c
k=np.linspace(.62,1,T)[:,None,None];topo=linha*k
mi=np.linspace(0,1,40)[:,None,None];fundo[:40]=np.where(np.arange(720)[None,:,None]>=118,linha*(1-mi)+fundo[:40]*mi,fundo[:40])
pe=np.asarray(Image.fromarray(np.uint8(fundo[LA:])).resize((720,1280-LA+E),Image.BICUBIC),np.float32)
Image.fromarray(cena(A[0])).save('cena.png')
def grava(nome,fr,idx):
    W=lambda ext,arg:subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'720x{H}','-r','24','-i','-','-an',*arg,f'{nome}.{ext}'],stdin=subprocess.PIPE)
    ps=[W('mp4',['-c:v','libx264','-preset','slow','-crf','23','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-movflags','+faststart']),W('webm',['-c:v','libvpx-vp9','-crf','34','-b:v','0','-cpu-used','5','-row-mt','1'])]
    if idx=='meio':
        v=[47,*range(46,35,-1),*range(37,47)];q=[]
        for a,b in zip(v,v[1:]+v[:1]):q+=[(a,a),(a,b)]
    else:q=[(i,i) for i in idx]
    for a,b in q:
        b=cena((fr[a].astype(np.float32)+fr[b])/2).tobytes()
        for p in ps:p.stdin.write(b)
    for p in ps:p.stdin.close()
    for p in ps:assert p.wait()==0
vai=lambda a,b:list(range(a,b))+list(range(b,a,-1))
C=[('1-triste',A,vai(0,119)),('2-carinho',B,list(range(0,47))),('3-confia',B,[i-d for i in [] for d in ()] or 'meio'),('4-alegria',B,list(range(47,71))),('5-feliz',B,vai(70,119))]
if __name__=='__main__':
    with ThreadPoolExecutor(2) as e:list(e.map(lambda c:grava(*c),C))
