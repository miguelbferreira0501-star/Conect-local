// Mundos temáticos para o Lumbi passear: Velho Oeste, Vila Nevada, Parque de Diversões, Praia e Pracinha.
// Desenho próprio no mesmo estilo dos lugares da cidade: ilustração chapada sem contorno, cantos macios,
// poucos tons por peça e muita coisa para olhar em volta. O meio de baixo fica livre para o Lumbi.
// Quadro de 565 × 330 (o mesmo da casa do Início).
import type { ReactNode } from 'react';
import { LEAF, LEAF_LT, R, WHITE, WOOD_DK, dk, lt } from '../casa/base';

const W = 565;
const H = 330;
const FONT = "'Baloo 2', ui-rounded, system-ui, sans-serif";

// ---------- peças comuns ----------

function Sky({ id, a, b }: { id: string; a: string; b: string }) {
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id})`} />
    </>
  );
}

function Cloud({ x, y, s = 1, c = WHITE }: { x: number; y: number; s?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-34 8 Q-36 -6 -22 -8 Q-18 -24 0 -22 Q14 -30 24 -16 Q40 -16 38 0 Q44 10 30 12 H-26 Q-40 14 -34 8 Z" fill={c} />
    </g>
  );
}

function Sun({ x, y, r = 22, c = '#FFF1A8' }: { x: number; y: number; r?: number; c?: string }) {
  return (
    <>
      <circle cx={x} cy={y} r={r + 12} fill={c} opacity="0.3" />
      <circle cx={x} cy={y} r={r} fill={c} />
    </>
  );
}

function Shadow({ x, y, w }: { x: number; y: number; w: number }) {
  return <ellipse cx={x} cy={y} rx={w / 2} ry={Math.max(3, w / 14)} fill="#2B2140" opacity="0.1" />;
}

/** Bandeirinhas num fio entre dois pontos. */
function Bunting({ x1, y1, x2, y2, sag = 14, colors, n = 12 }: { x1: number; y1: number; x2: number; y2: number; sag?: number; colors: string[]; n?: number }) {
  const at = (t: number) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + Math.sin(Math.PI * t) * sag] as const;
  return (
    <g>
      <path d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}`} stroke="#6B5A55" strokeWidth="1.4" fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = at((i + 0.5) / n);
        return <path key={i} d={`M${x - 6} ${y} H${x + 6} L${x} ${y + 11} Z`} fill={colors[i % colors.length]} />;
      })}
    </g>
  );
}

