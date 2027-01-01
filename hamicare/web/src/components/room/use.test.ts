import { describe, expect, it } from 'vitest';
import { useKindOf } from '../Room';
import { arenaHouse } from '../../data/arenas';

describe('Lumbi usando os móveis', () => {
  it('cama é só decoração (ele nunca deita), banheira dá banho, rodinha corre (sofá e cadeira são só decoração)', () => {
    expect(useKindOf('k-cama-rosa', 'k-cama')).toBeNull();
    expect(useKindOf('k-banheira-madeira', 'k-banheira')).toBe('banho');
    expect(useKindOf('k-sofa-azul', 'k-sofa')).toBeNull();
    expect(useKindOf('k-cadeira-madeira', 'k-cadeira')).toBeNull();
    expect(useKindOf('k-rodinha-azul', 'k-rodinha')).toBe('correr');
    expect(useKindOf('k-guarda-roupa-rosa', 'k-guarda-roupa')).toBeNull();
  });
  it('a coleção nova: a cama é só decoração, banheira dá banho, guarda-roupa abre a Bolsa (não é de usar)', () => {
    expect(useKindOf('n-cama-azul', 'n-cama')).toBeNull();
    expect(useKindOf('n-banheira-branco', 'n-banheira')).toBe('banho');
    expect(useKindOf('n-sofa-azul', 'n-sofa')).toBeNull();
    const fresh = arenaHouse(1);
    // a caminha redonda saiu do jogo: a casa nova não vem com ela
    expect(fresh.items.some((i) => i.itemId.startsWith('n-caminha-'))).toBe(false);
  });
});
