// Coleção "Casa", base na Lua (desenho próprio, no mesmo estilo chapado 3/4 das outras peças): cama com
// cabeceira de céu noturno, poltrona-ovo, mesinha de meteorito, luminária de planeta, estante-foguete,
// tapete de cratera, banheira-cápsula, rodinha de órbita, plantinha na redoma, telescópio e quadro da Terra.
import { Books, Box, CREAM, Leaf, METAL, R, Shine, WHITE, dk, lt, type CasaPiece } from './base';
import { bed, star } from './temas';

const NIGHT = '#2E3270';
const GLASS = '#9FDDF6';
const TEAL = '#3FC1A4';
const MOON_GREY = '#C9C8DC';

/** Pedra de meteorito vista de cima em 3/4, centrada na altura cy. */
const rock = (cy: number) =>
  `M12 ${cy} Q10 ${cy - 12} 30 ${cy - 16} Q52 ${cy - 22} 74 ${cy - 18} Q104 ${cy - 16} 108 ${cy - 4} Q112 ${cy + 8} 92 ${cy + 11} Q60 ${cy + 16} 30 ${cy + 11} Q12 ${cy + 8} 12 ${cy} Z`;

/** Cratera: buraco um tom mais escuro com a borda de baixo clarinha. */
const Crater = ({ x, y, rx, c }: { x: number; y: number; rx: number; c: string }) => (
  <>
    <ellipse cx={x} cy={y} rx={rx} ry={rx * 0.36} fill={dk(c, 0.2)} />
    <path d={`M${x - rx} ${y} A${rx} ${rx * 0.36} 0 0 0 ${x + rx} ${y}`} stroke={lt(c, 0.35)} strokeWidth={Math.max(1.2, rx * 0.16)} fill="none" strokeLinecap="round" />
  </>
);

