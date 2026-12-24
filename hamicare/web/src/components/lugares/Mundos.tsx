// Mundos temáticos para o Lumbi passear: Velho Oeste, Vila Nevada, Parque de Diversões, Praia e Pracinha.
// Tudo em 3/4 (vista oblíqua): cada prédio mostra a frente iluminada e uma lateral mais escura que foge para
// o fundo, os telhados aparecem inclinados e as coisas redondas (barril, carrossel, farol) têm tampa de
// elipse. Poucos elementos, grandes, em camadas (fundo, prédios, chão), e o meio de baixo livre para o Lumbi.
// Quadro de 565 × 330 (o mesmo da casa do Início).
import type { ReactNode } from 'react';
import { dk, lt } from '../casa/base';

const W = 565;
const H = 330;
const FONT = "'Baloo 2', ui-rounded, system-ui, sans-serif";
const WHITE = '#FFFFFF';

type V = [number, number];
const P = (pts: V[]) => `M${pts.map(([x, y]) => `${+x.toFixed(1)} ${+y.toFixed(1)}`).join('L')}Z`;
const Poly = ({ pts, fill, o }: { pts: V[]; fill: string; o?: number }) => <path d={P(pts)} fill={fill} opacity={o} />;

// ---------- geometria 3/4 ----------

/** Vetor de profundidade (por unidade): para o fundo vai um pouco para o lado e para cima. */
const OX = 0.6;
const OY = -0.34;

interface Blk {
  /** canto de baixo, à esquerda, da frente */
  x: number;
  y: number;
  w: number;
  h: number;
  d: number;
  /** lateral do lado esquerdo (prédio à direita do quadro) */
  flip?: boolean;
}
const dvec = (b: Blk): V => [(b.flip ? -1 : 1) * b.d * OX, b.d * OY];
/** Ponto na frente: u de 0 a 1 na largura, v de 0 a 1 na altura (de baixo para cima). */
const fp = (b: Blk, u: number, v: number): V => [b.x + u * b.w, b.y - v * b.h];
/** Ponto na lateral: u de 0 (quina da frente) a 1 (fundo), v de 0 a 1 na altura. */
function sp(b: Blk, u: number, v: number): V {
  const [dx, dy] = dvec(b);
  const x0 = b.flip ? b.x : b.x + b.w;
  return [x0 + u * dx, b.y + u * dy - v * b.h];
}
const fq = (b: Blk, u0: number, v0: number, u1: number, v1: number): V[] => [fp(b, u0, v0), fp(b, u1, v0), fp(b, u1, v1), fp(b, u0, v1)];
const sq = (b: Blk, u0: number, v0: number, u1: number, v1: number): V[] => [sp(b, u0, v0), sp(b, u1, v0), sp(b, u1, v1), sp(b, u0, v1)];

/** Caixa: frente, lateral (mais escura) e tampo. */
function Block({ b, front, side, top }: { b: Blk; front: string; side?: string; top?: string }) {
  const [dx, dy] = dvec(b);
  const T: V[] = [fp(b, 0, 1), fp(b, 1, 1), [b.x + b.w + dx, b.y - b.h + dy], [b.x + dx, b.y - b.h + dy]];
  return (
    <g>
      <Poly pts={T} fill={top ?? lt(front, 0.12)} />
      <Poly pts={sq(b, 0, 0, 1, 1)} fill={side ?? dk(front, 0.2)} />
      <Poly pts={fq(b, 0, 0, 1, 1)} fill={front} />
    </g>
  );
}

/** Telhado de duas águas com a ponta virada para a frente (a cumeeira vai para o fundo). */
function RoofFront({ b, rh, c, e = 6, wall }: { b: Blk; rh: number; c: string; e?: number; wall: string }) {
  const [dx, dy] = dvec(b);
  const top = b.y - b.h;
  const peak: V = [b.x + b.w / 2, top - rh];
  const near: V = b.flip ? [b.x - e, top + e * 0.6] : [b.x + b.w + e, top + e * 0.6];
  const far: V = b.flip ? [b.x + b.w + e, top + e * 0.6] : [b.x - e, top + e * 0.6];
  return (
    <g>
      {/* lateral do telhado (o lado que dá para ver) */}
      <Poly pts={[peak, near, [near[0] + dx, near[1] + dy], [peak[0] + dx, peak[1] + dy]]} fill={dk(c, 0.1)} />
      {/* empena (parede triangular da frente) e a beirada do telhado */}
      <Poly pts={[[b.x, top], [b.x + b.w / 2, top - rh + 3], [b.x + b.w, top]]} fill={wall} />
      <path d={`M${far[0]} ${far[1]} L${peak[0]} ${peak[1]} L${near[0]} ${near[1]}`} stroke={c} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" fill="none" />
    </g>
  );
}

/** Telhado de duas águas com a cumeeira na largura (a frente mostra a água inclinada). */
function RoofSide({ b, rh, c, e = 7, gable }: { b: Blk; rh: number; c: string; e?: number; gable: string }) {
  const [dx, dy] = dvec(b);
  const top = b.y - b.h;
  const L = b.x - e;
  const Rr = b.x + b.w + e;
  const rx = dx / 2;
  const ry = dy / 2 - rh;
  return (
    <g>
      {/* água de trás (aparece um pouquinho por cima) */}
      <Poly pts={[[L + rx, top + ry], [Rr + rx, top + ry], [Rr + dx, top + dy], [L + dx, top + dy]]} fill={dk(c, 0.16)} />
      {/* empena na lateral */}
      <Poly pts={b.flip ? [[b.x, top], [b.x + dx, top + dy], [b.x + rx, top + ry]] : [[b.x + b.w, top], [b.x + b.w + dx, top + dy], [b.x + b.w + rx, top + ry]]} fill={gable} />
      {/* água da frente */}
      <Poly pts={[[L, top + 4], [Rr, top + 4], [Rr + rx, top + ry], [L + rx, top + ry]]} fill={c} />
      <Poly pts={[[L, top + 4], [Rr, top + 4], [Rr + 0.6, top + 8], [L - 0.6, top + 8]]} fill={dk(c, 0.22)} />
    </g>
  );
}

/** Janela na frente (com caixilho em cruz e reflexo). */
function WinF({ b, u0, v0, u1, v1, frame, glass = '#9DD2F2', cross = true }: { b: Blk; u0: number; v0: number; u1: number; v1: number; frame: string; glass?: string; cross?: boolean }) {
  const [x0, y1] = fp(b, u0, v0);
  const [x1, y0] = fp(b, u1, v1);
  const w = x1 - x0;
  const h = y1 - y0;
  return (
    <g>
      <rect x={x0 - 2.5} y={y0 - 2.5} width={w + 5} height={h + 5} rx={2} fill={frame} />
      <rect x={x0} y={y0} width={w} height={h} rx={1} fill={glass} />
      <path d={`M${x0 + w * 0.15} ${y1} L${x0 + w * 0.55} ${y0} H${x0 + w * 0.78} L${x0 + w * 0.38} ${y1} Z`} fill={WHITE} opacity={0.3} />
      {cross && <path d={`M${x0 + w / 2} ${y0} V${y1} M${x0} ${y0 + h / 2} H${x1}`} stroke={frame} strokeWidth={2.2} />}
    </g>
  );
}
/** Janela na lateral (deformada junto com a parede). */
function WinS({ b, u0, v0, u1, v1, frame, glass = '#7FB6DA' }: { b: Blk; u0: number; v0: number; u1: number; v1: number; frame: string; glass?: string }) {
  const pad = 0.04;
  return (
    <g>
      <Poly pts={sq(b, u0 - pad, v0 - pad * 0.6, u1 + pad, v1 + pad * 0.6)} fill={frame} />
      <Poly pts={sq(b, u0, v0, u1, v1)} fill={glass} />
      <Poly pts={sq(b, (u0 + u1) / 2 - 0.012, v0, (u0 + u1) / 2 + 0.012, v1)} fill={frame} />
    </g>
  );
}

