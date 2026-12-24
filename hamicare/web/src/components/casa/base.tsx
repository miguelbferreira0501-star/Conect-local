// Base da coleção "Casa" (móveis feitos do zero, no estilo dos quartos ilustrados dos apps de bichinho):
// desenho chapado sem contorno, em 3/4 — a frente na cor da peça, o tampo um tom mais claro (a luz vem de
// cima) e a lateral direita um tom mais escuro. Cantos levemente arredondados, poucos tons e detalhes de
// verdade (puxadores, almofadas, livros, vasinhos), para a casa parecer viva e arrumada.
import type { ReactNode } from 'react';
import { mix } from '../room/kit';

export type CasaPlace = 'chao' | 'parede' | 'tapete';
export interface CasaPiece {
  /** Caixa do desenho [x, y, largura, altura]; a base (o chão) é a borda de baixo. */
  vb: [number, number, number, number];
  place?: CasaPlace;
  art: (c1: string, c2: string) => ReactNode;
}

export type Pt = [number, number];
/** Profundidade: quanto cada unidade de fundo anda para a direita (x) e para cima (y). */
export const K = { x: 0.5, y: 0.4 };

export const dk = (c: string, t = 0.16) => mix(c, '#3B2433', t);
export const lt = (c: string, t = 0.22) => mix(c, '#FFFFFF', t);
export { mix };

export const WOOD = '#D9A066';
export const WOOD_LT = '#E8BD84';
export const WOOD_DK = '#B57E47';
export const WHITE = '#FFFFFF';
export const CREAM = '#FBF3E4';
export const LEAF = '#5FAE62';
export const LEAF_LT = '#7DC57A';
export const LEAF_DK = '#3F8A4E';
export const POT = '#C9845A';
export const INK = '#5B4352';
export const METAL = '#BFC4D2';

/** Polígono com cantos macios (o traço da mesma cor arredonda e fecha as emendas). */
export function poly(pts: Pt[], fill: string, o?: number) {
  return <path d={`M${pts.map((p) => `${+p[0].toFixed(2)} ${+p[1].toFixed(2)}`).join('L')}Z`} fill={fill} stroke={fill} strokeWidth={1.2} strokeLinejoin="round" opacity={o} />;
}

/** Retângulo de cantos redondos. */
export const R = (x: number, y: number, w: number, h: number, r: number, fill: string, o?: number) => <rect key={`${x},${y},${w},${h},${r},${fill}`} x={x} y={y} width={w} height={h} rx={r} fill={fill} opacity={o} />;

/** Caixa em 3/4: frente (x, y, w, h), tampo e lateral direita com profundidade d. */
export function Box({ x, y, w, h, d, c, top, side, front, r = 2.5 }: { x: number; y: number; w: number; h: number; d: number; c: string; top?: string; side?: string; front?: string; r?: number }) {
  const dx = d * K.x;
  const dy = d * K.y;
  return (
    <>
      {poly(
        [
          [x + r * 0.4, y],
          [x + w, y],
          [x + w + dx, y - dy],
          [x + dx + r * 0.4, y - dy],
        ],
        top ?? lt(c, 0.24),
      )}
      {poly(
        [
          [x + w, y],
          [x + w + dx, y - dy],
          [x + w + dx, y + h - dy - r * 0.3],
          [x + w, y + h],
        ],
        side ?? dk(c, 0.2),
      )}
      {R(x, y, w, h, r, front ?? c)}
    </>
  );
}

/** Um brilho fininho (luz do teto) num canto. */
export const Shine = ({ x, y, w = 4, h, o = 0.35 }: { x: number; y: number; w?: number; h: number; o?: number }) => R(x, y, w, h, w / 2, WHITE, o);

/** Puxador redondo com brilho. */
export const Knob = ({ x, y, r = 3.2, c }: { x: number; y: number; r?: number; c: string }) => (
  <>
    <circle cx={x} cy={y + 0.8} r={r} fill={dk(c, 0.3)} />
    <circle cx={x} cy={y} r={r} fill={c} />
    <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.35} fill={WHITE} opacity={0.7} />
  </>
);

/** Gaveta: painel um pouco mais claro com a sombrinha embaixo e o puxador no meio. */
export const Drawer = ({ x, y, w, h, c, knob }: { x: number; y: number; w: number; h: number; c: string; knob: string }) => (
  <>
    {R(x, y + 1.6, w, h, 3, dk(c, 0.16))}
    {R(x, y, w, h, 3, lt(c, 0.07))}
    {R(x + 3, y + 2, w - 6, 2, 1, WHITE, 0.25)}
    <Knob x={x + w / 2} y={y + h / 2} c={knob} r={Math.min(3.4, h / 4.5)} />
  </>
);

