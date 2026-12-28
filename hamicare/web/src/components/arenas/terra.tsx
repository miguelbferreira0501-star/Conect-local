// Arenas de pé no chão: casinha, jardim, vila, floresta, praia, neve e cidade.
// Tela de 400×300 (as laterais vão de -200 a 600, para a paisagem que arrasta). O meio da frente fica livre: é o lugar do Lumbi.
import type { ArenaLook } from './tipo';
import { acaso, arvore, B, banco, barril, bloco, bola, buxo, cada, caixote, casa, cerca, curva, dk, florzinha, halo, hera, jan, lt, moita, montanha, morro, nuvem, org, pedra, pinheiro, pol, porta, poste, ret, reta, risco, torre, tufo, varal, varios, vaso, type Cena, type P } from './kit';

const CEU: [string, string] = ['#6FCDFB', '#B5E7FD'];

/** Chão reto com a borda macia. */
const chao = (c: string, y = B - 6) => <path d={`M-200 ${y + 3} C-120 ${y - 1} -40 ${y + 2} 60 ${y} S240 ${y + 2} 340 ${y} S520 ${y - 1} 600 ${y + 2} V300 H-200Z`} fill={c} />;
/** Fumacinha da chaminé. */
const fumaca = (x: number, y: number) => <g>{[0, 1, 2].map((i) => <circle key={i} className="smoke-rise" style={{ animationDelay: `${i * 1.2}s` }} cx={x} cy={y} r="5" fill="#FFFFFF" opacity="0.8" />)}</g>;
const chamine = (x: number, y: number, h: number, c: string) => <g>{ret(x, y - h, 13, h, c)}{ret(x + 8.5, y - h, 4.5, h, dk(c, 0.16))}{ret(x - 2, y - h - 4, 17, 5, lt(c, 0.2), 1)}</g>;
/** Ossinho (placa da casinha, brinquedo). */
export const osso = (x: number, y: number, s: number, c: string, g = 0) => (
  <g transform={`translate(${x} ${y}) rotate(${g}) scale(${s})`}>
    <path d="M-6 -2.6 H6 V2.6 H-6Z" fill={c} />
    {[[-7, -2.6], [-7, 2.6], [7, -2.6], [7, 2.6]].map(([a, b]) => <circle key={`${a}${b}`} cx={a} cy={b} r="3.3" fill={c} />)}
  </g>
);

// ---------- 1. Casinha: casa de campo, quintal com casinha de cachorro e varal ----------
const casinha: ArenaLook = {
  ceu: CEU,
  sol: [330, 46],
  chao: '#86B563',
  ambient: 'folhas',
  draw: (t) => (
    <>
      {nuvem(110, 62, 0.9)}
      {nuvem(-90, 50, 1.1)}
      {nuvem(500, 74, 1)}
      {montanha(150, 206, 230, 92, '#9CD3EE', '#DDF4FD')}
      {montanha(-190, 206, 260, 84, '#A6D8F0', '#DDF4FD')}
      {montanha(410, 206, 240, 100, '#A6D8F0', '#DDF4FD')}
      {morro([[-200, 176], [-110, 160], [-10, 178], [80, 164], [190, 176], [290, 158], [400, 172], [500, 156], [600, 170]], '#B5D79A')}
      {morro([[-200, 196], [-70, 184], [60, 196], [180, 188], [300, 196], [430, 184], [600, 196]], '#9CC883')}
      {moita(-60, 224, 120, 44, '#6FA765', 3)}
      {moita(206, 224, 116, 34, '#7DB26C', 7)}
      {moita(420, 224, 190, 46, '#6FA765', 5)}
      {arvore(-132, 226, 1.02, '#5E9C58', { fruta: '#E8564E' })}
      {arvore(352, 224, 1.12, '#5E9C58', { fruta: '#E8564E' })}
      {arvore(520, 226, 1.0, '#6BA85F')}
      {cerca(-196, 224, 21)}
      {cerca(214, 224, 35)}
      {chao('#86B563')}
      {/* casa */}
      <g data-tap="casa">
        {chamine(74, 150, 34, '#C98268')}
        {casa({ x: 26, w: 92, g: 78, h: 46, r: 48, parede: '#FBEBCF', telha: '#D96F50', base: [9, '#C9BFB2'], linhas: 6 })}
        {jan(t, 40, 182, 18, 21, { veneziana: '#6FA3C9', flores: '#F0768E' })}
        {jan(t, 82, 182, 18, 21, { veneziana: '#6FA3C9', flores: '#F0768E' })}
        {jan(t, 149, 144, 16, 16, { redonda: true, c: '#FFFFFF' })}
        {porta(148, B, 19, 38, '#4F8FC4', { arco: true })}
        {jan(t, 174, 186, 13, 17, {})}
        {ret(141, B - 3, 34, 4, '#D9CFC1', 1)}
        {/* trepadeira na quina */}
        {hera(120, 222, 58, 13, '#F7A8BC')}
      </g>
      {fumaca(82, 108)}
      {/* caminho */}
      <path d="M147 222 H176 C184 236 214 244 226 262 C234 276 238 288 240 300 H150 C152 284 160 270 156 254 C153 242 148 234 147 222Z" fill="#E4D2A4" />
      {varios(6, (i) => ret([160, 178, 170, 196, 184, 208][i], [230, 238, 250, 258, 274, 286][i], 12, 4.4, '#F0E3C0', 2.2))}
      {/* casinha de cachorro */}
      <g data-tap="boneco">
        {casa({ x: 262, w: 24, g: 34, h: 22, r: 21, parede: '#8FBFE0', telha: '#E0705A', tipo: 'chapa', linhas: 3, beiral: 4, tex: 'tabua' })}
        <path d="M295 222 V209 A8 8 0 0 1 311 209 V222Z" fill="#4A5C78" />
        {osso(303, 193, 0.62, '#FFFFFF')}
      </g>
      <g transform="translate(330 238)">
        <path d="M-10 0 L-8 -7 H8 L10 0Z" fill="#E8564E" /><ellipse cy="-7" rx="8" ry="2.2" fill="#8A5F44" />
      </g>
      {/* caixa de correio */}
      <g data-tap="carta">
        {ret(-13, 196, 4, 30, '#A8744C')}
        <path d="M-26 198 V188 A7 7 0 0 1 -19 181 H-2 A7 7 0 0 1 5 188 V198Z" fill="#E8564E" />
        <path d="M-26 198 V188 A7 7 0 0 1 -12 188 V198Z" fill="#C94640" />
        {ret(1, 178, 2.4, 9, '#F6CE5E')}
      </g>
      {/* horta */}
      <g>
        {ret(-110, 226, 74, 12, '#B98457', 2)}
        {ret(-110, 226, 74, 4, '#7A5743', 2)}
        {varios(6, (i) => <path d={`M${-103 + i * 12} 227 q-5 -6 -3 -11 q3 3 3 8 q0 -6 4 -9 q2 6 -2 12Z`} fill={i % 2 ? '#5E9C58' : '#79B566'} />)}
      </g>
      {/* varal de roupa */}
      <g>
        {ret(428, 172, 4, 54, '#A8744C')}
        {ret(530, 172, 4, 54, '#A8744C')}
        {risco('M430 176 Q482 186 532 176', '#FFFFFF', 1.6)}
        {pol([[446, 179], [466, 181], [466, 204], [446, 202]], '#F7A8BC')}
        {pol([[474, 182], [492, 182], [492, 210], [474, 210]], '#FFFFFF')}
        {pol([[500, 181], [518, 178], [518, 198], [500, 201]], '#8FBFE0')}
      </g>
      {tufo(40, 262, '#6B9C50')}{tufo(332, 256, '#6B9C50')}{tufo(-70, 266, '#6B9C50')}{tufo(462, 262, '#6B9C50')}{tufo(104, 286, '#6B9C50', 0.8)}
      {florzinha(60, 246, '#FFFFFF')}{florzinha(70, 252, '#FFD45E')}{florzinha(350, 280, '#FFFFFF')}{florzinha(286, 258, '#F7A8BC')}
    </>
  ),
};

