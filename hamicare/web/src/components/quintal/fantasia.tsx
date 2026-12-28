// Lugares de faz de conta: fundo do mar, sonhos, castelo, espaço, ilha celestial e a Lua. Regras do desenho em pecas.tsx.
import type { Lugar } from './tipo';
import { acaso, arvore, bola, dk, hera, lt, moita, montanha, org, pol, ret, risco, torre, varios, type P } from '../arenas/kit';
import { alga, balao, coral, cratera, cristal, estandarte, foguete, ilha, painel, peixe, rover } from '../arenas/fantasia';
import { osso } from '../arenas/terra';
import { arbusto, C, caminhoQ, chaoQ, colina, encosta, escala, florChao, gomos, H, janQ, lago, lampiao, molduraArvore, nuvemQ, pedrona, pisadas, pisar, portaA, portaR, tufoQ } from './pecas';

const FRENTE: [number, number, number][] = [[46, 640, 1], [352, 598, 0.9], [40, 772, 1.05], [334, 752, 1]];
const estrela = (x: number, y: number, s: number, c: string, g = -8) => <path transform={`translate(${x} ${y}) scale(${s}) rotate(${g})`} data-tap="brilho" d="M0 -11 L3.2 -3.6 L11 -3.2 L5 1.8 L7 9.4 L0 5.2 L-7 9.4 L-5 1.8 L-11 -3.2 L-3.2 -3.6Z" fill={c} stroke={c} strokeWidth="4" strokeLinejoin="round" />;

