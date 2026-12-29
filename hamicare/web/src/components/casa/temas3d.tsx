// Coleções temáticas em 3/4 (motor p3): Natal, futebol, arraiá, música, gamer, biblioteca, cozinha da roça,
// aniversário e cantinho das plantas. Cada tema tem móveis e enfeites próprios, todos no mesmo ângulo.
import { CREAM, Flower, LEAF, LEAF_DK, LEAF_LT, Monstera, R, dk, lt } from './base';
import { arc, bb, box, curve, cyl, ext, face3, lathe, legs, line3, panel, raw, wb, KE, type P2, type P3, type Piece3, type Prim } from './p3';
import { Door, Draw, Fogo, Grain, MOVEIS3, OAK, OAK_DK, Tijolos, WALNUT, almofada, books, pile, plantinha, retrato, rug, rugRound, sofa, tulipas, vela } from './moveis3';

const RED = '#D9485A';
const PINE = '#3F8F63';
const PINE_DK = '#2F7350';
const GOLD = '#F2C14E';
const FESTA = ['#F06E7E', '#F2C14E', '#5AB0DE', '#6CC08B', '#B399F0', '#F5914B'];
const star = (r: number, k = 0.45, n = 5) => `M${Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / n; const q = i % 2 ? r * k : r; return `${(Math.cos(a) * q).toFixed(2)} ${(Math.sin(a) * q).toFixed(2)}`; }).join('L')}Z`;
const Heart = ({ s = 1, c = '#F06E7E' }: { s?: number; c?: string }) => <path transform={`scale(${s})`} d="M0 6 C-9 0 -6 -7 0 -3 C6 -7 9 0 0 6Z" fill={c} />;

/** Bola de futebol desenhada (centro 0,0). */
const Ball = ({ r }: { r: number }) => (
  <g>
    <circle r={r} fill="#FFFFFF" />
    <path d={`M${r * 0.1} ${r} A${r} ${r} 0 0 0 ${r} ${-r * 0.1} A${r * 1.3} ${r * 1.3} 0 0 1 ${r * 0.1} ${r}Z`} fill="#D9D6E4" />
    <path d={Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; return `${i ? 'L' : 'M'}${(Math.cos(a) * r * 0.36).toFixed(2)} ${(Math.sin(a) * r * 0.36).toFixed(2)}`; }).join('') + 'Z'} fill="#3A3650" />
    {Array.from({ length: 5 }, (_, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      const [x, y] = [Math.cos(a), Math.sin(a)];
      const [p, q] = [-y, x];
      return (
        <g key={i}>
          <path d={`M${x * r * 0.36} ${y * r * 0.36} L${x * r * 0.7} ${y * r * 0.7}`} stroke="#3A3650" strokeWidth={r * 0.07} />
          <path d={`M${x * r * 0.7} ${y * r * 0.7} L${x * r * 0.8 + p * r * 0.24} ${y * r * 0.8 + q * r * 0.24} L${x * r * 0.97 + p * r * 0.2} ${y * r * 0.97 + q * r * 0.2} L${x * r * 0.97 - p * r * 0.2} ${y * r * 0.97 - q * r * 0.2} L${x * r * 0.8 - p * r * 0.24} ${y * r * 0.8 - q * r * 0.24}Z`} fill="#3A3650" />
        </g>
      );
    })}
  </g>
);
const bola = (at: P3, r: number): Prim => bb([at[0], at[1], at[2]], [r * 2, r * 2, r], <g transform={`translate(0 ${-r})`}><Ball r={r} /></g>);

/** Pacote de presente com fita e laço. */
const gift = (at: P3, s: P3, c: string, r: string): Prim[] => [
  box(at, s, { c, on: { front: (w, h) => <>{R(w / 2 - 2.4, 0, 4.8, h, 0, r)}{R(0, h * 0.24, w, 1.4, 0, dk(c, 0.12))}</>, side: (w, h) => R(w / 2 - 2.4, 0, 4.8, h, 0, dk(r, 0.14)), top: (w, h) => <>{R(w / 2 - 2.4, 0, 4.8, h, 0, lt(r, 0.15))}{R(0, h / 2 - 2.4, w, 4.8, 0, lt(r, 0.15))}</> } }),
  bb([at[0] + s[0] / 2, at[1] + s[1], at[2] + s[2] / 2], [16, 10, 6], <><path d="M0 0 C-14 1 -13 -11 -7 -10 C-3 -9 -1 -4 0 0 C1 -4 3 -9 7 -10 C13 -11 14 1 0 0Z" fill={r} /><path d="M-3 -2 C-8 -2 -8 -6 -6 -7 M3 -2 C8 -2 8 -6 6 -7" stroke={dk(r, 0.2)} strokeWidth={1.4} fill="none" /><circle r={2.6} cy={-1} fill={dk(r, 0.15)} /></>),
];
/** Fio com luzinhas/bandeiras entre pontos (coordenadas da peça, em pé na parede). */
const varal = (w: number, sag: number, y: number): P2[] => Array.from({ length: 25 }, (_, i) => { const t = i / 24; return [w * t, y - Math.sin(Math.PI * ((t * 2) % 1.0001)) * sag] as P2; });

/** Xadrez de toalha/manta numa face. */
const Xadrez = ({ w, h, c, s = 8 }: { w: number; h: number; c: string; s?: number }) => (
  <>
    {Array.from({ length: Math.ceil(w / (s * 2)) }, (_, i) => <rect key={`v${i}`} x={i * s * 2} y={0} width={Math.min(s, w - i * s * 2)} height={h} fill={c} opacity={0.42} />)}
    {Array.from({ length: Math.ceil(h / (s * 2)) }, (_, i) => <rect key={`h${i}`} x={0} y={i * s * 2} width={w} height={Math.min(s, h - i * s * 2)} fill={c} opacity={0.42} />)}
  </>
);

/** Cama de tema: mesma base da cama, com cabeceira, colcha e travesseiros próprios. */
function camaTema(o: { wood: string; colcha: string; lencol?: string; head: Prim[]; top?: (w: number, h: number) => React.ReactNode; front?: (w: number, h: number) => React.ReactNode; side?: (w: number, h: number) => React.ReactNode; fronha?: string; dobra?: string; extra?: Prim[] }): Prim[] {
  const W = 150;
  const D = 118;
  return [
    ...o.head,
    ...legs(3, 3, W - 6, D - 12, 13, dk(o.wood, 0.12), 9, 0),
    box([3, 11, 3], [W - 6, 14, D - 14], { c: o.wood }),
    box([5, 24, 3], [W - 10, 14, D - 14], { c: o.lencol ?? '#FFF7E6', soft: 4 }),
    almofada([16, 37, D - 36], 54, 15, o.fronha ?? '#FFFFFF', 24),
    almofada([W - 70, 37, D - 36], 54, 15, o.fronha ?? '#FFFFFF', 24),
    box([1, 21, 0], [W - 2, 21, D - 46], { c: o.colcha, soft: 4.5, on: { top: o.top, front: o.front, side: o.side } }),
    box([0.5, 38, D - 56], [W - 1, 5.5, 15], { c: o.dobra ?? '#FFFFFF', soft: 2.6 }),
    ...(o.extra ?? []),
  ];
}

