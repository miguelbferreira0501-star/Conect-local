import { describe, expect, it } from 'vitest';
import { useKindOf } from '../Room';
import { arenaHouse } from '../../data/arenas';

describe('Lumbi usando os móveis', () => {
  it('cama deita, banheira dá banho, rodinha corre (sofá e cadeira são só decoração)', () => {
    expect(useKindOf('k-cama-rosa', 'k-cama')).toBe('deitar');
    expect(useKindOf('k-banheira-madeira', 'k-banheira')).toBe('banho');
    expect(useKindOf('k-sofa-azul', 'k-sofa')).toBeNull();
    expect(useKindOf('k-cadeira-madeira', 'k-cadeira')).toBeNull();
    expect(useKindOf('k-rodinha-azul', 'k-rodinha')).toBe('correr');
    expect(useKindOf('k-guarda-roupa-rosa', 'k-guarda-roupa')).toBeNull();
  });
  it('a coleção nova: caminha e cama deitam, banheira dá banho, guarda-roupa abre a Bolsa (não é de usar)', () => {
    expect(useKindOf('n-caminha-rosa', 'n-caminha')).toBe('deitar');
    expect(useKindOf('n-cama-azul', 'n-cama')).toBe('deitar');
    expect(useKindOf('n-banheira-branco', 'n-banheira')).toBe('banho');
    expect(useKindOf('n-sofa-azul', 'n-sofa')).toBeNull();
    const fresh = arenaHouse(1);
    expect(fresh.items.some((i) => useKindOf(i.itemId, 'n-' + i.itemId.split('-')[1]) === 'deitar')).toBe(true);
  });
});
