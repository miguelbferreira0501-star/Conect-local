// Lugares da cidade (Centro, Shopping e Avenida dos Arranha-céus): cenários parados e cheios de detalhe, como
// uma praça ilustrada de app de bichinho, com o Lumbi no meio. Mesmo estilo dos móveis da coleção nova:
// desenho chapado sem contorno, em 3/4 (a frente na cor da peça, o tampo mais claro e a lateral mais escura),
// cantos macios e poucos tons. Quadro de 565 × 330 (o mesmo tamanho da casa do Início).
import { useId, type ReactNode } from 'react';
import { MUNDOS } from './Mundos';
import { Box, CREAM, LEAF, LEAF_DK, LEAF_LT, POT, R, WHITE, WOOD, WOOD_DK, WOOD_LT, dk, lt } from '../casa/base';

const W = 565;
const H = 330;
const FONT = "'Baloo 2', ui-rounded, system-ui, sans-serif";

export const PLACES = new Set(['centro', 'shopping', 'predios', 'jardim', 'floresta', 'neve', 'tropical', 'pracinha']);
export const isPlace = (id: string | null | undefined) => !!id && PLACES.has(id);

// ---------- peças comuns ----------

function Cloud({ x, y, s = 1, o = 1 }: { x: number; y: number; s?: number; o?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <path d="M-34 8 Q-36 -6 -22 -8 Q-18 -24 0 -22 Q14 -30 24 -16 Q40 -16 38 0 Q44 10 30 12 H-26 Q-40 14 -34 8 Z" fill={WHITE} />
      <path d="M-26 12 H30 Q40 11 38 4 Q30 10 -26 9 Z" fill="#E4EEFA" />
    </g>
  );
}

/** Arvorezinha redonda num vaso quadrado (pracinha e calçada). */
function Tree({ x, y, s = 1, c = LEAF, pot = '#E9E2EF' }: { x: number; y: number; s?: number; c?: string; pot?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="1" rx="22" ry="5" fill="#2B2140" opacity="0.1" />
      <Box x={-16} y={-22} w={26} h={22} d={10} c={pot} r={3} />
      {R(-3, -62, 6, 42, 3, WOOD_DK)}
      <circle cx="-2" cy="-70" r="26" fill={dk(c, 0.1)} />
      <circle cx="-8" cy="-76" r="20" fill={c} />
      <circle cx="10" cy="-66" r="16" fill={c} />
      <circle cx="-12" cy="-84" r="9" fill={lt(c, 0.25)} />
      <circle cx="8" cy="-74" r="5" fill={lt(c, 0.25)} />
    </g>
  );
}

/** Poste de luz com cestinha de flores pendurada. */
function Lamp({ x, y, h = 104, flowers = '#FF9EBB' }: { x: number; y: number; h?: number; flowers?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="1" rx="12" ry="3.5" fill="#2B2140" opacity="0.12" />
      {R(-6, -8, 12, 8, 2, '#4E5A78')}
      {R(-2.5, -h, 5, h - 6, 2.5, '#5C6889')}
      {R(-1, -h, 1.6, h - 8, 0.8, WHITE, 0.25)}
      <path d={`M0 ${-h + 14} Q16 ${-h + 8} 22 ${-h + 18}`} stroke="#5C6889" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d={`M22 ${-h + 18} v8`} stroke="#8A8FA6" strokeWidth="1.2" />
      <path d={`M13 ${-h + 26} Q22 ${-h + 40} 31 ${-h + 26} Z`} fill={WOOD} />
      <circle cx="16" cy={-h + 25} r="4" fill={flowers} />
      <circle cx="23" cy={-h + 23} r="4" fill={lt(flowers, 0.3)} />
      <circle cx="29" cy={-h + 25} r="3.6" fill={flowers} />
      <circle cx="20" cy={-h + 29} r="3" fill={LEAF_LT} />
      <path d={`M-9 ${-h} Q0 ${-h - 18} 9 ${-h} Z`} fill="#4E5A78" />
      <circle cx="0" cy={-h + 3} r="6.5" fill="#FFF1B8" />
      <circle cx="0" cy={-h + 3} r="12" fill="#FFF1B8" opacity="0.25" />
    </g>
  );
}

