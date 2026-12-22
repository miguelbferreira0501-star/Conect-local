// Coleção "Casa", quartos temáticos (desenho próprio, no mesmo estilo chapado 3/4 das outras peças):
// Cafeteria (balcão com máquina de café, lousa, vitrine de doces, mesa e cadeira de bistrô), Chalé no bosque
// (cama de troncos, lareira de pedra, cadeira de balanço, lanterna, cesto de lenha, tapete trançado, prateleira
// de potes), Ateliê (cavalete, carrinho de tintas, mesa de desenho, varal de desenhos, tapete de tinta),
// Cantinho zen (biombo, almofada de meditação, fonte de pedras, bonsai, lanterna de papel, velas, tatame) e
// Casinha de praia (rede, prancha, cadeira de praia, palmeira, boia, tapete de palha, quadro do pôr do sol).
import { Box, CREAM, INK, Leaf, LEAF, LEAF_DK, LEAF_LT, METAL, Pot, R, Shine, WHITE, WOOD, WOOD_DK, WOOD_LT, dk, lt, poly, type CasaPiece } from './base';
import { bed } from './temas';

const GOLD = '#F2C46B';
const FIRE = '#FF9A4A';
const FLAME = '#FFD66B';

/** Cupcake com forminha (c) e cobertura (top). */
const Cupcake = ({ x, y, c, top }: { x: number; y: number; c: string; top: string }) => (
  <>
    <path d={`M${x - 7} ${y - 9} L${x + 7} ${y - 9} L${x + 5} ${y} H${x - 5} Z`} fill={c} />
    <path d={`M${x - 3} ${y - 9} V${y} M${x + 1} ${y - 9} V${y}`} stroke={dk(c, 0.15)} strokeWidth={1} />
    <path d={`M${x - 8} ${y - 9} Q${x - 9} ${y - 15} ${x - 3} ${y - 16} Q${x} ${y - 21} ${x + 4} ${y - 16} Q${x + 9} ${y - 15} ${x + 8} ${y - 9} Z`} fill={top} />
    <circle cx={x} cy={y - 19} r={2.4} fill="#E8475F" />
  </>
);

/** Rosquinha vista de lado, com cobertura (c) e granulado. */
const Donut = ({ x, y, c }: { x: number; y: number; c: string }) => (
  <>
    <ellipse cx={x} cy={y - 4} rx={9} ry={5} fill="#E3A866" />
    <ellipse cx={x} cy={y - 6} rx={8} ry={3.8} fill={c} />
    <ellipse cx={x} cy={y - 6.4} rx={2.6} ry={1.2} fill="#B97A43" />
    {[[-4, -7, '#FFFFFF'], [4, -5, '#7EC8E3'], [3, -8, '#FFD66B'], [-3, -5, '#7DC57A']].map(([dx, dy, k], i) => (
      <rect key={i} x={x + (dx as number)} y={y + (dy as number)} width={2} height={0.9} rx={0.45} fill={k as string} transform={`rotate(${i * 40} ${x + (dx as number)} ${y + (dy as number)})`} />
    ))}
  </>
);

/** Xícara com pires e fumacinha. */
const Cup = ({ x, y, c, steam = true }: { x: number; y: number; c: string; steam?: boolean }) => (
  <>
    <ellipse cx={x} cy={y} rx={10} ry={2.6} fill={dk(c, 0.12)} />
    <path d={`M${x - 6} ${y - 10} H${x + 6} L${x + 5} ${y - 2} Q${x} ${y + 0.5} ${x - 5} ${y - 2} Z`} fill={c} />
    <path d={`M${x + 6} ${y - 8} q4 0 4 3 t-4 3`} stroke={c} strokeWidth={1.8} fill="none" />
    <ellipse cx={x} cy={y - 10} rx={6} ry={1.6} fill="#8A5A3A" />
    {steam && <path d={`M${x - 2} ${y - 13} q-2 -3 0 -6 t0 -6 M${x + 2} ${y - 13} q2 -3 0 -6`} stroke={WHITE} strokeWidth={1.4} fill="none" strokeLinecap="round" opacity={0.7} />}
  </>
);