// ---------- 2. Jardim: estufa de vidro, pérgola de rosas e fonte ----------
const vidro = (x: number, w: number, g: number, h: number, r: number, base: number) => {
  const V = B - base;
  const k = 0.1;
  const L = (s: number): P => [x - 3 + (g / 2) * s, V - h - r * s];
  const D = (s: number): P => [x + w + (g / 2) * s, V - h - r * s];
  const bar = '#FFFFFF';
  return (
    <g>
      {/* vidro da lateral e da frente */}
      {ret(x, V - h, w, h, '#BFE6DE')}
      {pol([[x + w, V], [x + w + g, V], [x + w + g, V - h], [x + w + g / 2, V - h - r], [x + w, V - h]], '#D2F0E8')}
      {/* plantas lá dentro */}
      {varios(7, (i) => org([[x + 6 + i * (w / 7), V], [x + 1 + i * (w / 7), V - 16 - acaso(i) * 12], [x + 8 + i * (w / 7), V - 28 - acaso(i + 3) * 10], [x + 15 + i * (w / 7), V - 15 - acaso(i + 8) * 10], [x + 13 + i * (w / 7), V]], i % 2 ? '#6FB07F' : '#86C08C'))}
      {[[x + w + 14, 30], [x + w + g - 14, 34]].map(([a, b], i) => <g key={i}>{org([[a - 9, V], [a - 11, V - b * 0.6], [a, V - b], [a + 11, V - b * 0.6], [a + 9, V]], i ? '#7DBB86' : '#6FB07F')}{bola(a - 3, V - b * 0.7, 2.6, '#F7A8BC')}{bola(a + 4, V - b * 0.45, 2.6, '#FFD45E')}</g>)}
      {/* água do telhado */}
      {pol([L(-k), D(-k), D(1), L(1)], '#A9DCD8')}
      {pol([L(0.45), D(0.45), D(1), L(1)], '#C3EBE6')}
      {varios(8, (i) => { const u = (i / 7) * (w + 3); return <path d={`M${L(-k)[0] + u} ${L(-k)[1]} L${L(1)[0] + u} ${L(1)[1]}`} stroke={bar} strokeWidth="2.2" />; })}
      <path d={`M${L(0.45)[0]} ${L(0.45)[1]} L${D(0.45)[0]} ${D(0.45)[1]}`} stroke={bar} strokeWidth="1.8" />
      {/* montantes da lateral */}
      {varios(7, (i) => ret(x + (i * w) / 6 - 1.1, V - h, 2.2, h, bar))}
      {ret(x, V - h * 0.5, w, 1.8, bar)}
      {ret(x - 3, V - h - 1, w + 4, 4, bar, 1)}
      {/* frente */}
      {varios(5, (i) => { const u = (i * g) / 4; const alto = h + r * (1 - Math.abs(u - g / 2) / (g / 2)); return ret(x + w + u - 1.1, V - alto, 2.2, alto, bar); })}
      {ret(x + w, V - h - 1, g, 3, bar)}
      <path d={`M${x + w - (g / 2) * k} ${V - h + r * k} L${x + w + g / 2} ${V - h - r} L${x + w + g + (g / 2) * k} ${V - h + r * k}`} stroke={bar} strokeWidth="5" fill="none" />
      {/* cumeeira de ferro com pontas */}
      {ret(L(1)[0], V - h - r - 3, w + 3, 3.4, bar, 1)}
      {varios(9, (i) => <path d={`M${L(1)[0] + 5 + (i * (w - 6)) / 8} ${V - h - r - 2} v-5 m-2.4 1.6 h4.8`} stroke={bar} strokeWidth="1.7" strokeLinecap="round" />)}
      {ret(x + w + g / 2 - 1.2, V - h - r - 14, 2.4, 14, bar, 1)}{bola(x + w + g / 2, V - h - r - 14, 3, '#F6CE5E')}
      {/* base de tijolo */}
      {ret(x - 2, V, w + 2, base, '#B9674F')}{ret(x + w, V, g + 2, base, '#CC7A60')}
      {varios(14, (i) => ret(x + 2 + i * ((w + g - 8) / 14), V + 3 + (i % 2) * 6, 7, 3, i * ((w + g - 8) / 14) > w ? '#DB9177' : '#A85A45', 0.8))}
      {ret(x - 4, V - 2, w + g + 8, 4, bar, 1)}
    </g>
  );
};
const roseira = (x: number, y: number, r: number, c: string, i: number) => <g>{bola(x, y, r, i % 2 ? '#5FA06A' : '#74B27A')}{bola(x + r * 0.2, y - r * 0.1, r * 0.46, c)}{bola(x + r * 0.05, y - r * 0.26, r * 0.2, lt(c, 0.45))}</g>;
const jardim: ArenaLook = {
  ceu: ['#7AD2FA', '#CDEFFB'],
  sol: [336, 44],
  chao: '#8FBF72',
  ambient: 'petalas',
  draw: (t) => {
    halo(t, 60, 192, 12);
    halo(t, 110, 192, 12);
    halo(t, 166, 186, 12);
    return (
      <>
        {nuvem(230, 56, 0.9)}{nuvem(-60, 70, 1.1)}{nuvem(480, 60, 1)}
        {morro([[-200, 168], [-80, 148], [50, 166], [170, 146], [300, 164], [420, 144], [600, 164]], '#BFE0AE')}
        {moita(-200, 224, 210, 74, '#8CC08A', 2)}
        {moita(230, 224, 190, 78, '#8CC08A', 6)}
        {moita(430, 224, 180, 70, '#8CC08A', 4)}
        {arvore(8, 224, 1.12, '#F2A0BC', { flor: '#FFD9E4', tronco: '#7E5A4C' })}
        {arvore(380, 224, 1.05, '#F2A0BC', { flor: '#FFD9E4', tronco: '#7E5A4C' })}
        {arvore(-150, 224, 1.1, '#6FB07F')}
        {arvore(560, 224, 1.1, '#6FB07F')}
        {/* cerca-viva aparada */}
        {varios(17, (i) => <g>{ret(-200 + i * 48, 192, 47, 34, '#5C9A6B', 5)}{ret(-200 + i * 48, 192, 47, 9, '#74B27F', 5)}</g>)}
        {chao('#8FBF72')}
        <g data-tap="casa">{vidro(24, 102, 74, 42, 42, 13)}
          {ret(154, 176, 16, B - 176, '#FFFFFF', 1)}{ret(156.4, 178.4, 11.2, B - 180, '#9FD3CC', 0.6)}{ret(154, 198, 16, 2, '#FFFFFF')}<circle cx="157.6" cy="203" r="1.4" fill="#F6CE5E" />
        </g>
        {/* pérgola de rosas */}
        <g data-tap="flor">
          {cada([250, 262, 312, 324], (x, i) => ret(x, 158, 4, 66, i % 2 ? '#E9E1D3' : '#FFFFFF'))}
          <path d="M248 160 C248 116 330 116 330 160" stroke="#FFFFFF" strokeWidth="5" fill="none" />
          <path d="M260 160 C262 128 316 128 318 160" stroke="#E9E1D3" strokeWidth="4" fill="none" />
          {varios(13, (i) => { const a = Math.PI * (1 - i / 12); return roseira(289 + Math.cos(a) * 41, 158 - Math.sin(a) * 34, 8 + (i % 3) * 1.6, i % 3 ? '#F0768E' : '#FFF1F4', i); })}
          {[[252, 176], [326, 180], [253, 194], [325, 198]].map(([a, b], i) => <g key={i}>{roseira(a, b, 7, '#F0768E', i)}</g>)}
          {/* balanço da pérgola */}
          {risco('M276 134 V196 M302 134 V196', '#B98457', 1.8)}
          {ret(270, 194, 38, 5, '#C9925F', 1.4)}
        </g>
        {/* fonte */}
        <g data-tap="agua" transform="translate(462 226)">
          <path d="M-44 0 V-12 H44 V0Z" fill="#D9D4E0" /><path d="M14 0 V-12 H44 V0Z" fill="#C4BDD0" />{ret(-47, -15, 94, 5, '#EDEAF2', 1.6)}
          <ellipse cy="-15" rx="40" ry="3" fill="#8FD0EA" />
          <path d="M-5 -14 V-38 H5 V-14Z" fill="#D9D4E0" /><path d="M-25 -40 H25 C22 -30 -22 -30 -25 -40Z" fill="#EDEAF2" /><path d="M6 -40 H25 C22 -34 12 -32.6 4 -32.4Z" fill="#C4BDD0" />
          <path d="M-3 -40 V-56 H3 V-40Z" fill="#D9D4E0" /><path d="M-14 -57 H14 C12 -50 -12 -50 -14 -57Z" fill="#EDEAF2" />
          <path className="water-fall" strokeDasharray="6 4" d="M-22 -39 C-32 -34 -34 -26 -34 -16 M22 -39 C32 -34 34 -26 34 -16 M-12 -56 C-19 -53 -20 -48 -20 -41 M12 -56 C19 -53 20 -48 20 -41 M0 -58 C-3 -68 3 -68 0 -58" stroke="#A9E0F5" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
        {/* carrinho de mão com flores */}
        <g transform="translate(64 250)">
          {varios(6, (i) => roseira(-14 + i * 6.4, -24 - (i % 2) * 6, 6.6, ['#FFD45E', '#F0768E', '#FFFFFF'][i % 3], i))}
          <path d="M-20 -22 H26 L18 -7 H-12Z" fill="#5FA3C9" /><path d="M10 -22 H26 L18 -7 H8Z" fill="#4C8CB2" />
          <path d="M20 -18 L42 -24" stroke="#8A5F44" strokeWidth="3" strokeLinecap="round" /><path d="M14 -7 L18 1" stroke="#5D4A44" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="-10" cy="-3" r="6" fill="#5D4A44" /><circle cx="-10" cy="-3" r="2.4" fill="#C9C3BC" />
        </g>
        {/* canteiros de tulipas */}
        {[[-126, 6], [350, 5]].map(([x, n], j) => (
          <g key={j}>{ret(x, 226, n * 13 + 6, 8, '#9A6B4C', 3)}{varios(n, (i) => <g transform={`translate(${x + 9 + i * 13} 228)`} data-tap="flor"><path d="M0 0 V-13 M0 -2 q-6 -3 -5 -9 M0 -2 q6 -3 5 -9" stroke="#4F8A4A" strokeWidth="2" fill="none" strokeLinecap="round" /><path d="M-5 -21 L-2.4 -17.6 L0 -22 L2.4 -17.6 L5 -21 V-15 A5 5 0 0 1 -5 -15Z" fill={['#E8564E', '#FFD45E', '#F0768E'][(i + j) % 3]} /></g>)}</g>
        ))}
        {vaso(14, 226, 0.9, '#C98268', buxo('#5C9A6B'))}
        {/* pedras do caminho */}
        {varios(9, (i) => bola([156, 172, 150, 176, 154, 184, 160, 194, 172][i], [232, 240, 248, 256, 266, 270, 282, 286, 296][i], 9.5, '#DDE7CB', 3.4))}
        {tufo(60, 258, '#73A659')}{tufo(336, 268, '#73A659')}{tufo(-40, 262, '#73A659')}{tufo(516, 266, '#73A659')}
        {florzinha(96, 276, '#FFFFFF')}{florzinha(300, 254, '#FFD45E')}
      </>
    );
  },
};

