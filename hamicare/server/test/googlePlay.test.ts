import { describe, expect, it } from 'vitest';
import pg from 'pg';
import { app, call, newUser, setupDatabase } from './helpers';
import { googleVerify, type GoogleSub } from '../src/routes/googlePlay';
import { env } from '../src/env';

setupDatabase();

async function withOwner<T>(fn: (c: pg.Client) => Promise<T>): Promise<T> {
  const c = new pg.Client({ connectionString: process.env.DATABASE_OWNER_URL });
  await c.connect();
  try {
    return await fn(c);
  } finally {
    await c.end();
  }
}

// A API do Google é simulada: cada token aponta para um estado guardado aqui.
const subs = new Map<string, GoogleSub>();
const acks: string[] = [];
googleVerify.subscription = async (t) => subs.get(t) ?? null;
googleVerify.acknowledge = async (_p, t) => void acks.push(t);
const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const mensal = 'com.hamicare.app.plus.mensal';
const put = (token: string, s: Partial<GoogleSub>) => subs.set(token, { productId: mensal, state: 'ACTIVE', expiresAt: Date.now() + 30 * 864e5, linkedToken: null, acknowledged: false, test: true, ...s });
const me = async (cookie: string) => (await call('GET', '/auth/me', undefined, cookie)).body.user.premiumUntil?.slice(0, 10) ?? null;
const notify = (n: object, path = env.GOOGLE_RTDN_TOKEN) =>
  app.request(`/api/google-webhook/${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ message: { data: Buffer.from(JSON.stringify({ packageName: 'com.hamicare.app', ...n })).toString('base64') } }),
  });
// notificationType 2 = SUBSCRIPTION_RENEWED, 12 = SUBSCRIPTION_REVOKED.
const rtdn = (token: string, path = env.GOOGLE_RTDN_TOKEN, notificationType = 2) => notify({ subscriptionNotification: { purchaseToken: token, notificationType } }, path);
(env as { GOOGLE_RTDN_TOKEN?: string }).GOOGLE_RTDN_TOKEN = 'segredo-dos-avisos-123';

describe('assinatura pela Google Play', () => {
  it('compra conferida libera o Plus, confirma no Google e o aviso de renovação estende', async () => {
    const u = await newUser('Lia');
    const exp = Date.now() + 30 * 864e5;
    put('tok-lia-000001', { expiresAt: exp });
    const r = await call('POST', '/billing/google', { purchaseToken: 'tok-lia-000001' }, u.cookie);
    expect(r.status).toBe(200);
    expect(r.body.premiumUntil).toBe(day(exp));
    expect(acks).toContain('tok-lia-000001');
    const exp2 = exp + 30 * 864e5;
    put('tok-lia-000001', { expiresAt: exp2, acknowledged: true });
    expect((await rtdn('tok-lia-000001')).status).toBe(200);
    expect(await me(u.cookie)).toBe(day(exp2));
  });

  it('troca de plano (token novo ligado ao antigo) continua na mesma conta', async () => {
    const u = await newUser('Rui');
    put('tok-rui-000001', {});
    await call('POST', '/billing/google', { purchaseToken: 'tok-rui-000001' }, u.cookie);
    const exp = Date.now() + 365 * 864e5;
    put('tok-rui-000002', { productId: 'com.hamicare.app.plus.anual', expiresAt: exp, linkedToken: 'tok-rui-000001' });
    await rtdn('tok-rui-000002');
    expect(await me(u.cookie)).toBe(day(exp));
  });

  it('reembolso tira o Plus; pagamento pendente não libera', async () => {
    const u = await newUser('Teo');
    const exp = Date.now() + 30 * 864e5;
    put('tok-teo-000001', { state: 'PENDING', expiresAt: exp });
    const p = await call('POST', '/billing/google', { purchaseToken: 'tok-teo-000001' }, u.cookie);
    expect(p.body.pending).toBe(true);
    expect(await me(u.cookie)).toBe(null);
    put('tok-teo-000001', { expiresAt: exp });
    await call('POST', '/billing/google', { purchaseToken: 'tok-teo-000001' }, u.cookie);
    expect(await me(u.cookie)).toBe(day(exp));
    // Como o Google responde de verdade: depois da revogação a assinatura volta EXPIRED, vencendo agora.
    put('tok-teo-000001', { state: 'EXPIRED', expiresAt: Date.now() - 1000, acknowledged: true });
    await rtdn('tok-teo-000001', undefined, 12);
    const after = await me(u.cookie);
    expect(after === null || after < day(Date.now())).toBe(true);
    // Restaurar a compra revogada não devolve o Plus.
    await call('POST', '/billing/google', { purchaseToken: 'tok-teo-000001' }, u.cookie);
    expect(await me(u.cookie)).toBe(after);
  });

  it('reembolso total avisado como compra anulada também tira o Plus; vencer normalmente não tira antes da hora', async () => {
    const u = await newUser('Ivo');
    const exp = Date.now() + 30 * 864e5;
    put('tok-ivo-000001', { expiresAt: exp });
    await call('POST', '/billing/google', { purchaseToken: 'tok-ivo-000001' }, u.cookie);
    // Cancelou: continua valendo até o vencimento.
    put('tok-ivo-000001', { state: 'CANCELED', expiresAt: exp, acknowledged: true });
    await rtdn('tok-ivo-000001', undefined, 3);
    expect(await me(u.cookie)).toBe(day(exp));
    // Reembolso parcial (por quantidade) não conta; reembolso total anula.
    put('tok-ivo-000001', { state: 'EXPIRED', expiresAt: Date.now() - 1000, acknowledged: true });
    await notify({ voidedPurchaseNotification: { purchaseToken: 'tok-ivo-000001', orderId: 'GPA.1', productType: 1, refundType: 2 } });
    expect(await me(u.cookie)).toBe(day(exp));
    await notify({ voidedPurchaseNotification: { purchaseToken: 'tok-ivo-000001', orderId: 'GPA.1', productType: 1, refundType: 1 } });
    const after = await me(u.cookie);
    expect(after === null || after < day(Date.now())).toBe(true);
  });

  it('revogação não tira Plus mais longo que veio de outro lugar (Guardião ou teste)', async () => {
    const u = await newUser('Noa');
    const exp = Date.now() + 30 * 864e5;
    put('tok-noa-000001', { expiresAt: exp });
    await call('POST', '/billing/google', { purchaseToken: 'tok-noa-000001' }, u.cookie);
    const longer = day(Date.now() + 200 * 864e5);
    await withOwner((db) => db.query('UPDATE users SET premium_until = $2 WHERE id = $1', [u.id, longer]));
    put('tok-noa-000001', { state: 'EXPIRED', expiresAt: Date.now() - 1000, acknowledged: true });
    await rtdn('tok-noa-000001', undefined, 12);
    expect(await me(u.cookie)).toBe(longer);
  });

  it('a primeira assinatura da conta dá 3.000 diamantes, uma vez só (renovar, restaurar ou trocar de plano não paga de novo)', async () => {
    const u = await newUser('Gil');
    const coins = async () => (await call('GET', '/game/wallet', undefined, u.cookie)).body.wallet.coins as number;
    const before = await coins();
    put('tok-gil-pend01', { state: 'PENDING' });
    expect((await call('POST', '/billing/google', { purchaseToken: 'tok-gil-pend01' }, u.cookie)).body.bonus).toBe(0);
    put('tok-gil-000001', {});
    const r = await call('POST', '/billing/google', { purchaseToken: 'tok-gil-000001' }, u.cookie);
    expect(r.body.bonus).toBe(3000);
    expect(await coins()).toBe(before + 3000);
    expect((await call('POST', '/billing/google', { purchaseToken: 'tok-gil-000001' }, u.cookie)).body.bonus).toBe(0);
    put('tok-gil-000002', { productId: 'com.hamicare.app.plus.anual', linkedToken: 'tok-gil-000001' });
    expect((await call('POST', '/billing/google', { purchaseToken: 'tok-gil-000002' }, u.cookie)).body.bonus).toBe(0);
    expect(await coins()).toBe(before + 3000);
  });

  it('teste grátis não dá os diamantes; a primeira cobrança (aviso de renovação) dá, uma vez; cancelar no teste não dá', async () => {
    const u = await newUser('Duda');
    const coins = async (c: string) => (await call('GET', '/game/wallet', undefined, c)).body.wallet.coins as number;
    const before = await coins(u.cookie);
    put('tok-duda-00001', { productId: 'com.hamicare.app.plus.anual', expiresAt: Date.now() + 7 * 864e5, trial: true });
    const r = await call('POST', '/billing/google', { purchaseToken: 'tok-duda-00001' }, u.cookie);
    expect(r.body.premiumUntil).toBeTruthy();
    expect(r.body.bonus).toBe(0);
    expect(await coins(u.cookie)).toBe(before);
    put('tok-duda-00001', { productId: 'com.hamicare.app.plus.anual', expiresAt: Date.now() + 372 * 864e5, acknowledged: true });
    await rtdn('tok-duda-00001');
    expect(await coins(u.cookie)).toBe(before + 3000);
    await rtdn('tok-duda-00001');
    expect((await call('POST', '/billing/google', { purchaseToken: 'tok-duda-00001' }, u.cookie)).body.bonus).toBe(0);
    expect(await coins(u.cookie)).toBe(before + 3000);

    const v = await newUser('Eli');
    const vBefore = await coins(v.cookie);
    put('tok-eli-000001', { expiresAt: Date.now() + 3 * 864e5, trial: true });
    await call('POST', '/billing/google', { purchaseToken: 'tok-eli-000001' }, v.cookie);
    put('tok-eli-000001', { state: 'CANCELED', expiresAt: Date.now() + 3 * 864e5, trial: true, acknowledged: true });
    await rtdn('tok-eli-000001', undefined, 3);
    put('tok-eli-000001', { state: 'EXPIRED', expiresAt: Date.now() - 1000, trial: true, acknowledged: true });
    await rtdn('tok-eli-000001', undefined, 13);
    expect(await coins(v.cookie)).toBe(vBefore);
  });

  it('recusa token falso, de outro produto, já ligado a outra conta, sem login e aviso sem a senha', async () => {
    const a = await newUser('Ana');
    const b = await newUser('Bel');
    expect((await call('POST', '/billing/google', { purchaseToken: 'nao-existe-0001' }, a.cookie)).status).toBe(400);
    put('tok-outro-0001', { productId: 'com.outro.app.vip' });
    expect((await call('POST', '/billing/google', { purchaseToken: 'tok-outro-0001' }, a.cookie)).status).toBe(400);
    put('tok-ana-000001', {});
    expect((await call('POST', '/billing/google', { purchaseToken: 'tok-ana-000001' }, a.cookie)).status).toBe(200);
    expect((await call('POST', '/billing/google', { purchaseToken: 'tok-ana-000001' }, b.cookie)).status).toBe(409);
    expect(await me(b.cookie)).toBe(null);
    expect((await call('POST', '/billing/google', { purchaseToken: 'tok-ana-000001' })).status).toBe(401);
    expect((await rtdn('tok-ana-000001', 'senha-errada-0000')).status).toBe(403);
  });
});
