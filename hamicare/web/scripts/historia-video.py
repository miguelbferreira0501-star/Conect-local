# Prepara os vídeos da história do começo (src/assets/historia) a partir de dois vídeos de 8 s, 720×1280, 24 quadros/s, com a
# câmera parada: "b" = ele triste e "a" = ele ganhando carinho. Antes, separe os quadros em a/001.png… e b/001.png…
# (ffmpeg -i video.mp4 a/%03d.png) e rode nessa pasta: python3 historia-video.py.
# Saem 1-triste, 2-carinho, 3-confia, 4-alegria, 5-feliz e cena.png (os números de quadro valem só para estes vídeos).
import numpy as np, cv2
le=lambda n:np.stack([cv2.imread(f'{n}/{i:03d}.png')[...,::-1] for i in range(1,193)])
A,B=le('a'),le('b');np.save('A.npy',A);np.save('B.npy',B)
cv2.imwrite('fb.png',np.uint8(np.median(B[::6],0))[...,::-1])

# completa a cena para a tela do celular: céu, copa da árvore e muro em cima; saco, luz e calçada embaixo; lua um pouco mais alta
import numpy as np, cv2
T,E=300,150
F=cv2.cvtColor(cv2.imread('fb.png'),cv2.COLOR_BGR2RGB).astype(np.float32)
yy,xx=np.mgrid[0:1280,0:720].astype(np.float32)
# --- céu liso (ajuste suave) ---
cx,cy=565,91;r=np.hypot(xx-cx,yy-cy)
ok=(yy<330)&(xx>400)&(xx<720)&(r>150)&~((yy>95)&(xx>560))&~((yy>200))
ok|=(yy<200)&(xx>395)&(xx<420)
def base(x,y):x=x/720;y=y/300;return np.stack([np.ones_like(x),x,y,y*y],-1)
co=np.linalg.lstsq(base(xx[ok],yy[ok]),F[ok],rcond=None)[0]
ceu=lambda x,y:base(x,y)@co
S=ceu(xx,yy)
# --- lua: tira daqui e guarda para colocar mais acima ---
lado=(xx<cx)&(yy<cy+60)&(xx>385)
R=np.arange(0,190);g=np.zeros((190,3),np.float32)
for k in range(58,180):
    m=lado&(np.abs(r-k)<1.5)
    g[k]=np.maximum(np.median((F-S)[m],0),0)
g[175:]=0;g[58:]=cv2.GaussianBlur(g[58:],(1,9),0);g[150:175]*=np.linspace(1,0,25)[:,None];g[:58]=g[60]
def brilho(rr):return np.stack([np.interp(rr,R,g[:,j]) for j in range(3)],-1)
disco=np.clip(59.5-r,0,3)[...,None]/3
arv=np.zeros((1280,720),np.float32) # árvore: tudo que não é céu, à esquerda
d=np.abs(F-S-brilho(r)).max(2);arv[(xx>=104)&(xx<392)&(yy<345)&(d>9)&(F[...,2]<S[...,2]+2)]=1
arv=cv2.morphologyEx(arv,cv2.MORPH_CLOSE,np.ones((15,15)));arv=cv2.morphologyEx(arv,cv2.MORPH_OPEN,np.ones((7,7)));arv[:, 107:200]=np.where(yy[:,107:200]<300,1,arv[:,107:200]);arv=cv2.GaussianBlur(arv,(0,0),1.2)[...,None]
ceuzone=((yy<330)&(xx>200))[...,None]
peso=np.clip((r-61)/3,0,1)[...,None]
N=np.where(ceuzone,F-brilho(r)*(1-arv),F)
halo=cv2.dilate(np.uint8(r<63),np.ones((3,3)))[...,None]
N=np.where(halo>0,S,N);perto=np.clip((125-r)/20,0,1)[...,None]*(yy<175)[...,None];N=N*(1-perto)+cv2.GaussianBlur(N,(0,0),12)*perto
luaRGB=F.copy()
# --- tela maior ---
H=T+1280+E;O=np.zeros((H,720,3),np.float32);O[T:T+1280]=N
Y,X=np.mgrid[0:H,0:720].astype(np.float32);Y-=T
top=Y<0
C=ceu(X,np.zeros_like(X));C=C*np.clip(1+Y/900,.6,1)[...,None]
linha=cv2.GaussianBlur(N[0:6].mean(0)[None],(41,1),0)[0] # emenda com a primeira linha de verdade
al=np.clip(1+Y/120,0,1)[...,None]
dif=(linha-ceu(xx[0],yy[0]*0));dif[:330]=dif[330];C=C+dif[None]*al
# copa: gomos redondos como os de baixo (borda clara atrás, miolo escuro na frente), juntando com a folhagem de verdade
t=-Y;ca=np.zeros((H,720),np.float32);copa=np.full((H,720,3),(43,51,59),np.float32)
def gomo(x,y,a,b,cor):
    global ca,copa
    q=np.hypot((X-x)/a,(Y-y)/b);m=1/(1+np.exp(np.clip((q-1)*min(a,b)/.9,-30,30)));ca=np.maximum(ca,m);copa=copa*(1-m[...,None])+np.float32(cor)*m[...,None]
