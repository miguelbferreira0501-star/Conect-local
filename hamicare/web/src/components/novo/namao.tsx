// Coisinhas que o Lumbi segura. Cada uma é desenhada com a patinha em (0, 0): o cabo passa por ali e o desenho sobe,
// ou fica pendurado quando tem alça. Ela acompanha a mão (DESENHO.md) e a patinha passa por cima do cabo.
import { type ReactNode } from 'react';
import { itemById } from '../../data/items';
import { DESENHO } from '../boneco/useMotor';
import type { Quadro } from '../boneco/motor';
import { Estrela, Flor, Laco, OURO, W, cl, coracao, tom } from './pano';

const MAD = '#C98F5A';
const Cabo = ({ d, c = MAD, l = 5 }: { d: string; c?: string; l?: number }) => <path d={d} stroke={c} strokeWidth={l} strokeLinecap="round" fill="none" />;
interface Modelo {
  arte: (a: string, b: string) => ReactNode;
  /** Quadro da vitrine: centro e lado. */
  foto: [number, number, number];
  /** Tem alça: fica pendurado, sempre de pé. */
  pende?: boolean;
}
const giros = [0, 1, 2, 3, 4];
const Girassol = ({ x, y, r }: { x: number; y: number; r: number }) => <g transform={`translate(${x} ${y})`}>{Array.from({ length: 11 }, (_, i) => <ellipse key={i} rx={r * 0.25} ry={r * 0.46} cy={-r * 0.7} transform={`rotate(${(i * 360) / 11})`} fill={i % 2 ? '#F9B933' : '#FFD25A'} />)}<circle r={r * 0.52} fill="#8A5530" /><circle r={r * 0.3} fill="#A66B3E" /></g>;

