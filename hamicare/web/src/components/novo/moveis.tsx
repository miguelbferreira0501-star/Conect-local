// Coleção nova de móveis (feita do zero): desenho chapado e limpo, sem contorno, de frente, com no máximo
// três tons por peça (frente, tampo um pouco mais claro e a base um pouco mais escura) e um brilho discreto.
// Nada de lateral em perspectiva nem textura: a peça é uma forma simples e bem proporcional, e a única sombra
// é a do chão (Room.tsx), macia, logo embaixo. As cores vêm de c1 (cor da peça) e c2 (detalhe), então cada
// cor da loja é o mesmo desenho.
import type { ReactNode } from 'react';
import { mix } from '../room/kit';

const dk = (c: string, t = 0.14) => mix(c, '#2B2140', t);
const lt = (c: string, t = 0.3) => mix(c, '#FFFFFF', t);
const WOOD = '#D59A63';
const WOOD_DK = '#B77B48';
const WHITE = '#FFFFFF';
const SHEET = '#F4F1F7';
const LEAF = '#4FB477';
const LEAF2 = '#3E9A62';
const POT = '#E9875B';

export type NovoPlace = 'chao' | 'parede' | 'tapete';
interface Piece {
  w: number;
  h: number;
  place?: NovoPlace;
  art: (c1: string, c2: string) => ReactNode;
}

/** Retângulo de cantos redondos (atalho). */
const R = (x: number, y: number, w: number, h: number, r: number, fill: string, o?: number) => <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} opacity={o} />;
/** Brilho: um tracinho branco translúcido no canto de cima à esquerda (a luz vem da luminária do teto). */
const Shine = ({ x, y, h }: { x: number; y: number; h: number }) => <rect x={x} y={y} width={5} height={h} rx={2.5} fill={WHITE} opacity={0.32} />;
/** Folhas redondinhas (planta): uma gota apontando para (a) graus. */
const Leaf = ({ x, y, a, s = 1, c = LEAF }: { x: number; y: number; a: number; s?: number; c?: string }) => (
  <path transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} d="M0 0 C-12 -10 -12 -32 0 -44 C12 -32 12 -10 0 0 Z" fill={c} />
);

