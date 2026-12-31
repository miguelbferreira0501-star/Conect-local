// As peças dos primeiros quartos temáticos (cafeteria, chalé, ateliê, chá, mar, noite, jardim, Lua) no mesmo
// ângulo dos móveis novos: tudo passa pela mesma câmera (p3) e pode ficar de frente ou virado.
import type { ReactNode } from 'react';
import { CREAM, LEAF, LEAF_LT, Leaf, R, WHITE, dk, lt, mix } from './base';
import { OAK, WALNUT, Draw, Grain, almofada, plantinha, rug, vela, Fogo } from './moveis3';
import { arc, bb, box, curve, cyl, ext, face3, lathe, legs, line3, raw, type P2, type P3, type Piece3, type Prim } from './p3';

const INK = '#4A3F55';
const METAL = '#C9CDDA';
const xs = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Cama de casal: a cabeceira muda, o resto (estrado, colchão, travesseiros e colcha) é o mesmo. */
function cama(c1: string, head: Prim[], o: { wood?: string; pillow?: string; fold?: string; top?: (w: number, h: number) => ReactNode; front?: (w: number, h: number) => ReactNode } = {}): Prim[] {
  const W = 150;
  const D = 118;
  const wood = o.wood ?? OAK;
  return [
    ...head,
    ...legs(3, 3, W - 6, D - 12, 13, dk(wood, 0.12), 9, 0),
    box([3, 11, 3], [W - 6, 14, D - 14], { c: wood }),
    box([5, 24, 3], [W - 10, 14, D - 14], { c: '#FFF7E6', soft: 4 }),
    almofada([16, 37, D - 36], 54, 15, '#FFFFFF', 24),
    almofada([W - 70, 37, D - 36], 54, 15, o.pillow ?? '#FFFFFF', 24),
    box([1, 21, 0], [W - 2, 21, D - 46], { c: c1, soft: 4.5, side: dk(c1, 0.16), on: { top: o.top, front: o.front } }),
    box([0.5, 38, D - 56], [W - 1, 5.5, 15], { c: o.fold ?? '#FFFFFF', soft: 2.6 }),
  ];
}
/** Leque de gomos (concha e pétalas): contorno com ondinhas em volta de um centro. */
const leque = (cx: number, cy: number, rx: number, ry: number, n: number, bump = 0.1): P2[] => {
  const out: P2[] = [];
  for (let i = 0; i < n; i++)
    for (let k = 0; k < 6; k++) {
      const a = ((8 + (164 * (i + k / 6)) / n) * Math.PI) / 180;
      const r = 1 + Math.sin((k / 6) * Math.PI) * bump;
      out.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]);
    }
  return out;
};
const estrela = (x: number, y: number, r: number, c: string) => <path key={`${x}-${y}`} d={`${xs(10).map((i) => { const a = (i * 36 - 90) * (Math.PI / 180); const q = i % 2 ? r * 0.46 : r; return `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join('')}Z`} fill={c} stroke={c} strokeWidth={0.8} strokeLinejoin="round" />;
const noite = (w: number, h: number, c: string) => <>{[[0.1, 0.3], [0.26, 0.68], [0.42, 0.3], [0.58, 0.7], [0.74, 0.32], [0.9, 0.66]].map(([x, y], i) => estrela(w * x, h * y, i % 2 ? 2.6 : 3.6, c))}</>;
const cupcake = (at: P3, c: string, top: string): Prim => bb(at, [9, 14, 8], <><path d="M-4.4 -6 H4.4 L3 0 H-3Z" fill={c} /><path d="M-5.4 -6 Q-6 -9 -3 -9.6 Q-2.6 -13 0 -13.4 Q2.6 -13 3 -9.6 Q6 -9 5.4 -6Z" fill={top} /><circle cy={-13.4} r={1.7} fill="#E8475F" /></>);
const rosca = (at: P3, c: string): Prim => bb(at, [12, 6, 10], <><ellipse cy={-2.6} rx={6} ry={3.6} fill="#D9A066" /><ellipse cy={-3.6} rx={5.6} ry={3} fill={c} /><ellipse cy={-3.6} rx={1.8} ry={1} fill={dk(c, 0.35)} /></>);
const xicara = (at: P3, c: string, vapor = true): Prim[] => [
  lathe(at, [[7, 0], [7.6, 1.4]], { c: lt(c, 0.4), shine: 0 }),
  lathe([at[0], at[1] + 1.4, at[2]], [[3, 0], [4.8, 7]], { c, top: '#7A4A2A' }),
  ...(vapor ? [bb([at[0], at[1] + 10, at[2]], [6, 12, 2], <path d="M-1.6 0 Q-4 -4 -1.6 -7 M2 0 Q-0.4 -4 2 -8" stroke={WHITE} strokeWidth={1.3} fill="none" strokeLinecap="round" opacity={0.75} />)] : []),
];

export const TEMAS3E: Record<string, Piece3> = {
  /* ---------- camas ---------- */
  'cama-concha': {
    // cama com cabeceira de concha em leque
    dim: [150, 104, 118],
    make: (c1, c2) =>
      cama(c1, [
        ext('z', [[10, 26], [140, 26], ...leque(75, 34, 66, 62, 7, 0.09)], 108, 117, {
          c: c2,
          cap: c2,
          capArt: <>{xs(6).map((i) => { const a = ((8 + (164 * (i + 1)) / 7) * Math.PI) / 180; return <path key={i} d={`M${75 + Math.cos(a) * 16} ${-34 - Math.sin(a) * 15} L${75 + Math.cos(a) * 63} ${-34 - Math.sin(a) * 59}`} stroke={dk(c2, 0.13)} strokeWidth={2.6} strokeLinecap="round" />; })}<ellipse cx={75} cy={-36} rx={20} ry={9} fill={lt(c2, 0.3)} /></>,
        }),
      ], {
        pillow: lt(c2, 0.35),
        fold: lt(c1, 0.6),
        front: (w) => <path d={`M5 10 ${xs(Math.floor((w - 10) / 17)).map(() => 'q4.2 -6 8.5 0 t8.5 0').join(' ')}`} stroke={lt(c1, 0.42)} strokeWidth={2.4} fill="none" strokeLinecap="round" />,
        top: (w, h) => <>{[0.28, 0.7].map((k) => <path key={k} d={`M5 ${h * k} ${xs(Math.floor((w - 10) / 17)).map(() => 'q4.2 -7 8.5 0 t8.5 0').join(' ')}`} stroke={WHITE} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.45} />)}</>,
      }),
  },
  'cama-nuvem': {
    // cama com cabeceira de nuvem, lua e colcha de estrelinhas
    dim: [150, 104, 118],
    make: (c1, c2) =>
      cama(c1, [
        ext('z', [[4, 22], [146, 22], ...arc(134, 44, 15, -60, 80, 6), ...arc(108, 66, 22, 0, 110, 7), ...arc(72, 76, 26, 20, 165, 8), ...arc(38, 62, 20, 50, 190, 7), ...arc(16, 42, 14, 90, 240, 6)], 108, 117, {
          c: '#F4F1FF',
          cap: '#FBFAFF',
          capArt: <><path d="M20 -34 Q30 -58 52 -56 Q66 -80 92 -72 Q104 -66 108 -56 Q128 -56 132 -34Z" fill="#E3DDFB" /><path d="M66 -92 a11 11 0 1 0 12 15 a9 9 0 0 1 -12 -15Z" fill="#FFD66B" />{estrela(108, -76, 5, '#FFD66B')}{estrela(34, -68, 4, '#FFD66B')}</>,
        }),
      ], { pillow: lt(c2, 0.4), fold: '#EFEAFF', top: (w, h) => noite(w, h, '#FFE08A'), front: (w, h) => noite(w, h, '#FFE08A') }),
  },
  'cama-flor': {
    // cama com cabeceira de pétalas e folhinhas
    dim: [150, 108, 118],
    make: (c1, c2) =>
      cama(c1, [
        bb([10, 40, 114], [30, 30, 2], <><Leaf x={0} y={0} a={-62} s={1.1} c={LEAF} /><Leaf x={2} y={6} a={-88} s={0.9} c={LEAF_LT} /></>),
        bb([142, 40, 114], [30, 30, 2], <><Leaf x={0} y={0} a={62} s={1.1} c={LEAF} /><Leaf x={-2} y={6} a={88} s={0.9} c={LEAF_LT} /></>),
        ext('z', [[14, 24], [136, 24], ...leque(75, 36, 62, 60, 5, 0.17)], 108, 117, {
          c: c2,
          cap: c2,
          capArt: <>{xs(4).map((i) => { const a = ((8 + (164 * (i + 1)) / 5) * Math.PI) / 180; return <path key={i} d={`M${75 + Math.cos(a) * 20} ${-36 - Math.sin(a) * 18} L${75 + Math.cos(a) * 59} ${-36 - Math.sin(a) * 57}`} stroke={dk(c2, 0.14)} strokeWidth={2.6} strokeLinecap="round" />; })}<path d="M46 -36 A29 26 0 0 1 104 -36Z" fill="#FFD66B" />{[[62, 44], [75, 52], [88, 44], [70, 42], [82, 41]].map(([x, y]) => <circle key={x} cx={x} cy={-y} r={1.8} fill="#E9A63C" />)}</>,
        }),
      ], {
        pillow: lt(c2, 0.4),
        fold: lt(c1, 0.6),
        top: (_, h) => <>{xs(7).map((i) => <g key={i} transform={`translate(${14 + i * 21} ${h * (i % 2 ? 0.7 : 0.3)})`}><path d="M0 0 q5 -7 10 0 q-5 7 -10 0Z" fill={lt(c1, 0.4)} /></g>)}</>,
        front: (w) => <>{xs(Math.floor(w / 21)).map((i) => <path key={i} d={`M${10 + i * 21} 11 q5 -7 10 0 q-5 7 -10 0Z`} fill={lt(c1, 0.35)} />)}</>,
      }),
  },
  'cama-tronco': {
    // cama de toras com colcha xadrez de lã
    dim: [150, 92, 118],
    make: (c1) => {
      const log = '#C98A52';
      const cap = '#EBC58F';
      const q = lt(c1, 0.35);
      const d2 = dk(c1, 0.22);
      const post = (x: number): Prim[] => [lathe([x, 0, 111], [[7, 0], [7, 84], [6, 87]], { c: log, top: cap })];
      return cama(c1, [
        ...[26, 41, 56, 71].map((y) => ext('x', arc(113.5, y, 7.2, 0, 360, 14).slice(0, -1), 6, 144, { c: log, cap })),
        ...post(5),
        ...post(145),
      ], {
        wood: log,
        fold: '#FFF1D6',
        top: (w, h) => <>{xs(6).map((i) => R(8 + i * 24, 1, 9, h - 2, 0, d2, 0.55))}{[0.18, 0.6].map((k) => R(1, h * k, w - 2, 9, 0, d2, 0.55))}{xs(6).map((i) => R(20 + i * 24, 1, 1.6, h - 2, 0, q, 0.9))}{[0.45, 0.88].map((k) => R(1, h * k, w - 2, 1.6, 0, q, 0.9))}</>,
        front: (w, h) => <>{xs(6).map((i) => R(8 + i * 24, 1, 9, h - 2, 0, d2, 0.5))}{R(1, 8, w - 2, 6, 0, d2, 0.5)}{xs(6).map((i) => R(20 + i * 24, 1, 1.6, h - 2, 0, q, 0.8))}</>,
      });
    },
  },
  'lua-cama': {
    // cama da Lua: cabeceira de céu estrelado
    dim: [150, 104, 118],
    make: (c1, c2) =>
      cama(c1, [
        ext('z', [[6, 20], [144, 20], [144, 78], ...arc(120, 78, 24, 0, 90, 7), ...arc(30, 78, 24, 90, 180, 7)], 108, 117, {
          c: '#34397E',
          cap: '#3C428E',
          capArt: <><path d="M44 -90 a15 15 0 1 0 17 21 a12.5 12.5 0 0 1 -17 -21Z" fill="#FFD66B" />{[[86, -84, 5], [112, -66, 4], [96, -58, 3], [126, -84, 3], [22, -60, 3]].map(([x, y, r]) => estrela(x, y, r, '#FFE9A6'))}</>,
        }),
      ], { pillow: '#FFE9A6', fold: '#E6E8FA', wood: mix(c2 ?? OAK, '#9BA0C8', 0.5), top: (w, h) => noite(w, h, '#FFE08A'), front: (w, h) => noite(w, h, '#FFE08A') }),
  },

  /* ---------- cafeteria ---------- */
  'balcao-cafe': {
    // balcão de café com máquina de espresso, bolo na redoma, pote de grãos e xícaras
    dim: [178, 116, 48],
    make: (c1, c2) => [
      box([4, 0, 5], [170, 5, 40], { c: dk(c1, 0.45) }),
      box([2, 5, 3], [174, 58, 43], {
        c: c1,
        on: {
          front: (w, h) => <>{xs(4).map((i) => <g key={i}>{R(6 + i * ((w - 8) / 4), 6, (w - 8) / 4 - 5, h - 12, 3, dk(c1, 0.12))}{R(6 + i * ((w - 8) / 4), 5, (w - 8) / 4 - 5, h - 13, 3, lt(c1, 0.12))}</g>)}</>,
          side: (w, h) => <>{R(5, 6, w - 10, h - 12, 3, dk(c1, 0.26))}{R(5, 5, w - 10, h - 13, 3, dk(c1, 0.12))}</>,
        },
      }),
      box([0, 63, 0], [178, 6, 48], { c: OAK, top: lt(OAK, 0.24) }),
      // bolo na redoma
      lathe([30, 69, 24], [[5, 0], [4, 4], [20, 6], [20, 8]], { c: WHITE, top: WHITE, dark: '#E3E0EC', shine: 0 }),
      lathe([30, 77, 24], [[14, 0], [14, 12]], { c: '#F7A9C4', top: '#FFF1E8' }),
      bb([30, 89, 24], [5, 6, 5], <circle cy={-2.4} r={2.8} fill="#E8475F" />),
      raw([10, 77, 4, 50, 106, 44], (v) => {
        const [x, y] = v.p(30, 77, 24);
        return <><path d={`M${x - 18} ${y} V${y - 14} Q${x - 18} ${y - 30} ${x} ${y - 30} Q${x + 18} ${y - 30} ${x + 18} ${y - 14} V${y} Q${x} ${y + 9} ${x - 18} ${y}Z`} fill="#DFF3F8" opacity={0.42} /><path d={`M${x - 13} ${y - 6} V${y - 14} Q${x - 12} ${y - 23} ${x - 6} ${y - 25}`} stroke={WHITE} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.85} /><circle cx={x} cy={y - 32} r={2.6} fill="#CFE6EE" /></>;
      }),
      // pote de grãos
      lathe([64, 69, 26], [[8, 0], [8.6, 15], [7, 17]], { c: '#F3E1C4', dark: '#DCC39C' }),
      bb([64, 72, 18], [10, 10, 2], <>{[[-3, -2], [2, -4], [-1, -8], [4, -9], [-4, -7]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx={1.8} ry={1.2} fill="#7A4A2A" />)}</>),
      cyl([64, 86, 26], 8.4, 4, { c: WALNUT }),
      ...xicara([86, 69, 20], lt(c1, 0.25)),
      // máquina de espresso
      box([108, 69, 10], [58, 6, 32], { c: dk(c2, 0.2), top: METAL }),
      box([108, 75, 28], [58, 32, 14], { c: c2 }),
      box([108, 93, 12], [58, 14, 30], { c: c2, top: lt(c2, 0.3), on: { front: (w) => <>{R(4, 4, w - 8, 6, 3, dk(c2, 0.16))}{[10, 18].map((x) => <circle key={x} cx={x} cy={7} r={2} fill={WHITE} opacity={0.9} />)}<circle cx={w - 12} cy={7} r={3.4} fill={WHITE} /><path d={`M${w - 12} 7 l1.8 -1.8`} stroke={INK} strokeWidth={1} /></> } }),
      ...[122, 150].map((x) => box([x - 5, 88, 14], [10, 5, 6], { c: INK })),
      ...xicara([122, 75, 18], WHITE, false),
      ...[118, 132, 146].map((x) => cyl([x, 107, 28], 4.4, 6, { c: x === 132 ? c1 : WHITE, top: '#D9D3E2' })),
    ],
  },
  'vitrine-doces': {
    // vitrine de vidro: cupcakes em cima, rosquinhas e bolo embaixo
    dim: [122, 100, 50],
    make: (c1, c2) => [
      box([3, 0, 4], [116, 4, 42], { c: dk(c1, 0.45) }),
      box([1, 4, 2], [120, 36, 46], { c: c1, on: { front: (w, h) => <>{R(6, 6, w - 12, h - 12, 3, lt(c1, 0.16))}{R(w / 2 - 10, h / 2 - 2, 20, 4, 2, dk(c1, 0.28))}</> } }),
      box([0, 40, 0], [122, 4, 50], { c: lt(c1, 0.45) }),
      box([2, 44, 44], [118, 50, 3], { c: '#D8EEF5' }),
      ...[18, 40, 62].map((x, i) => rosca([x, 44, 22], ['#F7A9C4', '#7A4A2A', '#FFF1E8'][i])),
      lathe([94, 44, 24], [[14, 0], [14, 11]], { c: '#8A5A3A', top: '#FFF1E8' }),
      box([3, 66, 14], [116, 2, 30], { c: '#EAF6FA', top: '#F4FBFD' }),
      ...[16, 38, 60, 82, 104].map((x, i) => cupcake([x, 68, 26], i % 2 ? '#F2C14E' : c2, ['#FFE3EE', '#F7A9C4', '#C9F0E2', '#FFE3EE', '#F7A9C4'][i])),
      raw([2, 44, 2, 121, 94, 2.5], (v) => {
        const [a, b, c, d] = [v.p(2, 44, 2), v.p(120, 44, 2), v.p(120, 94, 2), v.p(2, 94, 2)];
        const s: [number, number][] = v.t ? [v.p(2, 44, 2), v.p(2, 44, 48), v.p(2, 94, 48), v.p(2, 94, 2)] : [v.p(120, 44, 2), v.p(120, 44, 48), v.p(120, 94, 48), v.p(120, 94, 2)];
        const P = (q: [number, number][]) => `M${q.map((p) => p.join(' ')).join('L')}Z`;
        const g = (k: number, m: number): [number, number] => [a[0] + (b[0] - a[0]) * k + (d[0] - a[0]) * m, a[1] + (b[1] - a[1]) * k + (d[1] - a[1]) * m];
        return <><path d={P([a, b, c, d])} fill="#DDF1F8" opacity={0.32} stroke="#FFFFFF" strokeWidth={1.8} /><path d={P(s)} fill="#CFE8F1" opacity={0.45} stroke="#FFFFFF" strokeWidth={1.8} /><path d={`M${g(0.05, 0.9).join(' ')} L${g(0.14, 0.12).join(' ')} M${g(0.12, 0.9).join(' ')} L${g(0.17, 0.5).join(' ')}`} stroke={WHITE} strokeWidth={2.6} strokeLinecap="round" opacity={0.75} /></>;
      }),
      box([0, 94, 0], [122, 5, 50], { c: c1, top: lt(c1, 0.35) }),
    ],
  },
  'mesa-bistro': {
    // mesinha redonda de bistrô com café e croissant
    dim: [68, 82, 68],
    round: 20,
    make: (c1) => [
      lathe([34, 0, 34], curve([[19, 0], [17, 3], [5, 6], [2.6, 14], [2.6, 58], [6, 62]], 4), { c: INK }),
      lathe([34, 62, 34], [[31, 0], [33, 2], [33, 5]], { c: c1, top: lt(c1, 0.5), shine: 0 }),
      ...xicara([24, 67, 30], '#F07F7A'),
      lathe([46, 67, 40], [[10, 0], [11, 1.6]], { c: WHITE, shine: 0 }),
      bb([46, 69, 38], [18, 8, 6], <><path d="M-9 -1 Q-8 -9 0 -9 Q8 -9 9 -1 Q6 -4 0 -4 Q-6 -4 -9 -1Z" fill="#D98F45" /><path d="M-5 -7.6 L-3 -4 M0 -8.8 V-4 M5 -7.6 L3 -4" stroke="#B06C2C" strokeWidth={1.2} strokeLinecap="round" /></>),
    ],
  },
  'cadeira-bistro': {
    // cadeira de bistrô de madeira curvada: os pés de trás sobem inteiros e viram o arco do encosto
    dim: [44, 92, 44],
    round: 17,
    make: (c1, c2) => {
      // metade reta (sai do assento) + meia volta, inclinada um pouquinho para trás
      const arco = (r: number, y0: number, reto: number, topo: number, w: number, c: string): Prim => {
        const volta = xs(13).map((i) => (i / 12) * Math.PI).map((a) => [22 + Math.cos(a) * r, reto + Math.sin(a) * (topo - reto)]);
        return line3([[22 + r * 0.8, y0], [22 + r * 0.93, y0 + 12], ...volta, [22 - r * 0.93, y0 + 12], [22 - r * 0.8, y0]].map(([x, y]) => [x, y, 30 + (Math.max(y - 44, 0) / 48) * 6] as P3), c, w);
      };
      return [
        ...[-1, 1].map((l) => line3([[22 + l * 11, 46, 30], [22 + l * 15, 1, 36]], dk(c1, 0.14), 4.4)),
        ...[-1, 1].map((l) => line3([[22 + l * 12, 42, 10], [22 + l * 15, 1, 6]], c1, 4.4)),
        line3([[8.4, 17, 7.6], [35.6, 17, 7.6]], dk(c1, 0.1), 2.8),
        arco(15, 44, 72, 92, 4.6, c1),
        arco(8.5, 44, 66, 80, 3, lt(c1, 0.08)),
        lathe([22, 41, 22], [[19, 0], [20, 2], [20, 5]], { c: c1, top: lt(c1, 0.12), shine: 0 }),
        lathe([22, 46, 22], [[16, 0], [17, 2.4], [14.5, 5]], { c: c2, top: lt(c2, 0.14), shine: 0 }),
      ];
    },
  },

  /* ---------- chalé ---------- */
  'lareira-pedra': {
    // lareira de pedra com chaminé, viga de madeira e fogo aceso
    dim: [140, 186, 46],
    make: (c1) => {
      const pedras = (w: number, h: number, seed = 0) => (
        <>
          {xs(Math.ceil(h / 13)).flatMap((r) => {
            const off = ((r * 11 + seed) % 3) * 7;
            return xs(Math.ceil(w / 24) + 1).map((k) => {
              const x = Math.max(1, k * 24 - off);
              const x1 = Math.min(w - 1, k * 24 - off + 22);
              const y1 = Math.min(h - 1, r * 13 + 12);
              return x1 - x > 5 && y1 - r * 13 > 4 ? <rect key={`${r}-${k}`} x={x} y={r * 13 + 1} width={x1 - x} height={y1 - r * 13 - 1} rx={5} fill={[lt(c1, 0.22), c1, dk(c1, 0.07), lt(c1, 0.1)][(r * 5 + k * 3 + seed) % 4]} /> : null;
            });
          })}
        </>
      );
      return [
        box([0, 0, 0], [140, 7, 46], { c: dk(c1, 0.12) }),
        box([8, 7, 12], [124, 80, 32], {
          c: dk(c1, 0.16),
          on: {
            front: (w, h) => <>{pedras(w, h)}<path d={`M30 ${h} V40 Q30 18 ${w / 2} 18 Q${w - 30} 18 ${w - 30} 40 V${h}Z`} fill="#3B2E38" /><ellipse className="lamp-glow" cx={w / 2} cy={h - 8} rx={24} ry={7} fill="#FF9A4A" opacity={0.45} /><g transform={`translate(${w / 2} ${h - 7})`}><Fogo s={0.95} /></g>{[-16, 2, 17].map((x, i) => <g key={x}>{R(w / 2 + x - 13, h - 8 - (i % 2) * 3, 26, 7, 3.5, i % 2 ? '#8A5A38' : '#A06B42')}<circle cx={w / 2 + x - 9.5} cy={h - 4.5 - (i % 2) * 3} r={2.4} fill="#E5BE8E" /></g>)}</>,
            side: (w, h) => pedras(w, h, 2),
          },
        }),
        box([34, 94, 18], [72, 90, 26], { c: dk(c1, 0.16), on: { front: (w, h) => pedras(w, h, 1), side: (w, h) => pedras(w, h, 3) } }),
        box([0, 87, 6], [140, 9, 40], { c: '#B97F45', on: { front: (w, h) => <Grain w={w} h={h} c="#B97F45" n={2} /> } }),
        ...vela([14, 96, 22], 14),
        ...vela([24, 96, 28], 9),
        ...plantinha([120, 96, 24], 0.9, '#C9784F'),
      ];
    },
  },
  'cadeira-balanco': {
    // cadeira de balanço de madeira com almofada e manta de lã
    dim: [64, 104, 84],
    make: (c1, c2) => {
      const balanco = (x: number): Prim => line3(xs(11).map((i) => [x, 3 + ((i - 5) / 5) ** 2 * 7, 2 + i * 8] as P3), dk(c1, 0.16), 5);
      return [
        balanco(8),
        balanco(56),
        ...[[8, 60], [56, 60], [8, 18], [56, 18]].map(([x, z]) => line3([[x, 5, z], [x, 40, z]], z > 40 ? dk(c1, 0.12) : c1, 4.6)),
        box([4, 38, 12], [56, 5, 54], { c: c1, top: lt(c1, 0.2) }),
        // encosto inclinado de ripas
        ...[8, 56].map((x) => line3([[x, 42, 62], [x, 98, 74]], c1, 5.4)),
        ...[18, 27, 37, 46].map((x) => line3([[x, 44, 63], [x, 92, 73]], lt(c1, 0.1), 3.6)),
        box([4, 92, 70], [56, 9, 6], { c: c1, soft: 2 }),
        box([8, 43, 15], [48, 8, 42], { c: c2, soft: 3.5 }),
        // manta no encosto
        face3([[18, 98, 71], [46, 98, 71], [46, 66, 63], [18, 66, 63]], lt(c2, 0.28)),
        ...[70, 78, 86, 93].map((y) => line3([[18, y, 63 + (y - 66) * 0.25], [46, y, 63 + (y - 66) * 0.25]], dk(c2, 0.12), 1.8)),
        ...xs(6).map((i) => line3([[19.5 + i * 5, 66, 63], [19.5 + i * 5, 61, 62]], lt(c2, 0.28), 2)),
        // braços
        ...[8, 56].flatMap((x) => [line3([[x, 42, 18], [x, 60, 18]], c1, 4), box([x - 4, 59, 12], [8, 4, 56], { c: c1, soft: 1.6 })]),
      ];
    },
  },
  'mesa-desenho': {
    // mesa de desenho com papel, lápis de cor e luminária articulada
    dim: [134, 118, 58],
    make: (c1, c2) => [
      ...legs(4, 4, 126, 50, 62, OAK, 7, 0),
      box([8, 16, 30], [118, 5, 5], { c: dk(OAK, 0.1) }),
      box([0, 62, 0], [134, 6, 58], { c: c1, top: lt(c1, 0.28) }),
      box([36, 68, 8], [54, 1, 38], { c: '#FFFDF8', top: '#FFFDF8', on: { top: (w, h) => <><circle cx={w * 0.34} cy={h * 0.46} r={8} fill="#F7C6D6" /><path d={`M${w * 0.55} ${h * 0.7} q5 -14 10 0 t10 0`} stroke="#7FB2DE" strokeWidth={2} fill="none" strokeLinecap="round" /><path d={`M${w * 0.34} ${h * 0.68} V${h * 0.9}`} stroke="#7CB98A" strokeWidth={2} /><path d={`M${w * 0.62} ${h * 0.2} l3 5 l6 1 l-4 4 l1 6 l-6 -3 l-5 3 l1 -6 l-4 -4 l6 -1Z`} fill="#F2C46B" /></> } }),
      line3([[96, 69, 14], [112, 69, 22]], '#E9857A', 2.6),
      line3([[94, 69, 20], [108, 69, 30]], '#7CB98A', 2.6),
      lathe([18, 68, 34], [[7, 0], [7.6, 16]], { c: c2, top: dk(c2, 0.4) }),
      ...[[-4, -10, '#F2C46B'], [-1, -14, '#7FB2DE'], [3, -11, '#E9857A'], [6, -15, '#9DCB8E']].map(([a, b, c], i) => bb([18 + (a as number), 82, 34 + (i % 2) * 3], [3, 16, 2], <path d={`M0 2 L${(a as number) * 0.5} ${b as number}`} stroke={c as string} strokeWidth={2.6} strokeLinecap="round" />)),
      lathe([118, 68, 42], [[9, 0], [8, 3]], { c: INK }),
      line3([[118, 71, 42], [126, 96, 42], [104, 114, 38]], INK, 3),
      bb([102, 114, 36], [22, 16, 14], <g transform="rotate(24)"><path d="M-5 -4 H5 L11 9 H-11Z" fill={c2} /><ellipse cy={9} rx={11} ry={3.4} fill="#FFF1B8" /></g>),
    ],
  },
  'carrinho-tintas': {
    // carrinho de três andares com tintas, pincéis e papéis
    dim: [62, 116, 42],
    make: (c1, c2) => [
      ...[[5, 5], [57, 5], [5, 37], [57, 37]].map(([x, z]) => bb([x, 0, z], [7, 7, 7], <><circle cy={-3.4} r={3.6} fill={INK} /><circle cy={-3.4} r={1.3} fill={METAL} /></>)),
      ...[[4, 38], [58, 38]].map(([x, z]) => line3([[x, 6, z], [x, 92, z]], dk(c1, 0.14), 3.4)),
      ...[8, 42, 76].flatMap((y, i) => [
        box([2, y, 2], [58, 3, 38], { c: dk(c1, 0.1), top: lt(c1, 0.12) }),
        box([2, y + 3, 37], [58, 8, 3], { c: dk(c1, 0.08) }),
        ...(i === 0
          ? [box([8, y + 3, 8], [30, 6, 26], { c: '#FFF1D6' }), box([10, y + 9, 10], [28, 5, 24], { c: '#F7C6D6' }), cyl([49, y + 3, 20], 6, 18, { c: '#E8C48E', top: '#FFF6E4' })]
          : i === 1
            ? [12, 25, 38, 51].map((x, k) => cyl([x, y + 3, 20], 5.4, 13, { c: ['#E9857A', '#F2C46B', '#7FB2DE', '#9DCB8E'][k], top: WHITE }))
            : [
                ...[[16, c2], [33, '#F7C6D6']].flatMap(([x, c], k) => [
                  bb([x as number, y + 17, 20], [12, 22, 6], <>{[-10, 2, 14].map((a, j) => <g key={a} transform={`rotate(${a})`}><path d="M0 4 V-15" stroke={['#C98A52', '#E9857A', '#7FB2DE'][(j + k) % 3]} strokeWidth={2.2} strokeLinecap="round" /><path d="M-1.8 -14 Q0 -22 1.8 -14Z" fill={['#7A4A2A', '#F2C46B', '#4A3F55'][(j + k) % 3]} /></g>)}</>),
                  cyl([x as number, y + 3, 20], 6, 15, { c: c as string, r2: 6.6, top: dk(c as string, 0.35) }),
                ]),
                ...plantinha([50, y + 3, 22], 0.62, WHITE),
              ]),
        box([2, y + 3, 2], [58, 8, 2], { c: c1 }),
      ]),
      ...[[4, 4], [58, 4]].map(([x, z]) => line3([[x, 6, z], [x, 92, z]], c1, 3.4)),
      line3([[4, 92, 4], [4, 98, 12], [4, 98, 30], [4, 92, 38]], c1, 3.4),
    ],
  },

  /* ---------- chá ---------- */
  tatame: {
    // esteira de tatame com duas metades e bainha escura
    dim: [190, 0, 122],
    place: 'tapete',
    make: (c1, c2) => rug(190, 122, c2, null, (w, d) => <>{[0, 1].map((i) => <g key={i}>{R(4 + (i * w) / 2, 4, w / 2 - 8, d - 8, 1, c1)}{xs(Math.floor((d - 12) / 8)).map((k) => <path key={k} d={`M${7 + (i * w) / 2} ${10 + k * 8} H${(w / 2) * (i + 1) - 7}`} stroke={dk(c1, 0.1)} strokeWidth={1.3} opacity={0.8} />)}</g>)}</>),
  },
  biombo: {
    // biombo de papel com três folhas em zigue-zague e um galho de cerejeira
    dim: [132, 134, 26],
    shadow: [0, 4, 132, 24],
    make: (c1, c2) => {
      const at: [number, number][] = [[0, 4], [44, 22], [88, 4], [132, 22]];
      return xs(3).flatMap((i) => {
        const [[x0, z0], [x1, z1]] = [at[i], at[i + 1]];
        const P = (a: number, y: number): P3 => [x0 + (x1 - x0) * a, y, z0 + (z1 - z0) * a];
        const paper = i === 1 ? dk('#FFF6E4', 0.06) : '#FFF6E4';
        return [
          face3([P(0, 3), P(1, 3), P(1, 134), P(0, 134)], i === 1 ? dk(c1, 0.12) : c1),
          raw([Math.min(x0, x1) + 2, 8, Math.min(z0, z1), Math.max(x0, x1) - 2, 129, Math.max(z0, z1)], (v) => {
            const pt = (a: number, y: number) => v.p(...P(a, y)).map((n) => +n.toFixed(1)).join(' ');
            const cells = xs(4).flatMap((r) => xs(2).map((k) => `M${pt(0.09 + k * 0.42, 10 + r * 30)} L${pt(0.48 + k * 0.42, 10 + r * 30)} L${pt(0.48 + k * 0.42, 37 + r * 30)} L${pt(0.09 + k * 0.42, 37 + r * 30)}Z`));
            const [bx, by] = v.p(...P(0.2, 44));
            return <><path d={cells.join('')} fill={paper} />{i === 0 && <g transform={`translate(${bx} ${by})`}><path d="M0 0 Q8 -18 6 -34 M4 -16 Q14 -22 20 -32" stroke="#8A5A38" strokeWidth={2.4} fill="none" strokeLinecap="round" />{[[6, -34], [2, -24], [20, -32], [13, -23], [9, -12]].map(([x, y]) => <g key={`${x}`} transform={`translate(${x} ${y})`}>{xs(5).map((k) => <circle key={k} cx={Math.cos(k * 1.257) * 2.6} cy={Math.sin(k * 1.257) * 2.6} r={2.1} fill={c2 === '#FFFFFF' ? '#F7A9C4' : c2} />)}<circle r={1.3} fill="#FFE08A" /></g>)}</g>}</>;
          }),
        ];
      });
    },
  },

  /* ---------- mar, noite e jardim ---------- */
  'criado-concha': {
    // criado-mudo com abajur de concha e uma pérola
    dim: [48, 112, 38],
    make: (c1, c2) => [
      ...legs(2, 2, 44, 34, 8, dk(c1, 0.3), 6, 0),
      box([2, 8, 2], [44, 42, 34], { c: c1, on: { front: (w, h) => <>{[0, 1].map((r) => <Draw key={r} x={3} y={3 + r * (h / 2 - 1)} w={w - 6} h={h / 2 - 3} c={c1} knob={c2} />)}</> } }),
      box([0, 50, 0], [48, 4, 38], { c: lt(c1, 0.12) }),
      raw([4, 60, 6, 44, 112, 32], (v) => { const [x, y] = v.p(26, 84, 20); return <circle className="lamp-glow" cx={x} cy={y} r={30} fill="#FFF3C4" opacity={0.3} />; }),
      lathe([26, 54, 20], curve([[9, 0], [8, 3], [2, 6], [1.6, 22]], 3), { c: '#E3B04E' }),
      ext('z', [[14, 74], [38, 74], ...leque(26, 76, 19, 28, 5, 0.09)], 17, 23, { c: c2, cap: lt(c2, 0.08), capArt: <>{xs(4).map((i) => { const a = ((8 + (164 * (i + 1)) / 5) * Math.PI) / 180; return <path key={i} d={`M${26 + Math.cos(a) * 4} ${-77 - Math.sin(a) * 4} L${26 + Math.cos(a) * 18} ${-76 - Math.sin(a) * 26}`} stroke={dk(c2, 0.13)} strokeWidth={1.8} strokeLinecap="round" />; })}</> }),
      bb([9, 54, 10], [10, 8, 6], <><path d="M-6 0 Q-6 -7 0 -7 Q6 -7 6 0Z" fill="#F7C6D6" /><circle cy={-3} r={2.6} fill={WHITE} /></>),
    ],
  },
  'criado-lua': {
    // criado-mudo com abajur de lua sorrindo
    dim: [48, 116, 38],
    make: (c1, c2) => [
      ...legs(2, 2, 44, 34, 8, dk(c1, 0.35), 6, 0),
      box([2, 8, 2], [44, 42, 34], { c: c1, on: { front: (w, h) => <>{[0, 1].map((r) => <Draw key={r} x={3} y={3 + r * (h / 2 - 1)} w={w - 6} h={h / 2 - 3} c={c1} knob="#FFD66B" />)}{estrela(8, 9, 2.4, lt(c1, 0.5))}</> } }),
      box([0, 50, 0], [48, 4, 38], { c: lt(c1, 0.18) }),
      raw([4, 60, 6, 44, 114, 32], (v) => { const [x, y] = v.p(26, 90, 20); return <circle className="lamp-glow" cx={x} cy={y} r={29} fill="#FFF3C4" opacity={0.32} />; }),
      lathe([26, 54, 20], curve([[9, 0], [8, 3], [2.4, 6], [2, 18]], 3), { c: OAK }),
      bb([26, 72, 20], [38, 40, 8], <><path d="M5 -38 A19.5 19.5 0 1 0 17 -8 A16.5 16.5 0 0 1 5 -38Z" fill={c2 === '#FFFFFF' ? '#FFD66B' : c2} stroke="#F2BE4A" strokeWidth={1} strokeLinejoin="round" /><circle cx={-7} cy={-20} r={1.4} fill={INK} /><path d="M-6 -13 q3 2.6 6 0.6" stroke={INK} strokeWidth={1.3} fill="none" strokeLinecap="round" /><circle cx={-10} cy={-15.4} r={1.9} fill="#F7A07A" opacity={0.7} /></>),
      ...[c1].map((c) => box([4, 54, 6], [13, 4, 16], { c: mix(c, '#F06E9E', 0.6), side: CREAM })),
    ],
  },
  'poltrona-concha': {
    // poltrona com encosto de concha
    dim: [92, 102, 74],
    make: (c1, c2) => poltrona(c1, c2, 7, 0.09),
  },
  'poltrona-flor': {
    // poltrona com encosto de pétalas
    dim: [92, 104, 74],
    make: (c1, c2) => poltrona(c1, c2, 5, 0.17, true),
  },
  /* ---------- outros ---------- */
  caixa: {
    // caixa de papelão aberta com uma caneca em cima do livro
    dim: [66, 44, 52],
    make: () => {
      const c = '#D0A06A';
      return [
        box([2, 0, 4], [62, 34, 46], { c, top: '#9A6E3E', on: { front: (w, h) => <>{R(w / 2 - 7, 0, 14, h, 0, '#E8CB9B', 0.8)}<path d="M8 26 V20 M5 22 L8 18.6 L11 22 M16 26 V20 M13 22 L16 18.6 L19 22" stroke="#9A6E3E" strokeWidth={1.4} fill="none" strokeLinecap="round" /></> } }),
        face3([[2, 34, 50], [64, 34, 50], [62, 46, 58], [4, 46, 58]], lt(c, 0.12)),
        ...plantinha([44, 34, 30], 0.9, '#F4A7BE'),
        box([10, 34, 20], [22, 5, 18], { c: '#8FB8DE', side: CREAM }),
        lathe([20, 39, 28], [[5, 0], [5.6, 10]], { c: WHITE, top: '#8A5A3A' }),
        face3([[2, 34, 4], [64, 34, 4], [60, 26, -5], [6, 26, -5]], lt(c, 0.2)),
      ];
    },
  },
  torre: {
    // torre de brincar: postes de sisal, plataformas fofinhas, toca e bolinha pendurada
    dim: [96, 172, 58],
    make: (c1, c2) => {
      const sisal = (x: number, y: number, z: number, h: number): Prim => {
        const p = cyl([x, y, z], 5.4, h, { c: '#E2C08F', shine: 0 });
        return raw(p.b, (v) => { const [a, b] = v.p(x, y, z); return <>{p.draw(v)}{xs(Math.floor(h / 7)).map((i) => <path key={i} d={`M${a - 5.4} ${b - 4 - i * 7} q5.4 3.2 10.8 0`} stroke="#C39A62" strokeWidth={1.5} fill="none" />)}</>; });
      };
      const almo = (at: P3, w: number, d: number): Prim => box(at, [w, 6, d], { c: c2 === '#FFFFFF' ? lt(c1, 0.55) : lt(c2, 0.2), soft: 2.8 });
      return [
        box([0, 0, 0], [96, 8, 58], { c: c1 }),
        sisal(18, 8, 40, 74),
        sisal(78, 8, 40, 34),
        box([54, 42, 20], [42, 36, 36], { c: c1, on: { front: (w, h) => <><circle cx={w / 2} cy={h * 0.54} r={12} fill={dk(c1, 0.45)} /><path d={`M${w / 2 - 12} ${h * 0.54} a12 12 0 0 1 24 0`} stroke={lt(c1, 0.35)} strokeWidth={2.4} fill="none" /></> } }),
        box([51, 78, 17], [48, 5, 42], { c: lt(c1, 0.1) }),
        box([0, 82, 18], [46, 6, 38], { c: c1 }),
        almo([2, 88, 20], 42, 34),
        sisal(78, 83, 40, 58),
        box([42, 140, 16], [54, 6, 42], { c: c1 }),
        almo([44, 146, 18], 50, 38),
        line3([[24, 82, 17], [24, 58, 17]], INK, 1.4),
        bb([24, 50, 17], [10, 10, 10], <><circle cy={-4} r={5} fill="#F7C65E" /><path d="M-3 -6 q3 -2 6 0" stroke={WHITE} strokeWidth={1.4} fill="none" opacity={0.8} /></>),
      ];
    },
  },
};

/** Poltrona baixinha com um encosto em leque (concha ou flor). */
function poltrona(c1: string, c2: string, n: number, bump: number, flor = false): Prim[] {
  const W = 92;
  const arm = (x: number) => ext('z', [[x, 8], [x + 18, 8], [x + 18, 32], ...arc(x + 9, 38, 11, -20, 200, 10), [x, 32]], 3, 58, { c: c1, cap: lt(c1, 0.05) });
  return [
    ...legs(6, 6, W - 12, 60, 9, WALNUT, 7, 2),
    ...(flor ? [bb([10, 48, 62], [26, 26, 2], <><Leaf x={0} y={0} a={-58} s={0.95} c={LEAF} /></>), bb([84, 48, 62], [26, 26, 2], <><Leaf x={0} y={0} a={58} s={0.95} c={LEAF} /></>)] : []),
    ext('z', [[12, 14], [80, 14], ...leque(46, 42, 43, 52, n, bump)], 56, 68, {
      c: c1,
      cap: lt(c1, 0.08),
      capArt: <>{xs(n - 1).map((i) => { const a = ((8 + (164 * (i + 1)) / n) * Math.PI) / 180; return <path key={i} d={`M${46 + Math.cos(a) * 12} ${-42 - Math.sin(a) * 14} L${46 + Math.cos(a) * 41} ${-42 - Math.sin(a) * 50}`} stroke={dk(c1, 0.13)} strokeWidth={2.4} strokeLinecap="round" />; })}</>,
    }),
    box([14, 8, 5], [W - 28, 16, 52], { c: c1 }),
    box([17, 24, 3], [W - 34, 13, 53], { c: lt(c1, 0.14), soft: 5 }),
    almofada([33, 37, 42], 28, 22, c2, 11),
    arm(0),
    arm(W - 18),
  ];
}
