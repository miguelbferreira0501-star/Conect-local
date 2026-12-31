import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { APOSENTADAS, ITEMS, LOOKS, STYLES, itemById } from '../data/items';
import { DEFAULT_GAME } from '../shared/game/config';
import { NovaThumb, novaOf } from './novo/roupas';
import { comPeca, pecaOf, tapaShort } from './novo/atelier';
import { COMUNS } from './novo/comuns';
import { forSale as aVenda } from '../lib/vitrine';
import { shortOf } from './novo/shorts';
import { chapeuOf } from './novo/chapeus';
import { casaKey, temCasa } from './casa';
import { DogPose } from './DogPose';
import { Hamster } from './Hamster';

const NONE = { chapeu: null, oculos: null, roupa: null, acessorio: null };
const WEAR = ['roupa', 'short', 'chapeu', 'oculos', 'acessorio'];
const forSaleAll = ITEMS.filter((i) => WEAR.includes(i.kind) && !i.souvenir && !i.chestOnly && i.price > 0);
const forSale = forSaleAll.filter((i) => i.base?.startsWith('n-'));

describe('coleção nova de roupas (feita do zero)', () => {
  it('a coleção nova está toda à venda (com molde) e as peças antigas continuam na loja', () => {
    expect(forSale.length).toBeGreaterThan(40);
    for (const it of forSale) if (it.kind === 'roupa') expect(novaOf(it.id), it.id).toBeTruthy();
    // as antigas voltaram junto com as novas
    for (const id of ['moletom-urso', 'pijama-lua', 'laco', 'cartola', 'redondos', 'b-capitao-branco']) expect(forSaleAll.some((i) => i.id === id), id).toBe(true);
    // peças tiradas do jogo
    for (const id of ['chapeu-cogumelo-rosa', 'asas-anjo', 'm-guarda-chuva']) expect(ITEMS.some((i) => i.id === id), id).toBe(false);
  });
  it('toda peça veste o Lumbi em pé e em todas as poses', () => {
    const seen = new Set<string>();
    for (const it of forSale) {
      if (seen.has(it.base!)) continue;
      seen.add(it.base!);
      const outfit = { ...NONE, [it.kind]: it.id };
      for (const k of ['senta', 'dorme', 'anda'] as const) {
        // coisas de pescoço não aparecem dormindo (o queixo fica apoiado nas patinhas)
        if (it.kind === 'acessorio' && k === 'dorme') continue;
        expect(renderToStaticMarkup(<DogPose kind={k} fur="caramelo" outfit={outfit} still />), `${it.id} ${k}`).toContain(it.c1);
      }
      expect(renderToStaticMarkup(<Hamster fur="caramelo" outfit={outfit} idle={false} />).length, it.id).toBeGreaterThan(renderToStaticMarkup(<Hamster fur="caramelo" outfit={NONE} idle={false} />).length);
      // miniatura da peça sozinha (sem o Lumbi)
      expect(renderToStaticMarkup(<NovaThumb id={it.id} />).length, `${it.id} miniatura`).toBeGreaterThan(100);
    }
  });
});

describe('peças com o mesmo nome de modelo (roupa e chapéu de marinheiro)', () => {
  it('chapéu, óculos e acessório nunca aparecem com o desenho de uma roupa', () => {
    for (const it of ITEMS.filter((i) => ['chapeu', 'oculos', 'acessorio', 'efeito'].includes(i.kind))) {
      expect(pecaOf(it.id), it.id).toBeNull();
      expect(novaOf(it.id), it.id).toBeNull();
    }
    expect(pecaOf('marinheiro-roupa')).not.toBeNull();
  });
});

