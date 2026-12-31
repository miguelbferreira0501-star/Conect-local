// Chapéus de ideia: gorros de tricô, toucas de bichinho e os mais malucos (um barquinho, um planeta, um ovo frito).
// Mesmo quadro dos outros chapéus: alto da cabeça em y≈35, x = 100 é o meio, a barra faz a curva da testa.
import { type ReactNode } from 'react';
import { Estrela, W, cl, coracao, tom } from './pano';

/** Barra de tricô dobrada, com as nervuras. */
const Barra = ({ c, n }: { c: string; n: string }) => (
  <g>
    <path d="M56.4 41Q100 53.4 143.6 41C147 40.4 148.6 43 148.4 46.6L147.6 53C147 56 145 57.4 142 58Q100 68 58 58C55 57.4 53 56 52.4 53L51.6 46.6C51.4 43 53 40.4 56.4 41Z" fill={c} />
    {[-36, -24, -12, 0, 12, 24, 36].map((d) => <path key={d} d={`M${100 + d} ${51 - (d * d) / 190}v7.4`} stroke={n} strokeWidth="2.2" strokeLinecap="round" />)}
  </g>
);
const COPA = 'M58.6 46C55 16 74 -2.6 100 -2.6C126 -2.6 145 16 141.4 46Q100 56 58.6 46Z';
const Olhos = ({ y, d = 14, r = 3.4 }: { y: number; d?: number; r?: number }) => <g>{[-1, 1].map((k) => <g key={k}><circle cx={100 + k * d} cy={y} r={r} fill="#33283F" /><circle cx={100 + k * d - 1} cy={y - 1.2} r={r * 0.34} fill={W} /></g>)}</g>;
/** Touca de bichinho: a cabeça toda, com a abertura do rosto e o cordãozinho. */
const TOUCA = 'M100 6C140 6 168 34 170 68C171 96 156 116 132 122Q146 104 146 84C146 62 126 53 100 53C74 53 54 62 54 84Q54 104 68 122C44 116 29 96 30 68C32 34 60 6 100 6Z';

