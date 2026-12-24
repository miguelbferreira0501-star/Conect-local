// O Lumbi pulando na frente do fogo, na ofensiva. O pulo veio de um vídeo com o fundo recortado e virou uma
// folha de quadros: a tela escolhe o quadro pelo relógio, então o movimento sai liso em qualquer celular.
// Só existe na pelagem Creme; nas outras cores entra o Lumbi desenhado, na cor da pessoa.
import { useEffect, useId, useRef } from 'react';
import folha from '../assets/video/lumbi-pula.webp';
import parado from '../assets/video/lumbi-pula-parado.webp';
import { furLikeArt } from '../lib/ilustra';
import { PetAct } from './LivePet';

/** Folha de quadros: 72 quadros de 360 x 494, 9 por linha, 48 por segundo. */
const F = { w: 360, h: 494, cols: 9, n: 72, fps: 48 };
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function LumbiPula() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = still() ? null : cv?.getContext('2d');
    if (!cv || !ctx) return;
    let raf = 0;
    let live = true;
    let last = -1;
    const img = new Image();
    img.src = folha;
    const start = () => {
      if (!live) return;
      const t0 = performance.now();
      const draw = (t: number) => {
        const k = Math.floor((Math.max(0, t - t0) / 1000) * F.fps) % F.n;
        if (k !== last) {
          last = k;
          ctx.clearRect(0, 0, F.w, F.h);
          ctx.drawImage(img, (k % F.cols) * F.w, Math.floor(k / F.cols) * F.h, F.w, F.h, 0, 0, F.w, F.h);
          cv.style.backgroundImage = 'none';
        }
        raf = requestAnimationFrame(draw);
      };
      raf = requestAnimationFrame(draw);
    };
    img.decode().then(start, () => {});
    return () => {
      live = false;
      cancelAnimationFrame(raf);
    };
  }, []);
  // enquanto a folha carrega (ou com menos movimento ligado), fica o primeiro quadro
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
      <span className="lf-pet">{furLikeArt(fur) ? <LumbiPula /> : <PetAct t="comemora" size={180} quiet />}</span>
    </span>
  );
}