/** Varal de bandeirinhas entre dois pontos (caindo no meio). */
function Bunting({ x1, y1, x2, y2, sag = 18, colors }: { x1: number; y1: number; x2: number; y2: number; sag?: number; colors: string[] }) {
  const n = Math.max(4, Math.round((x2 - x1) / 22));
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + sag * 2;
  const at = (t: number) => {
    const a = (1 - t) * (1 - t);
    const b = 2 * (1 - t) * t;
    const c = t * t;
    return [a * x1 + b * mx + c * x2, a * y1 + b * my + c * y2] as const;
  };
  return (
    <g>
      <path d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} stroke="#8A7F96" strokeWidth="1.4" fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const [px, py] = at((i + 0.5) / n);
        return <path key={i} d={`M${px - 7} ${py - 1} L${px + 7} ${py - 1} L${px} ${py + 13} Z`} fill={colors[i % colors.length]} stroke={colors[i % colors.length]} strokeWidth="1.2" strokeLinejoin="round" />;
      })}
    </g>
  );
}

/** Banco de praça (madeira e ferro). */
function Bench({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="4" cy="1" rx="44" ry="6" fill="#2B2140" opacity="0.1" />
      {R(-34, -20, 5, 20, 2, '#4E5A78')}
      {R(32, -20, 5, 20, 2, '#4E5A78')}
      <Box x={-40} y={-24} w={80} h={6} d={14} c={WOOD} r={2} />
      {R(-38, -50, 76, 8, 3, WOOD)}
      {R(-38, -38, 76, 7, 3, WOOD_LT)}
      {R(-30, -42, 4, 18, 2, '#4E5A78')}
      {R(26, -42, 4, 18, 2, '#4E5A78')}
    </g>
  );
}

/** Fonte redonda com repuxo. */
function Fountain({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="62" ry="12" fill="#2B2140" opacity="0.1" />
      <ellipse cx="0" cy="-8" rx="58" ry="17" fill="#D9D3E6" />
      <path d="M-58 -8 V-22 H58 V-8 Z" fill="#CBC4DB" />
      <ellipse cx="0" cy="-22" rx="58" ry="17" fill="#ECE7F4" />
      <ellipse cx="0" cy="-22" rx="49" ry="12.5" fill="#8FD3EE" />
      <ellipse cx="-14" cy="-25" rx="18" ry="3.5" fill={WHITE} opacity="0.45" />
      {R(-6, -58, 12, 36, 4, '#DCD5E8')}
      <ellipse cx="0" cy="-58" rx="22" ry="7" fill="#ECE7F4" />
      <ellipse cx="0" cy="-59" rx="17" ry="4.5" fill="#8FD3EE" />
      <path d="M0 -60 Q-4 -84 0 -92 Q4 -84 0 -60 Z" fill="#BFE9FA" />
      <path d="M0 -84 Q-18 -80 -20 -60 M0 -84 Q18 -80 20 -60" stroke="#BFE9FA" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="-20" cy="-30" r="2" fill={WHITE} opacity="0.8" />
      <circle cx="24" cy="-28" r="1.6" fill={WHITE} opacity="0.8" />
    </g>
  );
}

/** Vasinho baixo de flores (balde da floricultura, canteiro da calçada). */
function FlowerPot({ x, y, c = '#FF9EBB', pot = POT, s = 1 }: { x: number; y: number; c?: string; pot?: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-10 -14 H10 L8 0 H-8 Z" fill={pot} />
      {R(-11, -16, 22, 4, 2, lt(pot, 0.15))}
      <path d="M-6 -16 Q-8 -24 -4 -28 M2 -16 Q2 -26 6 -30 M6 -16 Q9 -22 11 -24" stroke={LEAF_DK} strokeWidth="2" fill="none" />
      <circle cx="-4" cy="-29" r="4.5" fill={c} />
      <circle cx="6" cy="-31" r="4.5" fill={lt(c, 0.3)} />
      <circle cx="11" cy="-24" r="3.6" fill={c} />
      <circle cx="-4" cy="-29" r="1.5" fill="#FFE27A" />
      <circle cx="6" cy="-31" r="1.5" fill="#FFE27A" />
    </g>
  );
}

