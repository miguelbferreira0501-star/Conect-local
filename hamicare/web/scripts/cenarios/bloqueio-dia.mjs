// Papel de parede do Lumbi (tela de bloqueio), em pé: céu limpo em cima (o relógio do celular fica ali) e o quintal
// embaixo. O Lumbi é desenhado por cima pelo app, com os pés em y 948 (src/lib/telaBloqueio.tsx).
import { arvore, c, casa, el, flor, g, moita, nuvem, osso, p, r } from './kit.mjs';
export const tamanho = [540, 1200];
/** Escurece as cores de um pedaço do desenho (a casinha e as flores, de noite). */
const tinge = (t, k) => !k ? t : t.replace(/#([0-9A-F]{6})/gi, (_, h) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * k[i / 2]).toString(16).padStart(2, '0')).join(''));
const varas = Array.from({ length: 24 }, (_, i) => i * 24 - 12);
export const cena = (q, ceu) => [
  r(0, 0, 540, 1200, 0, q.ceu), el(270, 760, 620, 330, q.ceu2), el(270, 800, 520, 220, q.ceu3), ceu,
  // morros
  p('M0 716C70 676 150 676 226 708C300 664 420 660 540 706V860H0Z', q.morro),
  p('M0 748C90 716 190 722 280 748C360 716 460 712 540 734V860H0Z', q.morro2),
  // cerca
  r(0, 752, 540, 7, 0, q.cerca), r(0, 772, 540, 7, 0, q.cercaS),
  varas.map((x) => p(`M${x} 794V746L${x + 8} 737L${x + 16} 746V794Z`, q.cerca) + p(`M${x + 10} 794V739L${x + 16} 746V794Z`, q.cercaS)),
  // gramado
  p('M0 786C120 772 260 780 540 774V1200H0Z', q.grama2), p('M0 812C150 796 330 818 540 802V1200H0Z', q.grama),
  p('M0 1040C140 1012 330 1040 540 1010V1200H0Z', q.frente),
  el(478, 800, 58, 8, q.sombra), arvore(470, 800, 214, q.arvore), moita(404, 804, 1.1, q.moita),
  tinge(casa(26, 822, 1.32), q.noite).replaceAll(tinge('#7DB95B', q.noite), q.sombra),
  el(270, 950, 118, 15, q.sombra),
  tinge([flor(66, 900, 1.2, '#FFFFFF'), flor(470, 890, 1.2, '#FFC2D3'), flor(438, 1098, 1.4, '#FFFFFF'), flor(92, 1080, 1.4, '#FFC2D3')].join(''), q.noite),
  g(414, 962, 1.5, osso(0, 0, 1, q.osso, -16)),
];
export default cena({
  ceu: '#BFE6FB', ceu2: '#D3EEFC', ceu3: '#E6F6FD', morro: '#C4E9BC', morro2: '#AFDFA0', cerca: '#FFFBF1', cercaS: '#EFE0C4',
  grama2: '#B4E08C', grama: '#A5D67E', frente: '#97CB70', sombra: '#86BD62', osso: '#FFF8E8',
  arvore: ['#7FC468', '#69AF58', '#93704F', '#9AD67F'], moita: ['#7FC468', '#69AF58'],
}, [nuvem(96, 470, 1.5), nuvem(438, 392, 1.15), nuvem(330, 598, 0.8)]);
