import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { ITEMS } from '../data/items';
import { NovaThumb, novaOf } from './novo/roupas';
import { NOVO } from './novo/moveis';
import { DogPose } from './DogPose';
import { Hamster } from './Hamster';

const NONE = { chapeu: null, oculos: null, roupa: null, acessorio: null };
const WEAR = ['roupa', 'chapeu', 'oculos', 'acessorio'];
const forSaleAll = ITEMS.filter((i) => WEAR.includes(i.kind) && !i.souvenir && !i.chestOnly && i.price > 0);
const forSale = forSaleAll.filter((i) => i.base?.startsWith('n-'));

describe('coleção nova de roupas (feita do zero)', () => {
  it('a coleção nova está toda à venda (com molde) e as peças antigas continuam na loja', () => {
    expect(forSale.length).toBeGreaterThan(40);
    for (const it of forSale) if (it.kind === 'roupa') expect(novaOf(it.id), it.id).toBeTruthy();
    // as antigas voltaram junto com as novas
    for (const id of ['moletom-urso', 'pijama-lua', 'laco', 'cartola', 'redondos', 'chapeu-cogumelo']) expect(forSaleAll.some((i) => i.id === id), id).toBe(true);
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
        // óculos ficam de fora de perfil (andando); coisas de pescoço, dormindo e andando (pescoço escondido)
        if ((it.kind === 'oculos' && k === 'anda') || (it.kind === 'acessorio' && k !== 'senta')) continue;
        expect(renderToStaticMarkup(<DogPose kind={k} fur="caramelo" outfit={outfit} still />), `${it.id} ${k}`).toContain(it.c1);
      }
      expect(renderToStaticMarkup(<Hamster fur="caramelo" outfit={outfit} idle={false} />).length, it.id).toBeGreaterThan(renderToStaticMarkup(<Hamster fur="caramelo" outfit={NONE} idle={false} />).length);
      // miniatura da peça sozinha (sem o Lumbi)
      expect(renderToStaticMarkup(<NovaThumb id={it.id} />).length, `${it.id} miniatura`).toBeGreaterThan(100);
    }
  });
});

describe('coleção nova de móveis (feita do zero)', () => {
  it('na loja só tem móvel desenhado da coleção nova, e todo móvel novo tem desenho', () => {
    const drawn = ITEMS.filter((i) => ['movel', 'decor', 'brinquedo'].includes(i.kind) && i.svg && !i.souvenir && i.price > 0);
    expect(drawn.length).toBeGreaterThan(50);
    for (const it of drawn) {
      expect(it.svg!.startsWith('n-'), it.id).toBe(true);
      expect(NOVO[it.svg!], it.id).toBeTruthy();
    }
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