/** Vidro de vitrine com o reflexo em diagonal. */
function Glass({ x, y, w, h, c = '#D7EEFB' }: { x: number; y: number; w: number; h: number; c?: string }) {
  return (
    <>
      {R(x, y, w, h, 3, c)}
      <path d={`M${x + w * 0.18} ${y + h} L${x + w * 0.5} ${y} H${x + w * 0.62} L${x + w * 0.3} ${y + h} Z`} fill={WHITE} opacity="0.35" />
      <path d={`M${x + w * 0.66} ${y + h} L${x + w * 0.86} ${y} H${x + w * 0.9} L${x + w * 0.7} ${y + h} Z`} fill={WHITE} opacity="0.3" />
    </>
  );
}

type Goods = 'padaria' | 'cafe' | 'flores' | 'roupas' | 'brinquedos' | 'livros';

/** O que aparece na vitrine de cada loja (em cima do balcãozinho da janela). */
function GoodsArt({ k, x, y, w }: { k: Goods; x: number; y: number; w: number }) {
  const n = 3;
  const step = w / n;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const cx = x + step * (i + 0.5);
        switch (k) {
          case 'padaria':
            return (
              <g key={i}>
                <ellipse cx={cx} cy={y - 6} rx="11" ry="7" fill="#E7A764" />
                <path d={`M${cx - 6} ${y - 10} l3 6 M${cx} ${y - 12} l3 7 M${cx + 6} ${y - 10} l2 5`} stroke="#C98345" strokeWidth="1.6" strokeLinecap="round" />
              </g>
            );
          case 'cafe':
            return (
              <g key={i}>
                {R(cx - 7, y - 14, 14, 14, 3, i % 2 ? '#FFFFFF' : '#FFD3DF')}
                <path d={`M${cx + 7} ${y - 11} q6 0 6 4 t-6 4`} stroke={i % 2 ? '#FFFFFF' : '#FFD3DF'} strokeWidth="2" fill="none" />
                <path d={`M${cx - 2} ${y - 18} q-2 -4 1 -7 M${cx + 3} ${y - 18} q-2 -4 1 -7`} stroke={WHITE} strokeWidth="1.6" fill="none" opacity="0.8" strokeLinecap="round" />
              </g>
            );
          case 'flores':
            return <FlowerPot key={i} x={cx} y={y} c={['#FF9EBB', '#FFD34D', '#B9A3F0'][i]} pot={['#F2B5C8', '#9FD5C9', '#F6D79A'][i]} s={0.85} />;
          case 'roupas':
            return (
              <g key={i}>
                {R(cx - 1, y - 40, 2, 8, 1, '#8A8FA6')}
                <path d={`M${cx - 8} ${y - 32} H${cx + 8} L${cx + 12} ${y - 2} H${cx - 12} Z`} fill={['#FF9EBB', '#9FD3F5', '#FFD34D'][i]} />
                <path d={`M${cx - 12} ${y - 6} Q${cx} ${y - 1} ${cx + 12} ${y - 6}`} stroke={WHITE} strokeWidth="2" fill="none" opacity="0.8" />
                {R(cx - 5, y - 32, 10, 3, 1.5, WHITE, 0.7)}
              </g>
            );
          case 'brinquedos':
            return i === 1 ? (
              <g key={i}>
                <circle cx={cx} cy={y - 10} r="10" fill="#D9A066" />
                <circle cx={cx} cy={y - 24} r="8" fill="#D9A066" />
                <circle cx={cx - 6} cy={y - 31} r="3.5" fill="#C98345" />
                <circle cx={cx + 6} cy={y - 31} r="3.5" fill="#C98345" />
                <circle cx={cx} cy={y - 21} r="3" fill="#F3D2A8" />
              </g>
            ) : (
              <g key={i}>
                <circle cx={cx} cy={y - 9} r="9" fill={i ? '#FF9EBB' : '#7FC6F2'} />
                <path d={`M${cx - 9} ${y - 9} H${cx + 9}`} stroke={WHITE} strokeWidth="2.4" />
              </g>
            );
          case 'livros':
            return (
              <g key={i}>
                {[0, 1, 2].map((j) => <g key={j}>{R(cx - 10 + j * 7, y - 22 + (j % 2) * 3, 6, 22 - (j % 2) * 3, 1, ['#F28C8C', '#7FC6F2', '#FFD34D', '#9FD5A8'][(i + j) % 4])}</g>)}
              </g>
            );
        }
      })}
    </g>
  );
}

