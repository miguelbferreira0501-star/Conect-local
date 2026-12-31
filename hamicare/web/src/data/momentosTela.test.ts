import { readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { MOMENTOS, momentoDaTela } from './momentosTela';

const as = (h: number, m = 0) => new Date(2026, 11, 31, h, m);
it('cada hora mostra o seu momento e a madrugada continua dormindo', () => {
  expect([as(7, 29), as(7, 30), as(10), as(14, 59), as(15), as(19), as(20), as(22, 29), as(23), as(3)].map((d) => momentoDaTela(d).id)).toEqual(['dormir', 'manha', 'agua', 'sol', 'missao', 'respira', 'sofa', 'sofa', 'dormir', 'dormir']);
});
it('com o dia completo comemora, menos na hora de dormir', () => {
  expect(momentoDaTela(as(16), true).id).toBe('conseguiu');
  expect(momentoDaTela(as(23), true).id).toBe('dormir');
});
it('todo momento tem imagem e a frase cabe em duas linhas', () => {
  const imgs = readdirSync(new URL('../assets/bloqueio/', import.meta.url));
  for (const m of MOMENTOS) {
    expect(imgs).toContain(`${m.id}.webp`);
    expect(m.frase.length).toBeLessThanOrEqual(22);
  }
});
