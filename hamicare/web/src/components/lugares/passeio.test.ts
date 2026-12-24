import { expect, it } from 'vitest';
import { PLACES } from '../../data/world';
import { temCena } from './PasseioScene';

it('todo lugar dos Passeios tem o seu cenário', () => {
  expect(PLACES.filter((p) => !temCena(p.id)).map((p) => p.id)).toEqual([]);
});