/** Cilindro em pé: corpo e tampa elíptica. */
function Cyl({ cx, y, rx, h, c, top, ry = rx * 0.32 }: { cx: number; y: number; rx: number; h: number; c: string; top?: string; ry?: number }) {
  return (
    <g>
      <path d={`M${cx - rx} ${y - h} V${y} A${rx} ${ry} 0 0 0 ${cx + rx} ${y} V${y - h} Z`} fill={c} />
      <path d={`M${cx + rx * 0.35} ${y - h} V${y + ry * 0.92} A${rx} ${ry} 0 0 0 ${cx + rx} ${y} V${y - h} Z`} fill={dk(c, 0.14)} />
      <ellipse cx={cx} cy={y - h} rx={rx} ry={ry} fill={top ?? lt(c, 0.18)} />
    </g>
  );
}

function Sky({ id, a, b }: { id: string; a: string; b: string }) {
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id})`} />
    </>
  );
}
function Cloud({ x, y, s = 1, o = 0.95 }: { x: number; y: number; s?: number; o?: number }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M-40 10 Q-44 -4 -28 -6 Q-24 -22 -4 -20 Q10 -30 24 -16 Q42 -18 42 0 Q50 10 34 12 H-30 Q-46 14 -40 10 Z" fill={WHITE} opacity={o} />;
}
function Shadow({ x, y, w, o = 0.12 }: { x: number; y: number; w: number; o?: number }) {
  return <ellipse cx={x} cy={y} rx={w / 2} ry={Math.max(3, w / 9)} fill="#2B2140" opacity={o} />;
}
function Sign({ x, y, w, h = 26, label, c, ink, size = 17 }: { x: number; y: number; w: number; h?: number; label: string; c: string; ink: string; size?: number }) {
  return (
    <g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={5} fill={dk(c, 0.18)} />
      <rect x={x - w / 2 + 3} y={y - h / 2 + 3} width={w - 6} height={h - 6} rx={4} fill={c} />
      <text x={x} y={y + size * 0.34} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} fill={ink} letterSpacing="0.5">
        {label}
      </text>
    </g>
  );
}
function Bunting({ x1, y1, x2, y2, sag, colors, n }: { x1: number; y1: number; x2: number; y2: number; sag: number; colors: string[]; n: number }) {
  return (
    <g>
      <path d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}`} stroke="#5E4E5E" strokeWidth="1.4" fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 0.5) / n;
        const x = x1 + (x2 - x1) * t;
        const y = y1 + (y2 - y1) * t + Math.sin(Math.PI * t) * sag;
        return <path key={i} d={`M${x - 7} ${y} H${x + 7} L${x} ${y + 13} Z`} fill={colors[i % colors.length]} />;
      })}
    </g>
  );
}

// ---------- Velho Oeste ----------

function Cactus({ x, y, s = 1, c = '#4FA26B' }: { x: number; y: number; s?: number; c?: string }) {
  const d = dk(c, 0.16);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow x={2} y={0} w={44} />
      <rect x={-9} y={-70} width={18} height={70} rx={9} fill={c} />
      <rect x={2} y={-68} width={7} height={66} rx={3.5} fill={d} />
      <path d="M-9 -32 H-20 Q-27 -32 -27 -39 V-52 Q-27 -59 -21.5 -59 Q-16 -59 -16 -52 V-42 H-9 Z" fill={c} />
      <path d="M9 -24 H20 Q27 -24 27 -31 V-46 Q27 -53 21.5 -53 Q16 -53 16 -46 V-34 H9 Z" fill={d} />
      {[-58, -44, -30, -16].map((yy) => <path key={yy} d={`M-4 ${yy} h2 M3 ${yy + 6} h2`} stroke={lt(c, 0.4)} strokeWidth={1.6} strokeLinecap="round" />)}
    </g>
  );
}