/** Folha arredondada (gota) apontando para `a` graus, com a nervura. */
export const Leaf = ({ x, y, a, s = 1, c = LEAF, vein = true }: { x: number; y: number; a: number; s?: number; c?: string; vein?: boolean }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <path d="M0 0 C-11 -9 -11 -30 0 -42 C11 -30 11 -9 0 0 Z" fill={c} />
    <path d="M0 0 C-11 -9 -11 -30 0 -42 C-3 -28 -3 -12 0 0 Z" fill={WHITE} opacity={0.13} />
    {vein && <path d="M0 -3 V-36" stroke={dk(c, 0.25)} strokeWidth={1.4} strokeLinecap="round" opacity={0.5} />}
  </g>
);

/** Folha de costela-de-adão (com os recortes). */
export const Monstera = ({ x, y, a, s = 1, c = LEAF }: { x: number; y: number; a: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <path
      d="M0 0 C-6 -4 -22 -10 -24 -26 C-25 -36 -16 -46 0 -48 C16 -46 25 -36 24 -26 C22 -10 6 -4 0 0 Z M-21 -24 L-9 -22 L-21 -18 Z M-18 -36 L-7 -31 L-20 -30 Z M21 -24 L9 -22 L21 -18 Z M18 -36 L7 -31 L20 -30 Z"
      fill={c}
      fillRule="evenodd"
    />
    <path d="M0 -2 C1 -18 1 -32 0 -45" stroke={dk(c, 0.22)} strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.55} />
  </g>
);

/** Vaso em 3/4: boca elíptica, corpo afunilando. */
export const Pot = ({ cx, y, w, h, c, rim = true }: { cx: number; y: number; w: number; h: number; c: string; rim?: boolean }) => (
  <>
    <path d={`M${cx - w / 2} ${y} L${cx + w / 2} ${y} L${cx + w * 0.36} ${y + h} Q${cx} ${y + h + 3} ${cx - w * 0.36} ${y + h} Z`} fill={c} />
    <path d={`M${cx + w * 0.12} ${y} L${cx + w / 2} ${y} L${cx + w * 0.36} ${y + h} Q${cx + w * 0.2} ${y + h + 2} ${cx + w * 0.06} ${y + h + 1} Z`} fill={dk(c, 0.14)} />
    {rim && R(cx - w / 2 - 2, y - 3, w + 4, 8, 3, lt(c, 0.12))}
    <ellipse cx={cx} cy={y - 2.5} rx={w / 2 - 1} ry={2.6} fill={dk(c, 0.4)} />
    {R(cx - w * 0.36, y + 8, 3.5, h * 0.45, 1.75, WHITE, 0.28)}
  </>
);

/** Livros em pé numa prateleira: xs = posições, cores alternadas, alturas variadas. */
export function Books({ x, y, n, h = 20, cs, lean = false }: { x: number; y: number; n: number; h?: number; cs: string[]; lean?: boolean }) {
  const out: ReactNode[] = [];
  let cx = x;
  for (let i = 0; i < n; i++) {
    const bw = 5 + ((i * 7) % 3);
    const bh = h * (0.78 + ((i * 5) % 4) * 0.07);
    const c = cs[i % cs.length];
    const tilt = lean && i === n - 1;
    out.push(
      <g key={i} transform={tilt ? `rotate(16 ${cx + bw} ${y})` : undefined}>
        {R(cx, y - bh, bw, bh, 1.2, c)}
        {R(cx + 0.8, y - bh + 3, bw - 1.6, 1.6, 0.8, WHITE, 0.45)}
        {R(cx + bw - 1.5, y - bh, 1.5, bh, 0.7, dk(c, 0.2))}
      </g>,
    );
    cx += bw + 0.8 + (tilt ? 3 : 0);
  }
  return <>{out}</>;
}

/** Florzinha de cinco pétalas. */
export const Flower = ({ x, y, r = 4, c, mid = '#FFD66B' }: { x: number; y: number; r?: number; c: string; mid?: string }) => (
  <g>
    {[0, 72, 144, 216, 288].map((a) => (
      <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * r * 0.9} cy={y + Math.sin((a * Math.PI) / 180) * r * 0.9} r={r * 0.62} fill={c} />
    ))}
    <circle cx={x} cy={y} r={r * 0.45} fill={mid} />
  </g>
);

/** Tulipa num cabinho. */
export const Tulip = ({ x, y, h, c, a = 0 }: { x: number; y: number; h: number; c: string; a?: number }) => (
  <g transform={`rotate(${a} ${x} ${y})`}>
    <path d={`M${x} ${y} Q${x - 1} ${y - h / 2} ${x} ${y - h}`} stroke={LEAF_DK} strokeWidth={1.8} fill="none" />
    <path d={`M${x - 5} ${y - h - 1} Q${x - 6} ${y - h - 10} ${x - 2.5} ${y - h - 12} L${x} ${y - h - 8} L${x + 2.5} ${y - h - 12} Q${x + 6} ${y - h - 10} ${x + 5} ${y - h - 1} Q${x} ${y - h + 3} ${x - 5} ${y - h - 1} Z`} fill={c} />
    <path d={`M${x + 1} ${y - h - 9} L${x + 2.5} ${y - h - 12} Q${x + 6} ${y - h - 10} ${x + 5} ${y - h - 1} Q${x + 3} ${y - h + 1} ${x + 1} ${y - h} Z`} fill={dk(c, 0.15)} />
  </g>
);

