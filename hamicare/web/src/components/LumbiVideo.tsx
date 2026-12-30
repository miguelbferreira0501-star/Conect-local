// O Lumbi pulando na frente do fogo, na ofensiva. O pulo veio de um vídeo com o fundo recortado e virou oito
// tiras de quadros: a tela escolhe o quadro pelo relógio, então o movimento sai liso em qualquer celular, e o
// pulo começa assim que a primeira tira abre (as outras vão abrindo enquanto ele sobe).
// Só existe na pelagem Creme; nas outras cores entra o Lumbi desenhado, na cor da pessoa.
import { useEffect, useId, useRef } from 'react';
import t1 from '../assets/video/lumbi-pula-1.webp';
import t2 from '../assets/video/lumbi-pula-2.webp';
import t3 from '../assets/video/lumbi-pula-3.webp';
import t4 from '../assets/video/lumbi-pula-4.webp';
import t5 from '../assets/video/lumbi-pula-5.webp';
import t6 from '../assets/video/lumbi-pula-6.webp';
import t7 from '../assets/video/lumbi-pula-7.webp';
import t8 from '../assets/video/lumbi-pula-8.webp';
import parado from '../assets/video/lumbi-pula-parado.webp';
import { furLikeArt } from '../lib/ilustra';
import { PetAct } from './LivePet';

const TIRAS = [t1, t2, t3, t4, t5, t6, t7, t8];
/** 72 quadros de 360 x 494, 9 por tira, 48 por segundo. O primeiro pulo já sai no impulso (quadro 4). */
const F = { w: 360, h: 494, cols: 9, n: 72, fps: 48, de: 4 };
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

type Tira = { quadros: ImageBitmap | HTMLImageElement | null; abre: Promise<void> };
let tiras: Tira[] | null = null;

/** Abre uma tira já pronta para desenhar (sem abrir de novo a cada volta, que travava celular lento). */
async function abreTira(src: string): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(await (await fetch(src)).blob());
  } catch {
    const img = new Image();
    img.src = src;
    await img.decode();
    return img;
  }
}

/** Vai abrindo as tiras do pulo antes da hora, uma depois da outra, para ele não ficar parado quando a tela aparece. */
export function preparaPulo(fur: string) {
  if (tiras || !furLikeArt(fur) || typeof createImageBitmap !== 'function' || still()) return;
  let fila = Promise.resolve();
  tiras = TIRAS.map((src) => {
    const tira: Tira = { quadros: null, abre: fila };
    fila = tira.abre = fila.then(() => abreTira(src)).then((q) => void (tira.quadros = q), () => {});
    return tira;
  });
}

/** Solta a memória das tiras; na próxima vez elas abrem de novo. */
function soltaPulo(ts: Tira[]) {
  if (tiras === ts) tiras = null;
  for (const t of ts) void t.abre.then(() => t.quadros && 'close' in t.quadros && t.quadros.close());
}

function LumbiPula({ fur }: { fur: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = still() ? null : cv?.getContext('2d');
    if (!cv || !ctx) return;
    preparaPulo(fur);
    const fs = tiras;
    if (!fs) return;
    let raf = 0;
    let live = true;
    let last = -1;
    let t0 = 0;
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      t0 ||= t - (F.de / F.fps) * 1000;
      const k = Math.floor(((t - t0) / 1000) * F.fps) % F.n;
      if (k === last) return;
      const { quadros } = fs[Math.floor(k / F.cols)];
      // tira ainda abrindo: segura o quadro atual e o relógio, sem pular pedaço
      if (!quadros) {
        t0 = t - ((last + 0.5) / F.fps) * 1000;
        return;
      }
      last = k;
      ctx.clearRect(0, 0, F.w, F.h);
      ctx.drawImage(quadros, (k % F.cols) * F.w, 0, F.w, F.h, 0, 0, F.w, F.h);
      cv.style.backgroundImage = 'none';
    };
    void fs[0].abre.then(() => {
      if (live && fs[0].quadros) raf = requestAnimationFrame(draw);
    });
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      soltaPulo(fs);
    };
  }, [fur]);
  // enquanto a primeira tira abre (ou com menos movimento ligado), fica o primeiro quadro
  return <canvas ref={ref} className="lv-img" width={F.w} height={F.h} style={{ backgroundImage: `url(${parado})` }} />;
}

