// Móveis principais da casa em 3/4 (motor p3): cama, sofá, guarda-roupa, estante, cozinha, mesas…
// Cada peça pode ficar de frente ou virada. Madeira clara, cantos macios e detalhes de verdade em cima.
import { Books, CREAM, Flower, LEAF, LEAF_DK, LEAF_LT, Leaf, Monstera, R, Tulip, WHITE, WOOD, WOOD_DK, WOOD_LT, dk, lt, mix } from './base';
import { arc, bb, box, curve, cyl, ext, face3, lathe, legs, line3, panel, raw, rr, KE, type P3, type Piece3, type Prim } from './p3';

export const OAK = '#E3AE6B';
export const OAK_DK = '#B97F45';
export const WALNUT = '#9A6A48';
const BOOKS = ['#E9857A', '#7FB2DE', '#F2C46B', '#9DCB8E', '#C9A7E8', '#F4A7BE'];

/* ---------- pedacinhos usados em várias peças ---------- */

/** Porta com moldura (coordenadas da face, y para baixo). */
export const Door = ({ x, y, w, h, c, knob, k = 'r', glass }: { x: number; y: number; w: number; h: number; c: string; knob: string; k?: 'l' | 'r' | 'n'; glass?: string }) => (
  <>
    {R(x, y, w, h, 2.5, dk(c, 0.14))}
    {R(x + 1, y + 0.6, w - 2, h - 2.4, 2, lt(c, 0.08))}
    {R(x + 6, y + 6, w - 12, h - 13, 3, glass ?? dk(c, 0.07))}
    {R(x + 6, y + 6, w - 12, 2, 1, glass ? WHITE : dk(c, 0.2), 0.6)}
    {glass && <path d={`M${x + 9} ${y + h * 0.45} L${x + w * 0.55} ${y + 10}`} stroke={WHITE} strokeWidth={3} strokeLinecap="round" opacity={0.6} />}
    {k !== 'n' && (
      <>
        <circle cx={k === 'r' ? x + w - 4 : x + 4} cy={y + h * 0.52 + 0.8} r={2.6} fill={dk(knob, 0.35)} />
        <circle cx={k === 'r' ? x + w - 4 : x + 4} cy={y + h * 0.52} r={2.6} fill={knob} />
      </>
    )}
  </>
);
/** Gaveta com puxador (coordenadas da face). */
export const Draw = ({ x, y, w, h, c, knob, bar }: { x: number; y: number; w: number; h: number; c: string; knob: string; bar?: boolean }) => (
  <>
    {R(x, y, w, h, 2.5, dk(c, 0.16))}
    {R(x + 0.8, y + 0.5, w - 1.6, h - 2.4, 2, lt(c, 0.1))}
    {bar ? (
      R(x + w / 2 - Math.min(9, w / 5), y + h / 2 - 2, Math.min(18, w / 2.5), 3, 1.5, knob)
    ) : (
      <>
        <circle cx={x + w / 2} cy={y + h / 2 + 0.6} r={2.5} fill={dk(knob, 0.35)} />
        <circle cx={x + w / 2} cy={y + h / 2 - 0.3} r={2.5} fill={knob} />
      </>
    )}
  </>
);
/** Veios de madeira bem leves numa face. */
export const Grain = ({ w, h, c, n = 3 }: { w: number; h: number; c: string; n?: number }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <path key={i} d={`M${w * (0.08 + (i % 2) * 0.12)} ${(h * (i + 0.7)) / n} H${w * (0.55 + ((i * 7) % 4) * 0.1)}`} stroke={dk(c, 0.1)} strokeWidth={1.2} strokeLinecap="round" opacity={0.7} />
    ))}
  </>
);
/** Fileira de livros em pé (caixinhas de verdade: aparecem certos de frente e de lado). */
export function books(at: P3, spec: [number, number, string][], d = 14): Prim[] {
  let x = at[0];
  return spec.map(([w, h, c]) => {
    const p = box([x, at[1], at[2]], [w, h, d], { c, top: CREAM, on: { front: (fw) => R(1, h * 0.18, fw - 2, 2, 0.8, WHITE, 0.55) } });
    x += w + 0.4;
    return p;
  });
}
/** Livros deitados. */
export const pile = (at: P3, spec: [number, string][], h = 5, d = 15): Prim[] => spec.map(([w, c], i) => box([at[0] + (i % 2) * 2, at[1] + i * h, at[2] + (i % 2)], [w, h, d], { c, side: CREAM, on: { front: (fw) => R(3, 1.6, fw - 12, 1.4, 0.7, WHITE, 0.5) } }));

/** Vasinho com planta de folhas redondas. */
export function plantinha(at: P3, s = 1, pot = '#F6F1E7'): Prim[] {
  return [
    bb([at[0], at[1] + 9 * s, at[2]], [26 * s, 30 * s, 10 * s], (
      <g transform={`scale(${s})`}>
        {[-52, -26, 0, 26, 52].map((a, i) => (
          <Leaf key={a} x={a * 0.05} y={0} a={a} s={0.56 - Math.abs(a) * 0.002} c={i % 2 ? LEAF_LT : LEAF} vein={false} />
        ))}
      </g>
    )),
    lathe(at, [[4.6 * s, 0], [6.4 * s, 10 * s]], { c: pot, top: dk(pot, 0.35) }),
  ];
}
/** Vasinho com tulipas. */
export function tulipas(at: P3, c: string, vaso = '#FFFFFF', s = 1): Prim[] {
  return [
    bb([at[0], at[1] + 12 * s, at[2]], [24 * s, 32 * s, 8 * s], (
      <g transform={`scale(${s})`}>
        <Tulip x={-3} y={2} h={14} c={c} a={-16} />
        <Tulip x={3} y={2} h={13} c={lt(c, 0.3)} a={18} />
        <Tulip x={0} y={2} h={19} c={c} />
        <Leaf x={-2} y={2} a={-42} s={0.34} c={LEAF_LT} vein={false} />
        <Leaf x={3} y={2} a={44} s={0.32} c={LEAF} vein={false} />
      </g>
    )),
    lathe(at, curve([[4 * s, 0], [6 * s, 5 * s], [4 * s, 11 * s], [4.6 * s, 14 * s]], 3), { c: vaso, top: dk(vaso, 0.2) }),
  ];
}
/** Abajur de mesa. */
export function abajur(at: P3, c: string, s = 1): Prim[] {
  const b = dk(OAK, 0.1);
  return [
    raw([at[0] - 13 * s, at[1], at[2] - 13 * s, at[0] + 13 * s, at[1] + 40 * s, at[2] + 13 * s], (v) => {
      const [x, y] = v.p(at[0], at[1] + 26 * s, at[2]);
      return <circle className="lamp-glow" cx={x} cy={y} r={24 * s} fill="#FFE9A8" opacity={0.28} />;
    }),
    lathe(at, curve([[6.5 * s, 0], [6 * s, 2 * s], [2.4 * s, 4 * s], [4 * s, 9 * s], [1.8 * s, 14 * s], [1.6 * s, 20 * s]], 3), { c: b }),
    lathe([at[0], at[1] + 18 * s, at[2]], [[12.5 * s, 0], [7.5 * s, 18 * s]], { c, top: '#FFF6D0', dark: dk(c, 0.1) }),
  ];
}
/** Quadrinho de mesa. */
export const retrato = (at: P3, frame: string, w = 16, h = 20): Prim =>
  box(at, [w, h, 3], { c: frame, on: { front: () => <>{R(2.4, 2.4, w - 4.8, h - 4.8, 1, '#FFF8EC')}<path d={`M${w / 2} ${h * 0.72} C${w * 0.16} ${h * 0.5} ${w * 0.3} ${h * 0.24} ${w / 2} ${h * 0.4} C${w * 0.7} ${h * 0.24} ${w * 0.84} ${h * 0.5} ${w / 2} ${h * 0.72}Z`} fill="#F08A8A" /></> } });
/** Almofada apoiada (no encosto). */
export const almofada = (at: P3, w: number, h: number, c: string, d = 12, art?: (w: number, h: number) => React.ReactNode): Prim => box(at, [w, h, d], { c, soft: 5.5, side: dk(c, 0.12), on: art ? { front: art } : undefined });

