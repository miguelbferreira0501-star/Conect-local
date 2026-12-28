// Os cenários das 12 arenas (e da Lua): cada uma com casa própria, paisagem e clima. Os desenhos ficam em ./arenas.
// O céu acompanha a hora do dia. Toque em árvores, flores, cogumelos e na casa: eles reagem.
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode, type MouseEvent } from 'react';
import { skyOf, type SkyTime } from './Scene';
import { TERRA } from './arenas/terra';
import { FANTASIA } from './arenas/fantasia';
import { mix, type Cena } from './arenas/kit';
import type { ArenaLook } from './arenas/tipo';
import { CompanionShape, EggShape } from './Companion';
import { companionOfArena, eggWarmth, HATCH_DAYS, PET_VOICE } from '../data/companions';
import { gameCfg } from '../lib/game';
import { play, type SoundId } from '../lib/sound';
import { useApp } from '../lib/store';

type Sky = [string, string];

const LOOKS: Record<string, ArenaLook> = { ...TERRA, ...FANTASIA };
export const ARENA_SCENE_IDS = Object.keys(LOOKS);
/** Cor do chão da arena (a página dela continua com essa cor). */
export const chaoDaArena = (id: string) => (LOOKS[id] ?? LOOKS.casinha).chao;
export const abaDaArena = (id: string) => (LOOKS[id] ?? LOOKS.casinha).aba;
export const ceuDaArena = (id: string) => (LOOKS[id] ?? LOOKS.casinha).ceu;

// ---------- Céu ----------

const Stars = ({ list }: { list: [number, number][] }) => (
  <>
    {list.map(([x, y], i) => (
      <circle key={i} className="twinkle" style={{ animationDelay: `${i * 0.37}s` }} cx={x} cy={y} r={i % 3 === 0 ? 1.8 : 1.2} fill="#fff" />
    ))}
  </>
);

const NIGHT_STARS: [number, number][] = [[40, 40], [96, 22], [150, 54], [210, 30], [262, 66], [360, 26], [380, 88], [120, 92], [230, 96], [300, 40]];
const Fireflies = ({ list }: { list: [number, number][] }) => (
  <>
    {list.map(([x, y], i) => (
      <circle key={i} className="firefly" style={{ animationDelay: `${i * 0.8}s` }} cx={x} cy={y} r="2.6" fill="#FFF49A" />
    ))}
  </>
);

/** Sol de borda ondulada, em dois tons. */
const Sol = ({ x, y, tarde }: { x: number; y: number; tarde: boolean }) => (
  <g transform={`translate(${x} ${y})`} data-tap="brilho">
    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={+(Math.cos((i * Math.PI) / 6) * 19).toFixed(1)} cy={+(Math.sin((i * Math.PI) / 6) * 19).toFixed(1)} r="6" fill={tarde ? '#FFC46B' : '#FFE27A'} />)}
    <circle r="20" fill={tarde ? '#FFC46B' : '#FFE27A'} />
    <circle r="15.5" fill={tarde ? '#FF9F5A' : '#FFC44E'} />
  </g>
);
const Lua = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="30" fill="#FFF6D8" opacity="0.12" />
    <circle r="20" fill="#FFF3CF" />
    <circle cx="-6" cy="-5" r="4" fill="#EEDDAE" /><circle cx="6" cy="4" r="5.4" fill="#EEDDAE" /><circle cx="-4" cy="9" r="2.6" fill="#EEDDAE" />
  </g>
);

function skyFor(look: ArenaLook, time: SkyTime): Sky {
  if (look.fixo || time === 'dia') return look.ceu;
  if (time === 'noite') return ['#3A4C96', '#7E8FCB'];
  if (time === 'amanhecer') return [mix(look.ceu[0], '#F7B6C8', 0.35), mix(look.ceu[1], '#FFE3C2', 0.75)];
  return [mix(look.ceu[0], '#F08A6E', 0.45), mix(look.ceu[1], '#FFD08A', 0.8)];
}