/* ======================= NATAL ======================= */
const NATAL: Record<string, Piece3> = {
  'arvore-natal': {
    // árvore em camadas, com pisca-pisca, bolas, fitas, estrela, saia vermelha e presentes no pé
    dim: [112, 196, 100],
    round: 46,
    make: (c1) => {
      const tiers: [number, number, number][] = [[26, 47, 50], [58, 41, 48], [90, 33, 44], [120, 24, 42]];
      const balls: [number, number, number][] = [[-30, 34, 0], [-8, 30, 1], [16, 36, 2], [34, 40, 1], [-22, 64, 2], [2, 66, 0], [25, 70, 3], [-14, 96, 1], [12, 98, 2], [-5, 124, 0], [8, 130, 3]];
      const cs = [RED, GOLD, '#8FD0F7', '#FFFFFF'];
      return [
        lathe([56, 0, 52], [[36, 0], [30, 5], [12, 9]], { c: RED, top: dk(RED, 0.2), shine: 0 }),
        cyl([56, 6, 52], 6, 24, { c: '#8A5A38' }),
        bb([56, 0, 52], [96, 176, 40], (
          <>
            {tiers.map(([y, r, h], i) => {
              const n = 7 - i;
              const base = Array.from({ length: n }, (_, k) => { const x0 = r - (k * 2 * r) / n; const x1 = r - ((k + 1) * 2 * r) / n; const d = (x: number) => Math.sqrt(Math.max(0, 1 - (x / r) ** 2)) * r * 0.24; return `Q${((x0 + x1) / 2).toFixed(1)} ${(-y + d((x0 + x1) / 2) + 8).toFixed(1)} ${x1.toFixed(1)} ${(-y + d(x1)).toFixed(1)}`; }).join('');
              return (
                <g key={y}>
                  <path d={`M0 ${-y - h} L${r} ${-y} ${base} Z`} fill={i % 2 ? lt(c1, 0.06) : c1} stroke={i % 2 ? lt(c1, 0.06) : c1} strokeWidth={4} strokeLinejoin="round" />
                  <path d={`M0 ${-y - h} L${r} ${-y} Q${r * 0.62} ${-y + 10} ${r * 0.3} ${-y + r * 0.22} Z`} fill={dk(c1, 0.16)} />
                </g>
              );
            })}
            {[[34, 44, 8], [70, 36, 7], [104, 27, 6], [132, 17, 5]].map(([y, r, d]) => <path key={y} d={`M${-r} ${-y - 7} Q0 ${-y + d * 1.7} ${r} ${-y - 13}`} stroke={GOLD} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.95} />)}
            {balls.map(([x, y, c], i) => <g key={i}><circle cx={x} cy={-y} r={5} fill={cs[c]} /><circle cx={x - 1.6} cy={-y - 1.8} r={1.5} fill="#FFFFFF" opacity={0.8} /></g>)}
            {[[-34, 28], [8, 48], [-12, 48], [30, 56], [-26, 78], [14, 82], [-4, 110], [16, 112], [3, 146]].map(([x, y], i) => <circle key={i} className="twinkle" style={{ animationDelay: `${(i % 4) * 0.5}s` }} cx={x} cy={-y} r={2.4} fill="#FFF1A8" />)}
            <circle className="lamp-glow" cx={0} cy={-170} r={16} fill="#FFE27A" opacity={0.4} />
            <path transform="translate(0 -170)" d={star(12)} fill={GOLD} stroke={GOLD} strokeWidth={3} strokeLinejoin="round" />
          </>
        )),
        ...gift([84, 0, 8], [24, 17, 22], '#5AB0DE', '#FFFFFF'),
        ...gift([8, 0, 6], [28, 20, 24], RED, GOLD),
        ...gift([42, 0, 0], [22, 13, 18], '#FFFFFF', PINE),
      ];
    },
  },
  'lareira-natal': {
    // lareira de tijolinho com guirlanda de pinheiro, quatro meias, velas e fogo aceso
    dim: [140, 122, 42],
    make: (c1, c2) => [
      box([0, 0, 0], [140, 6, 42], { c: '#CFC7D2' }),
      box([7, 6, 13], [126, 84, 27], { c: c1, on: { front: (w, h) => <><Tijolos w={w} h={h} c={c1} />{R(27, 25, w - 54, h - 25, 4, CREAM)}{R(33, 31, w - 66, h - 31, 3, '#3B2A34')}<g transform={`translate(${w / 2} ${h - 6})`}><Fogo s={0.84} /></g>{[-16, 0, 16].map((x, i) => <g key={x}>{R(w / 2 + x - 12, h - 8 - (i % 2) * 3, 24, 7, 3.5, i % 2 ? '#8A5A38' : '#A06B42')}<circle cx={w / 2 + x - 9} cy={h - 4.5 - (i % 2) * 3} r={2.4} fill="#E5BE8E" /></g>)}</> } }),
      box([0, 90, 6], [140, 7, 36], { c: CREAM }),
      panel('front', [0, 52, 5], [140, 46, 0], (w) => (
        <>
          <path d={`M4 5 Q${w * 0.25} 22 ${w / 2} 8 Q${w * 0.75} 22 ${w - 4} 5`} stroke={PINE_DK} strokeWidth={11} fill="none" strokeLinecap="round" />
          <path d={`M4 3 Q${w * 0.25} 20 ${w / 2} 6 Q${w * 0.75} 20 ${w - 4} 3`} stroke={PINE} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray="5 3" />
          {[14, 32, 50, 88, 106, 126].map((x, i) => <circle key={x} cx={x} cy={i === 0 || i === 5 ? 9 : 13} r={3} fill={i % 2 ? GOLD : RED} />)}
          {[[22, c2], [44, '#FFFFFF'], [92, '#7FB8A0'], [114, c2]].map(([x, c], i) => (
            <g key={i} transform={`translate(${x} 16)`}>
              <path d="M-5 0 H6 V15 Q6 18 10 19 Q14 21 12 25 Q10 28 4 27 Q-5 26 -5 17Z" fill={c as string} />
              <path d="M10 19 Q14 21 12 25 Q10 28 6 27.4 Q6 21 10 19Z" fill={dk(c as string, 0.18)} />
              {R(-6.5, -2, 14, 7, 3, i % 2 ? RED : '#FFFFFF')}
            </g>
          ))}
          <g transform={`translate(${w / 2} 9)`}><path d="M0 0 C-14 2 -14 -10 -7 -9 C-3 -8 -1 -3 0 0 C1 -3 3 -8 7 -9 C14 -10 14 2 0 0Z M0 0 L-7 13 L-2 11Z M0 0 L7 13 L2 11Z" fill={RED} /><circle r={2.8} fill={dk(RED, 0.2)} /></g>
        </>
      )),
      ...vela([14, 97, 24], 15, '#FFF6E4'),
      ...vela([24, 97, 30], 10, RED),
      ...vela([124, 97, 24], 13, '#FFF6E4'),
      box([58, 97, 26], [26, 20, 4], { c: GOLD, on: { front: (w, h) => <>{R(3, 3, w - 6, h - 6, 1, '#2F4F7A')}<path d={`M3 ${h - 3} V${h * 0.66} Q${w / 2} ${h * 0.5} ${w - 3} ${h * 0.7} V${h - 3}Z`} fill="#FFFFFF" /><path d={`M${w * 0.35} ${h * 0.7} l-3 0 l4 -8 l4 8Z`} fill={PINE} /><circle cx={w * 0.7} cy={h * 0.34} r={1.8} fill="#FFF1A8" /></> } }),
      ...[100, 108].map((x, i) => bb([x, 97, 22], [9, 20, 6], <><path d="M0 -18 L6 -6 H3.6 L8 0 H-8 L-3.6 -6 H-6Z" fill={i ? PINE : PINE_DK} strokeLinejoin="round" /></>)),
    ],
  },
  'cama-natal': {
    // cama de bengala doce: postes listrados, colcha xadrez e almofada de estrela
    dim: [150, 100, 118],
    make: (c1, c2) => {
      const post = (x: number): Prim => {
        const pole = lathe([x, 0, 111], [[5, 0], [5, 80], [6.5, 84], [6.5, 90], [4, 95]], { c: '#FFFFFF', top: RED });
        return raw(pole.b, (v) => { const [a, b] = v.p(x, 0, 111); return <>{pole.draw(v)}{[0, 1, 2, 3, 4, 5, 6].map((k) => <path key={k} d={`M${a - 5} ${b - 4 - k * 11} L${a + 5} ${b - 10 - k * 11} V${b - 5 - k * 11} L${a - 5} ${b + 1 - k * 11}Z`} fill={RED} />)}</>; });
      };
      return camaTema({
        wood: c2,
        colcha: c1,
        head: [
          ext('z', [[8, 20], [142, 20], [142, 58], ...curve([[142, 58], [120, 66], [98, 80], [75, 84], [52, 80], [30, 66], [8, 58]], 5)], 109, 115, { c: c2, cap: lt(c2, 0.08), capArt: <g transform="translate(75 -66)"><path d={star(9, 0.5, 6)} fill="#FFFFFF" opacity={0.9} /></g> }),
          post(5),
          post(145),
        ],
        top: (w, h) => <Xadrez w={w} h={h} c="#FFFFFF" s={11} />,
        front: (w, h) => <Xadrez w={w} h={h} c="#FFFFFF" s={11} />,
        side: (w, h) => <Xadrez w={w} h={h} c="#FFFFFF" s={11} />,
        extra: [bb([75, 44, 70], [26, 24, 10], <g transform="translate(0 -11)"><path d={star(12, 0.55)} fill={GOLD} stroke={GOLD} strokeWidth={6} strokeLinejoin="round" /><path d={star(12, 0.55)} fill="none" stroke={dk(GOLD, 0.12)} strokeWidth={1} /></g>)],
      });
    },
  },
  'poltrona-natal': {
    // poltrona com manta xadrez caída no braço e almofada de rena
    dim: [92, 78, 74],
    make: (c1, c2) => [
      ...sofa(c1, c2, 92, 1, 0),
      box([26, 37, 38], [30, 26, 10], { c: '#FFF6E4', soft: 5.5, on: { front: (w, h) => <g transform={`translate(${w / 2} ${h / 2 + 2})`}><path d="M-4 -4 L-8 -10 M-7 -7 L-11 -7 M4 -4 L8 -10 M7 -7 L11 -7" stroke="#8A5A38" strokeWidth={1.8} strokeLinecap="round" /><ellipse rx={5.4} ry={6.4} fill="#B97F45" /><circle cy={4} r={2.2} fill={RED} /><circle cx={-2} cy={-1.4} r={0.9} fill="#33294A" /><circle cx={2} cy={-1.4} r={0.9} fill="#33294A" /></g> } }),
      box([70, 20, 8], [24, 33.5, 34], { c: c2, soft: 2, on: { front: (w, h) => <Xadrez w={w} h={h} c={PINE} s={5} />, top: (w, h) => <Xadrez w={w} h={h} c={PINE} s={5} />, side: (w, h) => <><Xadrez w={w} h={h} c={PINE} s={5} />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${2 + i * 4.3} ${h} V${h + 4}`} stroke={c2} strokeWidth={1.8} strokeLinecap="round" />)}</> } }),
    ],
  },
  presentes: {
    // pilha de presentes
    dim: [74, 60, 52],
    make: (c1, c2) => [
      ...gift([0, 0, 14], [36, 28, 34], c1, c2),
      ...gift([40, 0, 18], [32, 20, 30], '#6CC08B', '#FFFFFF'),
      ...gift([24, 0, 0], [24, 15, 16], '#5AB0DE', GOLD),
      ...gift([6, 28, 20], [24, 16, 22], GOLD, RED),
    ],
  },
  'quebra-nozes': {
    // soldadinho quebra-nozes
    dim: [40, 108, 30],
    make: (c1, c2) => [
      box([4, 0, 3], [32, 6, 24], { c: OAK_DK }),
      ...[9, 22].map((x) => box([x, 6, 9], [9, 30, 10], { c: '#FFFFFF', on: { front: (w, h) => R(0, h - 9, w, 9, 0, '#33294A') } })),
      box([7, 35, 7], [26, 30, 14], { c: c1, soft: 2, on: { front: (w, h) => <>{R(w / 2 - 1, 3, 2, h - 6, 0, dk(c1, 0.2))}{[7, 14, 21].map((y) => <g key={y}><path d={`M5 ${y} H${w - 5}`} stroke={GOLD} strokeWidth={1.8} /><circle cx={5} cy={y} r={1.6} fill={GOLD} /><circle cx={w - 5} cy={y} r={1.6} fill={GOLD} /></g>)}{R(0, h - 5, w, 4, 0, '#33294A')}{R(w / 2 - 3, h - 6, 6, 6, 1, GOLD)}</> } }),
      ...[1, 33].map((x) => box([x, 38, 10], [6, 26, 8], { c: c1, soft: 2, on: { front: (w, h) => R(0, h - 6, w, 5, 1, '#FFE0C4') } })),
      ...[-1, 32].map((x) => box([x, 61, 8], [9, 4, 12], { c: GOLD, soft: 1.5 })),
      box([10, 65, 8], [20, 19, 13], { c: '#FFE0C4', soft: 3, on: { front: (w) => <><circle cx={6} cy={7} r={1.5} fill="#33294A" /><circle cx={w - 6} cy={7} r={1.5} fill="#33294A" /><path d={`M4 11.5 Q${w / 2} 8.5 ${w - 4} 11.5 Q${w / 2} 14.5 4 11.5Z`} fill="#FFFFFF" />{R(w / 2 - 3.4, 12.6, 6.8, 3.6, 0.8, '#FFFFFF')}<circle cx={3} cy={11} r={1.8} fill="#F5A0A0" /><circle cx={w - 3} cy={11} r={1.8} fill="#F5A0A0" /></> } }),
      box([8, 84, 6], [24, 20, 17], { c: c2, soft: 2, on: { front: (w, h) => <>{R(0, h - 5, w, 4, 0, GOLD)}<path transform={`translate(${w / 2} 8)`} d={star(4)} fill={GOLD} /></> } }),
    ],
  },
  'trem-natal': {
    // trenzinho de madeira no trilho
    dim: [118, 34, 34],
    make: (c1, c2) => {
      const wheel = (x: number, r = 5): Prim[] => [ext('z', arc(x, r, r, 0, 345, 16), 3.4, 6, { c: GOLD, cap: GOLD, capArt: <circle cx={x} cy={-r} r={r * 0.4} fill={dk(GOLD, 0.3)} /> })];
      return [
        box([0, 0, 2], [118, 2, 28], { c: '#8A6A52', on: { top: (w, h) => <>{Array.from({ length: 12 }, (_, i) => R(3 + i * 10, 0, 4, h, 0, '#B98E6B'))}{R(0, 6, w, 2, 0, '#D9DCE6')}{R(0, h - 8, w, 2, 0, '#D9DCE6')}</> } }),
        // locomotiva
        box([84, 6, 7], [30, 6, 18], { c: '#33294A' }),
        ext('x', arc(16, 19, 7.6, 0, 345, 16), 90, 113, { c: c1, cap: GOLD }),
        box([80, 10, 7], [14, 20, 18], { c: c1, on: { front: (w) => R(3, 3, w - 6, 8, 1.4, '#CFEAF7') } }),
        box([78, 30, 5], [18, 3, 22], { c: '#33294A' }),
        cyl([106, 25, 16], 2.6, 7, { c: '#33294A', r2: 4 }),
        ...wheel(88), ...wheel(100), ...wheel(110, 4),
        // vagões com presentes
        box([42, 7, 7], [32, 11, 18], { c: PINE }),
        ...gift([45, 18, 10], [12, 9, 11], RED, '#FFFFFF'),
        ...gift([59, 18, 9], [12, 11, 12], '#5AB0DE', GOLD),
        ...wheel(50, 4.4), ...wheel(66, 4.4),
        box([4, 7, 7], [32, 11, 18], { c: c2 }),
        bola([13, 17, 16], 6),
        bb([26, 17, 16], [12, 14, 8], <><circle cx={-4} cy={-13} r={2.6} fill="#B97F45" /><circle cx={4} cy={-13} r={2.6} fill="#B97F45" /><circle cy={-8} r={6} fill="#C98F55" /><ellipse cy={-6} rx={2.6} ry={2} fill="#F0D2A8" /><circle cx={-2} cy={-9.4} r={0.8} fill="#33294A" /><circle cx={2} cy={-9.4} r={0.8} fill="#33294A" /></>),
        ...wheel(12, 4.4), ...wheel(28, 4.4),
      ];
    },
  },
  'boneco-neve': {
    // desenhado inteiro numa peça só: assim o rosto, o cachecol e a cartola ficam sempre no lugar
    dim: [58, 96, 50],
    round: 25,
    make: (c1, c2) => [
      bb([29, 0, 25], [58, 96, 50], (
        <>
          {/* bracinhos de galho com luvas */}
          <g stroke="#5F3B28" strokeWidth={2.8} strokeLinecap="round" fill="none">
            <path d="M-20 -31 L-32 -42" /><path d="M20 -31 L32 -40" />
          </g>
          <g fill={dk(c1, 0.1)}>
            <path d="M-29.5 -40 C-29 -46 -32 -51 -36 -50 C-40 -49 -39.5 -42.5 -35 -38.5 C-33 -37 -30 -37.5 -29.5 -40Z" /><circle cx={-29.6} cy={-45} r={2.5} />
            <path d="M29.5 -38 C29 -44 32 -49 36 -48 C40 -47 39.5 -40.5 35 -36.5 C33 -35 30 -35.5 29.5 -38Z" /><circle cx={29.6} cy={-43} r={2.5} />
          </g>
          {/* corpo e cabeça, com a sombra macia do lado direito */}
          <path d="M-11 0 Q-15.5 0 -18.7 -4 A25.5 25.5 0 1 1 18.7 -4 Q15.5 0 11 0Z" fill="#F8FBFF" />
          <path d="M11 0 Q15.5 0 18.7 -4 A25.5 25.5 0 0 0 11 -44.4 C21 -30 17 -8 -4 0Z" fill="#DCE8F5" />
          <circle cy={-57} r={17.5} fill="#F8FBFF" />
          <path d="M9 -72 A17.5 17.5 0 0 1 2 -39.6 C14 -46 16 -62 9 -72Z" fill="#DCE8F5" />
          {[-24, -14.5].map((y) => <circle key={y} cx={1} cy={y} r={2.3} fill="#3F3552" />)}
          {/* rosto */}
          <circle cx={-7} cy={-59} r={2.2} fill="#33294A" /><circle cx={7} cy={-59} r={2.2} fill="#33294A" />
          <circle cx={-6.3} cy={-59.8} r={0.7} fill="#FFFFFF" /><circle cx={7.7} cy={-59.8} r={0.7} fill="#FFFFFF" />
          <circle cx={-11.3} cy={-53.5} r={2.6} fill="#F9B9C3" opacity={0.85} /><circle cx={11.3} cy={-53.5} r={2.6} fill="#F9B9C3" opacity={0.85} />
          <path d="M-4.5 -49.5 Q0 -45.6 4.5 -49.5" stroke="#33294A" strokeWidth={1.6} fill="none" strokeLinecap="round" />
          <path d="M-1.6 -56.6 L7.5 -53.2 L-1.6 -52.200Z" fill="#F5914B" stroke="#F5914B" strokeWidth={1.6} strokeLinejoin="round" />
          {/* cachecol: a volta no pescoço e a ponta caída */}
          <path d="M-14 -36 L-4.5 -33.5 L-6.5 -16 L-15.5 -18Z" fill={dk(c1, 0.1)} />
          <path d="M-14.4 -23.3 L-5.7 -21.4" stroke="#FFFFFF" strokeWidth={2.4} />
          <path d="M-15.5 -44.5 Q0 -37.5 15.5 -44.5 Q19 -41.5 16.5 -37 Q0 -28.5 -16.5 -37 Q-19 -41.5 -15.5 -44.500Z" fill={c1} />
          <path d="M8 -41.7 Q12 -42.8 15.5 -44.5 Q19 -41.5 16.5 -37 Q12 -34.7 7 -33.6 Q9.5 -37.5 8 -41.700Z" fill={dk(c1, 0.12)} />
          {/* cartola */}
          <g transform="rotate(5 0 -71)">
            <ellipse cy={-71} rx={18.5} ry={4.2} fill={dk(c2, 0.12)} />
            <ellipse cy={-72.3} rx={18.5} ry={4} fill={lt(c2, 0.1)} />
            <path d="M-11.5 -73 L-12.5 -91 Q0 -88 12.5 -91 L11.5 -73 Q0 -69.6 -11.5 -73Z" fill={c2} />
            <path d="M-11.7 -77.5 Q0 -74 11.7 -77.5 L11.5 -73 Q0 -69.6 -11.5 -73Z" fill={c1} />
            <path d="M-9 -78.5 L-9.6 -88" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" opacity={0.2} />
            <ellipse cy={-91} rx={12.5} ry={2.9} fill={lt(c2, 0.16)} />
          </g>
        </>
      )),
    ],
  },
  'mesa-natal': {
    // mesa posta com toalha, velas, biscoitos e estrela
    dim: [132, 92, 60],
    make: (c1, c2) => [
      ...legs(5, 5, 122, 50, 42, WALNUT, 7, 0),
      box([0, 40, 0], [132, 14, 60], { c: c1, soft: 2, on: { front: (w, h) => <>{Array.from({ length: 11 }, (_, i) => <circle key={i} cx={6 + i * 12} cy={h - 1} r={5.6} fill={c1} />)}{R(2, h - 5, w - 4, 1.8, 0, '#FFFFFF', 0.8)}{Array.from({ length: 6 }, (_, i) => <path key={i} transform={`translate(${12 + i * 21.6} 5)`} d={star(3, 0.3, 6)} fill="#FFFFFF" />)}</>, top: (w, h) => R(w * 0.36, 0, w * 0.28, h, 0, c2) } }),
      ...vela([58, 54, 32], 17, '#FFF6E4', 3.6),
      ...vela([68, 54, 26], 12, RED, 3.6),
      ...vela([77, 54, 34], 15, '#FFF6E4', 3.6),
      raw([14, 54, 14, 44, 60, 44], (v) => { const [x, y] = v.p(28, 55, 28); return <g transform={`translate(${x} ${y})`}><ellipse rx={18} ry={18 * KE} fill="#FFFFFF" /><ellipse rx={13} ry={13 * KE} fill="#E6EEF4" />{[[-7, -1], [3, -4], [8, 1], [-1, 2]].map(([a, b], i) => <g key={i} transform={`translate(${a} ${b - 2})`}><path d={star(5.4, 0.55)} fill="#D99A55" stroke="#D99A55" strokeWidth={2} strokeLinejoin="round" /><circle r={1.2} fill="#FFFFFF" /></g>)}</g>; }),
      ...gift([98, 54, 20], [20, 13, 18], PINE, GOLD),
      ...[88, 118].map((x) => lathe([x, 54, 10], [[3.6, 0], [4.6, 8]], { c: RED, top: '#FFF6E4' })),
    ],
  },
  'guirlanda-natal': {
    dim: [54, 60, 6],
    place: 'parede',
    make: (c1) => [
      wb([27, 33, 3], [54, 54, 4], (
        <g>
          {Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; return <g key={i} transform={`translate(${(Math.cos(a) * 19).toFixed(1)} ${(Math.sin(a) * 19).toFixed(1)}) rotate(${((a * 180) / Math.PI + 70).toFixed(0)})`}><path d="M-10 0 Q0 -8 10 0 Q0 8 -10 0Z" fill={i % 2 ? c1 : dk(c1, 0.16)} /><path d="M-7 0 H7" stroke={lt(c1, 0.25)} strokeWidth={1.1} /></g>; })}
          {[20, 75, 130, 235, 300].map((d, i) => <g key={d} transform={`rotate(${d}) translate(19 0)`}><circle r={3.6} fill={i % 2 ? GOLD : RED} /><circle cx={-1} cy={-1.2} r={1} fill="#FFFFFF" opacity={0.8} /></g>)}
          <g transform="translate(0 20)"><path d="M0 0 C-17 2 -17 -13 -8 -11 C-3 -10 -1 -4 0 0 C1 -4 3 -10 8 -11 C17 -13 17 2 0 0Z M0 0 L-9 15 L-3 12Z M0 0 L9 15 L3 12Z" fill={RED} /><circle r={3.2} fill={dk(RED, 0.2)} /></g>
        </g>
      )),
    ],
  },
  'luzes-natal': {
    // varal de luzinhas coloridas com folhinhas de pinheiro
    dim: [230, 34, 4],
    place: 'parede',
    make: (c1) => {
      const pts = varal(230, 22, 32);
      return [
        line3(pts.map(([x, y]) => [x, y, 2]), c1, 3.4),
        ...pts.filter((_, i) => i % 2 === 1).map(([x, y], i) => wb([x, y, 1], [8, 0.1, 1], <g><circle className="twinkle" style={{ animationDelay: `${(i % 4) * 0.45}s` }} cy={8} r={8.5} fill={FESTA[i % 6]} opacity={0.25} /><path d="M0 1 C-6 5 -5 13 0 14 C5 13 6 5 0 1Z" fill={FESTA[i % 6]} />{R(-2, -1, 4, 4, 1, dk(c1, 0.3))}<circle cx={-1.6} cy={7} r={1.2} fill="#FFFFFF" opacity={0.8} /></g>)),
      ];
    },
  },
  'tapete-natal': {
    dim: [184, 0, 112],
    place: 'tapete',
    make: (c1, c2) => rug(184, 112, c1, '#FFF6E4', (w, d) => (
      <>
        <rect x={8} y={8} width={w - 16} height={d - 16} rx={3} fill="none" stroke="#FFF6E4" strokeWidth={3} />
        <rect x={15} y={15} width={w - 30} height={d - 30} rx={2} fill={dk(c1, 0.07)} />
        {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${38 + i * 36} ${d / 2})`}>{[0, 60, 120].map((a) => <path key={a} d="M0 -17 V17 M-5 -13 L0 -8 L5 -13 M-5 13 L0 8 L5 13" transform={`rotate(${a})`} stroke={i % 2 ? c2 : '#FFFFFF'} strokeWidth={3} fill="none" strokeLinecap="round" />)}</g>)}
        {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${22 + i * 14} 28 l5 -8 l5 8Z M${22 + i * 14} ${d - 20} l5 -8 l5 8Z`} fill={c2} />)}
      </>
    )),
  },
};

/* ======================= FUTEBOL ======================= */
const FUTEBOL: Record<string, Piece3> = {
  'cama-futebol': {
    // cama com cabeceira de gol (trave e rede) e colcha de gramado com as linhas do campo
    dim: [150, 104, 118],
    make: (c1, c2) => camaTema({
      wood: c2,
      colcha: c1,
      head: [
        panel('front', [6, 24, 113], [138, 74, 0], (w, h) => <>{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${i * (w / 12)} 0 V${h}`} stroke="#FFFFFF" strokeWidth={1.3} opacity={0.75} />)}{Array.from({ length: 7 }, (_, i) => <path key={`h${i}`} d={`M0 ${i * (h / 6)} H${w}`} stroke="#FFFFFF" strokeWidth={1.3} opacity={0.75} />)}</>),
        cyl([5, 0, 112], 4.6, 98, { c: '#FFFFFF' }),
        cyl([145, 0, 112], 4.6, 98, { c: '#FFFFFF' }),
        ext('x', arc(112, 99, 4.6, 0, 340, 12), 0.5, 149.5, { c: '#FFFFFF' }),
      ],
      dobra: '#FFFFFF',
      top: (w, h) => <>{[0, 1, 2, 3].map((i) => R(i * (w / 4), 0, w / 8, h, 0, lt(c1, 0.12)))}<g stroke="#FFFFFF" strokeWidth={2.4} fill="none"><path d={`M6 4 H${w - 6} V${h} M6 4 V${h}`} /><path d={`M${w / 2 - 34} ${h + 1} V${h - 26} H${w / 2 + 34} V${h + 1}`} /><path d={`M${w / 2 - 16} ${h - 26} Q${w / 2} ${h - 40} ${w / 2 + 16} ${h - 26}`} /></g></>,
      front: (w, h) => <>{[0, 1, 2, 3].map((i) => R(i * (w / 4), 0, w / 8, h, 0, lt(c1, 0.12)))}<g stroke="#FFFFFF" strokeWidth={2.4} fill="none"><path d={`M6 0 V${h - 5} H${w - 6} V0 M${w / 2 - 34} 0 V8 H${w / 2 + 34} V0`} /></g></>,
      extra: [bola([104, 43.5, 62], 12)],
    }),
  },
  vestiario: {
    // armário de vestiário: três portas com respiro, banco na frente não; toalha e bola em cima
    dim: [108, 160, 44],
    make: (c1, c2) => [
      box([2, 0, 2], [104, 7, 40], { c: '#3F4A66' }),
      box([0, 7, 0], [108, 140, 44], {
        c: c1,
        on: {
          front: (w, h) => (
            <>
              {[0, 1, 2].map((i) => {
                const x = 3 + i * ((w - 4) / 3);
                const cw = (w - 4) / 3 - 2;
                const c = i === 1 ? c2 : lt(c1, 0.1);
                return (
                  <g key={i}>
                    {R(x, 4, cw, h - 8, 2.4, dk(c, 0.16))}
                    {R(x + 0.8, 4.6, cw - 1.6, h - 10, 2, c)}
                    {[0, 1, 2, 3].map((k) => R(x + 8, 13 + k * 5, cw - 16, 2.2, 1.1, dk(c, 0.26)))}
                    {[0, 1, 2].map((k) => R(x + 8, h - 28 + k * 5, cw - 16, 2.2, 1.1, dk(c, 0.26)))}
                    {R(x + cw - 8, h * 0.46, 3.4, 13, 1.7, '#E6E3EC')}
                    <circle cx={x + cw / 2} cy={46} r={8.4} fill={i === 1 ? '#FFFFFF' : c2} />
                    <path transform={`translate(${x + cw / 2} 46)`} d={['M-3 -3.4 L0.6 -5 V5', 'M-3 -3 Q0 -7 3 -3.4 Q3 0 -3 5 H3.4', 'M-3 -4.6 H3 L0 -0.8 Q4 0 3 3.4 Q0 6 -3 3.6'][i]} fill="none" stroke={i === 1 ? dk(c2, 0.2) : '#FFFFFF'} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                );
              })}
            </>
          ),
        },
      }),
      bola([24, 147, 22], 12),
      box([54, 147, 12], [40, 7, 24], { c: '#FFFFFF', soft: 2.5, on: { front: (w) => R(4, 2.6, w - 8, 1.8, 0.9, c2) } }),
      box([57, 154, 13], [34, 6, 22], { c: c2, soft: 2.5 }),
    ],
  },
  trofeus: {
    // estante de troféus e medalhas
    dim: [96, 140, 34],
    make: (c1, c2) => {
      const taca = (x: number, y: number, s: number, c: string): Prim[] => [
        box([x - 6 * s, y, 11], [12 * s, 5 * s, 11], { c: '#5A3E3A' }),
        bb([x, y + 5 * s, 16], [18 * s, 24 * s, 8], <g transform={`scale(${s})`}><path d="M-3 0 H3 L1.4 -7 H-1.4Z" fill={dk(c, 0.12)} /><path d="M-8 -22 H8 Q8 -8 0 -7 Q-8 -8 -8 -22Z" fill={c} /><path d="M2 -22 H8 Q8 -8 0 -7 Q4 -12 2 -22Z" fill={dk(c, 0.14)} /><path d="M-8 -20 Q-14 -20 -12 -14 Q-10 -11 -6 -11 M8 -20 Q14 -20 12 -14 Q10 -11 6 -11" stroke={dk(c, 0.08)} strokeWidth={2} fill="none" /><path transform="translate(0 -16)" d={star(3.6)} fill="#FFFFFF" opacity={0.9} /></g>),
      ];
      return [
        box([0, 0, 0], [96, 40, 34], { c: c1, on: { front: (w, h) => <><Door x={4} y={4} w={w / 2 - 5} h={h - 9} c={lt(c1, 0.08)} knob={c2} /><Door x={w / 2 + 1} y={4} w={w / 2 - 5} h={h - 9} c={lt(c1, 0.08)} knob={c2} k="l" /></> } }),
        box([4, 40, 30], [88, 96, 4], { c: dk(c1, 0.2) }),
        box([0, 40, 0], [4, 96, 34], { c: c1 }),
        box([92, 40, 0], [4, 96, 34], { c: c1 }),
        box([4, 86, 1], [88, 4, 30], { c: c1, front: lt(c1, 0.12) }),
        box([-1, 136, -1], [98, 5, 36], { c: c1, front: lt(c1, 0.12) }),
        ...taca(22, 40, 1.24, GOLD), ...taca(50, 40, 1, '#D5D9E6'), ...taca(76, 40, 1.1, GOLD),
        bola([20, 90, 16], 10),
        ...taca(46, 90, 1.1, '#E3A36A'),
        panel('front', [62, 92, 28], [28, 36, 0], (w, h) => <>{R(0, 0, w, h, 2, '#FFF6E4')}{[7, 14, 21].map((x, i) => <g key={x}><path d={`M${x - 3} 3 L${x} 16 L${x + 3} 3Z`} fill={FESTA[i * 2 % 6]} /><circle cx={x} cy={20 + (i % 2) * 5} r={4.4} fill={[GOLD, '#D5D9E6', '#E3A36A'][i]} /></g>)}</>),
      ];
    },
  },
  'banco-reservas': {
    // banco com camisa, garrafinha e chuteira
    dim: [130, 62, 40],
    make: (c1, c2) => [
      ...[10, 106].map((x) => box([x, 0, 4], [12, 26, 32], { c: '#8D97AD' })),
      box([0, 26, 0], [130, 6, 17], { c: c1, top: lt(c1, 0.26) }),
      box([0, 26, 21], [130, 6, 17], { c: c1, top: lt(c1, 0.26) }),
      box([10, 32, 4], [34, 9, 28], { c: c2, soft: 2.5, on: { top: (w, h) => <><path d={`M${w / 2 - 6} 2 Q${w / 2} 9 ${w / 2 + 6} 2`} stroke="#FFFFFF" strokeWidth={2} fill="none" /><path d={`M${w / 2 - 4} ${h - 14} h6 l-4 9`} stroke="#FFFFFF" strokeWidth={2.6} fill="none" /></> } }),
      bb([62, 32, 14], [38, 18, 10], <><path d="M-15 0 V-13 Q-13 -16 -8 -14 L-3 -10 Q6 -8 13 -6 Q17 -4 16 0Z" fill="#33294A" /><path d="M-15 -2.6 H16 V0 H-15Z" fill="#F2C14E" /><path d="M-6 -11 L-3 -6 M-2 -9.6 L1 -5 M2 -8.6 L5 -4.6" stroke="#FFFFFF" strokeWidth={1.6} /><path d="M-13 1.6 V0 M-6 1.6 V0 M4 1.6 V0 M11 1.6 V0" stroke="#FFFFFF" strokeWidth={2.4} /></>),
      lathe([92, 32, 14], [[5.4, 0], [5.4, 15], [3, 19]], { c: '#8FD0F7', top: c2 }),
      cyl([92, 51, 14], 3, 5, { c: c2 }),
      bola([114, 32, 16], 10),
    ],
  },
  'mini-gol': {
    dim: [100, 66, 44],
    make: (c1) => [
      face3([[4, 0, 40], [96, 0, 40], [96, 62, 10], [4, 62, 10]], '#FFFFFF', { o: 0.18 }),
      ...Array.from({ length: 9 }, (_, i) => line3([[4 + i * 11.5, 62, 6], [4 + i * 11.5, 0, 42]], '#FFFFFF', 1.2)),
      ...Array.from({ length: 5 }, (_, i) => line3([[4, 62 - i * 14, 6 + i * 8.4], [96, 62 - i * 14, 6 + i * 8.4]], '#FFFFFF', 1.2)),
      ...[4, 96].map((x) => line3([[x, 62, 4], [x, 1, 42], [x, 1, 4]], dk(c1, 0.12), 3)),
      ...[4, 96].map((x) => cyl([x, 0, 4], 3, 62, { c: c1 })),
      ext('x', arc(4, 62, 3, 0, 340, 10), 1, 99, { c: c1 }),
      bola([62, 0, 20], 11),
    ],
  },
  'pufe-bola': {
    dim: [58, 52, 58],
    round: 25,
    make: () => [raw([0, 0, 0, 58, 52, 58], (v) => { const [x, y] = v.p(29, 0, 29); return <g transform={`translate(${x} ${y - 21})`}><Ball r={29} /><ellipse cy={-25} rx={15} ry={3.4} fill="#FFFFFF" /></g>; })],
  },
  camisa: {
    // camisa na moldura
    dim: [62, 74, 6],
    place: 'parede',
    make: (c1, c2) => [
      box([0, 0, 0], [62, 74, 6], { c: OAK_DK, on: { front: (w, h) => <>{R(4, 4, w - 8, h - 8, 1, '#EAF3EA')}<g transform={`translate(${w / 2} ${h / 2 - 2})`}><path d="M-9 -22 L-20 -16 L-24 -4 L-15 -1 L-14 -7 V22 H14 V-7 L15 -1 L24 -4 L20 -16 L9 -22 Q0 -14 -9 -22Z" fill={c1} strokeLinejoin="round" /><path d="M14 -7 V22 H4 V-17 L9 -22 L20 -16 L24 -4 L15 -1Z" fill={dk(c1, 0.08)} /><path d="M-9 -22 Q0 -14 9 -22" stroke={c2} strokeWidth={3} fill="none" /><path d="M-15 -1 L-24 -4 M15 -1 L24 -4" stroke={c2} strokeWidth={3} /><path d="M-6 -6 L-2 -8 V11 M4 -8 H11 L5 11" transform="translate(-1.5 0)" stroke={c2} strokeWidth={3.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g><path d={`M8 ${h * 0.5} L${w * 0.44} 9`} stroke="#FFFFFF" strokeWidth={4} opacity={0.35} strokeLinecap="round" /></> } }),
    ],
  },
  placar: {
    dim: [104, 52, 8],
    place: 'parede',
    make: (c1, c2) => [
      box([0, 0, 0], [104, 52, 8], { c: c1, on: { front: (w, h) => { const D = (x: number, c: string, d: string) => <><rect x={x} y={18} width={22} height={28} rx={2.4} fill="#2B2F3E" /><path transform={`translate(${x + 11} 32)`} d={d} stroke={c} strokeWidth={3.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></>; return <>{R(3, 3, w - 6, h - 6, 3, dk(c1, 0.2))}{R(8, 7, 34, 8, 1.5, c2)}{R(w - 42, 7, 34, 8, 1.5, '#FFFFFF')}{R(12, 10, 26, 2.2, 1, '#FFFFFF')}{R(w - 38, 10, 26, 2.2, 1, c1)}{D(14, '#FFE27A', 'M-4.6 -8 H4.6 V8 M-4.6 0 H4.6 M-4.6 8 H4.6')}{D(w - 36, '#FFE27A', 'M-4.6 -8 H4.6 V0 H-4.6 V8 H4.6')}<circle cx={w / 2} cy={26} r={2.4} fill="#FFE27A" /><circle cx={w / 2} cy={38} r={2.4} fill="#FFE27A" /></>; } } }),
    ],
  },
  flamulas: {
    // varal de flâmulas do time
    dim: [200, 44, 3],
    place: 'parede',
    make: (c1, c2) => {
      const pts = varal(200, 14, 40);
      return [
        line3(pts.map(([x, y]) => [x, y, 2]), '#8A6A52', 2),
        ...pts.filter((_, i) => i % 3 === 1).map(([x, y], i) => raw([x - 9, y - 26, 0, x + 9, y, 1], (v) => <g><path d={`M${[[-9, 0], [9, 0], [9, -17], [0, -26], [-9, -17]].map(([a, b]) => v.p(x + a, y + b, 0).join(' ')).join('L')}Z`} fill={[c1, '#FFFFFF', c2][i % 3]} stroke={[c1, '#FFFFFF', c2][i % 3]} strokeLinejoin="round" strokeWidth={1.4} />{(() => { const [a, b] = v.p(x, y - 11, 0); return i % 3 === 1 ? <g transform={`translate(${a} ${b}) scale(${v.t ? 0.6 : 1} 1)`}><Ball r={5.4} /></g> : <path transform={`translate(${a} ${b}) scale(${v.t ? 0.6 : 1} 1)`} d={star(5)} fill="#FFFFFF" />; })()}</g>)),
      ];
    },
  },
  'tapete-campo': {
    // tapete de campinho de futebol
    dim: [190, 0, 118],
    place: 'tapete',
    make: (c1) => rug(190, 118, c1, null, (w, d) => (
      <>
        {[0, 1, 2, 3, 4].map((i) => R(i * (w / 5), 0, w / 10, d, i ? 0 : 5, lt(c1, 0.12)))}
        <g fill="none" stroke="#FFFFFF" strokeWidth={3}>
          <rect x={9} y={9} width={w - 18} height={d - 18} rx={1} />
          <path d={`M${w / 2} 9 V${d - 9} M9 ${d / 2 - 26} H36 V${d / 2 + 26} H9 M${w - 9} ${d / 2 - 26} H${w - 36} V${d / 2 + 26} H${w - 9} M36 ${d / 2 - 11} Q46 ${d / 2} 36 ${d / 2 + 11} M${w - 36} ${d / 2 - 11} Q${w - 46} ${d / 2} ${w - 36} ${d / 2 + 11}`} />
          <circle cx={w / 2} cy={d / 2} r={19} />
        </g>
        <circle cx={w / 2} cy={d / 2} r={3} fill="#FFFFFF" />
      </>
    )),
  },
};

/* ======================= ARRAIÁ (festa junina) ======================= */
const Milho = ({ s = 1 }: { s?: number }) => <g transform={`scale(${s})`}><path d="M0 0 C-7 -3 -7 -18 0 -24 C7 -18 7 -3 0 0Z" fill="#F7CF4B" /><path d="M-3.4 -4 V-19 M0 -2 V-22 M3.4 -4 V-19 M-5 -8 H5 M-5.4 -13 H5.4 M-4.6 -18 H4.6" stroke={dk('#F7CF4B', 0.16)} strokeWidth={0.9} /><path d="M0 2 C-11 0 -11 -10 -8 -16 C-6 -8 -4 -2 0 2Z M0 2 C11 0 11 -10 8 -16 C6 -8 4 -2 0 2Z" fill={LEAF} /></g>;
const JUNINA: Record<string, Piece3> = {
  barraca: {
    // barraquinha de quermesse com toldo listrado, bandeirinhas e comidinhas
    dim: [138, 156, 62],
    make: (c1, c2) => [
      ...[4, 128].flatMap((x) => [52, 4].map((z) => box([x, 0, z], [6, 128, 6], { c: OAK }))),
      box([2, 0, 2], [134, 50, 54], { c: OAK, on: { front: (w, h) => <><Grain w={w} h={h} c={OAK} n={4} />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * (w / 9) + 1} 0 H${(i + 1) * (w / 9) - 1} L${(i + 0.5) * (w / 9)} 17Z`} fill={FESTA[i % 6]} />)}</> } }),
      box([-2, 50, -3], [142, 5, 62], { c: OAK_DK, top: lt(OAK, 0.2) }),
      // comidinhas no balcão
      box([10, 55, 12], [30, 12, 22], { c: '#C98A50', on: { front: (w, h) => <>{R(2, 4, w - 4, 1.6, 0, dk('#C98A50', 0.2))}{R(2, h - 3, w - 4, 1.6, 0, dk('#C98A50', 0.2))}</> } }),
      ...[16, 24, 32].map((x) => bb([x, 66, 22], [9, 22, 6], <Milho s={0.82} />)),
      lathe([62, 55, 26], [[13, 0], [15, 12]], { c: '#C65A4A', top: '#FFF3D6' }),
      ...[84, 95].map((x) => lathe([x, 55, 20], [[4.6, 0], [6, 14]], { c: '#FFFFFF', top: '#FFF3D6' })),
      bb([84, 69, 20], [13, 10, 6], <>{[[-4, -2], [0, -4], [4, -2], [0, 0]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.4} fill="#FFF6DE" />)}</>),
      bb([95, 69, 20], [13, 10, 6], <>{[[-4, -2], [0, -4], [4, -2], [0, 0]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.4} fill="#FFF6DE" />)}</>),
      box([108, 55, 16], [22, 10, 18], { c: '#F4D9A6', side: '#E5BE8E', top: '#8A5A38' }),
      // toldo
      ext('x', [[-6, 122], [2, 122], [34, 150], [62, 128], [62, 124], [34, 156]], -4, 142, { c: c2 }),
      ...Array.from({ length: 8 }, (_, i) => { const a = -4 + i * 18.25; const b = a + 18.25; const c = i % 2 ? c2 : c1; return raw([a, 118, -7, b, 156, 34], (v) => <><path d={`M${[[a, 156, 34], [b, 156, 34], [b, 122, -6], [a, 122, -6]].map(([x, y, z]) => v.p(x, y, z).join(' ')).join('L')}Z`} fill={c} stroke={c} strokeWidth={0.8} /><path d={`M${v.p(a, 122, -6).join(' ')} L${v.p(b, 122, -6).join(' ')} L${v.p(b, 115, -6).join(' ')} Q${v.p((a + b) / 2, 104, -6).join(' ')} ${v.p(a, 115, -6).join(' ')}Z`} fill={dk(c, 0.07)} /></>); }),
    ],
  },
  fogueira: {
    // fogueira de enfeite, com pedras em volta
    dim: [74, 84, 74],
    round: 32,
    make: () => [
      ...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2 + 0.25; return lathe([37 + Math.cos(a) * 28, 0, 37 + Math.sin(a) * 28], [[7, 0], [8, 3], [5.5, 9]], { c: i % 2 ? '#B9B4C4' : '#A7A1B6' }); }),
      ...[[18, 18], [56, 18], [18, 56], [56, 56]].map(([x, z], i) => line3([[x, 4, z], [37 + (37 - x) * 0.2, 38, 37 + (37 - z) * 0.2]], i % 2 ? '#8A5A38' : '#A06B42', 9)),
      raw([12, 5, 12, 62, 84, 62], (v) => { const [x, y] = v.p(37, 8, 37); return <g transform={`translate(${x} ${y})`}><circle className="lamp-glow" cy={-26} r={42} fill="#FFB547" opacity={0.18} /><Fogo s={1.35} /></g>; }),
      ...[[14, 26], [58, 26]].map(([x, z], i) => line3([[x, 5, z], [74 - x, 9, z - 4]], i ? '#8A5A38' : '#A06B42', 9)),
    ],
  },
  espantalho: {
    dim: [84, 142, 40],
    shadow: [28, 8, 56, 32],
    make: (c1, c2) => [
      box([38, 0, 18], [7, 60, 7], { c: OAK_DK }),
      bb([42, 0, 14], [84, 140, 8], (
        <>
          <path d="M-38 -86 H38" stroke={OAK_DK} strokeWidth={6} strokeLinecap="round" />
          <path d="M-17 -92 L-36 -92 L-38 -78 L-18 -76 L-19 -44 H19 L18 -76 L38 -78 L36 -92 L17 -92 Q0 -84 -17 -92Z" fill={c1} />
          <g opacity={0.55}>{[-30, -14, 2].map((x) => <path key={x} d={`M${x + 6} -90 V${Math.abs(x) > 20 ? -78 : -45}`} stroke="#FFFFFF" strokeWidth={3} />)}<path d="M-36 -86 H36 M-18 -68 H18 M-18 -55 H18" stroke="#FFFFFF" strokeWidth={3} /></g>
          <path d="M6 -90 L17 -92 L36 -92 L38 -78 L18 -76 L19 -44 H8Z" fill={dk(c1, 0.3)} opacity={0.22} />
          <path d="M-19 -50 H19 L21 -18 H4 L0 -36 L-4 -18 H-21Z" fill="#5A83B8" />
          <path d="M-16 -34 h10 v9 h-10Z" fill={c2} /><path d="M-16 -34 h10 v9 h-10Z" fill="none" stroke="#FFFFFF" strokeWidth={1.2} strokeDasharray="2 2" />
          {[-20, -14, -8, 8, 14, 20].map((x) => <path key={x} d={`M${x} -19 l${x > 0 ? 3 : -3} 9`} stroke={GOLD} strokeWidth={2.6} strokeLinecap="round" />)}
          {[[-38, -85, -1], [38, -85, 1]].map(([x, y, s]) => <path key={x} d={`M${x} ${y} l${s * 9} -6 M${x} ${y} l${s * 10} 0 M${x} ${y} l${s * 8} 6`} stroke={GOLD} strokeWidth={2.6} strokeLinecap="round" />)}
          <path d="M-15 -94 Q0 -86 15 -94 L10 -100 H-10Z" fill={c2} />
          <circle cy={-109} r={15} fill="#F4D9A6" />
          <path d="M6 -123 A15 15 0 0 1 6 -95 Q13 -109 6 -123Z" fill={dk('#F4D9A6', 0.1)} />
          <circle cx={-5} cy={-109} r={2} fill="#33294A" /><circle cx={6} cy={-109} r={2} fill="#33294A" />
          <path d="M-1.6 -106 L2.4 -106 L0.4 -102.6Z" fill="#F5914B" /><path d="M-6 -101 Q0 -96.6 7 -101" stroke="#33294A" strokeWidth={1.8} fill="none" strokeLinecap="round" />
          <circle cx={-10} cy={-104} r={2.6} fill="#F5A09A" /><circle cx={11} cy={-104} r={2.6} fill="#F5A09A" />
          <ellipse cy={-118} rx={27} ry={6} fill="#E3B65A" /><path d="M-14 -119 Q-13 -137 0 -137 Q13 -137 14 -119 Q0 -114 -14 -119Z" fill="#F0C96E" /><path d="M-14 -122 Q0 -117 14 -122 V-118.6 Q0 -113.6 -14 -118.6Z" fill={c1} />
        </>
      )),
    ],
  },
  'mesa-junina': {
    // mesa com toalha xadrez, bolo de fubá, milho e canjica
    dim: [130, 88, 62],
    make: (c1, c2) => [
      ...legs(5, 5, 120, 52, 40, OAK_DK, 7, 0),
      box([0, 34, 0], [130, 18, 62], { c: '#FFF8EC', soft: 2, on: { front: (w, h) => <><Xadrez w={w} h={h} c={c1} s={8} />{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${i * 10} ${h} l5 6 l5 -6Z`} fill={i % 2 ? c1 : '#FFF8EC'} />)}</>, top: (w, h) => <Xadrez w={w} h={h} c={c1} s={8} />, side: (w, h) => <Xadrez w={w} h={h} c={c1} s={8} /> } }),
      lathe([34, 52, 32], [[18, 0], [20, 2]], { c: '#FFFFFF', shine: 0 }),
      lathe([34, 54, 32], [[15, 0], [16, 6], [15, 13], [11, 15]], { c: '#EDB64C', top: '#F8D98A' }),
      bb([34, 69, 32], [14, 9, 4], <><path d="M-6 0 V-8 M0 0 V-10 M6 0 V-8" stroke="#8A6A52" strokeWidth={1.2} /><path d="M-6 -8 h6 l-3 3.6Z M0 -10 h6 l-3 3.6Z M6 -8 h6 l-3 3.6Z" fill={c2} /></>),
      lathe([72, 52, 30], [[9, 0], [14, 9]], { c: c2, top: '#FFFDF4' }),
      lathe([104, 52, 32], [[12, 0], [15, 6]], { c: '#C98A50', top: dk('#C98A50', 0.2) }),
      ...[97, 105, 112].map((x, i) => bb([x, 57, 30], [10, 22, 6], <g transform={`rotate(${[-16, 0, 16][i]})`}><Milho s={0.86} /></g>)),
      ...[84, 90].map((x, i) => lathe([x, 52, 10 + i * 4], [[3.8, 0], [5, 11]], { c: '#FFFFFF', top: '#E9857A' })),
    ],
  },
  feno: {
    // fardos de feno com manta de retalhos para sentar
    dim: [92, 58, 52],
    make: (c1, c2) => {
      const H = '#E9BF5C';
      const Palha = (w: number, h: number) => <>{Array.from({ length: Math.floor(w / 9) }, (_, i) => <path key={i} d={`M${5 + i * 9} ${4 + ((i * 7) % 11)} l5 6 M${3 + i * 9} ${h * 0.55 + ((i * 5) % 9)} l6 -4`} stroke={i % 2 ? dk(H, 0.16) : lt(H, 0.35)} strokeWidth={1.5} strokeLinecap="round" />)}{[w * 0.26, w * 0.72].map((x) => R(x, 0, 2.6, h, 0, '#B9483F'))}</>;
      return [
        box([0, 0, 0], [88, 32, 48], { c: H, soft: 2.5, on: { front: Palha, side: Palha, top: Palha } }),
        box([16, 32, 8], [56, 22, 36], { c: H, soft: 2.5, on: { front: Palha, side: Palha, top: Palha } }),
        box([26, 34, 6], [36, 21.5, 36], { c: c1, soft: 1.5, on: { front: (w, h) => <Xadrez w={w} h={h} c={c2} s={6} />, top: (w, h) => <Xadrez w={w} h={h} c={c2} s={6} /> } }),
      ];
    },
  },
  sanfona: {
    // sanfona em cima do banquinho
    dim: [64, 82, 44],
    make: (c1, c2) => [
      ...legs(6, 4, 52, 36, 32, OAK_DK, 6, 0),
      box([4, 32, 2], [56, 5, 40], { c: OAK }),
      box([6, 37, 10], [15, 40, 24], { c: c1, soft: 2.5, on: { front: (w, h) => <>{R(3, 5, w - 6, h - 10, 1.4, '#FFFFFF')}{Array.from({ length: 7 }, (_, i) => R(3, 9 + i * 4.4, (w - 6) * 0.6, 1.8, 0.6, '#33294A'))}</> } }),
      ...[0, 1, 2, 3, 4].map((i) => box([21 + i * 4.6, 39 - (i % 2), 11], [4.6, 36 + (i % 2) * 2, 22], { c: i % 2 ? c2 : '#FFF6E4' })),
      box([44, 37, 10], [15, 40, 24], { c: c1, soft: 2.5, on: { front: (w, h) => <>{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={4.4 + (i % 3) * 3.6} cy={9 + Math.floor(i / 3) * 7} r={1.3} fill="#FFFFFF" />)}{R(3, h - 8, w - 6, 2, 1, GOLD)}</> } }),
    ],
  },
  bandeirinhas: {
    // duas fileiras de bandeirinhas de papel
    dim: [250, 62, 3],
    place: 'parede',
    make: () => [0, 1].flatMap((r) => {
      const pts = varal(250, 15, 58 - r * 24);
      return [
        line3(pts.map(([x, y]) => [x, y, 2]), '#B98E6B', 1.8),
        ...pts.filter((_, i) => i % 2 === 1).map(([x, y], i) => raw([x - 8, y - 20, 0, x + 8, y, 1], (v) => { const c = FESTA[(i + r * 2) % 6]; return <path d={`M${[[-7.5, 0], [7.5, 0], [7.5, -20], [0, -13], [-7.5, -20]].map(([a, b]) => v.p(x + a, y + b, 0).join(' ')).join('L')}Z`} fill={c} stroke={c} strokeWidth={1} strokeLinejoin="round" />; })),
      ];
    }),
  },
  'balao-junino': {
    // dois balões de papel pendurados
    dim: [74, 84, 24],
    place: 'parede',
    make: (c1, c2) => ([[20, 0, c1, c2], [54, -18, c2, c1]] as [number, number, string, string][]).flatMap(([x, dy, a, b], i) => [
      line3([[x, 84, 12], [x, 62 + dy, 12]], '#B98E6B', 1.6),
      bb([x, 34 + dy, 12 - i], [36, 30, 6], (
        <>
          <path d="M0 -30 L17 -12 L9 6 H-9 L-17 -12Z" fill={a} stroke={a} strokeWidth={2} strokeLinejoin="round" />
          <path d="M0 -30 L17 -12 L9 6 H3 L6 -12Z" fill={dk(a, 0.16)} />
          <path d="M-17 -12 H17" stroke={b} strokeWidth={5} /><path d="M-9 6 H9 V9 H-9Z" fill={b} />
          {[-6, -2, 2, 6].map((k, j) => <path key={k} d={`M${k} 9 q${j % 2 ? 2 : -2} 6 0 12`} stroke={FESTA[(j + 1) % 6]} strokeWidth={2.2} fill="none" strokeLinecap="round" />)}
        </>
      )),
    ]),
  },
  'chapeu-palha-parede': {
    dim: [54, 48, 5],
    place: 'parede',
    make: (c1) => [wb([27, 24, 2], [54, 46, 3], <><ellipse cy={3} rx={27} ry={20} fill="#E3B65A" /><ellipse cy={3} rx={27} ry={20} fill="none" stroke={dk('#E3B65A', 0.14)} strokeWidth={1.6} strokeDasharray="4 3" /><ellipse cy={3} rx={20} ry={14.6} fill="none" stroke={dk('#E3B65A', 0.12)} strokeWidth={1.2} /><ellipse cy={0} rx={14.5} ry={12} fill={c1} /><ellipse cy={-2} rx={13} ry={11} fill="#F0C96E" /><path d="M-9 -5 Q0 -10 9 -5 M-11 0 Q0 -5 11 0" stroke={dk('#F0C96E', 0.14)} strokeWidth={1.2} fill="none" /><Flower x={14} y={8} r={3} c="#F06E7E" /></>)],
  },
  'tapete-chita': {
    // tapete de chita florida
    dim: [184, 0, 112],
    place: 'tapete',
    make: (c1, c2) => rug(184, 112, c1, c2, (w, d) => (
      <>
        <rect x={7} y={7} width={w - 14} height={d - 14} rx={3} fill="none" stroke={c2} strokeWidth={3} strokeDasharray="8 5" />
        {[[34, 34], [92, 28], [150, 36], [62, 78], [122, 80], [28, 88], [160, 86]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}>{[30, 150, 270].map((a) => <ellipse key={a} cx={0} cy={-17} rx={5} ry={10} transform={`rotate(${a})`} fill={LEAF_LT} />)}{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={0} cy={-8} r={7} transform={`rotate(${a})`} fill={i % 2 ? '#FFFFFF' : '#F7A6B8'} />)}<circle r={5} fill={GOLD} /></g>)}
      </>
    )),
  },
};