export const CHAPEU_PLUS: Record<string, { arte: (a: string, b: string) => ReactNode; quadro: string; tamanho?: number }> = {
  'g-abacaxi': {
    quadro: '36 -46 128 118',
    arte: (a) => <g><g fill="#4F9A5B">{[-40, -18, 0, 18, 40].map((r) => <path key={r} d="M0 0C-8 -10 -7 -26 0 -34C7 -26 8 -10 0 0Z" transform={`translate(100 2) rotate(${r})`} />)}</g><path d={COPA} fill={a} /><path d="M66 14L112 52M58 28L88 52M82 0L134 48M100 -2L142 32M134 14L88 52M142 28L112 52M118 0L66 48M100 -2L58 32" stroke={tom(a, 0.12)} strokeWidth="2" /><path d="M72 20Q86 15 97 20H103Q114 15 128 20C130 30 124 36 115 36C107 36 104 31 102 25H98C96 31 93 36 85 36C76 36 70 30 72 20Z" fill="#3B3444" /><path d="M78 23L84 22M108 23L114 22" stroke="#8F879C" strokeWidth="2.6" strokeLinecap="round" /><Barra c={cl('#F29A45', 0.25)} n="#E08433" /></g>,
  },
  'g-cogumelo': {
    quadro: '28 -24 144 104',
    arte: (a, b) => <g><path d="M66 38H134L137 57Q100 68 63 57Z" fill={b} /><path d="M34 44C32 8 64 -14 100 -14C136 -14 168 8 166 44C165 51 158 52 150 50Q100 38 50 50C42 52 35 51 34 44Z" fill={a} />{[[64, 20, 10, 8], [100, 2, 12, 8], [136, 21, 9, 8], [100, 30, 7, 5], [46, 38, 5, 4], [154, 38, 5, 4], [82, 34, 4, 3.4], [120, 34, 4, 3.4]].map(([x, y, rx, ry]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx={rx} ry={ry} fill={b} />)}</g>,
  },
  'g-elmo': {
    quadro: '32 -40 140 124',
    arte: (a, b) => <g><path d="M98 -4C96 -30 124 -40 142 -26C158 -14 162 8 158 30C150 16 140 10 128 8C116 4 104 6 98 -4Z" fill={b} /><path d="M112 -20C130 -22 144 -8 150 10" stroke={tom(b, 0.14)} strokeWidth="3" fill="none" strokeLinecap="round" /><path d="M50 62C44 22 66 -2 100 -2C134 -2 156 22 150 62L142 66Q100 50 58 66Z" fill={a} /><path d="M100 -2C134 -2 156 22 150 62L142 66Q122 58 100 57Z" fill={tom(a, 0.07)} /><path d="M56 38Q100 24 144 38L147 48Q100 33 53 48Z" fill={tom(a, 0.18)} /><path d="M94 -1H106L105 56Q100 55.4 95 56Z" fill="#F0C35A" />{[62, 78, 122, 138].map((x) => <circle key={x} cx={x} cy={Math.abs(x - 100) > 30 ? 40.6 : 36.4} r="2.2" fill={cl(a, 0.6)} />)}</g>,
  },
  'g-planeta': {
    quadro: '22 -40 156 116',
    arte: (a, b) => <g><path d="M36 34C24 48 50 54 100 46C150 38 178 16 164 6C158 2 146 4 134 8" fill="none" stroke={b} strokeWidth="7" strokeLinecap="round" /><circle cx="100" cy="16" r="37" fill={a} /><path d="M65 4Q100 16 135 2M63 20Q100 34 137 18M70 37Q100 46 130 37" stroke={cl(a, 0.26)} strokeWidth="6" fill="none" /><circle cx="86" cy="4" r="5" fill={tom(a, 0.12)} /><path d="M36 34C30 42 44 50 100 46C150 38 172 18 164 6" fill="none" stroke={b} strokeWidth="7" strokeLinecap="round" /><path d="M44 41Q80 46 122 38" stroke={cl(b, 0.5)} strokeWidth="2.4" fill="none" strokeLinecap="round" /><Estrela x={40} y={-6} r={5} c="#FFE39A" /><Estrela x={158} y={-20} r={6} c="#FFE39A" /><circle cx="54" cy="-26" r="2.6" fill="#FFE39A" /></g>,
  },
  'g-barquinho': {
    quadro: '24 -34 152 112',
    arte: (a, b) => <g><path d="M100 -30L140 30H60Z" fill={a} stroke={a} strokeWidth="5" strokeLinejoin="round" /><path d="M100 -30L140 30H100Z" fill={tom(a, 0.09)} /><path d="M30 14L62 36H138L170 14L150 54Q148 60 142 59Q100 48 58 59Q52 60 50 54Z" fill={cl(a, 0.35)} stroke={cl(a, 0.35)} strokeWidth="4" strokeLinejoin="round" /><path d="M170 14L150 54Q148 60 142 59Q122 53 100 52V36H138Z" fill={tom(a, 0.05)} /><path d={coracao(84, 18, 7)} fill={b} /><path d="M100 -32V-44" stroke="#C98F5A" strokeWidth="3.4" strokeLinecap="round" /><path d="M101 -44L118 -38L101 -32Z" fill={b} stroke={b} strokeWidth="2" strokeLinejoin="round" /></g>,
  },
  'g-melancia': {
    quadro: '34 -24 132 100',
    arte: () => <g><path d="M44 50C40 10 66 -14 100 -14C134 -14 160 10 156 50Q100 64 44 50Z" fill="#4FA35F" /><path d="M56 49C54 16 74 -4 100 -4C126 -4 146 16 144 49Q100 60 56 49Z" fill="#EAF6D2" /><path d="M62 49C60 20 78 2 100 2C122 2 140 20 138 49Q100 58 62 49Z" fill="#FF6B7F" />{[[82, 20], [100, 14], [118, 20], [74, 36], [92, 33], [110, 33], [127, 36], [84, 47], [101, 46], [118, 47]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx="2.4" ry="3.8" fill="#4A2F3B" />)}<path d="M44 50Q100 66 156 50L155 57Q100 73 45 57Z" fill="#3E8C50" /></g>,
  },
  'g-ovo': {
    quadro: '34 -20 132 96', tamanho: 0.82,
    arte: () => <g><path d="M42 42C36 28 50 20 62 20C64 4 84 -4 100 4C116 -6 138 4 138 20C154 18 166 32 158 44C154 56 140 54 132 58C122 66 112 58 100 59C86 62 78 66 68 58C56 58 44 54 42 42Z" fill={W} /><path d="M42 42C44 54 56 58 68 58C78 66 86 62 100 59C112 58 122 66 132 58C140 54 154 56 158 44C150 50 140 46 130 50C118 56 110 50 100 51C88 54 76 56 68 50C58 50 48 50 42 42Z" fill="#E9E2F2" /><ellipse cx="100" cy="26" rx="23" ry="19" fill="#FFC23D" /><path d="M86 20Q90 13 98 12" stroke="#FFE9A8" strokeWidth="5" strokeLinecap="round" fill="none" /><Olhos y={28} d={8} r={2.2} /><path d="M96.6 32.4Q100 35.4 103.4 32.4" stroke="#33283F" strokeWidth="2" fill="none" strokeLinecap="round" /></g>,
  },
  'g-cupcake': {
    quadro: '36 -46 128 120',
    arte: (a, b) => <g><path d="M60 30H140L135 56Q100 66 65 56Z" fill={b} stroke={b} strokeWidth="4" strokeLinejoin="round" /><path d="M72 32L75 58M86 33L88 60M100 33V61M114 33L112 60M128 32L125 58" stroke={tom(b, 0.14)} strokeWidth="3" /><g fill={a}><circle cx="58" cy="24" r="12" /><circle cx="78" cy="28" r="13" /><circle cx="100" cy="30" r="13" /><circle cx="122" cy="28" r="13" /><circle cx="142" cy="24" r="12" /><path d="M56 22C58 4 74 -4 78 -8C84 -22 116 -22 122 -8C126 -4 142 4 144 22Z" /></g><path d="M70 6Q100 16 130 6M80 -8Q100 -1 120 -8" stroke={cl(a, 0.4)} strokeWidth="4" fill="none" strokeLinecap="round" />{[[72, 18, 20, '#FFD25A'], [92, 22, -40, '#7CC8F2'], [114, 20, 30, W], [132, 16, -20, '#8E7CF0'], [100, 5, 70, '#FFD25A'], [86, -2, 10, W], [116, -1, -50, '#7CC8F2']].map(([x, y, r, c]) => <rect key={`${x}${y}`} x={+x - 4} y={+y - 1.6} width="8" height="3.2" rx="1.6" fill={String(c)} transform={`rotate(${r} ${x} ${y})`} />)}<circle cx="100" cy="-25" r="9" fill="#E2445A" /><circle cx="97" cy="-28" r="2.4" fill="#FF97A5" /><path d="M101 -33Q104 -42 112 -42" stroke="#7A9E4E" strokeWidth="2.8" fill="none" strokeLinecap="round" /></g>,
  },
  'g-aviador': {
    quadro: '34 -14 132 104',
    arte: (a, b) => <g><path d="M54 80C44 78 46 60 50 46C50 16 72 -2 100 -2C128 -2 150 16 150 46C154 60 156 78 146 80C138 82 136 70 137 58Q100 46 63 58C64 70 62 82 54 80Z" fill={a} /><path d="M100 -2V50M72 8Q62 24 62 48M128 8Q138 24 138 48" stroke={tom(a, 0.14)} strokeWidth="2.2" fill="none" /><path d="M51 32Q100 44 149 32" stroke={tom(a, 0.3)} strokeWidth="7" fill="none" /><g>{[-1, 1].map((k) => <g key={k}><ellipse cx={100 + k * 17} cy="33" rx="15.6" ry="13" fill={b} /><ellipse cx={100 + k * 17} cy="33" rx="11" ry="8.8" fill="#A9DDF2" /><path d={`M${94 + k * 17} 34L${100 + k * 17} 27`} stroke={W} strokeWidth="3" strokeLinecap="round" /></g>)}<rect x="96" y="29.4" width="8" height="5" rx="2" fill={b} /></g></g>,
  },
  'g-pirata': {
    quadro: '24 -30 152 106',
    arte: (a, b) => <g><path d="M30 46C28 22 48 20 62 10C74 -6 86 -16 100 -16C114 -16 126 -6 138 10C152 20 172 22 170 46C168 56 156 56 146 54Q100 42 54 54C44 56 32 56 30 46Z" fill={a} /><path d="M34 44C40 26 60 24 72 14C82 2 90 -6 100 -6C110 -6 118 2 128 14C140 24 160 26 166 44" fill="none" stroke={b} strokeWidth="3.6" strokeLinecap="round" /><path d={coracao(100, 24, 11)} fill={W} /><Olhos y={22} d={5} r={2} /><path d="M82 40L118 32M82 32L118 40" stroke={W} strokeWidth="4" strokeLinecap="round" /></g>,
  },
  'g-sapinho': {
    quadro: '22 -18 156 148', tamanho: 0.8,
    arte: (a) => <g>{[-1, 1].map((k) => <g key={k}><circle cx={100 + k * 30} cy="10" r="16" fill={a} /><circle cx={100 + k * 30} cy="9" r="10.4" fill={W} /><circle cx={100 + k * 29} cy="10" r="6" fill="#33283F" /><circle cx={100 + k * 29 - 2} cy="7.6" r="2" fill={W} /></g>)}<path d={TOUCA} fill={a} /><path d="M82 36Q91 43 100 38Q109 43 118 36" stroke={tom(a, 0.4)} strokeWidth="3" fill="none" strokeLinecap="round" /><ellipse cx="66" cy="38" rx="6" ry="4" fill="#FF9DB0" /><ellipse cx="134" cy="38" rx="6" ry="4" fill="#FF9DB0" /></g>,
  },
  'g-vaquinha': {
    quadro: '18 -18 164 148', tamanho: 0.8,
    arte: (a, b) => <g>{[-1, 1].map((k) => <g key={k} transform={`translate(${100 + k * 38} 18) scale(${k} 1)`}><path d="M-4 0C-4 -14 4 -20 8 -22C10 -12 10 -4 6 4Z" fill="#F0D9A8" /><path d="M10 6C20 -4 34 -2 38 4C34 16 20 20 10 14Z" fill={b} /></g>)}<path d={TOUCA} fill={a} /><path d="M52 24C64 10 84 8 88 16C92 26 78 36 66 40C54 44 44 36 52 24ZM150 62C158 58 170 66 170 76C168 90 158 92 152 84C148 76 146 66 150 62Z" fill={b} /><ellipse cx="100" cy="41" rx="19" ry="10" fill="#FFC0CE" /><circle cx="93" cy="41" r="2.4" fill="#D97F95" /><circle cx="107" cy="41" r="2.4" fill="#D97F95" /><Olhos y={26} d={16} r={3} /></g>,
  },
  'g-ovelha': {
    quadro: '18 -22 164 150', tamanho: 0.8,
    arte: (a, b) => <g>{[-1, 1].map((k) => <ellipse key={k} cx={100 + k * 72} cy="42" rx="17" ry="9" fill={b} transform={`rotate(${k * 24} ${100 + k * 72} 42)`} />)}<path d={TOUCA} fill={a} /><g fill={cl(a, 0.5)}>{[[44, 34], [58, 16], [78, 4], [100, 0], [122, 4], [142, 16], [156, 34], [70, 26], [92, 18], [112, 18], [130, 27], [100, 32]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="13.6" />)}</g><Olhos y={36} d={13} r={3} /><path d="M96.6 41H103.4L100 44.6Z" fill="#F08BA5" stroke="#F08BA5" strokeWidth="1.6" strokeLinejoin="round" /></g>,
  },
};
