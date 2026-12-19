// Coleção "Casa": quarto e guardar (cama, caminha, guarda-roupa, cômoda, criado-mudo, estante, prateleira,
// baú, penteadeira, espelho). Ver base.tsx para o estilo.
import { Books, Box, CREAM, Drawer, Flower, Frame, Knob, LEAF, Leaf, Pillow, Pot, R, Shine, Tulip, WHITE, WOOD, WOOD_DK, WOOD_LT, dk, lt, mix, poly, type CasaPiece } from './base';

const BOOKS = ['#E9857A', '#7FB2DE', '#F2C46B', '#9DCB8E', '#C9A7E8', '#F4A7BE'];

export const QUARTO: Record<string, CasaPiece> = {
  cama: {
    // cama de casal vista dos pés: cabeceira de madeira arredondada, colchão, edredom (c1) dobrado e dois
    // travesseiros; a lateral direita aparece em 3/4
    vb: [0, 0, 220, 132],
    art: (c1, c2) => {
      const d = 80;
      const ox = d * 0.5;
      const oy = d * 0.4;
      return (
        <>
          {/* cabeceira */}
          <path d={`M${8 + ox} ${84 - oy} V24 Q${8 + ox} 6 ${26 + ox} 6 H${154 + ox} Q${172 + ox} 6 ${172 + ox} 24 V${84 - oy} Z`} fill={WOOD} />
          <path d={`M${172 + ox} 24 Q${172 + ox} 6 ${154 + ox} 6 L${157 + ox} 4 Q${177 + ox} 4 ${177 + ox} 22 V${82 - oy} L${172 + ox} ${84 - oy} Z`} fill={WOOD_DK} />
          <path d={`M${20 + ox} ${84 - oy} V28 Q${20 + ox} 16 ${32 + ox} 16 H${148 + ox} Q${160 + ox} 16 ${160 + ox} 28 V${84 - oy} Z`} fill={WOOD_LT} />
          <Shine x={26 + ox} y={22} h={18} o={0.3} />
          {/* estrado e colchão */}
          <Box x={8} y={102} w={164} h={18} d={d} c={WOOD} />
          <Box x={10} y={84} w={160} h={18} d={d - 2} c={CREAM} />
          {/* travesseiros no fundo */}
          <Pillow x={28 + ox * 0.82} y={40} w={58} h={18} c={WHITE} a={-3} />
          <Pillow x={92 + ox * 0.82} y={40} w={58} h={18} c={lt(c2, 0.55)} a={3} />
          {/* edredom: tampo, frente caindo e lateral */}
          {poly(
            [
              [6, 84],
              [174, 84],
              [174 + ox * 0.62, 84 - oy * 0.62],
              [6 + ox * 0.62, 84 - oy * 0.62],
            ],
            lt(c1, 0.14),
          )}
          {poly(
            [
              [5 + ox * 0.62, 84 - oy * 0.62],
              [175 + ox * 0.62, 84 - oy * 0.62],
              [177 + ox * 0.7, 84 - oy * 0.72],
              [7 + ox * 0.7, 84 - oy * 0.72],
            ],
            WHITE,
          )}
          {poly(
            [
              [174, 84],
              [174 + ox * 0.62, 84 - oy * 0.62],
              [174 + ox * 0.62, 106 - oy * 0.62],
              [174, 110],
            ],
            dk(c1, 0.18),
          )}
          <path d="M4 84 H176 V104 Q176 112 168 112 H12 Q4 112 4 104 Z" fill={c1} />
          {/* costuras do edredom e a dobra com bolinhas */}
          {[38, 80, 122].map((x) => (
            <path key={x} d={`M${x} 86 V110`} stroke={dk(c1, 0.12)} strokeWidth={1.6} strokeDasharray="3 3" />
          ))}
          {R(4, 84, 172, 5, 2.5, lt(c1, 0.3))}
          {[20, 60, 100, 140].map((x) => (
            <circle key={x} cx={x + ox * 0.3} cy={84 - oy * 0.3} r={2.4} fill={c2} opacity={0.8} />
          ))}
          {/* pés */}
          {R(12, 118, 9, 12, 3, WOOD_DK)}
          {R(159, 118, 9, 12, 3, WOOD_DK)}
        </>
      );
    },
  },

  caminha: {
    // caminha redonda de almofada (rosquinha), vista um pouco de cima
    vb: [0, 0, 164, 88],
    art: (c1, c2) => (
      <>
        <ellipse cx={82} cy={52} rx={78} ry={33} fill={dk(c1, 0.22)} />
        <ellipse cx={82} cy={46} rx={78} ry={33} fill={lt(c1, 0.12)} />
        <ellipse cx={82} cy={42} rx={56} ry={20} fill={dk(c1, 0.3)} />
        <ellipse cx={82} cy={47} rx={52} ry={16} fill={c2} />
        <ellipse cx={68} cy={43} rx={22} ry={6} fill={WHITE} opacity={0.4} />
        <path d="M4 46 A78 33 0 0 0 160 46 L138 50 A56 20 0 0 1 26 50 Z" fill={c1} />
        <path d="M4 46 A78 33 0 0 0 160 46 L160 52 A78 33 0 0 1 4 52 Z" fill={dk(c1, 0.12)} />
        <path d="M24 62 Q50 76 82 77" stroke={WHITE} strokeOpacity={0.4} strokeWidth={4} strokeLinecap="round" fill="none" />
        <path d="M20 54 Q82 82 144 54" stroke={dk(c1, 0.18)} strokeWidth={1.4} strokeDasharray="3 4" fill="none" />
      </>
    ),
  },

  'guarda-roupa': {
    // guarda-roupa de duas portas com moldura no alto, almofadas nas portas e duas gavetas embaixo
    vb: [0, -14, 146, 200],
    art: (c1, c2) => (
      <>
        <Box x={8} y={22} w={108} h={150} d={34} c={c1} />
        <Box x={3} y={13} w={118} h={10} d={38} c={lt(c1, 0.1)} />
        {/* frontão curvo */}
        <path d="M30 13 Q62 -10 94 13 Z" fill={lt(c1, 0.1)} />
        <path d="M44 13 Q62 0 80 13 Z" fill={dk(c1, 0.08)} />
        <circle cx={62} cy={5} r={3} fill={c2} />
        {/* portas */}
        {[14, 63].map((x) => (
          <g key={x}>
            {R(x, 28, 47, 108, 4, lt(c1, 0.06))}
            {R(x + 6, 36, 35, 40, 6, dk(c1, 0.07))}
            {R(x + 6, 84, 35, 44, 6, dk(c1, 0.07))}
            {R(x + 8, 38, 31, 3, 1.5, WHITE, 0.25)}
          </g>
        ))}
        {R(61, 28, 2, 108, 1, dk(c1, 0.2))}
        <Knob x={55} y={84} c={c2} />
        <Knob x={69} y={84} c={c2} />
        <Drawer x={14} y={142} w={47} h={24} c={c1} knob={c2} />
        <Drawer x={63} y={142} w={47} h={24} c={c1} knob={c2} />
        {R(12, 172, 10, 10, 3, dk(c1, 0.3))}
        {R(102, 172, 10, 10, 3, dk(c1, 0.3))}
        <Shine x={18} y={40} h={30} />
      </>
    ),
  },

  comoda: {
    // cômoda baixa de seis gavetas, com livros, vasinho de flor e porta-retrato em cima
    vb: [0, -30, 160, 152],
    art: (c1, c2) => (
      <>
        <Box x={6} y={30} w={124} h={74} d={36} c={c1} />
        <Box x={2} y={24} w={132} h={8} d={40} c={lt(c1, 0.12)} />
        {[0, 1, 2].map((r) =>
          [0, 1].map((col) => <Drawer key={`${r}${col}`} x={12 + col * 58} y={38 + r * 21.5} w={54} h={18} c={c1} knob={c2} />),
        )}
        {R(10, 104, 10, 12, 3, dk(c1, 0.3))}
        {R(116, 104, 10, 12, 3, dk(c1, 0.3))}
        {/* em cima */}
        <Books x={22} y={18} n={4} h={22} cs={BOOKS} lean />
        <Frame x={60} y={-4} w={22} h={22} frame={WOOD} art="coracao" c2={c2} />
        <Pot cx={108} y={8} w={16} h={12} c="#FFFFFF" rim={false} />
        <Tulip x={104} y={8} h={14} c="#F49BB0" a={-12} />
        <Tulip x={108} y={8} h={18} c="#F7C65E" />
        <Tulip x={112} y={8} h={13} c="#F49BB0" a={14} />
      </>
    ),
  },

  criado: {
    // criado-mudo com duas gavetas e abajur (cúpula na cor de detalhe)
    vb: [0, -48, 86, 168],
    art: (c1, c2) => (
      <>
        <Box x={6} y={48} w={60} h={56} d={26} c={c1} />
        <Box x={3} y={42} w={66} h={7} d={28} c={lt(c1, 0.12)} />
        <Drawer x={11} y={55} w={50} h={20} c={c1} knob={c2} />
        <Drawer x={11} y={79} w={50} h={20} c={c1} knob={c2} />
        {R(10, 104, 7, 12, 3, dk(c1, 0.3))}
        {R(55, 104, 7, 12, 3, dk(c1, 0.3))}
        {/* abajur */}
        <ellipse cx={42} cy={-12} rx={30} ry={22} fill="#FFF3C4" opacity={0.35} />
        <ellipse cx={42} cy={34} rx={11} ry={3.4} fill={dk(c2, 0.25)} />
        <path d="M34 34 Q34 20 42 18 Q50 20 50 34 Z" fill={c2} />
        {R(40.5, -2, 3, 22, 1.5, dk(c2, 0.35))}
        <path d="M26 2 L32 -30 H52 L58 2 Z" fill={lt(c2, 0.35)} />
        <path d="M46 -30 H52 L58 2 H50 Z" fill={lt(c2, 0.15)} />
        <ellipse cx={42} cy={2} rx={16} ry={3} fill="#FFE9A6" />
        {/* livrinho */}
        {R(12, 36, 18, 5, 1.5, '#7FB2DE')}
        {R(13, 32, 16, 4, 1.5, '#F4A7BE')}
      </>
    ),
  },

  estante: {
    // estante aberta de três prateleiras: livros, plantinha, porta-retrato, caixinhas e cestos
    vb: [0, -16, 124, 186],
    art: (c1, c2) => (
      <>
        <Box x={6} y={4} w={98} h={156} d={30} c={c1} />
        {R(12, 10, 86, 144, 3, dk(c1, 0.34))}
        {R(12, 10, 6, 144, 2, dk(c1, 0.45))}
        {[46, 84, 122].map((y) => (
          <g key={y}>
            {R(12, y, 86, 6, 2, lt(c1, 0.1))}
            {R(12, y + 6, 86, 2, 1, dk(c1, 0.4))}
          </g>
        ))}
        {/* prateleira 1: livros e vasinho */}
        <Books x={18} y={46} n={7} h={30} cs={BOOKS} lean />
        <Pot cx={84} y={34} w={14} h={12} c={c2} rim={false} />
        <Leaf x={84} y={34} a={-20} s={0.36} />
        <Leaf x={84} y={34} a={18} s={0.4} c={mix(LEAF, '#FFFFFF', 0.15)} />
        {/* prateleira 2: porta-retrato e livros deitados */}
        <Frame x={20} y={60} w={24} h={24} frame={WOOD_DK} art="paisagem" />
        {R(56, 78, 32, 6, 2, '#E9857A')}
        {R(58, 72, 28, 6, 2, '#7FB2DE')}
        <circle cx={72} cy={67} r={5} fill="#F2C46B" />
        {/* prateleira 3: caixinhas */}
        <Books x={20} y={122} n={4} h={28} cs={[BOOKS[3], BOOKS[4], BOOKS[5], BOOKS[0]]} />
        {R(58, 104, 32, 18, 3, lt(c2, 0.4))}
        {R(58, 104, 32, 5, 2, lt(c2, 0.6))}
        {/* embaixo: dois cestos */}
        {[16, 56].map((x) => (
          <g key={x}>
            {R(x, 132, 36, 22, 5, '#D9B27C')}
            {[136, 142, 148].map((y) => R(x + 2, y, 32, 2, 1, '#C59A62', 0.8))}
            {R(x + 12, 130, 12, 4, 2, '#B88752')}
          </g>
        ))}
        {R(10, 160, 9, 8, 3, dk(c1, 0.3))}
        {R(91, 160, 9, 8, 3, dk(c1, 0.3))}
      </>
    ),
  },

  prateleira: {
    // prateleira de parede com mãos-francesas: livros, vasinho com folhas caindo e um potinho
    vb: [0, -30, 132, 76],
    place: 'parede',
    art: (c1, c2) => (
      <>
        <Books x={14} y={26} n={5} h={26} cs={BOOKS} lean />
        <Pot cx={70} y={12} w={18} h={14} c={c2} rim={false} />
        {[-50, -15, 20, 55].map((a, i) => (
          <Leaf key={a} x={70} y={12} a={a} s={0.36 + (i % 2) * 0.06} c={i % 2 ? LEAF : mix(LEAF, '#FFFFFF', 0.15)} />
        ))}
        <path d="M62 26 Q56 40 58 52" stroke={LEAF} strokeWidth={2} fill="none" />
        <Leaf x={58} y={50} a={200} s={0.22} />
        <Leaf x={60} y={40} a={230} s={0.2} />
        {R(92, 12, 16, 14, 4, lt('#BFE3F0', 0.2))}
        {R(92, 8, 16, 5, 2, '#E9857A')}
        <circle cx={114} cy={22} r={4} fill="#F7C65E" />
        <Box x={4} y={26} w={114} h={6} d={16} c={c1} />
        <path d="M18 32 V44 H30 Z" fill={dk(c1, 0.18)} />
        <path d="M100 32 V44 H88 Z" fill={dk(c1, 0.18)} />
      </>
    ),
  },

  bau: {
    // baú de brinquedos com tampa, coração na frente e uma bola espiando
    vb: [0, -14, 118, 96],
    art: (c1, c2) => (
      <>
        <circle cx={72} cy={6} r={10} fill="#F06E6E" />
        <path d="M62 6 Q72 2 82 6" stroke={WHITE} strokeWidth={2.4} fill="none" />
        <Box x={6} y={30} w={88} h={46} d={28} c={c1} />
        <Box x={3} y={22} w={94} h={10} d={30} c={lt(c1, 0.12)} />
        {R(16, 30, 8, 46, 2, dk(c1, 0.1))}
        {R(76, 30, 8, 46, 2, dk(c1, 0.1))}
        <path d="M50 64 C38 56 40 44 50 49 C60 44 62 56 50 64 Z" fill={c2} />
        <Shine x={30} y={36} h={14} />
      </>
    ),
  },

  penteadeira: {
    // penteadeira com espelho oval, gavetinha e perfumes
    vb: [0, -66, 128, 186],
    art: (c1, c2) => (
      <>
        {/* espelho */}
        <ellipse cx={60} cy={-14} rx={30} ry={42} fill={lt(c1, 0.08)} />
        <ellipse cx={60} cy={-14} rx={24} ry={36} fill="#D7EEF6" />
        <path d="M44 -30 L58 -44" stroke={WHITE} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
        <path d="M46 -18 L66 -38" stroke={WHITE} strokeWidth={2.4} strokeLinecap="round" opacity={0.5} />
        {R(56, 26, 8, 12, 2, dk(c1, 0.15))}
        <Box x={6} y={44} w={104} h={14} d={30} c={c1} />
        <Box x={2} y={38} w={112} h={7} d={32} c={lt(c1, 0.12)} />
        <Drawer x={30} y={46} w={56} h={10} c={c1} knob={c2} />
        {R(10, 58, 8, 54, 3, dk(c1, 0.12))}
        {R(98, 58, 8, 54, 3, dk(c1, 0.12))}
        {/* perfumes e escova */}
        {R(18, 24, 12, 14, 4, lt(c2, 0.35))}
        {R(21, 18, 6, 6, 2, c2)}
        {R(34, 28, 9, 10, 3, '#C9A7E8')}
        <circle cx={38.5} cy={26} r={3} fill="#F7C65E" />
        {R(88, 30, 18, 6, 3, '#F4A7BE')}
        <Flower x={98} y={20} r={5} c="#F49BB0" />
      </>
    ),
  },

  espelho: {
    // espelho de pé oval com moldura
    vb: [0, 0, 72, 172],
    art: (c1) => (
      <>
        {R(20, 128, 6, 40, 3, dk(c1, 0.2))}
        {R(46, 128, 6, 40, 3, dk(c1, 0.2))}
        <ellipse cx={36} cy={168} rx={26} ry={4} fill={dk(c1, 0.25)} />
        <ellipse cx={36} cy={70} rx={32} ry={66} fill={c1} />
        <ellipse cx={37.5} cy={70} rx={32} ry={66} fill={dk(c1, 0.15)} clipPath="none" opacity={0} />
        <ellipse cx={36} cy={70} rx={25} ry={58} fill="#D7EEF6" />
        <path d="M22 54 L40 30" stroke={WHITE} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
        <path d="M24 74 L48 44" stroke={WHITE} strokeWidth={3} strokeLinecap="round" opacity={0.5} />
        <ellipse cx={36} cy={8} rx={8} ry={4} fill={lt(c1, 0.25)} />
      </>
    ),
  },
};
