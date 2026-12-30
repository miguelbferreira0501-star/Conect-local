import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { ITEMS } from '../data/items';
import { NovaThumb, novaOf } from './novo/roupas';
import { pecaOf } from './novo/atelier';
import { casaKey, temCasa } from './casa';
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