/** Fachada de loja: parede, letreiro, toldo listrado de ondinhas, porta de vidro e duas vitrines. */
function Shop({ x, y0, y1, w, wall, trim, awning, label, goods }: { x: number; y0: number; y1: number; w: number; wall: string; trim: string; awning: [string, string]; label: string; goods: Goods }) {
  const h = y1 - y0;
  const aw = y0 + 34;
  const stripes = Math.ceil((w + 8) / 14);
  const doorW = 34;
  const winW = (w - doorW) / 2 - 16;
  const winY = aw + 26;
  const winH = y1 - winY - 22;
  return (
    <g transform={`translate(${x} 0)`}>
      <Box x={0} y={y0} w={w} h={h} d={14} c={wall} r={2} top={lt(trim, 0.3)} side={dk(wall, 0.16)} />
      {R(-3, y0 - 6, w + 6, 10, 3, trim)}
      {R(-3, y0 - 6, w + 6, 3, 1.5, WHITE, 0.3)}
      {/* letreiro */}
      {R(w * 0.18, y0 + 4, w * 0.64, 22, 11, WHITE)}
      {R(w * 0.18, y0 + 22, w * 0.64, 4, 2, dk(WHITE, 0.08))}
      <text x={w / 2} y={y0 + 20} textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="13" letterSpacing="0.6" fill={dk(trim, 0.25)}>
        {label}
      </text>
      {/* toldo listrado com a barrinha de ondinhas */}
      <g>
        {Array.from({ length: stripes }, (_, i) => <g key={i}>{R(-4 + i * 14, aw, 14, 14, 0, i % 2 ? awning[1] : awning[0])}</g>)}
        {Array.from({ length: stripes }, (_, i) => (
          <circle key={i} cx={3 + i * 14} cy={aw + 14} r="7" fill={i % 2 ? awning[1] : awning[0]} />
        ))}
        {R(-4, aw - 3, w + 8, 5, 2.5, dk(awning[0], 0.12))}
        <rect x="-4" y={aw + 16} width={w + 8} height="5" fill="#2B2140" opacity="0.06" />
      </g>
      {/* vitrines */}
      {[8, w - 8 - winW].map((wx, i) => (
        <g key={i}>
          {R(wx - 3, winY - 3, winW + 6, winH + 6, 4, lt(trim, 0.35))}
          <Glass x={wx} y={winY} w={winW} h={winH} />
          <GoodsArt k={goods} x={wx + 2} y={winY + winH - 3} w={winW - 4} />
          {R(wx - 4, winY + winH, winW + 8, 5, 2, trim)}
        </g>
      ))}
      {/* porta */}
      {R(w / 2 - doorW / 2 - 3, y1 - 60, doorW + 6, 60, 6, lt(trim, 0.35))}
      {R(w / 2 - doorW / 2, y1 - 57, doorW, 57, 5, dk(trim, 0.08))}
      <Glass x={w / 2 - doorW / 2 + 5} y={y1 - 51} w={doorW - 10} h={30} />
      <circle cx={w / 2 + doorW / 2 - 6} cy={y1 - 18} r="2.4" fill="#FFE27A" />
      {R(w / 2 - doorW / 2 - 6, y1 - 3, doorW + 12, 5, 2, '#CFC7DC')}
    </g>
  );
}

/** Pedrinhas do chão da praça (padrão que se repete). */
function Cobble({ id, base, stone }: { id: string; base: string; stone: string }) {
  return (
    <pattern id={id} width="34" height="20" patternUnits="userSpaceOnUse">
      <rect width="34" height="20" fill={base} />
      <rect x="1.5" y="1.5" width="14" height="7" rx="3" fill={stone} />
      <rect x="18" y="1.5" width="14" height="7" rx="3" fill={lt(stone, 0.18)} />
      <rect x="-7" y="11.5" width="14" height="7" rx="3" fill={lt(stone, 0.1)} />
      <rect x="10" y="11.5" width="14" height="7" rx="3" fill={stone} />
      <rect x="27" y="11.5" width="14" height="7" rx="3" fill={lt(stone, 0.18)} />
    </pattern>
  );
}

// ---------- os três lugares ----------

