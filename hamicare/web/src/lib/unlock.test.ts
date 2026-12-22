import { beforeEach, describe, expect, it } from 'vitest';
import { isFresh, isUnlocked, markSeen } from './unlock';

const mem: Record<string, string> = {};
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => mem[k] ?? null,
  setItem: (k: string, v: string) => void (mem[k] = v),
  removeItem: (k: string) => void delete mem[k],
  clear: () => Object.keys(mem).forEach((k) => delete mem[k]),
  key: () => null,
  length: 0,
};

describe('primeiro dia simples', () => {
  beforeEach(() => localStorage.clear());
  const s = { createdAt: '2026-12-08' };

  it('no 1º dia o essencial e a Bolsa; Loja no 2º; Mundo no 3º', () => {
    expect(isUnlocked(s, 'bolsa', '2026-12-08')).toBe(true);
    expect(isUnlocked(s, 'loja', '2026-12-08')).toBe(false);
    expect(isUnlocked(s, 'mundo', '2026-12-08')).toBe(false);
    expect(isUnlocked(s, 'loja', '2026-12-09')).toBe(true);
    expect(isUnlocked(s, 'bolsa', '2026-12-09')).toBe(true);
    expect(isUnlocked(s, 'mundo', '2026-12-09')).toBe(false);
    expect(isUnlocked(s, 'mundo', '2026-12-10')).toBe(true);
  });

  it('quem já usa há tempo vê tudo e sem bolinha', () => {
    expect(isUnlocked({ createdAt: '2026-10-01' }, 'loja', '2026-12-08')).toBe(true);
    expect(isFresh({ createdAt: '2026-10-01' }, 'loja', '2026-12-08')).toBe(false);
  });

  it('a bolinha de novidade some depois da visita', () => {
    expect(isFresh(s, 'loja', '2026-12-09')).toBe(true);
    markSeen('loja');
    expect(isFresh(s, 'loja', '2026-12-09')).toBe(false);
  });
});