function Faroeste({ uid }: { uid: string }) {
  const ground = '#C98B55';
  const barn: Blk = { x: -30, y: 214, w: 118, h: 74, d: 46 };
  const chapel: Blk = { x: 118, y: 206, w: 84, h: 62, d: 64 };
  const tower: Blk = { x: 144, y: 144, w: 32, h: 34, d: 24 };
  const saloon: Blk = { x: 318, y: 218, w: 150, h: 128, d: 44, flip: false };
  const shop: Blk = { x: 470, y: 214, w: 110, h: 84, d: 30 };
  return (
    <>
      <Sky id={`s${uid}`} a="#4E9BE0" b="#A6D3F5" />
      <Cloud x={92} y={48} s={0.8} />
      <Cloud x={268} y={30} s={0.6} />
      {/* dunas e morros de topo reto lá longe */}
      <path d="M-10 196 Q60 150 140 170 Q200 120 300 160 Q380 110 470 150 Q530 130 580 150 V220 H-10 Z" fill="#EBB775" />
      <path d="M220 150 V126 L236 108 H300 L316 126 V150 Z" fill="#E2A863" />
      <path d="M-10 205 Q120 176 260 196 T580 186 V230 H-10 Z" fill="#DE9F5E" />
      {/* celeiro vermelho (cortado pela borda) */}
      <Block b={barn} front="#C4543E" />
      <RoofSide b={barn} rh={26} c="#7C3A2E" gable="#A84634" />
      <rect x={4} y={160} width={52} height={54} rx={2} fill="#7C3A2E" />
      <path d="M8 164 L52 210 M52 164 L8 210" stroke="#F6E6CC" strokeWidth={4} />
      <rect x={4} y={160} width={52} height={54} rx={2} fill="none" stroke="#F6E6CC" strokeWidth={4} />
      <WinS b={barn} u0={0.25} v0={0.5} u1={0.7} v1={0.82} frame="#F6E6CC" glass="#5A3A2E" />
      {/* capela branca com torre do sino */}
      <Block b={chapel} front="#F7EFDF" side="#DCCDB2" />
      {[0.2, 0.5, 0.8].map((u) => (
        <Poly key={u} pts={sq(chapel, u - 0.08, 0.32, u + 0.08, 0.72)} fill="#7FA7C9" />
      ))}
      <RoofFront b={chapel} rh={34} c="#8A7558" wall="#F7EFDF" />
      <path d={`M${chapel.x + 28} ${chapel.y} V${chapel.y - 30} a14 14 0 0 1 28 0 V${chapel.y} Z`} fill="#7A5A44" />
      <circle cx={chapel.x + 42} cy={chapel.y - 50} r={8} fill="#7FA7C9" stroke="#E4D8C2" strokeWidth={3} />
      <Block b={tower} front="#F7EFDF" side="#DCCDB2" />
      <rect x={tower.x + 6} y={tower.y - 28} width={20} height={20} rx={10} fill="#5D4A3A" />
      <path d={`M${tower.x + 10} ${tower.y - 12} q6 -14 12 0 Z`} fill="#E8B547" />
      <Poly pts={[[tower.x - 5, tower.y - tower.h], [tower.x + tower.w / 2 + 5, tower.y - tower.h - 32], [tower.x + tower.w + 5, tower.y - tower.h]]} fill="#C9B48E" />
      <Poly pts={[[tower.x + tower.w / 2 + 5, tower.y - tower.h - 32], [tower.x + tower.w + 5, tower.y - tower.h], [tower.x + tower.w + 5 + tower.d * OX, tower.y - tower.h + tower.d * OY]]} fill="#A89272" />
      {/* saloon de dois andares (fachada alta reta, varanda com grade) */}
      <Block b={saloon} front="#B9693E" side="#8B4A2C" top="#C9804F" />
      {Array.from({ length: 11 }, (_, i) => <rect key={i} x={saloon.x} y={saloon.y - saloon.h + 6 + i * 11.6} width={saloon.w} height={1.6} fill="#A65B34" />)}
      <rect x={saloon.x - 6} y={saloon.y - saloon.h - 6} width={saloon.w + 12} height={14} rx={2} fill="#4F3A33" />
      <Sign x={saloon.x + saloon.w / 2} y={saloon.y - 103} w={110} label="OESTE" c="#F0B54A" ink="#5A3420" size={19} />
      {[0.14, 0.86].map((u) => <WinF key={u} b={saloon} u0={u - 0.07} v0={0.62} u1={u + 0.07} v1={0.78} frame="#F3E2C2" glass="#3E2E2A" />)}
      {[0.2, 0.45, 0.7].map((u) => <WinS key={u} b={saloon} u0={u - 0.08} v0={0.58} u1={u + 0.08} v1={0.76} frame="#6E3C24" glass="#3E2E2A" />)}
      {/* varanda */}
      <rect x={saloon.x - 8} y={saloon.y - 70} width={saloon.w + 16} height={8} rx={2} fill="#4F3A33" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={saloon.x - 4 + i * 10} y={saloon.y - 90} width={3} height={20} fill="#E9D3B0" />)}
      <rect x={saloon.x - 6} y={saloon.y - 93} width={saloon.w + 12} height={5} rx={2} fill="#E9D3B0" />
      {[0.12, 0.88].map((u) => <WinF key={u} b={saloon} u0={u - 0.07} v0={0.14} u1={u + 0.07} v1={0.38} frame="#F3E2C2" glass="#F7D488" />)}
      <rect x={saloon.x + 58} y={saloon.y - 54} width={34} height={54} rx={2} fill="#3B2A24" />
      <path d={`M${saloon.x + 60} ${saloon.y - 42} h14 v22 h-14 Z M${saloon.x + 76} ${saloon.y - 42} h14 v22 h-14 Z`} fill="#D9934E" />
      {[0, 1].map((i) => <rect key={i} x={saloon.x - 4 + i * (saloon.w + 2)} y={saloon.y - 70} width={6} height={70} fill="#4F3A33" />)}
      {/* lojinha à direita (cortada) */}
      <Block b={shop} front="#E3B26B" side="#C08E4E" />
      <RoofSide b={shop} rh={22} c="#5E7F86" gable="#C08E4E" />
      <WinF b={shop} u0={0.1} v0={0.3} u1={0.36} v1={0.66} frame="#FFF1D6" glass="#7FB6DA" />
      {/* chão de terra, trilha mais clara e pedrinhas */}
      <path d="M-10 214 Q280 202 580 214 V340 H-10 Z" fill={ground} />
      <path d="M-10 250 Q180 232 330 250 T580 246 V266 Q420 262 300 272 T-10 274 Z" fill={lt(ground, 0.12)} />
      {[[40, 300], [130, 318], [452, 290], [530, 316], [190, 268], [410, 262]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={6 + (i % 3) * 3} ry={2.6} fill={dk(ground, 0.12)} />)}
      {/* fardos de feno empilhados (caixas em 3/4) */}
      {[
        { x: 74, y: 246, w: 46, h: 26, d: 24 },
        { x: 122, y: 246, w: 46, h: 26, d: 24 },
        { x: 98, y: 220, w: 46, h: 26, d: 24 },
      ].map((b, i) => (
        <g key={i}>
          <Block b={b} front="#EFCB6C" side="#D3A945" top="#F7DD8C" />
          {[0.33, 0.66].map((v) => <rect key={v} x={b.x} y={b.y - v * b.h} width={b.w} height={2.4} fill="#C9A044" />)}
        </g>
      ))}
      {/* barril e roda de carroça perto do saloon */}
      <Shadow x={490} y={258} w={44} />
      <Cyl cx={490} y={256} rx={18} h={36} c="#A9673A" top="#C98A57" />
      {[-24, -10].map((dy) => <rect key={dy} x={472} y={256 + dy} width={36} height={4} fill="#6E6A78" />)}
      <g transform="translate(222 226)">
        <circle r={20} fill="none" stroke="#8A5732" strokeWidth={5} />
        {[0, 30, 60, 90, 120, 150].map((a) => <path key={a} d="M-18 0 H18" stroke="#8A5732" strokeWidth={3} transform={`rotate(${a})`} />)}
        <circle r={5} fill="#5D3A22" />
      </g>
      <Cactus x={36} y={300} s={1.1} />
      <Cactus x={532} y={300} s={1.05} c="#5CAF77" />
      <Cactus x={262} y={214} s={0.42} />
      {/* poste de amarrar cavalo */}
      <g>
        <rect x={392} y={236} width={6} height={30} rx={2} fill="#7A4A2A" />
        <rect x={452} y={236} width={6} height={30} rx={2} fill="#7A4A2A" />
        <rect x={386} y={238} width={78} height={6} rx={3} fill="#9C6238" />
      </g>
    </>
  );
}

// ---------- Vila Nevada ----------

