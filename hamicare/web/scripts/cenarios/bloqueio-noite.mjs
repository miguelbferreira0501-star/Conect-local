// O mesmo quintal de noite, com lua e estrelinhas (papel de parede do Lumbi a partir das 18 h).
import { c, estrela, nuvem } from './kit.mjs';
import { cena } from './bloqueio-dia.mjs';
export const tamanho = [540, 1200];
const pontos = [[42, 58], [148, 60], [284, 48], [402, 40], [492, 132], [36, 262], [120, 372], [214, 452], [330, 402], [506, 330], [62, 560], [300, 566], [482, 520], [180, 612]];
export default cena({
  ceu: '#2C3566', ceu2: '#37427A', ceu3: '#45528E', morro: '#3F5C72', morro2: '#375466', cerca: '#B9BEDC', cercaS: '#9298C0',
  grama2: '#4B7560', grama: '#426B58', frente: '#395F50', sombra: '#305244', osso: '#D9DAEA',
  arvore: ['#3F6F5C', '#335D50', '#5B4B52', '#4F8169'], moita: ['#3F6F5C', '#335D50'], noite: [0.66, 0.68, 0.84],
}, [pontos.map(([x, y], i) => (i % 3 ? c(x, y, i % 2 ? 2.6 : 1.9, '#E9ECFF') : estrela(x, y, 6.5, '#FFE9A3'))),
  c(424, 430, 46, '#FFE9A8'), c(438, 418, 8, '#F4D98A'), c(408, 442, 6, '#F4D98A'), c(430, 450, 4.4, '#F4D98A'), nuvem(104, 494, 1.3, '#4F5C98', '#45528E')]);
