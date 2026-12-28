// As paisagens de "lá fora" no Início: uma para cada arena, no formato da clareira antiga (480×430, deitada).
// Regras: sem casa (a casa está logo ali atrás de quem olha), coisas grandes emoldurando os dois lados, o meio livre
// para o Lumbi e o chão da frente liso, da mesma cor da página, para cenário e página virarem uma coisa só.
import type { ReactNode } from 'react';
import { acaso, arvore, bola, moita, montanha, org, pinheiro, pol, ret, risco, torre, varios, type Cena, type P } from '../arenas/kit';
import type { Clima } from '../arenas/tipo';
import { casaDeRua, samambaia } from '../arenas/terra';
import { alga, balao, coral, cratera, estandarte, foguete, ilha, peixe, rover } from '../arenas/fantasia';
import { arbusto, colina, escala, florChao, florzona, gomos, lago, lampiao, molduraArvore, nuvemQ, pedrona, posteQ, tufoQ } from '../quintal/pecas';
import { bancoFerro, bancoPraca, bandeirinhas, bonecoNeve, casteloAreia, chafariz, cogu, concha, coqueirao, estrelaMar, guardaSol, hidrante, lagoGelo, pato, pinheirao, pombo, predio, treno, veleiro, vitoria } from '../quintal/pecasTerra';
import { baleia, cisne, cristalao, estrela, ostra, planetaAnel, poca, sinoDourado } from '../quintal/pecasFantasia';

export const FW = 480;
export const FA = 430;

export interface Paisagem {
  nome: string;
  ceu: [string, string];
  fixo?: boolean;
  sol?: P;
  chao: string;
  clima: Clima;
  draw: (t: Cena) => ReactNode;
}

const chaoF = (c: string, y = 314) => <path d={`M-10 ${y + 4} C90 ${y - 8} 190 ${y + 2} 270 ${y - 2} S420 ${y - 8} 490 ${y + 2} V440 H-10Z`} fill={c} />;
/** Um pedaço posto em outro lugar (e espelhado, com `vira`). */
const em = (x: number, y: number, s: number, d: ReactNode, vira?: boolean) => <g transform={`translate(${x} ${y}) scale(${vira ? -s : s} ${s})`}>{d}</g>;
const tufos = (c: string, l: [number, number, number][] = [[176, 338, 0.5], [330, 346, 0.6], [40, 412, 0.8], [452, 408, 0.8]]) => <g>{l.map(([x, y, s]) => <g key={x}>{tufoQ(x, y, c, s)}</g>)}</g>;
/** Lago do kit no canto da frente. */
const laguinho = (c: string, m: string, dentro?: ReactNode, brilho?: string) => em(28, 78, 0.66, <>{lago(c, m, { brilho })}{dentro}</>);

