// Coleção "Casa": sala (sofá, poltrona, cadeira, pufe, banquinho, mesas, escrivaninha, TV, piano, lareira,
// luminárias, cabideiro). Ver base.tsx para o estilo.
import type { ReactNode } from 'react';
import { Box, CREAM, Drawer, Flower, INK, Knob, Leaf, METAL, Pillow, Pot, R, Shine, Tulip, WHITE, WOOD, WOOD_DK, dk, lt, poly, type CasaPiece } from './base';

/** Estofado em 3/4 (sofá de `seats` lugares ou poltrona): encosto com ondinhas, assento com almofadas e braços roliços. */
export function Sofa(c1: string, c2: string, seats: number): ReactNode {
  const sw = seats === 1 ? 62 : 56;
  const w = sw * seats + 8;
  const d = 44;
  const ox = d * 0.5;
  const oy = d * 0.4;
  const x0 = 22;
  const yS = 70; // frente do assento
  const yB = yS - oy; // fundo do assento
  const bumps = Array.from({ length: seats }, (_, i) => {
    const a = x0 + ox + 4 + i * sw;
    return `Q${a + sw / 2} ${yB - 50} ${a + sw} ${yB - 40}`;
  }).join(' ');
  return (
    <>
      {/* encosto (atrás do assento) */}
      {/* as pontas do encosto descem arredondadas até o rolo do braço (sem quina reta aparecendo em cima dele) */}
      <path d={`M${x0 + ox - 2} ${yB + 2} V${yB - 16} C${x0 + ox - 4} ${yB - 34} ${x0 + ox - 4} ${yB - 41} ${x0 + ox + 4} ${yB - 40} ${bumps} C${x0 + ox + w + 4} ${yB - 41} ${x0 + ox + w + 4} ${yB - 34} ${x0 + ox + w + 2} ${yB - 16} V${yB + 2} Z`} fill={c1} />
      {Array.from({ length: seats }, (_, i) => (
        <path key={i} d={`M${x0 + ox + 10 + i * sw} ${yB} V${yB - 30} Q${x0 + ox + 4 + i * sw + sw / 2} ${yB - 42} ${x0 + ox - 2 + (i + 1) * sw} ${yB - 30} V${yB} Z`} fill={dk(c1, 0.07)} />
      ))}
      {Array.from({ length: seats }, (_, i) => (
        <circle key={i} cx={x0 + ox + 4 + i * sw + sw / 2} cy={yB - 22} r={2} fill={dk(c1, 0.2)} />
      ))}
      {/* almofadas de enfeite */}
      {seats > 1 && <Pillow x={x0 + ox + 8} y={yB - 26} w={30} h={24} c={c2} a={-10} />}
      {seats > 2 && <Pillow x={x0 + ox + w - 40} y={yB - 26} w={30} h={24} c={lt(c2, 0.4)} a={10} />}
      {seats === 1 && <Pillow x={x0 + ox + 14} y={yB - 24} w={34} h={24} c={c2} a={-6} />}
      {/* assento */}
      <Box x={x0} y={yS} w={w} h={30} d={d} c={c1} top={lt(c1, 0.16)} />
      {Array.from({ length: seats }, (_, i) => (
        <g key={i}>
          {poly(
            [
              [x0 + 3 + i * sw, yS - 2],
              [x0 + 1 + (i + 1) * sw, yS - 2],
              [x0 + 1 + (i + 1) * sw + ox * 0.82, yS - oy * 0.82 - 1],
              [x0 + 3 + i * sw + ox * 0.82, yS - oy * 0.82 - 1],
            ],
            lt(c1, 0.24),
          )}
          {R(x0 + 3 + i * sw, yS - 3, sw - 2, 14, 6, lt(c1, 0.1))}
          {R(x0 + 8 + i * sw, yS - 1, sw - 16, 2.4, 1.2, WHITE, 0.35)}
        </g>
      ))}
      {R(x0, yS + 22, w, 8, 4, dk(c1, 0.08))}
      {/* braços roliços: o rolo de cima vai da frente para o fundo, a frente é redonda */}
      {[x0 - 16, x0 + w - 4].map((ax, i) => (
        <g key={ax}>
          {/* lado de dentro do braço esquerdo: fecha o vão entre o rolo e o assento (antes dava para ver o chão por ali) */}
          {i === 0 &&
            poly(
              [
                [ax + 12, yS - 20],
                [ax + 12 + ox, yS - 20 - oy],
                [ax + 20 + ox, yS - oy + 2],
                [ax + 20, yS + 2],
              ],
              dk(c1, 0.08),
            )}
          {i === 1 &&
            poly(
              [
                [ax + 20, yS - 18],
                [ax + 20 + ox, yS - 18 - oy],
                [ax + 20 + ox, yS + 30 - oy],
                [ax + 20, yS + 30],
              ],
              dk(c1, 0.2),
            )}
          <path d={`M${ax + 10} ${yS - 16} L${ax + 10 + ox} ${yS - 16 - oy}`} stroke={lt(c1, 0.14)} strokeWidth={20} strokeLinecap="round" />
          <path d={`M${ax + 6} ${yS - 21} L${ax + 6 + ox} ${yS - 21 - oy}`} stroke={WHITE} strokeOpacity={0.25} strokeWidth={4} strokeLinecap="round" />
          {R(ax, yS - 26, 20, 56, 10, c1)}
          <circle cx={ax + 10} cy={yS - 14} r={4.5} fill={dk(c1, 0.1)} />
          {R(ax + 3, yS - 20, 3.4, 14, 1.7, WHITE, 0.3)}
        </g>
      ))}
      {/* pezinhos */}
      {R(x0 - 10, yS + 30, 7, 9, 2.5, WOOD_DK)}
      {R(x0 + w + 3, yS + 30, 7, 9, 2.5, WOOD_DK)}
    </>
  );
}

