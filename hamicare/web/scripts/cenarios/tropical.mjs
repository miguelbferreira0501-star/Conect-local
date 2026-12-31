// Praia limpinha: morros verdes ao fundo, areia larga, dois coqueiros e um guarda-sol. O mar fica só na frente, numa
// enseada que faz curva e continua na página. A luz vem de cima, da esquerda: toda sombra cai para a direita, no chão.
import { c, coqueiro, el, em, garrafa, g, gira, l, moita, nuvem, p } from './kit.mjs';
const PALMA = ['#C48A56', '#9E683D', '#74BC5C', '#4F9E55'];
const SOMBRA = '#EDCB8E';
const estrela = (x, y, s, f, a = 0) => gira(a, x, y, ...[0, 72, 144, 216, 288].map((k) => `<path transform="translate(${x} ${y}) scale(${s} ${s * 0.72}) rotate(${k})" d="M-4.5 -2C-4 -9 -2 -13 0 -13C2 -13 4 -9 4.5 -2Z" fill="${f}"/>`), el(x, y, 5 * s, 3.6 * s, f));
const copa = (f, ...L) => L.map(([x, y, q]) => c(x, y, q, f)).join('');
export default [
  nuvem(300, 132, 0.95), nuvem(140, 160, 0.6),
  // morros e mato, em três distâncias (o de longe é mais azulado)
  p('M-10 230C40 196 96 190 150 214C196 180 262 176 316 208C366 184 430 186 490 216V290H-10Z', '#9AD3BE'),
  copa('#7CC58E', [96, 236, 30], [130, 226, 26], [164, 238, 28], [330, 234, 30], [366, 222, 28], [402, 236, 30]), p('M60 236H440V290H60Z', '#7CC58E'),
  p('M-10 248C60 226 120 236 190 258C270 262 350 228 490 240V300H-10Z', '#93CE72'), p('M-10 262C70 250 130 252 210 268C300 264 400 250 490 258V300H-10Z', '#76BA62'),
  moita(212, 268, 0.95, ['#5FAE62', '#4B9A56']), moita(256, 270, 0.7, ['#76BA62', '#5FA656']),
  // areia: a parte de trás mais dourada, a da frente mais clara
  p('M-10 268C90 256 170 272 250 266C340 258 420 262 490 258V430H-10Z', '#F0CB8A'), p('M-10 292C80 280 160 300 250 298C340 294 420 282 490 284V430H-10Z', '#F8D99A'),
  // sombras compridas no chão
  p('M92 306C130 300 176 304 214 314C180 318 128 318 92 312Z', SOMBRA), el(230, 314, 30, 6, SOMBRA),
  el(388, 332, 58, 9, SOMBRA),
  coqueiro(84, 309, 184, 26, PALMA), coqueiro(446, 292, 150, -28, PALMA),
  // guarda-sol inclinado, visto um pouco de cima, com a toalha embaixo
  em('M330 322L398 318L420 338L342 343Z', '#7ED0E0', p('M346 318L362 346M374 316L396 344', 'none', 'stroke="#FFFFFF" stroke-width="8"')), p('M342 343L420 338V341.4L342 346.6Z', '#5DB7CB'),
  l('M378 326L366 232', '#C98A57', 5), l('M379.6 326L374 282', '#A86F42', 2),
  em('M300 254C300 214 326 192 360 190C396 188 426 208 430 246C412 238 398 239 388 246C376 238 356 239 344 248C330 242 314 244 300 254Z', '#F2766B', p('M360 188C344 206 340 228 344 250C358 238 376 238 388 248C388 224 378 204 360 188Z', '#FFF6E6'), p('M362 184C410 190 424 220 424 256H446V184Z', '#D95C54', 'opacity=".55"')),
  p('M300 254C314 244 330 242 344 248C356 239 376 238 388 246C398 239 412 238 430 246C414 246 402 248 392 254C378 247 356 248 346 257C332 250 316 250 300 254Z', '#C9574F', 'opacity=".55"'), c(360, 189, 4.6, '#FFD35C'),
  estrela(138, 336, 1, '#F58C6B', 12), l('M300 356h7M313 353h3M420 362h6', '#E0B46E', 3),
  // o mar, só aqui na frente: enseada com a areia molhada e a espuma acompanhando a curva
  p('M-10 338C50 332 112 348 168 366C226 384 300 384 356 376C410 368 456 374 490 370V430H-10Z', '#E2B26C'),
  p('M-10 345C48 339 108 355 164 373C224 392 302 392 360 384C412 376 456 382 490 378V430H-10Z', '#FFFFFF'),
  p('M-10 353C46 347 102 363 158 381C222 401 304 400 364 392C414 385 456 390 490 386V430H-10Z', '#8FE3EF'),
  p('M-10 368C40 362 92 378 146 395C214 413 306 411 370 403C418 397 456 401 490 398V430H-10Z', '#5CCBE8'),
  p('M-10 396C60 392 120 414 200 420C300 426 400 416 490 414V430H-10Z', '#3FB9E0'),
  l('M54 366h18M80 369h5M392 394h22M422 393h5M226 406h18', '#D9F8FC', 2.8), garrafa(106, 398, 0.8, -16),
];