export const LUA: Record<string, CasaPiece> = {
  'lua-cama': {
    // cama de casal com cabeceira de céu noturno (lua crescente c2 e estrelinhas) e edredom c1 estrelado
    vb: [0, -16, 220, 148],
    art: (c1, c2) =>
      bed(
        c1,
        c2,
        <>
          <path d="M44 58 V8 Q44 -12 64 -12 H192 Q212 -12 212 8 V58 Z" fill={dk(NIGHT, 0.2)} />
          <path d="M40 56 V6 Q40 -14 60 -14 H188 Q208 -14 208 6 V56 Z" fill={NIGHT} />
          <path d="M84 -4 A20 20 0 1 0 90 34 A24 24 0 0 1 84 -4 Z" fill={c2} />
          <circle cx={74} cy={10} r={1.7} fill={dk(c2, 0.55)} />
          <path d="M76 18 q3 2 6 0" stroke={dk(c2, 0.55)} strokeWidth={1.4} fill="none" strokeLinecap="round" />
          <path d={star(128, 6, 6)} fill={c2} />
          <path d={star(172, 22, 4.5)} fill={lt(c2, 0.3)} />
          <path d={star(150, 34, 3)} fill={c2} opacity={0.8} />
          <circle cx={112} cy={30} r={1.6} fill={WHITE} opacity={0.8} />
          <circle cx={190} cy={2} r={1.4} fill={WHITE} opacity={0.8} />
          <circle cx={58} cy={40} r={1.3} fill={WHITE} opacity={0.7} />
          <Shine x={46} y={-4} h={30} o={0.18} />
        </>,
        <>
          {[[24, 96, 4], [60, 102, 3.2], [98, 94, 4.4], [138, 101, 3.4], [160, 92, 3]].map(([x, y, r]) => (
            <path key={x} d={star(x, y, r)} fill={c2} />
          ))}
        </>,
      ),
  },
  'lua-poltrona': {
    // poltrona-ovo de nave: casca c1 num pé de metal, almofada c2 em forma de estrela
    vb: [0, 0, 104, 140],
    art: (c1, c2) => (
      <>
        <ellipse cx={52} cy={134} rx={24} ry={5} fill={dk(METAL, 0.22)} />
        <ellipse cx={52} cy={131.5} rx={22} ry={4.4} fill={METAL} />
        {R(47, 100, 10, 32, 4, METAL)}
        {R(53, 100, 4, 32, 2, dk(METAL, 0.16))}
        <path d="M54 4 C90 4 100 44 98 74 C96 100 78 112 54 112 C30 112 12 100 10 74 C8 44 18 4 54 4 Z" fill={dk(c1, 0.2)} />
        <path d="M51 4 C87 4 96 44 94 74 C92 100 74 110 51 110 C28 110 10 100 8 74 C6 44 15 4 51 4 Z" fill={c1} />
        <path d="M51 18 C75 18 83 46 81 72 C79 90 68 97 51 97 C34 97 23 90 21 72 C19 46 27 18 51 18 Z" fill={dk(c1, 0.3)} />
        <path d="M51 22 C72 22 79 47 77 71 C75 86 66 92 51 92 C36 92 27 86 25 71 C23 47 30 22 51 22 Z" fill={lt(c1, 0.45)} />
        <path d={star(51, 56, 13, 0.5)} fill={c2} stroke={c2} strokeWidth={4} strokeLinejoin="round" />
        <path d={star(50, 55, 7, 0.5)} fill={lt(c2, 0.4)} />
        <ellipse cx={51} cy={86} rx={27} ry={9} fill={dk(c2, 0.12)} />
        <ellipse cx={51} cy={83} rx={27} ry={8} fill={c2} />
        <ellipse cx={45} cy={81} rx={12} ry={2.4} fill={WHITE} opacity={0.35} />
        <path d="M22 30 Q14 52 15 76" stroke={WHITE} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.3} />
      </>
    ),
  },
  'lua-mesa': {
    // mesinha de centro com tampo de meteorito (c1, com crateras) num pé de metal
    vb: [0, 0, 120, 84],
    art: (c1) => (
      <>
        <ellipse cx={60} cy={78} rx={24} ry={5} fill={dk(METAL, 0.22)} />
        <ellipse cx={60} cy={75.5} rx={22} ry={4.4} fill={METAL} />
        {R(54, 38, 12, 37, 4, METAL)}
        {R(60, 38, 6, 37, 3, dk(METAL, 0.16))}
        <path d={rock(38)} fill={dk(c1, 0.28)} />
        <path d={rock(30)} fill={c1} />
        <Crater x={40} y={24} rx={9} c={c1} />
        <Crater x={78} y={30} rx={12} c={c1} />
        <Crater x={66} y={17} rx={5} c={c1} />
        <Crater x={96} y={22} rx={4} c={c1} />
        <path d="M24 20 Q38 12 54 12" stroke={WHITE} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.35} />
      </>
    ),
  },
  'lua-luminaria': {
    // luminária de chão com um planetinha c1 aceso e o anel c2 em volta
    vb: [0, -10, 72, 166],
    art: (c1, c2) => (
      <>
        <circle cx={36} cy={28} r={34} fill={lt(c1, 0.3)} opacity={0.22} />
        <ellipse cx={36} cy={152} rx={18} ry={5} fill={dk(METAL, 0.22)} />
        <ellipse cx={36} cy={149.5} rx={16} ry={4.2} fill={METAL} />
        {R(33, 44, 6, 106, 3, METAL)}
        {R(36, 44, 3, 106, 1.5, dk(METAL, 0.16))}
        <g transform="rotate(-16 36 28)">
          <path d="M4 28 A32 8.5 0 0 1 68 28" stroke={dk(c2, 0.12)} strokeWidth={4.5} fill="none" strokeLinecap="round" />
        </g>
        <circle cx={36} cy={28} r={19} fill={c1} />
        <path d="M18 22 Q36 18 54 22 L55 27 Q36 23 17 27 Z" fill={lt(c1, 0.3)} />
        <path d="M18 34 Q36 30 54 34 L52 39 Q36 35 20 39 Z" fill={dk(c1, 0.1)} />
        <path d="M44 11 A19 19 0 0 1 44 45 A23 23 0 0 0 44 11 Z" fill={dk(c1, 0.18)} />
        <circle cx={28} cy={20} r={4} fill={WHITE} opacity={0.45} />
        <g transform="rotate(-16 36 28)">
          <path d="M4 28 A32 8.5 0 0 0 68 28" stroke={c2} strokeWidth={4.5} fill="none" strokeLinecap="round" />
        </g>
      </>
    ),
  },
  'lua-estante': {
    // estante em forma de foguete: bico e aletas c1, corpo creme com janelinha e prateleiras de livros
    vb: [0, -34, 100, 206],
    art: (c1, c2) => (
      <>
        <path d="M20 120 Q4 132 4 168 L22 166 Z" fill={dk(c1, 0.1)} />
        <path d="M82 116 Q98 128 96 164 L80 166 Z" fill={dk(c1, 0.22)} />
        <Box x={18} y={22} w={58} h={146} d={16} c={CREAM} />
        <path d="M16 26 Q18 -8 50 -30 Q80 -8 86 20 L76 24 Z" fill={dk(c1, 0.18)} />
        <path d="M16 26 Q18 -8 50 -30 Q76 -6 78 24 Z" fill={c1} />
        <path d="M28 12 Q32 -8 46 -22" stroke={WHITE} strokeWidth={3.4} strokeLinecap="round" fill="none" opacity={0.35} />
        {R(18, 22, 58, 6, 3, dk(c1, 0.1))}
        <circle cx={47} cy={48} r={12} fill={c2} />
        <circle cx={47} cy={48} r={8.4} fill={GLASS} />
        <path d="M42 44 A6 6 0 0 1 49 41" stroke={WHITE} strokeWidth={2.2} strokeLinecap="round" fill="none" opacity={0.8} />
        {R(24, 68, 46, 92, 4, dk(CREAM, 0.14))}
        {R(24, 112, 46, 4, 2, CREAM)}
        <Books x={28} y={112} n={4} h={30} cs={[c1, '#8EA6E8', '#F2C46B', '#B79CF2']} />
        <circle cx={60} cy={102} r={7} fill="#8EA6E8" />
        <path d="M53 101 Q60 98 67 101" stroke={WHITE} strokeWidth={1.6} fill="none" opacity={0.6} />
        <Books x={46} y={156} n={4} h={28} cs={['#F2C46B', c1, '#B79CF2', '#8EA6E8']} lean />
        <path d={star(34, 148, 6)} fill="#F2C46B" />
        {R(18, 160, 58, 8, 3, c2)}
        {R(30, 168, 34, 4, 2, dk(c2, 0.2))}
      </>
    ),
  },
  'lua-tapete': {
    // tapete redondo de chão lunar: c1 com crateras e estrelinhas c2
    vb: [0, 0, 200, 64],
    place: 'tapete',
    art: (c1, c2) => (
      <>
        <ellipse cx={100} cy={36} rx={96} ry={25} fill={dk(c1, 0.16)} />
        <ellipse cx={100} cy={32} rx={96} ry={25} fill={c1} />
        <ellipse cx={100} cy={32} rx={82} ry={19} fill="none" stroke={lt(c1, 0.3)} strokeWidth={2.4} strokeDasharray="1 7" strokeLinecap="round" />
        <Crater x={64} y={28} rx={15} c={c1} />
        <Crater x={132} y={38} rx={19} c={c1} />
        <Crater x={114} y={20} rx={8} c={c1} />
        <Crater x={156} y={26} rx={6} c={c1} />
        <path d={star(36, 38, 4.5)} fill={c2} />
        <path d={star(92, 44, 3.6)} fill={c2} />
        <path d={star(170, 40, 3.4)} fill={c2} />
        <path d={star(84, 16, 2.8)} fill={c2} />
      </>
    ),
  },
  'lua-banheira': {
    // banheira-cápsula branca com faixa c2, água c1 e espuma, em pezinhos de metal
    vb: [0, -14, 170, 92],
    art: (c1, c2) => (
      <>
        <ellipse cx={36} cy={74} rx={7} ry={3.4} fill={dk(METAL, 0.2)} />
        <ellipse cx={134} cy={74} rx={7} ry={3.4} fill={dk(METAL, 0.2)} />
        <path d="M151 26 V4 Q151 -6 141 -6 H134" stroke={dk(METAL, 0.1)} strokeWidth={5} fill="none" strokeLinecap="round" />
        <circle cx={133} cy={-6} r={3.6} fill={METAL} />
        <circle cx={158} cy={18} r={4} fill={c2} />
        <path d="M8 30 H162 Q168 30 166 40 Q160 72 130 72 H40 Q10 72 4 40 Q2 30 8 30 Z" fill="#F4F2FB" />
        <path d="M120 30 H162 Q168 30 166 40 Q160 72 130 72 H110 Q142 66 146 40 Z" fill={dk('#F4F2FB', 0.1)} />
        {R(10, 44, 150, 7, 3.5, c2)}
        {[44, 70, 96, 122].map((x) => (
          <g key={x}>
            <circle cx={x} cy={60} r={4.6} fill={dk(c2, 0.15)} />
            <circle cx={x} cy={60} r={3} fill={GLASS} />
          </g>
        ))}
        {R(4, 24, 162, 10, 5, WHITE)}
        {R(14, 25, 142, 6, 3, c1)}
        {[[34, 22, 7], [46, 18, 8], [60, 22, 6], [108, 22, 6], [120, 18, 7], [132, 22, 5]].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} fill={WHITE} />
        ))}
        <circle cx={44} cy={15} r={2.4} fill={lt(c1, 0.5)} />
        <circle cx={80} cy={8} r={3} fill="none" stroke={lt(c1, 0.1)} strokeWidth={1.4} />
        <circle cx={92} cy={0} r={2} fill="none" stroke={lt(c1, 0.1)} strokeWidth={1.2} />
      </>
    ),
  },
  'lua-rodinha': {
    // rodinha de correr num suporte de metal: aro c1 com estrelinhas c2 e um planetinha no meio
    vb: [0, 0, 116, 126],
    art: (c1, c2) => (
      <>
        <ellipse cx={58} cy={120} rx={44} ry={5} fill={dk(c1, 0.4)} opacity={0.2} />
        <path d="M58 58 L30 120" stroke={dk(METAL, 0.2)} strokeWidth={6} strokeLinecap="round" />
        <path d="M58 58 L86 120" stroke={METAL} strokeWidth={6} strokeLinecap="round" />
        <circle cx={58} cy={58} r={50} fill={lt(c1, 0.55)} />
        <circle cx={58} cy={58} r={44} fill={lt(c1, 0.75)} />
        {[0, 60, 120].map((a) => (
          <path key={a} d={`M${58 + Math.cos((a * Math.PI) / 180) * 44} ${58 + Math.sin((a * Math.PI) / 180) * 44} L${58 - Math.cos((a * Math.PI) / 180) * 44} ${58 - Math.sin((a * Math.PI) / 180) * 44}`} stroke={lt(c1, 0.25)} strokeWidth={3} strokeLinecap="round" />
        ))}
        <circle cx={58} cy={58} r={47} fill="none" stroke={c1} strokeWidth={8} />
        <path d="M22 30 A47 47 0 0 1 58 11" stroke={WHITE} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.4} />
        {[30, 100, 170, 240, 310].map((a) => (
          <path key={a} d={star(58 + Math.cos((a * Math.PI) / 180) * 47, 58 + Math.sin((a * Math.PI) / 180) * 47, 3.4)} fill={c2} />
        ))}
        <circle cx={58} cy={58} r={11} fill={c2} />
        <path d="M64 49 A11 11 0 0 1 64 67 A13 13 0 0 0 64 49 Z" fill={dk(c2, 0.15)} />
        <ellipse cx={58} cy={58} rx={18} ry={4.4} fill="none" stroke={dk(c1, 0.1)} strokeWidth={2.4} transform="rotate(-18 58 58)" />
        {R(22, 118, 72, 5, 2.5, METAL)}
      </>
    ),
  },
  'lua-planta': {
    // plantinha espacial numa redoma de vidro: folhas verde-água e botões c1 brilhando
    vb: [0, 0, 78, 110],
    art: (c1) => (
      <>
        <Box x={14} y={90} w={44} h={14} d={14} c={METAL} />
        {R(20, 95, 32, 3, 1.5, GLASS)}
        <ellipse cx={39.5} cy={86} rx={20} ry={4} fill={dk(METAL, 0.35)} />
        <path d="M39 86 Q36 64 28 48 M40 86 Q44 62 54 44 M40 86 Q40 60 41 34" stroke={dk(TEAL, 0.2)} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <Leaf x={39} y={86} a={-42} s={0.62} c={TEAL} />
        <Leaf x={40} y={86} a={40} s={0.6} c={dk(TEAL, 0.1)} />
        <Leaf x={39} y={86} a={-12} s={0.7} c={lt(TEAL, 0.12)} />
        <Leaf x={40} y={86} a={16} s={0.66} c={TEAL} />
        {[[28, 48, 5], [54, 44, 5.5], [41, 34, 6]].map(([x, y, r]) => (
          <g key={x}>
            <circle cx={x} cy={y} r={r + 4} fill={c1} opacity={0.22} />
            <circle cx={x} cy={y} r={r} fill={c1} />
            <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.3} fill={WHITE} opacity={0.7} />
          </g>
        ))}
        <path d="M14 90 V46 Q14 14 39 14 Q64 14 64 46 V90" fill="#DDF4FF" opacity={0.3} />
        <path d="M14 90 V46 Q14 14 39 14 Q64 14 64 46 V90" fill="none" stroke={WHITE} strokeWidth={2} opacity={0.7} />
        <path d="M21 72 V46 Q21 26 33 21" stroke={WHITE} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.6} />
        <circle cx={39} cy={11} r={4} fill={METAL} />
      </>
    ),
  },
  'lua-telescopio': {
    // telescópio c1 com faixa c2 num tripé de metal, apontado para o céu
    vb: [0, 0, 98, 126],
    art: (c1, c2) => (
      <>
        <path d="M48 66 L50 122" stroke={dk(METAL, 0.24)} strokeWidth={5} strokeLinecap="round" />
        <path d="M48 66 L20 122 M48 66 L76 122" stroke={METAL} strokeWidth={5} strokeLinecap="round" />
        <g transform="rotate(-34 48 60)">
          {R(10, 50, 78, 22, 10, c1)}
          {R(14, 50, 70, 6, 3, lt(c1, 0.28))}
          {R(14, 66, 70, 5, 2.5, dk(c1, 0.14))}
          {R(80, 45, 14, 32, 5, dk(c1, 0.18))}
          {R(84, 49, 6, 24, 3, GLASS)}
          {R(32, 49, 8, 24, 2, c2)}
          {R(2, 55, 12, 12, 4, dk(c1, 0.28))}
        </g>
        <circle cx={48} cy={64} r={6} fill={c2} />
        <circle cx={46.5} cy={62.5} r={2} fill={WHITE} opacity={0.6} />
        <path d={star(86, 8, 5)} fill={c2} />
        <path d={star(70, 4, 3)} fill={lt(c2, 0.3)} />
      </>
    ),
  },
  'lua-quadro': {
    // quadro de parede com moldura c1: a Terra vista do chão da Lua, no céu estrelado
    vb: [0, 0, 92, 86],
    place: 'parede',
    art: (c1) => (
      <>
        {R(2, 4, 88, 80, 8, dk(c1, 0.22))}
        {R(2, 2, 88, 78, 8, c1)}
        {R(10, 9, 72, 63, 4, NIGHT)}
        {[[18, 18], [30, 30], [74, 16], [22, 44], [70, 40], [40, 14]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={1.3} fill={WHITE} opacity={0.85} />
        ))}
        <circle cx={53} cy={33} r={15} fill="#5BB8F0" />
        <path d="M44 24 Q50 20 54 26 Q50 32 46 30 Q42 28 44 24 Z M56 34 Q64 32 66 38 Q60 46 55 42 Q52 38 56 34 Z" fill="#6FCB7A" />
        <path d="M60 20 A15 15 0 0 1 60 46 A18 18 0 0 0 60 20 Z" fill={dk('#5BB8F0', 0.2)} />
        <path d="M42 38 Q48 36 52 40" stroke={WHITE} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.7} />
        <path d="M10 58 Q30 48 50 56 Q66 62 82 52 V68 Q82 72 78 72 H14 Q10 72 10 68 Z" fill={MOON_GREY} />
        <ellipse cx={30} cy={62} rx={6} ry={2} fill={dk(MOON_GREY, 0.18)} />
        <ellipse cx={64} cy={65} rx={4} ry={1.4} fill={dk(MOON_GREY, 0.18)} />
        <Shine x={6} y={8} h={26} o={0.4} />
      </>
    ),
  },
};