/** Rodelas de tronco (a ponta cortada da tora, com os anéis). */
const LogEnd = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <>
    <circle cx={x} cy={y} r={r} fill="#F0CFA0" />
    <circle cx={x} cy={y} r={r * 0.62} fill="none" stroke="#D2A16B" strokeWidth={1} />
    <circle cx={x} cy={y} r={r * 0.28} fill="none" stroke="#D2A16B" strokeWidth={1} />
  </>
);

export const TEMAS2: Record<string, CasaPiece> = {
  // ------------------------------------------------------------------ Cafeteria
  'balcao-cafe': {
    // balcão de café (c1) com tampo de madeira, máquina de espresso, xícaras e um bolo na redoma
    vb: [0, -58, 206, 166],
    art: (c1, c2) => (
      <>
        <Box x={8} y={40} w={168} h={66} d={24} c={c1} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            {R(15 + i * 41, 50, 35, 48, 3, dk(c1, 0.1))}
            {R(15 + i * 41, 49, 35, 46, 3, lt(c1, 0.08))}
            {R(19 + i * 41, 53, 3, 36, 1.5, WHITE, 0.25)}
          </g>
        ))}
        <Box x={2} y={32} w={180} h={9} d={30} c={WOOD} />
        {/* bolo na redoma */}
        <ellipse cx={40} cy={32} rx={20} ry={4} fill={WHITE} />
        {R(25, 12, 30, 18, 4, '#F7A9C4')}
        {R(25, 12, 30, 6, 3, '#FFF1E8')}
        {R(25, 20, 30, 3, 1.5, '#FFF1E8')}
        <circle cx={40} cy={10} r={3} fill="#E8475F" />
        <path d="M20 31 V8 Q20 -12 40 -12 Q60 -12 60 8 V31" fill="#DFF3F8" opacity={0.45} />
        <path d="M25 4 Q26 -6 36 -8" stroke={WHITE} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.8} />
        <circle cx={40} cy={-14} r={3} fill="#DFF3F8" />
        {/* pote de grãos e xícara */}
        <path d="M68 32 V14 Q68 10 72 10 H82 Q86 10 86 14 V32 Z" fill="#F7E9D2" />
        {R(66, 6, 22, 6, 3, WOOD_DK)}
        {[[71, 22], [77, 26], [81, 19], [74, 29]].map(([x, y]) => (
          <ellipse key={`${x}${y}`} cx={x} cy={y} rx={2} ry={1.4} fill="#7A4A2A" />
        ))}
        <Cup x={98} y={32} c={lt(c1, 0.3)} />
        {/* máquina de espresso */}
        <Box x={112} y={-14} w={56} h={44} d={18} c={c2} />
        {R(112, -14, 56, 10, 3, dk(c2, 0.12))}
        <circle cx={130} cy={-9} r={2.6} fill={WHITE} opacity={0.8} />
        <circle cx={150} cy={-9} r={4} fill={METAL} />
        <path d="M150 -9 L152 -11" stroke={INK} strokeWidth={1.2} />
        {R(118, 2, 44, 7, 3, METAL)}
        {R(126, 9, 8, 5, 1.5, INK)}
        {R(146, 9, 8, 5, 1.5, INK)}
        {R(116, 26, 48, 4, 2, METAL)}
        <Cup x={130} y={26} c={WHITE} steam={false} />
        <Shine x={115} y={-2} h={22} />
      </>
    ),
  },
  'lousa-cafe': {
    // lousa com moldura de madeira: xícara desenhada a giz, coraçãozinho e o "cardápio" em risquinhos
    vb: [0, 0, 112, 86],
    place: 'parede',
    art: (c1) => (
      <>
        {R(2, 3, 110, 83, 5, dk(c1, 0.35), 0.35)}
        {R(0, 0, 110, 82, 5, c1)}
        {R(0, 0, 110, 4, 2, lt(c1, 0.25))}
        {R(7, 7, 96, 68, 2, '#3E4A45')}
        <g stroke="#F4F1EA" strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.92}>
          <path d="M16 40 H40 L38 58 Q28 63 18 58 Z" />
          <path d="M40 44 q7 0 7 5 t-7 5" />
          <path d="M22 34 q-3 -4 0 -8 t0 -8 M30 34 q3 -4 0 -8 t0 -8" />
          <path d="M54 22 H92 M54 34 H84 M54 46 H90 M54 58 H80" strokeDasharray="5 3" />
        </g>
        <path d="M92 64 C86 59 87 54 92 56 C97 54 98 59 92 64 Z" fill="#F7A9C4" />
        <circle cx={60} cy={66} r={2} fill="#FFD66B" />
        {R(30, 76, 50, 4, 2, WOOD_DK)}
        {R(40, 73, 12, 3, 1.5, WHITE)}
        {R(56, 73, 7, 3, 1.5, '#F7A9C4')}
      </>
    ),
  },
  'vitrine-doces': {
    // vitrine de vidro em cima de um balcãozinho (c1): cupcakes, rosquinhas e um bolo
    vb: [0, -24, 142, 132],
    art: (c1, c2) => (
      <>
        <Box x={6} y={62} w={112} h={44} d={24} c={c1} />
        {R(14, 70, 96, 28, 3, lt(c1, 0.08))}
        {R(52, 80, 20, 4, 2, dk(c1, 0.25))}
        {/* caixa de vidro */}
        {poly([[6, 62], [118, 62], [130, 52], [18, 52]], lt('#DFF3F8', 0.2))}
        {R(8, 10, 108, 52, 3, '#E9F7FB')}
        {poly([[116, 10], [128, 0], [128, 52], [116, 62]], '#D2ECF4')}
        {poly([[8, 10], [116, 10], [128, 0], [20, 0]], '#F2FBFD')}
        {R(10, 36, 104, 3, 1.5, WHITE)}
        {/* prateleira de cima: cupcakes */}
        <Cupcake x={24} y={35} c={c2} top="#FFE3EE" />
        <Cupcake x={44} y={35} c={GOLD} top="#F7A9C4" />
        <Cupcake x={64} y={35} c={c2} top="#C9F0E2" />
        <Cupcake x={84} y={35} c={GOLD} top="#FFE3EE" />
        <Cupcake x={104} y={35} c={c2} top="#F7A9C4" />
        {/* de baixo: rosquinhas e o bolo */}
        <Donut x={24} y={60} c="#F7A9C4" />
        <Donut x={44} y={60} c="#7A4A2A" />
        <Donut x={64} y={60} c="#FFF1E8" />
        {R(78, 44, 32, 16, 4, '#8A5A3A')}
        {R(78, 44, 32, 5, 3, '#FFF1E8')}
        {R(78, 51, 32, 2.5, 1.2, '#FFF1E8')}
        <path d="M86 44 L94 60 L102 44" fill="#F7A9C4" opacity={0.9} />
        <path d="M14 14 L26 56 M24 14 L32 34" stroke={WHITE} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
        {R(6, 8, 112, 4, 2, c1)}
      </>
    ),
  },
  'mesa-bistro': {
    // mesinha redonda de bistrô: tampo de mármore (c1), pé de ferro, xícara e croissant
    vb: [0, -26, 96, 128],
    art: (c1, c2) => (
      <>
        {R(45, 36, 6, 58, 3, INK)}
        <path d="M30 100 Q48 88 66 100" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        <ellipse cx={48} cy={99} rx={20} ry={3.5} fill={INK} />
        <ellipse cx={48} cy={36} rx={44} ry={12} fill={dk(c1, 0.15)} />
        <ellipse cx={48} cy={32} rx={44} ry={12} fill={c1} />
        <path d="M20 30 Q34 26 40 32 M58 28 Q68 34 80 30" stroke={dk(c1, 0.08)} strokeWidth={1.2} fill="none" />
        <Cup x={34} y={30} c={c2} />
        <path d="M54 30 Q56 20 64 20 Q72 20 74 30 Q64 33 54 30 Z" fill="#E3A866" />
        <path d="M58 28 L60 21 M64 30 V20 M70 28 L68 21" stroke="#C98545" strokeWidth={1.2} />
      </>
    ),
  },
  'cadeira-bistro': {
    // cadeira de bistrô de madeira curvada (c1) com almofadinha (c2)
    vb: [0, -6, 66, 112],
    art: (c1, c2) => (
      <>
        <path d="M14 62 Q8 6 33 4 Q58 6 52 62" stroke={dk(c1, 0.15)} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M21 60 Q18 18 33 16 Q48 18 45 60" stroke={dk(c1, 0.1)} strokeWidth={4} fill="none" />
        <path d="M14 62 Q8 6 33 4 Q58 6 52 62" stroke={c1} strokeWidth={4.4} fill="none" strokeLinecap="round" transform="translate(-0.6 -0.8)" />
        <path d="M14 66 L8 104 M52 66 L58 104 M22 68 L24 100 M44 68 L42 100" stroke={c1} strokeWidth={4.4} strokeLinecap="round" />
        <path d="M11 88 Q33 94 55 88" stroke={dk(c1, 0.12)} strokeWidth={3} fill="none" />
        <ellipse cx={33} cy={66} rx={26} ry={8} fill={dk(c1, 0.12)} />
        <ellipse cx={33} cy={63} rx={26} ry={8} fill={c1} />
        <ellipse cx={33} cy={60} rx={20} ry={5.5} fill={c2} />
      </>
    ),
  },

  // ------------------------------------------------------------------ Chalé no bosque
  'cama-tronco': {
    // cama de toras com edredom xadrez (c1) e travesseiro (c2)
    vb: [0, -16, 220, 148],
    art: (c1, c2) =>
      bed(
        c1,
        c2,
        <>
          {R(32, -12, 16, 70, 8, WOOD_DK)}
          {R(196, -12, 16, 70, 8, WOOD_DK)}
          {[0, 1, 2].map((i) => (
            <g key={i}>
              {R(40, 2 + i * 16, 164, 14, 7, i % 2 ? WOOD : WOOD_LT)}
              {R(48, 4 + i * 16, 140, 2.4, 1.2, WHITE, 0.25)}
            </g>
          ))}
          <LogEnd x={40} y={-12} r={8} />
          <LogEnd x={204} y={-12} r={8} />
        </>,
        <g opacity={0.5}>
          {[22, 50, 78, 106, 134, 158].map((x) => R(x, 86, 7, 22, 1, dk(c1, 0.25)))}
          {R(10, 93, 160, 5, 1, dk(c1, 0.25))}
          {R(10, 102, 160, 3, 1, WHITE, 0.6)}
        </g>,
      ),
  },
  'lareira-pedra': {
    // lareira de pedra (c1) com chaminé até o teto, fogo, lenha e a cornija de madeira
    vb: [0, -96, 160, 208],
    art: (c1) => {
      const stones = (x0: number, y0: number, cols: number, rows: number, w: number, h: number) =>
        Array.from({ length: rows }, (_, r) =>
          Array.from({ length: cols }, (_, k) => {
            const x = x0 + k * w + (r % 2 ? w / 2 : 0);
            return <rect key={`${r}-${k}`} x={x} y={y0 + r * h} width={w - 3} height={h - 3} rx={h / 2.4} fill={(k + r) % 3 === 0 ? lt(c1, 0.12) : (k + r) % 3 === 1 ? c1 : dk(c1, 0.06)} />;
          }),
        );
      return (
        <>
          <g className="casa-reach">
            <Box x={46} y={-332} w={62} h={336} d={14} c={dk(c1, 0.08)} />
            <g>{stones(48, -330, 3, 22, 20, 15)}</g>
          </g>
          <Box x={46} y={-92} w={62} h={96} d={14} c={dk(c1, 0.08)} />
          <g>{stones(48, -90, 3, 6, 20, 15)}</g>
          <Box x={8} y={12} w={138} h={96} d={24} c={dk(c1, 0.1)} />
          <g>{stones(10, 14, 6, 6, 23, 16)}</g>
          <path d="M38 108 V68 Q38 46 77 46 Q116 46 116 68 V108 Z" fill="#3E3448" />
          <path d="M44 108 V70 Q44 52 77 52 Q110 52 110 70 V108 Z" fill="#2E2638" />
          <path d="M56 104 Q50 86 62 76 Q60 88 70 90 Q66 70 80 60 Q80 78 92 84 Q102 92 98 104 Z" fill={FIRE} />
          <path d="M64 104 Q62 92 70 88 Q72 96 78 96 Q78 86 86 82 Q92 94 88 104 Z" fill={FLAME} />
          {R(52, 100, 50, 7, 3.5, '#8A5A3A')}
          <LogEnd x={52} y={103.5} r={3.5} />
          <LogEnd x={102} y={103.5} r={3.5} />
          <Box x={0} y={4} w={154} h={10} d={28} c={WOOD_DK} />
          {/* em cima da cornija */}
          {R(18, -12, 7, 16, 2, CREAM)}
          <path d="M21.5 -20 Q24 -16 21.5 -12 Q19 -16 21.5 -20 Z" fill="#FFB547" />
          {R(28, -6, 7, 10, 2, CREAM)}
          <path d="M31.5 -14 Q34 -10 31.5 -6 Q29 -10 31.5 -14 Z" fill="#FFB547" />
          <Pot cx={128} y={-8} w={14} h={12} c="#C9845A" rim={false} />
          <Leaf x={128} y={-8} a={-30} s={0.36} />
          <Leaf x={128} y={-8} a={20} s={0.4} c={LEAF_LT} />
        </>
      );
    },
  },
  'cadeira-balanco': {
    // cadeira de balanço de madeira (c1) com almofada e mantinha (c2)
    vb: [0, -10, 124, 134],
    art: (c1, c2) => (
      <>
        <path d="M4 112 Q62 132 120 112" stroke={dk(c1, 0.2)} strokeWidth={7} fill="none" strokeLinecap="round" />
        {R(26, 72, 7, 40, 3, dk(c1, 0.1))}
        {R(88, 72, 7, 40, 3, dk(c1, 0.1))}
        {R(24, -4, 9, 78, 4, c1)}
        {R(88, -4, 9, 78, 4, dk(c1, 0.08))}
        {R(20, -8, 82, 11, 5.5, c1)}
        {R(24, -6, 74, 3, 1.5, WHITE, 0.3)}
        {[0, 1, 2, 3].map((i) => R(40 + i * 12, 4, 6, 56, 3, lt(c1, 0.06)))}
        <Box x={20} y={62} w={80} h={10} d={22} c={c1} />
        <path d="M24 60 Q60 50 96 60 Q100 66 96 68 H24 Q20 66 24 60 Z" fill={c2} />
        {/* mantinha dobrada no encosto */}
        <path d="M44 0 H84 V34 Q78 42 64 38 Q50 42 44 34 Z" fill={lt(c2, 0.2)} />
        {[50, 60, 70, 80].map((x) => R(x, 0, 3, 36, 1, dk(c2, 0.18), 0.6))}
        {R(44, 12, 40, 3, 1, dk(c2, 0.18), 0.6)}
        {R(44, 24, 40, 3, 1, dk(c2, 0.18), 0.6)}
        {[48, 56, 64, 72, 80].map((x) => R(x, 36, 2, 6, 1, lt(c2, 0.2)))}
      </>
    ),
  },
  lanterna: {
    // lanterna de acampamento (c1) com a velinha acesa
    vb: [0, -8, 46, 86],
    art: (c1) => (
      <>
        <ellipse className="lamp-glow" cx={23} cy={44} rx={30} ry={30} fill="#FFF3C4" opacity={0.4} />
        <path d="M13 12 Q23 -8 33 12" stroke={INK} strokeWidth={2.4} fill="none" />
        <path d="M8 22 L14 12 H32 L38 22 Z" fill={c1} />
        <path d="M30 12 H32 L38 22 H34 Z" fill={dk(c1, 0.18)} />
        {R(9, 22, 28, 40, 3, '#FFE9A6')}
        {R(9, 22, 28, 40, 3, '#FFF7D6', 0.5)}
        {R(9, 22, 4, 40, 2, c1)}
        {R(33, 22, 4, 40, 2, dk(c1, 0.15))}
        {R(21, 22, 4, 40, 2, c1, 0.5)}
        {R(19, 44, 8, 14, 2, CREAM)}
        <path d="M23 34 Q27 39 23 44 Q19 39 23 34 Z" fill="#FFB547" />
        {R(6, 62, 34, 8, 3, c1)}
        {R(6, 62, 34, 3, 1.5, lt(c1, 0.25))}
      </>
    ),
  },
  lenha: {
    // cesto de vime (c1) cheio de lenha
    vb: [0, -14, 92, 80],
    art: (c1) => (
      <>
        {[[18, 12, 9], [36, 8, 10], [56, 10, 9], [74, 14, 8], [28, 0, 8], [48, -4, 9], [66, 0, 8]].map(([x, y, r], i) => (
          <g key={i}>
            {R(x - r, y - r, 14, r * 2, r, '#9C6A42')}
            <LogEnd x={x} y={y} r={r} />
          </g>
        ))}
        <path d="M6 16 H86 L78 64 Q46 68 14 64 Z" fill={c1} />
        <path d="M70 16 H86 L78 64 Q72 65 66 65 Z" fill={dk(c1, 0.14)} />
        {[26, 38, 50].map((y) => (
          <path key={y} d={`M${8 + (y - 16) * 0.12} ${y} H${84 - (y - 16) * 0.12}`} stroke={dk(c1, 0.2)} strokeWidth={2} strokeDasharray="6 3" />
        ))}
        {R(3, 12, 86, 8, 4, lt(c1, 0.12))}
      </>
    ),
  },
  'tapete-trancado': {
    // tapete oval de tecido trançado, em anéis alternados (c1 e c2)
    vb: [0, 0, 210, 70],
    place: 'tapete',
    art: (c1, c2) => (
      <>
        <ellipse cx={105} cy={37} rx={103} ry={32} fill={dk(c1, 0.14)} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <ellipse key={i} cx={105} cy={34} rx={103 - i * 16} ry={32 - i * 5} fill={i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : lt(c1, 0.35)} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <ellipse key={`d${i}`} cx={105} cy={34} rx={95 - i * 16} ry={29.5 - i * 5} fill="none" stroke={WHITE} strokeWidth={1.4} strokeDasharray="3 4" opacity={0.35} />
        ))}
      </>
    ),
  },
  'prateleira-potes': {
    // prateleira de parede com potes de mel (tampinha de tecido c2), vela e plantinha pendente
    vb: [0, -48, 132, 70],
    place: 'parede',
    art: (c1, c2) => (
      <>
        {R(14, 10, 6, 12, 2, dk(c1, 0.2))}
        {R(110, 10, 6, 12, 2, dk(c1, 0.2))}
        <Box x={4} y={4} w={122} h={8} d={14} c={c1} />
        {[[20, '#F2B33D'], [40, '#E89A2C'], [60, '#F2B33D']].map(([x, k]) => (
          <g key={x as number}>
            <path d={`M${(x as number) - 8} 4 V-14 Q${(x as number) - 8} -18 ${(x as number) - 4} -18 H${(x as number) + 4} Q${(x as number) + 8} -18 ${(x as number) + 8} -14 V4 Z`} fill={k as string} opacity={0.92} />
            {R((x as number) - 6, -8, 12, 7, 1.5, CREAM)}
            <path d={`M${(x as number) - 10} -18 Q${x} -26 ${(x as number) + 10} -18 L${(x as number) + 8} -15 H${(x as number) - 8} Z`} fill={c2} />
            {R((x as number) - 6, -14, 2.4, 14, 1.2, WHITE, 0.4)}
          </g>
        ))}
        {R(78, -12, 9, 16, 2, CREAM)}
        <path d="M82.5 -21 Q85 -17 82.5 -13 Q80 -17 82.5 -21 Z" fill="#FFB547" />
        <Pot cx={108} y={-8} w={16} h={12} c="#C9845A" rim={false} />
        <path d="M102 -8 Q96 6 100 22 M108 -8 Q108 10 112 26 M114 -8 Q122 4 120 16" stroke={LEAF_DK} strokeWidth={1.4} fill="none" />
        {[[99, 4], [101, 16], [108, 6], [110, 18], [118, 2], [120, 12]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={4} ry={2.6} fill={i % 2 ? LEAF : LEAF_LT} transform={`rotate(${i % 2 ? 30 : -30} ${x} ${y})`} />
        ))}
      </>
    ),
  },
};