// ---------- 3. Vila: padaria de esquina, casinhas enfeitadas e torre do relógio ----------
const toldo = (x: number, y: number, w: number, c: string, n = 7) => (
  <g>
    {varios(n, (i) => <path d={`M${x + (i * w) / n} ${y} h${w / n} v11 a${w / n / 2} 4.4 0 0 1 ${-w / n} 0Z`} fill={i % 2 ? '#FFFFFF' : c} />)}
    {ret(x - 1, y - 2, w + 2, 3, dk(c, 0.15), 1)}
  </g>
);
export const casaDeRua = (t: Cena, x: number, w: number, h: number, c: string, telha: string, k: number) => (
  <g>
    {bloco(x, B, w, h, 9, c)}
    {pol([[x - 4, B - h], [x + w + 4, B - h], [x + w / 2, B - h - w * 0.55]], telha)}
    {pol([[x + w + 4, B - h], [x + w + 13, B - h], [x + w / 2 + 9, B - h - w * 0.55], [x + w / 2, B - h - w * 0.55]], dk(telha, 0.16))}
    <path d={`M${x - 4} ${B - h} L${x + w / 2} ${B - h - w * 0.55} L${x + w + 4} ${B - h}`} stroke="#FFFFFF" strokeWidth="4" fill="none" />
    {jan(t, x + w / 2 - 5, B - h - w * 0.26, 10, 10, { redonda: true })}
    {jan(t, x + w * 0.18, B - h + 10, 11, 16, { veneziana: k % 2 ? '#7FA889' : undefined, flores: '#F0768E' })}
    {jan(t, x + w * 0.62, B - h + 10, 11, 16, { veneziana: k % 2 ? '#7FA889' : undefined, flores: '#F0768E' })}
    {porta(x + w / 2 - 7, B, 14, 27, ['#7A5A9E', '#B9674F', '#4F8FA8'][k % 3], { arco: true })}
  </g>
);
const vila: ArenaLook = {
  ceu: ['#7ECDF7', '#D6EFF9'],
  sol: [52, 44],
  chao: '#DCC9A2',
  aba: '#8C6A45',
  ambient: 'fumaca',
  draw: (t) => {
    halo(t, 158, 104, 6);
    return (
      <>
        {nuvem(150, 50, 0.9)}{nuvem(-120, 64, 1)}{nuvem(450, 52, 1.1)}
        {morro([[-200, 162], [-60, 140], [90, 160], [240, 138], [380, 158], [500, 140], [600, 158]], '#B9DDA9')}
        {morro([[-200, 186], [-20, 170], [160, 186], [330, 172], [600, 188]], '#A3CE93')}
        {moita(-200, 224, 200, 52, '#7FB47C', 1)}{moita(330, 224, 270, 50, '#7FB47C', 3)}
        {/* torre do relógio ao longe */}
        <g data-tap="sino">
          {bloco(262, B, 30, 116, 9, '#F0DDC0')}
          {pol([[257, 106], [297, 106], [277, 70]], '#8E7BB8')}{pol([[297, 106], [306, 106], [284, 74], [277, 70]], '#7565A0')}
          {ret(275.8, 58, 2.4, 14, '#8A6B8E')}{bola(277, 57, 3, '#F6CE5E')}
          {bola(277, 124, 11, '#FFFFFF')}{bola(277, 124, 8.6, '#FBF3DC')}{risco('M277 118 V124 L281 127', '#5D4A6E', 2)}
          {jan(t, 271, 144, 12, 20, { arco: true, g: [2, 2] })}
        </g>
        {casaDeRua(t, -176, 48, 62, '#F3C6B4', '#A9624F', 0)}
        {casaDeRua(t, -112, 52, 78, '#BFD9C4', '#7A6A9E', 1)}
        {casaDeRua(t, 306, 46, 70, '#F6D9A0', '#B9674F', 1)}
        {casaDeRua(t, 372, 52, 84, '#C9D3EE', '#8E7BB8', 2)}
        {casaDeRua(t, 444, 46, 60, '#F3C6B4', '#A9624F', 0)}
        {arvore(536, 224, 1.05, '#6BA85F')}
        {chao('#DCC9A2')}
        {/* padaria */}
        <g data-tap="casa">
          {chamine(66, 128, 26, '#A9624F')}
          {casa({ x: 14, w: 92, g: 92, h: 66, r: 48, parede: '#FFF3DD', telha: '#B9674F', moldura: '#8A5F44', linhas: 6, base: [10, '#C7B7A6'] })}
          {/* madeiras da fachada */}
          <path d="M106 156 H198 M124 156 L152 112 L180 156 M152 112 V156" stroke="#8A5F44" strokeWidth="4" fill="none" />
          {jan(t, 145, 132, 14, 16, { c: '#8A5F44', flores: '#F0768E' })}
          {jan(t, 26, 164, 16, 22, { c: '#8A5F44', flores: '#F0768E' })}
          {jan(t, 62, 164, 16, 22, { c: '#8A5F44', flores: '#F0768E' })}
          {/* vitrine */}
          {jan(t, 113, 176, 40, 34, { c: '#8A5F44', g: [3, 1], v: '#F9E2B0' })}
          {varios(3, (i) => <g>{ret(117 + i * 12, 200, 10, 2, '#8A5F44')}<path d={`M${118 + i * 12} 200 c0 -6 8 -6 8 0Z`} fill={i % 2 ? '#C98A50' : '#E0A860'} /></g>)}
          {porta(168, B, 20, 42, '#4F8F86', { vidro: true, m: '#8A5F44' })}
          {toldo(108, 166, 88, '#E0705A', 9)}
          {/* plaquinha de pão */}
          {risco('M198 150 H214', '#5D4A44', 2.4)}{ret(203, 151, 20, 15, '#8A5F44', 3)}
          <path d="M206 161 c0 -7 14 -7 14 0 c0 2 -14 2 -14 0Z M210 156 l2 3 M214 155.6 l2 3" fill="#F2C077" stroke="#C98A50" strokeWidth="1" />
        </g>
        {fumaca(74, 96)}
        {/* mesinha de café e bicicleta */}
        <g transform="translate(258 238)">
          <path d="M-30 -46 H32 L20 -62 Q1 -70 -18 -62Z" fill="#5FA3A0" /><path d="M10 -46 H32 L20 -62 Q12 -66 2 -66.6Z" fill="#4B8B88" />{varios(4, (i) => <path d={`M${-30 + i * 15.5} -46 q7.7 7 15.5 0Z`} fill={i % 2 ? '#FFFFFF' : '#74B8B4'} />)}
          {ret(-0.6, -48, 3, 46, '#8A5F44')}{bola(1, -20, 19, '#FFFFFF', 4)}{bola(1, -18.4, 18, '#D9CFC1', 3.6)}{bola(1, -20, 19, '#FFFFFF', 4)}
          <path d="M-9 -22 v-6 h7 v6Z M-2 -27 q4 0 0 4" fill="#E0705A" stroke="#E0705A" strokeWidth="1.2" />{ret(-9, -2, 21, 3, '#8A5F44', 1.5)}
        </g>
        <g transform="translate(334 236)">
          <circle cx="-22" cy="-13" r="12" fill="none" stroke="#5D4A6E" strokeWidth="2.6" /><circle cx="22" cy="-13" r="12" fill="none" stroke="#5D4A6E" strokeWidth="2.6" />
          <path d="M-22 -13 L-8 -32 L14 -32 L22 -13 M-8 -32 L2 -13 L14 -32 M-22 -13 H2" stroke="#F0768E" strokeWidth="3.4" fill="none" strokeLinejoin="round" /><path d="M14 -32 L12 -41 H20 M-8 -32 L-10 -37 M-15 -38 H-5" stroke="#5D4A6E" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M17 -40 h15 l-2.4 10 h-10Z" fill="#C9925F" />{varios(3, (i) => florzinha(20 + i * 4.6, -38, ['#FFFFFF', '#FFD45E', '#F7A8BC'][i], 0.9, 3))}
        </g>
        {poste(t, 432, 230, 74)}
        {varal(t, [198, 128], [304, 150], 14, 8, ['#FFE28A', '#FFFFFF'])}
        {vaso(18, 228, 0.8, '#C98268', buxo('#6BA85F'))}
        {banco(-60, 232, 0.95)}
        {barril(-96, 232, 0.8)}
        {/* pedras do calçamento */}
        {varios(5, (l) => varios(20, (i) => acaso(l * 31 + i) > 0.42 ? ret(-196 + i * 41 + (l % 2) * 20 + acaso(l + i * 3) * 8, 238 + l * 13, 20 + acaso(i + l) * 8, 6.4, (i + l) % 3 ? '#CDB88E' : '#E8DAB8', 3) : null))}
      </>
    );
  },
};