/* ---------- sofás ---------- */
export function sofa(c1: string, c2: string, W: number, seats: number, throwPillows: number): Prim[] {
  const D = 74;
  const aw = 20;
  const arm = (x: number) => ext('z', [[x, 8], ...arc(x + aw, 8, 0, 0, 0, 0), [x + aw, 34], ...arc(x + aw / 2 + 0.5, 40, aw / 2 + 2, -20, 200, 12), [x, 34]], 2, D - 6, { c: c1, cap: dk(c1, 0.03) });
  const iw = W - aw * 2;
  const cw = iw / seats;
  const out: Prim[] = [
    ...legs(4, 4, W - 8, D - 10, 9, WALNUT, 7, 2),
    // encosto inclinado de costas redondas
    ext('x', [[D - 22, 10], [D - 2, 10], ...arc(D - 7, 68, 8, 0, 180, 10), [D - 20, 30]], aw - 6, W - aw + 6, { c: c1, cap: dk(c1, 0.18) }),
    box([aw - 3, 8, 6], [iw + 6, 16, D - 24], { c: c1, on: { front: (w) => R(3, 3, w - 6, 2, 1, WHITE, 0.18) } }),
    arm(0),
  ];
  for (let i = 0; i < seats; i++) {
    out.push(box([aw + i * cw + 0.6, 34, D - 26], [cw - 1.2, 32, 10], { c: lt(c1, 0.07), soft: 6 }));
    out.push(box([aw + i * cw + 0.4, 24, 3], [cw - 0.8, 13, D - 27], { c: lt(c1, 0.13), soft: 5 }));
  }
  if (throwPillows > 0) out.push(almofada([aw + 4, 37, D - 36], 24, 22, c2, 10));
  if (throwPillows > 1) out.push(almofada([W - aw - 28, 37, D - 36], 24, 22, lt(c2, 0.25), 10));
  out.push(arm(W - aw));
  return out;
}

export const MOVEIS3: Record<string, Piece3> = {
  cama: {
    // cama de casal: cabeceira de madeira com curva, travesseiros, lençol dobrado e colcha listrada caindo na frente
    dim: [150, 92, 118],
    make: (c1, c2) => {
      const W = 150;
      const D = 118;
      const wood = OAK;
      const st = lt(c1, 0.42);
      return [
        ext('z', [[8, 20], [W - 8, 20], [W - 8, 62], ...curve([[W - 8, 62], [W - 30, 70], [W - 52, 84], [W / 2, 89], [52, 84], [30, 70], [8, 62]], 5)], D - 8, D - 1, { c: wood, cap: lt(wood, 0.06) }),
        box([0, 0, D - 11], [11, 74, 11], { c: wood, soft: 2.5 }),
        box([W - 11, 0, D - 11], [11, 74, 11], { c: wood, soft: 2.5 }),
        ...legs(3, 3, W - 6, D - 12, 13, dk(wood, 0.12), 9, 0),
        box([3, 11, 3], [W - 6, 14, D - 14], { c: wood }),
        box([5, 24, 3], [W - 10, 14, D - 14], { c: '#FFF7E6', soft: 4 }),
        almofada([16, 37, D - 36], 54, 15, '#FFFFFF', 24),
        almofada([W - 70, 37, D - 36], 54, 15, '#FFFFFF', 24),
        box([1, 21, 0], [W - 2, 21, D - 46], {
          c: c1,
          soft: 4.5,
          side: dk(c1, 0.16),
          on: {
            top: (w, h) => <>{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${10 + i * 24} 0 H${22 + i * 24} V${h - 2} H${10 + i * 24}Z`} fill={st} opacity={0.75} />)}<path d={`M4 ${h * 0.55} Q${w * 0.3} ${h * 0.7} ${w * 0.5} ${h * 0.5} T${w - 6} ${h * 0.6}`} stroke={dk(c1, 0.12)} strokeWidth={1.6} fill="none" opacity={0.5} /></>,
            front: (w, h) => <>{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${10 + i * 24} 1 H${22 + i * 24} V${h - 2.5} H${10 + i * 24}Z`} fill={lt(c1, 0.3)} opacity={0.75} />)}{R(4, h - 5, w - 8, 2, 1, dk(c1, 0.14), 0.6)}</>,
          },
        }),
        box([0.5, 38, D - 56], [W - 1, 5.5, 15], { c: mix(c2, '#FFFFFF', 0.72), soft: 2.6 }),
      ];
    },
  },

  'guarda-roupa': {
    // guarda-roupa de duas portas com topo em curva, molduras e duas gavetas
    dim: [104, 176, 46],
    make: (c1, c2) => {
      const W = 104;
      const D = 46;
      const top: [number, number][] = [[2, 150], [W - 2, 150], [W - 2, 158], ...curve([[W - 2, 158], [W - 18, 160], [W - 34, 170], [W / 2, 174], [34, 170], [18, 160], [2, 158]], 5)];
      return [
        ...legs(3, 2, W - 6, D - 4, 8, dk(c1, 0.3), 9, 0),
        box([4, 8, 2], [W - 8, 143, D - 4], {
          c: c1,
          side: mix(dk(c1, 0.14), OAK, 0.35),
          on: {
            front: (w) => (
              <>
                <Door x={4} y={5} w={w / 2 - 5} h={92} c={lt(c1, 0.12)} knob={c2} k="r" />
                <Door x={w / 2 + 1} y={5} w={w / 2 - 5} h={92} c={lt(c1, 0.12)} knob={c2} k="l" />
                <Draw x={4} y={101} w={w - 8} h={17} c={lt(c1, 0.12)} knob={c2} bar />
                <Draw x={4} y={120} w={w - 8} h={17} c={lt(c1, 0.12)} knob={c2} bar />
              </>
            ),
            side: (w, h) => R(6, 8, w - 12, h - 16, 3, '#FFFFFF', 0.1),
          },
        }),
        ext('z', top, 0, D, { c: c1, cap: lt(c1, 0.14), capArt: <path d={`M20 -153 H${W - 20} M34 -164 Q${W / 2} -172 ${W - 34} -164`} stroke={dk(c1, 0.12)} strokeWidth={2} fill="none" strokeLinecap="round" /> }),
      ];
    },
  },

  sofa: { dim: [186, 78, 74], make: (c1, c2) => sofa(c1, c2, 186, 3, 2) },
  poltrona: { dim: [92, 78, 74], make: (c1, c2) => sofa(c1, c2, 92, 1, 1) },

  estante: {
    // estante aberta de madeira com livros, plantinha, porta-retrato e cestos
    dim: [84, 150, 34],
    make: (c1, c2) => {
      const W = 84;
      const D = 34;
      const t = 5;
      const ys = [8, 42, 76, 108];
      return [
        ...legs(0, 0, W, D, 8, dk(c1, 0.3), 7, 2),
        box([t, 8, D - 4], [W - 2 * t, 138, 4], { c: dk(c1, 0.22) }),
        box([0, 6, 0], [t, 140, D], { c: c1 }),
        box([W - t, 6, 0], [t, 140, D], { c: c1 }),
        ...ys.map((y) => box([t, y - 3, 1], [W - 2 * t, 4, D - 4], { c: c1, front: lt(c1, 0.1) })),
        box([-1, 145, -1], [W + 2, 5, D + 1], { c: c1, front: lt(c1, 0.12) }),
        // de baixo para cima: dois cestos, livros deitados e retrato, livros em pé, planta e livros
        ...[0, 1].map((i) => box([8 + i * 35, 9, 4], [33, 24, 24], { c: '#D8A765', soft: 3, on: { front: (w, h) => <>{[0, 1, 2].map((k) => <path key={k} d={`M4 ${8 + k * 6} H${w - 4}`} stroke={dk('#D8A765', 0.16)} strokeWidth={1.6} strokeDasharray="4 3" />)}{R(w / 2 - 5, 3, 10, 3, 1.5, dk('#D8A765', 0.35))}{R(3, h - 5, w - 6, 1.6, 0.8, dk('#D8A765', 0.16))}</> } })),
        ...books([8, 43, 6], [[6, 24, BOOKS[0]], [5, 21, BOOKS[1]], [7, 25, BOOKS[2]], [5, 22, BOOKS[3]]]),
        ...pile([40, 43, 6], [[28, BOOKS[4]], [26, BOOKS[1]], [24, BOOKS[5]]]),
        retrato([10, 77, 10], OAK_DK, 18, 21),
        ...books([36, 77, 6], [[6, 22, BOOKS[1]], [7, 25, BOOKS[5]], [5, 20, BOOKS[2]], [6, 24, BOOKS[3]], [6, 22, BOOKS[0]]]),
        ...plantinha([19, 109, 14], 0.92, lt(c2, 0.2)),
        ...books([38, 109, 6], [[7, 26, BOOKS[2]], [6, 23, BOOKS[4]], [6, 27, BOOKS[0]], [5, 22, BOOKS[1]]]),
      ];
    },
  },

  geladeira: {
    // geladeira retrô de cantos redondos, duas portas, puxadores e um ímã de coração
    dim: [70, 150, 58],
    make: (c1, c2) => [
      ...legs(4, 4, 62, 50, 8, '#6B6474', 8, 0),
      box([0, 7, 0], [70, 143, 58], { c: c1, soft: 9, side: dk(c1, 0.15) }),
      panel('front', [0, 7, 0], [70, 143, 0], (w) => (
        <>
          {R(6, 48, w - 12, 2.6, 1.3, dk(c1, 0.22))}
          {R(11, 24, 4.5, 18, 2.2, '#C9CCD8')}
          {R(11, 57, 4.5, 26, 2.2, '#C9CCD8')}
          {R(w - 13, 12, 4, 26, 2, WHITE, 0.45)}
          <path d="M44 74 C35 68 37 58 44 63 C51 58 53 68 44 74Z" fill={c2} />
          {R(26, 20, 15, 12, 1.5, '#FFF4C9')}
          <path d="M29 24 H38 M29 28 H35" stroke="#C9A24B" strokeWidth={1.4} strokeLinecap="round" />
          {R(24, 130, 22, 4, 2, dk(c1, 0.14))}
        </>
      )),
    ],
  },

  'mesa-centro': {
    // mesinha redonda de madeira com livro aberto e vasinho
    dim: [92, 34, 92],
    round: 40,
    make: (c1, c2) => {
      const c = 46;
      return [
        ...[[18, 30], [74, 30], [30, 68], [64, 68]].map(([x, z]) => line3([[c + (x - c) * 0.9, 27, c + (z - c) * 0.9], [x, 0, z]], dk(c1, 0.32), 5)),
        lathe([c, 25, c], [[42, 0], [44, 3], [44, 6]], { c: c1, dark: dk(c1, 0.14), shine: 0 }),
        raw([c - 40, 31, c - 40, c + 40, 32, c + 40], (v) => {
          const [x, y] = v.p(c, 31, c);
          return <ellipse cx={x} cy={y} rx={37} ry={37 * KE} fill="none" stroke={dk(lt(c1, 0.28), 0.08)} strokeWidth={1.6} />;
        }),
        ...pile([24, 31, 34], [[26, BOOKS[5]], [23, '#FFFFFF']], 4, 18),
        ...tulipas([64, 31, 50], c2),
      ];
    },
  },
};
void [Flower, Monstera, LEAF_DK, WOOD, WOOD_DK, WOOD_LT, Books, cyl, face3, rr];