function SnowPine({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const g = '#2F7A6A';
  const tiers: [number, number, number][] = [[62, 0, -60], [50, -44, -108], [36, -88, -150]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow x={0} y={2} w={110} o={0.1} />
      <rect x={-8} y={-22} width={16} height={24} rx={3} fill="#6B4A3A" />
      {tiers.map(([hw, base, top], i) => (
        <g key={i}>
          <path d={`M${-hw} ${base - 14} L0 ${top} L${hw} ${base - 14} Q${hw * 0.5} ${base - 4} 0 ${base - 12} Q${-hw * 0.5} ${base - 4} ${-hw} ${base - 14} Z`} fill={g} />
          <path d={`M0 ${top} L${hw} ${base - 14} Q${hw * 0.5} ${base - 4} 0 ${base - 12} Z`} fill={dk(g, 0.18)} />
          <path d={`M${-hw * 0.78} ${base - 22} Q${-hw * 0.4} ${base - 34} ${-hw * 0.1} ${base - 26} Q${hw * 0.2} ${base - 38} ${hw * 0.5} ${base - 26} Q${hw * 0.8} ${base - 30} ${hw * 0.86} ${base - 18} Q${hw * 0.4} ${base - 14} 0 ${base - 18} Q${-hw * 0.4} ${base - 12} ${-hw * 0.78} ${base - 22} Z`} fill={WHITE} />
          <path d={`M${-hw * 0.3} ${top + (base - top) * 0.32} L0 ${top} L${hw * 0.3} ${top + (base - top) * 0.32} Q0 ${top + (base - top) * 0.4} ${-hw * 0.3} ${top + (base - top) * 0.32} Z`} fill={WHITE} />
        </g>
      ))}
    </g>
  );
}

function Nevada({ uid }: { uid: string }) {
  const snow = '#EEF5FC';
  const church: Blk = { x: 150, y: 200, w: 96, h: 66, d: 40 };
  const steeple: Blk = { x: 168, y: 134, w: 60, h: 26, d: 26 };
  const lodge: Blk = { x: 300, y: 206, w: 168, h: 52, d: 34 };
  const hut: Blk = { x: 18, y: 214, w: 92, h: 50, d: 30 };
  const sx = steeple.x + steeple.w / 2;
  const sy = steeple.y - steeple.h;
  return (
    <>
      <Sky id={`s${uid}`} a="#4A8CD6" b="#B4D7F6" />
      {/* montanhas com neve no pico */}
      <path d="M-20 190 L70 70 L130 128 L200 52 L290 150 L330 120 L420 40 L520 140 L600 96 V200 H-20 Z" fill="#A9CBEE" />
      <path d="M70 70 L92 98 L80 96 L68 108 L54 92 Z M200 52 L228 86 L212 82 L198 96 L182 78 Z M420 40 L450 74 L432 70 L416 84 L398 64 Z" fill={WHITE} />
      <path d="M200 52 L290 150 L250 150 Z M420 40 L520 140 L470 140 Z" fill="#94BBE6" />
      <path d="M-20 196 Q140 168 290 184 T600 176 V214 H-20 Z" fill="#D4E6F8" />
      {/* igrejinha vermelha com torre branca pontuda */}
      <Block b={church} front="#C9473E" side="#A13832" />
      <RoofSide b={church} rh={22} c="#F4F8FD" gable="#E3ECF7" />
      {[0.2, 0.8].map((u) => (
        <path key={u} d={`M${church.x + church.w * u - 10} ${church.y - 18} V${church.y - 40} a10 10 0 0 1 20 0 V${church.y - 18} Z`} fill="#FFE9B0" stroke={WHITE} strokeWidth={3} />
      ))}
      <WinS b={church} u0={0.3} v0={0.35} u1={0.7} v1={0.7} frame={WHITE} glass="#FFE9B0" />
      <rect x={church.x + 38} y={church.y - 34} width={20} height={34} rx={3} fill="#6A3E36" />
      <Block b={steeple} front="#F4F8FD" side="#D6E3F3" />
      <path d={`M${sx - 8} ${steeple.y - 4} V${steeple.y - 18} a8 8 0 0 1 16 0 V${steeple.y - 4} Z`} fill="#8DB4DC" />
      <Poly pts={[[steeple.x - 4, sy], [sx + 4, 18], [steeple.x + steeple.w + 4, sy]]} fill={WHITE} />
      <Poly pts={[[sx + 4, 18], [steeple.x + steeple.w + 4, sy], [steeple.x + steeple.w + 4 + steeple.d * OX, sy + steeple.d * OY]]} fill="#D2E0F2" />
      {/* pousada comprida de madeira vermelha, telhado coberto de neve */}
      <Block b={lodge} front="#B9423A" side="#93342F" />
      {Array.from({ length: 5 }, (_, i) => <rect key={i} x={lodge.x} y={lodge.y - 10 - i * 10} width={lodge.w} height={1.4} fill="#A23A33" />)}
      <RoofSide b={lodge} rh={20} c="#F4F8FD" gable="#E3ECF7" />
      {[0.12, 0.34, 0.66, 0.88].map((u) => <WinF key={u} b={lodge} u0={u - 0.06} v0={0.24} u1={u + 0.06} v1={0.7} frame={WHITE} glass="#FFE3A0" />)}
      <rect x={lodge.x + 74} y={lodge.y - 38} width={22} height={38} rx={2} fill="#5E3B33" />
      <Block b={{ x: 440, y: 150, w: 14, h: 26, d: 10 }} front="#A84B3E" />
      <ellipse cx={449} cy={124} rx={9} ry={5} fill={WHITE} />
      {[[452, 108, 8], [460, 92, 10], [470, 74, 12]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={WHITE} opacity={0.75 - i * 0.18} />)}
      {/* casinha com varanda e luzinhas à esquerda */}
      <Block b={hut} front="#7FA4D6" side="#6386BA" />
      <RoofSide b={hut} rh={20} c="#F4F8FD" gable="#E3ECF7" />
      <WinF b={hut} u0={0.12} v0={0.3} u1={0.4} v1={0.72} frame={WHITE} glass="#FFE3A0" />
      <rect x={hut.x + 54} y={hut.y - 34} width={20} height={34} rx={2} fill="#4E5E8A" />
      <path d={`M${hut.x - 4} ${hut.y - hut.h - 6} Q${hut.x + 50} ${hut.y - hut.h + 8} ${hut.x + 100} ${hut.y - hut.h - 6}`} stroke="#3E4660" strokeWidth={1.2} fill="none" />
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={hut.x + 4 + i * 11} cy={hut.y - hut.h - 2 + Math.sin((Math.PI * (i + 0.5)) / 9) * 6} r={3} fill={['#FFE27A', '#FF8FA8', '#8FE0F0'][i % 3]} />)}
      <Bunting x1={sx + 26} y1={92} x2={470} y2={150} sag={14} n={14} colors={['#F2B84B', '#7FC79A', '#F07F6A', '#F7F1E1']} />
      {/* chão de neve, lago congelado e montinhos */}
      <path d="M-10 210 Q280 196 580 210 V340 H-10 Z" fill={snow} />
      <path d="M-10 236 Q200 222 380 236 T580 232" stroke="#D9E7F5" strokeWidth={10} fill="none" />
      <ellipse cx={96} cy={286} rx={100} ry={26} fill="#B9DBF3" />
      <ellipse cx={96} cy={284} rx={88} ry={20} fill="#D3EAF9" />
      <path d="M46 280 q24 -6 48 0 M92 290 q20 -5 40 0" stroke={WHITE} strokeWidth={2.4} fill="none" />
      {/* boneco de neve */}
      <g transform="translate(150 246)">
        <Shadow x={0} y={2} w={46} />
        <circle cy={-14} r={17} fill={WHITE} />
        <path d="M6 -26 A17 17 0 0 1 6 -2 A17 17 0 0 0 6 -26 Z" fill="#DCE8F5" />
        <circle cy={-40} r={12} fill={WHITE} />
        <circle cx={-4} cy={-42} r={1.6} fill="#2F2A3A" />
        <circle cx={4} cy={-42} r={1.6} fill="#2F2A3A" />
        <path d="M0 -38 l9 3 l-9 2 Z" fill="#FF9A4A" />
        <path d="M-12 -30 Q0 -25 12 -30 V-26 Q0 -21 -12 -26 Z" fill="#D9473E" />
        <rect x={-9} y={-58} width={18} height={10} rx={2} fill="#2F4E8A" />
        <rect x={-12} y={-50} width={24} height={4} rx={2} fill="#2F4E8A" />
      </g>
      <SnowPine x={515} y={300} s={1.05} />
      <SnowPine x={-6} y={300} s={0.7} />
      {[[420, 262, 26], [300, 306, 18], [200, 224, 14]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.32} fill={WHITE} />)}
      {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={(i * 79) % W} cy={(i * 41) % 200} r={1.6 + (i % 3) * 0.7} fill={WHITE} opacity={0.9} />)}
    </>
  );
}