describe('shorts e chapéus novos', () => {
  const item = (id: string) => ITEMS.find((i) => i.id === id)!;
  it('todo short tem desenho próprio e aparece com e sem blusa, mas não embaixo de vestido', () => {
    const shorts = ITEMS.filter((i) => i.kind === 'short');
    expect(shorts.length).toBeGreaterThanOrEqual(10);
    const html = (o: object) => renderToStaticMarkup(<Hamster fur="caramelo" outfit={{ ...NONE, ...o }} idle={false} />);
    for (const it of shorts) {
      expect(shortOf(it.id), it.id).not.toBeNull();
      expect(html({ short: it.id }).length, it.id).toBeGreaterThan(html({}).length);
      expect(html({ short: it.id, roupa: 'n-moletom-azul' }).length, it.id).toBeGreaterThan(html({ roupa: 'n-moletom-azul' }).length);
    }
    expect(tapaShort('n-vestido-rosa')).toBe(true);
    expect(tapaShort('n-moletom-azul')).toBe(false);
  });
  it('vestir um short tira o vestido (e o contrário), sem mexer na blusa', () => {
    const s = item('s-jeans-claro');
    expect(comPeca({ ...NONE, roupa: 'n-vestido-rosa' }, s)).toMatchObject({ roupa: null, short: s.id });
    expect(comPeca({ ...NONE, roupa: 'n-moletom-azul' }, s)).toMatchObject({ roupa: 'n-moletom-azul', short: s.id });
    expect(comPeca({ ...NONE, short: s.id }, item('n-vestido-rosa'))).toMatchObject({ roupa: 'n-vestido-rosa', short: null });
  });
  it('os chapéus antigos usam o desenho novo', () => {
    for (const id of ['bone', 'cowboy', 'cartola', 'boina-preto', 'laco', 'palha', 'gorro']) expect(chapeuOf(id), id).not.toBeNull();
    expect(chapeuOf('viking')).toBeNull();
  });
  it('na loja só ficam os chapéus do desenho novo; nenhum look, casa pronta ou coleção usa um antigo', () => {
    const chapeus = ITEMS.filter((i) => i.kind === 'chapeu');
    for (const i of chapeus) if (!APOSENTADAS.has(i.id)) expect(!!chapeuOf(i.id), i.id).toBe(!i.souvenir || !!i.arena);
    const antigos = new Set(chapeus.filter((i) => !chapeuOf(i.id)).map((i) => i.id));
    expect(antigos.size).toBeGreaterThan(50);
    const usados = [...LOOKS.flatMap((l) => l.items), ...STYLES.map((s) => s.outfit?.chapeu ?? ''), ...DEFAULT_GAME.collections.flatMap((c) => c.items)];
    expect(usados.filter((id) => antigos.has(id))).toEqual([]);
    for (const id of usados.filter(Boolean)) expect(itemById(id), id).toBeTruthy();
  });
});

describe('roupas que saíram da loja', () => {
  it('não estão à venda, mas quem já tem continua vestindo; e as novas estão todas à venda', () => {
    const fora = ITEMS.filter((i) => APOSENTADAS.has(i.base ?? i.id) || APOSENTADAS.has(i.id));
    expect(fora.length).toBeGreaterThanOrEqual(APOSENTADAS.size);
    const venda = new Set(aVenda().map((i) => i.id));
    expect(fora.filter((i) => venda.has(i.id)).map((i) => i.id)).toEqual([]);
    for (const id of ['v-morango', 'v-galaxia', 'v-campo']) expect(pecaOf(id), id).not.toBeNull();
    for (const id of Object.keys(COMUNS)) expect(venda.has(id), id).toBe(true);
  });
});

describe('coleção Casa de móveis (feita do zero, em 3/4)', () => {
  it('todo móvel desenhado à venda usa o desenho novo da coleção Casa', () => {
    const drawn = ITEMS.filter((i) => ['movel', 'decor', 'brinquedo'].includes(i.kind) && i.svg && !i.souvenir && i.price > 0);
    expect(drawn.length).toBeGreaterThan(80);
    for (const it of drawn) {
      const k = casaKey(it.svg);
      expect(k, it.id).toBeTruthy();
      expect(temCasa(k!), it.id).toBe(true);
    }
  });
  it('os móveis comuns antigos (cama, sofá, cômoda…) também passam a usar o desenho novo', () => {
    for (const svg of ['n-cama', 'k-cama', 'k-sofa', 'n-guarda-roupa', 'k-comoda', 'estante']) expect(temCasa(casaKey(svg)!), svg).toBeTruthy();
  });
});

describe('moeda do app: lumis', () => {
  it('nenhum texto do app fala mais em diamantes', () => {
    const hits: string[] = [];
    const walk = (dir: string) => {
      for (const f of readdirSync(dir)) {
        const p = join(dir, f);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.(tsx?|css)$/.test(f) && !/\.test\./.test(f) && /diamante/i.test(readFileSync(p, 'utf8'))) hits.push(p);
      }
    };
    walk(join(__dirname, '..'));
    expect(hits).toEqual([]);
  });
});
