// Móveis no estilo novo (desenho limpo de app de bichinho): vetor chapado, sem contorno, vista de frente um
// pouco de cima (o tampo aparece), 3 tons por peça (tampo claro, frente, lateral/base escura), cantos bem
// arredondados e uma sombra macia no chão. As cores vêm de c1 (cor principal) e c2 (detalhe), então cada
// variação de cor da loja usa o mesmo desenho.
import type { ReactNode } from 'react';
import { mix } from './kit';

const dk = (c: string, t = 0.16) => mix(c, '#2A2040', t);
const lt = (c: string, t = 0.28) => mix(c, '#FFFFFF', t);
const WOOD = '#C78B5A';
const OAK = '#E2B07E';
const METAL = '#9AA3B5';
const GOLD = '#F2C14E';

/** Forma com cantos arredondados (o traço da mesma cor arredonda as quinas). */
const P = ({ d, c, r = 5 }: { d: string; c: string; r?: number }) => <path d={d} fill={c} stroke={c} strokeWidth={r} strokeLinejoin="round" />;
/** A sombra no chão agora é do cômodo (Room.tsx), a mesma para todos os móveis: aqui não desenha nada. */
const Shadow = (_: { cx: number; cy: number; rx: number; ry?: number }) => null;
/**
 * Caixa em três-quartos, com a luz vindo de cima à esquerda: tampo claro, frente na cor da peça e a lateral
 * direita mais escura (dá volume de móvel de verdade). A faixa de baixo escurece onde encosta no chão.
 */
function Box({ x, y, w, h, d, c, top, base = true }: { x: number; y: number; w: number; h: number; d: number; c: string; top?: string; base?: boolean }) {
  const k = Math.min(10, d * 0.55);
  const t = Math.max(5, d * 0.6);
  return (
    <g>
      {/* lateral direita (sombra própria do móvel) */}
      <path d={`M${x + w - 6} ${y} L${x + w - 6 + k} ${y - t} V${y + h - t - 2} Q${x + w - 6 + k} ${y + h - t + 3} ${x + w - 6} ${y + h} Z`} fill={dk(c, 0.2)} />
      {/* tampo */}
      <P d={`M${x + 2} ${y} L${x + 2 + k} ${y - t} H${x + w - 6 + k} L${x + w - 6} ${y} Z`} c={top ?? lt(c, 0.32)} r={4} />
      <rect x={x} y={y} width={w - 4} height={h} rx={6} fill={c} />
      {base && <rect x={x} y={y + h - 7} width={w - 4} height={7} rx={3.5} fill={dk(c, 0.12)} />}
    </g>
  );
}
const Leg = ({ x, y, h, c, w = 7 }: { x: number; y: number; h: number; c: string; w?: number }) => <rect x={x} y={y} width={w} height={h} rx={w / 2} fill={c} />;
const Knob = ({ x, y, c }: { x: number; y: number; c: string }) => <circle cx={x} cy={y} r={3.2} fill={c} />;
const Shine = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill="#FFFFFF" opacity="0.35" />;

function Svg({ w, h, children }: { w: number; h: number; children: ReactNode }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block h-auto w-full overflow-visible" aria-hidden="true">
      {children}
    </svg>
  );
}

type Draw = (c1: string, c2: string) => { w: number; h: number; art: ReactNode };

