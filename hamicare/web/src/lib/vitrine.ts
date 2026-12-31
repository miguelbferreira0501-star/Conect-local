// A vitrine da lojinha: o que está à venda hoje. Cada prateleira é uma fila que anda todo dia: o que apareceu ontem
// não aparece hoje, e com o tempo tudo passa pela loja. A conta depende só da data, então dá para espiar a de amanhã.
import { ITEMS, STYLES, WEARABLE_KINDS, inSeason, type Item, type StyleSet } from '../data/items';
import { modeloDe } from '../components/novo/atelier';
import { LUXO } from '../components/novo/luxo';
import { hashStr, mulberry32 } from './util';

export const forSale = () => ITEMS.filter((i) => !i.souvenir && !i.chestOnly && inSeason(i) && i.price > 0);
/** Uma vitrine por modelo: cada peça aparece uma vez só, com todas as cores dela juntas. */
export function modelos(items: Item[]): Item[][] {
  const m = new Map<string, Item[]>();
  for (const it of items) {
    const key = WEARABLE_KINDS.includes(it.kind) ? `${it.kind}:${modeloDe(it.id) ?? it.base ?? it.id}` : `${it.kind}:${it.svg ?? it.id}`;
    m.set(key, [...(m.get(key) ?? []), it]);
  }
  return [...m.values()];
}

const DIA = 864e5;
export const diaN = (day: string) => Math.round(Date.parse(`${day}T00:00:00Z`) / DIA);
export const somaDia = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DIA).toISOString().slice(0, 10);

/** Tira `n` da fila do grupo no dia. Girar a vitrine volta alguns dias na fila (nunca mostra a loja de amanhã). */
function daFila<T>(grupo: string, fila: T[], n: number, dia: number, giro: number): T[] {
  if (fila.length <= n) return fila;
  const rnd = mulberry32(hashStr(`fila:${grupo}`));
  const ordem = fila.map((x) => ({ x, r: rnd() })).sort((a, b) => a.r - b.r).map((o) => o.x);
  const de = (dia - (giro ? giro + 1 : 0)) * n;
  return Array.from({ length: n }, (_, i) => ordem[(((de + i) % ordem.length) + ordem.length) % ordem.length]);
}

/** Quartos prontos da coleção nova: parede, piso e móveis já arrumados. */
export const ROOM_SETS: StyleSet[] = STYLES.filter((st) => !st.base && st.items.every((it) => /^[nc]-/.test(it.itemId)));

export interface Vitrine { plus: Item[]; novos: Item[]; casa: Item[]; quartos: StyleSet[] }
export function vitrine(day: string, giro = 0, kids = false): Vitrine {
  const d = diaN(day);
  const venda = forSale().filter((i) => i.tag !== 'identidade');
  const pega = (nome: string, n: number, quem: (i: Item) => boolean) =>
    // a cor também muda a cada volta da fila
    daFila(nome, modelos(venda.filter(quem)), n, d, giro).map((cores) => cores[(((d - giro) % cores.length) + cores.length) % cores.length]);
  const extras = (i: Item) => ['oculos', 'acessorio', 'efeito'].includes(i.kind);

  const v = pega('plus-roupa', 3, (i) => !!i.plus && i.kind === 'roupa' && i.id in LUXO);
  const f = pega('plus-fantasia', 1, (i) => !!i.plus && i.kind === 'roupa' && !(i.id in LUXO));
  const h = pega('plus-chapeu', 2, (i) => !!i.plus && i.kind === 'chapeu');
  const [c] = pega('plus-calcado', 1, (i) => !!i.plus && i.kind === 'calcado');
  const [m] = pega('plus-mao', 1, (i) => !!i.plus && i.kind === 'mao');
  const [b] = pega('plus-short', 1, (i) => !!i.plus && (i.kind === 'short' || extras(i)));
  const plus = kids ? [] : [v[0], h[0], v[1], c, f[0], m, h[1], v[2], b].filter(Boolean);

  const r = pega('roupa', 3, (i) => !i.plus && i.kind === 'roupa');
  const [g] = pega('chapeu', 1, (i) => !i.plus && i.kind === 'chapeu');
  const [p] = pega('calcado', 1, (i) => !i.plus && i.kind === 'calcado');
  const [s] = pega('short', 1, (i) => !i.plus && i.kind === 'short');
  const [a] = pega('mao', 1, (i) => !i.plus && i.kind === 'mao');
  const [o] = pega('oculos', 1, (i) => !i.plus && i.kind === 'oculos');
  const [x] = pega('acessorio', 1, (i) => !i.plus && (i.kind === 'acessorio' || i.kind === 'efeito'));
  const novos = [r[0], g, p, s, r[1], a, o, x, r[2]].filter(Boolean);

  const casa = [
    ...(kids ? [] : pega('casa-plus', 2, (i) => !!i.plus && ['movel', 'decor', 'brinquedo'].includes(i.kind))),
    ...pega('movel', 2, (i) => !i.plus && i.kind === 'movel'),
    ...pega('decor', kids ? 4 : 2, (i) => !i.plus && i.kind === 'decor'),
    ...pega('brinquedo', 1, (i) => !i.plus && i.kind === 'brinquedo'),
    ...pega('parede', 1, (i) => !(kids && i.plus) && i.kind === 'parede'),
    ...pega('piso', 1, (i) => !(kids && i.plus) && i.kind === 'piso'),
  ];
  const quartos = [
    ...(kids ? [] : daFila('quarto-plus', ROOM_SETS.filter((st) => st.plus), 1, d, giro)),
    ...daFila('quarto', ROOM_SETS.filter((st) => !st.plus), 1, d, giro),
  ];
  return { plus, novos, casa, quartos };
}

/** O que nunca sai da loja: o básico baratinho e tudo de "Sou assim" (bandeiras, cordões, aparelhos, cadeira de rodas). */
const BASICOS = ['camiseta-branco', 'laco', 'x-meia-bolas-azul', 's-jeans-claro', 'x-tenis-azul', 'gorro', 'redondos', 'n-bola-amarelo'];
export const sempre = () => {
  const venda = forSale();
  return { basicos: BASICOS.map((id) => venda.find((i) => i.id === id)).filter((i): i is Item => !!i), souAssim: venda.filter((i) => i.tag === 'identidade') };
};

const VISTA = 'lumbi:loja-vista';
/** A loja mudou e a pessoa ainda não foi olhar? (a bolinha na aba) */
export const lojaNova = (hoje: string) => {
  try { return localStorage.getItem(VISTA) !== hoje; } catch { return false; }
};
export const viuLoja = (hoje: string) => {
  try { localStorage.setItem(VISTA, hoje); } catch { /* sem armazenamento */ }
};
