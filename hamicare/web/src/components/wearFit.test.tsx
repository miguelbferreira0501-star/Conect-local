import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { ITEMS, PAINTED_ROUPAS, itemById } from '../data/items';
import { DogPose } from './DogPose';
import { Hamster } from './Hamster';
import { costumeOf, garmentColor, sleeveOf } from './Wear';

const NONE = { chapeu: null, oculos: null, roupa: null, acessorio: null };
const NOVAS = ['capuz-dino', 'chapeu-marinheiro', 'gorro-gatinho', 'boina-pintor', 'chapeu-palha', 'coroa-flores', 'chef', 'chapeu-cogumelo', 'oculos-dourados', 'cachecol-listrado'];

describe('roupas desenhadas no corpo do Lumbi', () => {
  it('toda roupa da loja tem molde em vetor (veste em pé, sentado, dormindo e andando)', () => {
    for (const id of PAINTED_ROUPAS) {
      const it = itemById(id)!;
      expect(it.base, id).toBeTruthy();
      expect(costumeOf(id) ?? garmentColor(id) ?? sleeveOf(id), id).toBeTruthy();
    }
  });
  it('chapéus, óculos e cachecol acompanham a cabeça em todas as poses', () => {
    for (const id of NOVAS) {
      const it = itemById(id)!;
      const outfit = { ...NONE, [it.kind]: id };
      const plain = (k: 'senta' | 'dorme' | 'anda') => renderToStaticMarkup(<DogPose kind={k} fur="caramelo" outfit={NONE} still />).length;
      for (const k of ['senta', 'dorme', 'anda'] as const) {
        // óculos e colar ficam de fora só de perfil (andando) e dormindo (pescoço escondido)
        if ((it.kind === 'oculos' && k === 'anda') || (it.kind === 'acessorio' && k !== 'senta')) continue;
        expect(renderToStaticMarkup(<DogPose kind={k} fur="caramelo" outfit={outfit} still />).length, `${id} ${k}`).toBeGreaterThan(plain(k));
      }
      expect(renderToStaticMarkup(<Hamster fur="caramelo" outfit={outfit} idle={false} />).length, id).toBeGreaterThan(renderToStaticMarkup(<Hamster fur="caramelo" outfit={NONE} idle={false} />).length);
    }
  });
  it('não sobrou roupa pintada (imagem) que só servia no Lumbi em pé', () => {
    expect(ITEMS.filter((i) => ['roupa', 'chapeu', 'oculos', 'acessorio'].includes(i.kind) && PAINTED_ROUPAS.has(i.id) && !i.base)).toEqual([]);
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
