// Animações do Lumbi vindas dos vídeos (fundo recortado, laço contínuo): pulando de alegria e sentadinho.
// Só existem na pelagem Creme; nas outras cores entra o Lumbi desenhado, na cor da pessoa.
import { useId } from 'react';
import pula from '../assets/video/lumbi-pula.webp';
import pulaParado from '../assets/video/lumbi-pula-parado.webp';
import senta from '../assets/video/lumbi-senta.webp';
import sentaParado from '../assets/video/lumbi-senta-parado.webp';
import { furLikeArt } from '../lib/ilustra';
import { Hamster } from './Hamster';
import { PetAct } from './LivePet';

const CLIPS = { pula: [pula, pulaParado, 440, 604], senta: [senta, sentaParado, 420, 429] } as const;

/** Quem pediu menos movimento no celular vê a figura parada. */
export function LumbiClip({ clip, className }: { clip: keyof typeof CLIPS; className?: string }) {
  const [src, still, w, h] = CLIPS[clip];
  return (
    <picture>
      <source srcSet={still} media="(prefers-reduced-motion: reduce)" />
      <img className={`lv-img ${className ?? ''}`} src={src} alt="" width={w} height={h} draggable={false} />
    </picture>
  );
}

/** O Lumbi sentadinho que acompanha as perguntas do começo. */
export function LumbiSentado({ fur, label }: { fur: string; label: string }) {
  if (!furLikeArt(fur)) return <Hamster fur={fur} phase={0} mood="feliz" outfit={{ chapeu: null, oculos: null, roupa: null, acessorio: null }} size={104} label={label} />;
  return (
    <span role="img" aria-label={label}>
      <LumbiClip clip="senta" className="lv-senta" />
    </span>
  );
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
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function Fogo() {
  const id = useId().replace(/:/g, '');
  const parado = still();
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
            {!parado && <animate attributeName="d" dur={l.dur} repeatCount="indefinite" values={l.d.join(';')} />}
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
      <span className="lf-pet">{furLikeArt(fur) ? <LumbiClip clip="pula" /> : <PetAct t="comemora" size={180} quiet />}</span>
    </span>
  );
}