// ---------- 4. Floresta: casa na árvore, ponte de corda e riacho ----------
const tronco = (x: number, y: number, w: number, h: number, c: string) => (
  <g>
    <path d={`M${x - w * 0.95} ${y} C${x - w * 0.5} ${y - 12} ${x - w * 0.5} ${y - h * 0.5} ${x - w * 0.42} ${y - h} H${x + w * 0.42} C${x + w * 0.5} ${y - h * 0.5} ${x + w * 0.5} ${y - 12} ${x + w} ${y} Q${x + w * 0.3} ${y - 6} ${x} ${y} Q${x - w * 0.4} ${y - 6} ${x - w * 0.95} ${y}Z`} fill={c} />
    <path d={`M${x + w * 0.1} ${y - h} H${x + w * 0.42} C${x + w * 0.5} ${y - h * 0.5} ${x + w * 0.5} ${y - 12} ${x + w} ${y} Q${x + w * 0.5} ${y - 5} ${x + w * 0.3} ${y - 3} C${x + w * 0.16} ${y - h * 0.3} ${x + w * 0.2} ${y - h * 0.7} ${x + w * 0.1} ${y - h}Z`} fill={dk(c, 0.14)} />
    <path d={`M${x - w * 0.2} ${y - h * 0.2} v-${h * 0.16} M${x - w * 0.02} ${y - h * 0.42} v-${h * 0.14} M${x - w * 0.26} ${y - h * 0.62} v-${h * 0.12}`} stroke={dk(c, 0.2)} strokeWidth="2.4" strokeLinecap="round" />
  </g>
);
const cogumelo = (x: number, y: number, s: number, c = '#E0564E') => (
  <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="cogumelo">
    <path d="M-5 0 C-4 -6 -4 -10 -5 -15 H5 C4 -10 4 -6 5 0Z" fill="#FBEFD9" /><path d="M1 0 C1 -6 1 -10 1 -15 H5 C4 -10 4 -6 5 0Z" fill="#E6D3B4" />
    <path d="M-16 -13 C-16 -30 16 -30 16 -13 Q0 -8 -16 -13Z" fill={c} /><path d="M4 -10.6 C8 -16 8 -24 4 -25.4 C12 -23 16 -19 16 -13 Q10 -11 4 -10.6Z" fill={dk(c, 0.14)} />
    <circle cx="-7" cy="-18" r="2.8" fill="#FFFFFF" /><circle cx="2" cy="-22" r="2.2" fill="#FFFFFF" /><circle cx="8" cy="-16" r="2.2" fill="#FFFFFF" />
  </g>
);
const samambaia = (x: number, y: number, s: number, c: string) => <g transform={`translate(${x} ${y}) scale(${s})`}>{[-64, -36, -10, 16, 42, 68].map((a, i) => <path key={a} transform={`rotate(${a})`} d="M0 0 C-5 -10 -5 -22 0 -31 C5 -22 5 -10 0 0Z" fill={i % 2 ? c : lt(c, 0.14)} />)}</g>;
/** Copa grande: a massa de folhas com a borda recortada em gominhos. */
const copa = (p: P[], c: string) => (
  <g>
    <path d={curva(p)} fill={c} />
    {p.flatMap(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; const n = Math.max(1, Math.round(Math.hypot(a - x, b - y) / 24)); return Array.from({ length: n }, (_, j) => <circle key={`${i}-${j}`} cx={x + ((a - x) * j) / n} cy={y + ((b - y) * j) / n} r={11 + acaso(i * 5 + j) * 5} fill={c} />); })}
  </g>
);
const floresta: ArenaLook = {
  ceu: ['#86D3EE', '#D8F1DF'],
  sol: [244, 34],
  chao: '#6E9C58',
  ambient: 'folhas',
  draw: (t) => {
    halo(t, 246, 158, 7);
    halo(t, 62, 172, 6);
    return (
      <>
        {/* mata ao longe */}
        {moita(-200, 230, 260, 130, '#BFE0C2', 4)}{moita(40, 230, 260, 112, '#BFE0C2', 9)}{moita(280, 230, 330, 134, '#BFE0C2', 2)}
        {varios(12, (i) => { const x = -190 + i * 68 + acaso(i) * 22; return ret(x, 96, 9 + acaso(i + 5) * 7, 130, '#A6CFAE'); })}
        {moita(-200, 230, 200, 74, '#93C496', 5)}{moita(180, 230, 200, 66, '#93C496', 8)}{moita(400, 230, 210, 80, '#93C496', 1)}
        {pinheiro(-120, 226, 1.35, '#5F9A6C')}{pinheiro(-172, 228, 1.1, '#6FA878')}{pinheiro(212, 224, 1.0, '#6FA878')}{pinheiro(430, 226, 1.3, '#5F9A6C')}{pinheiro(484, 228, 1.05, '#6FA878')}{pinheiro(566, 226, 1.35, '#5F9A6C')}
        {chao('#6E9C58', B - 2)}
        {/* árvore da direita (segura a ponte) */}
        {tronco(344, 230, 30, 160, '#8A6248')}
        {copa([[276, 96], [282, 72], [312, 54], [350, 46], [398, 56], [424, 78], [420, 102], [386, 112], [344, 107], [306, 112]], '#4B8052')}
        {copa([[288, 90], [300, 70], [332, 61], [366, 70], [372, 90], [338, 99], [308, 101]], '#5F9A5E')}
        {/* ponte de corda */}
        <path d="M176 166 Q256 196 330 164" stroke="#B98F5E" strokeWidth="2" fill="none" /><path d="M176 146 Q256 178 330 144" stroke="#B98F5E" strokeWidth="2" fill="none" />
        {varios(14, (i) => { const s = (i + 0.5) / 14; const x = 176 + s * 154; const y = (1 - s) ** 2 * 166 + 2 * s * (1 - s) * 197 + s * s * 164; return <>{ret(x - 4.4, y - 1.6, 8.8, 4.2, i % 2 ? '#C9925F' : '#B9814F', 1)}{i % 2 === 0 && risco(`M${x} ${y} V${y - 20}`, '#B98F5E', 1.4)}</>; })}
        <g transform="translate(246 152)">{risco('M0 26 V-2', '#8A5F44', 2)}{ret(-5, -2, 10, 13, '#F9D774', 2)}{ret(-6, -4, 12, 3.4, '#5D4A44', 1)}{ret(-6, 10, 12, 3, '#5D4A44', 1)}</g>
        {/* casa na árvore */}
        <g data-tap="casa">
          {tronco(108, 232, 46, 160, '#8A6248')}
          <path d="M92 118 L46 96 M126 112 L172 88" stroke="#8A6248" strokeWidth="14" strokeLinecap="round" />
          {copa([[-4, 100], [2, 72], [40, 48], [100, 37], [166, 44], [208, 68], [210, 97], [172, 106], [110, 100], [48, 109]], '#4B8052')}
          {copa([[8, 93], [22, 68], [66, 51], [116, 54], [138, 75], [118, 94], [60, 102]], '#5F9A5E')}
          {copa([[30, 84], [46, 66], [78, 60], [98, 74], [84, 88], [50, 93]], '#74AE6C')}
          {/* deque com apoios */}
          <path d="M44 178 L96 214 M176 178 L122 214" stroke="#A8744C" strokeWidth="6" strokeLinecap="round" />
          {casa({ x: 48, y: 170, w: 58, g: 56, h: 34, r: 34, parede: '#D9A468', telha: '#8C5B47', moldura: '#F4E3C2', tex: 'tabua', linhas: 5, beiral: 6 })}
          {jan(t, 60, 145, 14, 14, { c: '#F4E3C2', flores: '#F0768E' })}
          {jan(t, 84, 145, 14, 14, { c: '#F4E3C2', flores: '#F0768E' })}
          {porta(126, 170, 16, 27, '#6B8E5A', { arco: true, m: '#F4E3C2' })}
          {jan(t, 128, 119, 12, 12, { redonda: true, c: '#F4E3C2' })}
          {ret(36, 170, 148, 8, '#C9925F', 1)}{ret(36, 176, 148, 3.4, '#A8744C', 1)}
          {varios(4, (i) => ret(38 + i * 10, 153, 2.6, 18, '#C9925F'))}{ret(35, 152, 40 - 4, 3, '#DDB07A', 1)}{varios(2, (i) => ret(170 + i * 10, 153, 2.6, 18, '#C9925F'))}{ret(166, 152, 18, 3, '#DDB07A', 1)}
          {/* escada de corda */}
          {risco('M152 178 V228 M166 178 V228', '#E4CFA2', 2)}{varios(6, (i) => ret(150, 184 + i * 8, 18, 3, '#C9925F', 1.4))}
          {/* lanterna */}
          {risco('M62 179 v5', '#5D4A44', 1.6)}{ret(57.5, 184, 9, 11, '#F9D774', 2)}{ret(56.5, 182.4, 11, 3, '#5D4A44', 1)}
        </g>
        {/* riacho e pontezinha */}
        <g data-tap="agua">
          <path d="M600 246 C540 232 480 238 420 246 C360 254 340 262 330 300 H440 C440 280 470 272 520 272 C560 272 584 270 600 268Z" fill="#7FC4D9" />
          <path d="M600 252 C540 240 480 246 430 254 M372 280 C380 268 400 262 420 260 M470 262 q14 -3 26 0" stroke="#B9E4EE" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>
        {pedra(338, 262, 1)}{pedra(452, 278, 1.1)}{pedra(326, 276, 0.7)}
        {cogumelo(26, 244, 0.95)}{cogumelo(42, 250, 0.62, '#E89A4E')}{cogumelo(300, 240, 0.8)}{cogumelo(-60, 250, 1.1)}
        {samambaia(6, 238, 1, '#4F8A55')}{samambaia(210, 234, 0.72, '#4F8A55')}{samambaia(388, 240, 0.9, '#4F8A55')}{samambaia(-110, 244, 1.1, '#4F8A55')}
        <g transform="translate(-170 250)">{ret(0, -18, 66, 18, '#8A6248', 8)}{bola(64, -9, 7, '#DDB07A', 9)}{bola(64, -9, 4, '#C9925F', 5.4)}{bola(64, -9, 1.6, '#DDB07A', 2.4)}{org([[8, -18], [14, -24], [26, -23], [34, -18], [22, -15]], '#6FAE62')}</g>
        {tufo(96, 268, '#557F45')}{tufo(286, 272, '#557F45')}{tufo(-20, 276, '#557F45')}{florzinha(76, 282, '#FFFFFF')}{florzinha(256, 288, '#FFD45E')}
      </>
    );
  },
};