function Centro({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`sky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8FD0FF" />
          <stop offset="1" stopColor="#E3F5FF" />
        </linearGradient>
        <Cobble id={`cb${uid}`} base="#CFC8DC" stone="#E2DCEB" />
      </defs>
      <rect width={W} height={H} fill={`url(#sky${uid})`} />
      <circle cx="488" cy="40" r="22" fill="#FFF3B0" />
      <circle cx="488" cy="40" r="34" fill="#FFF3B0" opacity="0.3" />
      <Cloud x={90} y={36} s={0.9} />
      <Cloud x={300} y={24} s={0.7} o={0.9} />
      {/* prédios lá longe */}
      <g fill="#C7D0F2">
        {R(0, 62, 46, 120, 3, '#C7D0F2')}
        {R(50, 40, 40, 140, 3, '#BBC5EE')}
        {R(96, 74, 52, 110, 3, '#C7D0F2')}
        {R(196, 50, 44, 130, 3, '#BBC5EE')}
        {R(380, 58, 48, 120, 3, '#BBC5EE')}
        {R(432, 80, 50, 100, 3, '#C7D0F2')}
        {R(516, 44, 49, 140, 3, '#BBC5EE')}
      </g>
      <g fill="#DDE4FA">
        {[8, 22, 58, 72, 106, 124, 204, 218, 388, 404, 440, 458, 524, 540].map((x, i) =>
          [0, 1, 2, 3, 4].map((j) => <rect key={`${i}-${j}`} x={x} y={(i % 2 ? 56 : 84) + j * 18} width="8" height="9" rx="1.5" />),
        )}
      </g>
      {/* lojas */}
      <Shop x={22} y0={98} y1={206} w={160} wall="#FFE4EA" trim="#F08FAA" awning={['#F7A8BE', WHITE]} label="PADARIA" goods="padaria" />
      <Shop x={202} y0={88} y1={206} w={160} wall="#E2F4EC" trim="#6FC3A5" awning={['#8ED6BC', WHITE]} label="CAFÉ" goods="cafe" />
      <Shop x={382} y0={98} y1={206} w={160} wall="#FFF2D6" trim="#F2B653" awning={['#FFD27A', WHITE]} label="FLORES" goods="flores" />
      {/* calçada e praça */}
      {R(0, 204, W, 18, 0, '#ECE7F2')}
      {R(0, 220, W, 4, 0, '#D4CDE0')}
      <rect x="0" y="224" width={W} height={H - 224} fill={`url(#cb${uid})`} />
      <ellipse cx={W / 2} cy="292" rx="150" ry="34" fill="#F1D9E4" />
      <ellipse cx={W / 2} cy="292" rx="118" ry="26" fill="#F8E8EF" />
      <ellipse cx={W / 2} cy="292" rx="70" ry="15" fill="#F1D9E4" />
      {/* baldes de flores da floricultura e mesinha do café */}
      <FlowerPot x={396} y={214} c="#FF9EBB" pot="#9FD5C9" />
      <FlowerPot x={418} y={216} c="#FFD34D" pot="#F2B5C8" />
      <FlowerPot x={520} y={215} c="#B9A3F0" pot="#F6D79A" />
      <Bunting x1={8} y1={64} x2={W - 8} y2={64} sag={6} colors={['#FF9EBB', '#FFD34D', '#8ED6BC', '#9FC8F5', '#C3A6F2']} />
      <Lamp x={192} y={232} flowers="#FF9EBB" />
      <Lamp x={372} y={232} flowers="#FFD34D" />
      <Tree x={36} y={256} c="#6CC08A" />
      <Bench x={112} y={286} />
      <Fountain x={470} y={300} s={0.95} />
      <FlowerPot x={20} y={322} c="#FF9EBB" s={1.1} />
    </>
  );
}

/** Andar do shopping: lojinha com vitrine grande e letreiro. */
function MallShop({ x, y, w, h, c, label, goods }: { x: number; y: number; w: number; h: number; c: string; label: string; goods: Goods }) {
  return (
    <g>
      {R(x, y, w, h, 4, lt(c, 0.55))}
      {R(x, y, w, 22, 4, c)}
      <text x={x + w / 2} y={y + 16} textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="12.5" letterSpacing="0.5" fill={WHITE}>
        {label}
      </text>
      <Glass x={x + 6} y={y + 28} w={w - 12} h={h - 34} c="#E4F3FC" />
      <GoodsArt k={goods} x={x + 10} y={y + h - 8} w={w - 20} />
      {R(x + 6, y + h - 8, w - 12, 4, 2, dk(c, 0.05))}
    </g>
  );
}

function Shopping({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`wall${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF6F1" />
          <stop offset="1" stopColor="#F7ECF4" />
        </linearGradient>
        <pattern id={`tile${uid}`} width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="40" height="40" fill="#F4EEF8" />
          <rect width="20" height="20" fill="#EAE2F3" />
          <rect x="20" y="20" width="20" height="20" fill="#EAE2F3" />
        </pattern>
        <linearGradient id={`shine${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#wall${uid})`} />
      {/* teto com claraboia */}
      {R(0, 0, W, 30, 0, '#F2E6EE')}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          {R(36 + i * 86, 4, 70, 20, 4, '#CDEBFB')}
          <path d={`M${50 + i * 86} 24 L${66 + i * 86} 4 H${74 + i * 86} L${58 + i * 86} 24 Z`} fill={WHITE} opacity="0.5" />
        </g>
      ))}
      {/* luminárias penduradas */}
      {[94, 282, 470].map((x) => (
        <g key={x}>
          <path d={`M${x} 30 V52`} stroke="#B9AFC8" strokeWidth="1.4" />
          <path d={`M${x - 14} 62 Q${x} 44 ${x + 14} 62 Z`} fill="#F7A8BE" />
          <circle cx={x} cy="63" r="4" fill="#FFF1B8" />
        </g>
      ))}
      {/* andar de cima: lojinhas e o guarda-corpo de vidro */}
      <MallShop x={14} y={40} w={120} h={74} c="#B9A3F0" label="LIVROS" goods="livros" />
      <MallShop x={148} y={40} w={120} h={74} c="#7FC6F2" label="BRINQUEDOS" goods="brinquedos" />
      <MallShop x={296} y={40} w={120} h={74} c="#F7A8BE" label="ROUPINHAS" goods="roupas" />
      <MallShop x={430} y={40} w={120} h={74} c="#8ED6BC" label="CAFÉ" goods="cafe" />
      {R(0, 114, W, 14, 0, '#FFFFFF')}
      {R(0, 126, W, 6, 0, '#E3D6E6')}
      {R(0, 98, W, 16, 0, '#DDF0FA', 0.7)}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => <g key={i}>{R(10 + i * 47, 96, 3, 18, 1.5, '#C7D2E4')}</g>)}
      {R(0, 94, W, 4, 2, '#C7D2E4')}
      {/* andar de baixo: três lojas grandes */}
      <MallShop x={14} y={144} w={168} h={96} c="#F7A8BE" label="ROUPINHAS" goods="roupas" />
      <MallShop x={198} y={144} w={168} h={96} c="#FFC768" label="DOCERIA" goods="padaria" />
      <MallShop x={382} y={144} w={168} h={96} c="#B9A3F0" label="FLORES" goods="flores" />
      {/* piso brilhante */}
      <rect x="0" y="240" width={W} height={H - 240} fill={`url(#tile${uid})`} />
      <rect x="0" y="240" width={W} height="40" fill={`url(#shine${uid})`} />
      <ellipse cx={W / 2} cy="296" rx="140" ry="22" fill={WHITE} opacity="0.45" />
      {/* bandeirinhas, plantas grandes, banco e carrinho de balões */}
      <Bunting x1={0} y1={134} x2={W} y2={134} sag={4} colors={['#F7A8BE', '#FFD27A', '#8ED6BC', '#9FC8F5']} />
      <g transform="translate(34 312)">
        <ellipse cx="0" cy="2" rx="26" ry="5" fill="#2B2140" opacity="0.1" />
        <Box x={-18} y={-30} w={30} h={30} d={12} c={CREAM} r={4} />
        <path d="M-2 -30 Q-30 -60 -26 -92 Q-10 -70 -2 -32 Z" fill={LEAF} />
        <path d="M0 -30 Q8 -80 26 -98 Q20 -64 2 -30 Z" fill={LEAF_DK} />
        <path d="M-2 -30 Q-8 -78 4 -110 Q8 -70 0 -30 Z" fill={LEAF_LT} />
        <path d="M0 -30 Q22 -52 40 -54 Q26 -40 2 -28 Z" fill={LEAF} />
      </g>
      <g transform="translate(530 312)">
        <ellipse cx="0" cy="2" rx="26" ry="5" fill="#2B2140" opacity="0.1" />
        <Box x={-18} y={-30} w={30} h={30} d={12} c={CREAM} r={4} />
        <path d="M-2 -30 Q-30 -60 -26 -92 Q-10 -70 -2 -32 Z" fill={LEAF} />
        <path d="M0 -30 Q8 -80 26 -98 Q20 -64 2 -30 Z" fill={LEAF_DK} />
        <path d="M-2 -30 Q-8 -78 4 -110 Q8 -70 0 -30 Z" fill={LEAF_LT} />
      </g>
      <Bench x={120} y={300} s={0.95} />
      <g transform="translate(440 300)">
        <ellipse cx="0" cy="2" rx="30" ry="5" fill="#2B2140" opacity="0.1" />
        <Box x={-24} y={-30} w={42} h={26} d={12} c="#FFD3DF" r={4} />
        <circle cx="-14" cy="-2" r="5" fill="#8A8FA6" />
        <circle cx="10" cy="-2" r="5" fill="#8A8FA6" />
        {['#FF9EBB', '#FFD34D', '#9FC8F5', '#B9A3F0', '#8ED6BC'].map((c, i) => (
          <g key={c}>
            <path d={`M${-2 + (i - 2) * 3} -30 Q${(i - 2) * 9} -60 ${(i - 2) * 12} -${78 + (i % 2) * 12}`} stroke="#B9AFC8" strokeWidth="1" fill="none" />
            <ellipse cx={(i - 2) * 12} cy={-(88 + (i % 2) * 12)} rx="10" ry="12" fill={c} />
            <ellipse cx={(i - 2) * 12 - 3} cy={-(92 + (i % 2) * 12)} rx="2.5" ry="4" fill={WHITE} opacity="0.5" />
          </g>
        ))}
      </g>
    </>
  );
}