/* ======================= MÚSICA ======================= */
const MUSICA: Record<string, Piece3> = {
  violao: {
    // violão no suporte
    dim: [54, 132, 40],
    shadow: [6, 4, 48, 34],
    make: (c1, c2) => [
      line3([[14, 0, 6], [27, 34, 26], [40, 0, 6]], '#4A4560', 3.4),
      line3([[27, 34, 26], [27, 0, 38]], '#4A4560', 3.4),
      ext('z', curve([[27, 6], [45, 9], [51, 24], [44, 39], [45, 53], [39, 64], [27, 67], [15, 64], [9, 53], [10, 39], [3, 24], [9, 9]], 5, true), 12, 22, {
        c: dk(c1, 0.22),
        cap: c1,
        capArt: <><circle cx={27} cy={-46} r={8.6} fill="none" stroke={c2} strokeWidth={2.2} /><circle cx={27} cy={-46} r={7} fill="#4A2F28" />{R(18, -23, 18, 4.4, 1.6, '#4A2F28')}<path d="M37 -44 Q46 -38 40 -26 Q34 -34 37 -44Z" fill={dk(c1, 0.35)} /></>,
      }),
      box([23.4, 58, 9], [7.2, 56, 5], { c: '#5A3E3A', on: { front: (w) => <>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M0 ${4 + i * 6} H${w}`} stroke="#D9DCE6" strokeWidth={0.9} />)}<circle cx={w / 2} cy={19} r={1} fill="#FFFFFF" /></> } }),
      box([21, 113, 9], [12, 17, 5], { c: c1, soft: 1.6, on: { front: (w) => <>{[4, 9, 14].map((y) => <g key={y}><circle cx={0} cy={y} r={1.7} fill="#D9DCE6" /><circle cx={w} cy={y} r={1.7} fill="#D9DCE6" /></g>)}</> } }),
      panel('front', [23.4, 20, 8.6], [7.2, 96, 0], (_w, h) => <>{[1.3, 2.8, 4.4, 5.9].map((x) => <path key={x} d={`M${x} 0 V${h}`} stroke="#F4EEE6" strokeWidth={0.6} />)}</>),
    ],
  },
  bateria: {
    // bateria completa: bumbo, tons, surdo, caixa e pratos
    dim: [136, 104, 86],
    round: 0,
    shadow: [8, 6, 128, 78],
    make: (c1, c2) => {
      const drum = (at: P3, r: number, h: number): Prim[] => [
        lathe(at, [[r, 0], [r, h]], { c: c1, top: '#FBF7EE' }),
        raw([at[0] - r, at[1] + h - 0.2, at[2] - r, at[0] + r, at[1] + h + 0.2, at[2] + r], (v) => { const [x, y] = v.p(at[0], at[1] + h, at[2]); const [, y0] = v.p(...at); return <><ellipse cx={x} cy={y} rx={r} ry={r * KE} fill="none" stroke="#D5D9E6" strokeWidth={2.4} /><path d={`M${x - r} ${y0} A${r} ${r * KE} 0 0 0 ${x + r} ${y0}`} stroke="#D5D9E6" strokeWidth={2.4} fill="none" />{[-0.7, 0, 0.7].map((k) => <path key={k} d={`M${x + r * k} ${y + r * KE * Math.sqrt(1 - k * k)} V${y0 + r * KE * Math.sqrt(1 - k * k)}`} stroke="#D5D9E6" strokeWidth={1.6} />)}</>; }),
      ];
      const prato = (at: P3, r: number, a: number): Prim[] => [
        line3([[at[0], 0, at[2]], at], '#9AA0B4', 2.6),
        line3([[at[0] - 9, 0, at[2]], [at[0], 12, at[2]], [at[0] + 9, 0, at[2]]], '#9AA0B4', 2.4),
        bb(at, [r * 2, 5, 10], <g transform={`rotate(${a})`}><ellipse rx={r} ry={r * 0.26} fill={GOLD} /><ellipse cx={-r * 0.1} cy={-0.8} rx={r * 0.7} ry={r * 0.15} fill={lt(GOLD, 0.35)} /><ellipse cy={-1.6} rx={r * 0.18} ry={r * 0.1} fill={dk(GOLD, 0.15)} /></g>),
      ];
      return [
        ...prato([22, 88, 62], 20, -10),
        ...prato([118, 92, 62], 21, 10),
        ext('z', arc(68, 27, 26, 0, 350, 30), 22, 56, { c: c1, cap: '#FBF7EE', capArt: <g transform="translate(68 -27)"><circle r={24.6} fill="none" stroke={c2} strokeWidth={3.4} /><path transform="translate(0 0)" d={star(11)} fill={c1} /></g> }),
        ...[46, 90].map((x) => line3([[x, 12, 24], [x < 68 ? x - 6 : x + 6, 0, 16]], '#9AA0B4', 2.6)),
        ...drum([50, 56, 40], 15, 14),
        ...drum([84, 56, 40], 16, 15),
        ...[104, 126].map((x) => line3([[x, 0, 16], [x, 12, 16]], '#9AA0B4', 2.4)),
        ...drum([115, 9, 24], 18, 30),
        line3([[22, 0, 14], [22, 28, 22]], '#9AA0B4', 2.6),
        line3([[10, 0, 22], [22, 14, 22], [34, 0, 22]], '#9AA0B4', 2.4),
        ...drum([22, 28, 22], 16, 10),
        bb([22, 39, 18], [28, 8, 3], <><path d="M-14 2 L12 -5 M-9 -5 L14 1" stroke={OAK} strokeWidth={2.4} strokeLinecap="round" /></>),
      ];
    },
  },
  vitrola: {
    // vitrola com discos guardados embaixo
    dim: [88, 92, 46],
    make: (c1, c2) => [
      ...legs(3, 3, 82, 40, 14, WALNUT, 6, 2),
      box([0, 14, 0], [88, 40, 46], { c: c1, on: { front: (w, h) => <>{R(5, 5, w - 10, h - 10, 2, dk(c1, 0.4))}{Array.from({ length: 17 }, (_, i) => R(8 + i * 4.3, 9 + (i % 4 === 1 ? 2 : 0), 3.6, h - 15 - (i % 4 === 1 ? 2 : 0), 0.6, [...FESTA, '#FFF6E4', '#4A4560'][(i * 3) % 8]))}</> } }),
      box([12, 54, 6], [64, 12, 34], { c: c2, on: { front: (w, h) => <>{R(4, h / 2 - 2, 20, 4, 2, dk(c2, 0.25))}<circle cx={w - 10} cy={h / 2} r={2.6} fill={GOLD} /><circle cx={w - 19} cy={h / 2} r={2.6} fill={GOLD} /></> } }),
      raw([18, 66, 8, 58, 68, 38], (v) => { const [x, y] = v.p(38, 67, 23); return <g transform={`translate(${x} ${y})`}><ellipse rx={19} ry={19 * KE} fill="#33294A" /><ellipse rx={14} ry={14 * KE} fill="none" stroke="#5A5074" strokeWidth={1} /><ellipse rx={10} ry={10 * KE} fill="none" stroke="#5A5074" strokeWidth={1} /><ellipse rx={6} ry={6 * KE} fill="#F06E7E" /><circle r={0.9} fill="#FFFFFF" /></g>; }),
      line3([[66, 69, 32], [62, 70, 18], [52, 69, 16]], '#D9DCE6', 2.4),
      face3([[12, 66, 40], [76, 66, 40], [76, 92, 50], [12, 92, 50]], '#DDF1FA', { o: 0.6 }),
    ],
  },
  'caixa-som': {
    // amplificador vintage
    dim: [66, 66, 36],
    make: (c1, c2) => [
      box([0, 4, 0], [66, 62, 36], { c: c1, soft: 3, on: { front: (w, h) => <>{R(4, 5, w - 8, 11, 2, GOLD)}{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={11 + i * 9} cy={10.5} r={2.8} fill="#4A3E58" />)}<circle cx={w - 11} cy={10.5} r={2} fill="#F06E7E" />{R(4, 19, w - 8, h - 24, 2, c2)}<g opacity={0.5}>{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${6 + i * 5} 20 V${h - 6}`} stroke={dk(c2, 0.22)} strokeWidth={1} />)}{Array.from({ length: 8 }, (_, i) => <path key={`h${i}`} d={`M5 ${22 + i * 4.8} H${w - 5}`} stroke={dk(c2, 0.22)} strokeWidth={1} />)}</g><circle cx={w / 2} cy={h / 2 + 8} r={14} fill="none" stroke={dk(c2, 0.2)} strokeWidth={2} /></> } }),
      ...legs(4, 4, 58, 28, 5, '#33294A', 7, 0),
      line3([[24, 66, 18], [26, 71, 18], [40, 71, 18], [42, 66, 18]], '#4A3E58', 3.4),
    ],
  },
  microfone: {
    dim: [38, 122, 38],
    round: 15,
    make: (c1) => [
      lathe([19, 0, 19], [[15, 0], [13, 3], [3, 5]], { c: '#4A4560' }),
      line3([[19, 4, 19], [19, 98, 19]], '#9AA0B4', 3),
      bb([19, 96, 19], [20, 26, 10], <g transform="rotate(-24)"><path d="M-3.4 0 H3.4 L5 -13 H-5Z" fill="#4A4560" /><circle cy={-18} r={7.4} fill={c1} /><path d="M-6.4 -21 H6.4 M-7.2 -17 H7.2 M-3 -25 V-11.6 M3 -25 V-11.6" stroke={dk(c1, 0.2)} strokeWidth={1.1} />{R(-7, -13, 14, 3, 1.4, GOLD)}</g>),
    ],
  },
  discos: {
    // três discos emoldurados na parede
    dim: [128, 44, 4],
    place: 'parede',
    make: (c1, c2) => [0, 1, 2].map((i) => box([i * 43, 0, 0], [42, 44, 4], { c: OAK_DK, on: { front: (w, h) => <>{R(3, 3, w - 6, h - 6, 1, '#FFF6E4')}<circle cx={w / 2} cy={h / 2} r={15.4} fill={i === 1 ? GOLD : '#33294A'} />{[12, 9.4].map((r) => <circle key={r} cx={w / 2} cy={h / 2} r={r} fill="none" stroke={i === 1 ? dk(GOLD, 0.16) : '#5A5074'} strokeWidth={1} />)}<path d={`M${w / 2 - 11} ${h / 2 - 7} A13 13 0 0 1 ${w / 2 - 4} ${h / 2 - 12.4}`} stroke="#FFFFFF" strokeWidth={2} fill="none" opacity={0.6} strokeLinecap="round" /><circle cx={w / 2} cy={h / 2} r={5.6} fill={[c1, '#FFFFFF', c2][i]} /><circle cx={w / 2} cy={h / 2} r={1.2} fill="#33294A" /></> } })),
  },
  'notas-parede': {
    // notas musicais de madeira
    dim: [92, 46, 3],
    place: 'parede',
    make: (c1, c2) => [
      ...([[12, 6, c1], [40, 14, c2], [70, 4, c1]] as [number, number, string][]).map(([x, y, c], i) => wb([x, y, 1], [26, 34, 2], i === 1 ? <><path d="M-6 0 V-24 L12 -28 V-4" stroke={c} strokeWidth={3.4} fill="none" strokeLinejoin="round" /><path d="M-6 -24 L12 -28 V-21 L-6 -17Z" fill={c} /><ellipse cx={-10} cy={0} rx={5.6} ry={4.2} fill={c} transform="rotate(-16 -10 0)" /><ellipse cx={8} cy={-4} rx={5.6} ry={4.2} fill={c} transform="rotate(-16 8 -4)" /></> : <><path d="M4 0 V-26 Q12 -23 13 -14" stroke={c} strokeWidth={3.4} fill="none" strokeLinecap="round" /><ellipse cx={0} cy={0} rx={5.8} ry={4.4} fill={c} transform="rotate(-16)" /></>)),
    ],
  },
  'tapete-piano': {
    // tapete de teclas de piano
    dim: [190, 0, 100],
    place: 'tapete',
    make: (c1) => rug(190, 100, '#FFFDF8', null, (w, d) => (
      <>
        {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${((i + 1) * w) / 14} 0 V${d}`} stroke="#CFC8DA" strokeWidth={1.6} />)}
        {Array.from({ length: 13 }, (_, i) => (i % 7 === 2 || i % 7 === 6 ? null : <g key={`b${i}`}>{R(((i + 1) * w) / 14 - 4.4, 0, 8.8, d * 0.58, 1.6, '#3A3350')}</g>))}
        <rect x={1.5} y={1.5} width={w - 3} height={d - 3} rx={5} fill="none" stroke={c1} strokeWidth={5} />
      </>
    )),
  },
};

/* ======================= GAMER ======================= */
const GAMER: Record<string, Piece3> = {
  'mesa-gamer': {
    // mesa com dois monitores, teclado, gabinete com luz e fone
    dim: [140, 112, 56],
    make: (c1, c2) => {
      const mon = (x: number, w: number, art: (w: number, h: number) => React.ReactNode): Prim[] => [
        lathe([x + w / 2, 59, 40], [[9, 0], [8, 2]], { c: '#D9DCE6', shine: 0 }),
        box([x + w / 2 - 2.5, 60, 40], [5, 10, 4], { c: '#C3C7D4' }),
        box([x, 68, 36], [w, 36, 4], { c: '#FFFFFF', soft: 1.6, on: { front: (a, b) => <>{R(2.4, 2.4, a - 4.8, b - 6.4, 1.4, '#3A3F6E')}<g transform="translate(2.4 2.4)">{art(a - 4.8, b - 6.4)}</g></> } }),
      ];
      return [
        ...[6, 126].map((x) => box([x, 0, 6], [8, 54, 44], { c: '#FFFFFF' })),
        box([0, 53, 0], [140, 6, 56], { c: c1, on: { front: (w) => R(3, 3.4, w - 6, 1.6, 0.8, c2) } }),
        ...mon(12, 54, (w, h) => <><rect width={w} height={h} rx={1.4} fill="#8FD0F7" /><path d={`M0 ${h * 0.72} H${w * 0.4} V${h * 0.58} H${w * 0.62} V${h * 0.8} H${w} V${h} H0Z`} fill="#7CC777" /><circle cx={w * 0.78} cy={h * 0.24} r={4} fill="#FFE27A" />{R(w * 0.18, h * 0.5, 6, 7, 1.4, '#F06E7E')}{[0, 1, 2].map((i) => <circle key={i} cx={w * 0.45 + i * 5} cy={h * 0.42} r={1.8} fill={GOLD} />)}</>),
        ...mon(68, 46, (w, h) => <><rect width={w} height={h} rx={1.4} fill="#B9A3F0" />{[0, 1, 2, 3].map((i) => <g key={i}>{R(4, 4 + i * 6, 6, 4, 1, FESTA[i])}{R(13, 5 + i * 6, w * (0.3 + ((i * 3) % 4) * 0.1), 2, 1, '#FFFFFF')}</g>)}</>),
        box([28, 59, 8], [44, 3, 14], { c: '#FFFFFF', on: { top: () => <>{Array.from({ length: 30 }, (_, i) => R(2.4 + (i % 10) * 4, 2 + Math.floor(i / 10) * 3.8, 3.2, 2.8, 0.6, [c2, '#CFE7F2', '#F7C4D4', '#E6DEFF'][(i * 7) % 4]))}</> } }),
        box([80, 59, 11], [7, 3, 9], { c: c2, soft: 1.4 }),
        box([118, 59, 16], [19, 40, 34], { c: '#FFFFFF', soft: 1.6, on: { front: (w) => <>{[0, 1].map((i) => <g key={i}><circle cx={w / 2} cy={11 + i * 17} r={7} fill="#3A3F6E" /><circle className="twinkle" style={{ animationDelay: `${i * 0.6}s` }} cx={w / 2} cy={11 + i * 17} r={5.4} fill="none" stroke={i ? c2 : '#8FD0F7'} strokeWidth={2} /></g>)}</> } }),
      ];
    },
  },
  'cadeira-gamer': {
    // cadeira gamer com almofadinha de pescoço
    dim: [62, 122, 60],
    round: 24,
    make: (c1, c2) => [
      ...[[8, 12], [54, 12], [4, 42], [58, 42], [31, 4]].map(([x, z]) => line3([[31, 10, 30], [x, 5, z]], '#D9DCE6', 4.4)),
      ...[[8, 12], [54, 12], [4, 42], [58, 42], [31, 4]].map(([x, z]) => lathe([x, 0, z], [[2.6, 0], [3.2, 3], [2.6, 5]], { c: '#4A4560' })),
      cyl([31, 8, 30], 3.4, 22, { c: '#9AA0B4' }),
      box([13, 46, 44], [36, 70, 10], { c: c1, soft: 5, on: { front: (w, h) => <>{R(9, 6, w - 18, h - 12, 5, '#FFFFFF')}{R(0, 14, 5, 30, 2.4, c2)}{R(w - 5, 14, 5, 30, 2.4, c2)}</> } }),
      ...[14, 38].map((x) => bb([x + 5, 114, 47], [10, 14, 6], <path d="M-7 2 L-5 -11 Q0 -13 3 -6 L7 2Z" fill={c1} stroke={c1} strokeWidth={2} strokeLinejoin="round" />)),
      box([9, 30, 10], [44, 14, 40], { c: c1, soft: 5, on: { top: (w, h) => R(9, 5, w - 18, h - 10, 5, '#FFFFFF') } }),
      ...[4, 50].map((x) => box([x, 44, 20], [8, 14, 6], { c: '#D9DCE6' })),
      ...[2, 48].map((x) => box([x, 57, 12], [12, 5, 26], { c: c2, soft: 2 })),
      box([19, 94, 39], [24, 12, 7], { c: c2, soft: 3 }),
    ],
  },
  fliperama: {
    // fliperama
    dim: [62, 158, 60],
    make: (c1, c2) => {
      const prof: P2[] = [[4, 0], [58, 0], [58, 152], [14, 152], [10, 132], [26, 126], [30, 84], [4, 74], [4, 62], [10, 58]];
      return [
        ext('x', prof, 0, 5, { c: c2, cap: c2 }),
        box([5, 0, 10], [52, 58, 46], { c: c1, on: { front: (w) => <>{R(w / 2 - 12, 16, 24, 26, 2.4, dk(c1, 0.2))}{R(w / 2 - 6, 22, 4, 8, 1, '#FFE27A')}{R(w / 2 + 2, 22, 4, 8, 1, '#FFE27A')}</> } }),
        box([5, 58, 5], [52, 14, 40], { c: dk(c1, 0.12), top: '#3A3F6E' }),
        lathe([18, 72, 16], [[3, 0], [1.6, 2], [1.6, 8]], { c: '#D9DCE6' }),
        lathe([18, 80, 16], [[2, 0], [4, 3], [3, 7]], { c: '#F06E7E' }),
        ...[34, 42, 50].map((x, i) => cyl([x, 72, 16 + (i % 2) * 5], 3, 2, { c: ['#FFE27A', '#6CC08B', '#8FD0F7'][i] })),
        box([5, 72, 28], [52, 56, 28], { c: '#3A3F6E', on: { front: (w, h) => <>{R(3, 6, w - 6, h - 14, 3, '#8FD0F7')}{Array.from({ length: 5 }, (_, i) => R(8 + i * 8, 12, 5, 4, 1, FESTA[i]))}{Array.from({ length: 5 }, (_, i) => R(8 + i * 8, 19, 5, 4, 1, FESTA[(i + 2) % 6]))}{R(w / 2 - 6, h - 17, 12, 3, 1, '#FFFFFF')}<circle cx={w * 0.6} cy={h * 0.56} r={2.2} fill="#FFFFFF" /><path d={`M7 ${h * 0.5} L${w * 0.34} 9`} stroke="#FFFFFF" strokeWidth={3} opacity={0.35} strokeLinecap="round" /></> } }),
        box([5, 130, 12], [52, 22, 44], { c: '#FFE27A', on: { front: (w, h) => <>{R(3, 3, w - 6, h - 6, 2, '#F06E7E')}<text x={w / 2} y={h / 2 + 4.4} textAnchor="middle" fontSize={11.5} fontWeight={900} fontFamily="Nunito, sans-serif" fill="#FFFFFF" letterSpacing={0.8}>JOGAR</text></> } }),
        ext('x', prof, 57, 62, { c: c2, cap: lt(c2, 0.06) }),
      ];
    },
  },
  'puff-pera': {
    // puff macio
    dim: [84, 64, 78],
    round: 36,
    make: (c1, c2) => [
      raw([4, 0, 4, 80, 64, 74], (v) => { const [x, y] = v.p(42, 0, 39); return (
        <g transform={`translate(${x} ${y})`}>
          <path d="M-40 4 C-48 -16 -34 -24 -26 -40 C-20 -56 14 -58 20 -42 C26 -26 46 -18 42 2 C40 15 -36 16 -40 4Z" fill={c1} />
          <path d="M20 -42 C26 -26 46 -18 42 2 C41 10 18 13 4 13 C26 4 24 -20 20 -42Z" fill={dk(c1, 0.14)} />
          <path d="M-26 -40 C-24 -32 8 -30 20 -42 C10 -58 -20 -56 -26 -40Z" fill={lt(c1, 0.2)} />
          <path d="M-22 -34 Q-26 -14 -20 8 M8 -34 Q14 -12 8 12" stroke={dk(c1, 0.14)} strokeWidth={1.8} fill="none" strokeLinecap="round" />
          <path d="M-4 -52 q-4 -6 0 -9 q5 2 3 9Z" fill={c2} />
          <g transform="translate(-8 -12)"><Heart s={1.3} c={c2} /></g>
        </g>
      ); }),
    ],
  },
  'estante-jogos': {
    // estante baixa com videogame, jogos, controle e bichinho
    dim: [118, 96, 38],
    make: (c1, c2) => [
      ...legs(2, 2, 114, 34, 8, WALNUT, 6, 1),
      box([4, 8, 34], [110, 70, 4], { c: dk(c1, 0.18) }),
      ...[0, 57, 114].map((x) => box([x, 8, 0], [4, 70, 38], { c: c1 })),
      ...[8, 42].map((y) => box([4, y, 1], [110, 4, 35], { c: c1, front: lt(c1, 0.12) })),
      box([-1, 76, -1], [120, 5, 40], { c: c1, front: lt(c1, 0.14) }),
      ...books([8, 46, 8], [[4, 22, '#6CC08B'], [4, 22, '#5AB0DE'], [4, 22, '#F06E7E'], [4, 22, '#6CC08B'], [4, 22, GOLD], [4, 22, '#5AB0DE'], [4, 22, '#B399F0']], 14),
      box([68, 46, 8], [36, 8, 22], { c: '#FFFFFF', soft: 1.4, on: { front: (w) => <>{R(4, 3, 14, 2, 1, '#C3C7D4')}<circle cx={w - 7} cy={4} r={1.8} fill={c2} /></> } }),
      bb([86, 54, 16], [26, 14, 8], <><path d="M-12 0 C-14 -8 -9 -12 -4 -10 H4 C9 -12 14 -8 12 0 C10 4 6 -2 4 -3 H-4 C-6 -2 -10 4 -12 0Z" fill={c2} /><path d="M-7 -7.6 v4 M-9 -5.6 h4" stroke="#FFFFFF" strokeWidth={1.6} /><circle cx={5} cy={-6.6} r={1.2} fill="#FFFFFF" /><circle cx={8} cy={-4.6} r={1.2} fill="#FFFFFF" /></>),
      ...[8, 66].map((x, i) => box([x, 12, 4], [46, 26, 28], { c: i ? c2 : '#8FD0F7', soft: 2, on: { front: (w, h) => <>{R(w / 2 - 7, 6, 14, 4, 2, dk(i ? c2 : '#8FD0F7', 0.25))}<path transform={`translate(${w / 2} ${h - 8})`} d={star(4)} fill="#FFFFFF" opacity={0.8} /></> } })),
      ...plantinha([18, 81, 18], 0.9, '#FFFFFF'),
      box([50, 81, 12], [20, 14, 16], { c: '#FFE27A', on: { front: () => <text x={10} y={11.6} textAnchor="middle" fontSize={12} fontWeight={900} fontFamily="Nunito, sans-serif" fill="#C98A2B">?</text> } }),
      lathe([96, 81, 18], [[8, 0], [9, 5], [6, 9]], { c: '#7CC777', top: '#7CC777' }),
      bb([96, 88, 16], [16, 10, 6], <><circle cx={-4} cy={-2} r={3} fill="#7CC777" /><circle cx={4} cy={-2} r={3} fill="#7CC777" /><circle cx={-4} cy={-2.4} r={1.2} fill="#33294A" /><circle cx={4} cy={-2.4} r={1.2} fill="#33294A" /></>),
    ],
  },
  'luz-nuvem': {
    // luminária de nuvem e raio (luz de parede)
    dim: [74, 54, 4],
    place: 'parede',
    make: (c1, c2) => [wb([37, 26, 2], [70, 48, 3], <g className="lamp-glow"><path d="M-22 10 A12 12 0 0 1 -20 -13 A17 17 0 0 1 12 -18 A14 14 0 0 1 22 10Z" fill="#FFFFFF" fillOpacity={0.55} stroke={c1} strokeOpacity={0.22} strokeWidth={9} strokeLinejoin="round" /><path d="M-22 10 A12 12 0 0 1 -20 -13 A17 17 0 0 1 12 -18 A14 14 0 0 1 22 10Z" fill="none" stroke={c1} strokeWidth={3.4} strokeLinejoin="round" /><path d="M3 8 L-4 18 H3 L-2 27" fill="none" stroke={c2} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" /></g>)],
  },
  'quadro-controle': {
    dim: [58, 46, 4],
    place: 'parede',
    make: (c1, c2) => [box([0, 0, 0], [58, 46, 4], { c: '#FFFFFF', on: { front: (w, h) => <>{R(3, 3, w - 6, h - 6, 1, c1)}<g transform={`translate(${w / 2} ${h / 2 + 2}) scale(1.35)`}><path d="M-12 4 C-14 -6 -9 -9 -4 -7 H4 C9 -9 14 -6 12 4 C10 8 6 2 4 1 H-4 C-6 2 -10 8 -12 4Z" fill="#FFFFFF" /><path d="M-7 -4.6 v4 M-9 -2.6 h4" stroke={c2} strokeWidth={1.7} /><circle cx={5} cy={-3.6} r={1.3} fill={c2} /><circle cx={8} cy={-1.4} r={1.3} fill={GOLD} /></g></> } })],
  },
  'tapete-pixel': {
    // tapete de coração em pixel
    dim: [170, 0, 118],
    place: 'tapete',
    make: (c1, c2) => rug(170, 118, c1, null, (w, d) => {
      const H = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
      return (
        <>
          <rect x={7} y={7} width={w - 14} height={d - 14} rx={3} fill={lt(c1, 0.28)} />
          {H.flatMap((r, y) => [...r].map((ch, x) => (ch === 'x' ? <rect key={`${x}-${y}`} x={w / 2 - 31.5 + x * 9} y={d / 2 - 42 + y * 14} width={9.3} height={14.3} fill={x < 2 && y < 2 ? '#FFFFFF' : c2} /> : null)))}
          {[[20, 24], [20, 80], [w - 29, 24], [w - 29, 80]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width={9} height={14} fill="#8FD0F7" />)}
        </>
      );
    }),
  },
};

/* ======================= BIBLIOTECA ======================= */
const BC = ['#B9544A', '#3F6E8C', '#D9A94A', '#5E8C61', '#8A5A7C', '#C9764A', '#4A5A8A'];
const row = (at: P3, w: number, seed: number, h = 26, d = 16): Prim[] => {
  const out: [number, number, string][] = [];
  let x = 0;
  for (let i = 0; x < w - 5; i++) { const bw = 4 + ((seed * 3 + i * 5) % 4); if (x + bw > w) break; out.push([bw, h - ((seed + i * 7) % 6), BC[(seed + i * 3) % 7]]); x += bw + 0.4; }
  return books(at, out, d);
};
const BIBLIO: Record<string, Piece3> = {
  'estante-biblioteca': {
    // estante alta de biblioteca com escada
    dim: [132, 190, 40],
    make: (c1, c2) => {
      const ys = [44, 78, 112, 146];
      return [
        box([0, 0, 2], [132, 40, 38], { c: c1, on: { front: (_w, h) => <>{[0, 1, 2, 3].map((i) => <Door key={i} x={4 + i * 31.4} y={4} w={30} h={h - 8} c={lt(c1, 0.08)} knob={c2} k={i % 2 ? 'l' : 'r'} />)}</> } }),
        box([-1, 39, 0], [134, 5, 40], { c: lt(c1, 0.1) }),
        box([5, 44, 36], [122, 136, 4], { c: dk(c1, 0.28) }),
        ...[0, 127].map((x) => box([x, 44, 14], [5, 136, 26], { c: c1 })),
        box([63.5, 44, 13], [5, 136, 3], { c: c1 }),
        ...ys.slice(1).map((y) => box([5, y - 4, 15], [122, 4, 22], { c: c1, front: lt(c1, 0.1) })),
        box([-3, 178, 10], [138, 5, 30], { c: c1, front: lt(c1, 0.12) }),
        ext('z', [[-3, 183], [135, 183], [131, 189], [1, 189]], 12, 40, { c: c1, cap: lt(c1, 0.16) }),
        ...row([7, 44, 17], 54, 2), ...row([70, 44, 17], 34, 5), ...pile([106, 44, 18], [[19, BC[1]], [18, BC[2]], [17, BC[0]]], 5, 15),
        ...row([7, 78, 17], 30, 9), lathe([49, 78, 26], curve([[5, 0], [8, 7], [4, 15], [5, 18]], 3), { c: '#CFE7F2', top: '#8FB8CC' }), ...row([70, 78, 17], 54, 11),
        ...row([7, 112, 17], 54, 4), retrato([72, 112, 20], GOLD, 20, 24), ...row([96, 112, 17], 28, 8),
        ...pile([8, 146, 18], [[24, BC[5]], [22, BC[3]]], 5, 15), ...plantinha([48, 146, 24], 0.86, '#FFF6E4'), ...row([70, 146, 17], 54, 13),
        // escada
        ...[84, 108].map((x) => line3([[x, 0, -6], [x, 170, 13]], OAK, 5)),
        ...[0, 1, 2, 3, 4, 5, 6].map((i) => line3([[84, 18 + i * 22, -4 + i * 2.4], [108, 18 + i * 22, -4 + i * 2.4]], dk(OAK, 0.14), 4.4)),
      ];
    },
  },
  bergere: {
    // poltrona de leitura de orelha alta, botões e livro no assento
    dim: [84, 108, 72],
    make: (c1, c2) => [
      ...[[8, 6], [70, 6], [8, 60], [70, 60]].map(([x, z]) => lathe([x + 3, 0, z + 3], [[2.4, 0], [4.4, 12]], { c: WALNUT })),
      ext('z', [[8, 14], [76, 14], [76, 86], ...arc(66, 88, 10, 0, 90, 4), ...arc(42, 98, 14, 60, 120, 5), ...arc(18, 88, 10, 90, 180, 4)], 54, 68, { c: c1, cap: lt(c1, 0.05), capArt: <>{[[26, 84], [42, 90], [58, 84], [34, 70], [50, 70], [26, 58], [42, 58], [58, 58]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={-y} r={1.8} fill={dk(c1, 0.2)} />)}<path d="M26 -84 L34 -70 L42 -90 L50 -70 L58 -84 M26 -58 L34 -70 L42 -58 L50 -70 L58 -58" stroke={dk(c1, 0.1)} strokeWidth={1.2} fill="none" /></> }),
      box([4, 12, 4], [76, 18, 52], { c: c1, soft: 3 }),
      box([17, 29, 3], [50, 12, 50], { c: lt(c1, 0.12), soft: 5 }),
      ...[2, 66].map((x) => ext('x', [[4, 28], [58, 28], [66, 92], [56, 92], [48, 60], [38, 54], [10, 54], ...arc(9, 48, 7, 90, 250, 6)], x, x + 16, { c: c1, cap: dk(c1, 0.16) })),
      almofada([28, 40, 34], 28, 22, c2, 10),
      box([32, 41, 8], [24, 3.4, 18], { c: '#B9544A', side: CREAM }),
    ],
  },
  globo: {
    // globo terrestre de chão
    dim: [58, 96, 58],
    round: 22,
    make: (c1) => [
      ...[[10, 12], [48, 12], [29, 50]].map(([x, z]) => line3([[29, 34, 29], [x, 0, z]], c1, 5)),
      line3([[29, 26, 29], [29, 44, 29]], c1, 6),
      raw([4, 42, 4, 54, 96, 54], (v) => { const [x, y] = v.p(29, 68, 29); return (
        <g transform={`translate(${x} ${y})`}>
          <circle r={24} fill="#7FC3E6" />
          <path d="M-16 -14 Q-6 -20 0 -14 Q2 -8 -4 -6 Q-10 0 -6 6 Q-4 14 -10 16 Q-20 8 -18 -4Z M6 -18 Q18 -14 20 -4 Q14 -2 12 4 Q14 12 8 14 Q2 8 6 0 Q0 -6 6 -18Z" fill="#8FCB8A" />
          <path d="M10 -21.8 A24 24 0 0 1 10 21.8 Q22 0 10 -21.8Z" fill="#2F5C7A" opacity={0.2} />
          <path d="M-15 -11 A19 19 0 0 1 -6 -18" stroke="#FFFFFF" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.7} />
          <path d="M-14 -25 A28.5 28.5 0 1 0 17 23" stroke={GOLD} strokeWidth={3.6} fill="none" strokeLinecap="round" />
          <circle cx={-10} cy={-23} r={2.6} fill={dk(GOLD, 0.1)} /><circle cx={11} cy={23} r={2.6} fill={dk(GOLD, 0.1)} />
        </g>
      ); }),
    ],
  },
  'relogio-pe': {
    // relógio de pé com pêndulo
    dim: [46, 172, 32],
    make: (c1, c2) => [
      box([0, 0, 0], [46, 30, 32], { c: c1, on: { front: (w, h) => <>{R(6, 6, w - 12, h - 12, 3, dk(c1, 0.12))}{R(8, 8, w - 16, h - 17, 2, lt(c1, 0.08))}</> } }),
      box([5, 30, 3], [36, 82, 26], { c: c1, on: { front: (w, h) => <>{R(5, 6, w - 10, h - 12, 3, '#5A3E3A')}<g transform={`translate(${w / 2} 9)`}><g className="room-pendulum"><path d={`M0 0 V${h - 34}`} stroke={GOLD} strokeWidth={1.8} strokeLinecap="round" /><circle cy={h - 31} r={5.6} fill={GOLD} /><circle cx={-1.5} cy={h - 32.8} r={1.7} fill="#FFFFFF" opacity={0.6} /></g></g><path d={`M9 ${h * 0.4} L${w * 0.5} 10`} stroke="#FFFFFF" strokeWidth={3} opacity={0.22} strokeLinecap="round" /></> } }),
      box([0, 112, 0], [46, 40, 32], { c: c1, on: { front: (w, h) => <><circle cx={w / 2} cy={h / 2} r={16} fill={GOLD} /><circle cx={w / 2} cy={h / 2} r={13.4} fill="#FFFDF6" />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -11.6 V-9.4" transform={`translate(${w / 2} ${h / 2}) rotate(${i * 30})`} stroke="#5A3E3A" strokeWidth={1.5} strokeLinecap="round" />)}<path d={`M${w / 2} ${h / 2} l-4 -5 M${w / 2} ${h / 2} l2 -8.6`} stroke="#5A3E3A" strokeWidth={2} strokeLinecap="round" /></> } }),
      ext('z', [[-2, 152], [48, 152], [48, 156], [36, 162], [23, 170], [10, 162], [-2, 156]], -1, 32, { c: c1, cap: lt(c1, 0.12), capArt: <circle cx={23} cy={-160} r={3} fill={c2} /> }),
    ],
  },
  'mesa-leitura': {
    // mesinha com luminária de banqueiro, livro aberto e óculos
    dim: [64, 82, 48],
    make: (c1, c2) => [
      ...legs(2, 2, 60, 44, 44, c1, 6, 1),
      box([4, 14, 4], [56, 4, 40], { c: dk(c1, 0.08) }),
      ...pile([12, 18, 12], [[34, BC[0]], [32, BC[1]], [30, BC[2]]], 5, 20),
      box([0, 44, 0], [64, 6, 48], { c: c1, top: lt(c1, 0.22) }),
      lathe([46, 50, 34], [[8, 0], [6, 3], [2, 4]], { c: GOLD }),
      line3([[46, 53, 34], [46, 74, 34]], GOLD, 3),
      box([30, 70, 26], [32, 10, 16], { c: c2, soft: 4 }),
      raw([22, 50, 20, 70, 70, 48], (v) => { const [x, y] = v.p(46, 58, 30); return <ellipse className="lamp-glow" cx={x} cy={y} rx={22} ry={12} fill="#FFE9A8" opacity={0.35} />; }),
      box([8, 50, 8], [30, 2.6, 20], { c: '#8A5A38', top: '#FFFDF5', on: { top: (w, h) => <>{R(w / 2 - 0.7, 0, 1.4, h, 0, '#D9CFB8')}{[0, 1, 2, 3].map((k) => <path key={k} d={`M3 ${4 + k * 4} H${w / 2 - 3} M${w / 2 + 3} ${4 + k * 4} H${w - 3}`} stroke="#B9B0A0" strokeWidth={1.1} />)}</> } }),
    ],
  },
  'quadro-mapa': {
    // mapa antigo emoldurado
    dim: [92, 58, 5],
    place: 'parede',
    make: (c1) => [box([0, 0, 0], [92, 58, 5], { c: c1, on: { front: (w, h) => <>{R(4, 4, w - 8, h - 8, 1, '#F3E3BE')}<path d="M16 18 Q26 12 32 18 Q34 26 26 28 Q24 38 20 42 Q14 36 16 28Z M42 14 Q56 10 62 16 Q74 12 78 20 Q74 28 64 26 Q58 34 54 42 Q46 38 48 28 Q40 24 42 14Z M70 36 Q80 34 78 42 Q72 46 68 42Z" fill="#C9A45E" /><path d="M8 24 H84 M8 38 H84 M30 8 V50 M56 8 V50" stroke="#B98E4E" strokeWidth={0.8} opacity={0.6} /><path d="M24 26 Q40 40 60 22" stroke="#B9544A" strokeWidth={1.8} strokeDasharray="3 3" fill="none" /><path d="M58 19 l4 4 m0 -4 l-4 4" stroke="#B9544A" strokeWidth={2} /></> } })],
  },
  'tapete-persa': {
    dim: [194, 0, 118],
    place: 'tapete',
    make: (c1, c2) => rug(194, 118, c1, '#F3E3BE', (w, d) => (
      <>
        <rect x={6} y={6} width={w - 12} height={d - 12} fill="none" stroke="#F3E3BE" strokeWidth={2} />
        <rect x={11} y={11} width={w - 22} height={d - 22} fill={c2} />
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${18 + i * 12.2} 16 l4 4 l-4 4 l-4 -4Z M${18 + i * 12.2} ${d - 24} l4 4 l-4 4 l-4 -4Z`} fill="#F3E3BE" />)}
        <rect x={24} y={28} width={w - 48} height={d - 56} fill={c1} stroke="#F3E3BE" strokeWidth={2} />
        <path d={`M${w / 2} 32 Q${w / 2 + 40} ${d / 2 - 8} ${w / 2 + 52} ${d / 2} Q${w / 2 + 40} ${d / 2 + 8} ${w / 2} ${d - 32} Q${w / 2 - 40} ${d / 2 + 8} ${w / 2 - 52} ${d / 2} Q${w / 2 - 40} ${d / 2 - 8} ${w / 2} 32Z`} fill={c2} stroke="#F3E3BE" strokeWidth={2} />
        <path d={`M${w / 2} 42 l22 ${d / 2 - 42} l-22 ${d / 2 - 42} l-22 -${d / 2 - 42}Z`} fill="#F3E3BE" /><circle cx={w / 2} cy={d / 2} r={7} fill={c1} />
        {[[34, 38], [w - 34, 38], [34, d - 38], [w - 34, d - 38]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={5} fill="#F3E3BE" />)}
      </>
    )),
  },
};