// ---------- 5. Praia: bangalô de palha sobre estacas, quiosque e coqueiros ----------
const coqueiro = (x: number, y: number, s: number, lado = 1) => (
  <g transform={`translate(${x} ${y}) scale(${s * lado} ${s})`} className="tree-sway" data-tap="arvore">
    <path d="M-6 2 C-2 -34 6 -62 22 -96 L30 -93 C16 -60 10 -32 8 2Z" fill="#B98A5E" /><path d="M2 2 C4 -32 12 -60 26 -95 L30 -93 C16 -60 10 -32 8 2Z" fill="#9C7049" />
    {varios(7, (i) => risco(`M${-3 + i * 3.1} ${-10 - i * 12} l9 1.6`, '#8A6040', 1.8))}
    {([[-150, '#3F8E63'], [-118, '#56A872'], [-30, '#3F8E63'], [-62, '#56A872'], [-178, '#56A872'], [2, '#4B9B6A'], [28, '#3F8E63']] as [number, string][]).map(([a, c], i) => <path key={i} transform={`translate(27 -96) rotate(${a})`} d="M0 0 C14 -13 36 -13 50 6 C44 3 42 5 40 7 C37 3 34 3 31 5 C28 1 24 1 21 3 C17 0 8 0 0 0Z" fill={c} />)}
    <circle cx="23" cy="-90" r="4.6" fill="#7A5743" /><circle cx="31" cy="-89" r="4.6" fill="#8A6450" />
  </g>
);
const tropical: ArenaLook = {
  ceu: ['#6CCBFA', '#C4ECFB'],
  sol: [336, 46],
  chao: '#EBD6A2',
  aba: '#93692F',
  ambient: 'ondas',
  draw: (t) => {
    halo(t, 182, 170, 6);
    return (
      <>
        {nuvem(210, 60, 0.9)}{nuvem(-70, 56, 1.1)}{nuvem(476, 66, 1.1)}
        {ret(-200, 150, 800, 90, '#5FB7D6')}
        {morro([[210, 152], [240, 132], [272, 118], [300, 128], [330, 116], [366, 138], [392, 152]], '#7DB99A', 152)}
        {morro([[250, 152], [276, 138], [306, 140], [338, 134], [360, 152]], '#68A888', 152)}
        {morro([[-190, 152], [-150, 130], [-110, 136], [-70, 152]], '#8CC4A6', 152)}
        {ret(-200, 168, 800, 70, '#4EA8CC')}{ret(-200, 190, 800, 50, '#6CC3D9')}
        {varios(16, (i) => risco(`M${-190 + i * 50 + acaso(i) * 20} ${160 + (i % 4) * 12} q7 -4 14 0 t14 0`, '#B9E8F2', 2, 0.8))}
        {/* barquinho */}
        <g className="float-bob"><g transform="translate(238 172) scale(0.92)"><path d="M-20 0 H22 L15 11 H-13Z" fill="#E0705A" /><path d="M4 0 H22 L15 11 H2Z" fill="#C45946" />{ret(-1, -40, 2.4, 40, '#8A5F44')}<path d="M2.6 -38 L20 -6 H2.6Z" fill="#FFFFFF" /><path d="M-2.4 -32 L-16 -6 H-2.4Z" fill="#FBE3A8" /></g></g>
        {/* areia */}
        <path d="M-200 214 C-120 206 -30 212 60 216 S230 208 330 214 S520 208 600 214 V300 H-200Z" fill="#D7F1EE" /><path d="M-200 220 C-120 211 -30 217 60 221 S230 213 330 219 S520 213 600 219 V300 H-200Z" fill="#EBD6A2" />
        {coqueiro(-20, 230, 1.12)}{coqueiro(392, 232, 1.16, -1)}{coqueiro(-150, 230, 1.0, -1)}{coqueiro(560, 230, 1.05)}
        {/* bangalô */}
        <g data-tap="casa">
          {cada([36, 66, 96, 126, 156, 184], (x, i) => ret(x, 196, 6, i % 2 ? 34 : 28, i % 2 ? '#A8744C' : '#8E6041', 1))}
          <path d="M42 200 L66 222 M132 200 L156 222" stroke="#8E6041" strokeWidth="3" />
          {casa({ x: 34, y: 192, w: 78, g: 68, h: 38, r: 50, parede: '#F0CF94', telha: '#C99A55', moldura: '#8E6041', tex: 'tabua', tipo: 'palha', linhas: 7, beiral: 11 })}
          {jan(t, 48, 163, 17, 16, { c: '#FFFFFF', veneziana: '#4FA39A' })}{jan(t, 86, 163, 13, 16, { c: '#FFFFFF' })}
          {porta(136, 192, 18, 31, '#4FA39A', { m: '#FFFFFF' })}
          {jan(t, 139, 137, 12, 12, { redonda: true, c: '#8E6041' })}
          {ret(24, 190, 178, 8, '#D3A06A', 1)}{ret(24, 196, 178, 3.6, '#A8744C', 1)}
          {varios(5, (i) => ret(166 + i * 8, 173, 2.4, 18, '#D3A06A'))}{ret(163, 171, 39, 3.4, '#E4BD8C', 1)}
          {/* escadinha */}
          {risco('M188 198 L206 232 M200 198 L218 232', '#A8744C', 3)}{varios(4, (i) => ret(190.6 + i * 4.4, 204 + i * 7.4, 13, 3, '#E4BD8C', 1))}
        </g>
        {/* quiosque de coco */}
        <g>
          {ret(284, 164, 4, 62, '#8E6041')}{ret(344, 164, 4, 62, '#8E6041')}
          {ret(278, 196, 76, 5, '#E4BD8C', 1)}{ret(282, 201, 68, 27, '#5FB3AA')}{ret(330, 201, 20, 27, '#4C9A92')}{varios(4, (i) => ret(284 + i * 17, 201, 8, 27, '#FFFFFF', 0, 0.35))}
          <path d="M266 168 Q316 176 366 168 L330 138 H302Z" fill="#D7AA63" /><path d="M336 172 Q352 171 366 168 L330 138 H322Z" fill="#B98A4A" />
          {varios(12, (i) => <path d={`M${267 + i * 8.2} 168 l4 8 l4 -7Z`} fill={i > 7 ? '#B98A4A' : '#D7AA63'} />)}
          <path d="M290 152 H342 M282 160 H350" stroke="#B98A4A" strokeWidth="1.8" opacity="0.7" />
          <circle cx="298" cy="190" r="6" fill="#7DB365" />{risco('M298 185 l5 -9', '#F0768E', 1.8)}{ret(316, 184, 7, 12, '#FFB35C', 1.6)}{risco('M320 184 l3 -8', '#FFFFFF', 1.6)}<path d="M330 196 h12 l-2 -6 h-8Z" fill="#E0705A" />
        </g>
        {/* pranchas e bola */}
        <g transform="translate(104 2)">
        <path d="M246 238 C236 214 238 184 248 168 C258 184 260 214 250 238Z" fill="#F0768E" /><path d="M248 168 C258 184 260 214 250 238 H248Z" fill="#D9607A" />{risco('M248 172 V236', '#FFFFFF', 2)}
        <path d="M264 240 C256 220 258 194 266 180 C274 194 276 220 268 240Z" fill="#FFD45E" /><path d="M266 180 C274 194 276 220 268 240 H266Z" fill="#E8B940" />
        </g>
        <g data-tap="bola" transform="translate(66 252)"><circle r="11" fill="#FFFFFF" /><path d="M0 0 L-3 -10.6 A11 11 0 0 1 8 -7.6Z" fill="#E0564E" /><path d="M0 0 L10.6 3 A11 11 0 0 1 1 11Z" fill="#4FA0D0" /><path d="M0 0 L-8 7.6 A11 11 0 0 1 -10.6 -3Z" fill="#FFD45E" /></g>
        {/* guarda-sol e cadeira (lado) */}
        <g transform="translate(470 240)">{ret(-1.6, -66, 3.4, 66, '#FFFFFF')}<path d="M-40 -58 C-34 -88 34 -88 40 -58Z" fill="#E0564E" /><path d="M-18 -58 C-14 -84 14 -84 18 -58Z" fill="#FFFFFF" /><path d="M18 -58 C16 -74 10 -80 6 -80 C28 -78 38 -70 40 -58Z" fill="#C94640" /><path d="M8 -4 L50 -14 L62 -34" stroke="#8E6041" strokeWidth="3.4" fill="none" strokeLinecap="round" /><path d="M12 -8 L48 -17 L60 -38" stroke="#5FB3AA" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M22 -8 L14 2 M44 -14 L52 2" stroke="#8E6041" strokeWidth="3" strokeLinecap="round" /></g>
        <g transform="translate(-86 246)" data-tap="bicho"><ellipse rx="13" ry="8" cy="-8" fill="#E0644E" /><path d="M-12 -10 L-20 -18 M12 -10 L20 -18 M-9 -3 L-16 2 M9 -3 L16 2 M-4 -1 L-7 4 M4 -1 L7 4" stroke="#C45038" strokeWidth="2.4" strokeLinecap="round" /><circle cx="-21" cy="-20" r="4" fill="#E0644E" /><circle cx="21" cy="-20" r="4" fill="#E0644E" /><circle cx="-4" cy="-15" r="2" fill="#3A2A30" /><circle cx="4" cy="-15" r="2" fill="#3A2A30" /></g>
        {varios(18, (i) => ret(-180 + ((i * 97) % 770), 240 + ((i * 41) % 56), 6 + (i % 3) * 4, 2.2, i % 2 ? '#DCC48A' : '#F6E8C2', 1.1))}
        <path transform="translate(336 258) rotate(14)" d="M0 -9 L2.6 -3 L9 -3 L4 1 L6 8 L0 4 L-6 8 L-4 1 L-9 -3 L-2.6 -3Z" fill="#F09A6A" stroke="#F09A6A" strokeWidth="2.4" strokeLinejoin="round" />
      </>
    );
  },
};

