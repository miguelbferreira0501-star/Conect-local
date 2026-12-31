// Peças do desenho chapado dos cenários: formas grandes, 2 ou 3 tons por peça e nenhuma textura.
// Quadro de 480×430: no celular aparecem x 45–435 e y 100–430; o Lumbi fica em x 175–305, y 270–415.
export const W = 480, H = 430;
let n = 0;
export const p = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
export const c = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
export const el = (x, y, a, b, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
export const r = (x, y, w, h, q, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${e}/>`;
export const l = (d, s, w = 2, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
export const g = (x, y, s, ...k) => `<g transform="translate(${x} ${y}) scale(${Array.isArray(s) ? s.join(' ') : s})">${k.join('')}</g>`;
export const gira = (a, x, y, ...k) => `<g transform="rotate(${a} ${x} ${y})">${k.join('')}</g>`;
/** Forma com a sombra e os detalhes presos dentro dela. */
export const em = (d, f, ...k) => { const i = `c${n++}`; return `<clipPath id="${i}"><path d="${d}"/></clipPath><path d="${d}" fill="${f}"/><g clip-path="url(#${i})">${k.join('')}</g>`; };
export const zera = () => { n = 0; };

export const osso = (x, y, s, f, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})" fill="${f}"><rect x="-9" y="-3.2" width="18" height="6.4" rx="2"/><circle cx="-9.5" cy="-3.4" r="4.3"/><circle cx="-9.5" cy="3.4" r="4.3"/><circle cx="9.5" cy="-3.4" r="4.3"/><circle cx="9.5" cy="3.4" r="4.3"/></g>`;
export const pata = (x, y, s, f) => g(x, y, s, `<g fill="${f}"><ellipse cx="0" cy="3" rx="5" ry="4.2"/><ellipse cx="-6" cy="-2" rx="2" ry="2.7"/><ellipse cx="-2.2" cy="-5" rx="2" ry="2.8"/><ellipse cx="2.2" cy="-5" rx="2" ry="2.8"/><ellipse cx="6" cy="-2" rx="2" ry="2.7"/></g>`);

/** Praça redonda embaixo da construção. */
export const praca = (x, y, a, b, [luz, tom, borda]) => el(x, y + 6, a, b, borda) + el(x, y, a, b, luz) + el(x, y, a * 0.68, b * 0.62, 'none', `stroke="${tom}" stroke-width="2.6"`);

/** Pedestal baixo, visto um pouco de cima, com degraus. */
export const pedestal = (x, y, w, h, [topo, frente, sombra, degrau]) => {
  const k = h * 0.55;
  return p(`M${x - w / 2 + k} ${y - h}H${x + w / 2 - k}L${x + w / 2} ${y}H${x - w / 2}Z`, topo) + p(`M${x + w * 0.12} ${y - h}H${x + w / 2 - k}L${x + w / 2} ${y}H${x + w * 0.24}Z`, sombra) +
    r(x - w / 2, y, w, 7, 0, frente) + r(x + w * 0.24, y, w * 0.26, 7, 0, sombra, 'opacity=".6"') +
    p(`M${x - w * 0.3} ${y - h + 2}H${x - w * 0.02}L${x - w * 0.02} ${y + 7}H${x - w * 0.36}Z`, degrau) + [0.25, 0.55, 0.85].map((t) => l(`M${x - w * (0.31 + 0.05 * t)} ${y - h + (h + 5) * t}H${x - w * 0.02}`, frente, 1.8)).join('');
};

/** Cabeça do nosso cachorro (centro em -20,-65). */
const testa = ([b, sh, hi, o, oe, t], olhos = 'feliz') => [
  // cabeça larga e baixinha
  em('M-60 -60C-62 -88 -44 -101 -20 -101C5 -101 22 -88 20 -60C19 -38 2 -30 -20 -30C-42 -30 -59 -38 -60 -60Z', b, p('M-4 -106C14 -84 12 -50 -10 -26H30V-106Z', sh)),
  p('M-44 -96C-64 -100 -79 -84 -81 -62C-83 -44 -72 -36 -63 -44C-53 -54 -54 -76 -36 -91Z', o), p('M-79 -72C-84 -48 -73 -36 -63 -44C-70 -46 -76 -56 -79 -72Z', oe),
  p('M4 -96C24 -100 39 -84 41 -62C43 -44 32 -36 23 -44C13 -54 14 -76 -4 -91Z', o), p('M41 -62C43 -44 32 -36 23 -44C33 -48 35 -66 29 -86C36 -80 40 -72 41 -62Z', oe),
  el(-20, -51, 17, 12, hi), p('M-26 -59C-26 -63 -14 -63 -14 -59C-14 -55 -18 -53 -20 -53C-22 -53 -26 -55 -26 -59Z', t), l('M-20 -53V-50M-27 -49C-26 -45 -21 -45 -20 -49C-19 -45 -14 -45 -13 -49', t, 2),
  olhos === 'feliz' ? l('M-46 -62C-44 -67 -37 -67 -35 -62M-5 -62C-3 -67 4 -67 6 -62', t, 2.6) : c(-40, -64, 4.2, t) + c(0, -64, 4.2, t),
].join('');
export const cabeca = (x, y, s, cores, olhos) => g(x, y, s, g(20, 65, 1, testa(cores, olhos)));
/** Cachorro deitado (estátua, arbusto podado, neve…): sempre o nosso, de orelha caída. cores: corpo, sombra, luz, orelha, orelha escura, traço. */
export const cao = (x, y, s, [b, sh, hi, o, oe, t], { olhos = 'feliz', extra = '', atras = '', rosto = '' } = {}) => g(x, y, s,
  atras,
  p('M72 -14C96 -14 104 -34 97 -52C94 -60 83 -57 85 -48C88 -36 82 -28 68 -28Z', o),
  em('M-30 0C-38 -34 -8 -60 32 -58C66 -56 84 -36 82 -12C82 -4 78 0 70 0Z', b, p('M44 -62C62 -48 58 -20 30 4H90V-62Z', sh)),
  em('M28 0C22 -28 36 -44 56 -44C76 -44 86 -28 82 0Z', b, p('M64 -46C78 -32 76 -12 66 4H92V-46Z', sh)),
  l('M29 -10C27 -28 38 -43 54 -44', sh, 2.6),
  p('M20 0C18 -14 30 -17 44 -15C54 -14 58 -8 57 0Z', hi), l('M32 -5V0M42 -5V0', sh, 2.2),
  p('M-40 -30C-32 -14 -10 -12 4 -30L2 -4H-36Z', hi),
  p('M-58 0C-60 -13 -50 -18 -38 -17C-27 -16 -23 -10 -24 0Z', b), l('M-49 -6V0M-39 -6V0', sh, 2.4),
  p('M-20 0C-22 -13 -12 -18 0 -17C11 -16 15 -10 14 0Z', b), p('M4 -16.5C12 -15 15 -10 14 0H5C7 -6 7 -12 4 -16.5Z', sh), l('M-11 -6V0M-1 -6V0', sh, 2.4),
  testa([b, sh, hi, o, oe, t], olhos),
  rosto, extra);

/** Coqueiro de folhas chapadas. */
export const coqueiro = (x, y, h, inc, [tr, trs, f, fs]) => {
  const tx = x + inc, ty = y - h, q = (a, b) => `M${a} ${y}C${a + inc * 0.05} ${y - h * 0.45} ${tx - inc * 0.45 + b} ${y - h * 0.8} ${tx + b} ${ty}`;
  const folha = (a, s, cor) => `<g transform="translate(${tx} ${ty}) rotate(${a}) scale(${s})">${p('M0 -4C18 -20 46 -18 62 6C54 2 50 3 47 8C43 1 38 1 35 7C31 0 26 0 23 6C19 0 13 0 10 5C7 2 3 2 0 4Z', cor)}</g>`;
  return l(q(x, 0), tr, h * 0.075) + l(q(x + h * 0.022, 2), trs, h * 0.03) + [0.2, 0.36, 0.52, 0.68, 0.84].map((t) => { const bx = x + inc * (t * t * 0.9 + 0.02), by = y - h * t; return l(`M${bx - h * 0.03} ${by}q${h * 0.03} ${h * 0.02} ${h * 0.062} 0`, trs, 2); }).join('') +
    folha(-62, h / 170, fs) + folha(-14, h / 150, fs) + `<g transform="translate(${tx * 2} 0) scale(-1 1)">${folha(-50, h / 160, fs)}${folha(6, h / 150, f)}${folha(44, h / 190, fs)}</g>` + folha(20, h / 150, f) + folha(58, h / 200, f) + folha(-36, h / 160, f) + c(tx - 4, ty + 6, h * 0.034, '#8A5532') + c(tx + 5, ty + 7, h * 0.034, '#A66B3F');
};

/** Pinheiro de três saias, claro de um lado e escuro do outro. */
export const pinheiro = (x, y, h, [v, vs, tr], neve = '') => {
  const saia = (yb, w, a) => em(`M${x} ${yb - a}C${x + w * 0.2} ${yb - a * 0.5} ${x + w * 0.6} ${yb - a * 0.2} ${x + w} ${yb}Q${x + w * 0.75} ${yb + a * 0.1} ${x + w * 0.5} ${yb}Q${x + w * 0.25} ${yb + a * 0.14} ${x} ${yb + a * 0.04}Q${x - w * 0.25} ${yb + a * 0.14} ${x - w * 0.5} ${yb}Q${x - w * 0.75} ${yb + a * 0.1} ${x - w} ${yb}C${x - w * 0.6} ${yb - a * 0.2} ${x - w * 0.2} ${yb - a * 0.5} ${x} ${yb - a}Z`, v,
    p(`M${x + w * 0.08} ${yb - a}L${x + w * 0.22} ${yb + a}H${x + w * 1.2}V${yb - a}Z`, vs), neve ? p(`M${x - w} ${yb - a}H${x + w}V${yb - a * 0.42}Q${x + w * 0.3} ${yb - a * 0.62} ${x + w * 0.2} ${yb - a * 0.34}Q${x + w * 0.06} ${yb - a * 0.58} ${x - w * 0.08} ${yb - a * 0.3}Q${x - w * 0.2} ${yb - a * 0.55} ${x - w * 0.4} ${yb - a * 0.3}Z`, neve) : '');
  return r(x - h * 0.035, y - h * 0.18, h * 0.07, h * 0.18, 1, tr) + saia(y - h * 0.12, h * 0.3, h * 0.42) + saia(y - h * 0.36, h * 0.24, h * 0.38) + saia(y - h * 0.6, h * 0.17, h * 0.4);
};
/** Árvore redonda. */
export const arvore = (x, y, h, [v, vs, tr, vl]) => p(`M${x - h * 0.04} ${y}L${x - h * 0.03} ${y - h * 0.5}H${x + h * 0.03}L${x + h * 0.05} ${y}Z`, tr) + em(`M${x - h * 0.3} ${y - h * 0.42}C${x - h * 0.42} ${y - h * 0.62} ${x - h * 0.3} ${y - h * 0.8} ${x - h * 0.17} ${y - h * 0.82}C${x - h * 0.1} ${y - h * 1.02} ${x + h * 0.14} ${y - h * 1.02} ${x + h * 0.18} ${y - h * 0.84}C${x + h * 0.34} ${y - h * 0.8} ${x + h * 0.4} ${y - h * 0.6} ${x + h * 0.3} ${y - h * 0.42}C${x + h * 0.2} ${y - h * 0.32} ${x - h * 0.2} ${y - h * 0.32} ${x - h * 0.3} ${y - h * 0.42}Z`, v, p(`M${x + h * 0.1} ${y - h * 1.1}C${x + h * 0.26} ${y - h * 0.7} ${x + h * 0.1} ${y - h * 0.5} ${x - h * 0.3} ${y - h * 0.42}V${y}H${x + h}V${y - h * 1.1}Z`, vs), vl ? el(x - h * 0.12, y - h * 0.78, h * 0.09, h * 0.05, vl) : '');
/** Moita em leque (samambaia) e moita redonda. */
export const leque = (x, y, s, [v, vs]) => g(x, y, s, [-78, -52, -26, 0, 26, 52, 78].map((a, i) => `<path transform="rotate(${a})" d="M0 0C-7 -10 -6 -22 0 -30C6 -22 7 -10 0 0Z" fill="${i % 2 ? vs : v}"/>`).join(''), p('M-24 3C-20 -6 -12 -4 -8 -8C-2 -12 6 -10 10 -5C16 -8 22 -4 24 3Z', vs));
export const moita = (x, y, s, [v, vs]) => g(x, y, s, em('M-30 0C-36 -12 -26 -22 -16 -20C-12 -32 8 -34 14 -22C26 -24 36 -10 30 0Z', v, p('M10 -36C18 -18 6 -6 -26 -3V6H44V-36Z', vs)));
export const flor = (x, y, s, f, m = '#FFD35C') => g(x, y, s, [0, 72, 144, 216, 288].map((a) => `<ellipse transform="rotate(${a})" cx="0" cy="-4" rx="2.8" ry="3.8" fill="${f}"/>`).join(''), c(0, 0, 2.3, m));
export const nuvem = (x, y, s, f = '#FFFFFF', fs = '#E3F3FD') => g(x, y, s, em('M-44 0C-54 -1 -54 -16 -40 -16C-38 -30 -18 -34 -10 -24C-2 -40 26 -36 26 -18C40 -22 52 -2 38 0Z', f, p('M-60 -4C-30 -12 10 -2 50 -12V6H-60Z', fs)));
/** Pedras empilhadas. */
export const pedra = (x, y, s, [a, b, d]) => g(x, y, s, em('M-24 0C-28 -14 -14 -24 0 -22C16 -22 28 -12 24 0Z', b, p('M-22 -26H12C10 -14 -8 -12 -28 -8Z', a), p('M10 -26C16 -14 10 -6 6 4H34V-26Z', d)));
/** Manchinhas do chão da frente. */
export const manchas = (L, f) => L.map(([x, y, w]) => p(`M${x - w} ${y}C${x - w} ${y - 5} ${x - w * 0.4} ${y - 4} ${x - w * 0.2} ${y - 4.5}C${x + w * 0.1} ${y - 7} ${x + w * 0.5} ${y - 4} ${x + w * 0.7} ${y - 4}C${x + w * 1.1} ${y - 3} ${x + w} ${y + 2} ${x + w * 0.6} ${y + 2}C${x + w * 0.3} ${y + 5} ${x - w * 0.4} ${y + 5} ${x - w * 0.6} ${y + 3}C${x - w * 0.9} ${y + 3} ${x - w} ${y + 2} ${x - w} ${y}Z`, f)).join('');
/** Chão do meio (com a faixa de sombra e a de luz). */
export const terreno = ([a, b, d]) => p('M-10 242C100 234 380 234 490 242V430H-10Z', a) + p('M-10 264C60 260 84 290 156 304C240 320 380 308 490 288V430H-10Z', b) + p('M250 304C330 288 420 292 490 278V318C400 316 320 322 250 304Z', d);
/** Chão da frente, liso: é onde o Lumbi fica e a página continua nele. */
export const frente = (f) => p('M-10 344C60 336 100 344 160 340C240 332 330 336 390 344C430 348 460 340 490 342V430H-10Z', f);
/** Porta em arco com duas folhas. */
export const porta = (x, y, w, h, [moldura, a, b, t]) => p(`M${x - w / 2 - 6} ${y}V${y - h + w / 2}A${w / 2 + 6} ${w / 2 + 6} 0 0 1 ${x + w / 2 + 6} ${y - h + w / 2}V${y}Z`, moldura) + em(`M${x - w / 2} ${y}V${y - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y - h + w / 2}V${y}Z`, a, p(`M${x} ${y - h - 5}H${x + w}V${y + 5}H${x}Z`, b), l(`M${x} ${y - h}V${y}`, t, 2.2)) + c(x - 5, y - h * 0.4, 2.2, '#FFD678') + c(x + 5, y - h * 0.4, 2.2, '#FFD678');
export const janela = (x, y, q, m, a = '#FFE9A3', b = '#FFD678') => c(x, y, q + 3.5, m) + c(x, y, q, a) + p(`M${x - q} ${y}A${q} ${q} 0 0 0 ${x + q} ${y}Z`, b) + l(`M${x} ${y - q}V${y + q}M${x - q} ${y}H${x + q}`, m, 2.3);
/** Toldo listrado de bico redondo. */
export const toldo = (x, y, w, h, n, a, b, s) => Array.from({ length: n }, (_, i) => { const u = w / n, X = x + i * u; return p(`M${X} ${y}H${X + u}V${y + h}A${u / 2} ${u / 2} 0 0 1 ${X} ${y + h}Z`, i % 2 ? b : a); }).join('') + r(x, y, w, 3.5, 0, s, 'opacity=".5"');
export const bandeirinha = (x, y, f, h = 24, m = '#9A6A40') => l(`M${x} ${y}V${y - h}`, m, 2.4) + p(`M${x + 1} ${y - h}C${x + 8} ${y - h - 4} ${x + 13} ${y - h + 4} ${x + 21} ${y - h}V${y - h + 12}C${x + 13} ${y - h + 16} ${x + 8} ${y - h + 8} ${x + 1} ${y - h + 12}Z`, f);
export const estrela = (x, y, q, f) => p(Array.from({ length: 10 }, (_, i) => { const a = i * 0.6283 - 1.5708, z = i % 2 ? q * 0.5 : q; return `${i ? 'L' : 'M'}${(x + Math.cos(a) * z).toFixed(1)} ${(y + Math.sin(a) * z).toFixed(1)}`; }).join('') + 'Z', f, `stroke="${f}" stroke-width="${q * 0.3}" stroke-linejoin="round"`);
export const cratera = (x, y, a, f, b) => el(x, y, a, a * 0.26, b) + el(x, y + a * 0.06, a * 0.86, a * 0.19, f);
export const cogumelo = (x, y, s, a = '#E8695B', b = '#C94E48') => g(x, y, s, em('M-5 -16C-4 -8 -8 -4 -7 0H7C8 -4 4 -8 5 -16Z', '#FFF3DC', p('M1 -18H10V2H2Z', '#E6D3B4')), em('M-18 -14C-18 -34 18 -34 18 -14C10 -10 -10 -10 -18 -14Z', a, p('M5 -34C10 -24 8 -16 2 -8H22V-34Z', b), c(-8, -21, 3, '#FFF3DC'), c(3, -26, 2.6, '#FFF3DC'), c(10, -18, 2.4, '#FFF3DC')));
/** Beira-d'água em primeiro plano: a margem molhada, a espuma e três ondas; a última cor é a da página. `entre`: o que boia entre as ondas. */
const onda = (y, a, n, f, fase = 0) => { const u = 500 / n; let d = `M-10 ${y}`; for (let i = 0; i < n; i++) { const x = -10 + u * i, k = (i + fase) % 2 ? 0.55 : 1; d += `C${x + u * 0.3} ${y - a * k} ${x + u * 0.7} ${y - a * k} ${x + u} ${y + (i % 2 ? 1.5 : -1.5)}`; } return p(`${d}V430H-10Z`, f); };
export const beira = (y, [molhado, espuma, a, b, d, brilho], entre = ['', '', '']) => [
  p(`M-10 ${y - 4}C50 ${y - 16} 118 ${y + 2} 182 ${y - 2}C250 ${y - 6} 312 ${y - 14} 372 ${y - 4}C420 ${y + 3} 458 ${y - 8} 490 ${y - 6}V430H-10Z`, molhado),
  p(`M-10 ${y + 5}C44 ${y - 7} 116 ${y + 11} 182 ${y + 7}C250 ${y + 2} 312 ${y - 5} 372 ${y + 5}C420 ${y + 12} 458 ${y + 1} 490 ${y + 3}V430H-10Z`, espuma),
  p(`M-10 ${y + 12}C40 ${y + 1} 112 ${y + 19} 182 ${y + 15}C250 ${y + 10} 314 ${y + 3} 372 ${y + 13}C420 ${y + 20} 458 ${y + 9} 490 ${y + 11}V430H-10Z`, a),
  l(`M52 ${y + 20}h22M80 ${y + 20}h5M214 ${y + 22}h26M392 ${y + 24}h20M418 ${y + 24}h4`, brilho, 2.6), entre[0],
  onda(y + 32, 9, 6, b), l(`M150 ${y + 38}h24M180 ${y + 38}h5M320 ${y + 36}h18`, brilho, 2.4, 'opacity=".75"'), entre[1],
  onda(y + 54, 8, 5, d, 1), entre[2],
].join('');
/** Garrafinha com um bilhete dentro. */
export const garrafa = (x, y, s, a = -24) => gira(a, x, y, g(x, y, s, p('M-26 -8C-26 -12 -22 -13 -16 -13H4C10 -13 12 -8 18 -6H27V6H18C12 8 10 13 4 13H-16C-22 13 -26 12 -26 8Z', '#D9F6F4'), r(-19, -6.5, 23, 13, 3, '#FFF3DC'), osso(-7.5, 0, 0.55, '#F2766B'), p('M-24 -8C-20 -11 -10 -11 2 -10C-8 -8 -18 -8 -22 -4Z', '#FFFFFF', 'opacity=".8"'), r(26, -7, 9, 14, 3, '#C98A57')));
/** Boia de cachorrinho. */
export const boia = (x, y, s) => g(x, y, s, el(0, 0, 34, 13, '#F2766B'), p('M-34 0A34 13 0 0 0 34 0C34 9 20 17 0 17C-20 17 -34 9 -34 0Z', '#D95C54'), p('M-24 -9.2L-14 -11.8L-9 -4.4L-20 -2.5ZM14 -11.8L24 -9.2L20 -2.5L9 -4.4ZM-22 14L-19 5L-9 7L-11 16ZM22 14L19 5L9 7L11 16Z', '#FFF6EA'), el(0, -1.5, 18, 5.6, '#2E9CC9'));
export const vitoria = (x, y, s, [v, vs], fl) => g(x, y, s, el(0, 2.5, 30, 8.5, vs), p('M30 0A30 8.5 0 1 1 14 -7.5L3 0Z', v), l('M0 0L-22 -3M0 0L-14 5M0 0L6 7', vs, 1.6), fl ? [-50, -25, 0, 25, 50].map((a) => `<path transform="translate(-6 -2) rotate(${a})" d="M0 0C-6 -5 -5 -14 0 -19C5 -14 6 -5 0 0Z" fill="${Math.abs(a) > 30 ? '#F58CA8' : a ? '#FFAFC4' : '#FFD0DC'}"/>`).join('') + c(-6, -4, 3, '#FFD678') : '');
export const patinho = (x, y, s) => g(x, y, s, p('M-20 2C-22 -10 -14 -9 -8 -7C-3 -5 0 -6 1 -9C-4 -16 -1 -26 9 -26C19 -26 22 -17 18 -10C21 -5 20 6 8 8H-10C-16 8 -20 6 -20 2Z', '#FFD35C'), p('M-9 -2C-3 -4 5 -3 7 1C3 6 -6 6 -9 -2Z', '#F0B435'), p('M17 -19C22 -21 27 -19 27 -16C25 -13 20 -13 17 -14Z', '#F2945C'), c(10.5, -18.5, 1.9, '#4A3526'));
/** Casinha de cachorro em 3/4, com o ossinho na frente. */
export const casa = (x, y, s) => g(x, y, s,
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
export const svgDe = (W, H, ...k) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 2.5}" height="${H * 2.5}">${k.join('')}</svg>`;
export const svg = (...k) => svgDe(W, H, ...k);