/** Fio de luzinhas. */
function Lights({ x1, y1, x2, y2, sag = 10, n = 12, colors = ['#FFE27A', '#FF9EBB', '#9FE0F5'] }: { x1: number; y1: number; x2: number; y2: number; sag?: number; n?: number; colors?: string[] }) {
  return (
    <g>
      <path d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}`} stroke="#4D4560" strokeWidth="1.2" fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 0.5) / n;
        const x = x1 + (x2 - x1) * t;
        const y = y1 + (y2 - y1) * t + Math.sin(Math.PI * t) * sag;
        return <circle key={i} cx={x} cy={y + 3} r="3.2" fill={colors[i % colors.length]} />;
      })}
    </g>
  );
}

/** Pinheiro em três andares (com neve se `snow`). */
function Pine({ x, y, s = 1, c = '#3E8E6E', snow }: { x: number; y: number; s?: number; c?: string; snow?: boolean }) {
  const tiers = [[-34, 0, -40], [-28, -30, -70], [-20, -58, -96]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow x={0} y={2} w={60} />
      {R(-5, -14, 10, 16, 2, WOOD_DK)}
      {tiers.map(([hw, base, top], i) => (
        <g key={i}>
          <path d={`M${hw} ${base - 10} L0 ${top} L${-hw} ${base - 10} Z`} fill={i % 2 ? lt(c, 0.08) : c} />
          <path d={`M0 ${top} L${-hw} ${base - 10} H0 Z`} fill={dk(c, 0.12)} opacity="0.5" />
          {snow && <path d={`M${hw * 0.62} ${base - 10 - (base - top) * 0.36} L0 ${top} L${-hw * 0.62} ${base - 10 - (base - top) * 0.36} Q${-hw * 0.3} ${base - 4 - (base - top) * 0.36} 0 ${base - 10 - (base - top) * 0.3} Q${hw * 0.3} ${base - 4 - (base - top) * 0.36} ${hw * 0.62} ${base - 10 - (base - top) * 0.36} Z`} fill={WHITE} />}
        </g>
      ))}
    </g>
  );
}

function Cactus({ x, y, s = 1, c = '#5FAE7C' }: { x: number; y: number; s?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow x={0} y={1} w={40} />
      {R(-8, -64, 16, 64, 8, c)}
      <path d="M-8 -30 H-18 Q-24 -30 -24 -36 V-48 Q-24 -54 -19 -54 Q-14 -54 -14 -48 V-40 H-8 Z" fill={c} />
      <path d="M8 -22 H18 Q24 -22 24 -28 V-42 Q24 -48 19 -48 Q14 -48 14 -42 V-32 H8 Z" fill={dk(c, 0.06)} />
      {R(-3, -60, 3, 54, 1.5, lt(c, 0.2))}
      <circle cx="0" cy="-66" r="4" fill="#FF8FB1" />
    </g>
  );
}

function Palm({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow x={6} y={2} w={56} />
      <path d="M-5 0 Q-2 -60 12 -112 L20 -110 Q8 -60 6 0 Z" fill="#C99A62" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d="M-2 -94 h4" stroke="#B5844E" strokeWidth="2" transform={`translate(${2 + i * 1.6} ${i * 15}) `} />
      ))}
      {[[-60, -96], [-30, -126], [16, -132], [56, -110], [52, -84], [-48, -76]].map(([ex, ey], i) => (
        <path key={i} d={`M16 -112 Q${(16 + ex) / 2} ${ey - 18} ${ex} ${ey} Q${(16 + ex) / 2 + 4} ${ey - 4} 16 -108 Z`} fill={i % 2 ? LEAF : LEAF_LT} />
      ))}
      <circle cx="12" cy="-106" r="5" fill="#8A6236" />
      <circle cx="20" cy="-104" r="5" fill="#7A5430" />
    </g>
  );
}

function Tuft({ x, y, c }: { x: number; y: number; c: string }) {
  return <path transform={`translate(${x} ${y})`} d="M-10 0 Q-9 -10 -4 -6 Q-2 -14 2 -6 Q6 -12 10 0 Z" fill={c} />;
}

/** Placa de madeira com texto (letreiro). */
function Sign({ x, y, w, label, c = '#8B5A35', ink = '#FFE9B8', size = 15 }: { x: number; y: number; w: number; label: string; c?: string; ink?: string; size?: number }) {
  return (
    <g>
      {R(x - w / 2, y - 12, w, 24, 5, c)}
      {R(x - w / 2 + 3, y - 9, w - 6, 18, 4, lt(c, 0.1))}
      <text x={x} y={y + 5} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} fill={ink} letterSpacing="1">
        {label}
      </text>
    </g>
  );
}

/** Janela de madeira com vidro e reflexo. */
function Win({ x, y, w, h, frame, glass = '#BFE6F7' }: { x: number; y: number; w: number; h: number; frame: string; glass?: string }) {
  return (
    <g>
      {R(x - 2, y - 2, w + 4, h + 4, 3, frame)}
      {R(x, y, w, h, 2, glass)}
      <path d={`M${x + w * 0.18} ${y + h} L${x + w * 0.62} ${y} H${x + w * 0.82} L${x + w * 0.38} ${y + h} Z`} fill={WHITE} opacity="0.35" />
      {R(x + w / 2 - 1.2, y, 2.4, h, 1, frame)}
      {R(x, y + h / 2 - 1.2, w, 2.4, 1, frame)}
    </g>
  );
}

// ---------- Velho Oeste ----------

function Faroeste({ uid }: { uid: string }) {
  const dirt = '#E0AE72';
  return (
    <>
      <Sky id={`s${uid}`} a="#6DB4EE" b="#CFE9FB" />
      <Sun x={470} y={48} c="#FFE9A0" />
      <Cloud x={90} y={40} s={0.8} />
      <Cloud x={300} y={28} s={0.6} />
      {/* mesas (morros de topo reto) lá longe */}
      <path d="M0 150 V118 H40 L52 96 H120 L132 118 H170 V150 Z" fill="#F0BC7C" />
      <path d="M300 150 V108 L314 84 H392 L404 108 H430 L440 92 H500 L512 112 H565 V150 Z" fill="#EAAE6A" />
      <path d="M0 160 Q140 140 280 152 T565 146 V180 H0 Z" fill="#E8B27A" />
      {/* caixa-d'água */}
      <g transform="translate(518 0)">
        {R(-26, 40, 4, 120, 1, WOOD_DK)}
        {R(22, 40, 4, 120, 1, WOOD_DK)}
        <path d="M-24 150 L24 60 M24 150 L-24 60" stroke={WOOD_DK} strokeWidth="3" />
        {R(-34, 30, 68, 42, 6, '#B97A48')}
        {[0, 1, 2].map((i) => R(-34, 38 + i * 12, 68, 3, 1.5, '#8E5A33'))}
        <path d="M-38 30 L0 6 L38 30 Z" fill="#9C6238" />
      </g>
      {/* armazém (à esquerda) */}
      <g>
        <path d="M-6 92 H150 V200 H-6 Z" fill="#D9694F" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => R(-6, 96 + i * 15, 156, 2, 1, '#C25A43'))}
        <path d="M-10 92 L72 58 L154 92 Z" fill="#8E3F33" />
        <Sign x={72} y={110} w={110} label="ARMAZÉM" c="#6A3B24" size={14} />
        <Win x={14} y={134} w={30} h={30} frame="#F7E3C3" />
        <Win x={104} y={134} w={30} h={30} frame="#F7E3C3" />
        {R(58, 136, 28, 64, 3, '#7A3F2B')}
        <circle cx="80" cy="170" r="2.4" fill="#F2C46B" />
        {/* toldinho */}
        <path d="M-6 126 H150 L160 140 H-16 Z" fill="#F7E3C3" />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-16 + i * 30} 140 H${-1 + i * 30} L${4 + i * 30} 126 H${-11 + i * 30} Z`} fill="#E9A06A" />)}
      </g>
      {/* saloon de dois andares */}
      <g>
        {R(330, 68, 160, 134, 4, '#C98652')}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => R(330, 74 + i * 16, 160, 2, 1, '#B4733F'))}
        {R(322, 58, 176, 16, 4, '#7E4B2C')}
        <Sign x={410} y={92} w={124} label="OESTE" c="#5A3420" ink="#FFD27A" size={18} />
        {/* varanda */}
        {R(322, 116, 176, 8, 2, '#7E4B2C')}
        {Array.from({ length: 12 }, (_, i) => R(328 + i * 14.5, 124, 3, 18, 1, '#7E4B2C'))}
        {R(322, 140, 176, 5, 2, '#7E4B2C')}
        <Win x={346} y={150} w={28} h={30} frame="#F7E3C3" glass="#FFE6A6" />
        <Win x={446} y={150} w={28} h={30} frame="#F7E3C3" glass="#FFE6A6" />
        {/* portinhas de vaivém */}
        {R(392, 156, 36, 46, 2, '#4A2A19')}
        <path d="M394 164 H409 V188 H394 Z M411 164 H426 V188 H411 Z" fill="#E0A066" />
        {R(334, 124, 4, 78, 2, '#7E4B2C')}
        {R(482, 124, 4, 78, 2, '#7E4B2C')}
      </g>
      {/* chão de terra */}
      <path d={`M0 196 Q280 186 565 196 V330 H0 Z`} fill={dirt} />
      <path d="M0 214 Q180 206 360 216 T565 212" stroke={dk(dirt, 0.08)} strokeWidth="6" fill="none" opacity="0.5" />
      {[[40, 262], [120, 300], [470, 270], [520, 312], [160, 236], [420, 236]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={10 + (i % 3) * 4} ry="3.5" fill={dk(dirt, 0.1)} opacity="0.55" />
      ))}
      {/* fardos de feno, barril, roda e cactos */}
      <g>
        <Shadow x={196} y={212} w={70} />
        {R(166, 182, 46, 30, 6, '#F2CF6E')}
        {R(166, 190, 46, 3, 1.5, '#D9B24E')}
        {R(166, 202, 46, 3, 1.5, '#D9B24E')}
        {R(186, 160, 40, 26, 6, '#F7DA84')}
        {R(186, 170, 40, 3, 1.5, '#D9B24E')}
      </g>
      <g transform="translate(308 214)">
        <Shadow x={0} y={2} w={36} />
        <path d="M-15 0 Q-18 -16 -15 -32 H15 Q18 -16 15 0 Z" fill="#B0703E" />
        {R(-17, -26, 34, 4, 2, '#6F6A78')}
        {R(-17, -9, 34, 4, 2, '#6F6A78')}
        <ellipse cx="0" cy="-32" rx="15" ry="4" fill="#C98652" />
      </g>
      <g transform="translate(150 246)">
        <circle r="22" fill="none" stroke="#8B5A35" strokeWidth="5" />
        {[0, 30, 60, 90, 120, 150].map((a) => <path key={a} d="M-20 0 H20" stroke="#8B5A35" strokeWidth="3" transform={`rotate(${a})`} />)}
        <circle r="5" fill="#6A3B24" />
      </g>
      <Cactus x={36} y={268} s={1.05} />
      <Cactus x={514} y={258} s={0.9} c="#6BBB86" />
      <Cactus x={262} y={204} s={0.5} />
      {/* poste de amarrar e lampião */}
      <g>
        {R(420, 222, 6, 36, 2, '#8B5A35')}
        {R(486, 222, 6, 36, 2, '#8B5A35')}
        {R(414, 226, 84, 6, 3, '#A86E40')}
      </g>
      <Tuft x={92} y={318} c="#C99A55" />
      <Tuft x={480} y={300} c="#C99A55" />
      <Tuft x={226} y={318} c="#C99A55" />
    </>
  );
}

