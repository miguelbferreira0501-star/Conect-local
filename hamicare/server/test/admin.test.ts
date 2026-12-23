import { describe, expect, it } from 'vitest';
import pg from 'pg';
import { befriend, call, newUser, setupDatabase, withProfile } from './helpers';

setupDatabase();

describe('administração', () => {
  it('só admin acessa; Plus, banimento, denúncias e eventos', async () => {
    const comum = await newUser('Comum');
    expect((await call('GET', '/admin/stats', undefined, comum.cookie)).status).toBe(403);
    const chefe = await newUser('Chefe', '18mais', 'chefe@teste.com');
    const stats = await call('GET', '/admin/stats', undefined, chefe.cookie);
    expect(stats.status).toBe(200);
    expect(stats.body.stats.usuarios).toBeGreaterThanOrEqual(2);

    // Plus
    expect((await call('POST', `/admin/users/${comum.id}/premium`, { until: '2030-01-01' }, chefe.cookie)).status).toBe(200);
    expect((await call('GET', '/auth/me', undefined, comum.cookie)).body.user.premiumUntil).toBe('2030-01-01');
    expect((await call('GET', '/admin/users?q=comum', undefined, chefe.cookie)).body.users.length).toBeGreaterThan(0);

    // Denúncia revisada: conteúdo removido
    const ana = await withProfile('Ana');
    const bia = await withProfile('Bia');
    // Admin acha a pessoa pelo código de amigo (HAMI-…).
    const byCode = await call('GET', `/admin/users?q=${encodeURIComponent(ana.code.toLowerCase())}`, undefined, chefe.cookie);
    expect(byCode.body.users.map((u: { id: string }) => u.id)).toContain(ana.id);
    await befriend(ana, bia);
    const post = await call('POST', '/social/posts', { kind: 'momento', text: 'Oi' }, ana.cookie);
    await call('POST', '/social/reports', { type: 'post', id: post.body.id, userId: ana.id, reason: 'spam' }, bia.cookie);
    const reports = (await call('GET', '/admin/reports', undefined, chefe.cookie)).body.reports;
    expect(reports[0].content).toBe('Oi');
    expect((await call('POST', '/admin/reports/resolve', { type: 'post', targetId: post.body.id, action: 'remover' }, chefe.cookie)).status).toBe(200);
    expect((await call('GET', '/social/feed', undefined, bia.cookie)).body.posts).toHaveLength(0);
    expect((await call('GET', '/admin/reports', undefined, chefe.cookie)).body.reports).toHaveLength(0);

    // Banimento derruba a sessão e impede o login
    expect((await call('POST', `/admin/users/${bia.id}/ban`, { banned: true }, chefe.cookie)).status).toBe(200);
    expect((await call('GET', '/auth/me', undefined, bia.cookie)).body.user).toBeNull();
    expect((await call('POST', '/auth/login', { email: bia.email, password: 'Cachorro#Azul7' })).status).toBe(403);

    // Evento com recompensa: resgate uma vez
    const today = new Date().toISOString().slice(0, 10);
    const ev = await call('POST', '/admin/events', { title: 'Semana da água', description: 'Beba água!', startsOn: today, endsOn: today, rewardCoins: 50, itemId: null }, chefe.cookie);
    expect(ev.status).toBe(201);
    expect((await call('GET', '/events', undefined, comum.cookie)).body.events[0].title).toBe('Semana da água');
    expect((await call('POST', `/events/${ev.body.id}/claim`, {}, comum.cookie)).body.reward.coins).toBe(50);
    expect((await call('POST', `/events/${ev.body.id}/claim`, {}, comum.cookie)).status).toBe(409);
    expect((await call('POST', '/admin/events', { title: 'x', startsOn: today, endsOn: today, rewardCoins: 1 }, comum.cookie)).status).toBe(403);
  });
});