/** Partículas do clima de cada arena. */
export function Ambient({ kind, night }: { kind: ArenaLook['ambient']; night: boolean }) {
  switch (kind) {
    case 'petalas':
      return night ? (
        <Fireflies list={[[110, 200], [300, 214], [250, 186], [356, 232]]} />
      ) : (
        <>{[40, 140, 240, 340].map((x, i) => <ellipse key={i} className="fall-slow" style={{ animationDelay: `${i * 1.4}s` }} cx={x} cy="-10" rx="4" ry="2.4" fill="#FFB3C7" />)}</>
      );
    case 'fumaca':
      return night ? <Fireflies list={[[220, 230], [360, 220]]} /> : null;
    case 'folhas':
      return night ? (
        <Fireflies list={[[150, 220], [210, 200], [330, 230], [380, 210], [60, 240]]} />
      ) : (
        <>{[60, 160, 260, 360].map((x, i) => <path key={i} className="fall-slow" style={{ animationDelay: `${i * 1.3}s` }} d={`M${x} -10 q5 -6 10 0 q-5 6 -10 0`} fill={i % 2 ? '#8CC084' : '#FFD25A'} />)}</>
      );
    case 'ondas':
      return night ? null : <>{[[180, 120], [210, 110]].map(([x, y], i) => <path key={i} className="bird-fly" style={{ animationDelay: `${i * 2}s` }} d={`M${x} ${y} q5 -5 10 0 q5 -5 10 0`} stroke="#5D7488" strokeWidth="2" fill="none" strokeLinecap="round" />)}</>;
    case 'neve':
      return <>{Array.from({ length: 14 }, (_, i) => <circle key={i} className="snow-fall" style={{ animationDelay: `${(i * 0.53) % 6}s`, animationDuration: `${6 + (i % 4)}s` }} cx={(i * 29) % 400} cy="-6" r={1.6 + (i % 3)} fill="#fff" />)}</>;
    case 'bolhas':
      return <>{Array.from({ length: 9 }, (_, i) => <circle key={i} className="bubble-rise" style={{ animationDelay: `${i * 0.7}s` }} cx={40 + i * 42} cy="300" r={2 + (i % 3) * 2} fill="none" stroke="#fff" strokeWidth="1.6" opacity="0.8" />)}</>;
    case 'brilhos':
      return <>{[[40, 60], [130, 40], [220, 70], [300, 30], [370, 110], [180, 120]].map(([x, y], i) => <path key={i} className="twinkle" style={{ animationDelay: `${i * 0.45}s` }} d={`M${x} ${y - 5} Q${x + 1} ${y - 1} ${x + 5} ${y} Q${x + 1} ${y + 1} ${x} ${y + 5} Q${x - 1} ${y + 1} ${x - 5} ${y} Q${x - 1} ${y - 1} ${x} ${y - 5}Z`} fill={night ? '#FFF3B0' : '#fff'} />)}</>;
    default:
      return null;
  }
}

// ---------- Toques: cada coisa reage do seu jeito (som, partículas e um pulinho) ----------

type Fx = 'folhas' | 'petalas' | 'coracoes' | 'bolhas' | 'brilhos' | 'notas';
export const TAP: Record<string, { sound: SoundId; fx: Fx; anim?: string }> = {
  arvore: { sound: 'sacudir', fx: 'folhas' },
  flor: { sound: 'brilho', fx: 'petalas' },
  casa: { sound: 'pronto', fx: 'coracoes' },
  cogumelo: { sound: 'quica', fx: 'brilhos', anim: 'is-boing' },
  bola: { sound: 'quica', fx: 'brilhos', anim: 'is-boing' },
  agua: { sound: 'bolha', fx: 'bolhas' },
  brilho: { sound: 'brilho', fx: 'brilhos' },
  bau: { sound: 'bau-abre', fx: 'brilhos' },
  foguete: { sound: 'magia', fx: 'brilhos', anim: 'is-launch' },
  boneco: { sound: 'risada', fx: 'coracoes' },
  bicho: { sound: 'iii', fx: 'coracoes', anim: 'is-boing' },
  carta: { sound: 'enviar', fx: 'coracoes' },
  sino: { sound: 'pronto', fx: 'notas' },
  gato: { sound: 'ronrom', fx: 'coracoes' },
  '': { sound: 'pega', fx: 'brilhos' },
};

interface Burst {
  id: number;
  x: number;
  y: number;
  fx: Fx;
}

