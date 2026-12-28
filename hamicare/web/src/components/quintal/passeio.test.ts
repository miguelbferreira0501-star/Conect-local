import { describe, expect, it } from 'vitest';
import { largura, lotacao, novoPonto, vagas, type Ponto } from './passeio';
import { PAISAGENS } from '../fora/cenas';
import { gameCfg } from '../../lib/game';

const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

describe('lá fora', () => {
  it('cada arena tem a sua paisagem lá fora (a casinha fica com a clareira de sempre)', () => {
    for (const a of gameCfg().arenas) if (a.id !== 'casinha') expect(PAISAGENS[a.id], a.id).toBeTruthy();
    expect(new Set(Object.values(PAISAGENS).map((l) => l.nome)).size).toBe(Object.keys(PAISAGENS).length);
  });

  it('os Lumbis nunca pisam no lago, nem um em cima do outro, nem embaixo do cartão', () => {
    for (const fundo of [588, 640, 720]) {
      const { amigos, espaco } = lotacao(fundo);
      const n = amigos + 1;
      const sorte = rng(fundo);
      let pos: Record<string, Ponto> = Object.fromEntries(vagas(fundo).slice(0, n).map((v, i) => [`l${i}`, { ...v, vira: 1, t: 0 } as Ponto]));
      let andou = 0;
      for (let i = 0; i < 900; i++) {
        const quem = `l${i % n}`;
        const novo = novoPonto(quem, pos, { fundo }, sorte);
        if (novo !== pos[quem]) {
          andou++;
          const [a, b] = largura(novo.y);
          expect(novo.x).toBeGreaterThanOrEqual(Math.floor(a));
          expect(novo.x).toBeLessThanOrEqual(Math.ceil(b));
          expect(novo.y).toBeLessThanOrEqual(fundo);
          for (const [id, p] of Object.entries(pos)) if (id !== quem) expect(Math.hypot(p.x - novo.x, (p.y - novo.y) * 1.15)).toBeGreaterThan(espaco);
        }
        pos = { ...pos, [quem]: novo };
      }
      expect(andou).toBeGreaterThan(120);
    }
  });
});