// ---------- Vila Nevada ----------

function Cabin({ x, y, w, h, wall, roof, door }: { x: number; y: number; w: number; h: number; wall: string; roof: string; door: string }) {
  return (
    <g>
      <Shadow x={x + w / 2} y={y + h + 2} w={w + 20} />
      {R(x, y, w, h, 3, wall)}
      {Array.from({ length: Math.floor(h / 12) }, (_, i) => R(x, y + 6 + i * 12, w, 2, 1, dk(wall, 0.1)))}
      <path d={`M${x - 12} ${y + 4} L${x + w / 2} ${y - h * 0.62} L${x + w + 12} ${y + 4} Z`} fill={roof} />
      {/* neve no telhado */}
      <path d={`M${x - 14} ${y + 4} L${x + w / 2} ${y - h * 0.62 - 3} L${x + w + 14} ${y + 4} Q${x + w + 6} ${y + 12} ${x + w - 6} ${y + 5} Q${x + w * 0.7} ${y + 13} ${x + w / 2} ${y + 4} Q${x + w * 0.3} ${y + 13} ${x + 8} ${y + 5} Q${x - 4} ${y + 12} ${x - 14} ${y + 4} Z`} fill={WHITE} />
      <Win x={x + 10} y={y + 16} w={w * 0.26} h={h * 0.3} frame={WHITE} glass="#FFE7A3" />
      {R(x + w * 0.58, y + h * 0.42, w * 0.28, h * 0.58, 3, door)}
      <circle cx={x + w * 0.62} cy={y + h * 0.72} r="2" fill="#F2C46B" />
    </g>
  );
}

