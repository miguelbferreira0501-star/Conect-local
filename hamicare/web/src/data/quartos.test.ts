import { describe, expect, it } from 'vitest';
import { ARENA_HOME } from './arenas';
import { formaDoItem, isOldFurniture, itemById, STYLES } from './items';
import { arrumar, pecasDe, prender, problemas, tela, WINDOW, ROOM_W } from './planta';

const casa = (items: { itemId: string; x: number; y: number; flip?: boolean }[]) => ({ items: items.map((it, i) => ({ uid: String(i), z: i + 1, ...it })) });
const quartos = [
  ...STYLES.filter((st) => !st.items.some((i) => isOldFurniture(i.itemId))).map((st) => [st.id, st.items] as const),
  ...Object.entries(ARENA_HOME).map(([n, h]) => [`arena ${n}`, h.items] as const),
];

describe('quartos prontos', () => {
  it.each(quartos)('%s: nada na janela, nada em cima do Lumbi e nenhum móvel dentro do outro', (_, items) => {
    for (const it of items) expect(itemById(it.itemId), it.itemId).toBeTruthy();
    expect(problemas(pecasDe(casa(items), formaDoItem))).toEqual([]);
  });
  it('as peças já vêm dentro do cômodo (prender não mexe nelas)', () => {
    for (const [id, items] of quartos)
      for (const it of items) {
        const s = prender(formaDoItem(it.itemId), it.x, it.y, !!it.flip);
        expect(Math.abs(s.x - it.x) + Math.abs(s.y - it.y), `${id}: ${it.itemId}`).toBeLessThan(0.1);
      }
  });
});

describe('arrumar sozinho', () => {
  it('uma casa toda bagunçada fica sem nada na janela, no Lumbi ou um dentro do outro', () => {
    const ids = ['n-cama-rosa', 'n-guarda-roupa-rosa', 'n-criado-branco', 'n-sofa-lilas', 'n-relogio-coral', 'n-quadro-madeira', 'n-tapete-rosa', 'n-planta-alta-branco', 'c-pufe-lilas', 'c-ursinho-rosa'];
    const antes = casa(ids.map((itemId) => ({ itemId, x: 50, y: 70 }))).items;
    const depois = arrumar(antes, formaDoItem);
    expect(problemas(pecasDe({ items: depois }, formaDoItem))).toEqual([]);
  });
  it('quadro solto em cima do canto vai inteiro para uma das paredes', () => {
    const f = formaDoItem('n-quadro-madeira');
    for (let x = 0; x <= 100; x += 2) {
      const s = prender(f, x, 30, false);
      const r = tela(f, s);
      expect(r[0]).toBeGreaterThanOrEqual(-1);
      expect(r[2]).toBeLessThanOrEqual(ROOM_W + 1);
      if (s.flip) expect(r[2]).toBeLessThan(WINDOW.x);
    }
  });
});