/* ======================= COZINHA DA ROÇA ======================= */
const COZINHA: Record<string, Piece3> = {
  'fogao-lenha': {
    // fogão a lenha de tijolinho, com panela de barro, bule e lenha embaixo
    dim: [118, 168, 56],
    make: (c1, c2) => [
      box([84, 58, 36], [20, 110, 18], { c: '#5A566C' }),
      box([82, 104, 34], [24, 5, 22], { c: '#6F6A82' }),
      box([0, 0, 2], [118, 54, 52], { c: c1, on: { front: (w, h) => <><Tijolos w={w} h={h} c={c1} /><path d={`M12 ${h} V28 Q12 14 32 14 Q52 14 52 28 V${h}Z`} fill={lt(c1, 0.4)} /><path d={`M17 ${h} V29 Q17 19 32 19 Q47 19 47 29 V${h}Z`} fill="#3B2A34" /><g transform={`translate(32 ${h - 5})`}><Fogo s={0.62} /></g>{R(20, h - 7, 24, 6, 3, '#8A5A38')}{R(64, 18, 40, 30, 3, '#4A4560')}{R(68, 22, 32, 22, 2, '#5F5A74')}{R(78, 31, 12, 3, 1.5, GOLD)}</> } }),
      box([-2, 54, 0], [122, 6, 56], { c: '#5F5A74', on: { top: () => <>{[[24, 27], [58, 27]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r={14} fill="#4A4560" /><circle cx={x} cy={y} r={9} fill="none" stroke="#6F6A82" strokeWidth={2} /></g>)}</> } }),
      lathe([24, 60, 28], curve([[12, 0], [16, 5], [16, 12], [13, 17]], 3), { c: '#B9643F', top: '#8A4A2E' }),
      lathe([24, 77, 28], [[13.5, 0], [10, 4], [3, 6]], { c: '#C97A52' }),
      line3([[24, 83, 28], [24, 86, 28]], '#8A4A2E', 5),
      lathe([58, 60, 28], [[11, 0], [11, 3], [7, 20], [6, 22]], { c: c2, top: lt(c2, 0.3) }),
      bb([58, 60, 26], [36, 26, 6], <><path d="M9 -8 L18 -18" stroke={c2} strokeWidth={4} strokeLinecap="round" /><path d="M-8 -17 Q-19 -14 -10 -3" stroke={dk(c2, 0.25)} strokeWidth={3} fill="none" strokeLinecap="round" /></>),
    ],
  },
  'armario-louca': {
    // cristaleira com louça
    dim: [104, 168, 40],
    make: (c1, c2) => [
      ...legs(2, 2, 100, 36, 7, WALNUT, 7, 1),
      box([0, 7, 0], [104, 56, 40], { c: c1, on: { front: (w, h) => <>{[0, 1].map((k) => <Draw key={k} x={4 + k * (w / 2 - 2)} y={4} w={w / 2 - 6} h={14} c={lt(c1, 0.08)} knob={c2} />)}<Door x={4} y={20} w={w / 2 - 6} h={h - 24} c={lt(c1, 0.08)} knob={c2} /><Door x={w / 2 + 2} y={20} w={w / 2 - 6} h={h - 24} c={lt(c1, 0.08)} knob={c2} k="l" /></> } }),
      box([-2, 63, -1], [108, 5, 42], { c: OAK, top: lt(OAK, 0.24) }),
      box([4, 68, 34], [96, 88, 5], { c: dk(c1, 0.13) }),
      ...[0, 100].map((x) => box([x, 68, 14], [4, 88, 26], { c: c1 })),
      ...[98, 128].map((y) => box([4, y, 16], [96, 4, 20], { c: c1, front: lt(c1, 0.12) })),
      ext('z', [[-3, 156], [107, 156], [107, 162], [80, 164], [52, 168], [24, 164], [-3, 162]], 11, 40, { c: c1, cap: lt(c1, 0.14) }),
      // louça
      ...[14, 34, 54, 74].map((x, i) => panel('front', [x, 132, 33], [18, 18, 0], (w) => <><circle cx={w / 2} cy={9} r={8.6} fill="#FFFFFF" /><circle cx={w / 2} cy={9} r={6} fill="none" stroke={i % 2 ? c2 : '#8FC7DB'} strokeWidth={1.8} /></>)),
      ...[16, 30, 44].map((x, i) => lathe([x, 102, 24], [[4, 0], [5.6, 9]], { c: ['#8FC7DB', '#F7B4C6', '#F2C46B'][i], top: dk('#FFFFFF', 0.12) })),
      lathe([72, 102, 24], curve([[7, 0], [10, 6], [7, 13], [3, 16]], 3), { c: '#FFFFFF', top: c2 }),
      bb([72, 102, 22], [30, 14, 4], <><path d="M9 -4 L15 -12" stroke="#FFFFFF" strokeWidth={3.4} strokeLinecap="round" /><path d="M-9 -11 Q-16 -8 -9 -3" stroke="#FFFFFF" strokeWidth={2.6} fill="none" /></>),
      ...plantinha([90, 102, 24], 0.62),
      ...[18, 32].map((x) => lathe([x, 68, 22], [[6, 0], [6, 13]], { c: '#DDF1FA', top: '#B97F45' })),
      box([44, 68, 14], [26, 14, 14], { c: OAK_DK, on: { front: (w, h) => <Grain w={w} h={h} c={OAK_DK} n={2} /> } }),
      ...tulipas([86, 68, 22], '#F28CA4', '#FFFFFF', 0.82),
    ],
  },
  'ilha-cozinha': {
    // ilha de madeira com fruteira, tábua e pano
    dim: [120, 82, 60],
    make: (c1, c2) => [
      ...legs(3, 3, 114, 54, 56, c1, 8, 0),
      box([5, 14, 5], [110, 4, 50], { c: lt(c1, 0.05) }),
      box([14, 18, 12], [38, 22, 34], { c: '#D8A765', soft: 3, on: { front: (w) => <>{[0, 1, 2].map((k) => <path key={k} d={`M4 ${7 + k * 5.4} H${w - 4}`} stroke={dk('#D8A765', 0.16)} strokeWidth={1.6} strokeDasharray="4 3" />)}</> } }),
      ...[70, 90].map((x, i) => lathe([x, 18, 30], [[8, 0], [9.4, 14]], { c: i ? '#8FC7DB' : '#FFFFFF', top: '#4A4560' })),
      box([3, 44, 3], [114, 12, 54], { c: c1, on: { front: () => <>{[0, 1, 2].map((k) => <Draw key={k} x={5 + k * 35} y={1.5} w={33} h={9} c={lt(c1, 0.08)} knob={c2} bar />)}</> } }),
      box([0, 56, 0], [120, 7, 60], { c: OAK, top: lt(OAK, 0.26), on: { top: (w, h) => <Grain w={w} h={h} c={lt(OAK, 0.26)} n={5} /> } }),
      lathe([30, 63, 32], [[8, 0], [18, 9]], { c: '#FFFFFF', top: '#E6DFE8' }),
      raw([14, 72, 16, 48, 82, 46], (v) => { const [x, y] = v.p(30, 72, 32); return <g transform={`translate(${x} ${y})`}>{[[-9, -3, '#F06E5E'], [0, -6, '#F2C14E'], [9, -3, '#7CC777'], [-3, 1, '#F5914B'], [6, 2, '#F06E5E']].map(([a, b, c]) => <g key={`${a}`}><circle cx={a as number} cy={b as number} r={6} fill={c as string} /><path d={`M${a} ${(b as number) - 5} l1.6 -3`} stroke={LEAF_DK} strokeWidth={1.4} /></g>)}</g>; }),
      box([66, 63, 12], [38, 3, 24], { c: dk(OAK, 0.18), soft: 1 }),
      box([72, 66, 18], [20, 10, 12], { c: '#E3A95E', soft: 4, on: { top: (_w, h) => <>{[4, 9, 14].map((x) => <path key={x} d={`M${x} 2 l3 ${h - 4}`} stroke="#FFF1D2" strokeWidth={1.8} strokeLinecap="round" />)}</> } }),
    ],
  },
  'panelas-parede': {
    // panelas de cobre penduradas
    dim: [112, 58, 14],
    place: 'parede',
    make: (c1, c2) => [
      box([0, 50, 0], [112, 5, 14], { c: c1, top: lt(c1, 0.25) }),
      ...([[16, 10, 0], [42, 8, 1], [68, 11, 0], [94, 8, 2]] as [number, number, number][]).map(([x, r, k]) => wb([x, 50, 3], [26, 1, 4], <><path d="M0 0 V5" stroke="#6F6A82" strokeWidth={2} />{R(-1.6, 4, 3.2, 18, 1.6, dk(c2, 0.25))}<circle cy={22 + r} r={r} fill={c2} /><circle cy={22 + r} r={r * 0.72} fill={k === 1 ? '#4A4560' : lt(c2, 0.22)} /><path d={`M${-r * 0.5} ${22 + r * 0.7} A${r * 0.6} ${r * 0.6} 0 0 1 0 ${22 + r * 0.45}`} stroke="#FFFFFF" strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.8} /></>)),
      ...plantinha([20, 55, 7], 0.55),
      lathe([92, 55, 7], [[4, 0], [4, 8]], { c: '#DDF1FA', top: '#D9A94A' }),
    ],
  },
  'cesta-flores-parede': {
    // cestinho de lavandas
    dim: [44, 58, 12],
    place: 'parede',
    make: (c1, c2) => [
      wb([22, 22, 8], [44, 40, 5], <>{[-14, -7, 0, 7, 14].map((a) => <g key={a} transform={`rotate(${a * 1.6})`}><path d="M0 4 V-18" stroke={LEAF} strokeWidth={1.8} />{[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={k % 2 ? 1.8 : -1.8} cy={-16 - k * 3.4} r={2.4} fill={c2} />)}</g>)}</>),
      ext('z', [[9, 0], [35, 0], [42, 24], [2, 24]], 0, 10, { c: c1, capArt: <>{[6, 12, 18].map((y) => <path key={y} d={`M${9 - y * 0.24} ${-y} H${35 + y * 0.24}`} stroke={dk(c1, 0.18)} strokeWidth={1.6} strokeDasharray="4 2.6" />)}</> }),
      line3([[4, 24, 9], [22, 56, 10], [40, 24, 9]], dk(c1, 0.15), 2.4),
    ],
  },
  'tapete-listrado': {
    dim: [178, 0, 96],
    place: 'tapete',
    make: (c1, c2) => rug(178, 96, '#FFF6E4', '#EBDCC0', (w) => <>{[8, 24, 40, 56, 72].map((y, i) => R(0, y, w, 9, 0, i % 2 ? c2 : c1))}{[20, 52].map((y) => <path key={y} d={`M0 ${y} H${w}`} stroke={c1} strokeWidth={1.6} strokeDasharray="6 4" />)}</>),
  },
};