function Particle({ fx, x, y, i }: { fx: Fx; x: number; y: number; i: number }) {
  switch (fx) {
    case 'folhas':
      return <path d={`M${x} ${y} q4 -5 8 0 q-4 5 -8 0`} fill={i % 2 ? '#FFB347' : '#5FBF77'} />;
    case 'petalas':
      return <ellipse cx={x} cy={y} rx="3.4" ry="2.2" fill={i % 2 ? '#FFB3C7' : '#FFFFFF'} />;
    case 'coracoes':
      return <path d={`M${x} ${y + 4} C${x - 6} ${y} ${x - 4} ${y - 5} ${x} ${y - 2} C${x + 4} ${y - 5} ${x + 6} ${y} ${x} ${y + 4} Z`} fill={i % 2 ? '#FF6F91' : '#FF9FC2'} />;
    case 'bolhas':
      return <circle cx={x} cy={y} r={2 + (i % 3)} fill="none" stroke="#FFFFFF" strokeWidth="1.4" />;
    case 'notas':
      return (
        <text x={x} y={y} fontSize="12" fontWeight="800" fill={i % 2 ? '#7E57D6' : '#F6B94A'} fontFamily="sans-serif">
          {i % 2 ? '♪' : '♫'}
        </text>
      );
    default:
      return <path d={`M${x} ${y - 4} Q${x + 1} ${y - 1} ${x + 4} ${y} Q${x + 1} ${y + 1} ${x} ${y + 4} Q${x - 1} ${y + 1} ${x - 4} ${y} Q${x - 1} ${y - 1} ${x} ${y - 4} Z`} fill={i % 2 ? '#FFE27A' : '#FFFFFF'} />;
  }
}

function BurstFx({ b }: { b: Burst }) {
  const n = 6;
  return (
    <g pointerEvents="none">
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + (b.id % 7) * 0.4;
        const dx = Math.cos(a) * (14 + (i % 3) * 8);
        const dy = b.fx === 'folhas' ? 24 + (i % 3) * 10 : -20 - (i % 3) * 9 + Math.sin(a) * 6;
        return (
          <g key={i} className="burst-p" style={{ '--dx': `${dx.toFixed(1)}px`, '--dy': `${dy.toFixed(1)}px`, animationDelay: `${i * 30}ms` } as CSSProperties}>
            <Particle fx={b.fx} x={b.x} y={b.y} i={i} />
          </g>
        );
      })}
    </g>
  );
}

interface Peek {
  id: number;
  x: number;
  y: number;
}

/** O pet desta arena (ou o ovo dele) espia do lado da casa. */
function PeekPet({ arenaN, peek }: { arenaN: number; peek: Peek }) {
  const s = useApp();
  const pet = companionOfArena(arenaN);
  const got = pet ? s.companions?.got[pet.id] : undefined;
  if (!pet || !got) return null;
  const warmth = got.hatched ? HATCH_DAYS : eggWarmth(s.days, got.at);
  const say = got.hatched ? `Oi! Sou ${pet.name}` : warmth >= HATCH_DAYS ? 'Vou nascer!' : '?';
  const w = say.length * 5.6 + 14;
  return (
    <g key={peek.id} className="peek-pop" style={{ transformOrigin: `${peek.x}px ${peek.y}px` }} pointerEvents="none">
      <svg x={peek.x - 24} y={peek.y - 46} width="48" height="48" viewBox="0 0 100 100" overflow="visible">
        {got.hatched ? <CompanionShape pet={pet} /> : <EggShape colors={pet.egg} warmth={warmth} />}
      </svg>
      <g transform={`translate(${Math.min(398 - w, peek.x + 10)} ${peek.y - 62})`}>
        <rect x="0" y="-12" width={w} height="17" rx="8.5" fill="#FFFFFF" opacity="0.95" />
        <text x={w / 2} y="0.5" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4B3F66" fontFamily="sans-serif">
          {say}
        </text>
      </g>
    </g>
  );
}

let tapSeq = 0;

interface Props {
  arena: string;
  time?: SkyTime;
  height?: number | string;
  children?: ReactNode;
  overlay?: ReactNode;
  fade?: boolean;
  /** Miniatura (mapa): sem partículas e sem toques. */
  mini?: boolean;
  /** Arena ainda bloqueada: aparece colorida, com o cadeado por cima (quem usa põe o selo). */
  locked?: boolean;
  /** 'meet' mostra o cenário inteiro (sem cortar as laterais). */
  fit?: 'slice' | 'meet';
  className?: string;
  /** Paisagem larga (o dobro): laterais com vegetação e decoração do tema. Padrão: sim (menos na miniatura e no 'meet'). */
  wide?: boolean;
}

/** Estrelinhas a mais nas laterais (de noite). */
const WING_STARS: [number, number][] = [[-180, 30], [-140, 80], [-90, 24], [-40, 60], [430, 40], [480, 90], [530, 28], [580, 70], [-160, 120], [560, 120]];

