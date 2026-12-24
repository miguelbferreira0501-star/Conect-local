import { describe, expect, it } from 'vitest';
import { getState, replaceState } from './store';
import type { State } from '../types';
import { formaNaCasa } from '../data/vaga';
import { pecasDe, problemas } from '../data/planta';
import { STYLES } from '../data/items';


/** Abre um estado salvo por uma versão antiga do app (antes do cômodo de canto). */
const abrir = (house: State['house'], inventory: Record<string, number>) => {
  const base = structuredClone(getState());
  replaceState({ ...base, roomV: 1, house, houses: undefined, inventory } as State);
  return getState();
};
const velha = (ids: string[]) => ids.map((itemId, i) => ({ uid: `u${i}`, itemId, x: [50, 18, 38, 62, 84, 30, 72][i % 7], y: [94, 70, 64, 64, 66, 36, 88][i % 7], z: i + 1 }));

describe('casas antigas no cômodo novo', () => {
  it('quarto da loja vai para a planta nova e ganha as peças que entraram nele', () => {
    const st = STYLES.find((x) => x.id === 'sala-menta')!;
    const ids = st.items.map((i) => i.itemId).filter((id) => !id.startsWith('n-relogio') && !id.startsWith('c-galeria'));
    const s = abrir({ wallpaper: st.wallpaper, floor: st.floor, items: velha(ids) }, Object.fromEntries([st.wallpaper, st.floor, ...ids].map((id) => [id, 1])));
    expect(s.roomV).toBe(2);
    expect(problemas(pecasDe(s.house, formaNaCasa))).toEqual([]);
    for (const i of s.house.items) expect(st.items.some((m) => m.itemId === i.itemId && m.x === i.x && m.y === i.y), i.itemId).toBe(true);
    for (const it of st.items) expect(s.inventory[it.itemId], it.itemId).toBeGreaterThan(0);
  });
  it('casa montada pela pessoa: nada some, e nada fica na janela, no Lumbi ou um dentro do outro', () => {
    const ids = ['n-cama-rosa', 'n-guarda-roupa-rosa', 'n-sofa-lilas', 'n-relogio-coral', 'n-tapete-rosa', 'c-piano-branco', 'c-porta-azul', 'n-quadro-madeira', 'c-pufe-lilas'];
    const s = abrir({ wallpaper: 'p-lavanda', floor: 'f-madeira', items: velha(ids) }, Object.fromEntries(ids.map((id) => [id, 1])));
    expect(s.house.items.map((i) => i.itemId).sort()).toEqual([...ids].sort());
    expect(problemas(pecasDe(s.house, formaNaCasa))).toEqual([]);
  });
  it('depois da reforma, o que a pessoa arrumou fica onde está', () => {
    const base = structuredClone(getState());
    const items = [{ uid: 'a', itemId: 'n-sofa-lilas', x: 60, y: 80, z: 1 }];
    replaceState({ ...base, roomV: 2, house: { ...base.house, items } } as State);
    expect(getState().house.items).toEqual(items);
  });
});
