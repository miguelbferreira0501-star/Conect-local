// Coleção "Casa", mais quartos temáticos (desenho próprio, estilo chapado 3/4): Ateliê da artista, Cantinho
// zen e Casinha de praia. Ver temas2.tsx para a Cafeteria e o Chalé no bosque.
import { Box, CREAM, Flower, INK, Leaf, LEAF, LEAF_DK, LEAF_LT, METAL, R, WHITE, WOOD, WOOD_DK, WOOD_LT, dk, lt, poly, type CasaPiece } from './base';

const PAINTS = ['#F0646E', '#F2B33D', '#5FAE62', '#5B9BE0', '#B98AE8', '#F7A9C4'];
const SEA = '#5FC0E2';
const SAND = '#F2D29A';

/** Pincel em pé num pote: cabo (c) e a pontinha suja de tinta (tip). */
const Brush = ({ x, y, h, a, c, tip }: { x: number; y: number; h: number; a: number; c: string; tip: string }) => (
  <g transform={`rotate(${a} ${x} ${y})`}>
    {R(x - 1.2, y - h, 2.4, h, 1.2, c)}
    {R(x - 1.6, y - h - 2, 3.2, 4, 1, METAL)}
    <path d={`M${x - 1.6} ${y - h - 2} Q${x} ${y - h - 9} ${x + 1.6} ${y - h - 2} Z`} fill={tip} />
  </g>
);