const MODELOS: Record<string, Modelo> = {
  'h-varinha': {
    foto: [4, -26, 84],
    arte: (a, b) => <g><path d="M4 -30C22 -34 26 -18 12 -14C0 -10 2 0 16 2" fill="none" stroke={b} strokeWidth="4.4" strokeLinecap="round" /><Cabo d="M-4 12L6 -40" c="#F3F0FA" l={4.6} /><Estrela x={8} y={-49} r={14} c={a} /><Estrela x={6.4} y={-50.6} r={5} c={cl(a, 0.55)} /><path d="M-14 -48l1.8 4.4l4.4 1.8l-4.4 1.8l-1.8 4.4l-1.8 -4.4l-4.4 -1.8l4.4 -1.8zM28 -40l1.4 3.4l3.4 1.4l-3.4 1.4l-1.4 3.4l-1.4 -3.4l-3.4 -1.4l3.4 -1.4z" fill={W} /></g>,
  },
  'h-lampiao': {
    pende: true,
    foto: [0, 24, 78],
    arte: (a, b) => <g><path d="M-12 14C-14 -6 14 -6 12 14" fill="none" stroke={tom(a, 0.24)} strokeWidth="3.6" /><path d="M-10 11H10L13 18H-13Z" fill={a} stroke={a} strokeWidth="2" strokeLinejoin="round" /><path d="M-13 20C-18 30 -17 42 -12 48H12C17 42 18 30 13 20Z" fill="#FFF1C2" /><path d="M0 26C8 34 8 44 0 45C-8 44 -8 34 0 26Z" fill={b} /><path d="M0 34C4 38 4 43 0 44C-4 43 -4 38 0 34Z" fill="#FFF3C9" /><path d="M-11 26C-13 32 -12.6 38 -11 42" stroke={W} strokeWidth="2.6" strokeLinecap="round" fill="none" /><rect x="-16" y="47" width="32" height="9" rx="3.4" fill={a} /><circle cy="51.4" r="2.2" fill={b} /></g>,
  },
  'h-balao-coracao': {
    foto: [9, -34, 104],
    arte: (a) => <g><path d="M0 8C-2 -10 14 -20 14 -40" fill="none" stroke="#C9B9D8" strokeWidth="2" /><path d={coracao(15, -60, 20)} fill={a} /><path d="M12 -43h6l-3 -5z" fill={tom(a, 0.16)} stroke={tom(a, 0.16)} strokeWidth="2" strokeLinejoin="round" /><path d="M0 -70C-2 -64 0 -60 3 -56" stroke={W} strokeOpacity=".75" strokeWidth="4.4" strokeLinecap="round" fill="none" /></g>,
  },
  'h-girassois': {
    foto: [2, -20, 88],
    arte: (_, b) => <g><path d="M-16 -22L-4 14H8L20 -22Z" fill="#F3E3C9" /><path d="M20 -22L8 14H2L10 -22Z" fill="#E3CDA9" /><ellipse cx="-19" cy="-30" rx="5" ry="11" transform="rotate(-40 -19 -30)" fill="#6FAE6A" /><ellipse cx="24" cy="-30" rx="5" ry="11" transform="rotate(40 24 -30)" fill="#6FAE6A" /><Girassol x={-8} y={-32} r={13} /><Girassol x={14} y={-32} r={13} /><Girassol x={3} y={-45} r={13.6} /><Laco x={2} y={0} s={0.64} c={b} /></g>,
  },
  'h-algodao': {
    foto: [0, -26, 86],
    arte: (a, b) => <g><path d="M-6.4 -16H6.4L1.6 16H-1.6Z" fill={W} /><path d="M-4.6 -8L4.6 -12M-3 0L3.4 -3" stroke="#F0A9C4" strokeWidth="2.4" /><g fill={a}><circle cx="-13" cy="-27" r="11" /><circle cx="13" cy="-27" r="11" /><circle cy="-22" r="11" /><circle cx="-9" cy="-41" r="11.4" /><circle cx="10" cy="-42" r="11" /><circle cx="1" cy="-53" r="9.6" /></g><g fill={b}><circle cx="-11" cy="-31" r="6.4" /><circle cx="5" cy="-45" r="7.4" /><circle cx="12" cy="-29" r="5" /></g></g>,
  },
  'h-ukulele': {
    foto: [4, -14, 92],
    arte: (a, b) => <g transform="rotate(24)"><rect x="-4" y="-48" width="8" height="40" rx="2" fill="#8A5A3B" /><path d="M-6 -60Q0 -64 6 -60L5 -46H-5Z" fill="#6E4527" />{[-56, -50].map((y) => <g key={y} fill="#F3E3C9"><circle cx="-8" cy={y} r="2" /><circle cx="8" cy={y} r="2" /></g>)}<path d="M0 -14C9 -14 12 -8 10.6 -2C10 1 11 3 13.6 6C20 15 14 28 0 28C-14 28 -20 15 -13.6 6C-11 3 -10 1 -10.6 -2C-12 -8 -9 -14 0 -14Z" fill={a} /><circle cy="3" r="5.4" fill="#6E4527" /><rect x="-7" y="15" width="14" height="3.6" rx="1.6" fill="#6E4527" /><path d="M-1.8 -46V16M1.8 -46V16" stroke="#FFF6E4" strokeWidth="1" /><Flor x={9} y={20} r={4} c={b} /></g>,
  },
  'h-espada': {
    foto: [2, -22, 92],
    arte: (a, b) => <g transform="rotate(16)"><path d="M-6 -14V-52L0 -61L6 -52V-14Z" fill="#E6B87E" stroke="#E6B87E" strokeWidth="2" strokeLinejoin="round" /><path d="M1 -14V-59L6 -52V-14Z" fill="#D49F62" /><rect x="-16" y="-14.6" width="32" height="7.4" rx="3.6" fill={a} /><circle cy="-11" r="4.4" fill={b} /><rect x="-3.6" y="-8" width="7.2" height="20" rx="3" fill={tom(a, 0.24)} /><circle cy="14" r="4.8" fill={a} /></g>,
  },
  'h-tridente': {
    foto: [2, -22, 100],
    arte: (a, b) => <g transform="rotate(10)"><Cabo d="M0 24V-40" c={a} l={5} /><path d="M-15 -58C-16 -42 -11 -34 0 -34C11 -34 16 -42 15 -58M0 -34V-62" fill="none" stroke={a} strokeWidth="5" strokeLinecap="round" /><path d="M-15 -66l4.6 9h-9.2zM15 -66l4.6 9h-9.2zM0 -71l5 10h-10z" fill={a} stroke={a} strokeWidth="1.6" strokeLinejoin="round" /><circle cy="-28" r="6" fill={b} /><circle cx="-1.8" cy="-30" r="1.8" fill={W} /></g>,
  },
  'h-cesta': {
    pende: true,
    foto: [0, 20, 82],
    arte: (a, b) => <g><path d="M-18 24C-18 -8 18 -8 18 24" fill="none" stroke={tom(a, 0.2)} strokeWidth="4.4" /><circle cx="-8" cy="20" r="7" fill="#E2445A" /><circle cx="4" cy="17" r="7" fill="#F3B64F" /><path d="M8 24L20 6L25 9L17 26Z" fill="#E6B87E" /><path d="M-24 23H24L20 46Q19 50 15 50H-15Q-19 50 -20 46Z" fill={a} /><path d="M-22 33H22M-21 42H21M-10 27V50M0 27V50M10 27V50" stroke={tom(a, 0.14)} strokeWidth="2" /><path d="M-26 21H26V26L18 33L10 26L2 34L-6 26L-14 33L-26 26Z" fill={b} stroke={b} strokeWidth="2" strokeLinejoin="round" />{[-18, -4, 12].map((x) => <circle key={x} cx={x} cy="25.4" r="2" fill={W} />)}</g>,
  },
  'h-catavento': {
    foto: [3, -20, 88],
    arte: (a, b) => <g><Cabo d="M-3 18L4 -34" c="#F0C46B" l={4.6} /><g transform="translate(5 -38)">{[0, 90, 180, 270].map((g) => <g key={g} transform={`rotate(${g + 12})`}><path d="M0 0L-3 -22L17 -18Z" fill={a} stroke={a} strokeWidth="2" strokeLinejoin="round" /><path d="M0 0L17 -18L6 -4Z" fill={b} stroke={b} strokeWidth="2" strokeLinejoin="round" /></g>)}<circle r="3.6" fill={W} /></g></g>,
  },
  'h-raquete': {
    foto: [3, -22, 92],
    arte: (a, b) => <g transform="rotate(14)"><ellipse cy="-42" rx="16" ry="20" fill="#FFF9EF" /><path d="M-10 -56V-28M-3.4 -61V-23M3.4 -61V-23M10 -56V-28M-15 -50H15M-16 -42H16M-15 -34H15" stroke="#D9CBB8" strokeWidth="1.5" /><ellipse cy="-42" rx="16" ry="20" fill="none" stroke={a} strokeWidth="5" /><path d="M-8 -25L0 -12L8 -25" fill="none" stroke={a} strokeWidth="4.6" strokeLinejoin="round" /><rect x="-4" y="-14" width="8" height="28" rx="3.4" fill={b} /></g>,
  },
  'h-pirulito': {
    foto: [1, -22, 84],
    arte: (a, b) => <g><Cabo d="M-2 16L2 -24" c={W} l={4.4} /><g transform="translate(3 -40)"><circle r="18" fill={a} />{giros.map((i) => <path key={i} transform={`rotate(${i * 72})`} d="M0 0C6 -6 6 -14 0 -18A18 18 0 0 1 10.6 -14.6C13 -8 9 -1 0 0Z" fill={b} />)}<circle r="18" fill="none" stroke={cl(a, 0.3)} strokeWidth="2.6" /></g><Laco x={0} y={-15} s={0.5} c={tom(a, 0.1)} /></g>,
  },
  'h-sorvete': {
    foto: [0, -22, 82],
    arte: (a, b) => <g><path d="M-11 -18H11L1.6 14Q0 17 -1.6 14Z" fill="#E6B06A" stroke="#E6B06A" strokeWidth="2" strokeLinejoin="round" /><path d="M-7 -14L4 4M7 -14L-4 4M-1 -16L7 -6M1 -16L-7 -6" stroke="#CF9148" strokeWidth="1.6" /><path d="M-15 -22C-15 -34 15 -34 15 -22C15 -16 9 -15 6 -18C3 -13 -3 -13 -6 -18C-9 -15 -15 -16 -15 -22Z" fill={b} /><path d="M-12 -34C-12 -47 12 -47 12 -34C12 -29 7 -28 4 -30C1 -26 -3 -26 -5 -30C-8 -28 -12 -29 -12 -34Z" fill={a} /><circle cy="-47" r="4.6" fill="#E2445A" /><path d="M0 -51Q2 -56 7 -56" stroke="#7A9E4E" strokeWidth="2" fill="none" strokeLinecap="round" /></g>,
  },
  'h-balao': {
    foto: [8, -34, 104],
    arte: (a) => <g><path d="M0 8C-2 -10 13 -18 13 -36" fill="none" stroke="#C9B9D8" strokeWidth="2" /><ellipse cx="14" cy="-58" rx="18" ry="21.4" fill={a} /><path d="M11 -33h6l-3 -5z" fill={tom(a, 0.16)} stroke={tom(a, 0.16)} strokeWidth="2" strokeLinejoin="round" /><path d="M3 -66C4 -71 7 -74 11 -75" stroke={W} strokeOpacity=".75" strokeWidth="4.4" strokeLinecap="round" fill="none" /></g>,
  },
  'h-lupa': {
    foto: [2, -18, 78],
    arte: (a, b) => <g transform="rotate(20)"><rect x="-4.4" y="-10" width="8.8" height="26" rx="4" fill={b} /><rect x="-3" y="-16" width="6" height="8" fill={OURO} /><circle cy="-31" r="17" fill="#D8F0FB" /><circle cy="-31" r="17" fill="none" stroke={a} strokeWidth="5" /><path d="M-9 -34Q-7 -41 0 -41" stroke={W} strokeWidth="4" fill="none" strokeLinecap="round" /></g>,
  },
  'h-regador': {
    pende: true,
    foto: [2, 14, 84],
    arte: (a, b) => <g><path d="M-14 14C-14 -8 14 -8 14 12" fill="none" stroke={tom(a, 0.16)} strokeWidth="4.6" strokeLinecap="round" /><path d="M14 30L32 12" stroke={tom(a, 0.1)} strokeWidth="6.4" strokeLinecap="round" /><path d="M27 5L38 16L33 20L23 9Z" fill={tom(a, 0.16)} stroke={tom(a, 0.16)} strokeWidth="2" strokeLinejoin="round" /><path d="M-17 14H17L20 40Q20 44 16 44H-16Q-20 44 -20 40Z" fill={a} /><Flor x={0} y={29} r={7.4} c={b} /></g>,
  },
};
export interface NaMaoUsado { m: Modelo; a: string; b: string }
export function naMaoOf(id: string | null | undefined): NaMaoUsado | null {
  const it = id ? itemById(id) : undefined;
  const m = it?.kind === 'mao' && it.base ? MODELOS[it.base] : undefined;
  return m ? { m, a: it!.c1 ?? '#F6C453', b: it!.c2 ?? W } : null;
}
export const NaMao = ({ u, q }: { u: NaMaoUsado; q: Quadro }) => <g data-m="md" transform={DESENHO.md(q)}><g transform={u.m.pende ? 'rotate(-22)' : 'scale(1.14)'}>{u.m.arte(u.a, u.b)}</g></g>;
export function NaMaoThumb({ u }: { u: NaMaoUsado }) {
  const [x, y, l] = u.m.foto;
  return <svg viewBox={`${x - l / 2} ${y - l / 2} ${l} ${l}`} data-fit="fixo" className="block h-full w-full overflow-visible" aria-hidden="true">{u.m.arte(u.a, u.b)}</svg>;
}
