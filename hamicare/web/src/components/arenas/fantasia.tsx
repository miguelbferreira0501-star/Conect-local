// Arenas de faz de conta: fundo do mar, sonhos, castelo, estação espacial, ilha celestial e a Lua.
import type { ReactNode } from 'react';
import type { ArenaLook } from './tipo';
import { acaso, arvore, B, bola, buxo, cada, curva, dk, florzinha, halo, hera, jan, lt, moita, montanha, morro, nuvem, org, pedra, pol, porta, poste, ret, risco, torre, tufo, varios, vaso } from './kit';
import { chao, osso } from './terra';

// ---------- 8. Fundo do mar: submarino que virou casa, ruínas e corais ----------
export const peixe = (x: number, y: number, s: number, c: string, d = 0) => (
  <g className="fish-swim" style={{ animationDelay: `${d}s` }}>
    <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="bicho">
      <path d="M-13 0 C-8 -10 8 -10 14 0 C8 10 -8 10 -13 0Z" fill={c} /><path d="M12 0 L23 -8 Q20 0 23 8Z" fill={dk(c, 0.12)} /><path d="M-3 -7.4 Q3 -14 9 -5Z" fill={dk(c, 0.12)} /><path d="M1 -7.6 Q4 0 1 7.6 L6 6 Q9 0 6 -6Z" fill="#FFFFFF" opacity="0.7" /><circle cx="-7" cy="-1.6" r="1.8" fill="#2F2A44" />
    </g>
  </g>
);
export const alga = (x: number, y: number, h: number, c: string) => <path d={curva([[x - 4, y], [x - 9, y - h * 0.3], [x - 1, y - h * 0.55], [x - 7, y - h * 0.8], [x, y - h], [x + 4, y - h * 0.78], [x + 7, y - h * 0.5], [x, y - h * 0.28], [x + 5, y]])} fill={c} />;
export const coral = (x: number, y: number, s: number, c: string) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="flor">
    <path d="M0 0 V-22 M0 -12 C-12 -14 -14 -22 -13 -32 M-10 -20 C-20 -20 -22 -26 -22 -32 M0 -18 C10 -20 12 -28 11 -40 M9 -24 C18 -24 21 -30 21 -36 M0 -22 C0 -30 -3 -36 -2 -46" stroke={c} strokeWidth="6.4" fill="none" strokeLinecap="round" />
    <path d="M2 0 V-20 M13 -28 V-40 M23 -30 V-36" stroke={dk(c, 0.14)} strokeWidth="2.4" fill="none" strokeLinecap="round" />
  </g>
);
const coluna = (x: number, y: number, h: number, c: string, quebrada?: boolean) => (
  <g>
    {quebrada ? <path d={`M${x} ${y} V${y - h} l5 -5 l5 4 l4 -6 l4 5 V${y}Z`} fill={c} /> : ret(x, y - h, 18, h, c)}
    <path d={`M${x + 12} ${y} V${y - h - (quebrada ? 2 : 0)} H${x + 18} V${y}Z`} fill={dk(c, 0.13)} />
    {risco(`M${x + 4} ${y - 6} V${y - h + 6} M${x + 9} ${y - 6} V${y - h + 6}`, dk(c, 0.1), 1.6)}
    {ret(x - 4, y - 7, 26, 7, lt(c, 0.2), 1)}{!quebrada && <>{ret(x - 3, y - h - 5, 24, 6, lt(c, 0.2), 1)}</>}
  </g>
);
const mar: ArenaLook = {
  ceu: ['#8ADCE8', '#3F9CC4'],
  fixo: true,
  chao: '#D9C99A',
  aba: '#2C7794',
  ambient: 'bolhas',
  draw: (t) => {
    halo(t, 196, 170, 14);
    return (
      <>
        {[-150, -40, 90, 230, 380, 500].map((x, i) => <path key={x} d={`M${x + 18} -50 H${x + 52} L${x - 20 + (i % 2) * 20} 230 H${x - 86}Z`} fill="#FFFFFF" opacity="0.13" />)}
        {/* baleia ao longe */}
        <g className="float-bob" data-tap="bicho"><path d="M236 74 C250 50 316 48 334 70 C342 66 350 56 350 48 C360 54 364 62 360 70 C370 68 376 72 378 78 C366 84 352 84 344 82 C328 100 252 104 236 74Z" fill="#5FB4D2" /><path d="M238 78 C258 88 300 90 330 84 C312 102 254 102 238 78Z" fill="#8CD0E2" /><circle cx="254" cy="72" r="2.2" fill="#2F6E92" /></g>
        {morro([[-200, 176], [-150, 140], [-90, 158], [-30, 120], [30, 160], [90, 142], [160, 168], [240, 138], [300, 156], [360, 124], [430, 160], [500, 134], [600, 170]], '#5FB2CE')}
        {morro([[-200, 200], [-120, 176], [-40, 194], [60, 178], [170, 196], [260, 178], [350, 192], [450, 170], [600, 196]], '#4C9DBE')}
        {[-176, -110, -30, 214, 236, 380, 430, 520, 566].map((x, i) => <g key={x}>{alga(x, 226, 70 + acaso(i) * 50, i % 2 ? '#4FA38E' : '#5DB49A')}{alga(x + 15, 226, 46 + acaso(i + 4) * 34, i % 2 ? '#5DB49A' : '#4FA38E')}</g>)}
        {/* ruínas */}
        <g>{coluna(286, 226, 92, '#D8D3C4')}{coluna(338, 226, 92, '#D8D3C4')}{ret(276, 124, 92, 11, '#E9E4D6', 1)}{ret(340, 124, 28, 11, '#C7C1B0', 1)}{pol([[274, 124], [370, 124], [322, 100]], '#D8D3C4')}{pol([[290, 121], [354, 121], [322, 105]], '#BFB8A6')}{coluna(394, 228, 46, '#D8D3C4', true)}
          {varios(5, (i) => bola(282 + i * 20, 126 - (i % 2) * 3, 4.4, i % 2 ? '#5DB49A' : '#74C2A6'))}</g>
        {chao('#D9C99A', B - 4)}
        <path d="M-200 268 C-80 256 40 278 180 266 S440 258 600 272 V300 H-200Z" fill="#CDBB88" />
        {/* submarino */}
        <g data-tap="casa">
          {ret(52, 204, 7, 18, '#6E7894')}{ret(132, 204, 7, 18, '#6E7894')}{ret(38, 219, 122, 6, '#8A94B0', 3)}
          {/* hélice e leme */}
          <path d="M34 158 L12 140 V200 L34 184Z" fill="#D98A3E" />{ret(4, 168, 12, 5, '#6E7894', 2)}<path d="M6 170 C-2 160 -2 150 4 146 C10 152 10 162 6 170Z M6 171 C-2 181 -2 191 4 195 C10 189 10 179 6 171Z" fill="#F6CE5E" />
          {/* corpo */}
          <path d="M62 136 H160 C190 136 208 152 208 172 C208 192 190 208 160 208 H62 C38 208 24 192 24 172 C24 152 38 136 62 136Z" fill="#F2A54E" />
          <path d="M26 182 H206 C202 198 184 208 160 208 H62 C42 208 28 197 26 182Z" fill="#DB8A3C" />
          <path d="M60 141 H150 C160 141 168 143 174 146 H44 C48 143 54 141 60 141Z" fill="#FBC987" />
          {ret(24.4, 176, 184, 6, '#FFF3DD')}
          {/* torre */}
          <path d="M86 136 V118 Q86 110 94 110 H124 Q132 110 132 118 V136Z" fill="#F2A54E" /><path d="M120 110 H124 Q132 110 132 118 V136 H120Z" fill="#DB8A3C" />{ret(82, 106, 54, 6, '#FFF3DD', 2)}
          <path d="M100 106 V88 H114" stroke="#6E7894" strokeWidth="5" fill="none" strokeLinejoin="round" /><rect x="112" y="83" width="7" height="10" rx="2" fill="#8FD6E8" />
          {jan(t, 98, 116, 20, 15, { c: '#FFF3DD', g: [2, 1], peitoril: false })}
          {/* escotilhas */}
          {[48, 82].map((x) => <g key={x}>{jan(t, x, 147, 24, 24, { redonda: true, c: '#FFF3DD', g: [1, 1], v: '#6FB9D0' })}<path d={`M${x + 6} 160 a7 7 0 0 1 5 -8`} stroke="#FFFFFF" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.7" /></g>)}
          {porta(119, 206, 20, 44, '#4F8FA8', { arco: true, m: '#FFF3DD' })}<circle cx="129" cy="176" r="4.6" fill="#BFE6EE" stroke="#FFF3DD" strokeWidth="1.8" />
          {/* nariz de vidro */}
          <path d="M164 141 C192 141 206 154 206 172 C206 190 192 203 164 203 C156 190 156 154 164 141Z" fill="#A9E2EC" /><path d="M164 203 C156 190 156 176 157 172 H206 C206 190 192 203 164 203Z" fill="#8CCFDE" />
          <path d="M164 141 C156 154 156 190 164 203 M181 144 C176 158 176 186 181 200 M157 172 H206" stroke="#FFF3DD" strokeWidth="3" fill="none" /><path d="M190 152 q8 6 9 14" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" fill="none" />
          {varios(8, (i) => bola(38 + i * 15, 194, 1.7, '#B9702E'))}
        </g>
        {coral(232, 232, 0.86, '#F0768E')}{coral(14, 236, 0.9, '#F0768E')}{coral(382, 238, 1.05, '#F6A24E')}{coral(-90, 236, 1.2, '#B88BE0')}{coral(480, 236, 1.2, '#F0768E')}
        {/* baú */}
        <g data-tap="bau" transform="translate(262 240)"><path d="M2 -20 L-1 -37 Q18 -48 38 -37 L36 -20Z" fill="#A8643C" /><path d="M26 -20 L29 -41 Q34 -40 38 -37 L36 -20Z" fill="#8C4F2E" />{varios(6, (i) => bola(6 + i * 5.4, -20 - (i % 2) * 3, 3.6, i % 2 ? '#FFE28A' : '#F6CE5E'))}{ret(0, -20, 38, 20, '#B9744A', 2)}{ret(28, -20, 10, 20, '#99592F', 2)}{ret(0, -20, 38, 4, '#F6CE5E', 1)}{ret(15, -20, 8, 10, '#F6CE5E', 1.4)}<circle cx="19" cy="-14" r="1.7" fill="#8C4F2E" /></g>
        {peixe(246, 118, 0.8, '#FFD45E')}{peixe(268, 140, 0.62, '#FFD45E', 0.4)}{peixe(226, 146, 0.56, '#F0768E', 0.8)}{peixe(352, 158, 0.72, '#F0768E', 1.6)}{peixe(-70, 120, 1, '#FFD45E', 1)}{peixe(500, 110, 1, '#F6A24E', 2)}
        {varios(5, (i) => bola(214 + (i % 2) * 7, 84 - i * 14, 2.4 + (i % 3), '#FFFFFF', undefined, 0.5))}
        <path transform="translate(66 256) rotate(-12)" d="M0 -9 L2.6 -3 L9 -3 L4 1 L6 8 L0 4 L-6 8 L-4 1 L-9 -3 L-2.6 -3Z" fill="#F0768E" stroke="#F0768E" strokeWidth="2.6" strokeLinejoin="round" />
        <g transform="translate(330 266)"><path d="M-13 0 C-15 -12 -6 -18 0 -18 C6 -18 15 -12 13 0Z" fill="#F7C9D6" /><path d="M0 -17 V-1 M-4 -16 L-8 -1 M4 -16 L8 -1" stroke="#E79CB2" strokeWidth="1.8" /></g>
        {pedra(114, 270, 0.9, '#B4AC98')}{pedra(-20, 262, 1.2, '#B4AC98')}{pedra(450, 262, 1.2, '#B4AC98')}
      </>
    );
  },
};

// ---------- 9. Sonhos: carrossel nas nuvens, balões e arco-íris ----------
const cachorrinho = (x: number, y: number, c: string, k: number) => (
  <g transform={`translate(${x} ${y})`}>
    {ret(-1.3, -50, 2.6, 62, '#F6CE5E')}
    <path d="M-12 8 V-2 Q-12 -9 -4 -9 H8 Q14 -9 14 -2 V8 H9 V2 H-7 V8Z" fill={c} /><path d="M14 -4 Q20 -8 18 -14" stroke={c} strokeWidth="3.4" fill="none" strokeLinecap="round" />
    <circle cx="-13" cy="-12" r="7.6" fill={c} /><path d="M-9 -18 Q-2 -16 -4 -6 Q-9 -7 -10 -13Z" fill={dk(c, 0.2)} /><circle cx="-16" cy="-13" r="1.3" fill="#4A3A5A" /><circle cx="-20" cy="-10.4" r="1.6" fill="#4A3A5A" />
    {ret(-6, -11, 12, 6, k % 2 ? '#F0768E' : '#7FB8E8', 2)}
  </g>
);
export const balao = (x: number, y: number, s: number, c: string, c2: string) => (
  <g className="float-bob" style={{ animationDelay: `${(x % 7) * 0.4}s` }}><g transform={`translate(${x} ${y}) scale(${s})`} data-tap="bola">
    <path d="M-34 -6 C-34 -50 34 -50 34 -6 C34 14 12 26 8 36 H-8 C-12 26 -34 14 -34 -6Z" fill={c} /><path d="M-15 -36 C-22 -14 -14 14 -4 36 H4 C14 14 22 -14 15 -36 Q0 -42 -15 -36Z" fill={c2} /><path d="M15 -36 C28 -30 34 -20 34 -6 C34 14 12 26 8 36 H4 C14 14 22 -14 15 -36Z" fill={dk(c, 0.12)} />
    <path d="M-7 37 L-6 48 M7 37 L6 48" stroke="#8A6B5C" strokeWidth="1.6" />{ret(-8.6, 47, 17.2, 13, '#C9925F', 2.4)}{ret(3, 47, 5.6, 13, '#A8744C', 2.4)}{ret(-9.6, 46, 19.2, 3.4, '#E0AE78', 1.4)}
  </g></g>
);
const sonhos: ArenaLook = {
  ceu: ['#B9A8F2', '#FCD8E8'],
  chao: '#F3D6EA',
  aba: '#9A5F95',
  ambient: 'brilhos',
  sol: [352, 38],
  draw: (t) => {
    halo(t, 108, 100, 5);
    if (t.night) [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => halo(t, 34 + i * 21, 144, 3));
    return (
      <>
        {/* arco-íris */}
        {['#F59DB0', '#FBC58E', '#FBE79A', '#A9DDB6', '#A6CDF4', '#C9B2F2'].map((c, i) => <path key={c} d={`M${116 + i * 9} 230 A${128 - i * 9} ${128 - i * 9} 0 0 1 ${372 - i * 9} 230`} stroke={c} strokeWidth="9.4" fill="none" />)}
        {nuvem(60, 56, 0.9, '#FFFFFF', 0.85)}{nuvem(-90, 80, 1.3, '#FFFFFF', 0.85)}{nuvem(470, 74, 1.3, '#FFFFFF', 0.85)}
        {balao(300, 74, 0.92, '#F59DB0', '#FFF1D6')}{balao(222, 52, 0.46, '#8FC3F0', '#FFFFFF')}{balao(-150, 100, 0.9, '#8FC3F0', '#FFF1D6')}{balao(520, 88, 1, '#B79CEB', '#FFE28A')}
        {moita(-200, 226, 230, 64, '#FBE9F6', 3)}{moita(196, 226, 210, 52, '#FBE9F6', 5)}{moita(400, 226, 210, 70, '#FBE9F6', 8)}
        {arvore(352, 226, 0.98, '#F2A6C6', { flor: '#FFE3EE', tronco: '#B892C4' })}{arvore(-80, 226, 1.1, '#B9A3EC', { flor: '#EDE4FF', tronco: '#B892C4' })}{arvore(480, 226, 1.1, '#9FD3E6', { flor: '#E7F8FF', tronco: '#B892C4' })}
        <path d="M-200 218 q20 -12 44 -2 q24 -12 48 0 q26 -12 50 1 q24 -10 48 0 q26 -11 52 1 q24 -11 48 -1 q26 -10 50 1 q24 -11 50 0 q26 -11 50 0 q24 -10 48 1 q26 -11 52 0 q24 -11 50 0 q26 -10 50 1 q24 -11 60 0 q26 -11 52 0 q24 -11 60 0 V300 H-200Z" fill="#F3D6EA" />
        {/* carrossel */}
        <g data-tap="casa">
          {ret(28, 208, 160, 7, '#FFF1D6', 2)}{ret(22, 214, 172, 11, '#E98FAE', 3)}{ret(150, 214, 44, 11, '#CF7596', 3)}{varios(11, (i) => bola(32 + i * 15.4, 219.5, 2.2, '#FFE28A'))}
          {ret(86, 140, 44, 70, '#FFE9F2')}{ret(116, 140, 14, 70, '#F2CBDC')}{varios(2, (i) => <g>{ret(91 + i * 18, 150, 13, 44, '#BFE2F2', 6)}<path d={`M${94 + i * 18} 184 l7 -24`} stroke="#FFFFFF" strokeWidth="2.4" opacity="0.7" strokeLinecap="round" /></g>)}
          {[36, 178].map((x) => <g key={x}>{ret(x - 2, 140, 4, 70, '#FFFFFF')}{varios(6, (i) => <path d={`M${x - 2} ${150 + i * 10} l4 -5`} stroke="#E98FAE" strokeWidth="1.8" />)}</g>)}
          {cachorrinho(62, 194, '#FFFFFF', 0)}{cachorrinho(110, 190, '#E8B98A', 1)}{cachorrinho(156, 195, '#C9A6EA', 0)}
          {/* toldo */}
          <path d="M20 142 C50 132 82 116 108 96 C134 116 166 132 196 142Z" fill="#FFF1D6" />
          {[[20, 142, 48, 142], [76, 142, 108, 142], [138, 142, 166, 142]].map(([a, , b], i) => <path key={i} d={`M${a} 142 C${a + (108 - a) * 0.36} ${132 + (i === 1 ? 0 : 0)} ${a + (108 - a) * 0.72} 116 108 96 C${b + (108 - b) * 0.72} 116 ${b + (108 - b) * 0.36} 132 ${b} 142Z`} fill="#E98FAE" />)}
          <path d="M166 142 C150 132 126 114 108 96 C134 116 166 132 196 142Z" fill="#EBD3B4" />
          {varios(9, (i) => <path d={`M${18 + i * 20} 141 h20 v7 a10 8 0 0 1 -20 0Z`} fill={i % 2 ? '#FFFFFF' : '#B79CEB'} />)}{ret(16, 138, 184, 5, '#F6CE5E', 2)}
          {varios(8, (i) => bola(34 + i * 21, 144, 2, '#FFF6D2'))}
          <path d="M108 78 L111 86 L119 86.4 L112.6 91.4 L115 99.4 L108 94.6 L101 99.4 L103.4 91.4 L97 86.4 L105 86Z" fill="#FFD45E" stroke="#FFD45E" strokeWidth="2.4" strokeLinejoin="round" />
        </g>
        {/* pirulitos e estrelas */}
        {([[238, 238, '#8FC3F0'], [262, 244, '#F59DB0'], [-30, 242, '#B79CEB'], [426, 242, '#F59DB0']] as [number, number, string][]).map(([x, y, c]) => <g key={x} data-tap="brilho">{ret(x - 1.8, y - 38, 3.6, 38, '#FFFFFF', 1.6)}<circle cx={x} cy={y - 46} r="14" fill={c} /><path d={`M${x} ${y - 46} m0 0 c5 -5 10 2 4 7 c-8 6 -18 -3 -12 -13 c6 -8 20 -4 18 8`} stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" /></g>)}
        {([[296, 240, 1], [40, 262, 0.8], [340, 268, 0.9], [-120, 262, 1], [520, 262, 1]] as [number, number, number][]).map(([x, y, s]) => <path key={x} transform={`translate(${x} ${y}) scale(${s}) rotate(-8)`} data-tap="brilho" d="M0 -11 L3.2 -3.6 L11 -3.2 L5 1.8 L7 9.4 L0 5.2 L-7 9.4 L-5 1.8 L-11 -3.2 L-3.2 -3.6Z" fill="#FFE28A" stroke="#FFE28A" strokeWidth="3" strokeLinejoin="round" />)}
        {varios(9, (i) => <path d={`M${-180 + i * 88} ${254 + (i % 3) * 15} q9 -9 19 0 q10 -8 20 0Z`} fill="#FFFFFF" opacity="0.65" />)}
      </>
    );
  },
};

// ---------- 10. Castelo: portão com ponte levadiça, torres e tenda do torneio ----------
export const estandarte = (x: number, y: number, h: number, c: string) => <g>{ret(x - 1.5, y - h, 3, h, '#8A6B5C', 1)}{bola(x, y - h, 2.8, '#F6CE5E')}<path className="flag-wave" d={`M${x + 1.5} ${y - h + 4} H${x + 20} V${y - h + 28} L${x + 10.8} ${y - h + 22} L${x + 1.5} ${y - h + 28}Z`} fill={c} />{osso(x + 10.6, y - h + 13, 0.52, '#FFFFFF')}</g>;
const castelo: ArenaLook = {
  ceu: ['#76CDF9', '#D9E9FB'],
  sol: [334, 44],
  chao: '#83AF62',
  ambient: 'brilhos',
  draw: (t) => {
    halo(t, 78, 188, 6);
    halo(t, 134, 188, 6);
    const P1 = '#E6DCE8';
    const TE = '#7D6CB8';
    return (
      <>
        {nuvem(250, 60, 0.9)}{nuvem(-80, 56, 1.1)}{nuvem(480, 70, 1)}
        {montanha(190, 208, 220, 96, '#A6CBE6', '#E9F4FC')}{montanha(-190, 208, 250, 104, '#A6CBE6', '#E9F4FC')}{montanha(400, 208, 220, 88, '#A6CBE6', '#E9F4FC')}
        {morro([[-200, 184], [-60, 168], [120, 186], [280, 170], [430, 186], [600, 172]], '#B3D49C')}
        {moita(-200, 226, 190, 50, '#7DB071', 3)}{moita(214, 226, 180, 40, '#7DB071', 6)}{moita(400, 226, 200, 52, '#7DB071', 1)}
        {/* castelo: torreão atrás, muros, torres e portão */}
        <g data-tap="casa">
          {torre(t, 84, 160, 44, 78, dk(P1, 0.06), TE, { cone: 46, bandeira: '#F0768E', jans: 1 })}
          {ret(-6, 164, 220, 60, dk(P1, 0.05))}{varios(16, (i) => ret(-6 + i * 14, 156, 8, 10, dk(P1, 0.05), 0.8))}
          {varios(16, (i) => ret(-2 + ((i * 47) % 206), 172 + ((i * 17) % 44), 9, 4, dk(P1, 0.13), 1.2))}
          {torre(t, 12, B + 2, 38, 104, P1, TE, { cone: 48, bandeira: '#FFD45E', jans: 2 })}
          {torre(t, 162, B + 2, 38, 104, P1, TE, { cone: 48, bandeira: '#FFD45E', jans: 2 })}
          {/* portão */}
          {ret(66, 140, 80, 84, lt(P1, 0.25))}{ret(130, 140, 16, 84, dk(P1, 0.1))}{ret(62, 135, 88, 8, lt(P1, 0.5), 1)}{ret(130, 135, 20, 8, dk(P1, 0.03), 1)}{varios(6, (i) => ret(62 + i * 15.6, 126, 9.6, 10, i > 3 ? dk(P1, 0.03) : lt(P1, 0.5), 0.8))}
          <path d="M82 224 V184 A20 20 0 0 1 122 184 V224Z" fill="#C6B6D2" /><path d="M86 224 V185 A16 16 0 0 1 118 185 V224Z" fill="#4C4266" />
          <path d="M92 224 V174 M102 224 V170 M112 224 V174 M86 186 H118 M86 198 H118 M86 210 H118" stroke="#8D7FA8" strokeWidth="2.2" clipPath="none" />
          <path d="M86 224 V208 H118 V224Z" fill="#4C4266" />{varios(4, (i) => <path d={`M${90 + i * 8} 206 l2 5 l2 -5Z`} fill="#8D7FA8" />)}
          {pol([[92, 144], [112, 144], [112, 160], [102, 166], [92, 160]], '#F0768E')}{osso(102, 153, 0.62, '#FFFFFF')}
          {[78, 134].map((x) => <g key={x}>{ret(x - 1.4, 188, 2.8, 12, '#6E5A52', 1)}<path d={`M${x} 189 c-5 -4 -3 -9 0 -12 c3 3 5 8 0 12Z`} fill="#F6A24E" /></g>)}
          {hera(14, 224, 52, 14)}
        </g>
        {chao('#83AF62', B)}
        {/* fosso e ponte */}
        <g data-tap="agua"><path d="M-200 228 C-120 224 -20 230 80 227 S260 230 380 226 S540 228 600 226 V246 C520 250 420 244 330 248 S140 244 40 248 S-130 244 -200 248Z" fill="#73BFDC" /><path d="M-200 228 C-120 224 -20 230 80 227 S260 230 380 226 S540 228 600 226 V230 C540 232 460 230 380 230 S180 234 80 231 S-120 228 -200 232Z" fill="#5B8F50" />{varios(9, (i) => risco(`M${-180 + i * 86} ${239 + (i % 2) * 4} q7 -3 14 0 t14 0`, '#B5E2EF', 2))}</g>
        {pol([[84, 223], [120, 223], [136, 254], [74, 254]], '#B9814F')}{varios(5, (i) => pol([[83 - i * 1.9, 226 + i * 5.8], [121 + i * 3, 226 + i * 5.8], [121.6 + i * 3, 227.6 + i * 5.8], [82.6 - i * 1.9, 227.6 + i * 5.8]], '#99673D'))}
        {risco('M84 186 L74 252 M120 186 L136 252', '#8D7FA8', 2)}
        <path d="M74 254 H136 C146 268 160 280 164 300 H70 C72 282 72 268 74 254Z" fill="#E1D0A4" />
        {/* tenda do torneio */}
        <g>
          <path d="M268 226 V176 H350 V226Z" fill="#FFF3E0" />{varios(4, (i) => ret(268 + i * 21, 176, 10.5, 50, '#7D6CB8'))}<path d="M328 176 H350 V226 H328Z" fill="#3B2433" opacity="0.12" />
          <path d="M296 226 C304 212 306 194 309 182 C312 194 314 212 322 226Z" fill="#4C4266" />
          <path d="M258 178 C284 166 300 146 309 124 C318 146 334 166 360 178Z" fill="#7D6CB8" /><path d="M280 178 C296 164 304 146 309 124 C314 146 322 164 338 178Z" fill="#FFF3E0" /><path d="M322 178 C316 160 311 142 309 124 C318 146 334 166 360 178Z" fill="#3B2433" opacity="0.13" />
          {varios(10, (i) => <path d={`M${258 + i * 10.2} 177 h10.2 l-5.1 9Z`} fill={i % 2 ? '#F0768E' : '#FFD45E'} />)}{risco('M309 126 V108', '#8A6B5C', 2)}<path className="flag-wave" d="M310 108 l16 5 l-16 6Z" fill="#F0768E" />
        </g>
        {estandarte(240, 250, 62, '#F0768E')}{estandarte(-44, 252, 66, '#7D6CB8')}{estandarte(430, 252, 66, '#F0768E')}
        {vaso(372, 256, 0.95, '#D9CFE0', buxo('#5C9A6B'))}{vaso(26, 262, 0.9, '#D9CFE0', buxo('#5C9A6B'))}
        <g transform="translate(500 240)">{risco('M-12 0 L0 -36 L12 0', '#8A5F44', 3)}{bola(0, -34, 19, '#FFFFFF')}{bola(0, -34, 14.6, '#E0564E')}{bola(0, -34, 10, '#FFFFFF')}{bola(0, -34, 5.4, '#E0564E')}{risco('M1 -34 L20 -44', '#8A5F44', 2)}</g>
        {tufo(200, 272, '#699A4D')}{tufo(330, 280, '#699A4D')}{tufo(-90, 272, '#699A4D')}{tufo(470, 276, '#699A4D')}{florzinha(302, 268, '#FFFFFF')}{florzinha(44, 288, '#FFD45E')}{florzinha(256, 284, '#F7A8BC')}
      </>
    );
  },
};

// ---------- 11. Estação espacial: módulos, estufa de vidro e foguete na torre ----------
export const cratera = (x: number, y: number, w: number, c: string) => <g>{bola(x, y, w, dk(c, 0.12), w * 0.27)}{bola(x + 1, y + w * 0.06, w * 0.8, dk(c, 0.22), w * 0.18)}</g>;
export const cristal = (x: number, y: number, s: number, c: string) => <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="brilho"><path d="M-10 0 L-14 -16 L-8 -26 L-2 -14 L-2 0Z" fill={dk(c, 0.1)} /><path d="M-5 0 L-6 -26 L1 -40 L8 -26 L7 0Z" fill={c} /><path d="M1 -40 L8 -26 L7 0 H2Z" fill={dk(c, 0.16)} /><path d="M7 0 L9 -14 L15 -20 L18 -10 L14 0Z" fill={lt(c, 0.25)} /></g>;
export const painel = (x: number, y: number, s = 1) => <g transform={`translate(${x} ${y}) scale(${s})`}>{ret(-2, -26, 4, 26, '#A9A6C4')}{ret(-10, -3, 20, 4, '#8A86AC', 1.4)}{pol([[-26, -28], [18, -28], [28, -58], [-16, -58]], '#E9E6F4')}{pol([[-22.4, -30], [16.4, -30], [24.6, -56], [-14, -56]], '#4B6FC0')}<path d="M-9.4 -30 L-1.2 -56 M3.6 -30 L11.8 -56 M-19.6 -39 H19.4 M-16.8 -48 H22" stroke="#9FC0F2" strokeWidth="1.6" /></g>;
export const foguete = (x: number, y: number, s: number, c: string): ReactNode => (
  <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="foguete">
    <path d="M-16 -30 L-30 -4 V6 L-14 -4Z" fill={c} /><path d="M16 -30 L30 -4 V6 L14 -4Z" fill={dk(c, 0.16)} />
    <path d="M-16 -4 C-22 -50 -16 -86 0 -112 C16 -86 22 -50 16 -4Z" fill="#FFFFFF" /><path d="M6 -4 C10 -50 8 -86 0 -112 C16 -86 22 -50 16 -4Z" fill="#D3D0E4" />
    <path d="M-12.4 -84 C-9 -95 -5 -104 0 -112 C5 -104 9 -95 12.4 -84Z" fill={c} /><path d="M5 -84 C5 -95 3 -104 0 -112 C5 -104 9 -95 12.4 -84Z" fill={dk(c, 0.16)} />
    <circle cy="-62" r="9" fill={c} /><circle cy="-62" r="6.2" fill="#8FD6F0" /><path d="M-3.6 -62 a4 4 0 0 1 3 -4" stroke="#FFFFFF" strokeWidth="1.8" fill="none" strokeLinecap="round" />{ret(-17.4, -26, 34.8, 5, c)}{ret(-11, -4, 22, 6, '#6E6A92', 1.4)}
  </g>
);
export const rover = (x: number, y: number, s: number, c: string) => <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="bola">{ret(-26, -20, 54, 9, '#E9E6F4', 3)}{ret(16, -20, 12, 9, '#C4BFDA', 3)}<path d="M-22 -20 V-34 Q-22 -38 -18 -38 H2 L12 -20Z" fill={c} /><path d="M-8 -23 V-34 H0 L6 -23Z" fill="#BFE6F2" />{risco('M20 -20 V-40', '#A9A6C4', 2.4)}<path d="M12 -46 Q20 -34 28 -46Z" fill="#E9E6F4" />{bola(20, -47, 2, '#F0768E')}{[-17, 1, 19].map((a) => <g key={a}>{bola(a, -7, 7.6, '#4C466E')}{bola(a, -7, 3.2, '#B9B4D2')}</g>)}</g>;
const espaco: ArenaLook = {
  ceu: ['#2E2C6B', '#8A6AC4'],
  fixo: true,
  estrelas: true,
  chao: '#A596D2',
  aba: '#5C4B9C',
  ambient: 'estrelas',
  draw: (t) => {
    halo(t, 118, 164, 9, '#9BE8D8');
    return (
      <>
        {/* planetas */}
        <g className="float-bob"><circle cx="246" cy="66" r="30" fill="#F6A97A" /><path d="M218 56 Q246 66 274 54 L276 66 Q246 78 216 68Z" fill="#FBC79C" /><path d="M250 36.2 A30 30 0 0 1 250 95.8 A42 42 0 0 0 250 36.2Z" fill="#DD8A64" /><path d="M218 74 C190 90 186 98 200 97 C224 95 282 70 302 50 C312 38 300 38 275 50" stroke="#FFE3B0" strokeWidth="5.6" fill="none" strokeLinecap="round" /></g>
        <circle cx="40" cy="58" r="13" fill="#7FCBC4" /><path d="M42 45.2 A13 13 0 0 1 42 70.8 A18 18 0 0 0 42 45.2Z" fill="#5FA9A6" />
        <circle cx="-110" cy="80" r="26" fill="#E58CB4" /><path d="M-106 54.4 A26 26 0 0 1 -106 105.6 A36 36 0 0 0 -106 54.4Z" fill="#C46E98" /><circle cx="500" cy="70" r="20" fill="#8FB8F0" />
        <path className="shooting" d="M120 30 l-34 14" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        {morro([[-200, 176], [-120, 150], [-40, 172], [50, 146], [130, 170], [220, 152], [300, 174], [390, 148], [480, 170], [600, 150]], '#7767B4')}
        {morro([[-200, 200], [-90, 184], [40, 200], [180, 186], [310, 200], [440, 184], [600, 200]], '#8C7CC4')}
        {chao('#A596D2', B - 4)}
        {/* torre e foguete */}
        <g>{ret(346, 100, 5, 124, '#C9C4DC')}{ret(362, 100, 5, 124, '#A9A2C6')}{varios(8, (i) => <path d={`M348 ${108 + i * 15} L365 ${122 + i * 15} M365 ${108 + i * 15} L348 ${122 + i * 15}`} stroke="#B9B2D2" strokeWidth="2" />)}{ret(326, 128, 24, 5, '#C9C4DC', 1)}{ret(326, 164, 24, 5, '#C9C4DC', 1)}{ret(341, 96, 31, 6, '#F0768E', 1.4)}{bola(356, 92, 3, '#FFD45E')}{ret(280, 218, 74, 8, '#6E6A92', 2)}{foguete(312, 216, 0.98, '#F0768E')}</g>
        {/* base: módulo comprido + estufa + antena */}
        <g data-tap="casa">
          {cada([40, 74, 180], (x) => ret(x, 206, 5, 18, '#8A86AC'))}{ret(32, 220, 21, 4, '#6E6A92', 2)}{ret(66, 220, 21, 4, '#6E6A92', 2)}{ret(172, 220, 21, 4, '#6E6A92', 2)}
          {/* antena */}
          {ret(56, 128, 4.4, 34, '#C9C4DC')}<g transform="translate(58 122) rotate(-24)"><path d="M-22 -4 A22 22 0 0 0 22 -4Z" fill="#FFFFFF" /><path d="M4 17.4 A22 22 0 0 0 22 -4 H8 Q9 8 4 17.4Z" fill="#D3D0E4" /><ellipse cy="-4" rx="22" ry="4.6" fill="#B9B2D2" />{risco('M0 -4 V-17', '#E9E6F4', 2)}{bola(0, -18, 2.8, '#F0768E')}</g>
          {/* módulo */}
          <path d="M34 160 H106 V210 H34 C22 210 16 198 16 185 C16 172 22 160 34 160Z" fill="#F4F2FA" /><path d="M17 192 H106 V210 H34 C24 210 18 202 17 192Z" fill="#D3D0E4" />{ret(20, 163, 86, 5, '#FFFFFF', 2)}
          {ret(36, 160, 7, 50, '#F0768E')}{ret(92, 160, 7, 50, '#F0768E')}{ret(36, 192, 7, 18, '#CF5F7E')}{ret(92, 192, 7, 18, '#CF5F7E')}
          {[50, 71].map((x) => <g key={x}>{jan(t, x, 172, 17, 17, { redonda: true, c: '#B9B2D2', g: [1, 1], v: '#5C78C4' })}</g>)}
          {/* estufa de vidro */}
          <path d="M104 212 V176 A42 42 0 0 1 188 176 V212Z" fill="#A9E6DC" /><path d="M160 138 A42 42 0 0 1 188 176 V212 H160Z" fill="#86CFC8" />
          {org([[112, 208], [108, 188], [120, 172], [134, 186], [132, 208]], '#5FB08A')}{org([[156, 208], [152, 184], [168, 166], [182, 186], [180, 208]], '#4E9E7C')}{org([[136, 208], [132, 194], [144, 180], [156, 194], [154, 208]], '#7CC79E')}{bola(118, 182, 3, '#FFD45E')}{bola(168, 178, 3, '#F0768E')}{bola(146, 190, 3, '#FFD45E')}
          <path d="M104 212 V176 A42 42 0 0 1 188 176 V212 M118 144 V210 M146 134 V210 M174 144 V210 M104 176 H188" stroke="#FFFFFF" strokeWidth="3.2" fill="none" />
          <path d="M112 164 Q116 150 128 143" stroke="#FFFFFF" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.8" />
          {ret(98, 206, 98, 9, '#F4F2FA', 2)}{ret(160, 206, 36, 9, '#D3D0E4', 2)}{porta(136, 214, 20, 30, '#7D6CB8', { arco: true, m: '#F4F2FA' })}
        </g>
        {painel(-56, 230, 1.15)}{painel(-120, 230, 1.15)}{painel(440, 230, 1.15)}{painel(504, 230, 1.15)}
        {rover(262, 240, 0.8, '#FFD45E')}
        {cristal(226, 232, 0.9, '#7FE0D2')}{cristal(24, 240, 0.9, '#F59DC4')}{cristal(-20, 238, 1.1, '#7FE0D2')}{cristal(402, 240, 1.1, '#F59DC4')}
        {cratera(74, 262, 22, '#A596D2')}{cratera(330, 270, 26, '#A596D2')}{cratera(266, 290, 14, '#A596D2')}{cratera(-90, 268, 28, '#A596D2')}{cratera(480, 272, 26, '#A596D2')}{pedra(120, 284, 0.7, '#8C7CC4')}{pedra(374, 250, 0.8, '#8C7CC4')}
      </>
    );
  },
};

// ---------- 12. Ilha celestial: templo dourado, ilhas flutuantes e cachoeiras ----------
export const ilha = (x: number, y: number, s: number, casaTopo?: ReactNode) => (
  <g className="float-bob" style={{ animationDelay: `${(Math.abs(x) % 5) * 0.6}s` }}><g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-44 0 C-36 18 -22 24 -16 38 C-10 46 -4 58 0 60 C6 56 10 44 16 36 C24 24 38 16 44 0Z" fill="#B98A66" /><path d="M8 0 C10 18 8 40 0 60 C6 56 10 44 16 36 C24 24 38 16 44 0Z" fill="#9A6E50" />
    {casaTopo}
    <path d="M-48 2 C-46 -9 -20 -11 0 -10 C22 -11 46 -9 48 2 C40 9 34 5 28 9 C20 13 14 6 6 9 C-4 13 -10 6 -18 9 C-28 12 -40 9 -48 2Z" fill="#9CCB7E" /><path d="M12 -10.2 C30 -10 46 -8 48 2 C40 9 34 5 28 9 C24 10 20 9 18 8Z" fill="#83B568" />
  </g></g>
);
const celeste: ArenaLook = {
  ceu: ['#86CFF8', '#FFF1D8'],
  sol: [60, 46],
  chao: '#A7D087',
  aba: '#5673A9',
  ambient: 'brilhos',
  draw: (t) => {
    halo(t, 154, 200, 10);
    return (
      <>
        {nuvem(214, 46, 0.8)}{nuvem(-100, 50, 1.2)}{nuvem(480, 44, 1.2)}
        {ilha(320, 98, 0.86, <g>{arvore(-10, -6, 0.5, '#8FCB86')}<path d="M18 -8 V-26 H34 V-8Z" fill="#FFF6E4" /><path d="M14 -25 L26 -38 L38 -25Z" fill="#F0B64E" /></g>)}
        {ilha(246, 78, 0.42, arvore(0, -6, 0.5, '#F2A6C6'))}{ilha(-120, 110, 1, arvore(0, -6, 0.6, '#F2A6C6', { flor: '#FFE3EE' }))}{ilha(500, 120, 1.1, arvore(0, -6, 0.6, '#8FCB86'))}
        <path className="water-fall" strokeDasharray="8 5" d="M470 128 V212 M476 128 V216 M-150 118 V206 M-144 118 V210" stroke="#A5DDF2" strokeWidth="4" fill="none" />
        {/* mar de nuvens */}
        {moita(-200, 236, 240, 60, '#EAF5FC', 3)}{moita(180, 236, 240, 54, '#EAF5FC', 6)}{moita(400, 236, 220, 66, '#EAF5FC', 2)}{moita(-200, 240, 300, 36, '#FFFFFF', 8)}{moita(200, 240, 200, 32, '#FFFFFF', 4)}{moita(390, 240, 220, 38, '#FFFFFF', 5)}
        <path d="M-200 226 C-90 214 10 224 110 219 S310 222 400 218 S540 222 600 226 V300 H-200Z" fill="#A7D087" />
        {/* templo: escadaria, colunas da lateral e da fachada, frontão e telhado dourado */}
        <g data-tap="casa">
          {[0, 1, 2].map((i) => <g key={i}>{ret(20 - i * 5, 208 + i * 5, 96 + i * 5, 5.6, i % 2 ? '#E6DCCB' : '#F1E8D8')}{ret(116, 208 + i * 5, 84 + i * 5, 5.6, i % 2 ? '#F1E8D8' : '#FFFAEF')}</g>)}
          {ret(28, 146, 88, 62, '#D9CCE4')}{ret(116, 146, 80, 62, '#EADFF0')}
          {varios(5, (i) => <g>{ret(28 + i * 19, 146, 9, 62, '#F1E8D8')}{ret(34 + i * 19, 146, 3, 62, '#DDD0BC')}{ret(26 + i * 19, 203, 13, 5, '#FFFAEF', 1)}{ret(26 + i * 19, 144, 13, 5, '#FFFAEF', 1)}</g>)}
          {[118, 136, 164, 183].map((x) => <g key={x}>{ret(x, 146, 11, 62, '#FFFAEF')}{ret(x + 7.6, 146, 3.4, 62, '#E6DCCB')}{ret(x - 2, 203, 15, 5, '#FFFFFF', 1)}{ret(x - 2, 144, 15, 5, '#FFFFFF', 1)}</g>)}
          {porta(148, 208, 15, 38, '#7D6CB8', { arco: true, m: '#F0B64E' })}
          {ret(22, 136, 94, 9, '#E9C06A')}{ret(116, 136, 86, 9, '#F6CE5E')}
          {pol([[18, 137], [118, 137], [160, 100], [62, 100]], '#EFB24A')}{pol([[31, 125.6], [131, 125.6], [146, 112.4], [46, 112.4]], '#F6C868')}{pol([[59, 103], [157, 103], [160, 100], [62, 100]], '#FBE09A')}
          {pol([[116, 137], [204, 137], [160, 99]], '#FFFAEF')}{pol([[131, 133], [189, 133], [160, 108]], '#EADFF0')}<path d="M112 138 L160 98 L208 138" stroke="#F6CE5E" strokeWidth="5.6" fill="none" />
          <path d="M160 112 L162.4 118 L169 118.4 L164 122.4 L165.8 128.6 L160 125 L154.2 128.6 L156 122.4 L151 118.4 L157.6 118Z" fill="#F0B64E" />{bola(160, 93, 4, '#F6CE5E')}
          {hera(24, 210, 46, 12, '#F7A8BC')}
        </g>
        {/* caminho de mármore */}
        {varios(6, (i) => pol([[142 + i * 3 - i * i * 0.3, 226 + i * 12.4], [172 + i * 4 + i * i * 0.6, 226 + i * 12.4], [174 + i * 5 + i * i * 0.6, 235.6 + i * 12.4], [143 + i * 3 - i * i * 0.3, 235.6 + i * 12.4]], i % 2 ? '#FFF6E4' : '#F2E3C6'))}
        {/* portal com sino */}
        <g data-tap="sino">{ret(286, 164, 8, 62, '#FFFAEF', 1)}{ret(292, 164, 3, 62, '#E6DCCB')}{ret(336, 164, 8, 62, '#FFFAEF', 1)}{ret(342, 164, 3, 62, '#E6DCCB')}<path d="M274 166 C292 160 338 160 356 166 L350 154 C334 150 296 150 280 154Z" fill="#F0B64E" />{ret(284, 174, 62, 5, '#F6CE5E', 1)}{risco('M315 178 V184', '#B9814F', 2)}<path d="M304 202 C306 198 305 184 315 184 C325 184 324 198 326 202Z" fill="#F6CE5E" /><path d="M316 184 C325 184 324 198 326 202 H318 C319 196 319 188 316 184Z" fill="#DDA63E" />{bola(315, 204, 2.6, '#B9814F')}</g>
        {arvore(384, 228, 0.86, '#F2A6C6', { flor: '#FFE3EE' })}{arvore(-60, 230, 1.05, '#8FCB86')}{arvore(470, 230, 1.05, '#F2A6C6', { flor: '#FFE3EE' })}
        {poste(t, 232, 236, 58, '#C99A3E')}{poste(t, 6, 238, 58, '#C99A3E')}
        {tufo(70, 262, '#86B76A')}{tufo(330, 262, '#86B76A')}{tufo(-90, 266, '#86B76A')}{tufo(500, 266, '#86B76A')}{florzinha(50, 280, '#FFFFFF')}{florzinha(272, 254, '#F7A8BC')}{florzinha(356, 284, '#FFD45E')}{florzinha(94, 292, '#F7A8BC')}
      </>
    );
  },
};

// ---------- Casa na Lua: domos ligados por túnel, foguete e a Terra no céu ----------
export const domo = (x: number, y: number, r: number, c: string) => <g><path d={`M${x - r} ${y} V${y - r * 0.34} A${r} ${r * 0.94} 0 0 1 ${x + r} ${y - r * 0.34} V${y}Z`} fill={c} /><path d={`M${x + r * 0.36} ${y} C${x + r * 0.5} ${y - r * 0.6} ${x + r * 0.4} ${y - r} ${x + r * 0.16} ${y - r * 1.27} A${r} ${r * 0.94} 0 0 1 ${x + r} ${y - r * 0.34} V${y}Z`} fill={dk(c, 0.12)} /><path d={`M${x - r * 0.4} ${y} C${x - r * 0.5} ${y - r * 0.6} ${x - r * 0.36} ${y - r} ${x} ${y - r * 1.28} M${x + r * 0.4} ${y} C${x + r * 0.5} ${y - r * 0.6} ${x + r * 0.36} ${y - r} ${x} ${y - r * 1.28} M${x - r} ${y - r * 0.34} Q${x} ${y - r * 0.2} ${x + r} ${y - r * 0.34}`} stroke={dk(c, 0.18)} strokeWidth="1.8" fill="none" /></g>;
const lua: ArenaLook = {
  ceu: ['#20234C', '#5B5F9C'],
  fixo: true,
  estrelas: true,
  chao: '#C7C9D9',
  aba: '#5B5F8C',
  ambient: 'estrelas',
  draw: (t) => (
    <>
      <g data-tap="brilho"><circle cx="268" cy="70" r="40" fill="#8FD0F2" opacity="0.16" /><circle cx="268" cy="70" r="33" fill="#5FA8DE" /><path d="M240 58 C248 44 262 44 268 50 C274 56 262 62 262 70 C258 80 246 78 240 72Z M276 74 C286 68 298 72 299 78 C296 92 282 98 276 92 C272 86 270 80 276 74Z M280 42 C288 44 294 50 296 56 C288 58 280 52 280 42Z" fill="#7CC58A" /><path d="M244 84 q12 -6 24 0 M272 60 q10 -5 22 1" stroke="#FFFFFF" strokeWidth="3.4" fill="none" strokeLinecap="round" opacity="0.85" /><path d="M276 38 A33 33 0 0 1 276 102 A46 46 0 0 0 276 38Z" fill="#2F6FB0" opacity="0.35" /></g>
      <path className="shooting" d="M120 40 l-34 14" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
      {morro([[-200, 182], [-120, 158], [-30, 180], [60, 154], [160, 178], [260, 160], [350, 178], [450, 154], [600, 178]], '#8E92B6')}
      {morro([[-200, 204], [-80, 188], [60, 204], [210, 190], [340, 204], [470, 188], [600, 204]], '#ACAFC9')}
      {chao('#C7C9D9', B - 4)}
      <g data-tap="casa">
        {ret(112, 190, 40, 28, '#E9E6F0')}{ret(112, 206, 40, 12, '#CFCBDD')}{varios(4, (i) => ret(116 + i * 9, 190, 3, 28, '#B9B5CC'))}
        {domo(72, 222, 52, '#FBF8F2')}{domo(170, 224, 32, '#FBF8F2')}
        {ret(17, 216, 110, 9, '#F0A24E', 2)}{ret(92, 216, 35, 9, '#D98736', 2)}{ret(135, 217, 70, 8, '#F0A24E', 2)}{ret(182, 217, 23, 8, '#D98736', 2)}
        {jan(t, 30, 178, 20, 20, { redonda: true, c: '#F0A24E', g: [1, 1], v: '#5C78C4' })}{jan(t, 92, 180, 18, 18, { redonda: true, c: '#F0A24E', g: [1, 1], v: '#5C78C4' })}
        {porta(60, 222, 22, 38, '#5C78C4', { arco: true, m: '#F0A24E' })}{jan(t, 161, 192, 18, 18, { redonda: true, c: '#F0A24E', g: [1, 1], v: '#5C78C4' })}
        {risco('M72 154 V132', '#B9B5CC', 2.6)}<g transform="translate(72 128) rotate(-18)"><path d="M-14 -2 A14 14 0 0 0 14 -2Z" fill="#FFFFFF" /><ellipse cy="-2" rx="14" ry="3" fill="#CFCBDD" />{bola(0, -11, 2.2, '#F0768E')}{risco('M0 -3 V-10', '#CFCBDD', 1.8)}</g>
      </g>
      {ret(290, 218, 76, 7, '#8A8DB0', 3)}{foguete(328, 217, 0.92, '#E0564E')}
      {painel(-60, 230, 1.15)}{painel(-126, 230, 1.15)}{painel(452, 230, 1.15)}{painel(520, 230, 1.15)}
      <g>{ret(231, 176, 2.8, 58, '#EDEAF4', 1)}<path className="flag-wave" d="M233.6 177 H264 V197 H233.6Z" fill="#F0768E" />{osso(249, 187, 0.8, '#FFFFFF')}</g>
      {rover(274, 246, 0.78, '#5FA8DE')}
      {cratera(48, 256, 26, '#C7C9D9')}{cratera(348, 264, 28, '#C7C9D9')}{cratera(272, 286, 16, '#C7C9D9')}{cratera(108, 284, 14, '#C7C9D9')}{cratera(-100, 266, 30, '#C7C9D9')}{cratera(486, 270, 30, '#C7C9D9')}
      {pedra(382, 240, 0.9, '#A5A8C4')}{pedra(12, 238, 0.7, '#A5A8C4')}{pedra(-20, 250, 1, '#A5A8C4')}
      {varios(6, (i) => bola(150 + i * 10, 240 + i * 9 + (i % 2) * 3, 3.4, '#B2B5CB', 1.8))}
    </>
  ),
};

export const FANTASIA: Record<string, ArenaLook> = { mar, sonhos, castelo, espaco, celeste, lua };