/** Fronde de palmeira saindo de (x, y), virada para `a` graus, comprimento `l`. */
const Frond = ({ x, y, a, l, c = LEAF }: { x: number; y: number; a: number; l: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <path d={`M0 -2 Q${l * 0.5} ${-l * 0.3} ${l} ${l * 0.16} Q${l * 0.5} ${-l * 0.04} 0 4 Z`} fill={c} />
    {[0.25, 0.42, 0.58, 0.74].map((t) => (
      <path key={t} d={`M${l * t} ${-l * 0.14 + l * t * 0.12} l${l * 0.04} ${l * 0.12}`} stroke={lt(c, 0.35)} strokeWidth={1.6} strokeLinecap="round" />
    ))}
    <path d={`M2 1 Q${l * 0.5} ${-l * 0.2} ${l * 0.96} ${l * 0.14}`} stroke={dk(c, 0.25)} strokeWidth={1.4} fill="none" opacity={0.6} />
  </g>
);

export const TEMAS3: Record<string, CasaPiece> = {
  // ------------------------------------------------------------------ Ateliê da artista
  cavalete: {
    // cavalete de madeira (c1) com uma tela pintada (flores e colina em c2)
    vb: [0, -16, 104, 186],
    art: (c1, c2) => (
      <>
        <path d="M56 -6 L60 160" stroke={dk(c1, 0.25)} strokeWidth={6} strokeLinecap="round" />
        <path d="M50 -10 L12 166 M54 -10 L92 166" stroke={c1} strokeWidth={7} strokeLinecap="round" />
        {R(10, 100, 84, 7, 3, dk(c1, 0.08))}
        {R(10, 98, 84, 4, 2, lt(c1, 0.2))}
        {/* tela */}
        {R(16, 12, 74, 88, 2, dk(CREAM, 0.12))}
        {R(14, 10, 74, 88, 2, WHITE)}
        {R(18, 14, 66, 80, 1, lt(c2, 0.55))}
        <circle cx={66} cy={32} r={9} fill="#FFD66B" />
        <path d="M18 94 V66 Q36 52 52 62 Q68 54 84 64 V94 Z" fill={c2} />
        <path d="M18 94 V78 Q40 68 60 76 Q74 70 84 76 V94 Z" fill={dk(c2, 0.14)} />
        <Flower x={30} y={70} r={5} c="#F7A9C4" />
        <Flower x={46} y={78} r={4} c="#FFFFFF" />
        <Flower x={70} y={72} r={5} c="#F0646E" />
        {R(40, 4, 22, 9, 3, c1)}
        {/* paleta e pincel na bandeja */}
        <ellipse cx={34} cy={96} rx={14} ry={5} fill={WOOD_LT} />
        {PAINTS.slice(0, 4).map((k, i) => (
          <circle key={k} cx={26 + i * 6} cy={95} r={2} fill={k} />
        ))}
        <path d="M60 97 L84 92" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
        <path d="M84 92 L90 90" stroke="#5B9BE0" strokeWidth={3} strokeLinecap="round" />
      </>
    ),
  },
  'carrinho-tintas': {
    // carrinho de três andares (c1) com potes de pincéis, tubos de tinta e cadernos
    vb: [0, -38, 92, 136],
    art: (c1) => (
      <>
        {[8, 66].map((x) => R(x, -8, 5, 96, 2.5, dk(c1, 0.12)))}
        {[0, 34, 68].map((y) => (
          <g key={y}>
            <Box x={6} y={y} w={66} h={8} d={18} c={c1} />
            {R(6, y - 6, 66, 6, 2, lt(c1, 0.1), 0.6)}
          </g>
        ))}
        {[74].map((x) => R(x, -12, 5, 98, 2.5, c1))}
        {[[12, 94], [70, 94], [26, 90], [80, 90]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={4.4} fill={INK} />
            <circle cx={x} cy={y} r={1.6} fill={METAL} />
          </g>
        ))}
        {/* em cima: potes com pincéis */}
        {[[22, '#F7E9D2'], [46, '#DFF3F8']].map(([x, k], j) => (
          <g key={x as number}>
            {[-4, 0, 4].map((dx, i) => (
              <Brush key={i} x={(x as number) + dx} y={-6} h={22 + i * 3} a={dx * 3} c={i % 2 ? WOOD : INK} tip={PAINTS[(i + j * 3) % 6]} />
            ))}
            <path d={`M${(x as number) - 8} -12 H${(x as number) + 8} L${(x as number) + 7} 0 H${(x as number) - 7} Z`} fill={k as string} />
          </g>
        ))}
        {[60, 66].map((x, i) => R(x, -10, 5, 10, 1.5, PAINTS[i + 3]))}
        {/* meio: tubos de tinta deitados */}
        {PAINTS.map((k, i) => (
          <g key={k} transform={`rotate(${i % 2 ? -8 : 6} ${16 + i * 9} 30)`}>
            {R(12 + i * 9, 22, 7, 12, 2, WHITE)}
            {R(12 + i * 9, 25, 7, 5, 1, k)}
            {R(13.5 + i * 9, 20, 4, 3, 1, INK)}
          </g>
        ))}
        {/* embaixo: cadernos de desenho */}
        {['#F7A9C4', '#7EC8E3', '#FFD66B'].map((k, i) => R(14 + i * 2, 62 - i * 5, 48, 5, 1.5, k))}
      </>
    ),
  },
  'mesa-desenho': {
    // prancheta de desenho inclinada (c1) com o desenho, luminária articulada (c2) e lápis
    vb: [0, -60, 162, 168],
    art: (c1, c2) => (
      <>
        {R(30, 30, 6, 74, 3, dk(WOOD, 0.2))}
        {R(118, 30, 6, 74, 3, dk(WOOD, 0.2))}
        {R(14, 40, 7, 66, 3.5, WOOD)}
        {R(134, 40, 7, 66, 3.5, WOOD)}
        {R(14, 84, 127, 5, 2.5, WOOD_DK)}
        {poly([[6, 46], [148, 46], [138, 4], [20, 4]], c1)}
        {poly([[6, 46], [148, 46], [148, 52], [6, 52]], dk(c1, 0.2))}
        {poly([[30, 40], [120, 40], [114, 12], [38, 12]], WHITE)}
        <g stroke={INK} strokeWidth={1.4} fill="none" strokeLinecap="round" opacity={0.75}>
          <circle cx={62} cy={26} r={8} />
          <path d="M62 34 V40 M54 26 h-6 M70 26 h6 M80 36 Q90 18 100 30" />
        </g>
        <path d="M56 22 l3 0 m3 0 l3 0" stroke={INK} strokeWidth={1.4} />
        {R(20, 42, 30, 3, 1.5, '#F2B33D')}
        {R(46, 41.5, 4, 4, 1, '#F7A9C4')}
        {/* luminária articulada */}
        <path d="M140 6 L150 -30 L120 -50" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={150} cy={-30} r={3} fill={INK} />
        <path d="M104 -40 L118 -58 L132 -44 Z" fill={c2} />
        <path d="M118 -58 L132 -44 L128 -42 Z" fill={dk(c2, 0.18)} />
        <ellipse className="lamp-bulb" cx={116} cy={-40} rx={8} ry={3} fill="#FFE9A6" transform="rotate(42 116 -40)" />
        {/* pote de lápis */}
        {['#F0646E', '#5FAE62', '#5B9BE0'].map((k, i) => R(16 + i * 4, 0 - i * 3, 3, 14, 1.5, k))}
        {R(12, 6, 18, 12, 3, c2)}
      </>
    ),
  },
  'varal-desenhos': {
    // varal de parede com desenhos presos por pregadores (sol, coração, flor, arco-íris, estrela)
    vb: [0, 0, 224, 76],
    place: 'parede',
    art: (c1, c2) => {
      const p0: [number, number] = [4, 8];
      const p1: [number, number] = [112, 30];
      const p2: [number, number] = [220, 8];
      const at = (t: number) => [
        (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
        (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1],
      ];
      const papers = [0.12, 0.31, 0.5, 0.69, 0.88];
      return (
        <>
          <circle cx={4} cy={8} r={3.4} fill={c1} />
          <circle cx={220} cy={8} r={3.4} fill={c1} />
          <path d={`M${p0[0]} ${p0[1]} Q${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}`} stroke={INK} strokeWidth={1.4} fill="none" />
          {papers.map((t, i) => {
            const [x, y] = at(t);
            const a = [-6, 4, -2, 6, -5][i];
            return (
              <g key={t} transform={`rotate(${a} ${x} ${y})`}>
                {R(x - 15, y + 1, 30, 36, 1.5, dk(CREAM, 0.1))}
                {R(x - 16, y, 30, 36, 1.5, i % 2 ? CREAM : WHITE)}
                {i === 0 && (
                  <>
                    <circle cx={x - 1} cy={y + 17} r={6} fill="#FFD66B" />
                    <path d={`M${x - 1} ${y + 6} v3 M${x - 1} ${y + 25} v3 M${x - 12} ${y + 17} h3 M${x + 8} ${y + 17} h3`} stroke="#F2B33D" strokeWidth={1.8} strokeLinecap="round" />
                  </>
                )}
                {i === 1 && <path d={`M${x - 1} ${y + 28} C${x - 13} ${y + 20} ${x - 10} ${y + 8} ${x - 1} ${y + 14} C${x + 8} ${y + 8} ${x + 11} ${y + 20} ${x - 1} ${y + 28} Z`} fill={c2} />}
                {i === 2 && (
                  <>
                    <path d={`M${x - 1} ${y + 32} V${y + 18}`} stroke={LEAF_DK} strokeWidth={1.6} />
                    <Flower x={x - 1} y={y + 16} r={6} c="#B98AE8" />
                  </>
                )}
                {i === 3 &&
                  ['#F0646E', '#F2B33D', '#5FAE62', '#5B9BE0'].map((k, j) => (
                    <path key={k} d={`M${x - 12 + j * 2.4} ${y + 28} A${11 - j * 2.4} ${11 - j * 2.4} 0 0 1 ${x + 10 - j * 2.4} ${y + 28}`} stroke={k} strokeWidth={2.4} fill="none" />
                  ))}
                {i === 4 && <path d={`M${x - 1} ${y + 8} l3 7 h7 l-5.6 4.4 l2 7 l-6.4 -4 l-6.4 4 l2 -7 l-5.6 -4.4 h7 Z`} fill="#FFD66B" />}
                {R(x - 3, y - 4, 4, 9, 1, i % 2 ? '#F7A9C4' : '#7EC8E3')}
              </g>
            );
          })}
        </>
      );
    },
  },
  'tapete-tinta': {
    // tapete creme (c1) com respingos de tinta coloridos
    vb: [0, 0, 200, 66],
    place: 'tapete',
    art: (c1) => (
      <>
        <ellipse cx={100} cy={36} rx={98} ry={29} fill={dk(c1, 0.12)} />
        <ellipse cx={100} cy={33} rx={98} ry={29} fill={c1} />
        <ellipse cx={100} cy={33} rx={88} ry={25} fill="none" stroke={dk(c1, 0.08)} strokeWidth={2} strokeDasharray="4 4" />
        {[[52, 24, 0], [86, 42, 1], [126, 20, 2], [150, 40, 3], [70, 46, 4], [112, 34, 5], [36, 38, 2]].map(([x, y, k], i) => (
          <g key={i} fill={PAINTS[k]}>
            <ellipse cx={x} cy={y} rx={9 - (i % 3)} ry={4.4 - (i % 3) * 0.5} />
            <circle cx={x + 10} cy={y - 3} r={1.8} />
            <circle cx={x - 9} cy={y + 3} r={1.4} />
          </g>
        ))}
      </>
    ),
  },

  // ------------------------------------------------------------------ Cantinho zen
  biombo: {
    // biombo de três folhas: moldura de madeira (c1) e papel de arroz com um galhinho florido (c2)
    vb: [0, -10, 152, 166],
    art: (c1, c2) => {
      const panels: [number, number, number, number][] = [
        [6, 50, 12, 0],
        [50, 100, 0, 12],
        [100, 144, 12, 0],
      ];
      return (
        <>
          {panels.map(([x0, x1, t0, t1], i) => {
            const b0 = 150 - t0 * 0.2;
            const b1 = 150 - t1 * 0.2;
            const frame = i === 1 ? dk(c1, 0.12) : c1;
            const paper = i === 1 ? dk(CREAM, 0.06) : CREAM;
            const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
            return (
              <g key={i}>
                {poly([[x0, t0], [x1, t1], [x1, b1], [x0, b0]], frame)}
                {poly(
                  [
                    [x0 + 4, t0 + 5],
                    [x1 - 4, lerp(t0, t1, 0.92) + 5],
                    [x1 - 4, lerp(b0, b1, 0.92) - 14],
                    [x0 + 4, b0 - 14],
                  ],
                  paper,
                )}
                {[0.36, 0.64].map((t) => (
                  <path key={t} d={`M${lerp(x0 + 4, x1 - 4, t)} ${lerp(t0, t1, t) + 5} V${lerp(b0, b1, t) - 14}`} stroke={frame} strokeWidth={2} />
                ))}
                {[0.28, 0.56].map((t) => (
                  <path key={t} d={`M${x0 + 4} ${lerp(t0 + 5, b0 - 14, t)} L${x1 - 4} ${lerp(t1 + 5, b1 - 14, t)}`} stroke={frame} strokeWidth={2} />
                ))}
                {R(x0 + 3, b0 - 4, 5, 6, 1.5, dk(c1, 0.25))}
                {R(x1 - 8, b1 - 4, 5, 6, 1.5, dk(c1, 0.25))}
              </g>
            );
          })}
          <path d="M12 96 Q34 80 44 56" stroke="#7A4A3A" strokeWidth={2} fill="none" strokeLinecap="round" />
          {[[22, 86], [32, 74], [40, 62], [28, 90]].map(([x, y]) => (
            <Flower key={`${x}${y}`} x={x} y={y} r={3.6} c={c2} mid="#FFFFFF" />
          ))}
        </>
      );
    },
  },
  'almofada-zen': {
    // almofada redonda de meditação (c1) em cima de um colchonete quadrado (c2)
    vb: [0, -6, 94, 60],
    art: (c1, c2) => (
      <>
        <Box x={4} y={38} w={78} h={12} d={22} c={c2} r={5} />
        {R(10, 42, 66, 2, 1, WHITE, 0.3)}
        <path d="M18 34 Q18 44 48 44 Q78 44 78 34 V22 H18 Z" fill={dk(c1, 0.12)} />
        <ellipse cx={48} cy={22} rx={30} ry={10} fill={c1} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const a = (i / 8) * Math.PI * 2;
          return <path key={i} d={`M48 22 L${48 + Math.cos(a) * 28} ${22 + Math.sin(a) * 9}`} stroke={dk(c1, 0.12)} strokeWidth={1.2} />;
        })}
        <circle cx={48} cy={22} r={3} fill={dk(c1, 0.2)} />
        <path d="M24 18 Q34 12 44 13" stroke={WHITE} strokeWidth={2.6} strokeLinecap="round" fill="none" opacity={0.4} />
      </>
    ),
  },
  'fonte-pedras': {
    // fontezinha: bacia de pedra (c1), pedras empilhadas, bica de bambu e água caindo
    vb: [0, -40, 116, 108],
    art: (c1) => (
      <>
        <path d="M6 34 Q6 66 58 66 Q110 66 110 34 Z" fill={dk(c1, 0.12)} />
        <ellipse cx={58} cy={34} rx={52} ry={14} fill={c1} />
        <ellipse cx={58} cy={35} rx={44} ry={10} fill="#7EC8E3" />
        <ellipse cx={46} cy={34} rx={14} ry={3.4} fill="none" stroke={WHITE} strokeWidth={1.2} opacity={0.6} />
        <ellipse cx={46} cy={34} rx={7} ry={1.8} fill="none" stroke={WHITE} strokeWidth={1.2} opacity={0.6} />
        {[[74, 32, 14, 6], [74, 24, 11, 5], [75, 17, 8, 4]].map(([x, y, rx, ry], i) => (
          <g key={i}>
            <ellipse cx={x} cy={y + 1.4} rx={rx} ry={ry} fill={dk('#9C97A8', 0.12)} />
            <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={i === 1 ? '#B4AFC0' : '#9C97A8'} />
          </g>
        ))}
        {/* bambu */}
        {R(12, -36, 8, 70, 4, '#8CB84E')}
        {[-22, -4, 14].map((y) => R(11, y, 10, 3, 1.5, '#6E9A38'))}
        <path d="M16 -30 L46 -18" stroke="#8CB84E" strokeWidth={6} strokeLinecap="round" />
        <path d="M46 -18 Q50 0 46 30" stroke="#BFE6F5" strokeWidth={3} fill="none" strokeLinecap="round" />
        <Leaf x={20} y={-24} a={50} s={0.32} c={LEAF_LT} vein={false} />
        <Leaf x={16} y={-10} a={-50} s={0.28} c={LEAF} vein={false} />
        <path d="M14 56 Q18 48 24 56 M90 58 Q96 50 100 58" stroke={LEAF} strokeWidth={3} fill="none" strokeLinecap="round" />
      </>
    ),
  },
  bonsai: {
    // bonsai num vasinho raso (c1) em cima de um banquinho baixo de madeira
    vb: [0, -60, 112, 132],
    art: (c1) => (
      <>
        <Box x={8} y={56} w={88} h={7} d={20} c={WOOD_DK} />
        {R(14, 63, 6, 9, 2, dk(WOOD_DK, 0.15))}
        {R(84, 63, 6, 9, 2, dk(WOOD_DK, 0.15))}
        <Box x={24} y={40} w={58} h={14} d={14} c={c1} r={3} />
        {R(28, 43, 50, 2.4, 1.2, WHITE, 0.3)}
        <ellipse cx={56} cy={37} rx={30} ry={4} fill="#7A5A3A" />
        <path d="M52 38 Q46 22 58 12 Q70 2 58 -14 M58 12 Q76 10 84 -4 M56 -2 Q40 -6 30 -20" stroke="#7A4A3A" strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d="M52 38 Q46 22 58 12" stroke="#946048" strokeWidth={3} fill="none" strokeLinecap="round" />
        {[[58, -24, 22, 11], [86, -10, 16, 9], [28, -28, 18, 9], [72, -38, 14, 8], [44, -40, 14, 7]].map(([x, y, rx, ry], i) => (
          <g key={i}>
            <ellipse cx={x} cy={y + 3} rx={rx} ry={ry} fill={LEAF_DK} />
            <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={i % 2 ? LEAF : LEAF_LT} />
            <ellipse cx={x - rx * 0.3} cy={y - ry * 0.3} rx={rx * 0.4} ry={ry * 0.35} fill={WHITE} opacity={0.16} />
          </g>
        ))}
      </>
    ),
  },
  'lanterna-papel': {
    // lanterna redonda de papel (c1) pendurada, com luz quentinha
    vb: [0, -40, 64, 124],
    place: 'parede',
    art: (c1, c2) => (
      <>
        <path className="casa-reach" d="M32 -400 V-40" stroke={INK} strokeWidth={1.4} opacity={0.6} />
        <path d="M32 -40 V6" stroke={INK} strokeWidth={1.4} opacity={0.6} />
        <ellipse className="lamp-glow" cx={32} cy={40} rx={34} ry={34} fill="#FFF3C4" opacity={0.4} />
        {R(22, 4, 20, 6, 2, dk(c2, 0.1))}
        <ellipse cx={32} cy={40} rx={28} ry={32} fill={c1} />
        {[-22, -12, 0, 12, 22].map((dy) => (
          <path key={dy} d={`M${32 - Math.sqrt(1 - (dy / 32) ** 2) * 28} ${40 + dy} Q32 ${40 + dy + 3} ${32 + Math.sqrt(1 - (dy / 32) ** 2) * 28} ${40 + dy}`} stroke={dk(c1, 0.1)} strokeWidth={1.2} fill="none" />
        ))}
        <ellipse cx={24} cy={30} rx={8} ry={12} fill={WHITE} opacity={0.35} />
        {R(22, 70, 20, 6, 2, dk(c2, 0.1))}
        <path d="M32 76 V82" stroke={c2} strokeWidth={2} />
      </>
    ),
  },
  velas: {
    // bandeja com três velas de tamanhos diferentes (c1) e pedrinhas
    vb: [0, -22, 72, 62],
    art: (c1) => (
      <>
        <ellipse cx={36} cy={34} rx={34} ry={6} fill={dk(WOOD, 0.15)} />
        <ellipse cx={36} cy={32} rx={34} ry={6} fill={WOOD_LT} />
        {[[18, 12, 10], [36, 24, 12], [54, 16, 10]].map(([x, h, w], i) => (
          <g key={i}>
            <ellipse className="lamp-glow" cx={x} cy={32 - h - 6} rx={9} ry={9} fill="#FFF3C4" opacity={0.5} />
            {R(x - w / 2, 32 - h, w, h, 2, c1)}
            {R(x + w / 2 - 3, 32 - h, 3, h, 1.5, dk(c1, 0.1))}
            <ellipse cx={x} cy={32 - h} rx={w / 2} ry={1.6} fill={lt(c1, 0.2)} />
            <path d={`M${x} ${32 - h - 1} v-2`} stroke={INK} strokeWidth={1} />
            <path d={`M${x} ${32 - h - 10} Q${x + 3} ${32 - h - 5} ${x} ${32 - h - 2} Q${x - 3} ${32 - h - 5} ${x} ${32 - h - 10} Z`} fill="#FFB547" />
          </g>
        ))}
        {[[8, 32], [64, 31], [28, 34]].map(([x, y]) => (
          <ellipse key={x} cx={x} cy={y} rx={3} ry={1.8} fill="#9C97A8" />
        ))}
      </>
    ),
  },
  tatame: {
    // dois tatames lado a lado (c1) com a faixa da borda (c2), em perspectiva
    vb: [0, -4, 220, 76],
    place: 'tapete',
    art: (c1, c2) => {
      const back = 14;
      const front = 66;
      const L = (t: number, y: number) => {
        const k = (y - back) / (front - back);
        return 30 - 26 * k + t * (160 + 52 * k);
      };
      return (
        <>
          {poly([[L(0, front), front + 4], [L(1, front), front + 4], [L(1, back), back + 4], [L(0, back), back + 4]], dk(c1, 0.15))}
          {[0, 0.5].map((t0) => (
            <g key={t0}>
              {poly([[L(t0, back), back], [L(t0 + 0.5, back), back], [L(t0 + 0.5, front), front], [L(t0, front), front]], c2)}
              {poly([[L(t0 + 0.02, back + 3), back + 3], [L(t0 + 0.48, back + 3), back + 3], [L(t0 + 0.48, front - 3), front - 3], [L(t0 + 0.02, front - 3), front - 3]], c1)}
              {[0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((s) => {
                const y = back + 3 + (front - back - 6) * s;
                return <path key={s} d={`M${L(t0 + 0.02, y)} ${y} L${L(t0 + 0.48, y)} ${y}`} stroke={dk(c1, 0.08)} strokeWidth={1} />;
              })}
            </g>
          ))}
        </>
      );
    },
  },

  // ------------------------------------------------------------------ Casinha de praia
  rede: {
    // rede listrada (c1 e c2) entre dois postes de madeira, com uma almofadinha
    vb: [0, -24, 236, 156],
    art: (c1, c2) => {
      const ys = [0, 5, 10, 15, 20];
      return (
        <>
          {R(6, -20, 11, 152, 5, WOOD_DK)}
          {R(219, -20, 11, 152, 5, WOOD_DK)}
          {R(8, -18, 3, 140, 1.5, WHITE, 0.2)}
          <path d="M14 6 L40 40 M14 6 L40 58 M222 6 L196 40 M222 6 L196 58" stroke={CREAM} strokeWidth={1.6} />
          {R(36, 38, 6, 22, 3, WOOD)}
          {R(194, 38, 6, 22, 3, WOOD)}
          {ys.map((dy, i) => (
            <path key={dy} d={`M40 ${40 + dy} Q118 ${118 + dy} 196 ${40 + dy}`} stroke={i % 2 ? c2 : c1} strokeWidth={5.6} fill="none" />
          ))}
          <path d="M40 38 Q118 114 196 38" stroke={lt(c1, 0.3)} strokeWidth={2} fill="none" />
          {Array.from({ length: 13 }, (_, i) => {
            const t = 0.08 + i * 0.07;
            const x = (1 - t) * (1 - t) * 40 + 2 * (1 - t) * t * 118 + t * t * 196;
            const y = (1 - t) * (1 - t) * 62 + 2 * (1 - t) * t * 140 + t * t * 62;
            return <path key={i} d={`M${x} ${y} v7`} stroke={CREAM} strokeWidth={1.8} strokeLinecap="round" />;
          })}
          <ellipse cx={86} cy={62} rx={18} ry={8} fill={WHITE} transform="rotate(20 86 62)" />
          <ellipse cx={86} cy={62} rx={12} ry={4} fill={lt(c2, 0.5)} transform="rotate(20 86 62)" />
        </>
      );
    },
  },
  prancha: {
    // prancha de surfe (c1) encostada na parede, com a faixa (c2) e a quilha
    vb: [0, -8, 60, 186],
    art: (c1, c2) => (
      <g transform="rotate(-7 30 176)">
        <path d="M30 0 Q52 40 50 110 Q48 168 30 176 Q12 168 10 110 Q8 40 30 0 Z" fill={c1} />
        <path d="M30 0 Q52 40 50 110 Q48 168 30 176 Q40 160 42 110 Q44 40 30 0 Z" fill={dk(c1, 0.14)} />
        <path d="M30 6 V172" stroke={c2} strokeWidth={6} />
        <path d="M20 60 Q30 54 40 60 M18 84 Q30 78 42 84" stroke={WHITE} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.7} />
        <path d="M18 24 Q22 12 28 6" stroke={WHITE} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.5} />
        <circle cx={30} cy={140} r={6} fill="#FFD66B" />
      </g>
    ),
  },
  'cadeira-praia': {
    // espreguiçadeira de madeira com lona listrada (c1 e c2)
    vb: [0, -14, 132, 112],
    art: (c1, c2) => {
      const top: [number, number] = [26, 0];
      const top2: [number, number] = [104, 0];
      const bot: [number, number] = [14, 64];
      const bot2: [number, number] = [118, 64];
      const n = 6;
      const lerp = (a: [number, number], b: [number, number], t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      return (
        <>
          <path d="M22 4 L8 96 M110 4 L124 96" stroke={WOOD_DK} strokeWidth={6} strokeLinecap="round" />
          <path d="M14 64 L40 96 M118 64 L92 96" stroke={WOOD} strokeWidth={6} strokeLinecap="round" />
          {Array.from({ length: n }, (_, i) => {
            const a = lerp(top, top2, i / n);
            const b = lerp(top, top2, (i + 1) / n);
            const c = lerp(bot, bot2, (i + 1) / n);
            const d = lerp(bot, bot2, i / n);
            return <g key={i}>{poly([a, b, c, d], i % 2 ? c2 : c1)}</g>;
          })}
          <path d="M14 64 Q66 76 118 64 L118 70 Q66 82 14 70 Z" fill={dk(c1, 0.16)} />
          {R(20, -4, 92, 8, 4, WOOD)}
          {R(4, 54, 26, 6, 3, WOOD)}
          {R(102, 54, 26, 6, 3, WOOD)}
          <path d="M30 10 Q34 30 30 50" stroke={WHITE} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.35} />
        </>
      );
    },
  },
  palmeira: {
    // palmeirinha num cesto de palha (c1)
    vb: [0, -24, 128, 204],
    art: (c1) => (
      <>
        <path d="M62 146 Q56 100 64 60 Q68 40 66 22" stroke="#B98257" strokeWidth={10} fill="none" strokeLinecap="round" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path key={i} d={`M${57 + i * 0.6} ${136 - i * 16} q5 -3 10 0`} stroke="#946048" strokeWidth={2} fill="none" strokeLinecap="round" />
        ))}
        <Frond x={66} y={22} a={-170} l={58} c={LEAF_DK} />
        <Frond x={66} y={22} a={-20} l={58} c={LEAF_DK} />
        <Frond x={66} y={22} a={-140} l={56} />
        <Frond x={66} y={22} a={-50} l={56} />
        <Frond x={66} y={22} a={-100} l={44} c={LEAF_LT} />
        <Frond x={66} y={22} a={-75} l={44} c={LEAF_LT} />
        <Frond x={66} y={22} a={160} l={46} />
        <Frond x={66} y={22} a={20} l={46} />
        <circle cx={62} cy={26} r={4} fill="#8A5A3A" />
        <circle cx={70} cy={28} r={4} fill="#7A4A2A" />
        <path d="M30 140 H98 L92 180 Q64 186 36 180 Z" fill={c1} />
        <path d="M80 140 H98 L92 180 Q86 182 78 183 Z" fill={dk(c1, 0.14)} />
        {[150, 160, 170].map((y) => (
          <path key={y} d={`M${31 + (y - 140) * 0.15} ${y} H${97 - (y - 140) * 0.15}`} stroke={dk(c1, 0.18)} strokeWidth={2} strokeDasharray="5 3" />
        ))}
        {R(27, 136, 74, 8, 4, lt(c1, 0.12))}
      </>
    ),
  },
  boia: {
    // boia salva-vidas listrada (c1) pendurada na parede, com a cordinha
    vb: [0, -6, 80, 84],
    place: 'parede',
    art: (c1) => (
      <>
        <path d="M40 -6 V6" stroke={INK} strokeWidth={2} />
        <circle cx={40} cy={4} r={2.4} fill={INK} />
        <circle cx={41.5} cy={43} r={30} fill="none" stroke={dk(c1, 0.3)} strokeWidth={17} opacity={0.3} />
        <circle cx={40} cy={42} r={30} fill="none" stroke={WHITE} strokeWidth={17} />
        <circle cx={40} cy={42} r={30} fill="none" stroke={c1} strokeWidth={17} strokeDasharray="23.56 23.56" />
        <circle cx={40} cy={42} r={30} fill="none" stroke="#E8D6B0" strokeWidth={1.8} strokeDasharray="6 4" />
        <path d="M18 26 Q26 16 38 13" stroke={WHITE} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.5} />
      </>
    ),
  },
  'tapete-palha': {
    // tapete redondo de palha (c1) com franjinha
    vb: [0, 0, 184, 66],
    place: 'tapete',
    art: (c1) => (
      <>
        {Array.from({ length: 36 }, (_, i) => {
          const a = (i / 36) * Math.PI * 2;
          return <path key={i} d={`M${92 + Math.cos(a) * 86} ${34 + Math.sin(a) * 28} l${Math.cos(a) * 5} ${Math.sin(a) * 2.4}`} stroke={dk(c1, 0.1)} strokeWidth={2} strokeLinecap="round" />;
        })}
        <ellipse cx={92} cy={36} rx={86} ry={28} fill={dk(c1, 0.12)} />
        <ellipse cx={92} cy={33} rx={86} ry={28} fill={c1} />
        {[0, 1, 2, 3, 4].map((i) => (
          <ellipse key={i} cx={92} cy={33} rx={78 - i * 15} ry={25 - i * 4.8} fill="none" stroke={dk(c1, 0.12)} strokeWidth={1.6} strokeDasharray="5 3" />
        ))}
      </>
    ),
  },
  'quadro-praia': {
    // quadro de madeira (c1) com o pôr do sol no mar e uma palmeirinha
    vb: [0, 0, 92, 74],
    place: 'parede',
    art: (c1) => (
      <>
        {R(2, 3, 90, 71, 3, dk(c1, 0.35), 0.35)}
        {R(0, 0, 90, 70, 3, c1)}
        {R(7, 7, 76, 56, 1.5, '#FFC9A3')}
        <path d="M7 30 H83 V7 H7 Z" fill="#FFB3A0" />
        <circle cx={46} cy={40} r={13} fill="#FFE27A" />
        {R(7, 40, 76, 23, 0, SEA)}
        <path d="M30 46 H62 M36 52 H56 M42 58 H50" stroke="#FFE27A" strokeWidth={2} strokeLinecap="round" opacity={0.8} />
        <path d="M7 63 V54 Q20 50 30 56 V63 Z" fill={SAND} />
        <path d="M18 56 Q16 40 22 28" stroke="#8A5A3A" strokeWidth={2.4} fill="none" />
        {[-150, -110, -60, -20].map((a) => (
          <path key={a} d={`M22 28 q${Math.cos((a * Math.PI) / 180) * 10} ${Math.sin((a * Math.PI) / 180) * 6} ${Math.cos((a * Math.PI) / 180) * 14} ${Math.sin((a * Math.PI) / 180) * 2 + 6}`} stroke={LEAF_DK} strokeWidth={3} fill="none" strokeLinecap="round" />
        ))}
      </>
    ),
  },
};
