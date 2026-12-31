// Raridade de cada item da loja e quais itens podem sair nos baús.
import { ITEMS, isOldFurniture, type Item, type ItemKind } from '../../data/items';
import type { Rarity } from './config';
import type { PoolItem } from './chests';

/** Tipos que podem sair em baú: roupas, móveis, decoração, brinquedos, paredes e pisos. */
export const CHEST_KINDS: ItemKind[] = ['chapeu', 'oculos', 'roupa', 'short', 'calcado', 'mao', 'acessorio', 'efeito', 'movel', 'decor', 'brinquedo', 'parede', 'piso'];

/** Raridade de um item: a definida no catálogo ou uma estimativa pelo preço e pelo tipo. */
export function rarityOf(item: Item): Rarity {
  if (item.rarity) return item.rarity;
  if (item.plus) return 'epico';
  const p = item.basePrice ?? item.price;
  if (item.kind === 'efeito') return p >= 110 ? 'lendario' : p >= 80 ? 'epico' : 'raro';
  if (item.c1 === '#F6C445' && item.base) return 'epico'; // variações douradas
  if (item.season) return 'raro';
  if (p <= 20) return 'comum';
  if (p <= 35) return 'incomum';
  if (p <= 55) return 'raro';
  if (p <= 80) return 'epico';
  return 'lendario';
}

/** Itens que podem sair nos baús (sem comidas, lembranças de aventura, itens do Plus e de época). */
export function chestPool(items: Item[] = ITEMS): PoolItem[] {
  return items.filter((i) => CHEST_KINDS.includes(i.kind) && !i.souvenir && !i.plus && !i.season && i.price > 0).map((i) => ({ id: i.id, rarity: rarityOf(i), ...(i.chestOnly ? { star: true } : {}) }));
}

/** Itens exclusivos que a arena dá de presente (a configuração pode trocar a lista). */
export function arenaItemsOf(n: number, cfgItems?: string[], items: Item[] = ITEMS): string[] {
  // móveis antigos (de antes da coleção nova) saíram do jogo: não são mais presente de arena
  return (cfgItems ?? items.filter((i) => i.arena === n).map((i) => i.id)).filter((id) => !isOldFurniture(id));
}