// ---------- 8. Fundo do mar: a casa é um caracol gigante ----------
const mar: Lugar = {
  nome: 'Recife encantado',
  dica: 'A casa é um caracol gigante',
  ceu: ['#7FDDEA', '#2F8FC4'],
  fixo: true,
  chao: '#F0DCA6',
  clima: 'bolhas',
  draw: (t) => (
    <>
      {[20, 96, 176, 262, 350].map((x, i) => <path key={x} d={`M${x} -10 H${x + 34 + (i % 2) * 16} L${x - 40 + (i % 2) * 20} 380 H${x - 108}Z`} fill="#FFFFFF" opacity="0.13" />)}
      {/* baleia ao longe */}
      <g className="float-bob"><g transform="translate(-118 96)" data-tap="bicho"><path d="M236 74 C250 50 316 48 334 70 C342 66 350 56 350 48 C360 54 364 62 360 70 C370 68 376 72 378 78 C366 84 352 84 344 82 C328 100 252 104 236 74Z" fill="#57AFD4" /><path d="M238 78 C258 88 300 90 330 84 C312 102 254 102 238 78Z" fill="#86CBE4" /><circle cx="254" cy="72" r="2.6" fill="#2F2A44" /></g></g>
      {colina([[-20, 268], [40, 236], [90, 262], [140, 230], [200, 268], [260, 240], [420, 262]], '#4DA3CC')}
      {colina([[-20, 312], [60, 288], [130, 308], [200, 284], [280, 306], [420, 290]], '#3E93BC')}
      {[92, 124, 156, 184].map((x, i) => <g key={x}>{alga(x, 354, 74 + (i % 2) * 34, i % 2 ? '#3FA38F' : '#54B89E')}{alga(x + 13, 354, 50 + (i % 3) * 18, i % 2 ? '#54B89E' : '#3FA38F')}</g>)}
      {chaoQ('#F0DCA6')}{encosta('#E2C784')}{caminhoQ('#F8EBC8')}
      {/* caracol */}
      <g data-tap="casa">
        <path d="M424 404 H196 C186 380 194 350 212 330 C188 250 226 140 330 126 C380 120 424 146 440 180 V404Z" fill="#F59A93" />
        <path d="M424 404 H330 C372 380 396 330 392 262 C388 210 370 160 330 126 C380 120 424 146 440 180 V404Z" fill="#DE7C7C" />
        {([[238, 178, 26, 40, 40], [214, 238, 24, 44, 12], [214, 300, 22, 40, -12], [286, 142, 26, 36, 70]] as number[][]).map(([x, y, w, h, g], i) => <ellipse key={i} cx={x} cy={y} rx={w / 2} ry={h / 2} transform={`rotate(${g} ${x} ${y})`} fill="#FBC3B4" />)}
        <circle cx="332" cy="226" r="84" fill="#DE7C7C" /><circle cx="336" cy="222" r="80" fill="#F8B2A2" />
        <circle cx="344" cy="214" r="55" fill="#DE7C7C" /><circle cx="348" cy="211" r="51" fill="#FBC9B4" />
        <circle cx="356" cy="205" r="31" fill="#DE7C7C" /><circle cx="359" cy="203" r="27" fill="#FDE0CB" />
        <circle cx="364" cy="200" r="12" fill="#DE7C7C" /><circle cx="366" cy="199" r="9" fill="#F8B2A2" />
        <path d="M262 206 C268 176 292 156 318 150" stroke="#FFE3D6" strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M204 230 C212 188 240 160 268 148" stroke="#FFD2C6" strokeWidth="9" fill="none" strokeLinecap="round" />
      </g>
      {/* boca do caracol com a porta */}
      <path d="M186 404 C176 340 206 292 268 290 C330 288 362 340 352 404Z" fill="#DE7C7C" /><path d="M192 404 C184 344 212 300 268 298 C324 296 354 344 346 404Z" fill="#FFE9DA" />
      {portaR('q8', 270, C + 6, 47, '#4FB3C4', '#F9CBB6', { placa: '#F6CE8A' })}
      {janQ(t, 390, 316, 40, 40, { f: 'redonda', c: '#FFE9DA' })}
      {pisadas('#D9BE88')}
      {bola(212, 402, 20, '#E2C784', 8)}{coral(176, 412, 1.1, '#B88BE0')}{coral(380, 430, 1.7, '#F6A24E')}
      {/* ostra com pérola, no lugar do lago */}
      {org([[-40, 470], [-20, 430], [30, 416], [90, 424], [136, 444], [150, 470], [90, 492], [10, 498]], '#D9BE88')}
      <g transform="translate(102 474) scale(1.35)" data-tap="bau"><path d="M-36 -8 C-46 -44 -20 -56 0 -56 C20 -56 46 -44 36 -8Z" fill="#C99AE6" /><path d="M0 -55 V-10 M-14 -53 L-10 -10 M14 -53 L10 -10 M-27 -46 L-20 -10 M27 -46 L20 -10" stroke="#A97ACB" strokeWidth="3.4" /><path d="M-36 -10 C-30 -22 30 -22 36 -10 C30 0 -30 0 -36 -10Z" fill="#F9D3E6" />{bola(0, -16, 9.4, '#FFFFFF')}{bola(2.4, -14, 6.6, '#EDE4F6')}{bola(-3, -19, 2.8, '#FFFFFF')}<path d="M-38 -9 C-28 0 28 0 38 -9 C38 6 20 12 0 12 C-20 12 -38 6 -38 -9Z" fill="#D9AEF0" /><path d="M12 10.6 C28 8 38 2 38 -9 C33 -4 26 -2 18 -1Z" fill="#B88BE0" /></g>
      {/* recife da moldura */}
      {alga(24, 470, 380, '#2F8F80')}{alga(46, 452, 250, '#3FA38F')}{alga(-2, 480, 300, '#54B89E')}
      {coral(26, 486, 2.8, '#F0768E')}{pedrona(-2, 500, 1.5, '#7E8FB8')}{pedrona(40, 506, 0.8, '#93A3C8')}
      {peixe(150, 200, 1.3, '#FFD45E')}{peixe(178, 232, 0.9, '#FFD45E', 0.5)}{peixe(96, 330, 1.2, '#F58A6A', 1.4)}{peixe(116, 286, 0.8, '#B79CEB', 0.9)}
      {varios(5, (i) => bola(232 + (i % 2) * 12, 268 - i * 34, 5 + (i % 3) * 2, '#FFFFFF', undefined, 0.35))}
      {/* frente: ondinhas de areia, conchas e estrelas */}
      {([[70, 606], [330, 560], [186, 690], [340, 700], [60, 742], [230, 790]] as P[]).map(([x, y], i) => <path key={i} d={`M${x - 34} ${y} q12 -8 24 0 t24 0 t24 0`} stroke="#DEC488" strokeWidth="4.6" fill="none" strokeLinecap="round" />)}
      {coral(374, 640, 1.1, '#F0768E')}{coral(26, 690, 1.1, '#B88BE0')}
      {estrela(96, 660, 1.5, '#F58A6A')}{estrela(330, 794, 1.3, '#F0768E', 14)}
      <g transform="translate(300 632) scale(1.1)"><path d="M0 4 C-10 2 -17 -6 -15 -14 C-10 -20 10 -20 15 -14 C17 -6 10 2 0 4Z" fill="#FFFFFF" /><path d="M0 3 V-17 M-3 2 L-9 -16 M3 2 L9 -16" stroke="#E3D3E0" strokeWidth="2.2" strokeLinecap="round" /></g>
    </>
  ),
};