// ---------- O fogo da ofensiva ----------

const STEPS = 8;
/** Uma pose da labareda: três pontas que balançam, cada uma no seu tempo, sobre uma base redonda. */
function flame(k: number, seed: number) {
  const a = (k / STEPS) * Math.PI * 2 + seed;
  const n = (v: number) => v.toFixed(1);
  const lx = 46 + 10 * Math.sin(a + 0.6), ly = 112 + 16 * Math.cos(a);
  const mx = 152 + 14 * Math.sin(a), my = 14 + 12 * Math.cos(a * 2 + 0.8);
  const rx = 252 + 10 * Math.sin(a + 2.2), ry = 96 + 18 * Math.sin(a + 1.2);
  const v1 = 150 + 7 * Math.sin(a + 1.8), v2 = 142 + 7 * Math.cos(a + 0.9);
  return `M150 334 C64 334 14 284 14 214 C14 172 ${n(lx - 4)} ${n(ly + 38)} ${n(lx)} ${n(ly)} C${n(lx + 12)} ${n(ly + 26)} 78 ${n(v1 + 4)} 90 ${n(v1)} C104 112 ${n(mx - 34)} 74 ${n(mx)} ${n(my)} C${n(mx + 12)} 66 196 96 208 ${n(v2)} C226 ${n(v2 - 4)} ${n(rx - 8)} ${n(ry + 26)} ${n(rx)} ${n(ry)} C${n(rx + 10)} ${n(ry + 40)} 286 172 286 214 C286 284 236 334 150 334 Z`;
}
const LAYERS = [
  { seed: 0, s: 1, dur: '1.5s' },
  { seed: 1.4, s: 0.8, dur: '1.2s' },
  { seed: 2.9, s: 0.58, dur: '1s' },
].map((l) => ({ ...l, d: Array.from({ length: STEPS + 1 }, (_, k) => flame(k, l.seed)) }));

function Fogo() {
  const id = useId().replace(/:/g, '');
  const quieto = still();
  return (
    <svg className="lf-fire" viewBox="0 0 300 340" aria-hidden="true">
      <defs>
        {[['#FF5A2B', '#FF8A1F'], ['#FF9A1F', '#FFB92E'], ['#FFD23F', '#FFF0A8']].map(([a, b], i) => (
          <linearGradient key={i} id={`${id}${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
      </defs>
      {LAYERS.map((l, i) => (
        <g key={i} transform={`translate(${150 * (1 - l.s)} ${334 * (1 - l.s)}) scale(${l.s})`}>
          <path d={l.d[0]} fill={`url(#${id}${i})`}>
            {!quieto && <animate attributeName="d" dur={l.dur} repeatCount="indefinite" values={l.d.join(';')} />}
          </path>
        </g>
      ))}
    </svg>
  );
}

/** Ofensiva: o fogo acende atrás e o Lumbi pula na frente dele, com faíscas subindo. */
export function LumbiNoFogo({ fur }: { fur: string }) {
  return (
    <span className="lf" aria-hidden="true">
      <span className="lf-burst" />
      <span className="lf-back">
        <Fogo />
      </span>
      <span className="lf-sparks">
        {Array.from({ length: 12 }, (_, i) => (
          <i key={i} style={{ ['--i' as string]: i }} />
        ))}
      </span>
      <span className="lf-pet">{furLikeArt(fur) ? <LumbiPula fur={fur} /> : (
          <span className="lf-pulo">
            <PetAct t="comemora" size={180} quiet />
          </span>
        )}</span>
    </span>
  );
}