function Nevada({ uid }: { uid: string }) {
  const snow = '#F4F8FE';
  return (
    <>
      <Sky id={`s${uid}`} a="#8DBEF0" b="#E4F1FF" />
      <Cloud x={120} y={34} s={0.8} />
      <Cloud x={430} y={26} s={0.6} />
      {/* montanhas com pico de neve */}
      <path d="M-20 170 L90 56 L170 130 L250 70 L360 168 Z" fill="#B9D2F0" />
      <path d="M90 56 L118 86 L100 82 L84 94 L70 78 Z M250 70 L276 96 L258 92 L244 102 L230 90 Z" fill={WHITE} />
      <path d="M280 170 L420 44 L520 136 L600 90 L620 170 Z" fill="#A9C6EC" />
      <path d="M420 44 L452 76 L432 72 L416 86 L398 66 Z" fill={WHITE} />
      <path d="M0 176 Q140 150 280 166 T565 160 V200 H0 Z" fill="#DDE9F8" />
      {/* pinheiros do fundo */}
      {[22, 64, 520, 548].map((x, i) => (
        <Pine key={x} x={x} y={186} s={0.55 + (i % 2) * 0.1} c="#4E9A86" snow />
      ))}
      {/* chalés */}
      <Cabin x={112} y={128} w={92} h={64} wall="#5E8FD6" roof="#3E66A8" door="#E9876F" />
      <g>
        <Cabin x={350} y={118} w={110} h={74} wall="#E9776A" roof="#B94E4E" door="#6A4A7A" />
        {R(432, 70, 14, 30, 2, '#8C5A4A')}
        <circle cx="440" cy="58" r="7" fill={WHITE} opacity="0.85" />
        <circle cx="448" cy="44" r="9" fill={WHITE} opacity="0.7" />
        <circle cx="458" cy="28" r="10" fill={WHITE} opacity="0.55" />
      </g>
      {/* quiosque do chocolate quente */}
      <g>
        <Shadow x={268} y={196} w={84} />
        {R(232, 150, 72, 44, 4, '#FFF1E2')}
        {R(226, 146, 84, 8, 3, '#8C5A4A')}
        <path d="M226 132 H310 L316 146 H220 Z" fill="#F7A8BE" />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${220 + i * 19.2} 146 H${229.6 + i * 19.2} L${232 + i * 19.2} 132 H${226 + i * 19.2} Z`} fill={WHITE} />)}
        <Sign x={268} y={120} w={86} label="CHOCOLATE" c="#8C5A4A" size={11} />
        {[244, 262, 280].map((x) => (
          <g key={x}>
            {R(x, 158, 12, 13, 3, '#E9776A')}
            <path d={`M${x + 12} 161 q6 3 0 7`} stroke="#E9776A" strokeWidth="2.2" fill="none" />
            <path d={`M${x + 4} 154 q-2 -4 1 -7 M${x + 8} 154 q2 -4 -1 -7`} stroke={WHITE} strokeWidth="1.6" fill="none" opacity="0.8" />
          </g>
        ))}
        {R(236, 176, 64, 18, 3, '#F3D9C2')}
      </g>
      <Lights x1={110} y1={110} x2={240} y2={112} sag={10} n={9} />
      <Lights x1={300} y1={112} x2={470} y2={104} sag={12} n={11} />
      {/* chão de neve */}
      <path d="M0 194 Q280 182 565 194 V330 H0 Z" fill={snow} />
      {/* lago congelado para patinar */}
      <ellipse cx="96" cy="268" rx="90" ry="28" fill="#BFE0F6" />
      <ellipse cx="96" cy="266" rx="80" ry="22" fill="#D6ECFA" />
      <path d="M50 262 q24 -6 48 0 M90 274 q20 -5 40 0" stroke={WHITE} strokeWidth="2.2" fill="none" opacity="0.9" />
      {/* boneco de neve */}
      <g transform="translate(478 276)">
        <Shadow x={0} y={2} w={52} />
        <circle cx="0" cy="-16" r="20" fill={WHITE} />
        <circle cx="0" cy="-46" r="14" fill={WHITE} />
        <circle cx="-5" cy="-48" r="1.8" fill="#3B3346" />
        <circle cx="5" cy="-48" r="1.8" fill="#3B3346" />
        <path d="M0 -44 l10 3 l-10 2 Z" fill="#FF9A4A" />
        <path d="M-14 -36 Q0 -30 14 -36 V-31 Q0 -25 -14 -31 Z" fill="#E9776A" />
        {R(6, -34, 6, 14, 2, '#E9776A')}
        <path d="M-13 -58 H13 V-62 H-13 Z" fill="#3E66A8" />
        {R(-9, -76, 18, 16, 3, '#3E66A8')}
        <circle cx="0" cy="-20" r="2" fill="#3B3346" />
        <circle cx="0" cy="-10" r="2" fill="#3B3346" />
        <path d="M-20 -26 L-36 -38 M20 -26 L36 -40" stroke={WOOD_DK} strokeWidth="2.6" strokeLinecap="round" />
      </g>
      {/* trenó */}
      <g transform="translate(200 300)">
        <Shadow x={0} y={4} w={60} />
        <path d="M-30 0 H30 Q38 0 38 -8" stroke="#8C5A4A" strokeWidth="3" fill="none" strokeLinecap="round" />
        {R(-24, -14, 50, 8, 3, '#E9776A')}
        {R(-18, -6, 3, 6, 1, '#8C5A4A')}
        {R(16, -6, 3, 6, 1, '#8C5A4A')}
      </g>
      <Pine x={548} y={318} s={0.8} c="#3E8E6E" snow />
      <Pine x={22} y={326} s={0.7} c="#4E9A86" snow />
      {/* montinhos de neve e flocos caindo */}
      {[[330, 312], [140, 222], [420, 226]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={24} ry="7" fill={WHITE} />
      ))}
      {Array.from({ length: 26 }, (_, i) => (
        <circle key={i} cx={(i * 73) % W} cy={(i * 47) % 190} r={1.6 + (i % 3) * 0.7} fill={WHITE} opacity="0.9" />
      ))}
    </>
  );
}

// ---------- Parque de Diversões ----------

function Parque({ uid }: { uid: string }) {
  const ground = '#F6E3EE';
  const wheel = { x: 118, y: 108, r: 82 };
  const cabins = ['#FF9EBB', '#FFD27A', '#8ED6BC', '#9FC8F5', '#C3A6F2', '#FFB38A', '#FF9EBB', '#8ED6BC'];
  return (
    <>
      <Sky id={`s${uid}`} a="#BFE3FF" b="#FFE9F3" />
      <Sun x={500} y={44} r={18} />
      <Cloud x={300} y={34} s={0.7} />
      <Cloud x={430} y={74} s={0.5} />
      {/* roda-gigante */}
      <g>
        <path d={`M${wheel.x - 50} 220 L${wheel.x} ${wheel.y} L${wheel.x + 50} 220`} stroke="#B58CD9" strokeWidth="7" fill="none" strokeLinejoin="round" />
        <circle cx={wheel.x} cy={wheel.y} r={wheel.r} fill="none" stroke="#C9A6EE" strokeWidth="6" />
        <circle cx={wheel.x} cy={wheel.y} r={wheel.r - 14} fill="none" stroke="#E2CCF7" strokeWidth="2.5" />
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M${wheel.x} ${wheel.y} L${wheel.x + Math.cos((i * Math.PI) / 4) * wheel.r} ${wheel.y + Math.sin((i * Math.PI) / 4) * wheel.r}`} stroke="#E2CCF7" strokeWidth="2.5" />
        ))}
        <circle cx={wheel.x} cy={wheel.y} r="9" fill="#B58CD9" />
        {cabins.map((c, i) => {
          const a = (i * Math.PI) / 4 + 0.39;
          const cx = wheel.x + Math.cos(a) * wheel.r;
          const cy = wheel.y + Math.sin(a) * wheel.r;
          return (
            <g key={i}>
              <path d={`M${cx} ${cy} V${cy + 6}`} stroke="#8F6BB8" strokeWidth="2" />
              <path d={`M${cx - 11} ${cy + 6} H${cx + 11} V${cy + 18} Q${cx + 11} ${cy + 24} ${cx + 5} ${cy + 24} H${cx - 5} Q${cx - 11} ${cy + 24} ${cx - 11} ${cy + 18} Z`} fill={c} />
              {R(cx - 8, cy + 9, 16, 6, 2, WHITE, 0.6)}
            </g>
          );
        })}
      </g>
      {/* carrossel */}
      <g transform="translate(400 0)">
        <Shadow x={0} y={204} w={170} />
        <path d="M-82 96 Q0 40 82 96 Z" fill="#FF9EBB" />
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${-82 + i * 20.5} 96 Q${-72 + i * 20.5} ${70 - Math.abs(3.5 - i) * 2} 0 52`} stroke={WHITE} strokeWidth="5" fill="none" opacity="0.9" />)}
        {R(-86, 94, 172, 12, 5, '#F27A9E')}
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={-76 + i * 19} cy={100} r="3" fill="#FFE27A" />)}
        {R(-4, 30, 8, 26, 3, '#FFD27A')}
        <circle cx="0" cy="28" r="7" fill="#FFD27A" />
        {R(-78, 184, 156, 16, 6, '#C3A6F2')}
        {R(-78, 196, 156, 6, 3, '#A889DD')}
        {[-52, 0, 52].map((x, i) => (
          <g key={x}>
            {R(x - 2, 106, 4, 80, 2, '#FFE27A')}
            <g transform={`translate(${x} ${150 + (i % 2) * 10})`}>
              <path d="M-18 0 Q-18 -12 -6 -12 H10 Q16 -22 22 -16 Q22 -8 16 -4 V6 H-14 Q-20 6 -18 0 Z" fill={i === 1 ? WHITE : '#FFF1D6'} />
              <path d="M10 -12 Q4 -20 8 -24 Q12 -18 14 -14 Z" fill={['#FF9EBB', '#9FC8F5', '#8ED6BC'][i]} />
              {R(-12, -8, 14, 6, 3, ['#FF9EBB', '#9FC8F5', '#8ED6BC'][i])}
              <circle cx="16" cy="-14" r="1.4" fill="#3B3346" />
            </g>
          </g>
        ))}
      </g>
      <Bunting x1={0} y1={176} x2={565} y2={170} sag={8} n={20} colors={['#FF9EBB', '#FFD27A', '#8ED6BC', '#9FC8F5', '#C3A6F2']} />
      {/* chão de ladrilhos */}
      <path d="M0 214 Q280 204 565 214 V330 H0 Z" fill={ground} />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 70 - 20} 330 L${120 + i * 40} 214`} stroke={dk(ground, 0.06)} strokeWidth="2" />)}
      {[248, 286].map((y) => <path key={y} d={`M0 ${y} Q280 ${y - 8} 565 ${y}`} stroke={dk(ground, 0.06)} strokeWidth="2" fill="none" />)}
      {/* barraquinha de pipoca */}
      <g transform="translate(60 0)">
        <Shadow x={0} y={292} w={90} />
        {R(-38, 236, 76, 54, 5, WHITE)}
        {[0, 1, 2, 3].map((i) => R(-38 + i * 19, 236, 9.5, 54, 0, '#FF8FA8'))}
        {R(-42, 232, 84, 8, 3, '#F27A9E')}
        {R(-30, 196, 60, 38, 6, '#DDF3FB')}
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-22 + (i % 6) * 9} cy={224 - Math.floor(i / 6) * 8} r="5" fill="#FFF3C2" />)}
        <Sign x={0} y={184} w={74} label="PIPOCA" c="#F27A9E" ink={WHITE} size={13} />
        {R(-34, 290, 6, 10, 2, '#8F6BB8')}
        {R(28, 290, 6, 10, 2, '#8F6BB8')}
      </g>
      {/* carrinho de algodão-doce */}
      <g transform="translate(506 0)">
        <Shadow x={0} y={300} w={70} />
        {R(-28, 254, 56, 40, 6, '#9FC8F5')}
        {R(-28, 266, 56, 6, 2, WHITE)}
        <circle cx="-16" cy="296" r="7" fill="#6B5A7E" />
        <circle cx="16" cy="296" r="7" fill="#6B5A7E" />
        {[-14, 0, 14].map((x, i) => (
          <g key={x}>
            {R(x - 1.5, 230, 3, 26, 1, WHITE)}
            <circle cx={x} cy={226} r="11" fill={['#FFB8D2', '#D9C6FA', '#FFB8D2'][i]} />
          </g>
        ))}
      </g>
      {/* balões */}
      {[[170, 250, '#FF8FA8'], [184, 238, '#FFD27A'], [196, 254, '#8ED6BC']].map(([x, y, c], i) => (
        <g key={i}>
          <path d={`M${x} ${(y as number) + 14} Q${(x as number) + 4} ${(y as number) + 40} 186 300`} stroke="#8F6BB8" strokeWidth="1.2" fill="none" />
          <ellipse cx={x as number} cy={y as number} rx="11" ry="14" fill={c as string} />
          <ellipse cx={(x as number) - 4} cy={(y as number) - 5} rx="3" ry="4" fill={WHITE} opacity="0.5" />
        </g>
      ))}
      {R(180, 292, 12, 10, 3, '#C3A6F2')}
      {/* canteiros de flores */}
      {[[330, 314], [420, 318], [24, 318]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <ellipse cx="0" cy="0" rx="26" ry="7" fill="#8ED6A0" />
          {[-14, -4, 6, 16].map((fx, j) => <circle key={j} cx={fx} cy={-4 - (j % 2) * 3} r="4" fill={['#FF8FA8', '#FFE27A', WHITE, '#C3A6F2'][j]} />)}
        </g>
      ))}
    </>
  );
}

