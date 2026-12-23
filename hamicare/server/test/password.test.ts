import { describe, expect, it } from 'vitest';
import { weakPassword } from '../src/lib/password';
import { call, setupDatabase } from './helpers';
import { resetLimits } from '../src/lib/rateLimit';

setupDatabase();

describe('senha forte', () => {
  it('recusa senhas óbvias, só números curtos, repetidas e com o próprio nome ou e-mail', () => {
    expect(weakPassword('curta')).toMatch(/8 caracteres/);
    expect(weakPassword('12345678')).toMatch(/fácil/);
    expect(weakPassword('Senha1234')).toMatch(/fácil/);
    expect(weakPassword('aaaaaaaaa')).toMatch(/fácil/);
    expect(weakPassword('20261225')).toMatch(/letras/);
    expect(weakPassword('mariana2026', 'mariana@x.com')).toMatch(/nome ou e-mail/);
    expect(weakPassword('Cachorro#Azul7', 'ana@x.com', 'Ana')).toBeNull();
  });

  it('o cadastro devolve a mensagem da senha fraca', async () => {
    resetLimits();
    const r = await call('POST', '/auth/register', { name: 'Bia', email: `fraca${Date.now()}@teste.com`, password: '12345678', ageGroup: '18mais', acceptTerms: true, healthConsent: true });
    expect(r.status).toBe(422);
    expect(r.body.message).toMatch(/fácil/);
  });
});