/** Arranha-céu de vidro com as janelinhas (algumas acesas). */
function Tower({ x, y, w, h, c, k = 0 }: { x: number; y: number; w: number; h: number; c: string; k?: number }) {
  const cols = Math.max(2, Math.floor((w - 8) / 14));
  const rows = Math.floor((h - 12) / 16);
  const cw = (w - 8) / cols;
  return (
    <g>
      <Box x={x} y={y} w={w} h={h} d={16} c={c} r={2} />
      {R(x + w * 0.3, y - 12, w * 0.4, 12, 2, dk(c, 0.08))}
      {k % 2 === 0 && R(x + w / 2 - 1, y - 30, 2, 18, 1, dk(c, 0.2))}
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, ci) => {
          const lit = (r * 7 + ci * 3 + k) % 9 === 0;
          return <rect key={`${r}-${ci}`} x={x + 4 + ci * cw + 1.5} y={y + 8 + r * 16} width={cw - 3} height="10" rx="1.5" fill={lit ? '#FFF1B8' : lt(c, 0.45)} opacity={lit ? 1 : 0.85} />;
        }),
      )}
      <path d={`M${x + w * 0.1} ${y + h} L${x + w * 0.55} ${y} H${x + w * 0.7} L${x + w * 0.25} ${y + h} Z`} fill={WHITE} opacity="0.12" />
    </g>
  );
}

