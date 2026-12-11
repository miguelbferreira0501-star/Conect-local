import { describe, expect, it } from 'vitest';
import { SNOOZE_MS, shouldOffer } from './appUpdate';

describe('aviso de versão nova', () => {
  const now = 1_800_000_000_000;
  it('só avisa quando a loja tem versão nova', () => {
    expect(shouldOffer(false, '1.7.0', null, now)).toBe(false);
    expect(shouldOffer(true, '1.7.0', null, now)).toBe(true);
  });
  it('"Depois" adia a mesma versão por 3 dias', () => {
    const snooze = { version: '1.7.0', at: now };
    expect(shouldOffer(true, '1.7.0', snooze, now + SNOOZE_MS - 1)).toBe(false);
    expect(shouldOffer(true, '1.7.0', snooze, now + SNOOZE_MS)).toBe(true);
  });
  it('uma versão mais nova avisa de novo mesmo se a anterior foi adiada', () => {
    expect(shouldOffer(true, '1.8.0', { version: '1.7.0', at: now }, now + 1000)).toBe(true);
  });
});
