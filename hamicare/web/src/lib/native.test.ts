import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiBase, SITE_URL } from './native';
import { Capacitor } from '@capacitor/core';

afterEach(() => vi.restoreAllMocks());

describe('endereços', () => {
  it('os links usam o domínio oficial', () => expect(SITE_URL).toBe('https://www.meulumbi.com.br'));
  it('o app instalado continua no endereço onde o login está guardado; o site usa o próprio endereço', () => {
    expect(apiBase()).toBe('');
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
    expect(apiBase()).toBe('https://hamicare.onrender.com');
  });
});
