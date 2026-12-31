import { describe, expect, it } from 'vitest';
import { enderecoOficial, SITE_OFICIAL } from '../src/env';

describe('endereço oficial', () => {
  it('troca só o endereço antigo do Render; os outros ficam como estão', () => {
    expect(enderecoOficial('https://hamicare.onrender.com')).toBe(SITE_OFICIAL);
    expect(enderecoOficial('https://hamicare.onrender.com/')).toBe(SITE_OFICIAL);
    expect(enderecoOficial('http://localhost:5173/')).toBe('http://localhost:5173');
    expect(enderecoOficial('https://outro.onrender.com')).toBe('https://outro.onrender.com');
  });
});