// ---------- 6. Neve: chalé de base de pedra, bondinho e pista ----------
const bondinho = (x: number, y: number, c: string) => (
  <g transform={`translate(${x} ${y})`}>{ret(-1.2, 0, 2.4, 10, '#5D6478')}{ret(-5, -2, 10, 3.6, '#5D6478', 1.4)}<path d="M-14 14 Q-14 9 -9 9 H9 Q14 9 14 14 V29 Q14 34 9 34 H-9 Q-14 34 -14 29Z" fill={c} /><path d="M5 9 H9 Q14 9 14 14 V29 Q14 34 9 34 H5Z" fill={dk(c, 0.15)} />{ret(-11, 13, 14, 10, '#CFEAF5', 1.6)}{ret(5.6, 13, 6, 10, '#A9CCDD', 1.6)}</g>
);
const neve: ArenaLook = {
  ceu: ['#7CC4EE', '#DCF0FA'],
  sol: [60, 48],
  chao: '#F1F7FC',
  aba: '#4F739C',
  ambient: 'neve',
  draw: (t) => {
    halo(t, 150, 168, 7);
    return (
      <>
        {montanha(120, 210, 260, 166, '#A9C6E0', '#FFFFFF')}
        {montanha(-190, 210, 290, 150, '#A9C6E0', '#FFFFFF')}
        {montanha(330, 210, 290, 158, '#A9C6E0', '#FFFFFF')}
        {montanha(-20, 210, 220, 110, '#BDD5E9', '#FFFFFF')}
        {montanha(260, 210, 200, 104, '#BDD5E9', '#FFFFFF')}
        {morro([[-200, 188], [-60, 174], [80, 190], [220, 172], [360, 186], [480, 170], [600, 184]], '#DCE9F5')}
        {varios(26, (i) => pinheiro(-196 + i * 31 + acaso(i) * 10, 204 + acaso(i + 4) * 5, 0.36 + acaso(i + 7) * 0.14, '#7FA9A6'))}
        {/* bondinho */}
        {ret(306, 104, 6, 116, '#7F88A0')}{ret(298, 102, 22, 5, '#5D6478', 1.4)}
        {risco('M-200 70 Q80 116 309 104 Q460 92 600 40', '#5D6478', 1.8)}
        {bondinho(232, 108, '#E0564E')}{bondinho(396, 96.5, '#FFD45E')}{bondinho(-70, 91, '#4FA0D0')}
        {pinheiro(-130, 226, 1.2, '#4F8A76', true)}{pinheiro(-176, 228, 0.95, '#5E9A84', true)}{pinheiro(226, 224, 0.92, '#5E9A84', true)}{pinheiro(368, 228, 1.3, '#4F8A76', true)}{pinheiro(424, 226, 1.0, '#5E9A84', true)}{pinheiro(556, 228, 1.3, '#4F8A76', true)}
        <path d="M-200 216 C-120 208 -20 220 60 216 S240 212 330 218 S520 210 600 216 V300 H-200Z" fill="#F1F7FC" />
        <path d="M-200 262 C-90 246 20 274 140 262 S390 252 600 268 V300 H-200Z" fill="#E1ECF7" />
        <g data-tap="casa">
          {chamine(66, 138, 30, '#A79A92')}{ret(63, 101, 19, 5, '#FFFFFF', 2.4)}
          {casa({ x: 14, w: 92, g: 92, h: 58, r: 46, parede: '#B77B4E', telha: '#7C4F3C', moldura: '#6B4434', tex: 'tronco', tipo: 'neve', linhas: 5, beiral: 11, base: [20, '#B9B2AE'] })}
          {jan(t, 26, 172, 16, 18, { c: '#FFF4E0', veneziana: '#C9503F' })}{jan(t, 70, 172, 16, 18, { c: '#FFF4E0', veneziana: '#C9503F' })}
          {/* sacada */}
          {jan(t, 143, 138, 18, 20, { c: '#FFF4E0', g: [2, 1] })}
          {ret(116, 170, 72, 5, '#8C5B40', 1)}{varios(10, (i) => ret(118 + i * 7.3, 156, 3, 15, '#D39A66'))}{ret(115, 154, 74, 3.8, '#E4B684', 1)}
          {varios(8, (i) => bola(120 + i * 9, 154 - (i % 2) * 2, 3.8, i % 2 ? '#C9503F' : '#5E9A6C'))}
          {jan(t, 114, 184, 18, 18, { c: '#FFF4E0' })}{porta(146, B, 20, 34, '#C9503F', { arco: true, m: '#FFF4E0' })}{jan(t, 176, 186, 13, 16, { c: '#FFF4E0', g: [1, 2] })}
          <circle cx="156" cy="202" r="5.4" fill="none" stroke="#5E9A6C" strokeWidth="3" /><circle cx="156" cy="207" r="1.8" fill="#FFD45E" />
        </g>
        {fumaca(72, 94)}
        <path d="M10 224 q14 -9 30 -2 q16 -8 34 0 q18 -7 34 1Z" fill="#FFFFFF" />
        {/* boneco de neve */}
        <g data-tap="boneco" transform="translate(286 242)">
          <circle cy="-15" r="17" fill="#FFFFFF" /><path d="M6 -30.8 A17 17 0 0 1 6 0.8 A24 24 0 0 0 6 -30.8Z" fill="#D6E4F2" /><circle cy="-42" r="12.6" fill="#FFFFFF" /><path d="M5 -53.6 A12.6 12.6 0 0 1 5 -30.4 A17 17 0 0 0 5 -53.6Z" fill="#D6E4F2" />
          <path d="M-13 -33 Q0 -26 13 -33 L12 -28 Q0 -21 -12 -28Z M6 -28 L13 -12 L7 -11 L2 -26Z" fill="#E0564E" /><circle cx="-4.4" cy="-44" r="1.7" fill="#3A3246" /><circle cx="4" cy="-44" r="1.7" fill="#3A3246" /><path d="M-1 -41 L10 -39 L-1 -37.6Z" fill="#F09A4E" />
          {ret(-11, -56, 22, 3.6, '#4A5C78', 1.6)}{ret(-7.4, -68, 14.8, 13, '#4A5C78', 1.4)}{ret(-7.4, -59.6, 14.8, 3.4, '#E0564E')}<path d="M-15 -18 L-28 -30 M-23 -25.6 l-6 1 M15 -18 L27 -27" stroke="#8A5F44" strokeWidth="2.4" strokeLinecap="round" />
        </g>
        {/* esquis e trenó */}
        <g transform="translate(250 236)">{risco('M-5 0 L-1 -56 M5 0 L4 -54', '#4FA0D0', 4)}{risco('M-1 -56 q0 -6 4 -7 M4 -54 q1 -6 5 -6', '#4FA0D0', 4)}{risco('M-13 0 L-9 -44 M14 0 L12 -42', '#5D6478', 2)}{bola(-13, -4, 3.4, '#E0564E', 1.4)}{bola(14, -4, 3.4, '#E0564E', 1.4)}</g>
        <g transform="translate(338 262)"><path d="M-30 0 H20 C32 0 32 -13 22 -13" stroke="#8C5B40" strokeWidth="3.4" fill="none" strokeLinecap="round" /><path d="M-22 -1 V-9 M8 -1 V-9" stroke="#8C5B40" strokeWidth="3" />{ret(-32, -14, 50, 4.4, '#E0564E', 1.8)}{ret(-32, -19, 50, 4, '#F07A6A', 1.8)}</g>
        <g transform="translate(500 236)">{ret(-2, -40, 4, 40, '#8C5B40')}{pol([[-22, -44], [18, -44], [26, -37], [18, -30], [-22, -30]], '#D39A66')}{pol([[22, -28], [-14, -28], [-22, -21.5], [-14, -15], [22, -15]], '#C18754')}<path d="M-15 -37 h22 M-8 -21.4 h22" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" /></g>
        {varios(12, (i) => bola(-190 + ((i * 131) % 780), 246 + ((i * 29) % 48), 10 + (i % 3) * 6, '#FFFFFF', 2.4))}
      </>
    );
  },
};

