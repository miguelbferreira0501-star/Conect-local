// A Clareira dos amigos (tela em pé, 400×866): a casa mora dentro da árvore gigante, com riacho e ponte. Regras do desenho em pecas.tsx.
import type { Lugar } from './tipo';
import { moita, montanha, org, pinheiro, pol, ret, risco, varios } from '../arenas/kit';
import { samambaia } from '../arenas/terra';
import { C, caminhoQ, chaoQ, colina, encosta, gomos, janQ, lago, lampiao, lenha, nuvemQ, pisadas, portaR } from './pecas';
import { canteiros, cogu } from './pecasTerra';

export const clareira: Lugar = {
  ceu: ['#6CC6F0', '#CFF0E6'],
  chao: '#9CC765',
  clima: 'folhas',
  draw: (t) => (
    <>
      {nuvemQ(206, 196, 0.6)}
      {montanha(86, 340, 170, 120, '#8ECBE0')}
      {moita(40, 350, 200, 118, '#9AD3BE', 5)}
      {varios(4, (i) => pinheiro(70 + i * 40, 350, 1.25 + (i % 2) * 0.35, i % 2 ? '#4F9C86' : '#5FAE92'))}
      {colina([[-20, 336], [80, 320], [170, 334], [240, 322], [420, 330]], '#79B764')}
      {chaoQ('#9CC765')}{encosta('#82B44E')}{caminhoQ('#C0D97F')}
      {/* árvore-casa */}
      <g data-tap="casa">
        <path d="M150 408 C182 398 198 372 206 330 C216 270 214 190 200 120 L182 60 L212 48 C222 74 230 90 238 104 L236 -20 H440 V408 C420 402 404 398 392 404 C372 394 350 394 330 402 H232 C214 396 196 400 180 404 C168 400 158 402 150 408Z" fill="#9A6242" />
        <path d="M372 -20 H440 V408 C420 402 404 398 392 404 C388 330 404 240 392 150 C388 90 380 40 372 -20Z" fill="#7E4D33" />
        <path d="M150 408 C182 398 198 372 206 330 C212 300 214 262 212 226 C224 280 222 350 200 384 C190 398 172 404 150 408Z" fill="#B57850" />
        {risco('M250 40 C246 90 252 130 248 168 M348 30 C344 70 352 110 346 140 M366 180 C360 220 368 260 362 300 M232 190 C230 220 236 250 230 276', '#7E4D33', 6)}
        {risco('M206 118 C200 98 194 82 188 66', '#B57850', 6)}
      </g>
      {/* janelas e varandinha */}
      {janQ(t, 330, 156, 54, 54, { f: 'redonda', c: '#E9B878', v: '#8CCBE4' })}
      {janQ(t, 250, 214, 34, 34, { f: 'redonda', c: '#E9B878' })}
      <g>{pol([[288, 200], [420, 200], [420, 212], [282, 212]], '#C98A55')}{pol([[282, 212], [420, 212], [420, 220], [288, 220]], '#A56B3F')}{varios(9, (i) => ret(292 + i * 15, 178, 5, 24, '#DBA067', 2))}{ret(286, 173, 134, 7, '#E9B878', 3)}{risco('M300 220 L316 246 M392 220 L378 246', '#A56B3F', 6)}</g>
      {portaR('q4', 300, C + 4, 50, '#F4C98A', '#C9814E', { placa: '#E79A4E' })}
      {lampiao(t, 222, 300, '#5D4A38', 1.1)}
      {/* musgo e cogumelos na casca */}
      {org([[356, 398], [360, 372], [386, 362], [410, 372], [424, 398]], '#6DB05A')}{org([[384, 400], [392, 384], [416, 380], [430, 400]], '#86C46A')}
      <g data-tap="cogumelo"><path d="M212 262 C196 260 190 250 194 246 C202 240 214 244 218 252Z" fill="#F08A5C" /><path d="M214 282 C200 282 194 272 197 268 C204 263 214 266 219 273Z" fill="#F6A676" /></g>
      {gomos([[196, 44, 34], [232, 20, 40], [286, 30, 44], [346, 22, 50], [404, 40, 46], [204, -8, 36]], '#3F8E58')}{gomos([[200, 18, 34], [240, 0, 40], [300, 4, 46], [364, -4, 52], [418, 14, 40]], '#5BB06C')}
      <path d="M262 30 q9 9 18 0 M318 36 q9 9 18 0 M372 30 q9 9 18 0" stroke="#3F8E58" strokeWidth="4" fill="none" strokeLinecap="round" />
      {pisadas('#D8A878')}
      {cogu(186, 420, 1.5)}{cogu(168, 424, 1, '#F6A24E')}
      {lenha(368, 474, 0.8, '#B97A4E')}
      {/* riacho e pontezinha */}
      <g transform="translate(16 34)">{lago('#62B8E6', '#6E8A42')}
      <g><path d="M34 512 C44 470 96 440 142 430 L166 446 C120 458 76 486 66 524Z" fill="#7E5236" transform="translate(0 7)" /><path d="M34 508 C44 466 96 436 142 426 L166 442 C120 454 76 482 66 520Z" fill="#D09A62" />{risco('M44 486 L74 504 M56 470 L84 488 M72 457 L98 474 M92 446 L116 463 M114 437 L138 453', '#A8744C', 3)}{risco('M36 508 V478 M64 462 V434 M104 440 V414 M142 428 V402', '#B97A4E', 6)}{risco('M36 482 C48 456 72 436 104 418 C118 411 130 407 142 406', '#E0AE78', 5)}</g></g>
      {/* pinheiros da moldura */}
      {pinheiro(16, 428, 4.3, '#3F8E72')}{pinheiro(-40, 452, 4.6, '#2F7D66')}{samambaia(10, 452, 1.5, '#5FA54E')}
            {samambaia(392, 566, 1.4, '#5FA54E')}
      {cogu(364, 646, 1.1, '#F6A24E')}
      {canteiros('#84B650', '#74AA48', ['#FFFFFF', '#FFE28A', '#D9C4F6'])}
    </>
  ),
};