// ---------- Parque de Diversões ----------

function Parque({ uid }: { uid: string }) {
  const ground = '#F3DDE8';
  const wx = 104;
  const wy = 104;
  const wr = 80;
  const cabins = ['#FF8FB1', '#FFD27A', '#86D4B8', '#8FC1F2', '#C3A6F2', '#FFB38A', '#FF8FB1', '#86D4B8'];
  // tenda de circo: cilindro listrado + cone
  const tx = 300;
  const ty = 206;
  const tr = 74;
  const booth: Blk = { x: 470, y: 222, w: 64, h: 54, d: 30 };
  return (
    <>
      <Sky id={`s${uid}`} a="#9AD0FA" b="#FFE6F0" />
      <Cloud x={230} y={40} s={0.7} />
      <Cloud x={470} y={34} s={0.6} />
      {/* roda-gigante (atrás de tudo) */}
      <g>
        <path d={`M${wx - 44} 214 L${wx} ${wy} L${wx + 44} 214 M${wx - 36} 214 L${wx + 8} ${wy}`} stroke="#9C7BC8" strokeWidth={7} fill="none" strokeLinejoin="round" />
        <circle cx={wx} cy={wy} r={wr} fill="none" stroke="#B898E2" strokeWidth={6} />
        <circle cx={wx} cy={wy} r={wr - 14} fill="none" stroke="#DCCBF5" strokeWidth={2.5} />
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${wx} ${wy} L${wx + Math.cos((i * Math.PI) / 4) * wr} ${wy + Math.sin((i * Math.PI) / 4) * wr}`} stroke="#DCCBF5" strokeWidth={2.5} />)}
        <circle cx={wx} cy={wy} r={9} fill="#9C7BC8" />
        {cabins.map((c, i) => {
          const a = (i * Math.PI) / 4 + 0.39;
          const cx = wx + Math.cos(a) * wr;
          const cy = wy + Math.sin(a) * wr;
          return (
            <g key={i}>
              <path d={`M${cx} ${cy} V${cy + 6}`} stroke="#7E5FA8" strokeWidth={2} />
              <path d={`M${cx - 12} ${cy + 6} H${cx + 12} V${cy + 19} Q${cx + 12} ${cy + 25} ${cx + 6} ${cy + 25} H${cx - 6} Q${cx - 12} ${cy + 25} ${cx - 12} ${cy + 19} Z`} fill={c} />
              <rect x={cx + 4} y={cy + 6} width={8} height={19} rx={3} fill={dk(c, 0.14)} />
              <rect x={cx - 9} y={cy + 9} width={14} height={6} rx={2} fill={WHITE} opacity={0.6} />
            </g>
          );
        })}
      </g>
      {/* tenda de circo listrada */}
      <g>
        <Shadow x={tx} y={ty + 6} w={tr * 2.3} o={0.1} />
        <path d={`M${tx - tr} ${ty - 70} V${ty} A${tr} ${tr * 0.3} 0 0 0 ${tx + tr} ${ty} V${ty - 70} Z`} fill={WHITE} />
        {Array.from({ length: 8 }, (_, i) => {
          // listras que ficam mais finas nas bordas (parece redondo)
          const a0 = Math.PI * (i / 8);
          const a1 = Math.PI * ((i + 0.5) / 8);
          const x0 = tx - Math.cos(a0) * tr;
          const x1 = tx - Math.cos(a1) * tr;
          return <path key={i} d={`M${x0} ${ty - 70} V${ty + Math.sin(a0) * tr * 0.3} L${x1} ${ty + Math.sin(a1) * tr * 0.3} V${ty - 70} Z`} fill="#F0647E" />;
        })}
        <path d={`M${tx + tr * 0.3} ${ty - 70} V${ty + tr * 0.29} A${tr} ${tr * 0.3} 0 0 0 ${tx + tr} ${ty} V${ty - 70} Z`} fill="#2B2140" opacity={0.1} />
        <path d={`M${tx - 18} ${ty + tr * 0.3 - 2} V${ty - 26} Q${tx} ${ty - 44} ${tx + 18} ${ty - 26} V${ty + tr * 0.3 - 2} Z`} fill="#5A2E4A" />
        <path d={`M${tx - tr - 8} ${ty - 66} Q${tx} ${ty - 54} ${tx + tr + 8} ${ty - 66} L${tx + 4} ${ty - 160} Z`} fill={WHITE} />
        {Array.from({ length: 6 }, (_, i) => {
          const a0 = Math.PI * (i / 6) + 0.1;
          const a1 = Math.PI * ((i + 0.5) / 6) + 0.1;
          return <path key={i} d={`M${tx + 4} ${ty - 160} L${tx - Math.cos(a0) * (tr + 8)} ${ty - 66 + Math.sin(a0) * 10} L${tx - Math.cos(a1) * (tr + 8)} ${ty - 66 + Math.sin(a1) * 10} Z`} fill="#F0647E" />;
        })}
        <path d={`M${tx + 4} ${ty - 160} L${tx + tr + 8} ${ty - 66} Q${tx + 40} ${ty - 58} ${tx + 24} ${ty - 56} Z`} fill="#2B2140" opacity={0.12} />
        <path d={`M${tx - tr - 8} ${ty - 66} Q${tx} ${ty - 50} ${tx + tr + 8} ${ty - 66}`} stroke="#FFD27A" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d={`M${tx + 4} ${ty - 160} V${ty - 184}`} stroke="#7E5FA8" strokeWidth={2.4} />
        <path d={`M${tx + 4} ${ty - 184} L${tx + 24} ${ty - 178} L${tx + 4} ${ty - 172} Z`} fill="#FFD27A" />
      </g>
      {/* bilheteria em 3/4 */}
      <Block b={booth} front="#8FC1F2" side="#6E9FD4" />
      <Poly pts={[[booth.x - 8, booth.y - booth.h + 2], [booth.x + booth.w + 8, booth.y - booth.h + 2], [booth.x + booth.w + 8 + booth.d * OX, booth.y - booth.h + 2 + booth.d * OY], [booth.x - 8 + booth.d * OX, booth.y - booth.h + 2 + booth.d * OY]]} fill="#FF8FB1" />
      {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${booth.x - 8 + i * 16} ${booth.y - booth.h + 2} h16 v8 a8 8 0 0 1 -16 0 Z`} fill={i % 2 ? WHITE : '#FF8FB1'} />)}
      <WinF b={booth} u0={0.18} v0={0.38} u1={0.82} v1={0.8} frame={WHITE} glass="#FFF3C4" cross={false} />
      <rect x={booth.x + 6} y={booth.y - 20} width={booth.w - 12} height={6} rx={3} fill={WHITE} />
      <Sign x={booth.x + booth.w / 2} y={booth.y - booth.h - 22} w={70} h={22} label="BILHETES" c="#FFD27A" ink="#7A4A2A" size={12} />
      <Bunting x1={-10} y1={112} x2={580} y2={104} sag={8} n={22} colors={['#FF8FB1', '#FFD27A', '#86D4B8', '#8FC1F2', '#C3A6F2']} />
      {/* chão de ladrilhos em perspectiva */}
      <path d="M-10 214 Q280 204 580 214 V340 H-10 Z" fill={ground} />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${282 + (i - 5) * 46} 212 L${282 + (i - 5) * 120} 340`} stroke={dk(ground, 0.06)} strokeWidth={2} />)}
      {[240, 276, 322].map((y) => <path key={y} d={`M-10 ${y} Q280 ${y - 8} 580 ${y}`} stroke={dk(ground, 0.06)} strokeWidth={2} fill="none" />)}
      {/* carrinho de pipoca em 3/4 */}
      <g>
        <Shadow x={70} y={300} w={86} />
        <Block b={{ x: 36, y: 292, w: 62, h: 34, d: 22 }} front="#F0647E" side="#C94C66" />
        {[0, 1, 2].map((i) => <rect key={i} x={40 + i * 20} y={262} width={10} height={26} fill={WHITE} />)}
        <Block b={{ x: 40, y: 258, w: 54, h: 40, d: 18 }} front="#E6F5FB" side="#C5E2EE" top="#FFF4C8" />
        {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={46 + (i % 5) * 10 + (i > 4 ? 5 : 0)} cy={246 - Math.floor(i / 5) * 8} r={5.5} fill="#FFF4C8" />)}
        <circle cx={46} cy={296} r={7} fill="#5E4E70" />
        <circle cx={90} cy={296} r={7} fill="#5E4E70" />
        <rect x={44} y={222} width={3} height={36} fill="#C94C66" />
        <rect x={93} y={222} width={3} height={36} fill="#C94C66" />
        <Sign x={70} y={214} w={66} h={20} label="PIPOCA" c="#F0647E" ink={WHITE} size={12} />
      </g>
      {/* balões */}
      {[[176, 252, '#FF8FB1'], [192, 238, '#FFD27A'], [206, 256, '#86D4B8']].map(([x, y, c], i) => (
        <g key={i}>
          <path d={`M${x} ${(y as number) + 14} Q${(x as number) + 4} ${(y as number) + 40} 192 304`} stroke="#7E5FA8" strokeWidth={1.2} fill="none" />
          <ellipse cx={x as number} cy={y as number} rx={11} ry={14} fill={c as string} />
          <ellipse cx={(x as number) - 4} cy={(y as number) - 5} rx={3} ry={4} fill={WHITE} opacity={0.5} />
        </g>
      ))}
      {/* carrinho de algodão-doce à direita */}
      <g>
        <Shadow x={506} y={306} w={70} />
        <Block b={{ x: 480, y: 298, w: 50, h: 34, d: 18 }} front="#C3A6F2" side="#A287D8" />
        <circle cx={488} cy={302} r={6} fill="#5E4E70" />
        <circle cx={522} cy={302} r={6} fill="#5E4E70" />
        {[490, 505, 520].map((x, i) => (
          <g key={x}>
            <rect x={x - 1.5} y={240} width={3} height={26} rx={1} fill={WHITE} />
            <circle cx={x} cy={236} r={12} fill={['#FFB8D2', '#D9C6FA', '#FFB8D2'][i]} />
          </g>
        ))}
      </g>
    </>
  );
}

// ---------- Praia ----------

function Palm({ x, y, s = 1, lean = 1 }: { x: number; y: number; s?: number; lean?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s * lean} ${s})`}>
      <path d="M-6 0 Q-2 -70 18 -128 L27 -125 Q10 -68 7 0 Z" fill="#B98A57" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${-4 + i * 2.6} ${-12 - i * 16} h10`} stroke="#9C6F42" strokeWidth={2} />)}
      {[[-64, -108], [-34, -150], [20, -156], [70, -128], [64, -96], [-56, -84]].map(([ex, ey], i) => (
        <path key={i} d={`M22 -128 Q${(22 + ex) / 2} ${ey - 22} ${ex} ${ey} Q${(22 + ex) / 2 + 6} ${ey - 4} 22 -122 Z`} fill={i % 2 ? '#3E9E5E' : '#52B56F'} />
      ))}
      <circle cx={17} cy={-120} r={6} fill="#7A5430" />
      <circle cx={27} cy={-118} r={6} fill="#8A6236" />
    </g>
  );
}

function Praia({ uid }: { uid: string }) {
  const sand = '#F2D79C';
  const hut: Blk = { x: 330, y: 168, w: 140, h: 66, d: 52 };
  return (
    <>
      <Sky id={`s${uid}`} a="#4E9DE6" b="#BFE5FB" />
      <Cloud x={120} y={44} s={0.7} />
      <Cloud x={300} y={30} s={0.55} />
      {/* mar com ondinhas e uma ilha lá longe */}
      <rect x={0} y={132} width={W} height={84} fill="#5DB7E8" />
      <path d="M0 132 H565 V144 H0 Z" fill="#4AA6DC" />
      <path d="M-10 134 Q30 112 80 126 Q110 118 130 134 Z" fill="#77B98A" />
      {[156, 178, 198].map((y, j) => <path key={y} d={Array.from({ length: 12 }, (_, i) => `M${i * 52 + j * 20} ${y} q13 -5 26 0`).join(' ')} stroke={WHITE} strokeWidth={2.4} fill="none" opacity={0.55 - j * 0.12} strokeLinecap="round" />)}
      {/* areia */}
      <path d="M-10 206 Q140 192 280 204 T580 200 V340 H-10 Z" fill={sand} />
      <path d="M-10 206 Q140 192 280 204 T580 200 V210 Q420 204 280 214 T-10 216 Z" fill={WHITE} opacity={0.6} />
      {/* casinha de praia sobre palafitas, com deque e escada */}
      <g>
        <Shadow x={hut.x + 90} y={252} w={220} o={0.1} />
        {[0, 0.33, 0.66, 1].map((u) => <rect key={u} x={hut.x + u * hut.w - 4} y={hut.y + 8} width={8} height={78} fill="#8A6A48" />)}
        {[0, 0.5].map((u) => <path key={u} d={`M${hut.x + u * hut.w} ${hut.y + 14} L${hut.x + (u + 0.5) * hut.w} ${hut.y + 80} M${hut.x + (u + 0.5) * hut.w} ${hut.y + 14} L${hut.x + u * hut.w} ${hut.y + 80}`} stroke="#A0815E" strokeWidth={4} />)}
        <Block b={{ x: hut.x - 22, y: hut.y + 14, w: hut.w + 44, h: 8, d: hut.d + 30 }} front="#B48A5E" side="#94704A" top="#D4AA78" />
        <Block b={hut} front="#FFF3D2" side="#EBD9AE" />
        <RoofFront b={hut} rh={60} c="#E9B945" wall="#FFF3D2" e={12} />
        {Array.from({ length: 5 }, (_, i) => {
          const t0 = i / 5 + 0.04;
          const t1 = t0 + 0.1;
          const pk: V = [hut.x + hut.w / 2, hut.y - hut.h - 60];
          const ne: V = [hut.x + hut.w + 12, hut.y - hut.h + 7];
          const [dx, dy] = dvec(hut);
          const pt = (t: number, s: number): V => [pk[0] + (ne[0] - pk[0]) * t + dx * s, pk[1] + (ne[1] - pk[1]) * t + dy * s];
          return <Poly key={i} pts={[pt(t0, 0.02), pt(t1, 0.02), pt(t1, 0.98), pt(t0, 0.98)]} fill="#F7DA74" />;
        })}
        <WinF b={hut} u0={0.08} v0={0.3} u1={0.3} v1={0.72} frame="#B98457" glass="#8BC9E8" />
        <WinF b={hut} u0={0.7} v0={0.3} u1={0.92} v1={0.72} frame="#B98457" glass="#8BC9E8" />
        <rect x={hut.x + 58} y={hut.y - 50} width={24} height={50} rx={2} fill="#B98457" />
        <WinS b={hut} u0={0.25} v0={0.34} u1={0.7} v1={0.7} frame="#B98457" glass="#79B2D2" />
        <WinF b={hut} u0={0.4} v0={1.2} u1={0.6} v1={1.5} frame="#B98457" glass="#8BC9E8" />
        {/* grade do deque */}
        {Array.from({ length: 19 }, (_, i) => <rect key={i} x={hut.x - 20 + i * 10} y={hut.y - 6} width={3} height={18} fill="#8A6A48" />)}
        <rect x={hut.x - 22} y={hut.y - 9} width={hut.w + 44} height={5} rx={2} fill="#A0815E" />
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={hut.x + 54 + i * 3} y={hut.y + 24 + i * 11} width={34} height={4} rx={1} fill="#A0815E" />)}
      </g>
      {/* cadeira de salva-vidas */}
      <g>
        <path d="M232 230 L246 150 M272 230 L258 150 M236 204 H268 M240 178 H264" stroke="#5E7FB8" strokeWidth={5} strokeLinecap="round" />
        <Block b={{ x: 236, y: 152, w: 32, h: 6, d: 16 }} front="#5E7FB8" />
        <path d="M240 146 V118 H266 V146" stroke="#5E7FB8" strokeWidth={5} fill="none" strokeLinejoin="round" />
        <circle cx={253} cy={190} r={13} fill="none" stroke={WHITE} strokeWidth={7} />
        <circle cx={253} cy={190} r={13} fill="none" stroke="#F0647E" strokeWidth={7} strokeDasharray="10 10.4" />
      </g>
      <Palm x={150} y={226} s={1} />
      <Palm x={505} y={244} s={1.1} lean={-1} />
      {/* guarda-sol, espreguiçadeira em 3/4, castelo de areia, balde e bola */}
      <g>
        <ellipse cx={92} cy={264} rx={64} ry={12} fill="#2B2140" opacity={0.08} />
        <rect x={86} y={182} width={4} height={84} rx={2} fill="#F7F1E6" />
        <path d="M24 196 Q88 140 152 196 Z" fill="#F0647E" />
        {[0, 2].map((i) => <path key={i} d={`M${24 + i * 42.6} 196 Q${45 + i * 42.6} 158 88 160 Q${66 + i * 42.6 + 21} 170 ${67 + i * 42.6} 196 Z`} fill={WHITE} />)}
        <path d="M24 196 Q40 188 56 196 Q72 188 88 196 Q104 188 120 196 Q136 188 152 196" stroke="#C94C66" strokeWidth={2} fill="none" />
        {/* espreguiçadeira: lona listrada inclinada e pernas */}
        <path d="M44 268 L58 226 M98 268 L86 244 M60 268 L120 268" stroke="#9C7B5A" strokeWidth={4} strokeLinecap="round" />
        <Poly pts={[[58, 226], [82, 222], [122, 256], [96, 262]]} fill={WHITE} />
        {[0, 1, 2].map((i) => <Poly key={i} pts={[[62 + i * 7, 225.4 - i * 0.6], [66 + i * 7, 224.8 - i * 0.6], [104 + i * 7, 260 - i * 0.8], [99 + i * 7, 260.8 - i * 0.8]]} fill="#5E9FE0" />)}
      </g>
      <g transform="translate(160 306)">
        <Shadow x={0} y={2} w={70} />
        <Block b={{ x: -30, y: 0, w: 60, h: 20, d: 18 }} front="#E6BE7C" side="#CDA463" top="#F0CF92" />
        <Block b={{ x: -24, y: -20, w: 18, h: 20, d: 12 }} front="#E6BE7C" side="#CDA463" />
        <Block b={{ x: 8, y: -20, w: 18, h: 20, d: 12 }} front="#E6BE7C" side="#CDA463" />
        <Block b={{ x: -8, y: -24, w: 16, h: 30, d: 12 }} front="#EFCB8E" side="#CDA463" />
        <path d="M0 -54 V-70 L10 -65 L0 -60" stroke="#8C5A4A" strokeWidth={1.6} fill="#5E9FE0" />
        <path d="M-4 0 V-10 a4 4 0 0 1 8 0 V0 Z" fill="#B88E50" />
      </g>
      <g transform="translate(372 300)">
        <circle r={15} fill={WHITE} />
        <path d="M-15 0 A15 15 0 0 1 0 -15 V0 Z" fill="#F0647E" />
        <path d="M0 15 A15 15 0 0 1 -15 0 H0 Z" fill="#5E9FE0" />
        <path d="M15 0 A15 15 0 0 1 0 15 V0 Z" fill="#FFD27A" />
        <ellipse cx={-5} cy={-6} rx={4} ry={3} fill={WHITE} opacity={0.6} />
      </g>
      <g transform="translate(450 296)">
        <ellipse cx={0} cy={4} rx={16} ry={5} fill="#2B2140" opacity={0.08} />
        <path d="M-10 0 Q-14 -8 -8 -10 Q0 -16 8 -10 Q14 -8 10 0 Z" fill="#F0647E" />
        <circle cx={-4} cy={-14} r={2.6} fill={WHITE} />
        <circle cx={4} cy={-14} r={2.6} fill={WHITE} />
        <circle cx={-4} cy={-14} r={1.2} fill="#2F2A3A" />
        <circle cx={4} cy={-14} r={1.2} fill="#2F2A3A" />
        <path d="M-10 -4 l-7 -6 M10 -4 l7 -6" stroke="#F0647E" strokeWidth={3} strokeLinecap="round" />
      </g>
      <path d="M60 318 l5 -10 l5 10 l-5 -3 Z M520 320 q6 -10 12 0 Z" fill="#FFB38A" />
    </>
  );
}

// ---------- Pracinha (parquinho no meio da cidade) ----------

function Tree({ x, y, s = 1, c = '#5DB06A' }: { x: number; y: number; s?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow x={0} y={2} w={60} />
      <rect x={-5} y={-34} width={10} height={36} rx={4} fill="#8A5E3C" />
      <circle cx={0} cy={-58} r={30} fill={c} />
      <circle cx={-18} cy={-44} r={18} fill={lt(c, 0.12)} />
      <circle cx={14} cy={-44} r={20} fill={dk(c, 0.12)} />
      <circle cx={8} cy={-70} r={3.4} fill="#FF8FA8" />
      <circle cx={-12} cy={-56} r={3.4} fill="#FFE27A" />
    </g>
  );
}

function Pracinha({ uid }: { uid: string }) {
  const ground = '#F3B7A4';
  const blocks: [Blk, string][] = [
    [{ x: -20, y: 192, w: 92, h: 140, d: 34 }, '#F5C4D2'],
    [{ x: 92, y: 192, w: 78, h: 108, d: 30 }, '#C7D6F6'],
    [{ x: 186, y: 192, w: 96, h: 150, d: 34 }, '#FFE0A6'],
    [{ x: 298, y: 192, w: 70, h: 96, d: 30, flip: true }, '#CBEADB'],
    [{ x: 384, y: 192, w: 96, h: 140, d: 34, flip: true }, '#D8CBF6'],
    [{ x: 496, y: 192, w: 90, h: 112, d: 30, flip: true }, '#F5C4D2'],
  ];
  return (
    <>
      <Sky id={`s${uid}`} a="#8ACDFB" b="#E2F4FF" />
      <Cloud x={250} y={30} s={0.6} />
      <Cloud x={470} y={44} s={0.5} />
      {/* prédios coloridos em 3/4 (os da direita mostram o lado esquerdo) */}
      {blocks.map(([b, c], i) => (
        <g key={i}>
          <Block b={b} front={c} />
          {Array.from({ length: Math.floor((b.h - 20) / 24) }, (_, r) =>
            [0, 1, 2].map((k) => {
              const u = 0.12 + k * 0.29;
              const v = 0.86 - (r * 24) / b.h;
              return <WinF key={`${r}-${k}`} b={b} u0={u} v0={v - 12 / b.h} u1={u + 0.18} v1={v} frame={WHITE} glass="#A9D4F2" cross={false} />;
            }),
          )}
          {Array.from({ length: Math.floor((b.h - 20) / 24) }, (_, r) => {
            const v = 0.86 - (r * 24) / b.h;
            return <WinS key={`s${r}`} b={b} u0={0.3} v0={v - 12 / b.h} u1={0.7} v1={v} frame={dk(c, 0.2)} glass="#86B4D8" />;
          })}
        </g>
      ))}
      {/* gramado com cerquinha e árvores */}
      <path d="M-10 186 Q280 176 580 186 V214 H-10 Z" fill="#94D284" />
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={i * 20 - 6} y={182} width={5} height={18} rx={2} fill={WHITE} />)}
      <rect x={-10} y={188} width={600} height={4} rx={2} fill={WHITE} />
      <Tree x={60} y={214} s={0.95} />
      <Tree x={290} y={208} s={0.8} c="#6BBE77" />
      <Tree x={520} y={214} s={1} />
      {/* piso de borracha */}
      <path d="M-10 210 Q280 200 580 210 V340 H-10 Z" fill={ground} />
      <ellipse cx={282} cy={300} rx={130} ry={28} fill={lt(ground, 0.22)} />
      {/* escorregador: torre em 3/4, escada e rampa curva */}
      <g>
        <Shadow x={120} y={284} w={170} />
        {[[56, 282], [96, 282], [70, 270], [110, 270]].map(([x, y], i) => <rect key={i} x={x} y={y - 110} width={6} height={110} rx={2} fill={i > 1 ? '#5E70B8' : '#7E8FD6'} />)}
        <Block b={{ x: 52, y: 176, w: 56, h: 10, d: 22 }} front="#FFD27A" side="#E3B456" />
        <Poly pts={[[48, 166], [80, 132], [112, 166]]} fill="#F07F9C" />
        <Poly pts={[[80, 132], [112, 166], [112 + 22 * OX, 166 + 22 * OY]]} fill="#C9627E" />
        {[196, 218, 240, 262].map((y) => <rect key={y} x={56} y={y} width={46} height={5} rx={2} fill="#AFC0F2" />)}
        <path d="M108 172 Q140 182 156 232 Q166 264 196 278 L184 290 Q150 274 140 240 Q124 194 108 188 Z" fill="#7ED0B6" />
        <path d="M108 172 Q140 182 156 232 Q166 264 196 278 L200 272 Q172 258 164 228 Q148 178 118 170 Z" fill="#5DB79B" />
      </g>
      {/* balanço com estrutura em A vista de lado (as pernas de trás mais escuras) */}
      <g>
        <Shadow x={440} y={286} w={170} />
        <path d="M372 282 L392 160 L412 282 M468 282 L488 160 L508 282" stroke="#C9627E" strokeWidth={7} fill="none" strokeLinejoin="round" />
        <path d="M362 274 L384 154 L404 274 M458 274 L480 154 L500 274" stroke="#F07F9C" strokeWidth={7} fill="none" strokeLinejoin="round" />
        <path d="M380 154 L494 158" stroke="#F07F9C" strokeWidth={9} strokeLinecap="round" />
        {[412, 456].map((x, i) => (
          <g key={x}>
            <path d={`M${x - 10} 156 V${236 + i * 6} M${x + 10} 156 V${236 + i * 6}`} stroke="#5E4E70" strokeWidth={2} />
            <Block b={{ x: x - 15, y: 240 + i * 6, w: 30, h: 5, d: 12 }} front={i ? '#FFD27A' : '#8FC1F2'} />
          </g>
        ))}
      </g>
      {/* caixa de areia em 3/4 com baldinho */}
      <g>
        <Block b={{ x: 22, y: 322, w: 96, h: 14, d: 34 }} front="#E3A06A" side="#C9844F" top="#F6DDA6" />
        <path d={`M50 ${322 - 14 - 8} q10 -10 20 0 Z`} fill="#EBC98A" />
        <path d="M84 300 H96 L94 310 H86 Z" fill="#F07F9C" />
      </g>
      {/* gangorra e carrinho de sorvete */}
      <g transform="translate(482 318)">
        <Shadow x={0} y={2} w={110} />
        <path d="M-10 0 L0 -16 L10 0 Z" fill="#7E8FD6" />
        <path d="M-54 -6 L54 -26" stroke="#FFD27A" strokeWidth={8} strokeLinecap="round" />
        <rect x={-52} y={-18} width={6} height={14} rx={2} fill="#F07F9C" />
        <rect x={46} y={-38} width={6} height={14} rx={2} fill="#F07F9C" />
      </g>
      <g>
        <Shadow x={226} y={266} w={62} />
        <Block b={{ x: 200, y: 262, w: 46, h: 26, d: 16 }} front={WHITE} side="#E2E6F0" />
        <rect x={200} y={248} width={46} height={4} fill="#8FC1F2" />
        <circle cx={208} cy={264} r={5} fill="#5E4E70" />
        <circle cx={240} cy={264} r={5} fill="#5E4E70" />
        <rect x={221} y={198} width={3} height={40} rx={1} fill="#5E4E70" />
        <path d="M196 202 Q222 180 250 202 Z" fill="#F07F9C" />
        <path d="M210 202 Q222 180 236 202 Z" fill={WHITE} />
      </g>
      <Bunting x1={130} y1={120} x2={400} y2={120} sag={8} n={12} colors={['#FF8FB1', '#FFD27A', '#86D4B8', '#8FC1F2']} />
    </>
  );
}

export const MUNDOS: Record<string, (p: { uid: string }) => ReactNode> = {
  faroeste: Faroeste,
  neve: Nevada,
  parque: Parque,
  tropical: Praia,
  pracinha: Pracinha,
};