/* ---------- mais móveis da casa ---------- */

/** Vela com chaminha. */
export const vela = (at: P3, h = 12, c = '#FFF6E4', r = 3.4): Prim[] => [
  cyl(at, r, h, { c, shine: 0.3 }),
  bb([at[0], at[1] + h, at[2]], [6, 11, 6], <g className="lamp-glow"><path d="M0 0 C-4 -3 -2.4 -7 0 -10.5 C2.4 -7 4 -3 0 0Z" fill="#FFB547" /><path d="M0 0 C-1.8 -2 -1 -4.6 0 -6.4 C1 -4.6 1.8 -2 0 0Z" fill="#FFF1B8" /></g>),
];
/** Fogo de lareira/fogueira (origem embaixo, no meio). */
export const Fogo = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`} className="lamp-glow">
    <path d="M0 0 C-20 -2 -20 -20 -11 -28 C-10 -21 -6 -21 -5 -26 C-6 -36 0 -42 3 -48 C5 -38 14 -34 13 -22 C16 -23 16 -27 16 -29 C24 -16 18 -1 0 0Z" fill="#F5813F" />
    <path d="M0 0 C-12 -2 -12 -13 -6 -19 C-5 -14 -1 -15 0 -20 C2 -27 4 -28 4 -31 C10 -22 13 -3 0 0Z" fill="#FFB547" />
    <path d="M0 0 C-6 -2 -6 -8 -2 -13 C1 -10 6 -5 0 0Z" fill="#FFF1B8" />
  </g>
);
/** Tijolinhos numa face. */
export const Tijolos = ({ w, h, c }: { w: number; h: number; c: string }) => (
  <>
    {Array.from({ length: Math.ceil(h / 9) }, (_, r) =>
      Array.from({ length: Math.ceil(w / 20) + 1 }, (_, k) => {
        const x = Math.max(0.8, k * 20 - (r % 2) * 10);
        const x1 = Math.min(w - 0.8, k * 20 - (r % 2) * 10 + 18.6);
        const y1 = Math.min(h - 0.8, r * 9 + 7.8);
        return x1 - x > 2 && y1 - r * 9 > 2 ? <rect key={`${r}-${k}`} x={x} y={r * 9 + 0.8} width={x1 - x} height={y1 - r * 9 - 0.8} rx={1.4} fill={(r * 7 + k * 3) % 5 === 0 ? dk(c, 0.08) : (r + k) % 4 === 0 ? lt(c, 0.12) : c} /> : null;
      }),
    )}
  </>
);
const frame3 = (w: number, h: number, c: string, art: (w: number, h: number) => React.ReactNode, d = 5): Prim[] => [
  box([0, 0, 0], [w, h, d], { c, on: { front: () => <>{R(4, 4, w - 8, h - 8, 1, '#FFFDF8')}<g transform="translate(6 6)"><svg width={w - 12} height={h - 12} viewBox={`0 0 ${w - 12} ${h - 12}`}>{art(w - 12, h - 12)}</svg></g>{R(4, 4, w - 8, 1.6, 0.5, dk(c, 0.25), 0.5)}</> } }),
];

/** Tapete retangular (deitado) com franja nas pontas e desenho próprio. */
export const rug = (w: number, d: number, c: string, fringe: string | null, art?: (w: number, d: number) => React.ReactNode): Prim[] => [
  raw([0, 0, 0, w, 1, d], (v) => {
    const q = (x: number, z: number) => v.p(x, 0, z);
    const o = q(0, d);
    const u = q(1, d);
    const k = q(0, d - 1);
    const M = `matrix(${u[0] - o[0]} ${u[1] - o[1]} ${k[0] - o[0]} ${k[1] - o[1]} ${o[0]} ${o[1]})`;
    return (
      <g transform={M}>
        <rect x={-1} y={2} width={w + 4} height={d + 3} rx={6} fill="#2A1830" opacity={0.12} />
        {fringe && Array.from({ length: Math.floor(d / 7) }, (_, i) => <path key={i} d={`M-6 ${5 + i * 7} H${w + 6}`} stroke={fringe} strokeWidth={3} strokeLinecap="round" />)}
        <rect x={0} y={0} width={w} height={d} rx={5} fill={c} />
        {art?.(w, d)}
      </g>
    );
  }),
];
/** Tapete redondo (elipse). */
export const rugRound = (r: number, c: string, art?: React.ReactNode, fluffy = false): Prim[] => [
  raw([0, 0, 0, r * 2, 1, r * 2], (v) => {
    const [x, y] = v.p(r, 0, r);
    return (
      <g transform={`translate(${x} ${y})`}>
        <ellipse cx={1} cy={3} rx={r * 1.18} ry={r * KE * 1.22} fill="#2A1830" opacity={0.12} />
        {fluffy ? (
          <path d={`${Array.from({ length: 34 }, (_, i) => { const a = (i / 34) * Math.PI * 2; const b = ((i + 0.5) / 34) * Math.PI * 2; const e = ((i + 1) / 34) * Math.PI * 2; const R1 = r * 1.15; return `${i ? '' : `M${R1} 0`}Q${(Math.cos(b) * R1 * 1.06).toFixed(1)} ${(Math.sin(b) * R1 * KE * 1.1).toFixed(1)} ${(Math.cos(e) * R1).toFixed(1)} ${(Math.sin(e) * R1 * KE).toFixed(1)}${a < 0 ? '' : ''}`; }).join('')}Z`} fill={c} />
        ) : (
          <ellipse rx={r * 1.16} ry={r * KE * 1.16} fill={c} />
        )}
        <g transform={`scale(1 ${KE})`}>{art}</g>
      </g>
    );
  }),
];

Object.assign(MOVEIS3, {
  comoda: {
    // cômoda de seis gavetas com abajur, retrato e livros em cima
    dim: [116, 104, 44],
    make: (c1, c2) => [
      ...legs(2, 2, 112, 40, 9, WALNUT, 7, 1),
      box([2, 9, 2], [112, 58, 40], { c: c1, on: { front: (w) => <>{[0, 1, 2].flatMap((r) => [0, 1].map((k) => <Draw key={`${r}${k}`} x={4 + k * (w / 2 - 2)} y={4 + r * 18} w={w / 2 - 6} h={16} c={lt(c1, 0.1)} knob={c2} />))}</> } }),
      box([0, 67, 0], [116, 5, 44], { c: OAK, top: lt(OAK, 0.25) }),
      ...abajur([20, 72, 24], mix(c2, '#FFF1D2', 0.55), 0.82),
      retrato([42, 72, 20], OAK_DK, 17, 21),
      ...pile([66, 72, 14], [[26, BOOKS[1]], [24, BOOKS[0]]], 4.6, 17),
      ...plantinha([79, 81.2, 24], 0.72),
    ],
  },
  criado: {
    // criado-mudo com abajur e livrinho
    dim: [48, 94, 38],
    make: (c1, c2) => [
      ...legs(2, 2, 44, 34, 10, WALNUT, 6, 1),
      box([2, 10, 2], [44, 40, 34], { c: c1, on: { front: (w) => <><Draw x={4} y={4} w={w - 8} h={15} c={lt(c1, 0.1)} knob={c2} /><Draw x={4} y={21} w={w - 8} h={15} c={lt(c1, 0.1)} knob={c2} /></> } }),
      box([0, 50, 0], [48, 4, 38], { c: OAK, top: lt(OAK, 0.25) }),
      ...abajur([20, 54, 22], mix(c2, '#FFF1D2', 0.55), 0.92),
      box([32, 54, 8], [13, 4, 17], { c: BOOKS[1], side: CREAM }),
    ],
  },
  bau: {
    // baú de tampa curva com ferragens
    dim: [84, 54, 46],
    make: (c1, c2) => {
      const lid = [[0, 32] as [number, number], [46, 32] as [number, number], ...arc(23, 34, 23, 0, 180, 12, 18)];
      const strap = (x: number) => ext('x', lid.map(([z, y]) => [(z - 23) * 1.02 + 23, (y - 32) * 1.03 + 32] as [number, number]), x, x + 7, { c: dk(c1, 0.32), cap: 'none' });
      return [
        box([0, 0, 0], [84, 32, 46], { c: c1, on: { front: (w, h) => <><Grain w={w} h={h} c={c1} n={3} />{[8, 69].map((x) => <g key={x}>{R(x, 0, 7, h, 0, dk(c1, 0.32))}</g>)}{R(0, h - 4, w, 4, 0, dk(c1, 0.32))}</> } }),
        ext('x', lid, 0, 84, { c: lt(c1, 0.06), cap: dk(c1, 0.2) }),
        strap(8),
        strap(69),
        box([36, 24, -2], [13, 13, 2.5], { c: c2, on: { front: () => <circle cx={6.5} cy={6} r={2.2} fill={dk(c2, 0.45)} /> } }),
      ];
    },
  },
  penteadeira: {
    // penteadeira com espelho oval, gavetas, perfuminhos e vasinho
    dim: [100, 142, 42],
    make: (c1, c2) => [
      ...legs(2, 2, 96, 38, 34, lt(c1, 0.05), 6, 1),
      box([2, 34, 2], [96, 24, 38], { c: c1, on: { front: (w) => <><Draw x={3} y={4} w={29} h={16} c={lt(c1, 0.1)} knob={c2} /><Draw x={34} y={4} w={w - 68} h={16} c={lt(c1, 0.1)} knob={c2} bar /><Draw x={w - 32} y={4} w={29} h={16} c={lt(c1, 0.1)} knob={c2} /></> } }),
      box([0, 58, 0], [100, 4, 42], { c: lt(c1, 0.12) }),
      ext('z', curve([[34, 62], [66, 62], [72, 80], [74, 104], [66, 130], [50, 140], [34, 130], [26, 104], [28, 80]], 5, true), 33, 38, {
        c: c1,
        cap: lt(c1, 0.12),
        capArt: (
          <>
            <ellipse cx={50} cy={-103} rx={18.5} ry={29} fill="#CFE7F2" />
            <path d="M39 -92 L58 -126 M46 -84 L64 -114" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
            <circle cx={50} cy={-136.5} r={2.6} fill={c2} />
          </>
        ),
      }),
      ...tulipas([84, 62, 24], lt(c2, 0.2), '#FFFFFF', 0.85),
      lathe([15, 62, 20], [[4.6, 0], [5, 9], [2, 11], [2, 14]], { c: '#F7B4C6', top: c2 }),
      lathe([26, 62, 14], [[3.6, 0], [3.6, 8], [1.6, 10], [1.6, 13]], { c: '#BFE0F2', top: '#FFFFFF' }),
    ],
  },
  espelho: {
    // espelho de corpo inteiro apoiado, moldura arredondada
    dim: [54, 146, 20],
    shadow: [0, 0, 54, 14],
    make: (c1) => [
      ext('z', [[0, 0], [54, 0], [54, 120], ...arc(27, 120, 27, 0, 180, 14, 25)], 6, 12, {
        c: c1,
        cap: lt(c1, 0.1),
        capArt: (
          <>
            <path d="M6 -6 H48 V-120 A21 19 0 0 0 6 -120 Z" fill="#CBE6F2" />
            <path d="M6 -40 L48 -96 V-62 L14 -6 H6Z" fill="#FFFFFF" opacity={0.34} />
            <path d="M12 -104 L26 -126" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.75} />
          </>
        ),
      }),
    ],
  },
  cadeira: {
    // cadeira de madeira com encosto de ripas e almofadinha
    dim: [46, 88, 44],
    make: (c1, c2) => [
      box([2, 0, 37], [5, 84, 5], { c: c1 }),
      box([39, 0, 37], [5, 84, 5], { c: c1 }),
      box([2, 0, 3], [5, 38, 5], { c: c1 }),
      box([39, 0, 3], [5, 38, 5], { c: c1 }),
      ext('z', [[3, 70], [43, 70], [43, 82], [23, 87], [3, 82]], 38, 42, { c: c1, cap: lt(c1, 0.1) }),
      ...[13, 21, 29].map((x) => box([x, 42, 39], [4, 29, 2], { c: lt(c1, 0.06) })),
      box([0, 38, 0], [46, 5, 43], { c: c1, top: lt(c1, 0.24) }),
      box([4, 42, 3], [38, 7, 32], { c: c2, soft: 3 }),
    ],
  },
  pufe: {
    // pufe redondo de tricô com botão
    dim: [54, 34, 54],
    round: 25,
    make: (c1) => [
      lathe([27, 0, 27], [[20, 0], [25, 5], [26.5, 15], [25, 26], [20, 32], [12, 34]], { c: c1, top: lt(c1, 0.3) }),
      raw([1, 0.1, 1, 53, 35, 53], (v) => {
        const [x, y] = v.p(27, 0, 27);
        return (
          <g transform={`translate(${x} ${y})`} fill="none" stroke={dk(c1, 0.13)} strokeWidth={1.4} strokeLinecap="round">
            {[-20, -12, -4, 4, 12, 20].map((k) => <path key={k} d={`M${k * 0.62} ${-33.5 + Math.abs(k) * 0.02} Q${k * 1.34} -18 ${k * 0.95} ${7 - Math.abs(k) * 0.12}`} />)}
            <circle cy={-34} r={2.6} fill={dk(c1, 0.12)} stroke="none" />
          </g>
        );
      }),
    ],
  },
  banquinho: {
    dim: [40, 44, 40],
    round: 17,
    make: (c1, c2) => [
      ...[[9, 9], [31, 9], [9, 31], [31, 31]].map(([x, z]) => line3([[20 + (x - 20) * 0.7, 36, 20 + (z - 20) * 0.7], [x, 0, z]], dk(c1, 0.18), 4.6)),
      line3([[11, 14, 11], [29, 14, 11]], dk(c1, 0.25), 3),
      lathe([20, 35, 20], [[17, 0], [18, 2], [18, 5]], { c: c1, shine: 0 }),
      lathe([20, 40, 20], [[15, 0], [15.6, 2], [13, 4]], { c: c2, shine: 0 }),
    ],
  },
  mesa: {
    // mesa redonda de jantar com jarra de flores e xícaras
    dim: [100, 92, 100],
    round: 26,
    make: (c1, c2) => [
      lathe([50, 0, 50], curve([[26, 0], [24, 3], [8, 7], [5, 16], [8, 30], [5, 44], [12, 52]], 4), { c: dk(c1, 0.1) }),
      lathe([50, 52, 50], [[45, 0], [48, 3], [48, 7]], { c: c1, shine: 0 }),
      raw([8, 59, 8, 92, 59.3, 92], (v) => {
        const [x, y] = v.p(50, 59, 50);
        return <><ellipse cx={x} cy={y} rx={30} ry={30 * KE} fill={mix(c2, '#FFFFFF', 0.55)} /><ellipse cx={x} cy={y} rx={25} ry={25 * KE} fill="none" stroke={c2} strokeWidth={1.6} strokeDasharray="4 3" /></>;
      }),
      ...tulipas([52, 59.4, 58], '#F28CA4', '#BFE0F2', 1),
      ...[[24, 40], [74, 34]].map(([x, z]) => lathe([x, 59.4, z], [[4, 0], [6, 7]], { c: '#FFFFFF', top: '#C98A5B' })),
    ],
  },
  escrivaninha: {
    // escrivaninha com gaveteiro, notebook, luminária articulada, lápis e livros
    dim: [118, 104, 52],
    make: (c1, c2) => [
      ...legs(2, 2, 40, 48, 56, c1, 6, 1),
      box([78, 6, 3], [38, 50, 46], { c: c1, on: { front: (w) => <>{[0, 1, 2].map((r) => <Draw key={r} x={3} y={3 + r * 15.5} w={w - 6} h={14} c={lt(c1, 0.1)} knob={c2} bar />)}</> } }),
      box([80, 0, 5], [34, 6, 42], { c: dk(c1, 0.35) }),
      box([0, 56, 0], [118, 5, 52], { c: OAK, top: lt(OAK, 0.25) }),
      box([40, 61, 12], [36, 2, 22], { c: '#D9DCE6', on: { top: (w, h) => <>{R(3, 3, w - 6, h - 12, 1, '#9AA0B4')}{R(w / 2 - 5, h - 7, 10, 5, 1, '#C3C7D4')}</> } }),
      box([40, 63, 33], [36, 24, 2], { c: '#C9CDDA', on: { front: (w, h) => <>{R(1.6, 1.6, w - 3.2, h - 3.2, 1, '#3C4468')}{R(5, 6, 14, 2.4, 1, c2)}{R(5, 11, 20, 2.4, 1, '#8FD0F7')}{R(5, 16, 10, 2.4, 1, '#F2C46B')}</> } }),
      lathe([100, 61, 34], [[8, 0], [7, 3]], { c: c2 }),
      line3([[100, 64, 34], [106, 82, 34], [92, 96, 30]], dk(c2, 0.18), 3),
      bb([90, 90, 28], [22, 16, 10], <path d="M-10 0 L-3 -11 L8 -6 L6 6Z" fill={c2} stroke={c2} strokeWidth={2} strokeLinejoin="round" />),
      ...pile([6, 61, 14], [[26, BOOKS[0]], [24, BOOKS[3]], [22, BOOKS[1]]], 4.4, 17),
      lathe([20, 74.4, 24], [[4, 0], [4.4, 10]], { c: '#FFFFFF', top: '#C9C4D8' }),
      line3([[19, 80, 24], [17, 93, 24]], '#F2C46B', 2.2),
      line3([[21, 80, 24], [23, 95, 24]], '#E9857A', 2.2),
    ],
  },
  'rack-tv': {
    // rack baixo com TV, plantinha e caixinhas
    dim: [146, 114, 40],
    make: (c1, c2) => [
      ...legs(4, 3, 138, 34, 12, WALNUT, 6, 2),
      box([0, 12, 0], [146, 28, 40], { c: c1, top: lt(c1, 0.25), on: { front: (w, h) => <><Door x={4} y={4} w={42} h={h - 8} c={lt(c1, 0.08)} knob={c2} /><Door x={w - 46} y={4} w={42} h={h - 8} c={lt(c1, 0.08)} knob={c2} k="l" />{R(50, 5, w - 100, h - 10, 2, dk(c1, 0.35))}{R(56, 15, 20, 6, 1.5, '#4A4560')}{R(80, 9, 5, 12, 1, BOOKS[0])}{R(86, 11, 5, 10, 1, BOOKS[1])}</> } }),
      box([54, 40, 14], [38, 3, 14], { c: '#4A4560' }),
      box([68, 43, 19], [10, 6, 4], { c: '#4A4560' }),
      box([22, 48, 18], [102, 62, 5], { c: '#3A3650', soft: 2, on: { front: (w, h) => <>{R(3, 3, w - 6, h - 6, 2, '#8FD0F7')}<path d={`M3 ${h * 0.62} Q${w * 0.25} ${h * 0.42} ${w * 0.5} ${h * 0.6} T${w - 3} ${h * 0.52} V${h - 3} H3Z`} fill="#8FCF8A" /><path d={`M3 ${h * 0.78} Q${w * 0.35} ${h * 0.62} ${w * 0.65} ${h * 0.76} T${w - 3} ${h * 0.72} V${h - 3} H3Z`} fill="#6FBF77" /><circle cx={w * 0.76} cy={h * 0.26} r={7} fill="#FFE27A" /><path d={`M8 ${h * 0.4} L${w * 0.24} 6`} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.35} /></> } }),
      ...plantinha([12, 40, 16], 0.86, lt(c2, 0.35)),
    ],
  },
  piano: {
    // piano de armário com partitura, metrônomo, castiçal e banqueta
    dim: [122, 108, 66],
    make: (c1, c2) => [
      box([0, 0, 24], [122, 8, 40], { c: dk(c1, 0.15) }),
      box([2, 8, 42], [118, 86, 22], { c: c1, on: { front: (w) => <>{R(8, 8, 46, 26, 3, lt(c1, 0.12))}{R(w - 54, 8, 46, 26, 3, lt(c1, 0.12))}{R(40, 4, 40, 28, 1.5, '#FFFDF5')}{[0, 1, 2, 3].map((k) => <path key={k} d={`M44 ${10 + k * 5.4} H58 M63 ${10 + k * 5.4} H76`} stroke="#9A93AE" strokeWidth={1.4} />)}{R(59.4, 4, 1.2, 28, 0, '#D9D2C4')}{R(8, 54, w - 16, 22, 3, lt(c1, 0.07))}</> } }),
      box([-1, 94, 40], [124, 5, 25], { c: lt(c1, 0.08) }),
      box([2, 8, 26], [6, 40, 7], { c: dk(c1, 0.08) }),
      box([114, 8, 26], [6, 40, 7], { c: dk(c1, 0.08) }),
      box([0, 48, 24], [122, 8, 19], { c: c1, on: { top: (w, h) => <>{R(5, 5, w - 10, h - 6, 0.5, '#FFFFFF')}{Array.from({ length: 21 }, (_, i) => <path key={i} d={`M${5 + (i + 1) * ((w - 10) / 22)} 5 V${h - 1}`} stroke="#CFC8DA" strokeWidth={0.9} />)}{Array.from({ length: 21 }, (_, i) => (i % 7 === 2 || i % 7 === 6 ? null : <g key={`b${i}`}>{R(5 + (i + 1) * ((w - 10) / 22) - 1.5, 5, 3, (h - 6) * 0.58, 0.5, '#33294A')}</g>))}</> } }),
      lathe([14, 99, 52], [[5, 0], [4, 2], [1.6, 4], [3.4, 7]], { c: '#E9BC4E' }),
      ...vela([14, 106, 52], 9, '#FFF6E4', 2.4),
      ...plantinha([104, 99, 52], 0.8),
      ...pile([84 - 20, 99, 46], [[20, BOOKS[1]], [18, BOOKS[5]]], 4, 14),
      ...legs(38, 0, 46, 18, 22, dk(c1, 0.12), 5, 1),
      box([37, 22, -1], [48, 8, 20], { c: c2, soft: 3 }),
    ],
  },
  lareira: {
    // lareira com moldura branca, fogo aceso, lenha e enfeites em cima
    dim: [128, 112, 40],
    make: (c1, c2) => [
      box([0, 0, 0], [128, 6, 40], { c: '#CFC7D2' }),
      box([6, 6, 12], [116, 78, 26], {
        c: c1,
        on: {
          front: (w, h) => (
            <>
              <Tijolos w={w} h={h} c={c1} />
              <path d={`M24 ${h} V40 Q24 16 ${w / 2} 16 Q${w - 24} 16 ${w - 24} 40 V${h}Z`} fill={lt(c1, 0.35)} />
              <path d={`M30 ${h} V42 Q30 23 ${w / 2} 23 Q${w - 30} 23 ${w - 30} 42 V${h}Z`} fill="#3B2A34" />
              <ellipse className="lamp-glow" cx={w / 2} cy={h - 8} rx={24} ry={7} fill="#FF9A4A" opacity={0.4} />
              <g transform={`translate(${w / 2} ${h - 6})`}><Fogo s={0.86} /></g>
              {[-17, 0, 17].map((x, i) => <g key={x}>{R(w / 2 + x - 12, h - 8 + (i % 2) * -3, 24, 7, 3.5, i % 2 ? '#8A5A38' : '#A06B42')}<circle cx={w / 2 + x - 9} cy={h - 4.5 + (i % 2) * -3} r={2.4} fill="#E5BE8E" /></g>)}
            </>
          ),
        },
      }),
      box([0, 84, 6], [128, 7, 34], { c: lt(c1, 0.35) }),
      ...vela([16, 91, 22], 14),
      ...vela([25, 91, 28], 9),
      box([50, 91, 26], [28, 22, 4], { c: OAK, on: { front: (w, h) => <>{R(3, 3, w - 6, h - 6, 1, '#BFE3F7')}<path d={`M3 ${h - 3} V${h * 0.6} L${w * 0.35} ${h * 0.36} L${w * 0.55} ${h * 0.58} L${w * 0.7} ${h * 0.46} L${w - 3} ${h * 0.68} V${h - 3}Z`} fill="#7FBF8E" /></> } }),
      ...tulipas([104, 91, 22], c2, '#FFFFFF', 0.9),
    ],
  },
  luminaria: {
    // luminária de pé com cúpula de tecido
    dim: [46, 150, 46],
    round: 14,
    make: (c1) => [
      lathe([23, 0, 23], [[14, 0], [13, 3], [3, 5]], { c: OAK_DK }),
      line3([[23, 4, 23], [23, 112, 23]], OAK_DK, 4),
      raw([0, 80, 0, 46, 150, 46], (v) => { const [x, y] = v.p(23, 118, 23); return <circle className="lamp-glow" cx={x} cy={y} r={36} fill="#FFE9A8" opacity={0.25} />; }),
      lathe([23, 108, 23], [[21, 0], [13, 32]], { c: c1, top: '#FFF6D0', dark: dk(c1, 0.1) }),
      line3([[33, 108, 16], [33, 96, 16]], '#C9A24B', 1.6),
    ],
  },
  cabideiro: {
    // cabideiro de pé com casaco, cachecol e bolsa
    dim: [56, 150, 56],
    round: 20,
    make: (c1, c2) => [
      ...[[8, 8], [48, 8], [28, 50]].map(([x, z]) => line3([[28, 16, 28], [x, 0, z]], dk(c1, 0.12), 5)),
      line3([[28, 6, 28], [28, 142, 28]], c1, 6),
      bb([28, 104, 24], [50, 50, 10], (
        <>
          {[-1, 1].map((s) => <path key={s} d={`M0 -14 Q${s * 14} -14 ${s * 17} -28`} stroke={c1} strokeWidth={4.4} fill="none" strokeLinecap="round" />)}
          <path d="M-22 -20 Q-10 -30 -2 -20 L-1 34 Q-14 39 -26 34Z" fill={c2} />
          <path d="M-14 -24 L-8 -6 L-2 -20" fill={dk(c2, 0.18)} />
          <path d="M-24 8 L-14 8 L-14 14 L-24 13Z" fill={dk(c2, 0.14)} />
          <path d="M14 -24 Q19 -8 15 18 L8 18 Q12 -6 9 -22Z" fill="#F2C46B" />
          <path d="M8 13 H15 M8.4 6 H15.4 M10 -4 H16" stroke="#E9857A" strokeWidth={2.4} />
        </>
      )),
      cyl([28, 140, 28], 4.6, 5, { c: lt(c1, 0.1) }),
    ],
  },
  fogao: {
    // fogão retrô com forno de vidro, panela e chaleira nas bocas (nada atrás)
    dim: [72, 104, 56],
    make: (c1, c2) => [
      ...legs(4, 4, 64, 48, 7, '#6B6474', 7, 0),
      box([0, 7, 0], [72, 64, 56], {
        c: c1,
        top: '#5A566C',
        on: {
          front: (w) => <>{R(0, 0, w, 14, 0, lt(c1, 0.2))}{[12, 24, 48, 60].map((x) => <circle key={x} cx={x} cy={7} r={3.4} fill={c2} />)}{R(32, 4, 8, 6, 1, '#3A3650')}{R(6, 18, w - 12, 40, 4, dk(c1, 0.12))}{R(12, 28, w - 24, 23, 3, '#4A4058')}<path d="M18 46 L32 31 M28 46 L38 35" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.3} />{R(12, 21.5, w - 24, 3.4, 1.7, '#E6E3EC')}</>,
          top: (w) => <>{[[18, 15], [54, 15], [18, 40], [54, 40]].map(([x, y]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r={10} fill="#3F3B50" /><circle cx={x} cy={y} r={6} fill="none" stroke="#8D88A0" strokeWidth={2} /></g>)}{R(1, 1, w - 2, 1.4, 0, '#7B7690')}</>,
        },
      }),
      box([0, 71, 51], [72, 13, 5], { c: c1 }),
      lathe([54, 71.5, 38], [[9, 0], [10.6, 3], [10.6, 13]], { c: c2, top: '#C9DDE6' }),
      line3([[64, 81, 32], [74, 82, 28]], dk(c2, 0.35), 3.4),
      lathe([18, 71.5, 16], curve([[9, 0], [11, 5], [8, 12], [3, 14]], 4), { c: '#8FC7DB', top: '#5E93A6' }),
      bb([18, 85, 16], [22, 14, 6], <><path d="M-8 -2 Q0 -15 8 -2" stroke="#5E93A6" strokeWidth={2.6} fill="none" strokeLinecap="round" /><path d="M9 8 L16 1" stroke="#8FC7DB" strokeWidth={4} strokeLinecap="round" /></>),
    ],
  },
  pia: {
    // balcão de pia com torneira, louça secando e portinhas
    dim: [132, 100, 54],
    make: (c1, c2) => [
      box([4, 0, 5], [124, 7, 46], { c: '#6B6474' }),
      box([2, 7, 2], [128, 56, 50], { c: c1, on: { front: (_w, h) => <><Door x={3} y={4} w={30} h={h - 8} c={lt(c1, 0.08)} knob={c2} /><Door x={34} y={4} w={30} h={h - 8} c={lt(c1, 0.08)} knob={c2} k="l" />{[0, 1, 2].map((r) => <Draw key={r} x={66} y={4 + r * 16.2} w={28} h={15} c={lt(c1, 0.08)} knob={c2} bar />)}<Door x={96} y={4} w={29} h={h - 8} c={lt(c1, 0.08)} knob={c2} /></> } }),
      box([0, 63, 0], [132, 5, 54], { c: OAK, top: lt(OAK, 0.28), on: { top: () => <>{R(26, 12, 46, 30, 6, '#B9C6D2')}{R(29, 15, 40, 26, 5, '#DDE7EE')}<circle cx={49} cy={30} r={2.6} fill="#8FA0AE" /></> } }),
      line3([[49, 68, 46], [49, 88, 46], [49, 90, 38], [49, 84, 32]], '#AEB6C2', 4.4),
      cyl([40, 68, 46], 2.4, 6, { c: '#AEB6C2' }),
      cyl([58, 68, 46], 2.4, 6, { c: '#AEB6C2' }),
      cyl([14, 68, 40], 4.4, 12, { c: '#F7B4C6', r2: 3.6, top: '#FFFFFF' }),
      box([84, 68, 12], [40, 3, 30], { c: '#E6E3EC' }),
      ...[90, 98, 106].map((x, i) => raw([x, 71, 14, x + 3, 88, 38], (v) => { const [a, b] = v.p(x, 81, 26); return <ellipse key={i} cx={a} cy={b} rx={6} ry={11} fill={['#FFFFFF', '#CFE7F2', '#FFFFFF'][i]} stroke={dk('#CFE7F2', 0.18)} strokeWidth={1.2} />; })),
      lathe([118, 71, 24], [[4, 0], [5.6, 8]], { c: c2, top: dk(c2, 0.3) }),
    ],
  },
  banheira: {
    // banheira de pés com espuma, torneira e patinho
    dim: [132, 66, 64],
    shadow: [8, 6, 124, 58],
    make: (c1, c2) => {
      const g = '#D9A94A';
      return [
        ...[[18, 10], [106, 10], [18, 46], [106, 46]].map(([x, z]) => lathe([x + 4, 0, z + 4], [[4, 0], [5.4, 3], [3.4, 9]], { c: g })),
        raw([2, 8, 2, 130, 48, 62], (v) => {
          const [cx, cy] = v.t ? v.p(66, 0, 32) : v.p(66, 0, 32);
          const rx = v.t ? 47 : 72;
          const ry = v.t ? 25 : 19;
          const top = cy - 46;
          return (
            <>
              <path d={`M${cx - rx} ${top} C${cx - rx + 2} ${top + 30} ${cx - rx * 0.72} ${cy - 1 + ry * 0.5} ${cx - rx * 0.4} ${cy + ry * 0.44} H${cx + rx * 0.4} C${cx + rx * 0.72} ${cy - 1 + ry * 0.5} ${cx + rx - 2} ${top + 30} ${cx + rx} ${top}Z`} fill={c1} />
              <path d={`M${cx + rx * 0.3} ${top + ry * 0.9} L${cx + rx * 0.34} ${cy + ry * 0.44} H${cx + rx * 0.4} C${cx + rx * 0.72} ${cy - 1 + ry * 0.5} ${cx + rx - 2} ${top + 30} ${cx + rx} ${top}Z`} fill={dk(c1, 0.13)} />
              <ellipse cx={cx} cy={top} rx={rx + 2.5} ry={ry + 1.5} fill={lt(c1, 0.4)} />
              <ellipse cx={cx} cy={top + 1.6} rx={rx - 4} ry={ry - 4} fill="#A9DDF0" />
              {[-0.62, -0.38, -0.12, 0.12, 0.36, 0.6].map((k, i) => <circle key={k} cx={cx + rx * k} cy={top - 1 + (i % 2) * 5} r={8.5 + (i % 3) * 1.6} fill="#FFFFFF" />)}
              {[-0.5, -0.2, 0.26, 0.5].map((k) => <circle key={k} cx={cx + rx * k - 2} cy={top - 3} r={3} fill="#D9F0FA" />)}
              <g transform={`translate(${cx + rx * 0.3} ${top - 9})`}><ellipse cx={0} cy={0} rx={8} ry={5.6} fill={c2} /><circle cx={5} cy={-7} r={5} fill={c2} /><path d="M9.4 -7.4 L14 -6 L9.4 -4.6Z" fill="#F08A4B" /><circle cx={6.4} cy={-8.4} r={0.9} fill="#33294A" /></g>
            </>
          );
        }),
        line3([[14, 46, 52], [14, 64, 52], [22, 66, 48], [26, 60, 46]], g, 4.4),
      ];
    },
  },
  aquario: {
    // aquário em cima de um móvel com plantas e peixinhos
    dim: [96, 112, 44],
    make: (c1, c2) => [
      ...legs(2, 2, 92, 40, 7, WALNUT, 6, 1),
      box([2, 7, 2], [92, 42, 40], { c: c1, on: { front: (w, h) => <><Door x={4} y={4} w={w / 2 - 5} h={h - 8} c={lt(c1, 0.08)} knob={c2} /><Door x={w / 2 + 1} y={4} w={w / 2 - 5} h={h - 8} c={lt(c1, 0.08)} knob={c2} k="l" /></> } }),
      box([0, 49, 0], [96, 4, 44], { c: lt(c1, 0.12) }),
      box([5, 53, 4], [86, 48, 36], {
        c: '#8FD3EE',
        top: '#C9EDF9',
        side: '#74BFDD',
        on: {
          front: (w, h) => (
            <>
              <path d={`M0 ${h} V${h - 9} Q${w * 0.3} ${h - 14} ${w * 0.55} ${h - 9} T${w} ${h - 10} V${h}Z`} fill="#F2D9A0" />
              {[14, 20, 26].map((x, i) => <path key={x} d={`M${x} ${h - 10} Q${x - 5} ${h - 20} ${x + 1} ${h - 28 + i * 3} Q${x + 5} ${h - 20} ${x} ${h - 10}Z`} fill={i % 2 ? LEAF : LEAF_LT} />)}
              <path d={`M${w - 18} ${h - 9} q-6 -8 -2 -15 q2 6 4 6 q0 -8 5 -11 q1 8 -1 12 q4 -2 5 -5 q2 8 -4 13Z`} fill="#F28CA4" />
              {[[38, 16, '#F5914B'], [58, 26, '#F2C46B'], [30, 28, '#F28CA4']].map(([x, y, c]) => <g key={x as number} transform={`translate(${x} ${y})`}><path d="M-9 0 L-15 -4.6 V4.6Z" fill={dk(c as string, 0.12)} /><ellipse rx={9} ry={5.4} fill={c as string} /><path d="M-1 -5 V5" stroke="#FFFFFF" strokeWidth={2} opacity={0.7} /><circle cx={5} cy={-1} r={1.1} fill="#33294A" /></g>)}
              {[[50, 10], [53, 5], [70, 14]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={1.8} fill="#FFFFFF" opacity={0.8} />)}
              <path d={`M6 ${h * 0.5} L20 6`} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.45} />
            </>
          ),
        },
      }),
      box([3, 101, 2], [90, 6, 40], { c: dk(c1, 0.1) }),
    ],
  },
  casinha: {
    // casinha de cachorro com telhado e plaquinha de osso
    dim: [84, 92, 76],
    make: (c1, c2) => [
      box([6, 0, 6], [72, 46, 66], { c: '#F4DDB8', on: { front: (w, h) => <><path d={`M22 ${h} V24 Q22 8 ${w / 2} 8 Q${w - 22} 8 ${w - 22} 24 V${h}Z`} fill={dk('#F4DDB8', 0.12)} /><path d={`M25 ${h} V25 Q25 11 ${w / 2} 11 Q${w - 25} 11 ${w - 25} 25 V${h}Z`} fill="#5A3E3A" /></>, side: (w) => <>{[12, 24, 36].map((y) => <path key={y} d={`M2 ${y} H${w - 2}`} stroke={dk('#F4DDB8', 0.26)} strokeWidth={1.2} />)}</> } }),
      ext('z', [[6, 46], [78, 46], [42, 84]], 6, 72, { c: '#F4DDB8', cap: '#F4DDB8', capArt: <g transform="translate(42 -57)">{R(-14, -4, 28, 9, 4.5, c2)}{[-13, 13].map((x) => <g key={x}><circle cx={x} cy={-3} r={4.4} fill={c2} /><circle cx={x} cy={4} r={4.4} fill={c2} /></g>)}</g> }),
      face3([[0, 40, 0], [0, 40, 76], [42, 88, 76], [42, 88, 0]], lt(c1, 0.12)),
      face3([[84, 40, 0], [84, 40, 76], [42, 88, 76], [42, 88, 0]], c1),
      ext('z', [[0, 40], [5, 40], [42, 82], [79, 40], [84, 40], [42, 88]], 0, 0.5, { c: c1, cap: lt(c1, 0.2) }),
    ],
  },

  /* ---------- na parede ---------- */
  prateleira: {
    dim: [94, 46, 18],
    place: 'parede',
    make: (c1, c2) => [
      ...[14, 74].map((x) => face3([[x, 10, 18], [x, -4, 18], [x, 10, 5]], dk(c1, 0.25))),
      box([0, 10, 0], [94, 5, 18], { c: c1, top: lt(c1, 0.28) }),
      ...books([7, 15, 3], [[6, 22, BOOKS[0]], [5, 19, BOOKS[1]], [7, 24, BOOKS[2]], [5, 20, BOOKS[3]]], 12),
      ...plantinha([46, 15, 9], 0.9, c2),
      retrato([58, 15, 8], OAK_DK, 15, 18),
      lathe([83, 15, 9], curve([[4, 0], [6, 5], [3, 11], [3.6, 14]], 3), { c: lt(c2, 0.15) }),
    ],
  },
  quadro: {
    dim: [66, 52, 5],
    place: 'parede',
    make: (c1, c2) => frame3(66, 52, c1, (w, h) => (
      <>
        {R(0, 0, w, h, 0, mix(c2, '#FFFFFF', 0.45))}
        <circle cx={w * 0.72} cy={h * 0.32} r={6} fill="#FFD56B" />
        <path d={`M0 ${h} V${h * 0.7} L${w * 0.28} ${h * 0.34} L${w * 0.5} ${h * 0.66} L${w * 0.66} ${h * 0.5} L${w} ${h * 0.78} V${h}Z`} fill="#8FBF9A" />
        <path d={`M${w * 0.2} ${h * 0.45} L${w * 0.28} ${h * 0.34} L${w * 0.35} ${h * 0.44} L${w * 0.28} ${h * 0.5}Z`} fill="#FFFFFF" />
        <path d={`M0 ${h} V${h * 0.86} Q${w * 0.4} ${h * 0.7} ${w} ${h * 0.9} V${h}Z`} fill="#5FA777" />
      </>
    )),
  },
  'quadro-coracao': {
    dim: [44, 44, 5],
    place: 'parede',
    make: (c1, c2) => frame3(44, 44, c1, (w, h) => <><rect width={w} height={h} fill={mix(c2, '#FFFFFF', 0.6)} /><path d={`M${w / 2} ${h * 0.84} C${w * 0.02} ${h * 0.5} ${w * 0.22} ${h * 0.1} ${w / 2} ${h * 0.34} C${w * 0.78} ${h * 0.1} ${w * 0.98} ${h * 0.5} ${w / 2} ${h * 0.84}Z`} fill={c1 === c2 ? '#F06E7E' : dk(c1, 0.06)} /></>),
  },
  galeria: {
    // seis quadrinhos arrumados
    dim: [104, 74, 4],
    place: 'parede',
    make: (c1, c2) => {
      const F = (x: number, y: number, w: number, h: number, bg: string, art: React.ReactNode): Prim => box([x, y, 0], [w, h, 4], { c: c1, on: { front: () => <>{R(3, 3, w - 6, h - 6, 1, bg)}<g transform={`translate(${w / 2} ${h / 2})`}>{art}</g></> } });
      return [
        F(0, 38, 32, 36, '#FFF6E4', <><Leaf x={0} y={9} a={-24} s={0.5} c={LEAF} /><Leaf x={0} y={9} a={24} s={0.5} c={LEAF_LT} /></>),
        F(36, 44, 40, 30, mix(c2, '#FFFFFF', 0.4), <><circle cx={7} cy={-3} r={5} fill="#FFD56B" /><path d="M-17 11 Q-6 -3 4 6 T17 4 V12 H-17Z" fill="#8FBF9A" /></>),
        F(80, 48, 24, 26, '#FFE3EA', <path d="M0 6 C-9 0 -6 -7 0 -3 C6 -7 9 0 0 6Z" fill="#F06E7E" />),
        F(4, 6, 28, 28, '#DFF1FA', <><circle r={7} fill="#F2C46B" /><circle r={3} fill="#FFFFFF" /></>),
        F(36, 0, 28, 40, '#FFF0D2', <><path d="M0 14 V-2" stroke={LEAF_DK} strokeWidth={2} /><Flower x={0} y={-5} r={2.6} c="#F28CA4" /></>),
        F(68, 8, 36, 36, '#E9E0F8', <><path d="M-10 9 H10 L7 -5 H-7Z" fill="#B399F0" /><path d="M-4 -5 Q0 -13 4 -5" stroke="#B399F0" strokeWidth={2} fill="none" /></>),
      ];
    },
  },
  relogio: {
    dim: [40, 40, 5],
    place: 'parede',
    make: (c1, c2) => [
      ext('z', arc(20, 20, 20, 0, 352, 28), 0, 5, {
        c: c1,
        cap: c1,
        capArt: (
          <g transform="translate(20 -20)">
            <circle r={15.6} fill="#FFFDF6" />
            {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -13.6 V-11.4" transform={`rotate(${i * 30})`} stroke={i % 3 ? '#C9BFD4' : c2 === '#FFFFFF' ? '#E9857A' : c2} strokeWidth={i % 3 ? 1.4 : 2.4} strokeLinecap="round" />)}
            <path d="M0 0 L-5.4 -5.4 M0 0 L6.6 -8.4" stroke="#4A3E58" strokeWidth={2.2} strokeLinecap="round" />
            <circle r={2} fill="#E9857A" />
          </g>
        ),
      }),
    ],
  },
  porta: {
    // porta com moldura e tapetinho na frente
    dim: [82, 150, 8],
    place: 'chao',
    shadow: false,
    make: (c1) => [
      box([0, 0, 2], [82, 150, 6], { c: '#FFFDF8' }),
      box([7, 0, 0], [68, 142, 3], { c: c1, on: { front: (w, h) => <>{[0, 1].flatMap((r) => [0, 1].map((k) => <g key={`${r}${k}`}>{R(7 + k * 28, 9 + r * 68, 25, r ? 56 : 58, 3, dk(c1, 0.1))}{R(9 + k * 28, 12 + r * 68, 21, r ? 51 : 53, 2.4, lt(c1, 0.08))}</g>))}<circle cx={w - 5} cy={h * 0.53} r={3.6} fill={dk('#E9BC4E', 0.25)} /><circle cx={w - 5.4} cy={h * 0.525} r={3.2} fill="#F2CF6B" /></> } }),
    ],
  },
  arandela: {
    dim: [22, 34, 16],
    place: 'parede',
    make: (c1) => [
      box([7, 4, 13], [8, 14, 3], { c: '#D9A94A' }),
      line3([[11, 10, 13], [11, 8, 6], [11, 13, 6]], '#C9973A', 3),
      raw([-8, 0, -8, 30, 40, 16], (v) => { const [x, y] = v.p(11, 22, 7); return <circle className="lamp-glow" cx={x} cy={y} r={20} fill="#FFE9A8" opacity={0.35} />; }),
      lathe([11, 13, 7], [[10, 0], [6, 17]], { c: c1, top: '#FFF6D0', dark: dk(c1, 0.1) }),
    ],
  },

  /* ---------- tapetes ---------- */
  'tapete-ret': {
    dim: [190, 0, 118],
    place: 'tapete',
    make: (c1, c2) => rug(190, 118, c1, mix(c2, '#FFF6E4', 0.4), (w, d) => (
      <>
        <rect x={8} y={8} width={w - 16} height={d - 16} rx={3} fill="none" stroke={mix(c2, '#FFFFFF', 0.4)} strokeWidth={3.4} />
        <rect x={16} y={16} width={w - 32} height={d - 32} rx={2} fill={lt(c1, 0.22)} />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${38 + i * 28.5} ${d / 2 - 22} l12 22 l-12 22 l-12 -22Z`} fill={i % 2 ? mix(c2, '#FFFFFF', 0.4) : c1} />)}
        <rect x={16} y={24} width={w - 32} height={2.4} fill={c1} opacity={0.6} />
        <rect x={16} y={d - 26} width={w - 32} height={2.4} fill={c1} opacity={0.6} />
      </>
    )),
  },
  tapete: {
    // tapete fofinho redondo com aros
    dim: [150, 0, 150],
    place: 'tapete',
    make: (c1, c2) => rugRound(75, c1, <><circle r={70} fill="none" stroke={mix(c2, '#FFFFFF', 0.35)} strokeWidth={5} opacity={0.9} /><circle r={54} fill={lt(c1, 0.25)} /><circle r={34} fill="none" stroke={c1} strokeWidth={5} opacity={0.7} /></>, true),
  },
  'tapete-redondo': {
    dim: [136, 0, 136],
    place: 'tapete',
    make: (c1, c2) => rugRound(68, c1, <>{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={Math.cos((i / 16) * 6.283) * 62} cy={Math.sin((i / 16) * 6.283) * 62} r={5} fill={mix(c2, '#FFFFFF', 0.45)} />)}<circle r={48} fill={lt(c1, 0.24)} />{Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx={0} cy={-22} rx={9} ry={15} transform={`rotate(${i * 45})`} fill={mix(c2, '#FFFFFF', 0.45)} />)}<circle r={9} fill={c1} /></>),
  },
} satisfies Record<string, Piece3>);