// ---------- Praia ----------

function Hut({ x, y, c, roof }: { x: number; y: number; c: string; roof: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {R(-24, -46, 48, 46, 3, c)}
      {[0, 1, 2, 3].map((i) => R(-24 + i * 12, -46, 6, 46, 0, lt(c, 0.25)))}
      <path d="M-30 -44 L0 -66 L30 -44 Z" fill={roof} />
      {R(-8, -30, 16, 30, 2, dk(c, 0.2))}
      {R(-4, -58, 8, 8, 4, WHITE, 0.85)}
    </g>
  );
}

function Praia({ uid }: { uid: string }) {
  const sand = '#F4DBA4';
  return (
    <>
      <Sky id={`s${uid}`} a="#74CBFA" b="#E4F7FF" />
      <Sun x={300} y={52} r={20} />
      <Cloud x={120} y={42} s={0.7} />
      <Cloud x={420} y={30} s={0.8} />
      {/* gaivotas */}
      {[[200, 70], [222, 82], [380, 64]].map(([x, y], i) => <path key={i} d={`M${x - 8} ${y} q4 -5 8 0 q4 -5 8 0`} stroke="#4D5E80" strokeWidth="1.8" fill="none" strokeLinecap="round" />)}
      {/* mar */}
      <rect x="0" y="128" width={W} height="80" fill="#3FB4DD" />
      <rect x="0" y="128" width={W} height="10" fill="#2E9FCB" />
      {[150, 172, 194].map((y, j) => (
        <path key={y} d={Array.from({ length: 12 }, (_, i) => `M${i * 52 + j * 18} ${y} q13 -6 26 0`).join(' ')} stroke={WHITE} strokeWidth="2.4" fill="none" opacity={0.6 - j * 0.12} strokeLinecap="round" />
      ))}
      {/* veleiro e farol */}
      <g transform="translate(250 146)">
        <path d="M-18 0 H18 L12 8 H-12 Z" fill="#E9776A" />
        <path d="M0 -2 V-36 L18 -4 Z" fill={WHITE} />
        <path d="M-2 -6 V-30 L-16 -6 Z" fill="#FFE27A" />
      </g>
      <g transform="translate(506 0)">
        <path d="M-40 206 Q-30 176 0 172 Q30 176 40 206 Z" fill="#B7A48A" />
        <path d="M-16 176 L-11 70 H11 L16 176 Z" fill={WHITE} />
        {[96, 132].map((y) => <path key={y} d={`M${-13.6 + (y - 70) * 0.048} ${y} L${-12.6 + (y - 70) * 0.048} ${y - 18} H${12.6 - (y - 70) * 0.048} L${13.6 - (y - 70) * 0.048} ${y} Z`} fill="#E9776A" />)}
        {R(-16, 52, 32, 20, 4, '#FFE7A3')}
        {R(-12, 56, 24, 12, 2, '#FFF6D0')}
        <path d="M-18 52 L0 36 L18 52 Z" fill="#E9776A" />
      </g>
      {/* areia */}
      <path d="M0 200 Q140 190 280 200 T565 198 V330 H0 Z" fill={sand} />
      <path d="M0 200 Q140 190 280 200 T565 198 V206 Q420 200 280 208 T0 208 Z" fill={WHITE} opacity="0.6" />
      {/* passarela e casinhas de praia */}
      <g>
        {R(0, 214, 196, 10, 2, '#D9A066')}
        {Array.from({ length: 10 }, (_, i) => R(i * 20, 214, 2, 10, 0, '#B57E47'))}
        <Hut x={32} y={214} c="#7FC7E8" roof="#3E8DB8" />
        <Hut x={96} y={214} c="#FFB0C4" roof="#E9768F" />
        <Hut x={160} y={214} c="#FFE08A" roof="#E6B23F" />
      </g>
      <Palm x={226} y={236} s={0.95} />
      <Palm x={548} y={262} s={1.05} />
      {/* guarda-sol, toalha e cadeira */}
      <g transform="translate(420 0)">
        <ellipse cx="8" cy="270" rx="46" ry="12" fill="#2B2140" opacity="0.08" />
        {R(-2, 196, 4, 74, 2, '#F7F1E6')}
        <path d="M-56 206 Q0 156 56 206 Z" fill="#FF8FA8" />
        <path d="M-56 206 Q-36 196 -18 206 Q0 196 18 206 Q36 196 56 206 Q28 172 0 168 Q-28 172 -56 206 Z" fill={WHITE} opacity="0.35" />
        <path d="M-18 206 Q0 156 18 206 Z" fill={WHITE} />
        <path d="M-40 276 L6 262 L50 276 L4 292 Z" fill="#8ED6BC" />
        <path d="M-26 272 L18 286 M-12 268 L32 282" stroke={WHITE} strokeWidth="3" />
      </g>
      {/* castelo de areia, balde, bola, concha e pranchas */}
      <g transform="translate(118 300)">
        <Shadow x={0} y={2} w={70} />
        {R(-30, -22, 60, 22, 3, '#E9C27E')}
        {R(-26, -44, 16, 22, 2, '#E9C27E')}
        {R(10, -44, 16, 22, 2, '#E9C27E')}
        {R(-8, -56, 16, 34, 2, '#F0CD8E')}
        {[-26, -18, 10, 18].map((x) => R(x, -48, 6, 5, 1, '#E9C27E'))}
        {R(-4, -10, 8, 10, 4, '#C9A062')}
        <path d="M0 -56 V-72 L10 -67 L0 -63" stroke="#8C5A4A" strokeWidth="1.6" fill="#FF8FA8" />
      </g>
      <g transform="translate(172 312)">
        <path d="M-10 -18 H10 L8 0 H-8 Z" fill="#7FC7E8" />
        <path d="M-10 -18 Q0 -30 10 -18" stroke="#3E8DB8" strokeWidth="1.6" fill="none" />
      </g>
      <g transform="translate(360 300)">
        <circle r="14" fill={WHITE} />
        <path d="M-14 0 A14 14 0 0 1 0 -14 V0 Z" fill="#FF8FA8" />
        <path d="M0 14 A14 14 0 0 1 -14 0 H0 Z" fill="#7FC7E8" />
        <path d="M14 0 A14 14 0 0 1 0 14 V0 Z" fill="#FFE27A" />
      </g>
      {[['#FF8FA8', 488, -12], ['#7FC7E8', 508, 6]].map(([c, x, a], i) => (
        <g key={i} transform={`translate(${x} 300) rotate(${a})`}>
          <path d="M-9 0 Q-11 -50 0 -70 Q11 -50 9 0 Z" fill={c as string} />
          {R(-1.5, -64, 3, 62, 1.5, WHITE, 0.7)}
        </g>
      ))}
      <path d="M40 324 q6 -10 12 0 Z M300 322 q5 -8 10 0 Z" fill="#FFB0C4" />
      <path d="M470 324 l6 -10 l6 10 Z" fill="#FFB38A" />
    </>
  );
}

