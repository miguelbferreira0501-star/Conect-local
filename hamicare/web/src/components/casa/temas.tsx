// Coleção "Casa", peças dos quartos temáticos do Lumbi+ (desenho próprio, no mesmo estilo chapado 3/4 das
// outras): Fundo do mar (cama de concha, escotilha, corais, algas, baú do tesouro, água-viva, tapete de
// estrela-do-mar, poltrona de concha), Noite estrelada (cama de nuvem, abajur de lua, móbile, telescópio,
// pufe de estrela, tapete de nuvem, janela de lua) e Jardim encantado (cama de flor, cogumelo de luz, toco,
// arco de flores, pote de vaga-lumes, tapete de flor, poltrona de tulipa).
import type { ReactNode } from 'react';
import { Box, CREAM, Flower, Leaf, LEAF, LEAF_DK, LEAF_LT, Pillow, R, Shine, WHITE, WOOD, WOOD_DK, WOOD_LT, dk, lt, poly, type CasaPiece } from './base';

const GOLD = '#F2C46B';

/** Cama (mesma base da cama de casal): colchão, edredom c1 e travesseiros; a cabeceira vem de fora. */
function bed(c1: string, c2: string, head: ReactNode, quilt?: ReactNode): ReactNode {
  const ox = 40;
  const oy = 32;
  return (
    <>
      {head}
      <Box x={8} y={102} w={164} h={18} d={80} c={WOOD} />
      <Box x={10} y={84} w={160} h={18} d={78} c={CREAM} />
      <Pillow x={28 + ox * 0.82} y={40} w={58} h={18} c={WHITE} a={-3} />
      <Pillow x={92 + ox * 0.82} y={40} w={58} h={18} c={lt(c2, 0.5)} a={3} />
      {poly([[6, 84], [174, 84], [174 + ox * 0.62, 84 - oy * 0.62], [6 + ox * 0.62, 84 - oy * 0.62]], lt(c1, 0.14))}
      {poly([[5 + ox * 0.62, 84 - oy * 0.62], [175 + ox * 0.62, 84 - oy * 0.62], [177 + ox * 0.7, 84 - oy * 0.72], [7 + ox * 0.7, 84 - oy * 0.72]], WHITE)}
      {poly([[174, 84], [174 + ox * 0.62, 84 - oy * 0.62], [174 + ox * 0.62, 106 - oy * 0.62], [174, 110]], dk(c1, 0.18))}
      <path d="M4 84 H176 V104 Q176 112 168 112 H12 Q4 112 4 104 Z" fill={c1} />
      {R(4, 84, 172, 5, 2.5, lt(c1, 0.3))}
      {quilt}
      {R(12, 118, 9, 12, 3, WOOD_DK)}
      {R(159, 118, 9, 12, 3, WOOD_DK)}
    </>
  );
}

/** Estrela de cinco pontas centrada em (x, y). */
const star = (x: number, y: number, r: number, k = 0.45) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * k : r;
    return `${i ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(2)} ${(y + Math.sin(a) * rr).toFixed(2)}`;
  }).join(' ') + ' Z';

/** Nuvem fofa de bolinhas (base reta). */
const cloud = (x: number, y: number, w: number, h: number) =>
  `M${x} ${y + h} Q${x - h * 0.1} ${y + h * 0.4} ${x + w * 0.16} ${y + h * 0.42} Q${x + w * 0.18} ${y} ${x + w * 0.42} ${y + h * 0.12} Q${x + w * 0.58} ${y - h * 0.18} ${x + w * 0.74} ${y + h * 0.22} Q${x + w * 1.02} ${y + h * 0.2} ${x + w} ${y + h} Z`;