/* ======================= ANIVERSÁRIO ======================= */
const Balao = ({ x, y, r, c }: { x: number; y: number; r: number; c: string }) => <g transform={`translate(${x} ${y})`}><ellipse rx={r} ry={r * 1.14} fill={c} /><path d={`M${r * 0.3} ${-r * 1.08} A${r} ${r * 1.14} 0 0 1 ${r * 0.2} ${r * 1.1} Q${r * 0.9} 0 ${r * 0.3} ${-r * 1.08}Z`} fill={dk(c, 0.12)} /><ellipse cx={-r * 0.36} cy={-r * 0.46} rx={r * 0.2} ry={r * 0.3} fill="#FFFFFF" opacity={0.7} transform={`rotate(24 ${-r * 0.36} ${-r * 0.46})`} /></g>;
const ANIVER: Record<string, Piece3> = {
  'mesa-bolo': {
    // mesa do bolo: toalha com laços, bolo de três andares, docinhos e chapeuzinho
    dim: [136, 128, 60],
    make: (c1, c2) => [
      box([0, 0, 0], [136, 52, 60], { c: c1, soft: 2, on: { front: (w, h) => <>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${8 + i * 15} 16 V${h - 2}`} stroke={dk(c1, 0.09)} strokeWidth={2} />)}{[0, 1, 2, 3].map((i) => <g key={i}><path d={`M${i * (w / 4)} 2 Q${(i + 0.5) * (w / 4)} 26 ${(i + 1) * (w / 4)} 2Z`} fill="#FFFFFF" /><path d={`M${i * (w / 4)} 2 Q${(i + 0.5) * (w / 4)} 20 ${(i + 1) * (w / 4)} 2`} stroke={c2} strokeWidth={1.8} fill="none" /></g>)}{[1, 2, 3].map((i) => <g key={i} transform={`translate(${i * (w / 4)} 5)`}><path d="M0 0 C-10 1 -10 -8 -5 -7 L0 0 L5 -7 C10 -8 10 1 0 0Z M0 0 L-4 9 M0 0 L4 9" fill={c2} stroke={c2} strokeWidth={1.6} /></g>)}</> } }),
      lathe([68, 52, 32], [[14, 0], [4, 4], [4, 8], [22, 10]], { c: '#FFFFFF' }),
      ...([[20, 62, 17, c2], [14.5, 79, 15, '#FFFFFF'], [9, 94, 13, c1]] as [number, number, number, string][]).flatMap(([r, y, h, c]) => [
        lathe([68, y, 32], [[r, 0], [r, h]], { c, top: '#FFF6F9' }),
        raw([68 - r, y + h - 0.3, 32 - r, 68 + r, y + h, 32 + r], (v) => { const [x, yy] = v.p(68, y + h, 32); const n = Math.round(r / 2.6); return <path d={`M${x - r} ${yy} ${Array.from({ length: n }, (_, i) => { const a0 = Math.PI - (i / n) * Math.PI; const a1 = Math.PI - ((i + 1) / n) * Math.PI; const m = (a0 + a1) / 2; return `Q${(x + Math.cos(m) * r).toFixed(1)} ${(yy + Math.sin(m) * r * KE + 10).toFixed(1)} ${(x + Math.cos(a1) * r).toFixed(1)} ${(yy + Math.sin(a1) * r * KE).toFixed(1)}`; }).join('')} A${r} ${r * KE} 0 0 0 ${x - r} ${yy}Z`} fill="#FFF6F9" />; }),
      ]),
      ...vela([68, 107, 32], 9, GOLD, 2),
      ...[18, 32, 104, 118].map((x, i) => lathe([x, 52, 18 + (i % 2) * 14], [[5, 0], [7, 7]], { c: FESTA[i], top: '#8A5A38' })),
      ...[18, 32, 104, 118].map((x, i) => bb([x, 59, 18 + (i % 2) * 14], [13, 9, 5], <><path d="M-6 0 Q-7 -6 0 -9 Q7 -6 6 0 Q0 3 -6 0Z" fill="#FFF1F5" /><circle cy={-8} r={1.8} fill="#F06E7E" /></>)),
    ],
  },
  'mesa-doces': {
    // mesa de docinhos: torre de brigadeiros, suqueira, pipoca listrada e copinhos
    dim: [130, 96, 62],
    make: (c1, c2) => [
      ...legs(5, 5, 120, 52, 40, '#FFFFFF', 7, 0),
      box([0, 34, 0], [130, 18, 62], { c: '#FFFFFF', soft: 2, on: { front: (w, h) => <>{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${(i * w) / 10} ${h - 5} a${w / 20} 8 0 0 0 ${w / 10} 0Z`} fill={i % 2 ? '#FFFFFF' : c1} />)}{R(0, 0, w, h - 5, 0, lt(c1, 0.35))}{R(0, h - 7, w, 2, 0, c2)}</>, side: (w, h) => R(0, 0, w, h, 0, dk(lt(c1, 0.35), 0.06)), top: (w, h) => R(0, 0, w, h, 0, lt(c1, 0.62)) } }),
      // torre de docinhos em dois andares
      lathe([40, 52, 34], [[13, 0], [4, 3], [4, 6], [23, 8], [23, 10]], { c: '#FFFFFF' }),
      ...[-16, -8, 0, 8, 16].map((x, i) => lathe([40 + x, 62, 34 - Math.sqrt(300 - x * x) * 0.6], [[3.2, 0], [4.6, 3], [4.4, 6], [2.4, 8.4]], { c: ['#8A5238', '#FFF1D9', '#F48FB0'][i % 3], shine: 0.5 })),
      lathe([40, 62, 34], [[3.4, 0], [3.4, 13], [14, 15], [14, 17]], { c: '#FFFFFF' }),
      ...[-8.5, 0, 8.5].map((x, i) => lathe([40 + x, 79, 28 + Math.abs(x) * 0.3], [[3, 0], [4.4, 3], [4.2, 6], [2.2, 8.2]], { c: ['#FFF1D9', '#8A5238', '#FFF1D9'][i], shine: 0.5 })),
      // suqueira de vidro com torneirinha
      lathe([82, 52, 38], [[10, 0], [10, 6]], { c: c2 }),
      lathe([82, 58, 38], [[11, 0], [12.5, 3], [12.5, 19]], { c: '#FFB37A', top: '#FFD2A8' }),
      lathe([82, 77, 38], [[12.5, 0], [12.5, 4], [10, 7]], { c: '#E9F6FB', top: '#F7FCFE' }),
      lathe([82, 84, 38], [[11, 0], [9, 3.4], [2.4, 4], [2.4, 7]], { c: c2 }),
      bb([82, 58, 24], [8, 8, 2], <>{R(-2.4, -6, 4.8, 3.4, 1.2, '#A9B2C4')}{R(-1.2, -3.4, 2.4, 3, 0.8, '#8D97AC')}</>),
      // pipoca
      ...[106, 119].map((x, i) => bb([x, 52, 22 + i * 12], [15, 24, 8], <g><path d="M-5 0 L-6.8 -15 H6.8 L5 0Z" fill="#FFFFFF" /><path d="M-5 0 L-6.8 -15 H-3.6 L-2.6 0Z M-1.1 0 L-1.4 -15 H1.4 L1.1 0Z M2.6 0 L3.6 -15 H6.8 L5 0Z" fill={i ? c2 : c1} />{([[-4.6, -16, 3], [0, -16.6, 3.4], [4.6, -16, 3], [-2.4, -19.4, 2.8], [2.6, -19.6, 2.8]] as [number, number, number][]).map(([a, b, r]) => <circle key={a} cx={a} cy={b} r={r} fill={a % 2 ? '#FFF6DC' : '#FFE9AE'} />)}</g>)),
      ...[66, 96].map((x, i) => lathe([x, 52, 12], [[3.4, 0], [4.4, 9]], { c: i ? c1 : c2, top: '#FFD2A8' })),
    ],
  },
  'arco-baloes': {
    // arco de balões inteiro, com um lado mais cheio no pé
    dim: [150, 178, 30],
    shadow: [4, 6, 60, 26],
    make: (c1, c2) => {
      const cs = [c1, c2, '#FFFFFF', GOLD, lt(c1, 0.35), '#8FD0F7'];
      const path = Array.from({ length: 36 }, (_, i) => { const a = Math.PI * (1.03 - (i / 35) * 1.06); return [75 + Math.cos(a) * 60, 30 + Math.sin(a) * 128] as P2; });
      return [bb([75, 0, 15], [146, 176, 20], (
        <>
          {path.flatMap(([x, y], i) => [0, 1].map((k) => { const s = (i * 7 + k * 3) % 5; const r = [13, 9, 15, 7, 11][s]; const o = k ? 8 : -7; return <Balao key={`${i}${k}`} x={x - 75 + o * (i < 18 ? 1 : 0.85) + ((i * 3) % 5)} y={-y + (k ? 5 : -5)} r={r * (1 - i * 0.009)} c={cs[(i * 7 + k * 2 + (i % 4)) % 6]} />; }))}
          {[[-54, -10, 14, 0], [-34, -9, 11, 3], [-66, -28, 10, 1], [-20, -7, 8, 4], [58, -9, 13, 1], [42, -7, 9, 5]].map(([x, y, r, c]) => <Balao key={x} x={x} y={y - 2} r={r} c={cs[c]} />)}
        </>
      ))];
    },
  },
  'baloes-chao': {
    // buquê de balões
    dim: [58, 134, 40],
    shadow: [20, 12, 38, 28],
    make: (c1, c2) => [
      ...gift([19, 0, 12], [20, 16, 18], c2, '#FFFFFF'),
      bb([29, 16, 20], [58, 118, 10], <>{[[-14, -78, 0], [14, -84, 1], [0, -102, 2], [-2, -66, 3], [20, -60, 4]].map(([x, y, i]) => <g key={i}><path d={`M0 0 Q${x * 0.2} ${y * 0.5} ${x} ${y + 15}`} stroke="#B9B0C4" strokeWidth={1.2} fill="none" /><Balao x={x} y={y} r={13} c={[c1, c2, GOLD, '#8FD0F7', '#FFFFFF'][i]} /></g>)}</>),
    ],
  },
  'cadeira-festa': {
    // cadeira branca com laço
    dim: [46, 92, 44],
    make: (c1, c2) => [
      ...(MOVEIS3.cadeira.make(c1, c2)),
      bb([23, 58, 36], [40, 34, 2], <><path d="M0 0 C-19 3 -20 -14 -10 -12 C-4 -11 -1 -5 0 0 C1 -5 4 -11 10 -12 C20 -14 19 3 0 0Z M0 0 L-10 20 L-3 16Z M0 0 L10 20 L3 16Z" fill={c2} /><circle r={3.6} fill={dk(c2, 0.14)} /></>),
    ],
  },
  'letreiro-festa': {
    // varal com PARABÉNS
    dim: [196, 46, 3],
    place: 'parede',
    make: (c1, c2) => {
      const T = 'PARABÉNS';
      return [
        line3(Array.from({ length: 17 }, (_, i) => [i * 12.25, 42 - Math.sin((i / 16) * Math.PI) * 14, 2] as P3), '#B9B0C4', 1.8),
        ...[...T].map((ch, i) => { const x = 14 + i * 24; const y = 42 - Math.sin((x / 196) * Math.PI) * 14; const c = [c1, c2, GOLD, '#8FD0F7'][i % 4]; return raw([x - 10, y - 26, 0, x + 10, y, 1], (v) => { const o = v.p(x, y, 0); const u = v.p(x + 1, y, 0); return <g transform={`matrix(${u[0] - o[0]} ${u[1] - o[1]} 0 1 ${o[0]} ${o[1]})`}><path d="M-10 0 H10 V20 L0 27 L-10 20Z" fill={c} stroke={c} strokeWidth={1} strokeLinejoin="round" /><text y={17.6} textAnchor="middle" fontSize={16} fontWeight={900} fontFamily="Nunito, sans-serif" fill="#FFFFFF">{ch}</text></g>; }); }),
      ];
    },
  },
  'leques-festa': {
    // rosetas de papel
    dim: [110, 60, 6],
    place: 'parede',
    make: (c1, c2) => ([[22, 30, 22, c1], [60, 36, 17, c2], [92, 24, 18, GOLD]] as [number, number, number, string][]).map(([x, y, r, c], i) => wb([x, y, 3 - i], [r * 2, 1, 3], <>{Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * 6.2832; const b = ((k + 1) / 16) * 6.2832; return <path key={k} d={`M0 0 L${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)} L${(Math.cos(b) * r).toFixed(1)} ${(Math.sin(b) * r).toFixed(1)}Z`} fill={k % 2 ? c : lt(c, 0.28)} />; })}<circle r={r * 0.26} fill="#FFFFFF" /></>)),
  },
  'tapete-confete': {
    dim: [150, 0, 150],
    place: 'tapete',
    make: (c1, c2) => rugRound(75, '#FFFDF8', <><circle r={79} fill="none" stroke={c1} strokeWidth={7} />{Array.from({ length: 30 }, (_, i) => { const a = i * 2.4; const r = 12 + ((i * 17) % 56); return <circle key={i} cx={(Math.cos(a) * r).toFixed(1)} cy={(Math.sin(a) * r).toFixed(1)} r={4 + (i % 3)} fill={[c1, c2, GOLD, '#8FD0F7', '#6CC08B'][i % 5]} />; })}</>),
  },
};

