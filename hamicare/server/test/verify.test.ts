import { describe, expect, it } from 'vitest';
import { mailIdle, outbox } from '../src/lib/mail';
import { call, newUser, setupDatabase } from './helpers';

setupDatabase();

async function linkFor(email: string) {
  await mailIdle();
  const mail = [...outbox].reverse().find((m) => m.to === email && m.subject.includes('Confirme'));
  return { mail, token: mail?.text.match(/#confirmar=([\w-]+)/)?.[1] };
}

describe('confirmação de e-mail', () => {
  it('cadastro manda o link; o link confirma uma vez só; já confirmado não manda outro', async () => {
    const u = await newUser('Clara Lima');
    expect((await call('GET', '/auth/me', undefined, u.cookie)).body.user.emailVerified).toBe(false);
    const { mail, token } = await linkFor(u.email);
    expect(mail?.html).toContain('Confirmar e-mail');
    expect(token).toBeTruthy();

    expect((await call('POST', '/auth/verify', { token: 'x'.repeat(40) })).status).toBe(410);
    expect((await call('POST', '/auth/verify', { token })).status).toBe(200);
    expect((await call('GET', '/auth/me', undefined, u.cookie)).body.user.emailVerified).toBe(true);
    expect((await call('POST', '/auth/verify', { token })).status).toBe(410);

    const again = await call('POST', '/auth/verify/resend', {}, u.cookie);
    expect(again.body.sent).toBe(false);
  });

  it('reenviar exige estar logado', async () => {
    expect((await call('POST', '/auth/verify/resend', {})).status).toBe(401);
  });
});
