import { describe, expect, it } from 'vitest';
import { LIFE_AREAS, LIFE_ORDER, libById } from './tasks';
import { arenaHouse, upgradeHouse } from './arenas';
import { chosenAreas } from '../components/Areas';
import { itemById } from './items';
import { FLOOR_CSS, FLOOR_TONE, WALLPAPER_CSS } from '../components/Furniture';

describe('áreas da vida', () => {
  it('toda área tem hábitos que existem na biblioteca', () => {
    for (const a of Object.keys(LIFE_AREAS) as (keyof typeof LIFE_AREAS)[]) {
      expect(LIFE_AREAS[a].tasks.length).toBeGreaterThanOrEqual(4);
      for (const id of LIFE_AREAS[a].tasks) expect(libById(id), `${a}: ${id}`).toBeTruthy();
    }
  });
  it('mostra 8 áreas e nenhuma traz comida', () => {
    expect(LIFE_ORDER).toHaveLength(8);
    const food = /comer|fruta|lanche|refei|salada|almo[cç]|jantar/i;
    for (const a of LIFE_ORDER) for (const id of LIFE_AREAS[a].tasks) expect(food.test(libById(id)!.title), id).toBe(false);
  });
  it('as áreas antigas continuam valendo: "Saúde" = Movimento e Nutrição; "Casa" = Higiene', () => {
    expect(chosenAreas(['saude', 'calma'])).toEqual(['calma', 'agua', 'movimento']);
    expect(chosenAreas(['casa'])).toEqual(['higiene']);
  });
  it('as 8 áreas seguem a ordem das ilustrações', () => {
    expect(LIFE_ORDER).toEqual(['calma', 'agua', 'estudo', 'movimento', 'carinho', 'sono', 'alegria', 'higiene']);
    expect(LIFE_ORDER.map((a) => LIFE_AREAS[a].label)).toEqual(['Calma', 'Nutrição', 'Produtividade', 'Movimento', 'Amor-próprio', 'Sono', 'Gratidão', 'Higiene']);
  });
});

describe('casa inicial colorida', () => {
  it('a casa nova começa rosinha com o chão lilás, clean: só o essencial e um sofá (todos existem)', () => {
    const h = arenaHouse(1);
    expect(h.wallpaper).toBe('p-rosinha');
    expect(h.floor).toBe('f-pervinca');
    expect(h.items.length).toBeGreaterThanOrEqual(4);
    expect(h.items.length).toBeLessThanOrEqual(8);
    for (const i of h.items) expect(itemById(i.itemId), i.itemId).toBeTruthy();
    for (const id of [h.wallpaper, h.floor]) expect(itemById(id)).toBeTruthy();
    expect(FLOOR_CSS['f-pervinca'] && FLOOR_TONE['f-pervinca']).toBeTruthy();
    // parede e chão de uma cor só: nada de degradê, listra, bolinha ou desenho
    for (const css of [...Object.values(WALLPAPER_CSS), ...Object.values(FLOOR_TONE)]) expect(css).toMatch(/^#[0-9A-F]{6}$/i);
  });
  it('quem estava com a casa de fábrica (marrom, verdinha ou azul) ganha a nova; quem escolheu outra parede fica como está', () => {
    for (const [wallpaper, floor] of [['p-creme', 'f-madeira'], ['p-menta', 'f-pistache'], ['p-azulzinho', 'f-azul']]) {
      const up = upgradeHouse({ ...arenaHouse(1), wallpaper, floor }, 1);
      expect([up.wallpaper, up.floor]).toEqual(['p-rosinha', 'f-pervinca']);
    }
    const mine = { ...arenaHouse(1), wallpaper: 'p-lavanda', floor: 'f-madeira' };
    expect(upgradeHouse(mine, 1)).toBe(mine);
  });
  it('a casinha inicial da coleção antiga ganha a coleção nova inteira; casa com coisa a mais fica como está', () => {
    const KIT = ['k-tapete-rosa', 'k-cama-rosa', 'k-criado-branco', 'k-planta-grande-terracota', 'k-guarda-roupa-rosa', 'k-relogio-madeira', 'k-banheira-madeira', 'k-ursinho-caramelo'];
    const old = { ...arenaHouse(1), items: KIT.map((itemId, i) => ({ uid: `o${i}`, itemId, x: 10 + i * 10, y: 70, z: i + 1 })) };
    const up = upgradeHouse(old, 1);
    expect(up.items.map((i) => i.itemId)).toEqual(arenaHouse(1).items.map((i) => i.itemId));
    expect(up.items.every((i) => /^[nc]-/.test(i.itemId))).toBe(true);
    const mine = { ...old, items: [...old.items, { uid: 'x', itemId: 'k-sofa-azul', x: 50, y: 80, z: 9 }] };
    expect(upgradeHouse(mine, 1).items).toEqual(mine.items);
    expect(upgradeHouse(up, 1)).toBe(up);
  });
  it('a casinha de 8 peças de antes (parede azul) vira o quarto decorado', () => {
    const N = ['n-tapete-amarelo', 'n-comoda-menta', 'n-planta-alta-branco', 'n-guarda-roupa-rosa', 'n-relogio-amarelo', 'n-caminha-rosa', 'n-banheira-branco', 'n-bola-vermelho'];
    const before = { wallpaper: 'p-azulzinho', floor: 'f-azul', items: N.map((itemId, i) => ({ uid: `b${i}`, itemId, x: 10 + i * 10, y: 70, z: i + 1 })) };
    const up = upgradeHouse(before, 1);
    expect(up.items.map((i) => i.itemId)).toEqual(arenaHouse(1).items.map((i) => i.itemId));
    expect([up.wallpaper, up.floor]).toEqual(['p-rosinha', 'f-pervinca']);
  });
});