// ---------- 7. Cidade: prédio de esquina com café, bonde e praça ----------
const predio = (t: Cena, x: number, w: number, h: number, d: number, c: string, k: number) => (
  <g>
    {bloco(x, B, w, h, d, c, lt(c, 0.3))}
    {varios(Math.floor((h - 18) / 17), (i) => <>{varios(Math.floor((w - 6) / 13), (j) => { const [a, b] = [x + 6 + j * 13, B - h + 10 + i * 17]; const acesa = t.night && acaso(i * 7 + j + k) > 0.45; if (acesa) t.luzes.push(<rect key={t.luzes.length} x={a} y={b} width="7.4" height="10" fill="#FFDF8C" opacity="0.92" />); return ret(a, b, 7.4, 10, '#8FB4CE', 0.6); })}{varios(Math.floor(d / 11), (j) => ret(x + w + 4 + j * 10, B - h + 10 + i * 17, 5, 10, '#7596B4', 0.6))}</>)}
  </g>
);
const cidade: ArenaLook = {
  ceu: ['#74CBF8', '#D3EDF8'],
  sol: [196, 42],
  chao: '#C9C4CE',
  aba: '#6A6385',
  ambient: 'cidade',
  draw: (t) => {
    halo(t, 112, 196, 9);
    return (
      <>
        {nuvem(320, 54, 0.9)}{nuvem(-110, 50, 1.1)}{nuvem(500, 46, 1)}
        {/* cidade ao longe */}
        {varios(22, (i) => ret(-200 + i * 37, 150 - acaso(i) * 66, 32, 90, i % 2 ? '#B4D6EA' : '#A5CCE4'))}
        {varios(4, (i) => <>{ret([-160, 60, 268, 452][i], [66, 58, 52, 62][i], 3, 34, '#A5CCE4')}</>)}
        {predio(t, -190, 52, 128, 16, '#E9B9A6', 1)}{predio(t, -108, 46, 104, 14, '#9FB8D6', 2)}
        {predio(t, 226, 44, 134, 14, '#A9BEDD', 3)}{predio(t, 296, 40, 98, 14, '#EBCB9A', 4)}{predio(t, 356, 48, 142, 16, '#D99C94', 5)}{predio(t, 432, 46, 108, 14, '#9FB8D6', 6)}{predio(t, 506, 54, 132, 16, '#C3B4DC', 7)}
        {/* caixa d'água no telhado */}
        <g>{ret(238, 72, 2.4, 14, '#6E5A6E')}{ret(256, 72, 2.4, 14, '#6E5A6E')}{ret(235, 54, 27, 20, '#B9814F', 1)}{ret(253, 54, 9, 20, '#99673D', 1)}<path d="M232 55 L248.5 42 L265 55Z" fill="#7C5B78" /></g>
        {moita(204, 226, 60, 22, '#6FA97A', 2)}{moita(412, 226, 90, 24, '#6FA97A', 5)}{moita(-40, 226, 44, 20, '#6FA97A', 5)}
        <path d="M-200 216 H600 V300 H-200Z" fill="#C9C4CE" />
        {/* prédio de esquina: apartamentos em cima, café embaixo */}
        <g data-tap="casa">
          {ret(20, 78, 110, B - 78, '#F6E3CB')}{ret(130, 78, 62, B - 78, '#DDBFA2')}
          {ret(14, 72, 118, 8, '#C9785F', 1)}{ret(131, 72, 67, 8, '#A95F4A', 1)}
          {varios(8, (i) => ret(18 + i * 14.4, 80, 6, 4, '#E4C7A6'))}
          {[0, 1].map((l) => (
            <g key={l}>
              {[30, 64, 98].map((x, j) => <g key={x}>{jan(t, x, 90 + l * 38, 18, 24, { c: '#FFFFFF', g: [2, 2] })}{j !== 1 && <g>{ret(x - 5, 112 + l * 38, 28, 3, '#6E7894', 0.6)}{varios(7, (i) => ret(x - 4 + i * 4.2, 103 + l * 38, 1.6, 10, '#6E7894'))}{ret(x - 5, 101.6 + l * 38, 28, 2, '#6E7894', 0.6)}{varios(4, (i) => bola(x + i * 6, 102 + l * 38 - (i % 2) * 2, 3.6, i % 2 ? '#8CC084' : '#6FA97A'))}{bola(x + 6, 99 + l * 38, 1.8, '#F0768E')}{bola(x + 16, 98 + l * 38, 1.8, '#F0768E')}</g>}</g>)}
              {[140, 166].map((x) => <g key={x}>{jan(t, x, 90 + l * 38, 15, 24, { c: '#F1DFCB', v: '#6F97AE' })}</g>)}
            </g>
          ))}
          {ret(20, 164, 110, 3.6, '#E4C7A6')}{ret(130, 164, 62, 3.6, '#C7A685')}
          {jan(t, 26, 178, 40, 34, { c: '#5D4A6E', g: [2, 1], v: '#F9E2B0', peitoril: false })}{porta(74, B, 20, 40, '#5D4A6E', { vidro: true, m: '#4A3A5A' })}{jan(t, 102, 178, 24, 34, { c: '#5D4A6E', g: [1, 1], v: '#F9E2B0', peitoril: false })}
          {jan(t, 138, 180, 46, 30, { c: '#5D4A6E', g: [3, 1], v: '#E8CB95', peitoril: false })}
          {toldo(20, 168, 110, '#5FA3A0', 11)}{toldo(130, 168, 62, '#4B8B88', 6)}
          {/* xícara do café na esquina */}
          <g transform="translate(130 156)">{bola(0, 0, 13, '#5D4A6E')}{bola(0, 0, 10.6, '#FFF3DD')}<path d="M-6 -3 h10 v4 a5 5 0 0 1 -10 0Z M4 -2 q5 0 0 5" fill="#C9785F" stroke="#C9785F" strokeWidth="1.4" /><path d="M-3 -6 q2 -2 0 -4 M1 -6 q2 -2 0 -4" stroke="#C9785F" strokeWidth="1.3" fill="none" strokeLinecap="round" /></g>
        </g>
        {/* rua */}
        <path d="M-200 236 H600 V240 H-200Z" fill="#AFA8B8" />
        <path d="M-200 240 H600 V286 H-200Z" fill="#7D7E96" />
        {varios(12, (i) => ret(-190 + i * 68, 261, 34, 3.6, '#E9E4EE', 1))}
        {varios(6, (i) => pol([[156 + i * 16, 242], [165 + i * 16, 242], [163 + i * 16.8, 285], [152 + i * 16.8, 285]], '#F1EDF4'))}
        <path d="M-200 286 H600 V300 H-200Z" fill="#C9C4CE" />
        {/* bonde */}
        <g transform="translate(272 258)" data-tap="bicho">
          {risco('M64 -66 L78 -84 M64 -66 L52 -82', '#5D4A6E', 2)}
          {ret(0, -62, 124, 52, '#E0564E', 7)}{ret(108, -62, 16, 52, '#C24640', 6)}{ret(0, -44, 124, 22, '#FFF3DD')}{ret(-3, -66, 130, 7, '#F9DDB0', 3)}
          {varios(5, (i) => { if (t.night) t.luzes.push(<rect key={t.luzes.length} x={279 + i * 20} y={216} width="15" height="17" rx="1.6" fill="#FFDF8C" opacity="0.9" />); return ret(7 + i * 20, -42, 15, 17, '#8FC3DB', 1.6); })}
          {ret(107, -42, 13, 30, '#7FB3CC', 1.6)}{ret(0, -16, 124, 6, '#8E3B3A', 2)}{ret(8, -21, 90, 2, '#F6CE5E')}
          {[22, 40, 84, 102].map((x) => <g key={x}>{bola(x, -8, 7, '#4A4258')}{bola(x, -8, 2.8, '#B9B4C4')}</g>)}{bola(121, -20, 3, '#FFE28A')}
        </g>
        {poste(t, 214, 234, 70)}
        {/* árvore na calçada e lixeira */}
        <g transform="translate(-30 234)">{ret(-3, -40, 6, 40, '#8A5F44')}{bola(0, -56, 23, '#6FA97A')}<path d="M8 -77.6 A23 23 0 0 1 8 -34.4 A32 32 0 0 0 8 -77.6Z" fill="#5A9067" />{ret(-16, -8, 32, 10, '#B9674F', 1)}</g>
        <g transform="translate(466 234)">{ret(-3, -40, 6, 40, '#8A5F44')}{bola(0, -56, 23, '#6FA97A')}<path d="M8 -77.6 A23 23 0 0 1 8 -34.4 A32 32 0 0 0 8 -77.6Z" fill="#5A9067" />{ret(-16, -8, 32, 10, '#B9674F', 1)}</g>
        {banco(-110, 236, 0.95)}{banco(516, 236, 0.95)}
        <g transform="translate(8 236)">{ret(-8, -24, 16, 24, '#5FA3A0', 2)}{ret(2, -24, 6, 24, '#4B8B88', 2)}{ret(-10, -28, 20, 5, '#74B8B4', 2)}</g>
      </>
    );
  },
};

export const TERRA: Record<string, ArenaLook> = { casinha, jardim, vila, floresta, tropical, neve, cidade };
export { coqueiro, tronco, cogumelo, samambaia, chao, chamine, toldo, fumaca, reta, caixote, torre };