describe('admin dá sementes', () => {
  it('só admin; vai para a carteira e para o histórico', async () => {
    const quem = await withProfile('Sortuda');
    const comum = await newUser('Curioso');
    expect((await call('POST', `/admin/users/${quem.id}/coins`, { coins: 10000 }, comum.cookie)).status).toBe(403);
    // a conta de admin já existe neste arquivo: entra com ela
    const chefe = { cookie: (await call('POST', '/auth/login', { email: 'chefe@teste.com', password: 'Cachorro#Azul7' })).cookie as string };
    expect((await call('POST', `/admin/users/${quem.id}/coins`, { coins: 0 }, chefe.cookie)).status).toBe(422);
    expect((await call('POST', `/admin/users/${quem.id}/coins`, { coins: 999999 }, chefe.cookie)).status).toBe(422);
    const r = await call('POST', `/admin/users/${quem.id}/coins`, { coins: 10000 }, chefe.cookie);
    expect(r.status).toBe(200);
    const w = await call('GET', '/game/wallet', undefined, quem.cookie);
    expect(w.body.wallet.coins).toBe(30 + 10000);
    expect(JSON.stringify(w.body.ledger)).toContain('Presente da equipe Lumbi');
  });
});

describe('métricas de produto', () => {
  it('retenção, origem e teste grátis; só admin vê', async () => {
    const r = await call('POST', '/auth/register', { name: 'Origem', email: `origem${Date.now()}@teste.com`, password: 'Cachorro#Azul7', ageGroup: '18mais', acceptTerms: true, healthConsent: true, ref: 'tiktok' });
    expect(r.status).toBe(201);
    await call('GET', '/auth/me', undefined, r.cookie);
    expect((await call('GET', '/admin/metrics', undefined, r.cookie)).status).toBe(403);
    const chefe = { cookie: (await call('POST', '/auth/login', { email: 'chefe@teste.com', password: 'Cachorro#Azul7' })).cookie as string };
    const m = (await call('GET', '/admin/metrics', undefined, chefe.cookie)).body.metrics;
    expect(m.origem.tiktok).toBe(1);
    expect(m.ativosHoje).toBeGreaterThanOrEqual(1);
    expect(m.retencao.d1).toBeTruthy();
  });

  it('retenção por semana de cadastro (dias 1, 7, 14 e 30)', async () => {
    const u = await newUser('Coorte');
    expect((await call('GET', '/admin/cohorts', undefined, u.cookie)).status).toBe(403);
    // Finge que a pessoa se cadastrou há 8 dias e voltou no dia 1 e no dia 7.
    const owner = new pg.Client({ connectionString: process.env.DATABASE_OWNER_URL });
    await owner.connect();
    await owner.query(`UPDATE users SET created_at = now() - interval '8 days' WHERE id = $1`, [u.id]);
    await owner.query(`INSERT INTO user_days (user_id, day) VALUES ($1, current_date - 7), ($1, current_date - 1) ON CONFLICT DO NOTHING`, [u.id]);
    await owner.end();
    const chefe = (await call('POST', '/auth/login', { email: 'chefe@teste.com', password: 'Cachorro#Azul7' })).cookie as string;
    const r = await call('GET', '/admin/cohorts', undefined, chefe);
    expect(r.status).toBe(200);
    const total = (k: string, f: 'elegiveis' | 'voltaram') => r.body.cohorts.reduce((n: number, w: { dias: Record<string, Record<string, number>> }) => n + (w.dias[k]?.[f] ?? 0), 0);
    expect(r.body.cohorts.length).toBeGreaterThanOrEqual(1);
    expect(total('d1', 'voltaram')).toBeGreaterThanOrEqual(1);
    expect(total('d7', 'voltaram')).toBeGreaterThanOrEqual(1);
    expect(total('d14', 'elegiveis')).toBe(0);
  });
});

describe('painel do negócio', () => {
  it('só admin; usuários, série de 30 dias, assinantes e receita estimada', async () => {
    const comum = await newUser('Comum Painel');
    expect((await call('GET', '/admin/dashboard', undefined, comum.cookie)).status).toBe(403);
    // O admin (chefe@teste.com) já foi criado no teste de cima: entra de novo.
    const login = await call('POST', '/auth/login', { email: 'chefe@teste.com', password: 'Cachorro#Azul7' });
    const r = await call('GET', '/admin/dashboard', undefined, login.cookie);
    expect(r.status).toBe(200);
    const d = r.body.dashboard;
    expect(d.usuarios.total).toBeGreaterThanOrEqual(2);
    expect(d.usuarios.novosHoje).toBeGreaterThanOrEqual(2);
    expect(d.serie).toHaveLength(30);
    expect(d.assinantes).toMatchObject({ googleMensal: 0, appleAnual: 0 });
    expect(d.mrrCents).toBe(0);
    expect(Array.isArray(d.pagamentos)).toBe(true);
    expect(d.recentes[0].nome).toBe('Comum Painel');
  });
});