/* ======================= CANTINHO DAS PLANTAS ======================= */
const PLANTAS: Record<string, Piece3> = {
  'estante-plantas': {
    // estante em degraus cheia de vasinhos
    dim: [110, 130, 48],
    make: (c1, c2) => [
      ...[4, 100].map((x) => line3([[x, 96, 44], [x, 0, 44]], c1, 5)),
      ...[4, 100].map((x) => line3([[x, 96, 44], [x, 0, 4]], c1, 5)),
      box([0, 22, 6], [108, 4, 20], { c: c1, top: lt(c1, 0.24) }),
      box([0, 56, 18], [108, 4, 18], { c: c1, top: lt(c1, 0.24) }),
      box([0, 92, 32], [108, 4, 16], { c: c1, top: lt(c1, 0.24) }),
      ...plantinha([18, 26, 16], 1, c2),
      bb([50, 38, 15], [40, 26, 8], <><Monstera x={-2} y={0} a={-28} s={0.46} /><Monstera x={2} y={0} a={26} s={0.5} c={LEAF_LT} /></>),
      lathe([50, 26, 16], [[7, 0], [9, 13]], { c: '#FFFFFF', top: '#8A6A52' }),
      lathe([86, 26, 16], [[7, 0], [9, 11]], { c: '#C9764A', top: '#8A6A52' }),
      bb([86, 37, 16], [16, 22, 8], <><path d="M-6 0 Q-7 -18 0 -19 Q7 -18 6 0Z" fill="#6FBF77" /><path d="M-2.4 -1 V-16 M2.4 -1 V-16" stroke="#4E9A5E" strokeWidth={1.4} /><circle cy={-19} r={3} fill="#F28CA4" /></>),
      ...tulipas([20, 60, 26], '#F28CA4', '#8FC7DB', 0.9),
      ...plantinha([54, 60, 26], 0.94, '#C9764A'),
      lathe([88, 60, 26], [[7, 0], [8, 10]], { c: c2, top: '#8A6A52' }),
      bb([88, 70, 26], [34, 40, 8], <>{[-1, 1].map((s) => <g key={s}><path d={`M0 0 Q${s * 12} -8 ${s * 13} 12 Q${s * 15} 20 ${s * 12} 26`} stroke={LEAF_DK} strokeWidth={1.8} fill="none" />{[[6, -4], [11, 2], [13, 10], [13.6, 18], [12, 26]].map(([x, y], i) => <circle key={i} cx={s * x} cy={y} r={3.4} fill={i % 2 ? LEAF : LEAF_LT} />)}</g>)}<circle cy={-4} r={6} fill={LEAF} /></>),
      bb([30, 109, 40], [50, 34, 8], <>{[-60, -36, -12, 12, 36, 60].map((a, i) => <path key={a} d="M0 0 Q-5 -18 0 -34 Q5 -18 0 0Z" transform={`rotate(${a})`} fill={i % 2 ? LEAF_LT : LEAF} />)}</>),
      lathe([30, 96, 40], [[8, 0], [10, 13]], { c: '#FFFFFF', top: '#8A6A52' }),
      ...plantinha([76, 96, 40], 1.05, '#C9764A'),
    ],
  },
  'cadeira-suspensa': {
    // cadeira-ovo de vime com almofadas
    dim: [88, 156, 80],
    round: 34,
    make: (c1, c2) => [
      lathe([44, 0, 40], [[32, 0], [31, 4], [28, 5]], { c: dk(c1, 0.3), shine: 0 }),
      raw([4, 5, 4, 84, 156, 76], (v) => { const [x, y] = v.p(44, 0, 40); const s = -1; return (
        <g transform={`translate(${x} ${y})`}>
          <path d={`M${s * -26} -6 Q${s * -52} -96 ${s * -20} -146 Q${s * -6} -158 0 -138`} stroke={dk(c1, 0.3)} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M0 -138 V-124" stroke="#9AA0B4" strokeWidth={2.4} />
          <path d="M0 -126 C-36 -122 -44 -76 -38 -46 C-32 -18 30 -18 36 -46 C42 -78 34 -122 0 -126Z" fill={c1} />
          <path d="M4 -114 C-26 -112 -32 -76 -27 -52 C-22 -34 28 -34 31 -54 C34 -80 28 -112 4 -114Z" fill={dk(c1, 0.34)} />
          <g stroke={dk(c1, 0.16)} strokeWidth={1.6} fill="none"><path d="M-6 -125 Q-34 -84 -20 -30 M-16 -121 Q-42 -84 -30 -36 M-34 -98 L-28 -88 M-40 -74 L-31 -68 M-36 -44 L-20 -40 M-10 -26 L-6 -38 M14 -26 L12 -38 M30 -36 L24 -42" /></g>
          <path d="M-28 -58 C-22 -72 26 -74 32 -58 C32 -36 -22 -34 -28 -58Z" fill={c2} />
          <path d="M-28 -58 C-22 -68 26 -70 32 -58 C28 -50 -20 -48 -28 -58Z" fill={lt(c2, 0.3)} />
          <rect x={-18} y={-92} width={26} height={24} rx={7} fill="#F7B4C6" transform="rotate(-8 -5 -80)" />
          <rect x={6} y={-88} width={22} height={21} rx={6} fill="#FFF6E4" transform="rotate(10 17 -78)" /><path d="M12 -80 l10 2 M11.4 -76 l10 2" stroke={c2} strokeWidth={1.8} />
        </g>
      ); }),
    ],
  },
  'macrame': {
    // macramê na parede
    dim: [66, 84, 4],
    place: 'parede',
    make: (c1, c2) => [
      line3([[2, 74, 2], [64, 74, 2]], OAK_DK, 4.4),
      line3([[8, 74, 2], [33, 84, 2], [58, 74, 2]], c1, 1.8),
      raw([6, 0, 1, 60, 74, 1.6], (v) => { const o = v.p(33, 74, 1); const u = v.p(34, 74, 1); return (
        <g transform={`matrix(${u[0] - o[0]} ${u[1] - o[1]} 0 1 ${o[0]} ${o[1]})`}>
          {Array.from({ length: 14 }, (_, i) => { const x = -26 + i * 4; return <path key={i} d={`M${x} 0 V${66 - Math.abs(x) * 1.15}`} stroke={i % 2 ? c1 : dk(c1, 0.07)} strokeWidth={3.4} strokeLinecap="round" />; })}
          <path d="M-26 6 L0 30 L26 6 M-26 16 L0 40 L26 16 M-13 6 L0 18 L13 6" stroke={dk(c1, 0.18)} strokeWidth={2.4} fill="none" strokeLinejoin="round" />
          {[-13, 0, 13].map((x) => <circle key={x} cx={x} cy={x ? 20 : 33} r={2.8} fill={c2} />)}
        </g>
      ); }),
    ],
  },
  'vaso-pampas': {
    // vaso de chão com capim-dos-pampas
    dim: [44, 146, 40],
    round: 15,
    make: (c1, c2) => [
      bb([22, 44, 20], [60, 100, 10], <>{[-22, -11, 0, 10, 21].map((a, i) => <g key={a} transform={`rotate(${a})`}><path d="M0 6 V-56" stroke="#C9A878" strokeWidth={1.8} /><path d={`M0 ${-94 + (i % 2) * 10} C-9 -78 -8 -58 0 -48 C8 -58 9 -78 0 ${-94 + (i % 2) * 10}Z`} fill={i % 2 ? c2 : lt(c2, 0.25)} /><path d="M0 -52 V-82 M0 -60 l-4 -6 M0 -60 l4 -6 M0 -70 l-4 -6 M0 -70 l4 -6" stroke={dk(c2, 0.12)} strokeWidth={1.2} fill="none" /></g>)}</>),
      lathe([22, 0, 20], curve([[11, 0], [15, 8], [15, 24], [9, 38], [7.6, 44], [9, 48]], 4), { c: c1, top: dk(c1, 0.35) }),
    ],
  },
  'pufe-juta': {
    dim: [58, 28, 58],
    round: 27,
    make: (c1) => [
      lathe([29, 0, 29], [[24, 0], [28, 6], [28, 18], [23, 26]], { c: c1, top: lt(c1, 0.24), shine: 0.12 }),
      raw([1, 0.1, 1, 57, 28.1, 57], (v) => { const [x, y] = v.p(29, 26, 29); return <g transform={`translate(${x} ${y})`} fill="none" stroke={dk(c1, 0.14)} strokeWidth={1.3}>{[17, 11, 5].map((r) => <ellipse key={r} rx={r} ry={r * KE} />)}{[7, 13, 19].map((k) => <path key={k} d={`M${-27} ${k - 4} Q0 ${k + 14} 27 ${k - 4}`} strokeDasharray="4 2.6" />)}</g>; }),
    ],
  },
  'tapete-juta': {
    dim: [156, 0, 156],
    place: 'tapete',
    make: (c1, c2) => rugRound(78, c1, <>{[80, 68, 56, 44, 32, 20, 9].map((r, i) => <circle key={r} r={r} fill={i === 3 ? c2 : 'none'} stroke={dk(c1, 0.12)} strokeWidth={2.2} strokeDasharray="7 3" />)}<circle r={32} fill={c1} />{[32, 20, 9].map((r) => <circle key={`i${r}`} r={r} fill="none" stroke={dk(c1, 0.12)} strokeWidth={2.2} strokeDasharray="7 3" />)}</>),
  },
};

export const TEMAS3D: Record<string, Piece3> = { ...NATAL, ...FUTEBOL, ...JUNINA, ...MUSICA, ...GAMER, ...BIBLIO, ...COZINHA, ...ANIVER, ...PLANTAS };
export const GRUPOS3D = { NATAL, FUTEBOL, JUNINA, MUSICA, GAMER, BIBLIO, COZINHA, ANIVER, PLANTAS };