/** Moldura de quadro com uma paisagenzinha (montanha, sol) ou um coração. */
export function Frame({ x, y, w, h, frame, art = 'paisagem', c2 = '#8ED1E8' }: { x: number; y: number; w: number; h: number; frame: string; art?: 'paisagem' | 'coracao' | 'flor' | 'abstrato'; c2?: string }) {
  const b = Math.max(3, Math.min(w, h) * 0.12);
  const ix = x + b;
  const iy = y + b;
  const iw = w - 2 * b;
  const ih = h - 2 * b;
  return (
    <>
      {R(x + 1.5, y + 2, w, h, 2, dk(frame, 0.35), 0.35)}
      {R(x, y, w, h, 2, frame)}
      {R(x, y, w, b * 0.5, 1, lt(frame, 0.25))}
      {R(ix, iy, iw, ih, 1, art === 'paisagem' ? lt(c2, 0.35) : '#FFF8F0')}
      {art === 'paisagem' && (
        <>
          <circle cx={ix + iw * 0.72} cy={iy + ih * 0.3} r={Math.min(iw, ih) * 0.12} fill="#FFD66B" />
          <path d={`M${ix} ${iy + ih} L${ix + iw * 0.35} ${iy + ih * 0.45} L${ix + iw * 0.6} ${iy + ih * 0.8} L${ix + iw * 0.75} ${iy + ih * 0.6} L${ix + iw} ${iy + ih} Z`} fill="#7CC38A" />
          <path d={`M${ix} ${iy + ih} L${ix + iw * 0.35} ${iy + ih * 0.45} L${ix + iw * 0.42} ${iy + ih * 0.56} L${ix + iw * 0.2} ${iy + ih} Z`} fill="#5FAE62" />
        </>
      )}
      {art === 'coracao' && <path d={`M${ix + iw / 2} ${iy + ih * 0.82} C${ix + iw * 0.05} ${iy + ih * 0.5} ${ix + iw * 0.2} ${iy + ih * 0.12} ${ix + iw / 2} ${iy + ih * 0.34} C${ix + iw * 0.8} ${iy + ih * 0.12} ${ix + iw * 0.95} ${iy + ih * 0.5} ${ix + iw / 2} ${iy + ih * 0.82} Z`} fill={c2} />}
      {art === 'flor' && (
        <>
          <path d={`M${ix + iw / 2} ${iy + ih} V${iy + ih * 0.45}`} stroke={LEAF_DK} strokeWidth={1.4} />
          <Flower x={ix + iw / 2} y={iy + ih * 0.4} r={Math.min(iw, ih) * 0.2} c={c2} />
        </>
      )}
      {art === 'abstrato' && (
        <>
          <circle cx={ix + iw * 0.35} cy={iy + ih * 0.4} r={Math.min(iw, ih) * 0.26} fill={c2} />
          <path d={`M${ix} ${iy + ih} Q${ix + iw * 0.5} ${iy + ih * 0.45} ${ix + iw} ${iy + ih * 0.72} V${iy + ih} Z`} fill="#F3B3A6" />
        </>
      )}
    </>
  );
}

/** Almofada fofinha (retângulo estufado com a costura). */
export const Pillow = ({ x, y, w, h, c, a = 0 }: { x: number; y: number; w: number; h: number; c: string; a?: number }) => (
  <g transform={`rotate(${a} ${x + w / 2} ${y + h / 2})`}>
    <path d={`M${x + 3} ${y + 2} Q${x + w / 2} ${y - 2} ${x + w - 3} ${y + 2} Q${x + w + 2} ${y + h / 2} ${x + w - 3} ${y + h - 2} Q${x + w / 2} ${y + h + 2} ${x + 3} ${y + h - 2} Q${x - 2} ${y + h / 2} ${x + 3} ${y + 2} Z`} fill={c} />
    <path d={`M${x + 3} ${y + h - 2} Q${x + w / 2} ${y + h + 2} ${x + w - 3} ${y + h - 2} Q${x + w / 2} ${y + h - 3} ${x + 3} ${y + h - 2} Z`} fill={dk(c, 0.14)} />
    <path d={`M${x + 6} ${y + 5} Q${x + w / 2} ${y + 2.5} ${x + w - 9} ${y + 5}`} stroke={WHITE} strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.4} />
  </g>
);