export const SALA: Record<string, CasaPiece> = {
  sofa: { vb: [0, -6, 232, 116], art: (c1, c2) => Sofa(c1, c2, 3) },
  poltrona: { vb: [0, -6, 140, 116], art: (c1, c2) => Sofa(c1, c2, 1) },

  cadeira: {
    // cadeira de madeira (c1) com almofadinha (c2)
    vb: [0, 0, 74, 120],
    art: (c1, c2) => (
      <>
        {/* encosto no fundo (na beirada de trás do assento) */}
        {R(26, 10, 5, 66, 2.5, dk(c1, 0.12))}
        {R(60, 10, 5, 66, 2.5, dk(c1, 0.12))}
        {R(24, 6, 43, 22, 8, c1)}
        {R(28, 10, 35, 4, 2, WHITE, 0.3)}
        {R(29, 34, 33, 5, 2, c1)}
        {/* pernas de trás */}
        {R(26, 70, 5, 36, 2.5, dk(c1, 0.25))}
        {R(60, 70, 5, 36, 2.5, dk(c1, 0.25))}
        <Box x={6} y={76} w={50} h={7} d={30} c={c1} />
        <path d="M8 76 Q6 66 20 64 H60 Q70 64 70 68 L56 76 Z" fill={c2} />
        <path d="M14 68 Q34 63 52 67" stroke={WHITE} strokeWidth={2} fill="none" opacity={0.4} strokeLinecap="round" />
        {R(8, 83, 6, 34, 3, dk(c1, 0.1))}
        {R(48, 83, 6, 34, 3, dk(c1, 0.1))}
      </>
    ),
  },

  pufe: {
    // pufe redondo capitonê
    vb: [0, 0, 84, 74],
    art: (c1, c2) => (
      <>
        <path d="M6 26 V52 Q6 70 42 70 Q78 70 78 52 V26 Z" fill={c1} />
        <path d="M54 30 Q78 30 78 26 V52 Q78 66 58 69 Z" fill={dk(c1, 0.14)} />
        <ellipse cx={42} cy={26} rx={36} ry={14} fill={lt(c1, 0.2)} />
        {[[42, 26], [26, 24], [58, 24], [34, 31], [50, 31], [42, 18]].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r={1.8} fill={dk(c1, 0.22)} />
        ))}
        <path d="M8 56 Q42 72 76 56" stroke={c2} strokeWidth={3} fill="none" />
        <Shine x={12} y={32} h={16} />
      </>
    ),
  },

  banquinho: {
    // banquinho de madeira de três pés
    vb: [0, 0, 64, 70],
    art: (c1) => (
      <>
        {R(14, 20, 6, 48, 3, dk(c1, 0.15))}
        {R(44, 20, 6, 48, 3, dk(c1, 0.15))}
        {R(29, 22, 6, 44, 3, dk(c1, 0.3))}
        {R(16, 48, 32, 4, 2, dk(c1, 0.2))}
        <ellipse cx={32} cy={20} rx={28} ry={8} fill={dk(c1, 0.18)} />
        <ellipse cx={32} cy={16} rx={28} ry={9} fill={lt(c1, 0.15)} />
        <ellipse cx={26} cy={14} rx={10} ry={3} fill={WHITE} opacity={0.3} />
      </>
    ),
  },

  'mesa-centro': {
    // mesinha de centro baixa com xícara, livro e vasinho
    vb: [0, -22, 136, 84],
    art: (c1, c2) => (
      <>
        {R(14, 40, 6, 20, 3, dk(c1, 0.3))}
        {R(104, 30, 6, 20, 3, dk(c1, 0.3))}
        <Box x={6} y={30} w={104} h={9} d={44} c={c1} />
        {R(10, 39, 7, 22, 3, dk(c1, 0.12))}
        {R(99, 39, 7, 22, 3, dk(c1, 0.12))}
        {/* em cima */}
        {R(26, 16, 30, 7, 2, '#7FB2DE')}
        {R(28, 11, 26, 6, 2, '#F4A7BE')}
        <path d="M70 12 H82 V20 Q82 24 76 24 Q70 24 70 20 Z" fill={WHITE} />
        <path d="M82 14 Q87 14 86 18 Q85 21 81 20" stroke={WHITE} strokeWidth={2} fill="none" />
        <ellipse cx={76} cy={24} rx={9} ry={2.4} fill={lt(c2, 0.4)} />
        <Pot cx={98} y={6} w={10} h={10} c={c2} rim={false} />
        <Flower x={96} y={-4} r={4} c="#F49BB0" />
        <Flower x={102} y={-8} r={3.4} c="#FFFFFF" />
      </>
    ),
  },

  mesa: {
    // mesinha redonda de pé central com toalhinha, vela e copinho
    vb: [0, -30, 116, 116],
    art: (c1, c2) => (
      <>
        {R(53, 34, 10, 42, 3, dk(c1, 0.15))}
        <ellipse cx={58} cy={80} rx={26} ry={6} fill={dk(c1, 0.2)} />
        <ellipse cx={58} cy={33} rx={54} ry={16} fill={dk(c1, 0.18)} />
        <ellipse cx={58} cy={28} rx={54} ry={16} fill={lt(c1, 0.12)} />
        {/* toalhinha */}
        <path d="M24 26 Q58 12 92 26 Q90 38 58 42 Q26 38 24 26 Z" fill={c2} opacity={0.85} />
        {/* vela */}
        <ellipse cx={46} cy={26} rx={8} ry={2.6} fill={METAL} />
        {R(43, 4, 6, 22, 2, CREAM)}
        <path d="M46 -6 Q50 0 46 4 Q42 0 46 -6 Z" fill="#FFB547" />
        <ellipse cx={46} cy={-1} rx={10} ry={10} fill="#FFE9A6" opacity={0.35} />
        {/* copinho */}
        <path d="M66 10 H76 L75 26 H67 Z" fill="#CFE9F5" opacity={0.9} />
        {R(67, 18, 8, 8, 1, '#F4A7BE', 0.7)}
      </>
    ),
  },

  escrivaninha: {
    // escrivaninha com gaveteiro, notebook, caneca, luminária e plantinha
    vb: [0, -46, 160, 152],
    art: (c1, c2) => (
      <>
        {R(14, 46, 7, 54, 3, dk(c1, 0.3))}
        <Box x={4} y={40} w={128} h={8} d={34} c={c1} />
        {R(8, 48, 7, 54, 3, dk(c1, 0.12))}
        <Box x={84} y={48} w={44} h={54} d={30} c={c1} side={dk(c1, 0.24)} />
        <Drawer x={88} y={52} w={36} h={22} c={c1} knob={c2} />
        <Drawer x={88} y={77} w={36} h={22} c={c1} knob={c2} />
        {/* notebook */}
        <path d="M38 34 L44 6 H82 L78 34 Z" fill="#9AA3BD" />
        <path d="M42 30 L46 10 H78 L75 30 Z" fill="#CFE9F5" />
        <path d="M30 34 H88 L84 38 H34 Z" fill="#B7BED3" />
        <circle cx={62} cy={20} r={4} fill={c2} opacity={0.8} />
        {/* caneca e plantinha */}
        {R(96, 24, 12, 14, 3, c2)}
        <path d="M108 27 Q113 28 112 32 Q111 35 108 34" stroke={c2} strokeWidth={2.4} fill="none" />
        <Pot cx={124} y={20} w={14} h={12} c={WHITE} rim={false} />
        <Leaf x={124} y={20} a={-25} s={0.34} />
        <Leaf x={124} y={20} a={15} s={0.4} />
        {/* luminária de mesa */}
        {R(10, 34, 18, 4, 2, INK)}
        <path d="M18 34 L14 6 L28 -6" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
        <path d="M22 -12 L40 -4 L32 6 Z" fill={c2} />
        <ellipse cx={36} cy={4} rx={12} ry={8} fill="#FFF3C4" opacity={0.4} />
      </>
    ),
  },

  'rack-tv': {
    // rack baixo com TV de tela plana, caixinha de som e vasinho
    vb: [0, -66, 176, 148],
    art: (c1, c2) => (
      <>
        {/* TV */}
        {R(46, 18, 6, 14, 2, INK)}
        {R(36, 30, 26, 4, 2, INK)}
        {R(10, -60, 96, 60, 5, '#3E3448')}
        {R(14, -56, 88, 52, 3, '#5E6F9C')}
        <path d="M16 -52 L40 -54 L18 -14 Z" fill={WHITE} opacity={0.12} />
        <circle cx={70} cy={-34} r={10} fill="#F7C65E" opacity={0.85} />
        <path d="M14 -4 L44 -26 L64 -12 L80 -22 L102 -4 Z" fill="#7CC38A" />
        <Box x={6} y={34} w={146} h={36} d={30} c={c1} />
        {[12, 60, 108].map((x) => (
          <g key={x}>
            {R(x, 40, 40, 24, 3, lt(c1, 0.07))}
            <Knob x={x + 20} y={52} c={c2} r={2.8} />
          </g>
        ))}
        {R(12, 70, 8, 8, 3, dk(c1, 0.3))}
        {R(138, 70, 8, 8, 3, dk(c1, 0.3))}
        <Pot cx={132} y={16} w={16} h={14} c={c2} rim={false} />
        {[-40, -10, 22].map((a) => (
          <Leaf key={a} x={132} y={16} a={a} s={0.42} />
        ))}
        {R(112, 18, 10, 12, 3, INK)}
        <circle cx={117} cy={25} r={3} fill="#8A7E98" />
      </>
    ),
  },

  piano: {
    // piano de armário com partitura e vasinho
    vb: [0, -20, 150, 140],
    art: (c1, c2) => (
      <>
        <Box x={6} y={6} w={124} h={100} d={22} c={c1} />
        {R(10, 12, 116, 34, 3, dk(c1, 0.1))}
        {/* teclado */}
        {poly(
          [
            [4, 58],
            [132, 58],
            [140, 50],
            [12, 50],
          ],
          WHITE,
        )}
        {Array.from({ length: 19 }, (_, i) => (
          <path key={i} d={`M${10 + i * 6.6} 58 L${17 + i * 6.6} 50`} stroke="#D9D6E2" strokeWidth={0.8} />
        ))}
        {Array.from({ length: 13 }, (_, i) => (i % 7 === 2 || i % 7 === 6 ? null : <path key={i} d={`M${15 + i * 9} 55 L${19 + i * 9} 51`} stroke={INK} strokeWidth={2.8} strokeLinecap="round" />))}
        {R(2, 58, 132, 8, 2, c1)}
        {R(14, 70, 106, 28, 4, lt(c1, 0.06))}
        {R(26, 106, 6, 10, 2, dk(c1, 0.3))}
        {R(104, 106, 6, 10, 2, dk(c1, 0.3))}
        {/* partitura e vaso */}
        {R(52, 16, 30, 24, 1, CREAM)}
        {[22, 28, 34].map((y) => (
          <path key={y} d={`M56 ${y} H78`} stroke="#C9B8A6" strokeWidth={1} />
        ))}
        <Pot cx={112} y={-4} w={14} h={12} c={c2} rim={false} />
        <Tulip x={110} y={-4} h={12} c="#F49BB0" a={-10} />
        <Tulip x={114} y={-4} h={15} c="#FFFFFF" a={8} />
        <Shine x={12} y={14} h={16} />
      </>
    ),
  },

  lareira: {
    // lareira de tijolinho com fogo, cornija de madeira, velas e quadrinho em cima
    vb: [0, -40, 164, 150],
    art: (c1, c2) => (
      <>
        <Box x={10} y={14} w={132} h={92} d={24} c={c1} />
        {Array.from({ length: 6 }, (_, r) =>
          Array.from({ length: 6 }, (_, k) => R(14 + k * 22 + (r % 2) * 11, 22 + r * 14, 20, 11, 2, k % 2 ? dk(c1, 0.04) : lt(c1, 0.06))),
        )}
        <path d="M38 106 V64 Q38 44 76 44 Q114 44 114 64 V106 Z" fill="#3E3448" />
        <path d="M54 106 Q50 88 62 78 Q60 90 70 92 Q66 74 80 64 Q80 80 92 86 Q100 94 96 106 Z" fill="#FF9A4A" />
        <path d="M64 106 Q62 94 70 90 Q72 98 78 98 Q78 88 86 84 Q92 96 88 106 Z" fill="#FFD66B" />
        {R(48, 102, 56, 6, 3, '#8A5A3A')}
        <Box x={2} y={6} w={150} h={9} d={28} c={WOOD} />
        {/* em cima */}
        {R(20, -14, 7, 18, 2, CREAM)}
        {R(30, -8, 7, 12, 2, CREAM)}
        <path d="M23.5 -22 Q26 -18 23.5 -14 Q21 -18 23.5 -22 Z" fill="#FFB547" />
        <path d="M33.5 -16 Q36 -12 33.5 -8 Q31 -12 33.5 -16 Z" fill="#FFB547" />
        {R(62, -34, 40, 30, 2, WOOD_DK)}
        {R(66, -30, 32, 22, 1, lt(c2, 0.5))}
        <Flower x={82} y={-20} r={6} c={c2} />
        <Pot cx={126} y={-8} w={14} h={12} c={WHITE} rim={false} />
        <Leaf x={126} y={-8} a={-30} s={0.36} />
        <Leaf x={126} y={-8} a={20} s={0.4} />
      </>
    ),
  },

  luminaria: {
    // luminária de pé com cúpula (c1), haste fina e luz quentinha
    vb: [0, -10, 64, 186],
    art: (c1) => (
      <>
        <ellipse className="lamp-glow" cx={32} cy={26} rx={34} ry={30} fill="#FFF3C4" opacity={0.35} />
        {R(30, 40, 4, 132, 2, INK)}
        <ellipse cx={32} cy={174} rx={18} ry={5} fill={INK} />
        <ellipse cx={32} cy={172} rx={18} ry={5} fill={dk(INK, -0.2)} />
        <path d="M10 42 L18 4 H46 L54 42 Z" fill={c1} />
        <path d="M38 4 H46 L54 42 H44 Z" fill={dk(c1, 0.14)} />
        <path d="M18 4 H46" stroke={lt(c1, 0.3)} strokeWidth={3} strokeLinecap="round" />
        <ellipse className="lamp-bulb" cx={32} cy={42} rx={22} ry={4} fill="#FFE9A6" />
      </>
    ),
  },

  pendente: {
    // luminária pendente do teto: fio, cúpula e a lâmpada acesa com brilho de estrelinha
    vb: [0, 0, 60, 120],
    place: 'parede',
    art: (c1) => (
      <>
        {R(29, 0, 2, 70, 1, INK)}
        <ellipse className="lamp-glow" cx={30} cy={98} rx={24} ry={20} fill="#FFF3C4" opacity={0.45} />
        <path d="M18 84 Q18 68 30 68 Q42 68 42 84 Z" fill={c1} />
        <path d="M34 69 Q42 72 42 84 H36 Z" fill={dk(c1, 0.14)} />
        <circle className="lamp-bulb" cx={30} cy={92} r={10} fill="#FFFBE8" />
        <path className="lamp-glow" d="M30 86 L32 90 L36 91 L32.5 93.5 L33.5 98 L30 95.5 L26.5 98 L27.5 93.5 L24 91 L28 90 Z" fill="#FFCF4A" />
        {R(16, 82, 28, 4, 2, lt(c1, 0.2))}
      </>
    ),
  },

  cabideiro: {
    // cabideiro de pé com casaquinho (c1), cachecol (c2) e chapéu
    vb: [0, 0, 70, 176],
    art: (c1, c2) => (
      <>
        {R(33, 14, 4, 152, 2, WOOD_DK)}
        <path d="M14 172 L35 150 L56 172" stroke={WOOD_DK} strokeWidth={4} fill="none" strokeLinecap="round" />
        <circle cx={35} cy={12} r={5} fill={WOOD} />
        <path d="M22 26 L35 32 L48 26" stroke={WOOD} strokeWidth={3} fill="none" strokeLinecap="round" />
        {/* casaco */}
        <path d="M24 30 Q35 26 44 32 L50 92 Q36 98 20 92 Z" fill={c1} />
        <path d="M35 32 L44 32 L50 92 Q44 95 38 95 Z" fill={dk(c1, 0.14)} />
        <path d="M30 34 L35 52 L40 34" stroke={dk(c1, 0.2)} strokeWidth={2} fill="none" />
        {[60, 72].map((y) => (
          <circle key={y} cx={35} cy={y} r={2} fill={lt(c1, 0.5)} />
        ))}
        {/* cachecol */}
        <path d="M38 30 Q48 34 50 60 L44 62 Q44 42 36 36 Z" fill={c2} />
        {/* chapéu */}
        <ellipse cx={16} cy={30} rx={12} ry={4} fill="#C9A7E8" />
        <path d="M8 30 Q8 16 16 16 Q24 16 24 30 Z" fill="#C9A7E8" />
        {R(8, 24, 16, 4, 2, '#F4A7BE')}
      </>
    ),
  },
};

