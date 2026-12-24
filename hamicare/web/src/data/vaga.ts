// Onde cabe um móvel na casa: a mesma regra vale para decorar, para a Loja e para as casas que se arrumam sozinhas.
import { ARENA_HOME } from './arenas';
import { formaDe } from './forma';
import { formaDoItem, isOldFurniture, STYLES, type Item } from './items';
import { arrumar, bate, pecasDe, prender, problemas, tapaJanela, tapaLumbi, type Forma, type Spot } from './planta';
import type { Lugar } from './quartos';
import type { House } from '../types';

type Movel = Pick<Item, 'id' | 'svg' | 'size'>;
/** Varais que atravessam a parede de ponta a ponta: não ocupam lugar. */
export const GARLANDS = new Set(['pisca', 'bandeirinhas']);
/** Forma de uma peça na casa (nada para os varais de ponta a ponta). */
export const formaNaCasa = (id: string): Forma | null => (GARLANDS.has(id) ? null : formaDoItem(id));

/** O que atrapalha a peça nesse lugar? Não encosta em outro móvel, não tapa a janela e não fica em cima do Lumbi. */
export function motivoDoLugar(house: House, item: Movel, s: Spot): string | null {
  const p = { id: item.id, f: formaDe(item), s };
  if (tapaJanela(p)) return 'Aqui tapa a janela: arraste para o lado';
  if (tapaLumbi(p)) return 'Aqui é o cantinho do Lumbi: arraste para o lado';
  return pecasDe(house, formaNaCasa).some((q) => bate(p, q)) ? 'Lugar ocupado: arraste até ficar verde' : null;
}

/** Primeiro lugar livre: perto do meio do cômodo, que é o que aparece na tela. */
export function lugarLivre(house: House, item: Movel): Spot {
  const f = formaDe(item);
  const ys = f.place === 'parede' ? [36, 30, 42, 48] : f.place === 'tapete' ? [92, 86, 78] : [0, 70, 78, 88, 97];
  const xs = [62, 70, 54, 78, 46, 38, 86, 30, 22, 94, 14, 8];
  for (const y of ys) for (const x of xs) {
    const s = prender(f, x, y, false);
    if (!motivoDoLugar(house, item, s)) return s;
  }
  return prender(f, 50, ys[0], false);
}

const modelos: { wallpaper: string; floor: string; items: Lugar[] }[] = [...STYLES.filter((st) => !st.items.some((i) => isOldFurniture(i.itemId))), ...Object.values(ARENA_HOME)];
/** Casa de um amigo (pode ter sido guardada antes do cômodo novo): se algo estiver fora do lugar, aparece arrumada. */
export const casaNaTela = (h: House): House => (problemas(pecasDe(h, formaNaCasa)).length ? { ...h, items: arrumar(h.items, formaNaCasa) } : h);

/** Casa de antes do cômodo novo: os quartos prontos vão para a planta nova; nas outras, só o que ficou fora do lugar é arrumado. */
export function casaNaPlantaNova(h: House): House {
  if (!h.items.length) return h;
  const m = modelos.find((x) => x.wallpaper === h.wallpaper && x.floor === h.floor && h.items.some((i) => x.items.some((o) => o.itemId === i.itemId)));
  if (!m && !problemas(pecasDe(h, formaNaCasa)).length) return h;
  return { ...h, items: arrumar(h.items, formaNaCasa, m?.items) };
}
