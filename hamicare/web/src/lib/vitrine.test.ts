import { describe, expect, it } from 'vitest';
import { modelos, sempre, somaDia, vitrine } from './vitrine';
import { itemById } from '../data/items';

describe('a lojinha do dia', () => {
  const dias = Array.from({ length: 40 }, (_, i) => somaDia('2026-12-31', i));
  it('muda inteira de um dia para o outro, sem repetir a véspera', () => {
    for (let i = 1; i < dias.length; i++) {
      const a = vitrine(dias[i - 1], 0, false);
      const b = vitrine(dias[i], 0, false);
      for (const parte of ['plus', 'novos', 'casaPlus', 'casa'] as const) {
        const n = parte === 'casaPlus' ? 6 : 9;
        expect(b[parte]).toHaveLength(n);
        // juntas, as duas vitrines têm só modelos diferentes: nada de ontem voltou hoje (nem em outra cor)
        expect(modelos([...a[parte], ...b[parte]])).toHaveLength(n * 2);
      }
    }
  });
  it('é a mesma para todo mundo no mesmo dia, e girar troca as peças', () => {
    const v = vitrine(dias[3], 0, false);
    expect(vitrine(dias[3], 0, false)).toEqual(v);
    expect(vitrine(dias[3], 1, false).plus.map((x) => x.id)).not.toEqual(v.plus.map((x) => x.id));
  });
  it('em cima só Plus, embaixo só o que dá para comprar com lumis', () => {
    const v = vitrine(dias[5], 0, false);
    expect(v.plus.every((x) => x.plus)).toBe(true);
    expect(v.casaPlus.every((x) => x.plus)).toBe(true);
    expect([...v.novos, ...v.casa].some((x) => x.plus)).toBe(false);
    for (const x of [...v.plus, ...v.novos, ...v.casaPlus, ...v.casa]) expect(itemById(x.id)).toBeTruthy();
  });
  it('criança não vê peça Plus', () => {
    for (const d of dias.slice(0, 10)) {
      const v = vitrine(d, 0, true);
      expect([...v.plus, ...v.casaPlus]).toEqual([]);
      expect([...v.novos, ...v.casa, ...sempre().basicos].some((x) => x.plus)).toBe(false);
      expect(v.quartos.length).toBeLessThanOrEqual(2);
    }
  });
});