function Predios({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`sky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9CC9FF" />
          <stop offset="0.65" stopColor="#E8DDFB" />
          <stop offset="1" stopColor="#FFE3EE" />
        </linearGradient>
        <Cobble id={`cb${uid}`} base="#D3CFE0" stone="#E6E2EF" />
      </defs>
      <rect width={W} height={H} fill={`url(#sky${uid})`} />
      <Cloud x={120} y={30} s={0.8} o={0.9} />
      <Cloud x={420} y={48} s={0.7} o={0.85} />
      {/* fileira de trás (mais clara) */}
      <g opacity="0.75">
        <Tower x={-6} y={70} w={60} h={150} c="#B9C4EE" k={1} />
        <Tower x={140} y={44} w={56} h={176} c="#C3B9EE" k={2} />
        <Tower x={330} y={58} w={60} h={162} c="#B9C4EE" k={3} />
        <Tower x={500} y={36} w={62} h={184} c="#C3B9EE" k={4} />
      </g>
      {/* arranha-céus da frente */}
      <Tower x={52} y={18} w={78} h={202} c="#8FA9E8" k={0} />
      <Tower x={206} y={60} w={70} h={160} c="#B39BE6" k={5} />
      <Tower x={392} y={8} w={84} h={212} c="#7FB8E0" k={2} />
      {/* rua com faixa de pedestres e a calçada */}
      {R(0, 218, W, 26, 0, '#8E8BA6')}
      {Array.from({ length: 9 }, (_, i) => <g key={i}>{R(214 + i * 16, 222, 10, 18, 1.5, WHITE, 0.85)}</g>)}
      {[20, 80, 140, 400, 460, 520].map((x) => <g key={x}>{R(x, 229, 28, 4, 2, '#FFE27A', 0.8)}</g>)}
      {R(0, 244, W, 6, 0, '#C4BFD6')}
      <rect x="0" y="250" width={W} height={H - 250} fill={`url(#cb${uid})`} />
      <ellipse cx={W / 2} cy="298" rx="140" ry="26" fill="#EDE6F5" />
      {/* ponto de ônibus, semáforo, árvores e banca */}
      <g transform="translate(60 268)">
        <ellipse cx="22" cy="2" rx="52" ry="6" fill="#2B2140" opacity="0.1" />
        {R(-26, -70, 5, 70, 2, '#5C6889')}
        {R(66, -70, 5, 70, 2, '#5C6889')}
        {R(-30, -78, 104, 10, 4, '#F7A8BE')}
        {R(-20, -66, 82, 40, 3, '#DDF0FA', 0.7)}
        {R(-14, -24, 70, 6, 3, WOOD)}
        {R(0, -62, 36, 18, 3, '#FFD27A')}
        <text x="18" y="-49" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="9" fill="#8A5A1E">ÔNIBUS</text>
      </g>
      <g transform="translate(196 262)">
        {R(-2, -78, 5, 78, 2, '#5C6889')}
        <Box x={-8} y={-110} w={14} h={36} d={6} c="#4E5A78" r={4} />
        <circle cx="-1" cy="-102" r="4" fill="#FF8C8C" />
        <circle cx="-1" cy="-92" r="4" fill="#FFE27A" opacity="0.5" />
        <circle cx="-1" cy="-82" r="4" fill="#7FD6A0" opacity="0.5" />
      </g>
      <Tree x={380} y={262} c="#6CC08A" s={0.9} />
      <g transform="translate(494 290)">
        <ellipse cx="0" cy="2" rx="36" ry="6" fill="#2B2140" opacity="0.1" />
        <Box x={-30} y={-48} w={52} h={48} d={16} c="#8ED6BC" r={3} />
        {R(-34, -60, 64, 12, 4, '#FFFFFF')}
        {Array.from({ length: 5 }, (_, i) => <g key={i}>{R(-33 + i * 13, -60, 13, 12, i === 0 ? 4 : 0, i % 2 ? '#8ED6BC' : WHITE)}</g>)}
        {R(-24, -40, 40, 24, 2, '#E4F3FC')}
        {[0, 1, 2, 3].map((i) => <g key={i}>{R(-20 + i * 9, -36, 7, 16, 1, ['#F28C8C', '#7FC6F2', '#FFD34D', '#B9A3F0'][i])}</g>)}
        <text x="-4" y="-6" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="8" fill={WHITE}>BANCA</text>
      </g>
      <FlowerPot x={150} y={320} c="#FF9EBB" s={1.1} />
      <FlowerPot x={420} y={322} c="#FFD34D" s={1.1} />
    </>
  );
}

const ART: Record<string, (p: { uid: string }) => ReactNode> = {
  centro: Centro,
  shopping: Shopping,
  predios: Predios,
  // mundos temáticos (os antigos jardim e acampamento viraram Parque de Diversões e Velho Oeste)
  jardim: MUNDOS.parque,
  floresta: MUNDOS.faroeste,
  neve: MUNDOS.neve,
  tropical: MUNDOS.tropical,
  pracinha: MUNDOS.pracinha,
};

/** Cenário de um lugar da cidade, com o Lumbi (children) em pé no meio da praça. */
export function PlaceScene({ place, height = H, children, className = '', stroll = false }: { place: string; height?: number; children?: ReactNode; className?: string; stroll?: boolean }) {
  // o Lumbi no tamanho certo perto das lojas (bem menor que uma porta), acompanhando a altura do cenário
  const pk = (0.68 * height) / H;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const Art = ART[place] ?? Centro;
  return (
    <div className={`place-scene ${className}`} style={{ position: "relative", height, overflow: "hidden", isolation: "isolate" }}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden="true">
        <Art uid={uid} />
      </svg>
      {children && (
        <div className={`place-pet ${stroll ? 'is-stroll' : ''}`} style={{ ['--pk' as string]: pk.toFixed(3) }}>
          {children}
        </div>
      )}
    </div>
  );
}