clara,media,escura=(43,51,59),(27,40,54),(21,34,48)
for g_ in((126,-62,44,38),(184,-58,40,36),(212,-31,35,32)):gomo(*g_,clara)
for g_ in((118,-42,54,40),(170,-37,44,38),(204,-6,38,34)):gomo(*g_,media)
for g_ in((130,-14,60,42),(176,0,50,40)):gomo(*g_,escura)
ca[X<104]=0
esp=cv2.remap(N,X,np.clip(t,0,400).astype(np.float32),cv2.INTER_LINEAR);ea=cv2.remap(arv[...,0].astype(np.float32),X,np.clip(t,0,400).astype(np.float32),cv2.INTER_LINEAR)
f=(np.clip(1-t/26,0,1))[...,None];C0=C*(1-ca[...,None])+copa*ca[...,None];ca=ca[...,None]
f=f*ea[...,None];C=C0*(1-f)+esp*f
# muro: espelha
mu=N[:,:108];idx=np.clip(t,0,279).astype(int)
C[:,:107]=N[idx[:,:107],np.arange(107)[None].repeat(H,0)]
C[:,107]=(C[:,106]+C[:,108])/2
O=np.where(top[...,None],C,O)
# lua no lugar novo
nx,ny=452,-46;rr=np.hypot(X-nx,Y-ny);livre=1-np.maximum(ca,np.pad(arv,((T,E),(0,0),(0,0))))
O+=brilho(np.maximum(rr,59))*livre*(rr>0)[...,None]
M=np.float32([[1,0,nx-cx],[0,1,ny-cy+T]]);lua=cv2.warpAffine(F,M,(720,H));O=O*(1-np.clip(59.5-rr,0,3)[...,None]/3)+lua*np.clip(59.5-rr,0,3)[...,None]/3
# --- calçada ---
rng=np.random.default_rng(4);ru=cv2.GaussianBlur(rng.normal(0,1,(H,720)).astype(np.float32),(0,0),14);ru/=ru.std();rf=cv2.GaussianBlur(rng.normal(0,1,(H,720)).astype(np.float32),(0,0),1.6);rf/=rf.std()
v=(Y-1280)/E
roxo=np.array([75,64,85],np.float32)*(1-.12*np.clip(v,0,1))[...,None];luz=np.array([135,93,84],np.float32)*(1-.10*np.clip(v,0,1))[...,None]
bx_=446-1.38*(Y-1280)-6*np.clip(v,0,1);w=1/(1+np.exp(-(X-bx_)/9))
P=roxo*(1-w[...,None])+luz*w[...,None]+(ru*1.5+rf*.8)[...,None]
def risca(P,y0,inc,esp,f):
    y=y0+inc*X;return P*(1-f*np.exp(-((Y-y)/esp)**4))[...,None]
P=risca(P,1352,.035,5,.16)
for (x,y,a,b,f) in((250,1318,34,8,.12),(560,1326,26,7,.09),(400,1392,40,9,.11),(660,1400,30,8,.09),(120,1400,30,8,.1)):
    q=((X-x)/a)**2+((Y-y)/b)**2;P=P*(1-f/(1+np.exp((q-1)*9)))[...,None]
