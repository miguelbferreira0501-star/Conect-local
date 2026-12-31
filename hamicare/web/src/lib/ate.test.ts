import { expect, it } from 'vitest';
import { formatAte } from './util';

it('data de validade mostra o ano quando não é deste ano', () => {
  expect(formatAte('2027-12-18', '2026-12-31')).toBe('18 de dezembro de 2027');
  expect(formatAte('2026-12-31', '2026-12-31')).toBe('31 de dezembro');
});