export const FLAT: Record<string, Draw> = {
  'k-cama': (c1, c2) => ({
    // cama de verdade em três-quartos: cabeceira de madeira encostada na parede, colchão com espessura,
    // edredom dobrado na cabeceira com o travesseiro, lateral direita mais escura (luz de cima à esquerda)
    w: 220,
    h: 160,
    art: (
      <>
        {/* cabeceira */}
        <rect x="16" y="14" width="180" height="96" rx="34" fill={WOOD} />
        <rect x="28" y="26" width="156" height="72" rx="26" fill={lt(WOOD, 0.16)} />
        <path d={`M196 48 Q204 52 204 64 V104 H196 Z`} fill={dk(WOOD, 0.18)} />
        {/* estrado: lateral direita e frente */}
        <path d="M202 112 L210 102 V132 Q210 137 205 139 L202 140 Z" fill={dk(WOOD, 0.24)} />
        <rect x="8" y="118" width="196" height="22" rx="8" fill={WOOD} />
        <rect x="8" y="133" width="196" height="7" rx="3.5" fill={dk(WOOD, 0.12)} />
        {/* colchão: tampo visto de cima e frente branca */}
        <path d="M14 98 L24 84 H208 L202 98 Z" fill="#EEEAF3" stroke="#EEEAF3" strokeWidth="5" strokeLinejoin="round" />
        <rect x="10" y="97" width="194" height="25" rx="9" fill="#FFFFFF" />
        {/* travesseiro */}
        <rect x="26" y="66" width="62" height="28" rx="13" fill="#FFFFFF" />
        <rect x="32" y="85" width="50" height="6" rx="3" fill="#E7E2EE" />
        {/* edredom cobrindo o pé da cama: tampo claro, frente caindo até o estrado, lateral na sombra */}
        <path d="M72 98 L82 84 H208 L202 98 Z" fill={lt(c1, 0.3)} stroke={lt(c1, 0.3)} strokeWidth="5" strokeLinejoin="round" />
        <path d="M70 98 H203 V126 Q203 133 196 133 H78 Q70 133 70 126 Z" fill={c1} />
        <path d="M203 98 L209 86 V120 Q209 127 203 133 Z" fill={dk(c1, 0.18)} />
        <rect x="70" y="98" width="10" height="35" rx="5" fill={dk(c1, 0.08)} />
        <rect x="88" y="110" width="106" height="4" rx="2" fill={c2} opacity="0.85" />
        <rect x="88" y="118" width="106" height="4" rx="2" fill={c2} opacity="0.85" />
        {/* pés */}
        <Leg x={16} y={138} h={12} c={dk(WOOD, 0.28)} w={10} />
        <Leg x={186} y={138} h={12} c={dk(WOOD, 0.28)} w={10} />
      </>
    ),
  }),
  'k-criado': (c1, c2) => ({
    w: 90,
    h: 140,
    art: (
      <>
        <Shadow cx={45} cy={134} rx={38} />
        {/* abajur */}
        <P d="M28 40 L34 12 H56 L62 40 Z" c={c2} r={6} />
        <rect x="30" y="34" width="30" height="6" rx="3" fill={dk(c2, 0.1)} />
        <rect x="42" y="40" width="6" height="14" rx="3" fill={dk(c2, 0.25)} />
        <ellipse cx="45" cy="56" rx="12" ry="4" fill={dk(c2, 0.25)} />
        <Box x={10} y={68} w={70} h={56} d={10} c={c1} />
        <rect x="16" y="78" width="58" height="18" rx="6" fill={dk(c1, 0.06)} />
        <rect x="16" y="100" width="58" height="16" rx="6" fill={dk(c1, 0.06)} />
        <Knob x={45} y={87} c={lt(c1, 0.6)} />
        <Knob x={45} y={108} c={lt(c1, 0.6)} />
        <Leg x={14} y={122} h={10} c={dk(c1, 0.3)} />
        <Leg x={69} y={122} h={10} c={dk(c1, 0.3)} />
      </>
    ),
  }),
  'k-guarda-roupa': (c1, c2) => ({
    w: 130,
    h: 200,
    art: (
      <>
        <Shadow cx={65} cy={194} rx={58} />
        <Box x={8} y={22} w={114} h={160} d={14} c={c1} />
        <rect x="16" y="32" width="47" height="132" rx="10" fill={lt(c1, 0.08)} />
        <rect x="67" y="32" width="47" height="132" rx="10" fill={lt(c1, 0.08)} />
        <rect x="64" y="32" width="2" height="132" fill={dk(c1, 0.2)} />
        <rect x="55" y="88" width="5" height="22" rx="2.5" fill={c2} />
        <rect x="70" y="88" width="5" height="22" rx="2.5" fill={c2} />
        <Shine x={22} y={40} w={6} h={40} />
        <Leg x={14} y={180} h={10} c={dk(c1, 0.3)} w={9} />
        <Leg x={107} y={180} h={10} c={dk(c1, 0.3)} w={9} />
      </>
    ),
  }),
  'k-comoda': (c1, c2) => ({
    w: 140,
    h: 130,
    art: (
      <>
        <Shadow cx={70} cy={124} rx={62} />
        <Box x={8} y={26} w={124} h={86} d={12} c={c1} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x="16" y={34 + i * 25} width="108" height="21" rx="7" fill={dk(c1, 0.05)} />
            <rect x="60" y={42 + i * 25} width="20" height="5" rx="2.5" fill={c2} />
          </g>
        ))}
        <Leg x={14} y={110} h={10} c={dk(c1, 0.3)} w={9} />
        <Leg x={117} y={110} h={10} c={dk(c1, 0.3)} w={9} />
        {/* vasinho em cima */}
        <rect x="98" y="6" width="18" height="16" rx="5" fill={lt(c2, 0.2)} />
        <ellipse cx="102" cy="4" rx="7" ry="5" fill="#7CC77A" />
        <ellipse cx="112" cy="3" rx="6" ry="4.5" fill="#5FB46A" />
      </>
    ),
  }),
  'k-espelho': (c1) => ({
    w: 80,
    h: 190,
    art: (
      <>
        <Shadow cx={40} cy={184} rx={30} />
        <rect x="8" y="8" width="64" height="150" rx="32" fill={c1} />
        <rect x="15" y="15" width="50" height="136" rx="25" fill="#CFE9F7" />
        <path d="M22 60 L48 26" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
        <path d="M24 82 L54 44" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
        <rect x="16" y="156" width="10" height="26" rx="5" fill={dk(c1, 0.15)} />
        <rect x="54" y="156" width="10" height="26" rx="5" fill={dk(c1, 0.15)} />
      </>
    ),
  }),
  'k-penteadeira': (c1, c2) => ({
    w: 150,
    h: 170,
    art: (
      <>
        <Shadow cx={75} cy={164} rx={66} />
        {/* espelho */}
        <ellipse cx="75" cy="44" rx="40" ry="38" fill={lt(c1, 0.15)} />
        <ellipse cx="75" cy="44" rx="32" ry="30" fill="#CFE9F7" />
        <path d="M56 46 L76 22" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
        <Box x={10} y={90} w={130} h={50} d={12} c={c1} />
        <rect x="18" y="98" width="52" height="34" rx="8" fill={dk(c1, 0.05)} />
        <rect x="80" y="98" width="52" height="34" rx="8" fill={dk(c1, 0.05)} />
        <Knob x={44} y={115} c={c2} />
        <Knob x={106} y={115} c={c2} />
        <Leg x={16} y={138} h={20} c={dk(c1, 0.25)} w={8} />
        <Leg x={126} y={138} h={20} c={dk(c1, 0.25)} w={8} />
        {/* perfuminhos */}
        <rect x="30" y="66" width="10" height="16" rx="4" fill="#FFB3CF" />
        <rect x="44" y="70" width="8" height="12" rx="3" fill="#B8A4F2" />
      </>
    ),
  }),
  'k-banheira': (c1, c2) => ({
    w: 180,
    h: 120,
    art: (
      <>
        <Shadow cx={90} cy={114} rx={80} />
        <ellipse cx="90" cy="40" rx="84" ry="18" fill={dk(c1, 0.12)} />
        <ellipse cx="90" cy="40" rx="74" ry="12" fill="#9ED8F5" />
        <ellipse cx="70" cy="36" rx="22" ry="5" fill="#FFFFFF" opacity="0.6" />
        {/* espuma */}
        {[48, 64, 116, 132].map((x, i) => (
          <circle key={i} cx={x} cy={30 - (i % 2) * 4} r={8 + (i % 2) * 2} fill="#FFFFFF" />
        ))}
        <path d="M6 40 Q8 102 52 104 H128 Q172 102 174 40 Q140 56 90 56 Q40 56 6 40 Z" fill={c1} />
        <path d="M14 62 Q40 72 90 72 Q140 72 166 62" stroke={lt(c1, 0.35)} strokeWidth="6" fill="none" strokeLinecap="round" />
        <rect x="40" y="100" width="12" height="12" rx="5" fill={dk(c1, 0.3)} />
        <rect x="128" y="100" width="12" height="12" rx="5" fill={dk(c1, 0.3)} />
        <circle cx="160" cy="22" r="6" fill={c2 === '#FFFFFF' ? '#FFD34D' : c2} />
      </>
    ),
  }),
  'k-cadeira': (c1, c2) => ({
    w: 90,
    h: 140,
    art: (
      <>
        <Shadow cx={45} cy={134} rx={36} />
        <rect x="16" y="8" width="58" height="62" rx="14" fill={c1} />
        <rect x="24" y="18" width="42" height="12" rx="6" fill={lt(c1, 0.25)} />
        <rect x="24" y="38" width="42" height="12" rx="6" fill={lt(c1, 0.25)} />
        <P d="M8 84 L18 70 H72 L82 84 Z" c={lt(c1, 0.25)} r={8} />
        <rect x="8" y="82" width="74" height="14" rx="6" fill={c1} />
        <rect x="20" y="72" width="50" height="9" rx="4.5" fill={c2} opacity="0.85" />
        <Leg x={12} y={94} h={36} c={dk(c1, 0.2)} w={8} />
        <Leg x={70} y={94} h={36} c={dk(c1, 0.2)} w={8} />
        <Leg x={26} y={92} h={30} c={dk(c1, 0.35)} w={6} />
        <Leg x={58} y={92} h={30} c={dk(c1, 0.35)} w={6} />
      </>
    ),
  }),
  'k-banquinho': (c1, c2) => ({
    w: 80,
    h: 80,
    art: (
      <>
        <Shadow cx={40} cy={75} rx={32} />
        <ellipse cx="40" cy="22" rx="34" ry="12" fill={lt(c2 === '#FFFFFF' ? c1 : c2, 0.15)} />
        <rect x="6" y="22" width="68" height="12" rx="6" fill={c1} />
        <ellipse cx="40" cy="20" rx="26" ry="7" fill="#FFFFFF" opacity="0.25" />
        <Leg x={12} y={32} h={38} c={dk(c1, 0.2)} w={8} />
        <Leg x={60} y={32} h={38} c={dk(c1, 0.2)} w={8} />
        <Leg x={36} y={32} h={32} c={dk(c1, 0.35)} w={8} />
      </>
    ),
  }),
  'k-sofa': (c1, c2) => ({
    w: 210,
    h: 120,
    art: (
      <>
        <Shadow cx={105} cy={114} rx={96} />
        {/* encosto */}
        <rect x="18" y="10" width="174" height="60" rx="26" fill={dk(c1, 0.06)} />
        <rect x="26" y="18" width="78" height="46" rx="20" fill={c1} />
        <rect x="106" y="18" width="78" height="46" rx="20" fill={c1} />
        {/* assento */}
        <P d="M24 76 L36 58 H174 L186 76 Z" c={lt(c1, 0.22)} r={10} />
        <rect x="20" y="70" width="170" height="26" rx="12" fill={c1} />
        <rect x="104" y="60" width="2" height="30" fill={dk(c1, 0.15)} />
        {/* braços */}
        <rect x="4" y="42" width="34" height="60" rx="16" fill={c1} />
        <rect x="172" y="42" width="34" height="60" rx="16" fill={c1} />
        <ellipse cx="21" cy="46" rx="15" ry="7" fill={lt(c1, 0.25)} />
        <ellipse cx="189" cy="46" rx="15" ry="7" fill={lt(c1, 0.25)} />
        {/* almofadas */}
        <rect x="40" y="30" width="34" height="30" rx="10" fill={c2} transform="rotate(-8 57 45)" />
        <rect x="138" y="30" width="34" height="30" rx="10" fill={c2} transform="rotate(8 155 45)" />
        <rect x="16" y="94" width="178" height="8" rx="4" fill={dk(c1, 0.2)} />
        <Leg x={22} y={100} h={10} c={dk(WOOD, 0.2)} w={9} />
        <Leg x={180} y={100} h={10} c={dk(WOOD, 0.2)} w={9} />
      </>
    ),
  }),
  'k-poltrona': (c1, c2) => ({
    w: 120,
    h: 120,
    art: (
      <>
        <Shadow cx={60} cy={114} rx={52} />
        <rect x="18" y="6" width="84" height="66" rx="28" fill={dk(c1, 0.05)} />
        <rect x="26" y="14" width="68" height="54" rx="22" fill={c1} />
        <P d="M22 76 L32 60 H88 L98 76 Z" c={lt(c1, 0.22)} r={10} />
        <rect x="18" y="72" width="84" height="26" rx="12" fill={c1} />
        <rect x="4" y="40" width="30" height="62" rx="15" fill={c1} />
        <rect x="86" y="40" width="30" height="62" rx="15" fill={c1} />
        <ellipse cx="19" cy="44" rx="13" ry="6" fill={lt(c1, 0.25)} />
        <ellipse cx="101" cy="44" rx="13" ry="6" fill={lt(c1, 0.25)} />
        <rect x="42" y="30" width="36" height="30" rx="10" fill={c2} />
        <circle cx="60" cy="45" r="5" fill={lt(c2 === '#FFFFFF' ? c1 : c2, 0.5)} />
        <Leg x={16} y={98} h={12} c={dk(WOOD, 0.2)} w={9} />
        <Leg x={95} y={98} h={12} c={dk(WOOD, 0.2)} w={9} />
      </>
    ),
  }),
  'k-mesa-centro': (c1, c2) => ({
    w: 150,
    h: 80,
    art: (
      <>
        <Shadow cx={75} cy={74} rx={66} />
        <ellipse cx="75" cy="26" rx="68" ry="18" fill={lt(c1, 0.25)} />
        <path d="M7 26 Q7 44 75 44 Q143 44 143 26 L143 34 Q143 52 75 52 Q7 52 7 34 Z" fill={c1} />
        <Leg x={24} y={44} h={24} c={dk(c1, 0.25)} w={9} />
        <Leg x={117} y={44} h={24} c={dk(c1, 0.25)} w={9} />
        <Leg x={71} y={48} h={20} c={dk(c1, 0.4)} w={8} />
        {/* livros e xícara */}
        <rect x="40" y="12" width="34" height="8" rx="3" fill={c2 === '#FFFFFF' ? '#7FB8F0' : c2} />
        <rect x="44" y="6" width="28" height="7" rx="3" fill="#FFB3CF" />
        <rect x="92" y="10" width="14" height="12" rx="4" fill="#FFFFFF" />
        <path d="M106 14 q6 0 6 4 q0 4 -6 4" stroke="#FFFFFF" strokeWidth="3" fill="none" />
      </>
    ),
  }),
  'k-estante': (c1, c2) => ({
    w: 130,
    h: 190,
    art: (
      <>
        <Shadow cx={65} cy={184} rx={58} />
        <Box x={8} y={16} w={114} h={156} d={12} c={c1} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x="16" y={24 + i * 48} width="98" height="40" rx="6" fill={dk(c1, 0.22)} />
            {Array.from({ length: 5 + (i % 2) }, (_, j) => {
              const cs = ['#FF8FB1', '#7FB8F0', '#FFD34D', '#8BD3A8', '#B8A4F2', c2];
              const hh = 26 + ((j * 7 + i * 3) % 10);
              return <rect key={j} x={20 + j * 15} y={24 + i * 48 + 40 - hh} width="12" height={hh} rx="3" fill={cs[(j + i) % cs.length]} />;
            })}
          </g>
        ))}
        <Leg x={14} y={170} h={10} c={dk(c1, 0.3)} w={9} />
        <Leg x={107} y={170} h={10} c={dk(c1, 0.3)} w={9} />
      </>
    ),
  }),
  'k-rack-tv': (c1) => ({
    w: 170,
    h: 150,
    art: (
      <>
        <Shadow cx={85} cy={144} rx={76} />
        {/* TV */}
        <rect x="30" y="6" width="110" height="72" rx="12" fill="#3B3F57" />
        <rect x="38" y="14" width="94" height="56" rx="8" fill="#6F8BD8" />
        <path d="M44 60 L60 40 L74 54 L88 34 L126 64 Z" fill="#8FA6E8" />
        <circle cx="110" cy="28" r="7" fill="#FFE27A" />
        <rect x="78" y="78" width="14" height="10" fill="#3B3F57" />
        <Box x={8} y={96} w={154} h={38} d={10} c={c1} />
        <rect x="16" y="104" width="64" height="24" rx="7" fill={dk(c1, 0.07)} />
        <rect x="90" y="104" width="64" height="24" rx="7" fill={dk(c1, 0.07)} />
        <Knob x={74} y={116} c={lt(c1, 0.55)} />
        <Knob x={96} y={116} c={lt(c1, 0.55)} />
      </>
    ),
  }),
  'k-luminaria': (c1, c2) => ({
    w: 70,
    h: 180,
    art: (
      <>
        <Shadow cx={35} cy={174} rx={26} />
        <ellipse cx="35" cy="34" rx="34" ry="28" fill="#FFF1B8" opacity="0.4" />
        <P d="M12 52 L20 12 H50 L58 52 Z" c={c1} r={8} />
        <rect x="14" y="44" width="42" height="8" rx="4" fill={dk(c1, 0.12)} />
        <Shine x={22} y={18} w={5} h={24} />
        <rect x="32" y="54" width="6" height="108" rx="3" fill={c2 === '#FFFFFF' ? METAL : dk(c2, 0.1)} />
        <ellipse cx="35" cy="166" rx="22" ry="7" fill={c2 === '#FFFFFF' ? dk(METAL, 0.1) : dk(c2, 0.2)} />
      </>
    ),
  }),
  'k-mesa-jantar': (c1, c2) => ({
    w: 200,
    h: 140,
    art: (
      <>
        <Shadow cx={100} cy={134} rx={92} />
        {/* cadeiras */}
        <rect x="6" y="40" width="34" height="56" rx="12" fill={dk(OAK, 0.05)} />
        <rect x="160" y="40" width="34" height="56" rx="12" fill={dk(OAK, 0.05)} />
        <Leg x={10} y={90} h={36} c={dk(OAK, 0.3)} w={7} />
        <Leg x={183} y={90} h={36} c={dk(OAK, 0.3)} w={7} />
        {/* mesa com toalha xadrez */}
        <ellipse cx="100" cy="66" rx="70" ry="20" fill={lt(c1, 0.3)} />
        <path d="M30 66 Q30 104 52 106 L148 106 Q170 104 170 66 Q140 86 100 86 Q60 86 30 66 Z" fill={c1} />
        {[44, 72, 100, 128, 156].map((x) => (
          <rect key={x} x={x - 5} y={74} width="10" height="30" fill={c2} opacity="0.55" />
        ))}
        <Leg x={60} y={104} h={22} c={dk(OAK, 0.3)} w={9} />
        <Leg x={132} y={104} h={22} c={dk(OAK, 0.3)} w={9} />
        {/* pratinho e vaso */}
        <ellipse cx="78" cy="62" rx="16" ry="5" fill="#FFFFFF" />
        <rect x="112" y="40" width="16" height="20" rx="6" fill="#CFE9F7" />
        <circle cx="116" cy="36" r="6" fill="#FF8FB1" />
        <circle cx="125" cy="34" r="6" fill="#FFD34D" />
      </>
    ),
  }),
  'k-geladeira': (c1, c2) => ({
    w: 100,
    h: 190,
    art: (
      <>
        <Shadow cx={50} cy={184} rx={44} />
        <rect x="8" y="8" width="84" height="170" rx="22" fill={c1} />
        <rect x="8" y="64" width="84" height="4" fill={dk(c1, 0.15)} />
        <rect x="18" y="26" width="6" height="26" rx="3" fill={c2 === '#FFFFFF' ? METAL : c2} />
        <rect x="18" y="80" width="6" height="40" rx="3" fill={c2 === '#FFFFFF' ? METAL : c2} />
        <Shine x={70} y={18} w={8} h={36} />
        <circle cx="62" cy="96" r="6" fill="#FF8FB1" />
        <rect x="70" y="104" width="12" height="10" rx="3" fill="#FFD34D" />
        <rect x="14" y="172" width="72" height="8" rx="4" fill={dk(c1, 0.2)} />
      </>
    ),
  }),
  'k-fogao': (c1) => ({
    w: 110,
    h: 140,
    art: (
      <>
        <Shadow cx={55} cy={134} rx={48} />
        <Box x={8} y={48} w={94} h={76} d={14} c={c1} top={dk(c1, 0.05)} />
        <ellipse cx="34" cy="40" rx="12" ry="4" fill="#4A4A5E" />
        <ellipse cx="74" cy="40" rx="12" ry="4" fill="#4A4A5E" />
        <rect x="18" y="62" width="74" height="48" rx="10" fill="#3D3F55" />
        <rect x="24" y="68" width="62" height="10" rx="5" fill="#5B5F7C" />
        {[30, 55, 80].map((x) => (
          <circle key={x} cx={x} cy={56} r="3.5" fill={dk(c1, 0.3)} />
        ))}
        {/* panelinha */}
        <rect x="56" y="18" width="36" height="20" rx="8" fill="#FF8FB1" />
        <rect x="52" y="16" width="44" height="6" rx="3" fill={dk('#FF8FB1', 0.12)} />
        <path d="M66 10 q4 -6 0 -10 M78 10 q4 -6 0 -10" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7" />
      </>
    ),
  }),
  'k-planta-grande': (c1) => ({
    w: 100,
    h: 170,
    art: (
      <>
        <Shadow cx={50} cy={164} rx={34} />
        {[
          [50, 30, 22, 0, '#5FB46A'],
          [26, 56, 22, -30, '#4FA25E'],
          [74, 56, 22, 30, '#6CC27A'],
          [38, 84, 20, -40, '#5FB46A'],
          [64, 86, 20, 40, '#4FA25E'],
          [50, 62, 18, 0, '#7CD08A'],
        ].map(([x, y, r, a, c], i) => (
          <ellipse key={i} cx={x as number} cy={y as number} rx={(r as number) * 0.7} ry={r as number} fill={c as string} transform={`rotate(${a} ${x} ${y})`} />
        ))}
        <rect x="47" y="70" width="6" height="40" rx="3" fill="#3F8A4E" />
        <P d="M22 110 H78 L70 156 H30 Z" c={c1} r={8} />
        <rect x="18" y="106" width="64" height="12" rx="6" fill={lt(c1, 0.2)} />
        <Shine x={30} y={124} w={5} h={22} />
      </>
    ),
  }),
  'k-vaso-flores': (c1) => ({
    w: 80,
    h: 110,
    art: (
      <>
        <Shadow cx={40} cy={105} rx={26} />
        {[
          [22, 24, '#FF8FB1'],
          [40, 14, '#FFD34D'],
          [58, 24, '#B8A4F2'],
          [32, 34, '#FFFFFF'],
          [50, 34, '#FF8FB1'],
        ].map(([x, y, c], i) => (
          <g key={i}>
            <rect x={(x as number) - 1.5} y={y as number} width="3" height={46 - (y as number)} fill="#5FB46A" />
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} cx={(x as number) + Math.cos((a * Math.PI) / 180) * 6} cy={(y as number) + Math.sin((a * Math.PI) / 180) * 6} r="5" fill={c as string} />
            ))}
            <circle cx={x as number} cy={y as number} r="3.5" fill="#FFB648" />
          </g>
        ))}
        <path d="M18 50 H62 Q66 98 40 100 Q14 98 18 50 Z" fill={c1} />
        <rect x="16" y="46" width="48" height="9" rx="4.5" fill={lt(c1, 0.25)} />
        <Shine x={26} y={60} w={5} h={22} />
      </>
    ),
  }),
  'k-tapete': (c1, c2) => ({
    w: 220,
    h: 80,
    art: (
      <>
        <ellipse cx="110" cy="42" rx="106" ry="36" fill={dk(c1, 0.08)} />
        <ellipse cx="110" cy="38" rx="106" ry="34" fill={c1} />
        <ellipse cx="110" cy="38" rx="80" ry="24" fill={c2 === '#FFFFFF' ? lt(c1, 0.35) : c2} />
        <ellipse cx="110" cy="38" rx="54" ry="15" fill={c1} opacity="0.8" />
      </>
    ),
  }),
  'k-tapete-retangulo': (c1, c2) => ({
    w: 230,
    h: 80,
    art: (
      <>
        <P d="M30 8 H200 L224 70 H6 Z" c={dk(c1, 0.08)} r={8} />
        <P d="M30 6 H200 L222 66 H8 Z" c={c1} r={8} />
        <P d="M48 16 H182 L198 56 H32 Z" c={c2 === '#FFFFFF' ? lt(c1, 0.35) : c2} r={6} />
        <P d="M76 26 H154 L162 46 H68 Z" c={c1} r={4} />
      </>
    ),
  }),
  'k-luminaria-teto': (c1) => ({
    w: 90,
    h: 140,
    art: (
      <>
        <rect x="44" y="0" width="2.5" height="80" fill="#8A7466" />
        <ellipse cx="45" cy="118" rx="40" ry="22" fill="#FFF1B8" opacity="0.35" />
        <path d="M14 108 Q16 80 45 78 Q74 80 76 108 Z" fill={c1} />
        <rect x="12" y="104" width="66" height="8" rx="4" fill={dk(c1, 0.12)} />
        <ellipse cx="45" cy="112" rx="12" ry="5" fill="#FFF6CF" />
        <Shine x={24} y={90} w={14} h={5} />
      </>
    ),
  }),
  'k-quadro': (c1) => ({
    w: 110,
    h: 90,
    art: (
      <>
        <rect x="4" y="4" width="102" height="82" rx="10" fill={c1} />
        <rect x="12" y="12" width="86" height="66" rx="6" fill="#CFEAF7" />
        <path d="M12 64 Q34 44 54 58 Q74 40 98 56 V72 Q98 78 92 78 H18 Q12 78 12 72 Z" fill="#8BD3A8" />
        <path d="M12 72 Q40 60 64 70 Q82 64 98 70 V72 Q98 78 92 78 H18 Q12 78 12 72 Z" fill="#5FB46A" />
        <circle cx="78" cy="30" r="9" fill="#FFE27A" />
      </>
    ),
  }),
  'k-pufe': (c1, c2) => ({
    w: 90,
    h: 80,
    art: (
      <>
        <Shadow cx={45} cy={74} rx={38} />
        <path d="M8 34 Q8 70 45 70 Q82 70 82 34 Z" fill={c1} />
        <ellipse cx="45" cy="32" rx="38" ry="16" fill={lt(c1, 0.25)} />
        <circle cx="45" cy="32" r="4" fill={c2 === '#FFFFFF' ? dk(c1, 0.2) : c2} />
        <path d="M12 46 Q45 60 78 46" stroke={dk(c1, 0.08)} strokeWidth="3" fill="none" />
      </>
    ),
  }),
  'k-almofada': (c1, c2) => ({
    w: 120,
    h: 70,
    art: (
      <>
        <Shadow cx={60} cy={64} rx={54} />
        <ellipse cx="60" cy="40" rx="56" ry="24" fill={dk(c1, 0.08)} />
        <ellipse cx="60" cy="34" rx="54" ry="22" fill={c1} />
        <ellipse cx="60" cy="30" rx="40" ry="14" fill={lt(c1, 0.25)} />
        <circle cx="60" cy="30" r="5" fill={c2 === '#FFFFFF' ? '#FFFFFF' : c2} />
      </>
    ),
  }),
  'k-cesto': (c1) => ({
    w: 100,
    h: 80,
    art: (
      <>
        <Shadow cx={50} cy={75} rx={42} />
        <circle cx="34" cy="20" r="13" fill="#FF8FB1" />
        <circle cx="58" cy="16" r="13" fill="#7FB8F0" />
        <circle cx="72" cy="26" r="11" fill="#FFD34D" />
        <path d="M8 26 H92 L84 68 Q50 76 16 68 Z" fill={c1} />
        <rect x="6" y="22" width="88" height="10" rx="5" fill={lt(c1, 0.2)} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M12 ${42 + i * 10} Q50 ${48 + i * 10} 88 ${42 + i * 10}`} stroke={dk(c1, 0.14)} strokeWidth="2.5" fill="none" />
        ))}
      </>
    ),
  }),
  'k-bau': (c1, c2) => ({
    w: 120,
    h: 100,
    art: (
      <>
        <Shadow cx={60} cy={94} rx={52} />
        <path d="M10 40 Q10 14 60 14 Q110 14 110 40 Z" fill={lt(c1, 0.15)} />
        <Box x={10} y={40} w={100} h={46} d={0} c={c1} />
        <rect x="10" y="36" width="100" height="8" rx="4" fill={dk(c1, 0.1)} />
        <rect x="52" y="36" width="16" height="22" rx="5" fill={c2 === '#FFFFFF' ? '#F2C14E' : c2} />
        <circle cx="60" cy="50" r="3" fill={dk('#F2C14E', 0.4)} />
        {/* brinquedos saindo */}
        <circle cx="34" cy="12" r="9" fill="#FF8FB1" />
        <rect x="76" y="2" width="14" height="14" rx="3" fill="#7FB8F0" />
      </>
    ),
  }),
  'k-mesa-estudo': (c1, c2) => ({
    w: 170,
    h: 150,
    art: (
      <>
        <Shadow cx={85} cy={144} rx={76} />
        {/* notebook */}
        <P d="M60 44 H112 L118 72 H54 Z" c="#4A4E6A" r={6} />
        <rect x="64" y="48" width="44" height="20" rx="3" fill="#8FB6F0" />
        <rect x="50" y="72" width="72" height="6" rx="3" fill={METAL} />
        {/* luminária */}
        <path d="M134 74 L140 40 L156 30" stroke={c2 === '#FFFFFF' ? '#FF8FB1' : c2} strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M146 24 L164 30 L158 42 Z" fill={c2 === '#FFFFFF' ? '#FF8FB1' : c2} />
        <Box x={8} y={84} w={154} h={14} d={14} c={c1} base={false} />
        <rect x="104" y="98" width="52" height="30" rx="7" fill={dk(c1, 0.05)} />
        <Knob x={130} y={113} c={lt(c1, 0.55)} />
        <Leg x={14} y={96} h={40} c={dk(c1, 0.25)} w={9} />
        <Leg x={148} y={126} h={10} c={dk(c1, 0.25)} w={9} />
      </>
    ),
  }),
  'k-luminaria-chao': (c1) => ({
    w: 100,
    h: 190,
    art: (
      <>
        <Shadow cx={30} cy={184} rx={26} />
        <path d="M28 176 V60 Q28 20 66 20" stroke="#4A4E6A" strokeWidth="6" fill="none" strokeLinecap="round" />
        <ellipse cx="74" cy="58" rx="30" ry="22" fill="#FFF1B8" opacity="0.35" />
        <path d="M50 46 Q52 22 74 22 Q96 22 98 46 Z" fill={c1} />
        <rect x="48" y="42" width="52" height="7" rx="3.5" fill={dk(c1, 0.12)} />
        <ellipse cx="74" cy="50" rx="10" ry="4" fill="#FFF6CF" />
        <ellipse cx="28" cy="178" rx="20" ry="6" fill="#4A4E6A" />
      </>
    ),
  }),

  'k-relogio': (c1, c2) => ({
    w: 80,
    h: 120,
    art: (
      <>
        <P d="M10 40 L40 8 L70 40 Z" c={dk(c1, 0.1)} r={8} />
        <rect x="14" y="36" width="52" height="56" rx="12" fill={c1} />
        <circle cx="40" cy="60" r="17" fill="#FFFFFF" />
        <path d="M40 60 V49 M40 60 L48 64" stroke="#4A3A5E" strokeWidth="3" strokeLinecap="round" />
        <rect x="38" y="92" width="4" height="16" fill={dk(c1, 0.3)} />
        <circle cx="40" cy="110" r="7" fill={c2 === '#FFFFFF' ? GOLD : c2} />
      </>
    ),
  }),
  'k-janela': (c1, c2) => ({
    w: 120,
    h: 130,
    art: (
      <>
        <rect x="14" y="14" width="92" height="96" rx="14" fill="#FFFFFF" />
        <rect x="22" y="22" width="76" height="80" rx="8" fill="#BFE3F7" />
        <rect x="58" y="22" width="4" height="80" fill="#FFFFFF" />
        <rect x="22" y="60" width="76" height="4" fill="#FFFFFF" />
        <path d="M30 52 L46 30" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
        {/* cortinas */}
        <path d="M6 8 H34 Q30 60 38 118 H10 Q4 60 6 8 Z" fill={c1} />
        <path d="M114 8 H86 Q90 60 82 118 H110 Q116 60 114 8 Z" fill={c1} />
        <rect x="2" y="4" width="116" height="8" rx="4" fill={c2 === '#FFFFFF' ? dk(c1, 0.25) : c2} />
        <rect x="4" y="112" width="112" height="10" rx="5" fill="#F1ECF7" />
      </>
    ),
  }),
  'k-casinha': (c1, c2) => ({
    w: 150,
    h: 140,
    art: (
      <>
        <Shadow cx={75} cy={134} rx={66} />
        <P d="M8 58 L75 8 L142 58 Z" c={c1} r={10} />
        <P d="M24 56 L75 18 L126 56 Z" c={lt(c1, 0.15)} r={6} />
        <rect x="20" y="54" width="110" height="74" rx="10" fill={c2 === '#FFFFFF' ? '#F6E7D4' : c2} />
        <path d="M52 128 V96 Q52 76 75 76 Q98 76 98 96 V128 Z" fill="#4A3A5E" />
        <rect x="58" y="60" width="34" height="10" rx="5" fill="#FFFFFF" />
        <rect x="20" y="120" width="110" height="8" rx="4" fill={dk('#F6E7D4', 0.12)} />
        <ellipse cx="114" cy="122" rx="12" ry="4" fill={METAL} />
      </>
    ),
  }),
  'k-rodinha': (c1, c2) => ({
    w: 120,
    h: 130,
    art: (
      <>
        <Shadow cx={60} cy={124} rx={44} />
        <path d="M34 124 L60 64 L86 124" stroke={METAL} strokeWidth="7" fill="none" strokeLinecap="round" />
        <circle cx="60" cy="58" r="50" fill={c1} />
        <circle cx="60" cy="58" r="40" fill={lt(c1, 0.45)} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * 30 * Math.PI) / 180;
          return <rect key={i} x={60 + Math.cos(a) * 44 - 2} y={58 + Math.sin(a) * 44 - 2} width="4" height="4" rx="2" fill={dk(c1, 0.2)} />;
        })}
        <circle cx="60" cy="58" r="8" fill={c2 === '#FFFFFF' ? dk(c1, 0.25) : c2} />
      </>
    ),
  }),
  'k-planta-pendurada': (c1) => ({
    w: 90,
    h: 140,
    art: (
      <>
        <path d="M45 0 L22 56 M45 0 L68 56" stroke="#B9A58F" strokeWidth="2" />
        {[[30, 78, -20], [60, 82, 25], [40, 104, -8], [56, 112, 12], [24, 100, -35]].map(([x, y, a], i) => (
          <ellipse key={i} cx={x} cy={y} rx="7" ry="11" fill={i % 2 ? '#5FB46A' : '#4FA25E'} transform={`rotate(${a} ${x} ${y})`} />
        ))}
        <path d="M16 56 H74 Q72 82 45 82 Q18 82 16 56 Z" fill={c1} />
        <rect x="14" y="52" width="62" height="8" rx="4" fill={lt(c1, 0.25)} />
        <ellipse cx="34" cy="48" rx="10" ry="6" fill="#6CC27A" />
        <ellipse cx="54" cy="46" rx="11" ry="6" fill="#5FB46A" />
      </>
    ),
  }),
  'k-tapete-coracao': (c1, c2) => ({
    w: 180,
    h: 90,
    art: (
      <>
        <path d="M90 84 C40 70 6 52 12 30 C18 8 52 6 90 26 C128 6 162 8 168 30 C174 52 140 70 90 84 Z" fill={dk(c1, 0.08)} />
        <path d="M90 80 C40 66 8 48 14 28 C20 8 52 6 90 24 C128 6 160 8 166 28 C172 48 140 66 90 80 Z" fill={c1} />
        <path d="M90 62 C62 54 40 44 44 32 C48 22 66 22 90 34 C114 22 132 22 136 32 C140 44 118 54 90 62 Z" fill={c2 === '#FFFFFF' ? lt(c1, 0.4) : c2} />
      </>
    ),
  }),
  'k-ursinho': (c1, c2) => ({
    w: 90,
    h: 100,
    art: (
      <>
        <Shadow cx={45} cy={95} rx={34} />
        <circle cx="22" cy="18" r="11" fill={c1} />
        <circle cx="68" cy="18" r="11" fill={c1} />
        <circle cx="22" cy="18" r="5" fill={lt(c1, 0.35)} />
        <circle cx="68" cy="18" r="5" fill={lt(c1, 0.35)} />
        <ellipse cx="45" cy="72" rx="30" ry="24" fill={c1} />
        <ellipse cx="45" cy="74" rx="16" ry="14" fill={lt(c1, 0.35)} />
        <circle cx="45" cy="36" r="26" fill={c1} />
        <ellipse cx="45" cy="44" rx="11" ry="8" fill={lt(c1, 0.4)} />
        <circle cx="36" cy="32" r="3.2" fill="#3A2C3A" />
        <circle cx="54" cy="32" r="3.2" fill="#3A2C3A" />
        <ellipse cx="45" cy="41" rx="4" ry="3" fill="#3A2C3A" />
        <ellipse cx="20" cy="88" rx="11" ry="8" fill={c1} />
        <ellipse cx="70" cy="88" rx="11" ry="8" fill={c1} />
        <path d="M34 60 L45 66 L56 60 L52 70 L45 66 L38 70 Z" fill={c2 === '#FFFFFF' ? '#FF8FB1' : c2} />
      </>
    ),
  }),
  'k-torre': (c1, c2) => ({
    w: 110,
    h: 190,
    art: (
      <>
        <Shadow cx={55} cy={184} rx={46} />
        <rect x="26" y="40" width="10" height="132" rx="5" fill="#E2C9A0" />
        <rect x="74" y="60" width="10" height="112" rx="5" fill="#E2C9A0" />
        {[[6, 40, 60], [50, 92, 56], [10, 128, 60]].map(([x, y, w], i) => (
          <g key={i}>
            <ellipse cx={x + w / 2} cy={y} rx={w / 2} ry="8" fill={lt(c1, 0.25)} />
            <rect x={x} y={y} width={w} height="9" rx="4.5" fill={c1} />
          </g>
        ))}
        <rect x="8" y="170" width="94" height="12" rx="6" fill={c1} />
        <P d="M40 22 L55 6 L70 22 Z" c={c2 === '#FFFFFF' ? dk(c1, 0.2) : c2} r={5} />
        <rect x="42" y="20" width="26" height="20" rx="5" fill={c1} />
        <circle cx="55" cy="30" r="5" fill="#4A3A5E" />
        <circle cx="30" cy="140" r="5" fill="#FF8FB1" />
        <path d="M30 136 V120" stroke="#B9A58F" strokeWidth="1.5" />
      </>
    ),
  }),
  'k-sofa-nuvem': (c1) => ({
    w: 200,
    h: 110,
    art: (
      <>
        <Shadow cx={100} cy={104} rx={90} />
        {[[40, 40, 30], [76, 26, 34], [124, 26, 34], [160, 40, 30]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={dk(c1, 0.04)} />
        ))}
        <rect x="10" y="50" width="180" height="46" rx="23" fill={c1} />
        <ellipse cx="100" cy="56" rx="78" ry="10" fill={lt(c1, 0.3)} />
        <circle cx="22" cy="66" r="18" fill={c1} />
        <circle cx="178" cy="66" r="18" fill={c1} />
        <rect x="30" y="94" width="10" height="10" rx="4" fill={dk(c1, 0.25)} />
        <rect x="160" y="94" width="10" height="10" rx="4" fill={dk(c1, 0.25)} />
      </>
    ),
  }),
  'k-aquario': (c1) => ({
    w: 130,
    h: 130,
    art: (
      <>
        <Shadow cx={65} cy={124} rx={56} />
        <rect x="10" y="20" width="110" height="78" rx="12" fill="#BFE3F7" opacity="0.9" />
        <rect x="10" y="20" width="110" height="14" rx="7" fill="#DDF1FB" />
        <path d="M10 84 Q30 76 50 84 T90 84 T120 84 V86 Q120 98 108 98 H22 Q10 98 10 86 Z" fill="#F2D9A8" />
        <path d="M30 86 Q26 66 32 56 M36 86 Q40 70 36 60" stroke="#5FB46A" strokeWidth="4" fill="none" strokeLinecap="round" />
        <ellipse cx="70" cy="56" rx="11" ry="7" fill="#FF9A4D" />
        <path d="M80 56 L90 49 V63 Z" fill="#FF9A4D" />
        <circle cx="66" cy="54" r="2" fill="#3A2C3A" />
        <ellipse cx="98" cy="70" rx="7" ry="5" fill="#FFD34D" />
        <Shine x={18} y={40} w={5} h={30} />
        <Box x={4} y={98} w={122} h={18} d={0} c={c1} />
      </>
    ),
  }),
  'k-piano': (c1) => ({
    w: 170,
    h: 150,
    art: (
      <>
        <Shadow cx={85} cy={144} rx={76} />
        <Box x={10} y={26} w={150} h={70} d={14} c={c1} />
        <rect x="16" y="76" width="138" height="22" rx="5" fill="#FFFFFF" />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={26 + i * 14} y={76} width="7" height="13" rx="2" fill="#3A3448" />
        ))}
        <rect x="56" y="36" width="58" height="26" rx="5" fill={lt(c1, 0.35)} />
        <path d="M70 46 q4 -6 8 0 M88 42 v12" stroke={dk(c1, 0.4)} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <Leg x={16} y={96} h={40} c={dk(c1, 0.2)} w={10} />
        <Leg x={144} y={96} h={40} c={dk(c1, 0.2)} w={10} />
      </>
    ),
  }),
  'k-cabideiro': (c1, c2) => ({
    w: 90,
    h: 190,
    art: (
      <>
        <Shadow cx={45} cy={184} rx={28} />
        <rect x="42" y="14" width="6" height="160" rx="3" fill={WOOD} />
        <path d="M45 26 L22 34 M45 26 L68 34" stroke={WOOD} strokeWidth="5" strokeLinecap="round" />
        <P d="M14 36 H36 L42 96 H8 Z" c={c1} r={8} />
        <rect x="20" y="40" width="10" height="6" rx="3" fill={lt(c1, 0.3)} />
        <P d="M58 36 H76 L80 80 H54 Z" c={c2 === '#FFFFFF' ? '#FFD34D' : c2} r={8} />
        <ellipse cx="45" cy="176" rx="24" ry="7" fill={dk(WOOD, 0.15)} />
      </>
    ),
  }),
  'k-quadro-coracao': (c1) => ({
    w: 100,
    h: 100,
    art: (
      <>
        <rect x="6" y="6" width="88" height="88" rx="14" fill="#FFFFFF" />
        <rect x="14" y="14" width="72" height="72" rx="8" fill={lt(c1, 0.6)} />
        <path d="M50 74 C28 62 22 48 30 38 C38 30 46 34 50 40 C54 34 62 30 70 38 C78 48 72 62 50 74 Z" fill={c1} />
        <ellipse cx="38" cy="44" rx="4" ry="6" fill="#FFFFFF" opacity="0.5" transform="rotate(-30 38 44)" />
      </>
    ),
  }),
  'k-tenda': (c1, c2) => ({
    w: 170,
    h: 160,
    art: (
      <>
        <Shadow cx={85} cy={154} rx={78} />
        <P d="M85 8 L10 146 H160 Z" c={c1} r={10} />
        <P d="M85 8 L44 146 H126 Z" c={lt(c1, 0.2)} r={6} />
        <path d="M85 40 L62 146 H108 Z" fill="#4A3A5E" opacity="0.85" />
        <path d="M60 40 Q85 54 110 40" stroke={c2 === '#FFFFFF' ? '#FFD34D' : c2} strokeWidth="3" fill="none" />
        {[66, 78, 92, 104].map((x, i) => (
          <circle key={x} cx={x} cy={44 + (i % 2 ? 6 : 2)} r="3.5" fill="#FFE27A" />
        ))}
        <rect x="83" y="0" width="4" height="12" fill={dk(c1, 0.3)} />
        <path d="M87 2 L100 6 L87 10 Z" fill={c2 === '#FFFFFF' ? '#FF8FB1' : c2} />
      </>
    ),
  }),
  'k-poltrona-ovo': (c1, c2) => ({
    w: 110,
    h: 180,
    art: (
      <>
        <Shadow cx={55} cy={174} rx={36} />
        <rect x="53" y="0" width="4" height="30" fill={METAL} />
        <ellipse cx="55" cy="90" rx="48" ry="60" fill={c1} />
        <ellipse cx="55" cy="96" rx="36" ry="46" fill={dk(c1, 0.15)} />
        <ellipse cx="55" cy="112" rx="32" ry="20" fill={c2 === '#FFFFFF' ? '#FFFFFF' : c2} />
        <ellipse cx="55" cy="40" rx="20" ry="6" fill={lt(c1, 0.35)} />
        <rect x="52" y="148" width="6" height="18" fill={METAL} />
        <ellipse cx="55" cy="168" rx="22" ry="6" fill={dk(METAL, 0.15)} />
      </>
    ),
  }),
  'k-tapete-nuvem': (c1) => ({
    w: 210,
    h: 80,
    art: (
      <>
        {[[44, 40, 34], [86, 30, 36], [130, 30, 36], [170, 42, 32]].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y + 4} rx={r} ry={r * 0.6} fill={dk(c1, 0.07)} />
        ))}
        {[[44, 40, 34], [86, 30, 36], [130, 30, 36], [170, 42, 32]].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.6} fill={c1} />
        ))}
        <rect x="18" y="38" width="176" height="26" rx="13" fill={c1} />
      </>
    ),
  }),
  'k-tapete-arcoiris': () => ({
    w: 220,
    h: 90,
    art: (
      <>
        {['#FF8A8A', '#FFB86B', '#FFE27A', '#9BE38A', '#7CC8F2', '#B79CF2'].map((c, i) => (
          <ellipse key={c} cx="110" cy={64} rx={104 - i * 14} ry={58 - i * 8} fill={c} />
        ))}
        <rect x="0" y="64" width="220" height="30" fill="transparent" />
      </>
    ),
  }),
  'k-pufe-gato': (c1) => ({
    w: 100,
    h: 90,
    art: (
      <>
        <Shadow cx={50} cy={85} rx={40} />
        <P d="M18 28 L26 6 L38 22 Z" c={c1} r={6} />
        <P d="M82 28 L74 6 L62 22 Z" c={c1} r={6} />
        <ellipse cx="50" cy="52" rx="42" ry="32" fill={c1} />
        <ellipse cx="50" cy="38" rx="32" ry="14" fill={lt(c1, 0.25)} />
        <circle cx="38" cy="52" r="4" fill="#3A2C3A" />
        <circle cx="62" cy="52" r="4" fill="#3A2C3A" />
        <path d="M46 60 q4 4 8 0" stroke="#3A2C3A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <circle cx="30" cy="62" r="5" fill="#FFB3C7" opacity="0.7" />
        <circle cx="70" cy="62" r="5" fill="#FFB3C7" opacity="0.7" />
      </>
    ),
  }),
  'k-prateleira': (c1) => ({
    w: 140,
    h: 70,
    art: (
      <>
        <rect x="8" y="46" width="124" height="10" rx="5" fill={c1} />
        <rect x="8" y="54" width="124" height="5" rx="2.5" fill={dk(c1, 0.2)} />
        <rect x="18" y="58" width="6" height="12" rx="3" fill={dk(c1, 0.3)} />
        <rect x="116" y="58" width="6" height="12" rx="3" fill={dk(c1, 0.3)} />
        <rect x="20" y="18" width="10" height="28" rx="3" fill="#FF8FB1" />
        <rect x="32" y="22" width="10" height="24" rx="3" fill="#7FB8F0" />
        <rect x="44" y="16" width="10" height="30" rx="3" fill="#FFD34D" />
        <rect x="74" y="28" width="20" height="18" rx="6" fill="#FFFFFF" />
        <ellipse cx="80" cy="24" rx="8" ry="6" fill="#7CC77A" />
        <ellipse cx="90" cy="22" rx="7" ry="5" fill="#5FB46A" />
        <circle cx="114" cy="36" r="10" fill="#B8A4F2" />
      </>
    ),
  }),
};

/** Desenha a peça no estilo novo, se existir. */
export function FlatPiece({ id, c1, c2 }: { id: string; c1: string; c2: string }) {
  const d = FLAT[id];
  if (!d) return null;
  const { w, h, art } = d(c1, c2);
  return <Svg w={w} h={h}>{art}</Svg>;
}