// ---------- Pracinha (parquinho no meio da cidade) ----------

function Pracinha({ uid }: { uid: string }) {
  const rubber = '#F5B7A6';
  return (
    <>
      <Sky id={`s${uid}`} a="#9AD6FF" b="#EAF7FF" />
      <Sun x={84} y={44} r={18} />
      <Cloud x={260} y={36} s={0.7} />
      <Cloud x={470} y={50} s={0.6} />
      {/* prédios coloridos atrás */}
      {[
        [0, 58, 70, '#F7C6D3'], [74, 84, 60, '#C9D8F7'], [138, 44, 64, '#FFE2A8'], [206, 76, 56, '#CDEBDD'],
        [366, 66, 62, '#D9CCF7'], [432, 40, 70, '#F7C6D3'], [506, 74, 60, '#C9D8F7'],
      ].map(([x, y, w, c], i) => (
        <g key={i}>
          {R(x as number, y as number, w as number, 190 - (y as number), 3, c as string)}
          {Array.from({ length: Math.floor((150 - (y as number)) / 22) }, (_, r) =>
            [0, 1, 2].map((k) => R((x as number) + 8 + k * (((w as number) - 16) / 3), (y as number) + 12 + r * 22, ((w as number) - 16) / 3 - 6, 12, 2, WHITE, 0.75)),
          )}
        </g>
      ))}
      {/* cerquinha e árvores */}
      <path d="M0 182 Q280 172 565 182 V210 H0 Z" fill="#9BD58B" />
      {[60, 290, 505].map((x, i) => (
        <g key={x} transform={`translate(${x} 196)`}>
          {R(-4, -26, 8, 28, 3, WOOD_DK)}
          <circle cx="0" cy="-44" r="26" fill={i % 2 ? LEAF_LT : LEAF} />
          <circle cx="-14" cy="-34" r="16" fill={i % 2 ? LEAF : LEAF_LT} />
          <circle cx="15" cy="-36" r="15" fill={dk(LEAF, 0.06)} />
          <circle cx="8" cy="-52" r="3" fill="#FF8FA8" />
          <circle cx="-10" cy="-42" r="3" fill="#FFE27A" />
        </g>
      ))}
      {/* piso de borracha */}
      <path d="M0 206 Q280 196 565 206 V330 H0 Z" fill={rubber} />
      <ellipse cx="282" cy="292" rx="120" ry="26" fill={lt(rubber, 0.25)} />
      {/* escorregador */}
      <g transform="translate(100 0)">
        <Shadow x={10} y={262} w={150} />
        {R(-52, 150, 6, 110, 2, '#7E8FD6')}
        {R(-14, 150, 6, 110, 2, '#7E8FD6')}
        {[170, 192, 214, 236].map((y) => R(-50, y, 40, 5, 2, '#AFC0F2'))}
        {R(-58, 142, 56, 12, 4, '#FFD27A')}
        <path d="M-60 142 L-30 116 L0 142 Z" fill="#FF8FA8" />
        <path d="M-4 150 Q30 160 48 214 Q56 240 80 256 L66 264 Q40 248 32 222 Q20 176 -4 166 Z" fill="#8ED6BC" />
        <path d="M2 156 Q30 168 42 214" stroke={WHITE} strokeWidth="3" fill="none" opacity="0.6" />
      </g>
      {/* balanço */}
      <g transform="translate(440 0)">
        <Shadow x={0} y={262} w={150} />
        <path d="M-70 262 L-52 140 L-34 262 M34 262 L52 140 L70 262" stroke="#F27A9E" strokeWidth="7" fill="none" strokeLinejoin="round" />
        {R(-56, 134, 112, 10, 5, '#F27A9E')}
        {[-24, 22].map((x, i) => (
          <g key={x}>
            <path d={`M${x - 10} 144 V${222 + i * 6} M${x + 10} 144 V${222 + i * 6}`} stroke="#6B5A7E" strokeWidth="2" />
            {R(x - 14, 220 + i * 6, 28, 7, 3, i ? '#FFD27A' : '#9FC8F5')}
          </g>
        ))}
      </g>
      {/* caixa de areia, gangorra, banco e carrinho de sorvete */}
      <g transform="translate(64 304)">
        {R(-46, -16, 92, 22, 5, '#E9A86A')}
        {R(-40, -12, 80, 14, 4, '#F7DDA4')}
        <path d="M-20 -10 q8 -10 16 0 Z" fill="#F0CD8E" />
        <path d="M12 -12 H24 L22 -2 H14 Z" fill="#FF8FA8" />
      </g>
      <g transform="translate(470 306)">
        <Shadow x={0} y={2} w={110} />
        <path d="M-10 0 L0 -18 L10 0 Z" fill="#7E8FD6" />
        <path d="M-56 -8 L56 -26" stroke="#FFD27A" strokeWidth="8" strokeLinecap="round" />
        {R(-52, -20, 6, 14, 2, '#F27A9E')}
        {R(46, -38, 6, 14, 2, '#F27A9E')}
      </g>
      <g transform="translate(206 254)">
        <Shadow x={6} y={2} w={60} />
        {R(-22, -24, 48, 26, 5, WHITE)}
        {R(-22, -10, 48, 4, 2, '#9FC8F5')}
        <circle cx="-12" cy="4" r="5" fill="#6B5A7E" />
        <circle cx="16" cy="4" r="5" fill="#6B5A7E" />
        {R(-2, -52, 3, 30, 1, '#6B5A7E')}
        <path d="M-24 -50 Q2 -70 28 -50 Z" fill="#FF8FA8" />
        <path d="M-10 -50 Q2 -70 14 -50 Z" fill={WHITE} />
        <path d="M-12 -24 l6 -12 l6 12 Z M6 -24 l6 -12 l6 12 Z" fill="#E9C27E" />
        <circle cx="-6" cy="-38" r="5" fill="#FFB8D2" />
        <circle cx="12" cy="-38" r="5" fill="#C9F0DA" />
      </g>
      <Bunting x1={150} y1={118} x2={390} y2={118} sag={8} n={11} colors={['#FF9EBB', '#FFD27A', '#8ED6BC', '#9FC8F5']} />
    </>
  );
}

export const MUNDOS: Record<string, (p: { uid: string }) => ReactNode> = {
  faroeste: Faroeste,
  neve: Nevada,
  parque: Parque,
  tropical: Praia,
  pracinha: Pracinha,
};