# base do saco de lixo, que o vídeo corta
curva=lambda d:1280+np.where(d>0,.36*d-.0012*d*d,.36*d);yb=curva(107-X);som=curva(150-X)
P=P*(1-.2/(1+np.exp(np.clip((Y-som)/3,-30,30))))[...,None]
sc=(1/(1+np.exp(np.clip((Y-yb)/.8,-30,30))))[...,None];P=P*(1-sc)+np.array([28,22,30],np.float32)*sc
j=np.clip((Y-1262)/18,0,1)[...,None]*(1-0)
real=np.pad(N,((T,E),(0,0),(0,0)),mode='edge');so=((X>215)[...,None])
O=np.where(Y[...,None]>=1280,P,np.where(so,real*(1-j)+P*j,O) if False else O)
em=real[T+1270:T+1280].mean(0);em=cv2.GaussianBlur(em[None],(9,1),0)[0];pl=P[T+1282:T+1290].mean(0) # some a diferença de tom na emenda
k=np.clip(1-(Y-1280)/40,0,1)[...,None]*(Y>=1280)[...,None]
co2=cv2.GaussianBlur((em-pl)[None],(61,1),0)[0];co2*=np.clip((np.arange(720)-120)/50,0,1)[:,None];O=O+co2[None]*k
O=np.clip(O,0,255);np.save('fundo.npy',O);cv2.imwrite('fundo.png',cv2.cvtColor(np.uint8(O+.5),cv2.COLOR_RGB2BGR))

# fundo parado e limpo + só o cachorrinho se mexendo
import numpy as np, cv2, subprocess
from concurrent.futures import ThreadPoolExecutor
T,E=300,150;H=1280+T+E
A,B,F=np.load('A.npy',mmap_mode='r'),np.load('B.npy',mmap_mode='r'),np.load('fundo.npy')
fa=np.median(A[::6],0);fb=np.median(B[::6],0)
z=(slice(900,1100),slice(220,560));bias=(fb[z]-fa[z]).mean((0,1));print('ajuste de cor',bias)
s=np.maximum(A[::3].astype(np.float32).std(0).max(2),B[::3].astype(np.float32).std(0).max(2))
m=np.uint8((s>6)*255);m[:430]=0;m[885:]=0;m=cv2.medianBlur(m,5)
n,l,st,_=cv2.connectedComponentsWithStats(m);m=np.uint8(np.isin(l,[i for i in range(1,n) if st[i,4]>400])*255)
el=lambda k:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,el(61));m=cv2.dilate(m,el(19));m=cv2.GaussianBlur(m,(0,0),5);cv2.imwrite('mascara.png',m)
M=(m.astype(np.float32)/255)[430:900,:,None]
def cena(f,b):
    o=F.copy();p=o[T+430:T+900];p[:]=(f[430:900]+b)*M+p*(1-M);return np.uint8(np.clip(o+.5,0,255))
def grava(nome,V,idx,dobro=False):
    b=bias if V is A else 0
    W=lambda ext,arg:subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'720x{H}','-r','24','-i','-','-an',*arg,f'{nome}.{ext}'],stdin=subprocess.PIPE)
    ps=[W('mp4',['-c:v','libx264','-preset','slow','-crf','23','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-movflags','+faststart']),W('webm',['-c:v','libvpx-vp9','-crf','34','-b:v','0','-cpu-used','5','-row-mt','1'])]
    q=[(i,i) for i in idx]
    if dobro:
        q=[]
        for a,c in zip(idx,idx[1:]+idx[:1]):q+=[(a,a),(a,c)]
    for a,c in q:
        d=cena((V[a].astype(np.float32)+V[c])/2,b).tobytes()
        for p in ps:p.stdin.write(d)
    for p in ps:p.stdin.close()
    for p in ps:assert p.wait()==0
    print(nome,len(q)/24,'s')
r=lambda a,b:list(range(a-1,b)) # quadros contados a partir de 1
vai=lambda a,b:r(a,b)+r(a+1,b-1)[::-1]
C=[('1-triste',B,vai(1,192)),('2-carinho',A,r(30,64)),('3-confia',A,vai(64,73),True),('4-alegria',A,r(74,171)),('5-feliz',A,vai(172,192),True)]
if __name__=='__main__':
    cv2.imwrite('cena.png',cena(B[41].astype(np.float32),0)[...,::-1])
    with ThreadPoolExecutor(3) as e:list(e.map(lambda c:grava(*c),C))
