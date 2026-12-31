// A vitrine das duas lojinhas (roupas e móveis): o que está à venda hoje. Cada prateleira é uma fila que anda todo dia: o que apareceu ontem
// não aparece hoje, e com o tempo tudo passa pela loja. A conta depende só da data, então dá para espiar a de amanhã.
import { ITEMS, STYLES, WEARABLE_KINDS, inSeason, type Item, type StyleSet } from '../data/items';
import { modeloDe } from '../components/novo/atelier';
import { COMUNS } from '../components/novo/comuns';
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

export type LojaId = 'roupas' | 'casa';
/** Roupas: `plus` e `novos`. Móveis: `casaPlus`, `casa` e `quartos`. */
export interface Vitrine { plus: Item[]; novos: Item[]; casaPlus: Item[]; casa: Item[]; quartos: StyleSet[] }
export function vitrine(day: string, giro = 0, kids = false): Vitrine {
  const d = diaN(day);
  const venda = forSale().filter((i) => i.tag !== 'identidade');
  const pega = (nome: string, n: number, quem: (i: Item) => boolean) =>
    // a cor também muda a cada volta da fila
    daFila(nome, modelos(venda.filter(quem)), n, d, giro).map((cores) => cores[(((d - giro) % cores.length) + cores.length) % cores.length]);
  const extras = (i: Item) => ['oculos', 'acessorio', 'efeito'].includes(i.kind);

  const v = pega('plus-roupa', 3, (i) => !!i.plus && i.kind === 'roupa' && (i.id in COMUNS || i.id in LUXO));
  const f = pega('plus-fantasia', 1, (i) => !!i.plus && i.kind === 'roupa' && !(i.id in COMUNS || i.id in LUXO));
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

  const mp = pega('movel-plus', 3, (i) => !!i.plus && i.kind === 'movel');
  const dp = pega('decor-plus', 3, (i) => !!i.plus && (i.kind === 'decor' || i.kind === 'brinquedo'));
  const casaPlus = kids ? [] : [mp[0], dp[0], mp[1], dp[1], mp[2], dp[2]].filter(Boolean);
  const mv = pega('movel', 4, (i) => !i.plus && i.kind === 'movel');
  const de = pega('decor', 2, (i) => !i.plus && i.kind === 'decor');
  const [bq] = pega('brinquedo', 1, (i) => !i.plus && i.kind === 'brinquedo');
  const [pa] = pega('parede', 1, (i) => !i.plus && i.kind === 'parede');
  const [pi] = pega('piso', 1, (i) => !i.plus && i.kind === 'piso');
  const casa = [mv[0], de[0], mv[1], mv[2], bq, de[1], pa, mv[3], pi].filter(Boolean);
  const quartos = [
    ...(kids ? [] : daFila('quarto-plus', ROOM_SETS.filter((st) => st.plus), 1, d, giro)),
    ...daFila('quarto', ROOM_SETS.filter((st) => !st.plus), 1, d, giro),
  ];
  return { plus, novos, casaPlus, casa, quartos };
}

/** O que nunca sai da loja: o básico baratinho e tudo de "Sou assim" (bandeiras, cordões, aparelhos, cadeira de rodas). */
const BASICOS = ['camiseta-branco', 'laco', 'x-meia-bolas-azul', 's-jeans-claro', 'x-tenis-azul', 'gorro', 'redondos', 'n-bola-amarelo'];
export const sempre = () => {
  const venda = forSale();
  return { basicos: BASICOS.map((id) => venda.find((i) => i.id === id)).filter((i): i is Item => !!i), souAssim: venda.filter((i) => i.tag === 'identidade') };
};

const VISTA = 'lumbi:loja-vista';
const chave = (l: LojaId) => (l === 'roupas' ? VISTA : `${VISTA}:${l}`);
/** Esta loja mudou e a pessoa ainda não foi olhar? (a bolinha na aba e o "Novo hoje" na porta) */
export const lojaNova = (hoje: string, l: LojaId) => {
  try { return localStorage.getItem(chave(l)) !== hoje; } catch { return false; }
};
export const viuLoja = (hoje: string, l: LojaId) => {
  try { localStorage.setItem(chave(l), hoje); } catch { /* sem armazenamento */ }
};