export const NOVO: Record<string, Piece> = {
  // ------------------------------------------------------------------ dormir
  'n-caminha': {
    // caminha redonda de cachorro, vista um pouco de cima: borda fofinha (c1) e almofada (c2)
    w: 170,
    h: 86,
    art: (c1, c2) => (
      <>
        {/* borda de trás, almofada e a borda da frente (mais alta, cobre a almofada) */}
        <ellipse cx="85" cy="40" rx="80" ry="30" fill={dk(c1, 0.12)} />
        <ellipse cx="85" cy="46" rx="62" ry="20" fill={dk(c2, 0.1)} />
        <ellipse cx="85" cy="50" rx="58" ry="16" fill={c2} />
        <ellipse cx="70" cy="46" rx="20" ry="5" fill={WHITE} opacity="0.4" />
        <path d="M5 44 A80 32 0 0 0 165 44 L147 50 A62 22 0 0 1 23 50 Z" fill={c1} />
        <path d="M5 44 A80 32 0 0 0 165 44 L165 52 A80 32 0 0 1 5 52 Z" fill={dk(c1, 0.08)} />
        <path d="M22 62 Q50 76 84 77" stroke={WHITE} strokeOpacity="0.35" strokeWidth="4" strokeLinecap="round" fill="none" />
      </>
    ),
  },
  'n-cama': {
    // cama de solteiro de frente: cabeceira de madeira, colchão branco, edredom dobrado e travesseiro
    w: 200,
    h: 132,
    art: (c1, c2) => (
      <>
        {R(14, 4, 172, 100, 30, WOOD)}
        {R(28, 18, 144, 70, 20, mix(WOOD, '#FFFFFF', 0.18))}
        {R(10, 70, 180, 22, 10, WHITE)}
        {R(26, 52, 58, 26, 13, WHITE)}
        {R(32, 70, 46, 5, 2.5, SHEET)}
        {R(70, 74, 120, 42, 12, c1)}
        {R(70, 74, 120, 10, 5, lt(c1, 0.25))}
        {R(84, 94, 92, 4, 2, c2, 0.9)}
        {R(84, 102, 92, 4, 2, c2, 0.9)}
        {R(10, 84, 64, 32, 10, SHEET)}
        {R(6, 108, 188, 14, 7, WOOD_DK)}
        {R(16, 118, 12, 14, 4, WOOD_DK)}
        {R(172, 118, 12, 14, 4, WOOD_DK)}
        <Shine x={24} y={14} h={24} />
      </>
    ),
  },
  'n-criado': {
    // mesinha de cabeceira com abajur
    w: 74,
    h: 120,
    art: (c1, c2) => (
      <>
        <ellipse className="lamp-glow" cx="38" cy="38" rx="24" ry="8" fill="#FFF3B8" opacity="0.55" />
        <path d="M22 34 L28 6 H48 L54 34 Z" fill={c2} />
        <ellipse className="lamp-bulb" cx="38" cy="34" rx="15" ry="2.6" fill="#FFF1B8" />
        {R(35, 34, 6, 14, 2, dk(c2, 0.3))}
        <ellipse cx="38" cy="50" rx="12" ry="3.6" fill={dk(c2, 0.3)} />
        {R(6, 52, 62, 10, 5, lt(c1, 0.25))}
        {R(8, 58, 58, 52, 8, c1)}
        {R(14, 66, 46, 17, 5, dk(c1, 0.08))}
        {R(14, 88, 46, 17, 5, dk(c1, 0.08))}
        <circle cx="37" cy="74.5" r="3" fill={c2} />
        <circle cx="37" cy="96.5" r="3" fill={c2} />
        {R(12, 108, 8, 12, 3, dk(c1, 0.25))}
        {R(54, 108, 8, 12, 3, dk(c1, 0.25))}
      </>
    ),
  },
  // ------------------------------------------------------------------ guardar
  'n-comoda': {
    w: 130,
    h: 104,
    art: (c1, c2) => (
      <>
        {R(2, 4, 126, 12, 6, lt(c1, 0.28))}
        {R(6, 12, 118, 80, 10, c1)}
        {[20, 44, 68].map((y) => (
          <g key={y}>
            {R(14, y, 102, 19, 6, dk(c1, 0.07))}
            {R(52, y + 7.5, 26, 4.5, 2.25, c2)}
          </g>
        ))}
        {R(12, 90, 10, 14, 4, dk(c1, 0.26))}
        {R(108, 90, 10, 14, 4, dk(c1, 0.26))}
        <Shine x={12} y={18} h={20} />
      </>
    ),
  },
  'n-guarda-roupa': {
    w: 120,
    h: 186,
    art: (c1, c2) => (
      <>
        <path d="M6 30 Q6 4 32 4 H88 Q114 4 114 30 V172 H6 Z" fill={c1} />
        <path d="M14 32 Q14 13 33 13 H57 V164 H14 Z" fill={dk(c1, 0.06)} />
        <path d="M63 13 H87 Q106 13 106 32 V164 H63 Z" fill={dk(c1, 0.06)} />
        {R(49, 80, 5, 22, 2.5, c2)}
        {R(66, 80, 5, 22, 2.5, c2)}
        {R(2, 164, 116, 12, 6, dk(c1, 0.16))}
        {R(12, 174, 10, 12, 4, dk(c1, 0.3))}
        {R(98, 174, 10, 12, 4, dk(c1, 0.3))}
        <Shine x={20} y={26} h={34} />
      </>
    ),
  },
  'n-estante': {
    // estante baixa com livros, vaso e um potinho
    w: 120,
    h: 150,
    art: (c1, c2) => (
      <>
        {R(4, 2, 112, 140, 10, c1)}
        {R(12, 12, 96, 36, 5, dk(c1, 0.2))}
        {R(12, 56, 96, 36, 5, dk(c1, 0.2))}
        {R(12, 100, 96, 34, 5, dk(c1, 0.2))}
        {/* livros */}
        {[
          [18, 10, '#F0826E'],
          [30, 8, c2],
          [40, 12, '#F6C453'],
          [54, 9, '#7EB6E8'],
        ].map(([x, w, c], i) => <g key={i}>{R(x as number, 20 + (i % 2) * 3, w as number, 28 - (i % 2) * 3, 2.5, c as string)}</g>)}
        <path d="M68 47 L74 22 L82 24 L76 48 Z" fill="#B99BEB" />
        {/* vaso com folhinhas */}
        {R(84, 74, 16, 18, 4, POT)}
        <Leaf x={92} y={74} a={-25} s={0.42} />
        <Leaf x={92} y={74} a={20} s={0.42} c={LEAF2} />
        <Leaf x={92} y={74} a={0} s={0.5} />
        {[
          [20, 12, '#7EB6E8'],
          [34, 10, '#F6C453'],
          [46, 13, c2],
        ].map(([x, w, c], i) => <g key={i}>{R(x as number, 66 + (i % 2) * 4, w as number, 26 - (i % 2) * 4, 2.5, c as string)}</g>)}
        {/* caixinha embaixo */}
        {R(20, 112, 40, 22, 5, c2)}
        {R(34, 118, 12, 4, 2, dk(c2, 0.25))}
        <circle cx="86" cy="124" r="10" fill="#F0826E" />
        <path d="M78 120 Q86 126 94 120" stroke={WHITE} strokeWidth="2.4" fill="none" opacity="0.8" />
        {R(10, 140, 10, 10, 3, dk(c1, 0.28))}
        {R(100, 140, 10, 10, 3, dk(c1, 0.28))}
      </>
    ),
  },
  'n-bau': {
    // baú de brinquedos com tampa arredondada e uma bolinha saindo
    w: 110,
    h: 84,
    art: (c1, c2) => (
      <>
        <circle cx="34" cy="18" r="12" fill="#F6C453" />
        <path d="M24 14 Q34 22 44 14" stroke={WHITE} strokeWidth="2.6" fill="none" opacity="0.85" />
        <path d="M70 20 l8 -16 l8 16 Z" fill="#7EB6E8" />
        <path d="M4 40 Q4 22 22 22 H88 Q106 22 106 40 V44 H4 Z" fill={lt(c1, 0.2)} />
        {R(6, 42, 98, 40, 8, c1)}
        {R(6, 42, 98, 8, 4, dk(c1, 0.12))}
        {R(44, 56, 22, 12, 6, c2)}
        <Shine x={14} y={28} h={10} />
      </>
    ),
  },
  // ------------------------------------------------------------------ sentar
  'n-poltrona': {
    w: 130,
    h: 120,
    art: (c1, c2) => (
      <>
        {R(22, 4, 86, 74, 26, c1)}
        {R(30, 12, 70, 50, 20, lt(c1, 0.12))}
        {R(26, 60, 78, 32, 12, c2)}
        {R(26, 60, 78, 10, 5, lt(c2, 0.3))}
        {R(2, 42, 32, 60, 16, dk(c1, 0.04))}
        {R(96, 42, 32, 60, 16, dk(c1, 0.04))}
        {R(2, 42, 32, 12, 6, lt(c1, 0.18))}
        {R(96, 42, 32, 12, 6, lt(c1, 0.18))}
        {R(10, 96, 110, 10, 5, dk(c1, 0.18))}
        {R(18, 104, 9, 16, 3, WOOD_DK)}
        {R(103, 104, 9, 16, 3, WOOD_DK)}
        <Shine x={34} y={14} h={20} />
      </>
    ),
  },
  'n-sofa': {
    w: 210,
    h: 112,
    art: (c1, c2) => (
      <>
        {R(22, 4, 166, 66, 26, c1)}
        {R(32, 14, 70, 44, 18, lt(c1, 0.12))}
        {R(108, 14, 70, 44, 18, lt(c1, 0.12))}
        {R(26, 54, 158, 30, 12, lt(c1, 0.06))}
        {R(26, 54, 158, 9, 4.5, lt(c1, 0.3))}
        {R(40, 30, 30, 26, 10, c2)}
        {R(2, 36, 36, 58, 17, dk(c1, 0.04))}
        {R(172, 36, 36, 58, 17, dk(c1, 0.04))}
        {R(2, 36, 36, 12, 6, lt(c1, 0.18))}
        {R(172, 36, 36, 12, 6, lt(c1, 0.18))}
        {R(10, 88, 190, 10, 5, dk(c1, 0.18))}
        {R(20, 96, 9, 16, 3, WOOD_DK)}
        {R(181, 96, 9, 16, 3, WOOD_DK)}
        <Shine x={36} y={18} h={18} />
      </>
    ),
  },
  'n-mesa': {
    // mesinha redonda com xícara e um vasinho de flor
    w: 120,
    h: 104,
    art: (c1, c2) => (
      <>
        {R(62, 20, 12, 14, 4, c2)}
        <path d="M74 24 q7 0 7 5 q0 5 -7 5" stroke={c2} strokeWidth="3" fill="none" />
        {R(34, 18, 14, 16, 4, POT)}
        <circle cx="41" cy="12" r="6" fill="#F6C453" />
        <circle cx="41" cy="12" r="2.6" fill="#E9875B" />
        <ellipse cx="60" cy="38" rx="58" ry="9" fill={lt(c1, 0.25)} />
        {R(2, 36, 116, 10, 5, c1)}
        {R(54, 44, 12, 50, 5, dk(c1, 0.16))}
        <ellipse cx="60" cy="98" rx="30" ry="6" fill={dk(c1, 0.22)} />
      </>
    ),
  },
  'n-cadeira': {
    w: 70,
    h: 112,
    art: (c1, c2) => (
      <>
        {R(10, 4, 50, 56, 16, c1)}
        {R(18, 12, 34, 34, 11, lt(c1, 0.15))}
        {R(6, 56, 58, 14, 7, c2)}
        {R(12, 66, 8, 46, 4, dk(c1, 0.18))}
        {R(50, 66, 8, 46, 4, dk(c1, 0.18))}
        {R(16, 88, 38, 6, 3, dk(c1, 0.24))}
      </>
    ),
  },
  // ------------------------------------------------------------------ plantas e luz
  'n-planta': {
    // planta de folhas redondas num vaso liso
    w: 80,
    h: 132,
    art: (c1, c2) => (
      <>
        <Leaf x={40} y={84} a={-48} s={1.1} c={LEAF2} />
        <Leaf x={40} y={84} a={46} s={1.1} c={LEAF2} />
        <Leaf x={40} y={84} a={-20} s={1.4} />
        <Leaf x={40} y={84} a={18} s={1.35} />
        <Leaf x={40} y={84} a={-2} s={1.7} c={mix(LEAF, '#FFFFFF', 0.1)} />
        <path d="M18 84 H62 L57 126 Q56 132 50 132 H30 Q24 132 23 126 Z" fill={c1} />
        {R(14, 80, 52, 12, 6, lt(c1, 0.2))}
        {R(26, 102, 28, 5, 2.5, c2, 0.7)}
      </>
    ),
  },
  'n-planta-alta': {
    // planta alta de folhas compridas (espada), num vaso cilíndrico
    w: 70,
    h: 168,
    art: (c1, c2) => (
      <>
        {[
          [-22, 1.6, LEAF2],
          [24, 1.5, LEAF2],
          [-8, 2.3, LEAF],
          [10, 2.0, LEAF],
          [0, 2.6, mix(LEAF, '#FFFFFF', 0.1)],
        ].map(([a, s, c], i) => (
          <path key={i} transform={`translate(35 112) rotate(${a})`} d={`M0 0 C-9 -${18 * (s as number)} -6 -${36 * (s as number)} 0 -${44 * (s as number)} C6 -${36 * (s as number)} 9 -${18 * (s as number)} 0 0 Z`} fill={c as string} />
        ))}
        {R(12, 108, 46, 58, 10, c1)}
        {R(8, 104, 54, 12, 6, lt(c1, 0.2))}
        {R(12, 132, 46, 6, 3, c2, 0.75)}
      </>
    ),
  },
  'n-cacto': {
    w: 56,
    h: 96,
    art: (c1) => (
      <>
        {R(18, 10, 20, 60, 10, '#5DBB7C')}
        {R(4, 30, 14, 26, 7, '#5DBB7C')}
        {R(8, 48, 14, 9, 4.5, '#5DBB7C')}
        {R(38, 22, 14, 24, 7, '#5DBB7C')}
        {R(34, 40, 14, 9, 4.5, '#5DBB7C')}
        {R(23, 16, 4, 48, 2, '#FFFFFF', 0.25)}
        <circle cx="28" cy="9" r="5" fill="#F58BB0" />
        <path d="M10 66 H46 L42 94 H14 Z" fill={c1} />
        {R(6, 62, 44, 10, 5, lt(c1, 0.2))}
      </>
    ),
  },
  'n-luminaria': {
    // luminária de chão: haste fina e cúpula
    w: 64,
    h: 176,
    art: (c1, c2) => (
      <>
        <ellipse className="lamp-glow" cx="32" cy="52" rx="30" ry="10" fill="#FFF3B8" opacity="0.5" />
        <path d="M12 46 L20 6 H44 L52 46 Z" fill={c1} />
        {R(12, 42, 40, 6, 3, dk(c1, 0.12))}
        {R(29, 46, 6, 122, 3, c2)}
        <ellipse cx="32" cy="170" rx="20" ry="6" fill={dk(c2, 0.1)} />
      </>
    ),
  },
  // ------------------------------------------------------------------ parede
  'n-quadro': {
    w: 90,
    h: 72,
    place: 'parede',
    art: (c1, c2) => (
      <>
        {R(0, 0, 90, 72, 8, c1)}
        {R(8, 8, 74, 56, 4, '#CDEBF5')}
        <circle cx="62" cy="24" r="8" fill="#FFD66B" />
        <path d="M8 64 L32 34 L48 52 L58 42 L82 64 Z" fill={c2} />
        <path d="M8 64 L32 34 L40 44 L24 64 Z" fill={lt(c2, 0.2)} />
      </>
    ),
  },
  'n-relogio': {
    w: 64,
    h: 64,
    place: 'parede',
    art: (c1, c2) => (
      <>
        <circle cx="32" cy="32" r="30" fill={c1} />
        <circle cx="32" cy="32" r="23" fill={WHITE} />
        {[0, 90, 180, 270].map((a) => (
          <rect key={a} x="30.5" y="11" width="3" height="5" rx="1.5" fill={dk(c1, 0.2)} transform={`rotate(${a} 32 32)`} />
        ))}
        <path d="M32 32 V19" stroke={c2} strokeWidth="3.4" strokeLinecap="round" />
        <path d="M32 32 L41 37" stroke={c2} strokeWidth="3.4" strokeLinecap="round" />
        <circle cx="32" cy="32" r="3" fill={c2} />
      </>
    ),
  },
  'n-prateleira': {
    // prateleira com um vasinho pendente e dois livros deitados
    w: 110,
    h: 70,
    place: 'parede',
    art: (c1, c2) => (
      <>
        {R(64, 20, 22, 20, 5, POT)}
        <path d="M70 40 q-6 14 -2 28 M80 40 q8 10 6 22" stroke={LEAF} strokeWidth="4" fill="none" strokeLinecap="round" />
        <circle cx="68" cy="56" r="4" fill={LEAF} />
        <circle cx="86" cy="58" r="4" fill={LEAF} />
        <Leaf x={75} y={22} a={-20} s={0.36} />
        <Leaf x={75} y={22} a={22} s={0.36} c={LEAF2} />
        {R(14, 30, 36, 10, 3, c2)}
        {R(18, 22, 30, 8, 3, '#7EB6E8')}
        {R(4, 40, 102, 10, 5, c1)}
        {R(14, 50, 8, 10, 3, dk(c1, 0.2))}
        {R(88, 50, 8, 10, 3, dk(c1, 0.2))}
      </>
    ),
  },
  'n-estrelinhas': {
    // varal de estrelinhas penduradas
    w: 150,
    h: 54,
    place: 'parede',
    art: (c1) => (
      <>
        <path d="M2 6 Q75 30 148 6" stroke={dk(c1, 0.35)} strokeWidth="2" fill="none" />
        {[
          [22, 14],
          [52, 22],
          [84, 24],
          [116, 18],
        ].map(([x, y], i) => (
          <g key={i}>
            <path d={`M${x} ${y} V${y + 8}`} stroke={dk(c1, 0.35)} strokeWidth="1.6" />
            <path transform={`translate(${x} ${y + 18}) scale(${i % 2 ? 0.8 : 1})`} d="M0 -11 L3.2 -3.4 L11 -3.4 L4.8 1.6 L7 9.4 L0 4.8 L-7 9.4 L-4.8 1.6 L-11 -3.4 L-3.2 -3.4 Z" fill={c1} stroke={c1} strokeWidth="2" strokeLinejoin="round" />
          </g>
        ))}
      </>
    ),
  },
  // ------------------------------------------------------------------ chão
  'n-tapete': {
    // tapete oval liso com uma borda mais clara
    w: 220,
    h: 60,
    place: 'tapete',
    art: (c1, c2) => (
      <>
        <ellipse cx="110" cy="30" rx="108" ry="28" fill={c1} />
        <ellipse cx="110" cy="30" rx="92" ry="21" fill="none" stroke={c2} strokeWidth="3" opacity="0.7" />
      </>
    ),
  },
  'n-tapete-ret': {
    w: 200,
    h: 60,
    place: 'tapete',
    art: (c1, c2) => (
      <>
        {R(2, 2, 196, 56, 14, c1)}
        {[40, 80, 120, 160].map((x) => <g key={x}>{R(x - 2, 6, 4, 48, 2, c2, 0.55)}</g>)}
      </>
    ),
  },
  'n-tigelas': {
    // potinhos de água e ração (só de enfeite: comida mesmo é no Cardápio)
    w: 100,
    h: 36,
    art: (c1, c2) => (
      <>
        <path d="M4 14 H44 L40 32 Q39 35 35 35 H13 Q9 35 8 32 Z" fill={c1} />
        <ellipse cx="24" cy="14" rx="20" ry="5" fill={dk(c1, 0.18)} />
        <ellipse cx="24" cy="15" rx="15" ry="3" fill="#8CCBF0" />
        <path d="M56 14 H96 L92 32 Q91 35 87 35 H65 Q61 35 60 32 Z" fill={c2} />
        <ellipse cx="76" cy="14" rx="20" ry="5" fill={dk(c2, 0.18)} />
        <ellipse cx="76" cy="14" rx="15" ry="3" fill="#C98B55" />
        <path d="M14 22 l8 0 M66 22 l8 0" stroke={WHITE} strokeWidth="3" strokeLinecap="round" opacity="0.4" />
      </>
    ),
  },
  'n-bola': {
    w: 44,
    h: 44,
    art: (c1, c2) => (
      <>
        <circle cx="22" cy="22" r="20" fill={c1} />
        <path d="M4 16 Q22 26 40 16 M6 30 Q22 38 38 30" stroke={c2} strokeWidth="3.4" fill="none" />
        <circle cx="15" cy="13" r="4" fill={WHITE} opacity="0.4" />
      </>
    ),
  },
  'n-casinha': {
    // casinha de cachorro, com telhado e porta redonda
    w: 140,
    h: 132,
    art: (c1, c2) => (
      <>
        <path d="M70 6 L132 58 H8 Z" fill={c2} stroke={c2} strokeWidth="10" strokeLinejoin="round" />
        <path d="M70 6 L101 32" stroke={lt(c2, 0.25)} strokeWidth="7" strokeLinecap="round" />
        {R(18, 54, 104, 74, 6, c1)}
        <path d="M46 128 V96 Q46 76 70 76 Q94 76 94 96 V128 Z" fill={dk(c1, 0.45)} />
        {R(58, 60, 24, 10, 5, lt(c1, 0.35))}
        {R(14, 124, 112, 8, 4, dk(c1, 0.16))}
      </>
    ),
  },
  'n-banheira': {
    w: 170,
    h: 108,
    art: (c1, c2) => (
      <>
        {R(130, 8, 8, 34, 4, '#B9C2D2')}
        <path d="M130 12 H112 Q106 12 106 18" stroke="#B9C2D2" strokeWidth="7" fill="none" strokeLinecap="round" />
        {[
          [34, 34, 12],
          [52, 28, 15],
          [74, 34, 11],
          [118, 33, 12],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={WHITE} />
        ))}
        <path d="M6 40 H164 V62 Q164 92 134 92 H36 Q6 92 6 62 Z" fill={c1} />
        {R(2, 36, 166, 12, 6, lt(c1, 0.3))}
        {R(20, 54, 6, 22, 3, WHITE, 0.3)}
        {R(30, 88, 12, 18, 5, c2)}
        {R(128, 88, 12, 18, 5, c2)}
      </>
    ),
  },
};

/** Desenha uma peça da coleção nova. */
export function NovoPiece({ id, c1, c2 }: { id: string; c1: string; c2: string }) {
  const p = NOVO[id];
  if (!p) return null;
  return (
    <svg viewBox={`0 0 ${p.w} ${p.h}`} className="block h-auto w-full overflow-visible" aria-hidden="true">
      {p.art(c1, c2)}
    </svg>
  );
}

/** Onde cada peça fica (parede, tapete ou chão). */
export const NOVO_PLACE: Record<string, NovoPlace> = Object.fromEntries(
  Object.entries(NOVO)
    .filter(([, p]) => p.place)
    .map(([k, p]) => [k, p.place!]),
);
