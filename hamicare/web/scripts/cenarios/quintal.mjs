// Quintal do Lumbi, atrás da página dele: casinha com ossinho, hidrante, bolinha e uma cerca baixa ao fundo.
// Faixa de 1440×300 centrada na tela: no celular aparecem x 525–915. O cartão da página começa em y 196, no gramado liso.
import { arvore, c, el, em, flor, g, l, moita, nuvem, osso, p, r } from './kit.mjs';
export const tamanho = [1440, 300];
const V = ['#7FC468', '#69AF58', '#93704F', '#9AD67F'];
const varas = Array.from({ length: 61 }, (_, i) => i * 24);
const casa = (x, y, s) => g(x, y, s,
  el(58, 1, 84, 8, '#7DB95B'),
  // lado e telhado
  em('M84 0L124 -13V-64L84 -50Z', '#DDA565', l('M80 -15.7L130 -32M80 -32.7L130 -49', '#C98F50', 2)),
  em('M41 -97L84 -110L135 -61L91 -42Z', '#D9574F', l('M52 -78.5L112 -98M69 -61.5L130 -81.5', '#C04A46', 2.4)),
  // frente
  em('M0 0V-48L42 -90L84 -48V0Z', '#F6CB8B', p('M62 -90H90V2H62Z', '#EEBD78'), l('M0 -17H84M0 -34H84', '#E6B26C', 2)),
  em('M19 0V-26A23 23 0 0 1 65 -26V0Z', '#7A4A35', p('M19 0V-8Q42 -18 65 -8V0Z', '#F58B7A'), p('M50 -52H70V2H50Z', '#5F3828', 'opacity=".45"')),
  l('M19 0V-26A23 23 0 0 1 65 -26V0', '#FFF1D2', 4),
  p('M-10 -44L42 -97L94 -44L87 -37L42 -82L-3 -37Z', '#F0766A'), p('M42 -97L94 -44L87 -37L42 -82Z', '#E5665D'),
  osso(42, -61, 0.86, '#FFF8E8'));
const hidrante = (x, y, s) => g(x, y, s, el(2, 0, 19, 4.4, '#7DB95B'),
  r(-14, -7, 28, 7, 2.5, '#D9574F'), em('M-10 -6V-34C-10 -46 10 -46 10 -34V-6Z', '#F0766A', p('M3 -50H14V0H3Z', '#D9574F')),
  r(-13, -35, 26, 5, 2.5, '#FFD98A'), r(-17, -25, 8, 10, 2.5, '#F9A396'), r(9, -25, 8, 10, 2.5, '#C04A46'), c(0, -20, 4.4, '#FFD98A'), r(-3.5, -48, 7, 6, 2, '#FFD98A'));
const bola = (x, y, s) => g(x, y, s, el(1, 10, 11, 2.8, '#7DB95B'), em('M-10 0A10 10 0 1 1 10 0A10 10 0 1 1 -10 0Z', '#5AA9F2', p('M2 -12C12 -4 10 8 0 12H14V-12Z', '#3F8CEB'), l('M-10 -4Q0 3 10 -4', '#FFFFFF', 3)));
export default [
  nuvem(712, 108, 0.5), nuvem(806, 92, 0.34), nuvem(330, 84, 0.6), nuvem(1110, 88, 0.6), nuvem(90, 98, 0.5), nuvem(1340, 100, 0.5),
  // morros
  p('M0 156C120 118 240 120 360 150C470 112 600 116 700 146C800 112 930 116 1040 150C1150 116 1290 120 1440 152V220H0Z', '#C4E9BC'),
  p('M0 172C160 148 300 150 420 168C560 142 700 146 820 166C960 144 1120 146 1240 166C1320 152 1400 154 1440 160V220H0Z', '#AFDFA0'),
  // cerca
  r(0, 157, 1440, 4.6, 0, '#FFF6E4'), r(0, 169, 1440, 4.6, 0, '#F1E2C6'),
  varas.map((x) => p(`M${x} 181V152L${x + 5} 146.5L${x + 10} 152V181Z`, '#FFFBF1') + p(`M${x + 6.5} 181V148L${x + 10} 152V181Z`, '#EFE0C4')),
  // gramado
  p('M0 178C240 170 480 174 720 172C960 170 1200 175 1440 176V300H0Z', '#B4E08C'), p('M0 190C260 182 500 194 720 188C940 183 1180 194 1440 186V300H0Z', '#A5D67E'),
  el(888, 185, 30, 4.4, '#86C163'), arvore(884, 185, 104, V), moita(852, 187, 0.62, ['#7FC468', '#69AF58']), arvore(430, 184, 110, V), arvore(1080, 184, 96, V), arvore(200, 184, 92, V), arvore(1300, 184, 108, V),
  casa(556, 192, 0.98),
  hidrante(800, 193, 0.86), bola(741, 185, 0.86),
  flor(708, 187, 0.7, '#FFFFFF'), flor(832, 193, 0.7, '#FFC2D3'),
];