export const PAISAGENS: Record<string, Paisagem> = {
  jardim: {
    nome: 'Jardim encantado',
    ceu: ['#77C8F6', '#DDF1F9'],
    chao: '#AFD486',
    clima: 'petalas',
    draw: () => (
      <>
        {nuvemQ(220, 150, 0.8)}{nuvemQ(330, 196, 0.5)}
        {colina([[-20, 262], [90, 232], [190, 256], [290, 226], [390, 250], [500, 230]], '#C4E3BC')}
        {moita(80, 322, 220, 70, '#94C99A', 2)}{moita(260, 322, 200, 58, '#7DBB8C', 7)}
        {varios(6, (i) => <g>{ret(128 + i * 36, 280, 34, 42, '#4F9468', 9)}{ret(128 + i * 36, 280, 34, 12, '#6DB182', 9)}</g>)}
        {chaoF('#AFD486')}
        {/* arco de rosas */}
        <g data-tap="flor"><path d="M330 340 V232 C330 150 440 150 440 232 V340" stroke="#FFFFFF" strokeWidth="8" fill="none" /><path d="M348 340 V236 C348 172 422 172 422 236 V340" stroke="#E6EFE6" strokeWidth="5" fill="none" />{risco('M330 312 H348 M330 280 H348 M330 250 H348 M422 312 H440 M422 280 H440 M422 250 H440', '#FFFFFF', 4)}
          {varios(20, (i) => { const a = Math.PI + (i / 19) * Math.PI; const e = i < 3 || i > 16; return bola(385 + Math.cos(a) * 54, (e ? 262 : 226) + Math.sin(a) * 56, 11 + (i % 3) * 3, i % 2 ? '#5FA877' : '#74BB88'); })}
          {varios(13, (i) => { const a = Math.PI + ((i + 0.5) / 13) * Math.PI; return florzona(385 + Math.cos(a) * (50 + (i % 2) * 10), 228 + Math.sin(a) * (52 + (i % 2) * 12), 8, ['#F0768E', '#FFFFFF', '#F9A8BE'][i % 3]); })}
          {varios(4, (i) => <g>{bola(331, 262 + i * 20, 10, i % 2 ? '#74BB88' : '#5FA877')}{florzona(334, 262 + i * 20, 5.6, i % 2 ? '#FFFFFF' : '#F0768E')}{bola(439, 262 + i * 20, 10, i % 2 ? '#5FA877' : '#74BB88')}{florzona(436, 266 + i * 20, 5.6, i % 2 ? '#F9A8BE' : '#FFFFFF')}</g>)}
        </g>
        {bancoFerro(362, 344, 0.95)}
        {em(-14, -24, 0.94, molduraArvore('#F29DBB', '#7E5A4C', { flor: '#FFDCE7' }))}
        {laguinho('#7CC9E4', '#7E9A5A', <>{vitoria(66, 440, 1.3, '#F0768E')}{vitoria(112, 456, 1, '#FFFFFF')}{vitoria(24, 468, 1.1)}{vitoria(72, 480, 0.9, '#F7A8BC')}</>)}
        {arbusto(150, 326, 0.42, '#5FA877', '#FFFFFF')}
        {arbusto(468, 372, 0.72, '#5FA877', '#F0768E')}
        {florChao(330, 396, '#F9A8BE', '#7FB765', 0.8)}{florChao(150, 408, '#FFD45E', '#7FB765', 0.8)}
        {tufos('#97C46E')}
      </>
    ),
  },

  vila: {
    nome: 'Praça da vila',
    ceu: ['#6CC3F5', '#DDF2FA'],
    chao: '#E6D2A8',
    clima: 'fumaca',
    draw: (t) => (
      <>
        {nuvemQ(150, 164, 0.7)}{nuvemQ(330, 132, 0.6)}
        {colina([[-20, 250], [100, 214], [220, 240], [330, 210], [500, 236]], '#B4DCA4')}
        {/* casinhas em volta da praça */}
        {escala(t, -6, 56, 1.18, (e) => <>{casaDeRua(e, 100, 44, 56, '#F6D7E0', '#8E7BC4', 1)}{casaDeRua(e, 160, 46, 66, '#FFF0D2', '#D9705A', 0)}{casaDeRua(e, 222, 42, 54, '#CFE6F2', '#5F86B8', 2)}{casaDeRua(e, 280, 46, 62, '#DDEFD0', '#C9804E', 0)}</>)}
        {varios(9, (i) => moita(88 + i * 38, 324, 30, 18, i % 2 ? '#7FB982' : '#6DAE74', i))}
        {chaoF('#E6D2A8')}
        {varios(4, (l) => varios(9, (i) => { const w = 22 + l * 7; const x = i * w * 2 + (l % 2) * w - 10; return acaso(l * 13 + i) > 0.42 ? <rect x={x} y={328 + l * 17 + l * l * 2} width={w} height={6 + l * 1.5} rx={3 + l * 0.6} fill={(i + l) % 3 ? '#D8C08E' : '#F3E6C8'} opacity={0.8 - l * 0.12} /> : null; }))}
        {bandeirinhas([20, 128], [240, 128], 34, 8, ['#EE6A5C', '#FFD45E', '#5FB8E8', '#8CCB7A'])}{bandeirinhas([240, 128], [470, 128], 34, 8, ['#8CCB7A', '#EE6A5C', '#FFD45E', '#5FB8E8'])}
        {posteQ(t, 154, 350, 122, '#4E5570')}
        {/* chafariz de um lado, banca de flores do outro */}
        {chafariz(388, 366, 0.86)}
        <g transform="translate(16 372)" data-tap="flor">{bola(40, 2, 62, '#C9B384', 8)}{ret(-12, -46, 104, 46, '#B97A4E', 4)}{ret(-12, -46, 104, 9, '#D0925F', 3)}{ret(-8, -116, 5, 72, '#8A5A40')}{ret(84, -116, 5, 72, '#8A5A40')}{varios(6, (i) => <path d={`M${-22 + i * 21} -128 H${-1 + i * 21} L${-1 + i * 21} -104 a10.5 8 0 0 1 -21 0Z`} fill={i % 2 ? '#FFFFFF' : '#E8705C'} />)}{varios(7, (i) => <g>{bola(-2 + i * 14, -52 - (i % 2) * 5, 9, i % 2 ? '#6FAE62' : '#5E9A54')}{florzona(-2 + i * 14, -58 - (i % 2) * 6, 6.4, ['#F0768E', '#FFD45E', '#FFFFFF', '#B79CEB'][i % 4])}</g>)}{varios(3, (i) => <g>{ret(2 + i * 30, -32, 22, 24, '#9A6240', 3)}{florzona(13 + i * 30, -30, 7, ['#FFD45E', '#F0768E', '#FFFFFF'][i])}</g>)}</g>
        {pombo(322, 398, 0.66, -1)}{pombo(146, 408, 0.6)}
      </>
    ),
  },

  floresta: {
    nome: 'Bosque do riacho',
    ceu: ['#7CCBEB', '#D3F1DE'],
    chao: '#8DBE5E',
    clima: 'folhas',
    draw: (t) => (
      <>
        {montanha(150, 300, 190, 110, '#9AD0DC')}
        {moita(-20, 322, 520, 120, '#A3D8BE', 5)}
        {varios(7, (i) => pinheiro(110 + i * 44, 316, 1.15 + (i % 3) * 0.28, i % 2 ? '#4F9C86' : '#63B196'))}
        {moita(90, 322, 160, 36, '#6DB074', 3)}{moita(250, 322, 170, 30, '#5FA36B', 6)}
        {chaoF('#8DBE5E')}
        {pinheiro(452, 344, 3.2, '#3F8E72')}
        {/* tronco gigante com lanterna */}
        <g data-tap="arvore"><path d="M-30 372 C-8 340 -12 260 -20 -10 H86 C84 90 88 220 100 292 C106 330 124 356 156 372 C132 366 116 368 102 378 C84 362 66 364 48 380 C24 366 2 366 -30 380Z" fill="#8E5C40" /><path d="M60 -10 H86 C84 90 88 220 100 292 C106 330 124 356 156 372 C132 366 116 368 102 378 C98 340 74 300 68 220 C62 130 66 60 60 -10Z" fill="#74472F" /><path d="M80 214 C110 200 134 176 144 150 L156 154 C148 190 118 226 84 242Z" fill="#7E5038" />{risco('M10 110 C4 170 12 230 6 290 M34 150 C30 200 40 250 34 310 M-4 200 C-8 250 0 290 -8 330', '#6E432C', 5)}<path d="M36 178 a13 19 0 1 0 0.1 0Z" fill="#5A3522" /><path d="M36 182 a9 14 0 1 0 0.1 0Z" fill="#432717" />{org([[-20, 366], [-10, 338], [22, 326], [52, 340], [66, 366], [20, 376]], '#6DB05A')}{org([[-20, 370], [4, 350], [30, 352], [44, 372]], '#86C46A')}</g>
        {lampiao(t, 148, 176, '#5D4A38', 1.1)}
        {gomos([[-6, 116, 46], [48, 132, 40], [104, 124, 42], [156, 112, 34], [200, 88, 34], [90, 70, 60]], '#3F8E58')}{gomos([[-14, 88, 44], [40, 102, 38], [96, 94, 40], [148, 82, 36], [186, 60, 32], [80, 50, 60]], '#5BB06C')}{gomos([[362, 90, 30], [404, 108, 36], [452, 120, 40], [496, 112, 40]], '#3F8E58')}{gomos([[376, 66, 32], [420, 80, 36], [468, 90, 40], [500, 80, 40]], '#5BB06C')}
        <path d="M32 116 q9 9 18 0 M88 110 q9 9 18 0 M412 96 q9 9 18 0" stroke="#3F8E58" strokeWidth="4" fill="none" strokeLinecap="round" />
        {/* riacho e ponte */}
        <path d="M500 336 C440 330 404 340 372 352 C340 364 350 378 392 384 C430 390 470 398 500 410Z" fill="#6E8A42" /><path d="M500 342 C444 336 408 346 380 356 C354 366 362 376 400 381 C436 386 474 394 500 404Z" fill="#62B8E6" data-tap="agua" />{risco('M412 360 H440 M452 372 H478 M398 372 H416', '#FFFFFF', 3, 0.7)}
        <g data-tap="casa"><path d="M378 392 C400 356 440 346 478 352 L486 366 C450 362 418 372 398 402Z" fill="#7E5236" transform="translate(0 7)" /><path d="M378 390 C400 354 440 344 478 350 L486 364 C450 360 418 370 398 400Z" fill="#D09A62" />{risco('M392 370 L412 384 M408 360 L426 374 M428 352 L440 366 M448 350 L456 364', '#A8744C', 3)}{risco('M380 390 V360 M410 360 V332 M446 350 V322 M478 350 V324 M380 364 C404 334 440 322 478 328', '#B97A4E', 5)}</g>
        {cogu(166, 366, 1.5)}{cogu(186, 372, 0.95, '#F6A24E')}{cogu(338, 350, 0.9, '#F6A24E')}
        {samambaia(24, 392, 1.5, '#5FA54E')}{samambaia(456, 352, 1.1, '#5FA54E')}
        {florChao(136, 408, '#FFFFFF', '#6FA548', 0.8)}{florChao(346, 412, '#D9C4F6', '#6FA548', 0.8)}
        {tufos('#74AA48', [[300, 336, 0.5], [76, 414, 0.8], [440, 422, 0.8]])}
      </>
    ),
  },

  tropical: {
    nome: 'Praia dos coqueiros',
    ceu: ['#4FBDF5', '#C9F0FB'],
    sol: [214, 150],
    chao: '#F6DFA6',
    clima: 'ondas',
    draw: () => (
      <>
        {nuvemQ(300, 170, 0.8)}{nuvemQ(150, 204, 0.5)}
        {ret(-10, 238, 500, 120, '#4BB4DE')}{ret(-10, 238, 500, 12, '#7CCBEA')}
        {org([[300, 242], [322, 220], [350, 210], [380, 224], [404, 242]], '#6FBF9A')}{org([[352, 242], [372, 226], [400, 228], [420, 242]], '#5AAA88')}
        {veleiro(176, 274, 1)}
        {risco('M60 262 H100 M230 256 H268 M288 274 H330 M96 284 H140 M356 268 H396', '#A9E3F5', 3.6, 0.8)}
        <path d="M-10 318 C70 304 150 312 230 300 S400 290 490 300 V340 H-10Z" fill="#8FDCEB" /><path d="M-10 326 C70 312 150 320 230 308 S400 298 490 308 V340 H-10Z" fill="#FFFFFF" /><path d="M-10 333 C70 319 150 327 230 315 S400 305 490 315 V440 H-10Z" fill="#E9CB88" />
        <path d="M-10 342 C70 328 150 336 230 324 S400 314 490 324 V440 H-10Z" fill="#F6DFA6" />
        {coqueirao(454, 366, 0.86, -1)}{coqueirao(24, 384, 1.02)}
        {tufoQ(10, 390, '#7DBB6A', 0.9)}{tufoQ(42, 394, '#94CB78', 0.7)}{bola(456, 372, 34, '#EFD190', 7)}{tufoQ(440, 374, '#7DBB6A', 0.8)}{tufoQ(470, 376, '#94CB78', 0.9)}
        {em(332, 372, 0.8, <g data-tap="bola">{pol([[-2, 6], [78, -6], [92, 20], [8, 34]], '#5FC3CC')}{pol([[14, 3.6], [30, 1.2], [44, 27.6], [28, 30.4]], '#FFFFFF')}{pol([[46, -1.2], [62, -3.6], [77, 22.4], [61, 25]], '#FFFFFF')}</g>)}
        {guardaSol(378, 372, 0.82)}
        {casteloAreia(118, 384, 0.8)}
        {estrelaMar(326, 412, 0.7, '#F58A6A')}{concha(160, 412, 0.7, '#F9C2D2')}{concha(446, 410, 0.75, '#FFFFFF')}
        {varios(14, (i) => bola(20 + acaso(i + 7) * 440, 350 + acaso(i + 31) * 70, 2, '#E3C27C', 1.4))}
      </>
    ),
  },

  neve: {
    nome: 'Vale nevado',
    ceu: ['#6FB6F0', '#DDF0FC'],
    sol: [300, 148],
    chao: '#EDF4FC',
    clima: 'neve',
    draw: () => (
      <>
        {nuvemQ(160, 160, 0.6)}
        {montanha(60, 300, 200, 130, '#93B8DE', '#FFFFFF')}{montanha(300, 300, 200, 110, '#93B8DE', '#FFFFFF')}{montanha(180, 300, 180, 84, '#A6C6E6', '#FFFFFF')}
        {colina([[-20, 296], [90, 274], [190, 290], [290, 270], [400, 288], [500, 272]], '#CFE2F4')}
        {varios(8, (i) => pinheirao(104 + i * 36, 318 - (i % 2) * 5, 0.8 + (i % 3) * 0.2, i % 2 ? '#5E9C94' : '#71AAA2'))}
        {chaoF('#EDF4FC')}
        {pinheirao(440, 352, 3.1, '#3F8A7C')}{pinheirao(486, 372, 3.2, '#2F7A6E')}
        {pinheirao(50, 350, 3.3, '#3F8A7C')}{pinheirao(0, 368, 3.5, '#2F7A6E')}
        {lagoGelo(30, 86, 0.66)}
        {bonecoNeve(384, 376, 0.88)}
        {treno(384, 412, 0.7)}
        {([[172, 334, 0.7], [320, 344, 0.8], [150, 418, 0.9]] as [number, number, number][]).map(([x, y, s]) => <g key={x}><path transform={`translate(${x} ${y}) scale(${s})`} d="M-34 0 C-26 -10 -8 -13 4 -9 C16 -14 30 -8 34 0Z" fill="#DCE8F6" /><path transform={`translate(${x} ${y}) scale(${s})`} d="M-34 0 C-26 -10 -8 -13 4 -9 C-6 -8 -16 -5 -22 0Z" fill="#FFFFFF" /></g>)}
      </>
    ),
  },

  cidade: {
    nome: 'Pracinha da cidade',
    ceu: ['#69BFF4', '#E3F2F8'],
    chao: '#A8CB72',
    clima: 'cidade',
    draw: (t) => (
      <>
        {nuvemQ(240, 136, 0.7)}
        {predio(90, 316, 48, 128, '#B9CFE8', 1)}{predio(146, 316, 42, 166, '#A9C2E2', 2)}{predio(196, 316, 52, 120, '#C6D3EC', 3)}{predio(256, 316, 44, 156, '#B9CFE8', 7)}{predio(308, 316, 50, 134, '#A9C2E2', 8)}{predio(366, 316, 46, 170, '#C6D3EC', 9)}{predio(420, 316, 60, 130, '#B9CFE8', 4)}
        {predio(116, 316, 46, 88, '#F2B8A2', 4)}{predio(178, 316, 44, 74, '#F6D29A', 5)}{predio(236, 316, 48, 98, '#C9B8EA', 6)}{predio(300, 316, 44, 70, '#F2B8A2', 1)}{predio(354, 316, 50, 92, '#F6D29A', 2)}{predio(414, 316, 50, 78, '#BFE0C4', 3)}
        {moita(-10, 322, 260, 32, '#6DB072', 2)}{moita(230, 322, 270, 34, '#5FA36B', 5)}
        {chaoF('#A8CB72')}
        <path d="M500 330 C420 326 330 336 300 346 C330 356 430 356 500 366Z" fill="#E6DCC8" />
        {posteQ(t, 330, 352, 126, '#4E5570')}
        {em(494, -20, 0.92, molduraArvore('#6CBC6C', '#8A5A3E'), true)}
        {bancoPraca(352, 366, 1.1)}
        {em(-14, -24, 0.94, molduraArvore('#5BAF63', '#8A5A3E'))}
        {laguinho('#6CBDF0', '#7F9A4E', <>{pato(82, 450, 0.8)}{pato(44, 474, 0.6, '#FFE9B8')}</>)}
        {hidrante(450, 404, 0.95)}
        {arbusto(152, 328, 0.42, '#5FA867', '#FFFFFF')}
        {florChao(148, 410, '#FFD45E', '#82AE4E', 0.8)}{florChao(338, 408, '#FFFFFF', '#82AE4E', 0.8)}
        {tufos('#8FB85A', [[190, 340, 0.5], [40, 418, 0.8], [400, 420, 0.7]])}
      </>
    ),
  },

  mar: {
    nome: 'Recife encantado',
    ceu: ['#7FDDEA', '#2F8FC4'],
    fixo: true,
    chao: '#F0DCA6',
    clima: 'bolhas',
    draw: () => (
      <>
        {[60, 150, 240, 330, 430].map((x, i) => <path key={x} d={`M${x} -10 H${x + 36 + (i % 2) * 16} L${x - 40 + (i % 2) * 20} 330 H${x - 108}Z`} fill="#FFFFFF" opacity="0.13" />)}
        {baleia(-60, 96, 1.1)}
        {colina([[-20, 236], [60, 200], [130, 230], [220, 196], [310, 232], [400, 200], [500, 226]], '#4DA3CC')}
        {colina([[-20, 282], [80, 256], [180, 278], [280, 252], [380, 276], [500, 258]], '#3E93BC')}
        {[128, 164, 300, 336].map((x, i) => <g key={x}>{alga(x, 322, 60 + (i % 2) * 34, i % 2 ? '#3FA38F' : '#54B89E')}{alga(x + 13, 322, 44 + (i % 3) * 16, i % 2 ? '#54B89E' : '#3FA38F')}</g>)}
        {/* ruínas ao longe */}
        <g opacity="0.75">{ret(216, 250, 14, 70, '#8FC0DA')}{ret(212, 244, 22, 8, '#A6D0E6', 2)}{ret(252, 270, 14, 50, '#8FC0DA')}{ret(248, 264, 22, 8, '#A6D0E6', 2)}{ret(204, 232, 74, 10, '#A6D0E6', 3)}</g>
        {chaoF('#F0DCA6')}
        {alga(26, 360, 230, '#2F8F80')}{alga(50, 352, 150, '#3FA38F')}{alga(4, 366, 190, '#54B89E')}{coral(48, 368, 2.3, '#F0768E')}{pedrona(10, 384, 1.3, '#7E8FB8')}{pedrona(48, 390, 0.7, '#93A3C8')}
        {ostra(122, 380, 0.82)}
        {alga(462, 350, 210, '#2F8F80')}{alga(440, 346, 130, '#54B89E')}{coral(432, 352, 2, '#F6A24E')}{coral(376, 346, 1.3, '#B88BE0')}{pedrona(470, 372, 1.2, '#7E8FB8')}{coral(404, 376, 1.1, '#F0768E')}
        {peixe(330, 210, 1.3, '#FFD45E')}{peixe(362, 236, 0.9, '#FFD45E', 0.5)}{peixe(124, 236, 1.2, '#F58A6A', 1.4)}{peixe(150, 206, 0.8, '#B79CEB', 0.9)}
        {([[330, 392], [170, 416], [420, 410]] as P[]).map(([x, y]) => <path key={x} d={`M${x - 34} ${y} q12 -7 24 0 t24 0 t24 0`} stroke="#DEC488" strokeWidth="4" fill="none" strokeLinecap="round" />)}
        {estrela(352, 366, 1, '#F58A6A')}{concha(76, 414, 0.8, '#FFFFFF')}
      </>
    ),
  },

  sonhos: {
    nome: 'Nuvem dos sonhos',
    ceu: ['#A894F0', '#FFD9E6'],
    chao: '#FBDCEB',
    clima: 'brilhos',
    draw: () => (
      <>
        {['#F78FA8', '#FBBF85', '#FBE58E', '#9DDBAE', '#93C2F4', '#BFA6F2'].map((c, i) => <path key={c} d={`M${84 + i * 12} 330 A${156 - i * 12} ${168 - i * 12} 0 0 1 ${396 - i * 12} 330`} stroke={c} strokeWidth="12.6" fill="none" />)}
        {nuvemQ(110, 218, 0.8, '#FFFFFF', 0.9)}{nuvemQ(388, 222, 0.9, '#FFF1F8', 0.95)}
        {balao(336, 176, 0.9, '#F78FA8', '#FFF1D6')}{balao(196, 150, 0.6, '#8FC3F0', '#FFF1D6')}
        {moita(20, 326, 230, 58, '#EFD6F6', 3)}{moita(230, 326, 260, 50, '#F6E2FA', 5)}
        {chaoF('#FBDCEB')}
        {/* pirulitos */}
        {([[398, 356, '#8FC3F0', 1.7], [438, 366, '#F78FA8', 2.1], [364, 350, '#FBE58E', 1.2]] as [number, number, string, number][]).map(([x, y, c, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`} data-tap="brilho">{ret(-2, -38, 4, 38, '#FFFFFF', 2)}{bola(0, -48, 16, c)}<path d="M0 -48 c5 -5 10 2 4 7 c-8 6 -18 -3 -12 -13 c6 -8 20 -4 18 8" stroke="#FFFFFF" strokeWidth="3.4" fill="none" strokeLinecap="round" /></g>)}
        {moita(330, 384, 190, 40, '#FFFFFF', 4)}
        {em(-14, -24, 0.94, molduraArvore('#C6A8F2', '#B08AC4', { flor: '#FFE3F0' }))}
        {([[126, 176], [168, 140], [90, 204]] as P[]).map(([x, y], i) => <g key={i} className="float-bob" style={{ animationDelay: `${i * 0.7}s` }}>{risco(`M${x} ${y - 50} V${y}`, '#FFF1D6', 2)}{estrela(x, y + 10, 1, '#FFE28A', 0)}</g>)}
        {laguinho('#7C6CD6', '#D9A8D4', <>{([[30, 444, 0.9], [78, 432, 0.7], [116, 450, 0.85], [58, 476, 0.7]] as number[][]).map(([x, y, s], i) => <g key={i} className="twinkle" style={{ animationDelay: `${i * 0.5}s` }}>{estrela(x, y, s, '#FFE28A')}</g>)}</>, '#C9BDF8')}
        {moita(130, 332, 60, 22, '#FFFFFF', 2)}
        {estrela(334, 404, 1.1, '#FFE28A')}{estrela(160, 412, 0.9, '#FFFFFF')}
      </>
    ),
  },

  castelo: {
    nome: 'Jardim do castelo',
    ceu: ['#5FBDF7', '#DCEBFC'],
    chao: '#9CC76B',
    clima: 'brilhos',
    draw: (t) => (
      <>
        {nuvemQ(110, 176, 0.7)}{nuvemQ(400, 150, 0.7)}
        {montanha(30, 300, 170, 104, '#98C0E6', '#EDF6FD')}{montanha(330, 300, 180, 96, '#AACCEC', '#EDF6FD')}
        {colina([[-20, 288], [100, 266], [240, 246], [380, 268], [500, 280]], '#97CB86')}
        {/* o castelo lá no morro */}
        <g data-tap="casa">
          {escala(t, 0, 0, 1, (e) => <>{torre(e, 214, 262, 26, 72, '#DCCFE4', '#7D6CC4', { cone: 34, jans: 1 })}{torre(e, 252, 262, 26, 88, '#DCCFE4', '#7D6CC4', { cone: 38, bandeira: '#FFD45E', jans: 1 })}</>)}
          {ret(186, 226, 116, 42, '#EDE4F0')}{varios(9, (i) => ret(186 + i * 13.2, 219, 8, 9, '#FBF7FC', 1))}{ret(186, 226, 116, 6, '#D3C6DA')}
          {escala(t, 0, 0, 1, (e) => <>{torre(e, 172, 270, 24, 62, '#EDE4F0', '#D95F7A', { cone: 32, bandeira: '#F0768E', jans: 1 })}{torre(e, 292, 270, 24, 62, '#EDE4F0', '#D95F7A', { cone: 32, bandeira: '#F0768E', jans: 1 })}</>)}
          <path d="M232 268 V250 A12 12 0 0 1 256 250 V268Z" fill="#8A5F44" />
        </g>
        <path d="M232 268 H256 C262 290 300 300 330 322 H180 C214 304 232 290 232 268Z" fill="#EADBBB" />
        {moita(-10, 322, 190, 44, '#67AC72', 3)}{moita(320, 322, 190, 42, '#5FA36B', 6)}
        {varios(4, (i) => <g>{bola(140 + i * 0 + (i > 1 ? 180 : 0) + (i % 2) * 26, 306, 13, i % 2 ? '#4F9468' : '#5FA876')}</g>)}
        {chaoF('#9CC76B')}
        {em(494, -20, 0.92, molduraArvore('#5FB56A', '#7E5A4C'), true)}
        {escala(t, 344, 366, 1.5, () => estandarte(0, 0, 66, '#7D6CC4'))}
        {arbusto(416, 382, 0.72, '#5FA867', '#F9A8BE')}{arbusto(462, 392, 0.7, '#6DB067', '#FFFFFF')}
        {em(-14, -24, 0.94, molduraArvore('#4FA35B', '#7E5A4C'))}
        {escala(t, 142, 344, 1.4, () => estandarte(0, 0, 62, '#D95F7A'))}
        {laguinho('#69BBE8', '#8A9A5E')}{cisne(88, 376, 0.76)}{cisne(122, 364, 0.42)}
        {florChao(152, 410, '#FFD45E', '#7DB04E', 0.8)}{florChao(338, 408, '#F9A8BE', '#7DB04E', 0.8)}
        {tufos('#84B454', [[196, 340, 0.5], [40, 418, 0.8], [300, 344, 0.5]])}
      </>
    ),
  },

  espaco: {
    nome: 'Planeta dos cristais',
    ceu: ['#2B2970', '#9A74D6'],
    fixo: true,
    chao: '#B8A6E8',
    clima: 'estrelas',
    draw: () => (
      <>
        {varios(44, (i) => bola(acaso(i) * 480, 60 + acaso(i + 50) * 200, 1.1 + (i % 3) * 0.6, i % 5 ? '#FFFFFF' : '#FFE28A', undefined, 0.85))}
        <path className="shooting" d="M300 130 l-46 20" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        {planetaAnel(160, 180, 0.9)}{bola(292, 150, 13, '#7FCBC4')}<path d="M294 137 A13 13 0 0 1 294 163 A20 20 0 0 0 294 137Z" fill="#5FA9A6" />
        {colina([[-20, 276], [60, 242], [130, 268], [220, 236], [310, 266], [400, 240], [500, 262]], '#7560BE')}
        {colina([[-20, 304], [90, 284], [200, 300], [310, 280], [500, 298]], '#8E78D2')}
        {chaoF('#B8A6E8')}
        {bola(356, 338, 38, '#9A85D6', 9)}{foguete(356, 340, 1.12, '#F0768E')}
        {cristalao(434, 366, 1.5, '#F59DC4', 8)}{cristalao(470, 376, 2, '#7FE0D2', -6)}{pedrona(452, 380, 0.8, '#8E78D2')}
        {cristalao(44, 350, 1.9, '#7FE0D2', -4)}{cristalao(84, 346, 1.1, '#F59DC4', 12)}{cristalao(4, 368, 2.2, '#B79CEB', -8)}{pedrona(24, 374, 1, '#8E78D2')}
        {em(44, 78, 0.66, poca('#5FE0D0', '#9A85D6', 34, 24))}
        {rover(330, 396, 1, '#FFD45E')}
        {cratera(414, 404, 26, '#B8A6E8')}{cratera(200, 342, 18, '#B8A6E8')}{cratera(150, 418, 18, '#B8A6E8')}
      </>
    ),
  },

  celeste: {
    nome: 'Ilha das nuvens',
    ceu: ['#66BEF6', '#E6F4FB'],
    chao: '#B4DC8A',
    clima: 'brilhos',
    draw: () => (
      <>
        {nuvemQ(230, 142, 0.7)}
        {ilha(328, 168, 1, <g>{arvore(-14, -6, 0.6, '#F2A6C6', { flor: '#FFE3EE' })}<path d="M8 -8 V-30 H34 V-8Z" fill="#FFF6E4" /><path d="M2 -29 L21 -47 L40 -29Z" fill="#F0B64E" /></g>)}
        {ilha(196, 212, 0.8, arvore(0, -6, 0.62, '#8FCB86'))}
        <path d="M322 178 H348 V340 H320Z" fill="#A5DEF6" /><path d="M340 178 H348 V340 H339Z" fill="#8ACFEE" /><path className="water-fall" strokeDasharray="26 14" d="M327 184 V336 M335 184 V336" stroke="#FFFFFF" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        {moita(-20, 344, 250, 80, '#EAF5FC', 3)}{moita(210, 344, 290, 70, '#EAF5FC', 6)}{moita(-20, 346, 520, 40, '#FFFFFF', 8)}
        {chaoF('#B4DC8A', 322)}
        {/* pórtico de colunas */}
        <g data-tap="casa">{([[388, 1], [448, 1]] as P[]).map(([x]) => <g key={x}>{ret(x - 12, 212, 24, 142, '#FFFAEF')}{ret(x + 4, 212, 8, 142, '#E8DCC6')}{risco(`M${x - 5} 224 V342 M${x + 1} 224 V342`, '#EFE4D0', 2)}{ret(x - 17, 346, 34, 12, '#FFFFFF', 3)}{ret(x - 17, 204, 34, 12, '#FFFFFF', 3)}</g>)}{ret(364, 186, 110, 20, '#F9CF62', 3)}{pol([[358, 188], [480, 188], [419, 148]], '#FFFAEF')}<path d="M356 188 L419 146 L482 188" stroke="#F9CF62" strokeWidth="9" fill="none" strokeLinejoin="round" />{estrela(419, 174, 1, '#F0B64E', 0)}</g>
        {sinoDourado(330, 362, 0.72)}
        {arbusto(420, 372, 0.6, '#8FCB86', '#FFFFFF')}{arbusto(470, 388, 0.7, '#7FBF78', '#F9A8BE')}
        {em(-14, -24, 0.94, molduraArvore('#F6B4CE', '#C9A07A', { flor: '#FFF1F6' }))}
        {laguinho('#7FD0F2', '#A9C486')}
        {florChao(150, 408, '#F9A8BE', '#8CC264', 0.8)}{florChao(346, 410, '#FFFFFF', '#8CC264', 0.8)}
        {tufos('#9CCF72', [[180, 344, 0.5], [44, 416, 0.8], [440, 422, 0.8]])}
      </>
    ),
  },
};

