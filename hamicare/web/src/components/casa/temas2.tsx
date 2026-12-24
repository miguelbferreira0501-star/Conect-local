// Coleção "Casa", quartos temáticos (desenho próprio, no mesmo estilo chapado 3/4 das outras peças):
// Cafeteria (balcão com máquina de café, lousa, vitrine de doces, mesa e cadeira de bistrô), Chalé no bosque
// (cama de troncos, lareira de pedra, cadeira de balanço, lanterna, cesto de lenha, tapete trançado, prateleira
// de potes), Ateliê (cavalete, carrinho de tintas, mesa de desenho, varal de desenhos, tapete de tinta),
// Cantinho zen (biombo, almofada de meditação, fonte de pedras, bonsai, lanterna de papel, velas, tatame) e
// Casinha de praia (rede, prancha, cadeira de praia, palmeira, boia, tapete de palha, quadro do pôr do sol).
import { Box, CREAM, INK, LEAF, LEAF_DK, LEAF_LT, Pot, R, WHITE, WOOD_DK, dk, lt, type CasaPiece } from './base';

/** Rodelas de tronco (a ponta cortada da tora, com os anéis). */
const LogEnd = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <>
    <circle cx={x} cy={y} r={r} fill="#F0CFA0" />
    <circle cx={x} cy={y} r={r * 0.62} fill="none" stroke="#D2A16B" strokeWidth={1} />
    <circle cx={x} cy={y} r={r * 0.28} fill="none" stroke="#D2A16B" strokeWidth={1} />
  </>
);

export const TEMAS2: Record<string, CasaPiece> = {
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
