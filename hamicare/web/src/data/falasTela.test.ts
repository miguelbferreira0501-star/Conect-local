import { describe, expect, it } from 'vitest';
import { FALAS_TELA, falaDaTela, horaDaTela } from './falasTela';

describe('frases da tela de bloqueio', () => {
  const todas = Object.values(FALAS_TELA).flat();
  it('cabem em uma linha, sem emoji e sem repetir', () => {
    for (const f of todas) {
      expect(f.length, f).toBeLessThanOrEqual(44);
      expect(f).not.toMatch(/\p{Extended_Pictographic}/u);
    }
    expect(new Set(todas).size).toBe(todas.length);
  });
  it('não mostram nada pessoal nem cobram a pessoa', () => {
    for (const f of todas) expect(f, f).not.toMatch(/\{|saudade|sumi|falta|esquec|triste|miss(ão|ões)|tarefa|ciclo|humor|remédio|atrasad|diário/i);
  });
  it('mudam de manhã, à tarde e à noite', () => {
    const as = (h: number) => new Date(2026, 11, 31, h, 10);
    expect([4, 5, 11, 12, 17, 18, 23].map((h) => horaDaTela(as(h)))).toEqual(['noite', 'manha', 'manha', 'tarde', 'tarde', 'noite', 'noite']);
    expect(FALAS_TELA.manha).toContain(falaDaTela(as(8)));
    expect(falaDaTela(as(8))).not.toBe(falaDaTela(new Date(2027, 0, 1, 8, 10)));
  });
});