export const TEMAS: Record<string, CasaPiece> = {
  // ------------------------------------------------------------------ Fundo do mar
  'cama-concha': {
    // cama com cabeceira de concha em leque (c2) e edredom de ondinhas (c1)
    vb: [0, -6, 220, 138],
    art: (c1, c2) =>
      bed(
        c1,
        c2,
        <>
          <path d="M44 54 Q40 -4 126 -4 Q212 -4 208 54 Z" fill={dk(c2, 0.12)} />
          <path d="M40 52 Q36 -6 122 -6 Q208 -6 204 52 Z" fill={c2} />
          {[-62, -38, -14, 14, 38, 62].map((a) => (
            <path key={a} d={`M122 52 L${122 + Math.sin((a * Math.PI) / 180) * 80} ${52 - Math.cos((a * Math.PI) / 180) * 56}`} stroke={dk(c2, 0.14)} strokeWidth={3} strokeLinecap="round" />
          ))}
          <path d="M60 30 Q70 8 100 2" stroke={WHITE} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.45} />
          <ellipse cx={122} cy={52} rx={22} ry={8} fill={lt(c2, 0.3)} />
          <circle cx={122} cy={46} r={6} fill={WHITE} />
          <circle cx={120} cy={44} r={2} fill={WHITE} opacity={0.9} />
        </>,
        <path d="M8 100 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke={lt(c1, 0.4)} strokeWidth={3} fill="none" strokeLinecap="round" />,
      ),
  },
  escotilha: {
    // janela redonda de navio: aro com parafusos (c1) e o mar com um peixinho e bolhas
    vb: [0, 0, 100, 100],
    place: 'parede',
    art: (c1) => (
      <>
        <circle cx={52} cy={52} r={46} fill={dk(c1, 0.35)} opacity={0.35} />
        <circle cx={50} cy={50} r={46} fill={c1} />
        <circle cx={50} cy={50} r={46} fill="none" stroke={lt(c1, 0.3)} strokeWidth={3} strokeDasharray="60 300" />
        <circle cx={50} cy={50} r={34} fill={dk(c1, 0.2)} />
        <circle cx={50} cy={50} r={31} fill="#4FB3D9" />
        <path d="M19 58 Q34 50 50 58 T81 58 V70 Q66 84 50 81 Q30 80 19 64 Z" fill="#3A97C4" />
        <path d="M30 78 Q34 66 32 58 M38 80 Q44 70 40 60" stroke={LEAF} strokeWidth={3} fill="none" strokeLinecap="round" />
        <g transform="translate(56 42)">
          <ellipse rx={9} ry={6} fill="#FF9A4A" />
          <path d="M8 0 L15 -5 V5 Z" fill="#FF9A4A" />
          <path d="M-2 -6 V6" stroke={WHITE} strokeWidth={2.4} />
          <circle cx={-4} cy={-1} r={1.3} fill="#3B2433" />
        </g>
        {[[36, 34, 3], [40, 26, 2], [70, 60, 2.4]].map(([x, y, r]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill="none" stroke={WHITE} strokeWidth={1.4} opacity={0.85} />
        ))}
        <path d="M30 30 Q38 22 48 20" stroke={WHITE} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.5} />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <circle key={a} cx={50 + Math.cos((a * Math.PI) / 180) * 40} cy={50 + Math.sin((a * Math.PI) / 180) * 40} r={2.6} fill={lt(c1, 0.45)} />
        ))}
      </>
    ),
  },
  coral: {
    // coral de galhos (c1) numa pedra, com uma conchinha
    vb: [0, 0, 90, 104],
    art: (c1, c2) => (
      <>
        <g stroke={dk(c1, 0.12)} strokeWidth={11} strokeLinecap="round" fill="none" transform="translate(2 1)">
          <path d="M44 84 V40 M44 62 Q28 56 24 30 M44 54 Q60 50 64 22 M24 44 Q14 40 12 26 M62 38 Q74 36 76 24" />
        </g>
        <g stroke={c1} strokeWidth={10} strokeLinecap="round" fill="none">
          <path d="M44 84 V40 M44 62 Q28 56 24 30 M44 54 Q60 50 64 22 M24 44 Q14 40 12 26 M62 38 Q74 36 76 24" />
        </g>
        <g stroke={lt(c1, 0.35)} strokeWidth={3} strokeLinecap="round" fill="none">
          <path d="M42 70 V48 M26 40 Q24 34 25 30" />
        </g>
        {[[44, 40], [24, 30], [64, 22], [12, 26], [76, 24]].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r={2} fill={lt(c1, 0.5)} />
        ))}
        <path d="M14 104 Q10 86 30 82 Q46 76 62 82 Q82 86 78 104 Z" fill="#B9A6C9" />
        <path d="M58 104 Q60 90 78 92 Q84 96 80 104 Z" fill="#A592B8" />
        <path d="M20 92 Q32 84 44 86" stroke={WHITE} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.35} />
        <path d="M26 104 Q26 94 34 94 Q42 94 42 104 Z" fill={c2} />
        <path d="M34 95 V104 M30 97 L29 104 M38 97 L39 104" stroke={dk(c2, 0.15)} strokeWidth={1.2} />
      </>
    ),
  },
  algas: {
    // três algas compridas balançando, numa base de pedrinhas
    vb: [0, 0, 70, 140],
    art: (c1) => (
      <>
        <path d="M20 132 Q8 104 20 80 Q32 56 18 30 Q14 18 20 8 Q30 30 30 52 Q30 78 24 100 Q22 116 28 132 Z" fill={dk(c1, 0.1)} />
        <path d="M36 132 Q46 106 34 82 Q24 60 38 36 Q44 22 38 14 Q50 30 48 54 Q46 80 44 100 Q42 116 46 132 Z" fill={c1} />
        <path d="M50 132 Q60 112 52 94 Q46 80 56 62 Q62 74 62 90 Q62 110 58 132 Z" fill={lt(c1, 0.15)} />
        <path d="M40 120 Q44 96 38 76 Q34 60 40 44" stroke={lt(c1, 0.4)} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        {[[8, 132, 9], [26, 134, 8], [48, 133, 10], [62, 134, 7]].map(([x, y, r]) => (
          <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.6} fill={x % 2 ? '#C9B8D8' : '#B4A3C6'} />
        ))}
        <circle cx={56} cy={40} r={3} fill="none" stroke={WHITE} strokeWidth={1.4} opacity={0.8} />
        <circle cx={60} cy={30} r={2} fill="none" stroke={WHITE} strokeWidth={1.2} opacity={0.8} />
      </>
    ),
  },
  'bau-tesouro': {
    // baú do tesouro aberto: madeira, cintas douradas, pérolas e moedas
    vb: [0, -30, 120, 118],
    art: (c1) => (
      <>
        {/* tampa aberta, inclinada para trás */}
        <path d="M14 22 Q14 -24 58 -26 Q100 -24 100 22 Z" fill={dk(c1, 0.12)} />
        <path d="M18 20 Q20 -18 58 -20 Q96 -18 96 20 Z" fill={c1} />
        <path d="M54 -20 H62 V20 H54 Z M24 -2 H30 V20 H24 Z M86 -2 H92 V20 H86 Z" fill={GOLD} />
        {/* tesouro */}
        {[[30, 22, 8], [44, 16, 9], [60, 18, 9], [74, 14, 8], [88, 22, 7], [52, 10, 6]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#FFD66B' : '#F7C14F'} />
        ))}
        {[[38, 12], [66, 8], [80, 18]].map(([x, y]) => (
          <g key={x}>
            <circle cx={x} cy={y} r={4.4} fill={WHITE} />
            <circle cx={x - 1.4} cy={y - 1.4} r={1.4} fill="#E8F0FF" />
          </g>
        ))}
        <path d="M60 4 L64 -2 L68 4 L64 10 Z" fill="#7FD1E8" />
        <Box x={10} y={26} w={94} h={58} d={22} c={c1} />
        {R(10, 26, 94, 7, 2, GOLD)}
        {R(10, 70, 94, 7, 2, dk(GOLD, 0.08))}
        {R(26, 26, 8, 58, 2, GOLD)}
        {R(80, 26, 8, 58, 2, GOLD)}
        {R(50, 42, 14, 16, 3, GOLD)}
        <circle cx={57} cy={49} r={2.4} fill={dk(c1, 0.3)} />
        {R(56, 50, 2, 5, 1, dk(c1, 0.3))}
        <Shine x={14} y={36} h={26} o={0.25} />
      </>
    ),
  },
  'agua-viva': {
    // luminária pendurada de água-viva (c1) que brilha
    vb: [0, 0, 80, 140],
    place: 'parede',
    art: (c1, c2) => (
      <>
        <path d="M40 0 V44" stroke={dk(c1, 0.3)} strokeWidth={2} />
        <ellipse cx={40} cy={74} rx={40} ry={34} fill={c1} opacity={0.18} />
        {[16, 28, 40, 52, 64].map((x, i) => (
          <path key={x} d={`M${x} 70 q${i % 2 ? 6 : -6} 12 0 22 t0 22 t0 20`} stroke={i % 2 ? lt(c1, 0.25) : c2} strokeWidth={3.4} fill="none" strokeLinecap="round" opacity={0.9} />
        ))}
        <path d="M8 70 Q8 40 40 40 Q72 40 72 70 Q64 76 56 70 Q48 76 40 70 Q32 76 24 70 Q16 76 8 70 Z" fill={c1} />
        <path d="M14 62 Q16 48 34 44" stroke={WHITE} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.55} />
        <circle cx={30} cy={58} r={2.4} fill="#3B2433" />
        <circle cx={50} cy={58} r={2.4} fill="#3B2433" />
        <path d="M36 63 q4 3 8 0" stroke="#3B2433" strokeWidth={1.8} fill="none" strokeLinecap="round" />
        <ellipse cx={24} cy={63} rx={3.6} ry={2.2} fill="#FF8FB4" opacity={0.6} />
        <ellipse cx={56} cy={63} rx={3.6} ry={2.2} fill="#FF8FB4" opacity={0.6} />
      </>
    ),
  },
  'tapete-estrela': {
    vb: [0, 0, 170, 68],
    place: 'tapete',
    art: (c1, c2) => (
      <g transform="translate(85 36) scale(1 0.42)">
        <path d={star(0, 4, 84, 0.5)} fill={dk(c1, 0.16)} />
        <path d={star(0, 0, 84, 0.5)} fill={c1} stroke={c1} strokeWidth={10} strokeLinejoin="round" />
        <path d={star(0, 0, 60, 0.5)} fill={lt(c1, 0.22)} stroke={lt(c1, 0.22)} strokeWidth={8} strokeLinejoin="round" />
        {[0, 72, 144, 216, 288].map((a) =>
          [18, 32, 46].map((d) => <circle key={`${a}${d}`} cx={Math.cos(((a - 90) * Math.PI) / 180) * d} cy={Math.sin(((a - 90) * Math.PI) / 180) * d} r={4.4} fill={c2} />),
        )}
      </g>
    ),
  },
  'poltrona-concha': {
    // poltrona com encosto de concha (c1) e almofada (c2)
    vb: [0, -8, 120, 112],
    art: (c1, c2) => (
      <>
        <path d="M14 64 Q8 -8 62 -8 Q116 -8 110 64 Z" fill={dk(c1, 0.12)} />
        <path d="M10 62 Q4 -6 60 -6 Q116 -6 108 62 Z" fill={c1} />
        {[-56, -30, 0, 30, 56].map((a) => (
          <path key={a} d={`M59 62 L${59 + Math.sin((a * Math.PI) / 180) * 50} ${62 - Math.cos((a * Math.PI) / 180) * 64}`} stroke={dk(c1, 0.12)} strokeWidth={3} strokeLinecap="round" />
        ))}
        <path d="M24 40 Q26 12 52 4" stroke={WHITE} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.45} />
        <Box x={10} y={64} w={98} h={22} d={20} c={lt(c1, 0.1)} />
        <path d="M14 66 Q14 52 30 52 H88 Q104 52 104 66 Q104 74 88 74 H30 Q14 74 14 66 Z" fill={c2} />
        <path d="M24 58 H70" stroke={WHITE} strokeWidth={3} strokeLinecap="round" opacity={0.4} />
        {R(16, 86, 8, 14, 3, GOLD)}
        {R(94, 86, 8, 14, 3, GOLD)}
      </>
    ),
  },

  // ------------------------------------------------------------------ Noite estrelada
  'cama-nuvem': {
    // cama com cabeceira de nuvem e edredom de estrelinhas
    vb: [0, -6, 220, 138],
    art: (c1, c2) =>
      bed(
        c1,
        c2,
        <>
          <path d={cloud(40, -4, 168, 58)} fill={dk(WHITE, 0.14)} transform="translate(4 2)" />
          <path d={cloud(40, -4, 168, 58)} fill={WHITE} />
          <path d={cloud(62, 12, 126, 42)} fill={lt(c2, 0.62)} />
          <path d={star(160, 10, 9)} fill="#FFD66B" />
          <path d={star(70, 18, 6)} fill="#FFD66B" />
        </>,
        <>
          {[[26, 96, 5], [64, 102, 4], [104, 94, 5.5], [144, 102, 4], [164, 92, 3.4], [46, 92, 3]].map(([x, y, r]) => (
            <path key={x} d={star(x, y, r)} fill="#FFE27A" />
          ))}
        </>,
      ),
  },
  'abajur-lua': {
    // abajur de lua crescente que brilha, sobre uma base redondinha
    vb: [0, 0, 80, 116],
    art: (c1, c2) => (
      <>
        <circle cx={40} cy={46} r={40} fill="#FFE9A8" opacity={0.22} />
        <path d="M54 12 A34 34 0 1 0 60 76 A26 26 0 1 1 54 12 Z" fill={c1} />
        <path d="M44 20 A26 26 0 0 0 30 62" stroke={WHITE} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.5} />
        <circle cx={26} cy={50} r={2} fill="#3B2433" />
        <path d="M30 58 q3 2 6 0" stroke="#3B2433" strokeWidth={1.6} fill="none" strokeLinecap="round" />
        <path d={star(62, 34, 6)} fill={c2} />
        {R(36, 78, 8, 18, 3, WOOD)}
        <ellipse cx={40} cy={108} rx={28} ry={8} fill={WOOD_DK} />
        <ellipse cx={40} cy={102} rx={28} ry={8} fill={WOOD} />
        <ellipse cx={34} cy={100} rx={14} ry={3} fill={WOOD_LT} />
      </>
    ),
  },
  'mobile-estrelas': {
    // móbile de estrelas e lua pendurado
    vb: [0, 0, 140, 100],
    place: 'parede',
    art: (c1, c2) => (
      <>
        <path d="M70 0 V14" stroke={dk(c1, 0.3)} strokeWidth={2} />
        <path d="M14 18 Q70 6 126 18" stroke={WOOD} strokeWidth={4} fill="none" strokeLinecap="round" />
        {[[20, 52, 'e'], [46, 72, 'l'], [70, 44, 'e'], [94, 70, 'e'], [120, 50, 'n']].map(([x, y, k]) => (
          <g key={x as number}>
            <path d={`M${x} ${(x as number) < 70 ? 18 - ((70 - (x as number)) / 56) * 0 : 18} V${(y as number) - 10}`} stroke={dk(c1, 0.25)} strokeWidth={1.2} />
            {k === 'e' && <path d={star(x as number, y as number, 11)} fill={(x as number) % 4 ? c2 : '#FFD66B'} />}
            {k === 'l' && <path d={`M${(x as number) + 6} ${(y as number) - 12} A12 12 0 1 0 ${(x as number) + 8} ${(y as number) + 10} A9 9 0 1 1 ${(x as number) + 6} ${(y as number) - 12} Z`} fill={c1} />}
            {k === 'n' && <path d={cloud((x as number) - 14, (y as number) - 8, 28, 14)} fill={WHITE} />}
          </g>
        ))}
      </>
    ),
  },
  telescopio: {
    // telescópio num tripé de madeira, apontado para o céu
    vb: [0, 0, 96, 124],
    art: (c1, c2) => (
      <>
        <path d="M48 66 L20 122 M48 66 L76 122 M48 66 L50 122" stroke={WOOD_DK} strokeWidth={6} strokeLinecap="round" />
        <path d="M48 66 L22 120 M48 66 L74 120" stroke={WOOD} strokeWidth={4} strokeLinecap="round" />
        <g transform="rotate(-34 48 60)">
          {R(10, 50, 78, 22, 10, c1)}
          {R(10, 50, 78, 7, 3.5, lt(c1, 0.25))}
          {R(80, 46, 14, 30, 5, dk(c1, 0.15))}
          {R(84, 50, 6, 22, 3, '#BFE3F6')}
          {R(30, 49, 8, 24, 2, c2)}
          {R(2, 55, 12, 12, 4, dk(c1, 0.25))}
        </g>
        <circle cx={48} cy={64} r={6} fill={GOLD} />
      </>
    ),
  },
  'pufe-estrela': {
    // pufe em forma de estrela, visto de cima em 3/4
    vb: [0, 0, 100, 70],
    art: (c1) => (
      <>
        <g transform="translate(50 44) scale(1 0.5)">
          <path d={star(0, 22, 48, 0.55)} fill={dk(c1, 0.22)} stroke={dk(c1, 0.22)} strokeWidth={14} strokeLinejoin="round" />
          <path d={star(0, 0, 48, 0.55)} fill={c1} stroke={c1} strokeWidth={14} strokeLinejoin="round" />
          <path d={star(0, -2, 30, 0.55)} fill={lt(c1, 0.25)} stroke={lt(c1, 0.25)} strokeWidth={10} strokeLinejoin="round" />
        </g>
        <path d="M30 18 Q40 12 50 12" stroke={WHITE} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.5} />
      </>
    ),
  },
  'tapete-nuvem': {
    vb: [0, 0, 170, 66],
    place: 'tapete',
    art: (c1, c2) => {
      const puffs: [number, number, number, number][] = [[85, 36, 62, 22], [34, 34, 30, 17], [136, 34, 30, 17], [60, 22, 30, 15], [108, 22, 32, 15], [56, 46, 34, 14], [114, 46, 34, 14]];
      return (
        <>
          {puffs.map(([x, y, rx, ry], i) => (
            <ellipse key={`s${i}`} cx={x} cy={y + 5} rx={rx} ry={ry} fill={dk(c1, 0.14)} />
          ))}
          {puffs.map(([x, y, rx, ry], i) => (
            <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill={c1} />
          ))}
          <ellipse cx={85} cy={34} rx={48} ry={13} fill={lt(c1, 0.4)} />
          {[[58, 34], [85, 30], [112, 36]].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(1 0.6)`}>
              <path d={star(0, 0, 9)} fill={c2} />
            </g>
          ))}
        </>
      );
    },
  },
  'janela-lua': {
    // janela de arco com a noite: lua, estrelas e cortinas (c1)
    vb: [0, 0, 132, 128],
    place: 'parede',
    art: (c1, c2) => (
      <>
        <path d="M24 118 V48 Q24 12 66 12 Q108 12 108 48 V118 Z" fill={dk(WHITE, 0.14)} transform="translate(2 2)" opacity={0.5} />
        <path d="M24 118 V48 Q24 12 66 12 Q108 12 108 48 V118 Z" fill={WHITE} />
        <path d="M31 112 V49 Q31 19 66 19 Q101 19 101 49 V112 Z" fill="#2E3A7C" />
        <path d="M31 82 H101 V112 H31 Z" fill="#3D4C94" />
        <path d="M84 30 A12 12 0 1 0 88 52 A9 9 0 1 1 84 30 Z" fill="#FFE27A" />
        {[[44, 36, 3.4], [58, 50, 2.2], [46, 66, 2.6], [76, 70, 3], [92, 92, 2.2], [42, 96, 2]].map(([x, y, r]) => (
          <path key={`${x}${y}`} d={star(x, y, r)} fill="#FFF3B8" />
        ))}
        <path d="M66 19 V112 M31 66 H101" stroke={WHITE} strokeWidth={5} />
        <path d="M18 8 Q34 10 44 8 Q40 40 30 62 Q36 80 42 120 H18 Z" fill={c1} />
        <path d="M114 8 Q98 10 88 8 Q92 40 102 62 Q96 80 90 120 H114 Z" fill={c1} />
        {[[26, 30], [24, 90], [106, 40], [104, 100]].map(([x, y]) => (
          <path key={`${x}${y}`} d={star(x, y, 3)} fill={c2} />
        ))}
        {R(26, 58, 14, 6, 3, c2)}
        {R(92, 58, 14, 6, 3, c2)}
        {R(10, 4, 112, 6, 3, '#C9A27A')}
        {R(16, 114, 100, 8, 3, WHITE)}
        {R(16, 120, 100, 3, 1.5, dk(WHITE, 0.12))}
      </>
    ),
  },

  // ------------------------------------------------------------------ Jardim encantado
  'cama-flor': {
    // cama com cabeceira de flor (pétalas c2) e edredom de folhinhas
    vb: [0, -14, 220, 146],
    art: (c1, c2) =>
      bed(
        c1,
        c2,
        <>
          {[-70, -40, -12, 12, 40, 70].map((a, i) => (
            <ellipse key={a} cx={124 + Math.sin((a * Math.PI) / 180) * 56} cy={46 - Math.cos((a * Math.PI) / 180) * 40} rx={26} ry={34} transform={`rotate(${a} ${124 + Math.sin((a * Math.PI) / 180) * 56} ${46 - Math.cos((a * Math.PI) / 180) * 40})`} fill={i % 2 ? c2 : lt(c2, 0.18)} />
          ))}
          <ellipse cx={124} cy={46} rx={46} ry={18} fill={dk(c2, 0.08)} />
          <Leaf x={50} y={56} a={-60} s={0.9} c={LEAF} />
          <Leaf x={198} y={56} a={60} s={0.9} c={LEAF_LT} />
        </>,
        <>
          {[24, 66, 108, 150].map((x, i) => (
            <Leaf key={x} x={x} y={106} a={i % 2 ? 40 : -40} s={0.32} c={lt(c1, 0.35)} vein={false} />
          ))}
        </>,
      ),
  },
  cogumelo: {
    // luminária de cogumelo: chapéu (c1) com bolinhas, cabo que brilha
    vb: [0, 0, 90, 112],
    art: (c1, c2) => (
      <>
        <ellipse cx={45} cy={50} rx={44} ry={40} fill="#FFF1B8" opacity={0.25} />
        <path d="M34 108 Q30 80 36 52 H54 Q60 80 56 108 Z" fill={CREAM} />
        <path d="M48 52 H54 Q60 80 56 108 H50 Q54 80 48 52 Z" fill={dk(CREAM, 0.1)} />
        <ellipse cx={45} cy={108} rx={16} ry={4} fill={dk(CREAM, 0.16)} />
        <path d="M4 54 Q4 8 45 8 Q86 8 86 54 Q66 62 45 60 Q24 62 4 54 Z" fill={c1} />
        <path d="M4 54 Q24 62 45 60 Q66 62 86 54 Q86 60 80 62 Q60 68 45 66 Q28 68 10 62 Q4 60 4 54 Z" fill={dk(c1, 0.16)} />
        {[[24, 30, 6], [48, 20, 5], [68, 34, 7], [40, 42, 4]].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} fill={c2} />
        ))}
        <path d="M14 40 Q18 20 36 14" stroke={WHITE} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.4} />
        <circle cx={41} cy={80} r={2} fill="#3B2433" />
        <circle cx={51} cy={80} r={2} fill="#3B2433" />
        <path d="M43 86 q3 2 6 0" stroke="#3B2433" strokeWidth={1.5} fill="none" strokeLinecap="round" />
      </>
    ),
  },
  toco: {
    // toco de árvore que vira mesinha, com cogumelos e musgo
    vb: [0, -10, 100, 98],
    art: (c1, c2) => (
      <>
        <path d="M14 26 Q12 70 8 84 Q30 92 50 88 Q72 92 92 84 Q86 70 86 26 Z" fill={c1} />
        <path d="M66 28 H86 Q86 70 92 84 Q80 88 70 88 Q72 60 66 28 Z" fill={dk(c1, 0.16)} />
        <path d="M30 40 Q28 60 30 80 M50 44 Q52 64 50 84" stroke={dk(c1, 0.14)} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <ellipse cx={50} cy={26} rx={37} ry={13} fill="#EED3A6" />
        <ellipse cx={50} cy={26} rx={26} ry={8.6} fill="none" stroke="#D9B47E" strokeWidth={2} />
        <ellipse cx={50} cy={26} rx={13} ry={4.4} fill="none" stroke="#D9B47E" strokeWidth={2} />
        <path d="M12 30 Q22 22 30 32 Q24 36 12 30 Z" fill={LEAF} />
        <g transform="translate(78 84)">
          <path d="M-3 0 V-10 H3 V0 Z" fill={CREAM} />
          <path d="M-9 -9 Q0 -22 9 -9 Z" fill={c2} />
          <circle cx={-2} cy={-13} r={1.6} fill={WHITE} />
        </g>
        <g transform="translate(18 86)">
          <path d="M-2 0 V-7 H2 V0 Z" fill={CREAM} />
          <path d="M-6 -6 Q0 -15 6 -6 Z" fill={c2} />
        </g>
        {/* xícara e livrinho em cima */}
        {R(30, 8, 22, 8, 2, '#8EC6E8')}
        {R(32, 2, 18, 6, 2, '#F4A7BE')}
        <path d="M60 22 V8 Q60 4 64 4 H70 Q74 4 74 8 V22 Z" fill={WHITE} />
        <path d="M74 10 q5 0 5 5 t-5 5" stroke={WHITE} strokeWidth={2.4} fill="none" />
      </>
    ),
  },
  'arco-flores': {
    // arco de folhas e flores para a parede
    vb: [0, 0, 150, 110],
    place: 'parede',
    art: (c1, c2) => (
      <>
        <path d="M12 108 Q8 10 75 8 Q142 10 138 108" stroke={WOOD} strokeWidth={6} fill="none" strokeLinecap="round" />
        {Array.from({ length: 13 }, (_, i) => {
          const t = i / 12;
          const a = Math.PI * (1 - t);
          const x = 75 + Math.cos(a) * 64;
          const y = 104 - Math.sin(a) * 94;
          return <Leaf key={i} x={x} y={y} a={(t - 0.5) * 180 + (i % 2 ? 50 : -50)} s={0.42} c={i % 3 ? LEAF : LEAF_LT} vein={false} />;
        })}
        {Array.from({ length: 7 }, (_, i) => {
          const t = (i + 0.5) / 7;
          const a = Math.PI * (1 - t);
          return <Flower key={i} x={75 + Math.cos(a) * 64} y={104 - Math.sin(a) * 94} r={8} c={i % 2 ? c1 : c2} />;
        })}
      </>
    ),
  },
  'pote-vagalumes': {
    // pote de vidro com vaga-lumes acesos e tampa de pano
    vb: [0, 0, 70, 96],
    art: (c1, c2) => (
      <>
        <circle cx={35} cy={56} r={34} fill="#FFF3A8" opacity={0.25} />
        <path d="M14 30 Q8 30 8 40 V82 Q8 94 22 94 H48 Q62 94 62 82 V40 Q62 30 56 30 Z" fill="#CFEAF5" opacity={0.75} />
        <path d="M48 32 Q60 34 60 46 V82 Q60 92 50 93 Q54 70 48 32 Z" fill={WHITE} opacity={0.3} />
        {[[24, 56], [40, 48], [32, 72], [48, 66], [22, 80], [44, 84]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={6} fill="#FFF07A" opacity={0.45} />
            <circle cx={x} cy={y} r={2.8} fill="#FFE347" />
          </g>
        ))}
        {R(12, 22, 46, 10, 3, c1)}
        <path d="M10 22 Q20 12 35 14 Q50 12 60 22 Z" fill={c1} />
        <path d="M14 30 H56" stroke={c2} strokeWidth={3} />
        <circle cx={56} cy={30} r={3.4} fill={c2} />
        <path d="M14 46 V80" stroke={WHITE} strokeWidth={4} strokeLinecap="round" opacity={0.55} />
      </>
    ),
  },
  'tapete-flor': {
    vb: [0, 0, 170, 68],
    place: 'tapete',
    art: (c1, c2) => (
      <g transform="translate(85 34) scale(1 0.42)">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse key={a} cx={Math.cos((a * Math.PI) / 180) * 46} cy={Math.sin((a * Math.PI) / 180) * 46 + 10} rx={38} ry={34} fill={dk(c1, 0.14)} />
        ))}
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse key={a} cx={Math.cos((a * Math.PI) / 180) * 46} cy={Math.sin((a * Math.PI) / 180) * 46} rx={38} ry={34} fill={c1} />
        ))}
        <circle r={40} fill={c2} />
        <circle r={26} fill={lt(c2, 0.3)} />
      </g>
    ),
  },
  'poltrona-flor': {
    // poltrona de tulipa: pétalas (c1) em volta e a almofada (c2)
    vb: [0, -10, 110, 112],
    art: (c1, c2) => (
      <>
        <path d="M54 92 V102" stroke={LEAF_DK} strokeWidth={8} />
        <ellipse cx={54} cy={100} rx={26} ry={6} fill={LEAF_DK} />
        <ellipse cx={54} cy={98} rx={26} ry={6} fill={LEAF} />
        <path d="M10 40 Q4 -8 34 -8 Q40 24 54 30 Q68 24 74 -8 Q104 -8 98 40 Q96 88 54 92 Q12 88 10 40 Z" fill={c1} />
        <path d="M30 2 Q54 -14 78 2 Q70 28 54 32 Q38 28 30 2 Z" fill={dk(c1, 0.14)} />
        <path d="M74 -8 Q104 -8 98 40 Q96 88 54 92 Q86 76 84 36 Q84 6 74 -8 Z" fill={dk(c1, 0.12)} />
        <path d="M22 14 Q20 40 30 60" stroke={WHITE} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.4} />
        <ellipse cx={54} cy={54} rx={34} ry={13} fill={c2} />
        <ellipse cx={50} cy={50} rx={20} ry={5} fill={WHITE} opacity={0.3} />
        <Leaf x={14} y={98} a={-70} s={0.5} c={LEAF_LT} vein={false} />
        <Leaf x={94} y={98} a={70} s={0.5} c={LEAF} vein={false} />
      </>
    ),
  },
};

