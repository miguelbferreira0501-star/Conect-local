// Coleção "Casa": sala (sofá, poltrona, cadeira, pufe, banquinho, mesas, escrivaninha, TV, piano, lareira,
// luminárias, cabideiro). Ver base.tsx para o estilo.
import type { ReactNode } from 'react';
import { Box, INK, Pillow, R, WHITE, WOOD_DK, dk, lt, poly, type CasaPiece } from './base';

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
};