export function ArenaScene({ arena, time = skyOf(), height = 300, children, overlay, fade, mini, locked, fit = 'slice', className = '', wide }: Props) {
  const look = LOOKS[arena] ?? LOOKS.casinha;
  const isWide = wide ?? (!mini && fit === 'slice');
  const X0 = isWide ? -200 : 0;
  const VW = isWide ? 800 : 400;
  const uid = useId().replace(/:/g, '');
  const night = time === 'noite';
  const [top, bottom] = skyFor(look, time);
  // o desenho junta em `luzes` o que acende de noite; o escuro vem por cima dele e, por cima do escuro, as luzes.
  const cena: Cena = { night, time, id: uid, luzes: [] };
  const desenho = look.draw(cena);
  const astro = look.sol;
  const arenaN = gameCfg().arenas.find((a) => a.id === arena)?.n ?? 0;
  const s = useApp();
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [peek, setPeek] = useState<Peek | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  function onTap(e: MouseEvent<SVGSVGElement>) {
    const el = (e.target as Element).closest('[data-tap]') as SVGGraphicsElement | null;
    if (!el) return;
    const kind = el.getAttribute('data-tap') ?? '';
    const t = TAP[kind] ?? TAP[''];
    const anim = t.anim ?? 'is-tapped';
    el.classList.remove(anim);
    void el.getBBox?.();
    el.classList.add(anim);
    later(() => el.classList.remove(anim), 700);
    const svg = e.currentTarget;
    const m = svg.getScreenCTM();
    if (!m) return;
    const inv = m.inverse();
    const toSvg = (x: number, y: number) => {
      const pt = svg.createSVGPoint();
      pt.x = x;
      pt.y = y;
      return pt.matrixTransform(inv);
    };
    const p = toSvg(e.clientX, e.clientY);
    const id = ++tapSeq;
    play(t.sound, { step: id % 5 });
    setBursts((b) => [...b.slice(-5), { id, x: p.x, y: p.y, fx: t.fx }]);
    later(() => setBursts((b) => b.filter((x) => x.id !== id)), 1100);
    // Tocou na casa: o pet desta arena (ou o ovo dele) espia do lado.
    if (kind === 'casa' && arenaN && !locked) {
      const r = el.getBoundingClientRect();
      const corner = toSvg(r.right, r.bottom);
      const x = Math.max(28, Math.min(372, corner.x - 6));
      const y = Math.max(70, Math.min(294, corner.y - 2));
      setPeek({ id, x, y });
      const pet = companionOfArena(arenaN);
      const got = pet ? s.companions?.got[pet.id] : undefined;
      if (pet && got) later(() => play(got.hatched ? PET_VOICE[pet.kind] : 'bau-treme'), 380);
      later(() => setPeek((cur) => (cur?.id === id ? null : cur)), 3400);
    }
  }

  return (
    <div className={`scene arena-scene ${locked ? 'is-locked' : ''} ${mini ? 'is-mini' : ''} ${className}`} style={{ height }} data-arena={arena}>
      <svg className="absolute inset-0 h-full w-full" viewBox={`${X0} 0 ${VW} 300`} preserveAspectRatio={`xMidYMax ${fit}`} aria-hidden="true" onClick={mini ? undefined : onTap}>
        <defs>
          <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={top} />
            <stop offset="1" stopColor={bottom} />
          </linearGradient>
          <clipPath id={`quadro-${uid}`}>
            <rect x={X0} width={VW} height="300" />
          </clipPath>
        </defs>
        <rect x={X0} width={VW} height="300" fill={`url(#sky-${uid})`} />
        {look.estrelas && <Stars list={isWide ? [...NIGHT_STARS, ...WING_STARS] : NIGHT_STARS} />}
        {astro && (night ? <Lua x={astro[0]} y={astro[1]} /> : <Sol x={astro[0]} y={astro[1]} tarde={time !== 'dia'} />)}
        {desenho}
        {night && <rect x={X0} width={VW} height="300" fill="#1B2350" opacity={look.fixo ? 0.22 : 0.46} pointerEvents="none" />}
        {time === 'entardecer' && !look.fixo && <rect x={X0} width={VW} height="300" fill="#E8743C" opacity="0.13" pointerEvents="none" />}
        {night && !look.fixo && <Stars list={isWide ? [...NIGHT_STARS, ...WING_STARS] : NIGHT_STARS} />}
        <g pointerEvents="none">{cena.luzes}</g>
        {!mini && (
          <g clipPath={`url(#quadro-${uid})`}>
            <Ambient kind={look.ambient} night={night} />
          </g>
        )}
        {!mini && peek && <PeekPet arenaN={arenaN} peek={peek} />}
        {!mini && bursts.map((b) => <BurstFx key={b.id} b={b} />)}
      </svg>
      {fade && <div className="scene-fade" aria-hidden="true" />}
      {children && <div className="pointer-events-none relative z-[1] flex h-full items-end justify-center pb-3"><div className="pointer-events-auto">{children}</div></div>}
      {overlay && <div className="absolute inset-x-3 top-3 z-[2]">{overlay}</div>}
    </div>
  );
}