// ---------- 9. Sonhos: torre de nuvem com telhado de estrela ----------
const sonhos: Lugar = {
  nome: 'Nuvem dos sonhos',
  dica: 'Torre de nuvem, arco-íris e lago de estrelas',
  ceu: ['#A894F0', '#FFD9E6'],
  chao: '#FBDCEB',
  clima: 'brilhos',
  draw: (t) => (
    <>
      {['#F78FA8', '#FBBF85', '#FBE58E', '#9DDBAE', '#93C2F4', '#BFA6F2'].map((c, i) => <path key={c} d={`M${-46 + i * 13} 400 A${168 - i * 13} ${190 - i * 13} 0 0 1 ${290 - i * 13} 400`} stroke={c} strokeWidth="13.6" fill="none" />)}
      {nuvemQ(200, 116, 0.8, '#FFFFFF', 0.85)}{nuvemQ(134, 300, 0.9, '#FFF1F8', 0.95)}
      {balao(166, 214, 0.86, '#F78FA8', '#FFF1D6')}
      {moita(-30, 358, 200, 62, '#EFD6F6', 3)}{moita(120, 358, 170, 48, '#F6E2FA', 5)}
      {chaoQ('#FBDCEB')}{encosta('#F3C6E0')}{caminhoQ('#FFF0F6')}
      {/* torre */}
      <g data-tap="casa">
        <path d="M212 400 C214 330 222 270 218 214 H378 C376 270 388 330 392 400Z" fill="#FFF3FA" /><path d="M330 214 H378 C376 270 388 330 392 400 H338 C346 330 340 270 330 214Z" fill="#E6CFEE" />
        <path d="M198 226 C230 196 262 140 270 74 C274 46 300 28 326 34 C312 42 312 58 318 76 C330 136 364 196 398 226 C340 246 256 246 198 226Z" fill="#9C82E6" />
        <path d="M326 34 C312 42 312 58 318 76 C330 136 364 196 398 226 C374 234 352 238 330 240 C330 180 312 120 300 76 C296 54 306 38 326 34Z" fill="#7F66CC" />
        <path d="M250 158 C274 168 308 170 344 156 L352 172 C312 188 270 186 242 174Z" fill="#C3B0F6" /><path d="M264 110 C282 116 300 116 322 108 L327 122 C306 131 282 131 261 124Z" fill="#C3B0F6" />
        {([[238, 208], [286, 216], [338, 210], [376, 214], [292, 148 + 52]] as P[]).slice(0, 4).map(([x, y], i) => <g key={i}>{estrela(x, y, 0.7, '#FFE28A')}</g>)}
        <path d="M194 226 C250 252 346 252 402 226 L400 238 C346 262 250 262 196 238Z" fill="#FFFFFF" />
      </g>
      {risco('M326 36 V58', '#7F66CC', 2)}{estrela(327, 68, 1.5, '#FFD45E', 6)}
      <g data-tap="flor">{t.night && null}<path d="M352 300 C330 284 334 262 352 272 C370 262 374 284 352 300Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="12" strokeLinejoin="round" /><path d="M352 300 C330 284 334 262 352 272 C370 262 374 284 352 300Z" fill="#F78FA8" /></g>
      {janQ(t, 246, 288, 36, 46, { f: 'arco', c: '#F9C8DE', v: '#A9D3F6' })}
      {portaA('q9', 300, C + 4, 62, 104, '#F78FA8', '#C3B0F6', { olho: '#FFF3C4', placa: '#FFD98A' })}
      {/* nuvens abraçando a base */}
      {gomos([[206, 392, 22], [228, 400, 18], [186, 404, 16]], '#FFFFFF')}{gomos([[372, 388, 24], [398, 380, 30], [350, 400, 15], [420, 398, 26]], '#FFFFFF')}
      {pisadas('#FFE7A6')}
      {/* lago de estrelas */}
      <g transform="translate(8 30)">{lago('#7C6CD6', '#D9A8D4', { brilho: '#C9BDF8' })}{([[30, 444, 0.8], [78, 432, 0.6], [116, 450, 0.75], [58, 476, 0.6], [-4, 470, 0.5]] as number[][]).map(([x, y, s], i) => <g key={i} className="twinkle" style={{ animationDelay: `${i * 0.5}s` }}>{estrela(x, y, s, '#FFE28A')}</g>)}</g>
      {molduraArvore('#C6A8F2', '#B08AC4', { flor: '#FFE3F0' })}
      {([[118, 176], [168, 124], [80, 190]] as P[]).map(([x, y], i) => <g key={i} className="float-bob" style={{ animationDelay: `${i * 0.7}s` }}>{risco(`M${x} ${y - 40} V${y}`, '#FFF1D6', 2)}{estrela(x, y + 10, 1, '#FFE28A', 0)}</g>)}
      {/* pirulitos */}
      {([[378, 470, '#8FC3F0', 1.5], [352, 482, '#F78FA8', 1.15]] as [number, number, string, number][]).map(([x, y, c, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`} data-tap="brilho">{ret(-2, -38, 4, 38, '#FFFFFF', 2)}{bola(0, -48, 16, c)}<path d="M0 -48 c5 -5 10 2 4 7 c-8 6 -18 -3 -12 -13 c6 -8 20 -4 18 8" stroke="#FFFFFF" strokeWidth="3.4" fill="none" strokeLinecap="round" /></g>)}
      {arbusto(16, 440, 0.8, '#F0B9DA')}
      {FRENTE.map(([x, y, s], i) => <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M-34 0 C-36 -12 -22 -16 -16 -12 C-14 -26 8 -28 12 -14 C22 -18 34 -12 32 0Z" fill="#FFFFFF" opacity="0.9" />)}
      {estrela(368, 676, 1.6, '#FFE28A')}{estrela(80, 566, 1.3, '#FFE28A', 12)}{estrela(300, 820, 1.4, '#FFFFFF')}{estrela(84, 716, 1.2, '#FFFFFF', 10)}
    </>
  ),
};

// ---------- 10. Castelo: portão entre torres, fosso com cisne ----------
const P1 = '#EDE4F0';
const TE = '#7D6CC4';
const cisne = (x: number, y: number, s: number) => <g className="float-bob"><g transform={`translate(${x} ${y}) scale(${s})`} data-tap="bicho"><ellipse cy="3" rx="32" ry="5" fill="#FFFFFF" opacity="0.45" /><path d="M-28 -6 C-24 8 22 8 30 -14 C32 -20 30 -24 27 -25 C22 -16 12 -14 2 -14 C-8 -14 -16 -12 -18 -10 C-24 -20 -14 -30 -16 -42 C-18 -54 -34 -54 -36 -42 C-32 -46 -26 -44 -26 -38 C-26 -30 -34 -20 -28 -6Z" fill="#FFFFFF" /><path d="M-6 -8 C2 -14 18 -12 24 -16 C20 0 0 2 -6 -8Z" fill="#E3E6F2" /><path d="M-35 -45 L-44 -39 L-34 -39Z" fill="#F4953C" /><circle cx="-28" cy="-46" r="1.9" fill="#3A3146" /></g></g>;
const castelo: Lugar = {
  nome: 'Pátio do castelo',
  dica: 'Torres, bandeiras e um cisne no fosso',
  ceu: ['#5FBDF7', '#DCEBFC'],
  chao: '#A3CC72',
  clima: 'brilhos',
  draw: (t) => (
    <>
      {nuvemQ(178, 214, 0.7)}
      {montanha(20, 352, 180, 140, '#98C0E6', '#EDF6FD')}{montanha(120, 352, 160, 104, '#AACCEC', '#EDF6FD')}
      {colina([[-20, 330], [80, 308], [160, 326], [260, 306], [420, 322]], '#97CB86')}
      {moita(80, 354, 150, 46, '#67AC72', 3)}
      {chaoQ('#A3CC72')}{encosta('#88B957')}{caminhoQ('#EADBBB')}
      {/* torreão ao fundo */}
      {escala(t, 0, 0, 1.75, (e) => <>{torre(e, 150, 150, 46, 96, dk(P1, 0.07), TE, { cone: 52, bandeira: '#F0768E', jans: 1 })}</>)}
      <g data-tap="casa">
        {/* muro com o portão */}
        {ret(236, 214, 134, 182, P1)}{ret(236, 214, 134, 16, dk(P1, 0.12))}
        {varios(18, (i) => ret(240 + acaso(i) * 108, 236 + Math.round(acaso(i + 9) * 13) * 11, 19, 7, i % 3 ? dk(P1, 0.07) : '#FFFFFF', 2))}
        {ret(230, 204, 146, 13, '#FFFFFF', 2)}{varios(6, (i) => ret(232 + i * 25, 186, 16, 20, i > 4 ? dk(P1, 0.06) : '#FBF7FC', 2))}
      </g>
      {escala(t, 0, 0, 1.75, (e) => <>{torre(e, 108, 227, 34, 118, P1, TE, { cone: 52, bandeira: '#FFD45E', jans: 2 })}{torre(e, 208, 227, 40, 150, P1, TE, { cone: 58, jans: 3 })}</>)}
      {portaA('q10', 304, C + 4, 68, 112, '#A8744C', '#C9B6D6', { placa: false })}
      {risco('M276 340 H338 M276 366 H338', '#6E5A6E', 5)}{varios(4, (i) => <g>{bola(280 + i * 18, 340, 2.4, '#C9B6D6')}{bola(280 + i * 18, 366, 2.4, '#C9B6D6')}</g>)}
      {/* brasão com osso */}
      <g>{pol([[284, 232], [324, 232], [324, 262], [304, 276], [284, 262]], '#D95F7A')}{pol([[304, 232], [324, 232], [324, 262], [304, 276]], '#C44E69')}{osso(304, 250, 1.35, '#FFFFFF')}</g>
      {lampiao(t, 256, 306, '#5D4A6E', 1.1)}{lampiao(t, 354, 306, '#5D4A6E', 1.1)}
      {hera(204, 398, 104, 22, '#F7A8BC')}
      {pisar(304, 402, 46, '#D9CFE0')}{pisadas('#D9CFE0')}
      <g transform="translate(14 30)">{lago('#69BBE8', '#8A9A5E')}</g>{cisne(98, 474, 0.96)}{cisne(142, 456, 0.5)}
      {molduraArvore('#4FA35B', '#7E5A4C')}
      {escala(t, 190, 446, 1.55, () => estandarte(0, 0, 66, '#D95F7A'))}{escala(t, 370, 470, 1.6, () => estandarte(0, 0, 62, '#7D6CC4'))}
      {arbusto(14, 442, 0.84, '#5FA867', '#FFFFFF')}
      {/* escudo e alvo do torneio */}
      {FRENTE.map(([x, y, s]) => <g key={y}>{tufoQ(x, y, '#8CBC5C', s)}</g>)}
      {florChao(372, 664, '#F9A8BE', '#7DB04E')}{florChao(34, 562, '#FFFFFF', '#7DB04E', 0.9)}{florChao(28, 706, '#FFD45E', '#7DB04E')}{florChao(368, 806, '#FFFFFF', '#7DB04E')}
    </>
  ),
};

// ---------- 11. Espaço: domo de vidro com horta, cristais e poça brilhante ----------
const poca = (c: string, borda: string, x = 14, y = 34) => (
  <g transform={`translate(${x} ${y})`} data-tap="agua">
    <ellipse cx="66" cy="446" rx="104" ry="46" fill={borda} /><ellipse cx="66" cy="440" rx="104" ry="44" fill={lt(borda, 0.22)} /><ellipse cx="66" cy="445" rx="84" ry="32" fill={dk(borda, 0.2)} />
    <ellipse cx="66" cy="450" rx="78" ry="26" fill={c} /><ellipse cx="60" cy="455" rx="56" ry="16" fill={lt(c, 0.3)} />{risco('M20 446 H50 M96 452 H118 M56 462 H84', '#FFFFFF', 3.4, 0.8)}
  </g>
);
const cristalao = (x: number, y: number, s: number, c: string, g = 0) => <g transform={`translate(${x} ${y}) rotate(${g}) scale(${s})`} data-tap="brilho"><path d="M-16 0 L-20 -70 L-4 -104 L16 -74 L14 0Z" fill={c} /><path d="M-4 -104 L16 -74 L14 0 H0 L2 -72Z" fill={dk(c, 0.17)} /><path d="M-20 -70 L-4 -104 L2 -72Z" fill={lt(c, 0.4)} /><path d="M-13 -62 L-11 -20" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.55" /></g>;
const espaco: Lugar = {
  nome: 'Planeta dos cristais',
  dica: 'Domo de vidro, cristais e um foguete',
  ceu: ['#2B2970', '#9A74D6'],
  fixo: true,
  chao: '#B8A6E8',
  clima: 'estrelas',
  draw: (t) => {
    t.luzes.push(<g key="poca">{bola(100, 490, 96, '#8FF0E0', 40, t.night ? 0.22 : 0.1)}</g>);
    return (
      <>
        {varios(34, (i) => bola(acaso(i) * 400, acaso(i + 50) * 290, 1.2 + (i % 3) * 0.7, i % 5 ? '#FFFFFF' : '#FFE28A', undefined, 0.85))}
        <path className="shooting" d="M206 60 l-46 20" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        {/* planeta de anel */}
        <g className="float-bob"><g transform="translate(146 146)"><circle r="46" fill="#F6A97A" /><path d="M-43 -16 Q0 0 43 -18 L46 2 Q0 20 -46 4Z" fill="#FBC79C" /><path d="M8 -45.4 A46 46 0 0 1 8 45.4 A64 64 0 0 0 8 -45.4Z" fill="#DD8A64" /><path d="M-43 14 C-84 38 -90 50 -70 49 C-34 46 54 8 84 -22 C98 -40 80 -40 44 -22" stroke="#FFE3B0" strokeWidth="8.6" fill="none" strokeLinecap="round" /></g></g>
        <circle cx="236" cy="66" r="15" fill="#7FCBC4" /><path d="M238 51 A15 15 0 0 1 238 81 A22 22 0 0 0 238 51Z" fill="#5FA9A6" />
        {colina([[-20, 306], [40, 268], [100, 296], [170, 262], [240, 294], [320, 270], [420, 292]], '#7560BE')}
        {colina([[-20, 336], [70, 314], [160, 332], [250, 312], [420, 328]], '#8E78D2')}
        {foguete(158, 356, 1.15, '#F0768E')}
        {chaoQ('#B8A6E8')}{encosta('#A08CDA')}{caminhoQ('#CFC1F4')}
        {/* antena */}
        {ret(389, 112, 7, 110, '#C9C4DC')}<g transform="translate(386 108) rotate(-28)"><path d="M-38 -6 A38 38 0 0 0 38 -6Z" fill="#FFFFFF" /><path d="M8 30.8 A38 38 0 0 0 38 -6 H14 Q16 14 8 30.8Z" fill="#D3D0E4" /><ellipse cy="-6" rx="38" ry="8" fill="#B9B2D2" />{risco('M0 -6 V-30', '#E9E6F4', 3.4)}{bola(0, -32, 5, '#F0768E')}</g>
        {/* domo de vidro */}
        <g data-tap="casa">
          <path d="M198 372 V300 A116 116 0 0 1 430 300 V372Z" fill="#9FE6DC" /><path d="M352 190 A116 116 0 0 1 430 300 V372 H352Z" fill="#79CEC8" />
          {org([[212, 372], [204, 326], [226, 292], [252, 320], [250, 372]], '#4FA884')}{org([[352, 372], [344, 306], [376, 262], [410, 306], [404, 372]], '#3E9474')}{org([[330, 372], [324, 336], [346, 306], [366, 336], [362, 372]], '#6CC498')}
          {([[222, 318], [238, 338], [374, 288], [390, 318], [364, 330], [346, 326]] as P[]).map(([x, y], i) => bola(x, y, 5.4, i % 2 ? '#FFD45E' : '#F0768E'))}
          <path d="M198 372 V300 A116 116 0 0 1 430 300 M256 200 V372 M314 184 V372 M372 200 V372 M198 296 H430" stroke="#FFFFFF" strokeWidth="6.6" fill="none" />
          <path d="M218 262 Q230 226 260 208" stroke="#FFFFFF" strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.75" />
          {ret(190, 366, 246, 28, '#F7F5FC', 6)}{ret(190, 382, 246, 12, '#D3CDE8', 4)}{varios(9, (i) => bola(206 + i * 27, 376, 3.4, i % 2 ? '#F0768E' : '#FFD45E'))}
        </g>
        {portaR('q11', 292, C + 4, 48, '#7D6CD0', '#F7F5FC', { placa: '#FFD98A' })}
        {pisadas('#E3DAF8')}
        {poca('#5FE0D0', '#9A85D6', 34, 40)}
        {/* cristais da moldura */}
        {cristalao(32, 446, 2, '#F59DC4', 9)}{cristalao(-4, 462, 2.9, '#7FE0D2', -4)}{cristalao(62, 450, 0.95, '#7FE0D2', 20)}{pedrona(60, 458, 0.62, '#9A85D6')}{pedrona(16, 472, 1.15, '#8E78D2')}{cristalao(-16, 500, 1.2, '#B79CEB', -6)}{pedrona(-8, 508, 0.8, '#9A85D6')}
        {cristal(178, 436, 1.3, '#F59DC4')}{rover(366, 478, 1.15, '#FFD45E')}
        {cratera(340, 622, 40, '#B8A6E8')}{cratera(70, 668, 48, '#B8A6E8')}{cratera(330, 782, 34, '#B8A6E8')}{cratera(186, 742, 20, '#CFC1F4')}
        {cristal(374, 700, 1.2, '#7FE0D2')}{cristal(30, 772, 1.2, '#F59DC4')}{pedrona(28, 600, 0.6, '#8E78D2')}
      </>
    );
  },
};

// ---------- 12. Ilha celestial: templo dourado, ilhas flutuantes e cascata ----------
const celeste: Lugar = {
  nome: 'Ilha das nuvens',
  dica: 'Templo dourado e cascata que vem do céu',
  ceu: ['#66BEF6', '#FFF0D2'],
  chao: '#BBE092',
  clima: 'brilhos',
  draw: () => (
    <>
      {nuvemQ(206, 40, 0.7)}
      {ilha(184, 122, 0.8, arvore(0, -6, 0.62, '#F2A6C6', { flor: '#FFE3EE' }))}
      {ilha(122, 214, 1.05, <g>{arvore(-14, -6, 0.6, '#8FCB86')}<path d="M10 -8 V-26 H30 V-8Z" fill="#FFF6E4" /><path d="M5 -25 L20 -40 L35 -25Z" fill="#F0B64E" /></g>)}
      <path d="M138 218 H164 V376 H136Z" fill="#A5DEF6" /><path d="M156 218 H164 V376 H155Z" fill="#8ACFEE" /><path className="water-fall" strokeDasharray="26 14" d="M143 224 V374 M151 218 V374" stroke="#FFFFFF" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      {moita(-30, 380, 180, 74, '#EAF5FC', 3)}{moita(110, 380, 150, 54, '#F6FBFE', 6)}{moita(-20, 384, 240, 38, '#FFFFFF', 8)}
      {chaoQ('#BBE092', H + 10)}{encosta('#A2D078')}{caminhoQ('#FBF1DA')}
      {/* templo de canto: fachada com colunas e lateral */}
      <g data-tap="casa">
        {[0, 1, 2].map((i) => <g key={i}>{ret(200 - i * 7, 368 + i * 9, 186 + i * 7, 10, i % 2 ? '#F6EBD6' : '#FFFAEF', 1)}{ret(386, 368 + i * 9, 50, 10, i % 2 ? '#DCCFB8' : '#E8DCC6')}</g>)}
        {ret(210, 228, 170, 142, '#EADFF4')}{ret(380, 228, 50, 142, '#D2C4E2')}
        {[392, 420].map((x) => <g key={x}>{ret(x, 228, 14, 142, '#EFE4D0')}{ret(x + 9, 228, 5, 142, '#D9CAB0')}</g>)}
        {[210, 246, 326, 362].map((x) => <g key={x}>{ret(x, 232, 20, 138, '#FFFAEF')}{ret(x + 14, 232, 6, 138, '#E8DCC6')}{risco(`M${x + 5} 244 V356 M${x + 10} 244 V356`, '#EFE4D0', 2)}{ret(x - 4, 358, 28, 11, '#FFFFFF', 3)}{ret(x - 4, 226, 28, 10, '#FFFFFF', 3)}</g>)}
        {ret(198, 208, 188, 20, '#F9CF62', 2)}{ret(386, 208, 50, 20, '#DDAC43')}{varios(8, (i) => bola(212 + i * 23, 218, 4, '#FFF1C4'))}
        {pol([[292, 116], [440, 116], [440, 210], [392, 210]], '#EFB24A')}{pol([[306, 130], [440, 130], [440, 150], [326, 150]], '#F9CF62')}{pol([[344, 168], [440, 168], [440, 188], [364, 188]], '#F9CF62')}
        {pol([[190, 210], [394, 210], [292, 116]], '#FFFAEF')}{pol([[226, 202], [358, 202], [292, 140]], '#EADFF4')}
        <path d="M186 212 L292 114 L398 212" stroke="#F9CF62" strokeWidth="12" fill="none" strokeLinejoin="round" />{estrela(292, 180, 1.7, '#F0B64E', 0)}{bola(292, 106, 9, '#F9CF62')}
      </g>
      {portaA('q12', 296, 370, 52, 94, '#7D6CD0', '#F9CF62', { placa: false, olho: '#FFF3C4' })}
      {hera(204, 398, 92, 22, '#F7A8BC')}
      {pisadas('#FFFFFF', 1.05)}
      <g transform="translate(14 34)">{lago('#7FD0F2', '#A9C486')}</g>{vapor()}
      {molduraArvore('#F6B4CE', '#C9A07A', { flor: '#FFF1F6' })}
      {/* sino dourado */}
      <g transform="translate(356 486) scale(1.2)" data-tap="sino">{ret(-26, -66, 8, 66, '#FFFAEF', 2)}{ret(-21, -66, 3, 66, '#E6DCCB')}{ret(18, -66, 8, 66, '#FFFAEF', 2)}{ret(23, -66, 3, 66, '#E6DCCB')}<path d="M-36 -62 C-20 -69 20 -69 36 -62 L30 -75 C16 -79 -16 -79 -30 -75Z" fill="#F0B64E" />{risco('M0 -66 V-56', '#B9814F', 2.6)}<path d="M-14 -28 C-10 -34 -12 -54 0 -54 C12 -54 10 -34 14 -28Z" fill="#F9CF62" /><path d="M4 -28 C6 -36 5 -50 0 -54 C12 -54 10 -34 14 -28Z" fill="#DDAC43" />{bola(0, -26, 3.6, '#B9814F')}</g>
      {arbusto(12, 446, 0.8, '#8FCB86', '#FFFFFF')}
      {/* nuvens na borda da ilha */}
      {([[-6, 636, 1.1], [410, 690, 1.2], [10, 800, 1.2]] as number[][]).map(([x, y, s], i) => <g key={i}>{nuvemQ(x, y, s, '#FFFFFF', 0.95)}</g>)}
      {tufoQ(346, 600, '#9CCF72', 0.9)}{tufoQ(66, 716, '#9CCF72')}{florChao(66, 576, '#F9A8BE', '#8CC264', 0.95)}{florChao(330, 766, '#FFFFFF', '#8CC264')}{florChao(84, 780, '#FFD45E', '#8CC264', 0.9)}
    </>
  ),
};
function vapor() {
  return <g>{([[118, 428, 15], [140, 422, 18], [164, 428, 14], [100, 432, 10]] as number[][]).map(([x, y, r]) => bola(x, y, r, '#FFFFFF', r * 0.7, 0.9))}</g>;
}

// ---------- Lua: casa redonda, a Terra no céu e a bandeira do osso ----------
const lua: Lugar = {
  nome: 'Mar da Lua',
  dica: 'A Terra no céu e a bandeira do osso',
  ceu: ['#171A42', '#5A62A8'],
  fixo: true,
  chao: '#D3D5E4',
  clima: 'estrelas',
  draw: (t) => (
    <>
      {varios(34, (i) => bola(acaso(i + 3) * 400, acaso(i + 70) * 290, 1.2 + (i % 3) * 0.7, i % 6 ? '#FFFFFF' : '#FFE28A', undefined, 0.85))}
      <path className="shooting" d="M250 40 l-46 20" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      {/* Terra */}
      <g transform="translate(150 132)" data-tap="brilho"><circle r="78" fill="#8FD0F2" opacity="0.13" /><circle r="66" fill="#8FD0F2" opacity="0.16" /><circle r="56" fill="#58A6E2" /><path d="M-48 -22 C-34 -48 -10 -48 0 -36 C10 -26 -10 -16 -10 -2 C-16 16 -36 12 -48 0Z M14 6 C30 -4 50 2 52 12 C46 36 24 46 14 36 C8 26 4 16 14 6Z M20 -48 C34 -44 44 -34 48 -24 C34 -20 20 -30 20 -48Z" fill="#74C98A" /><path d="M8 -55.4 A56 56 0 0 1 8 55.4 A80 80 0 0 0 8 -55.4Z" fill="#1B2350" opacity="0.18" />{risco('M-40 26 q20 -10 40 0 M8 -14 q17 -9 36 2 M-22 -28 h22', '#FFFFFF', 5, 0.8)}</g>
      {colina([[-20, 312], [50, 282], [120, 306], [190, 278], [260, 304], [420, 284]], '#7F85B4')}
      {colina([[-20, 338], [80, 318], [170, 334], [260, 316], [420, 330]], '#A3A8CC')}
      {painel(168, 354, 0.95)}{painel(118, 354, 0.8)}
      {chaoQ('#D3D5E4')}{encosta('#C0C3D8')}{caminhoQ('#E4E6F0')}
      {/* casa redonda */}
      <g data-tap="casa">
        <path d="M192 392 V330 C192 230 236 164 318 164 C400 164 444 230 444 330 V392Z" fill="#FDFBF6" /><path d="M348 168 C410 180 444 240 444 330 V392 H366 C392 320 388 226 348 168Z" fill="#DAD7E6" />
        <path d="M250 392 C246 300 262 206 318 164 M192 316 Q318 344 444 316" stroke="#D3CFE0" strokeWidth="4" fill="none" />
        {ret(184, 366, 260, 26, '#F4A64E', 6)}{ret(184, 380, 260, 12, '#DA8A36', 4)}
        <path d="M282 172 C304 160 332 160 354 172 L352 184 C330 174 306 174 284 184Z" fill="#F4A64E" />
        {risco('M318 164 V120', '#C9C6D8', 6)}<g transform="translate(318 112) rotate(-20)"><path d="M-30 -4 A30 30 0 0 0 30 -4Z" fill="#FFFFFF" /><path d="M6 24 A30 30 0 0 0 30 -4 H12 Q12 10 6 24Z" fill="#D3D0E4" /><ellipse cy="-4" rx="30" ry="6.4" fill="#B9B5CC" />{risco('M0 -4 V-22', '#E9E6F4', 3)}{bola(0, -24, 4.4, '#F0768E')}</g>
      </g>
      {janQ(t, 372, 262, 52, 52, { f: 'redonda', c: '#F4A64E', v: '#6C8FE0' })}{janQ(t, 230, 288, 34, 34, { f: 'redonda', c: '#F4A64E', v: '#6C8FE0' })}
      {portaR('q13', 296, C + 4, 48, '#5C78C4', '#F4A64E', { placa: '#FFD98A' })}
      {pisadas('#F4F5FA')}
      {poca('#8FA0D8', '#A9ADC8', 40, 44)}
      {/* rochas da moldura e bandeira */}
      <g transform="translate(0 -26)"><path d="M-20 484 C-20 380 -6 316 24 292 C44 282 58 300 62 330 C70 372 78 420 90 460 C70 484 20 496 -20 492Z" fill="#9BA0C4" /><path d="M34 290 C50 286 58 302 62 330 C70 372 78 420 90 460 C76 476 52 484 34 488 C48 430 50 350 34 290Z" fill="#7F85B0" /><path d="M-4 400 C-2 360 8 326 22 306" stroke="#C6CAE2" strokeWidth="9" fill="none" strokeLinecap="round" />
      </g>{pedrona(82, 446, 0.7, '#A9ADCC')}{pedrona(26, 474, 1, '#8C91B8')}{pedrona(-10, 484, 1.1, '#7F85B0')}
      <g transform="translate(136 436)" data-tap="flor">{ret(-2.4, -112, 5, 114, '#F4F5FA', 2)}{bola(0, -114, 5, '#FFD45E')}<path d="M2 -108 C20 -116 36 -100 58 -108 V-70 C36 -62 20 -78 2 -70Z" fill="#F0768E" /><path d="M40 -104 C46 -104 52 -106 58 -108 V-70 C52 -68 46 -67 40 -67Z" fill="#D9607A" />{osso(29, -89, 1.6, '#FFFFFF', 2)}</g>
      {rover(366, 480, 1.15, '#7FB8E8')}
      {cratera(340, 624, 42, '#D3D5E4')}{cratera(64, 664, 50, '#D3D5E4')}{cratera(332, 786, 36, '#D3D5E4')}{cratera(190, 748, 22, '#E4E6F0')}
      {/* pegadinhas */}
      {([[168, 600], [188, 616], [160, 636], [182, 654]] as P[]).map(([x, y], i) => <g key={i}>{bola(x, y, 7, '#BFC2D8', 4.4)}{[-6, 0, 6].map((d) => bola(x + d, y - 7 + Math.abs(d) * 0.3, 2.3, '#BFC2D8', 1.8))}</g>)}
      {pedrona(376, 700, 0.6, '#A9ADCC')}{pedrona(34, 776, 0.6, '#A9ADCC')}
    </>
  ),
};

export const FANTASIA: Record<string, Lugar> = { mar, sonhos, castelo, espaco, celeste, lua };
