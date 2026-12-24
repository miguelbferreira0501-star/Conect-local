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
    expect(w.body.wallet.coins).toBe(700 + 10000);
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

describe('administração nova', () => {
  const entrar = async () => (await call('POST', '/auth/login', { email: 'chefe@teste.com', password: 'Cachorro#Azul7' })).cookie as string;

  it('ficha da pessoa: só admin, com uso e histórico, sem nada íntimo', async () => {
    const lia = await withProfile('Lia Ficha');
    const chefe = await entrar();
    expect((await call('GET', `/admin/users/${lia.id}`, undefined, lia.cookie)).status).toBe(403);
    expect((await call('GET', '/admin/users/nao-existe', undefined, chefe)).status).toBe(404);
    await call('POST', `/admin/users/${lia.id}/coins`, { coins: 500 }, chefe);
    await call('POST', `/admin/users/${lia.id}/premium`, { until: '2031-05-20' }, chefe);
    const u = (await call('GET', `/admin/users/${lia.id}`, undefined, chefe)).body.user;
    expect(u).toMatchObject({ name: 'Lia Ficha', code: lia.code, premiumUntil: '2031-05-20', banned: false, coins: 1200, friends: 0 });
    expect(u.log.map((l: { action: string }) => l.action)).toEqual(['plus:2031-05-20', 'sementes:500']);
    expect(u.log[0].author).toBe('Chefe');
    // Diário, humor, peso e senha nunca saem daqui.
    expect(Object.keys(u).join(' ')).not.toMatch(/password|hash|weight|peso|mood|humor|diar|state/i);
  });

  it('filtros e páginas da lista de pessoas', async () => {
    const chefe = await entrar();
    const get = async (qs: string) => (await call('GET', `/admin/users?${qs}`, undefined, chefe)).body;
    const todas = await get('filtro=todas');
    expect(todas.total).toBeGreaterThanOrEqual(todas.users.length);
    expect((await get('filtro=plus')).users.every((u: { premiumUntil: string | null }) => !!u.premiumUntil)).toBe(true);
    const presas = await get('filtro=suspensas');
    expect(presas.users.length).toBeGreaterThan(0);
    expect(presas.users.every((u: { banned: boolean }) => u.banned)).toBe(true);
    // Filtro que não existe (ou da própria linguagem) cai em "todas", e página além do fim vem vazia.
    expect((await get("filtro=constructor' OR 1=1")).total).toBe(todas.total);
    expect((await get('filtro=constructor')).total).toBe(todas.total);
    expect((await get('pagina=900')).users).toHaveLength(0);
  });

  it('pendências e histórico de ações: só admin', async () => {
    const comum = await newUser('Curiosa');
    const chefe = await entrar();
    for (const rota of ['/admin/pendencias', '/admin/historico']) expect((await call('GET', rota, undefined, comum.cookie)).status).toBe(403);
    const today = new Date().toISOString().slice(0, 10);
    const antes = (await call('GET', '/admin/pendencias', undefined, chefe)).body;
    const ev = await call('POST', '/admin/events', { title: 'Semana do sono', description: '', startsOn: today, endsOn: today, rewardCoins: 10 }, chefe);
    const depois = (await call('GET', '/admin/pendencias', undefined, chefe)).body;
    // O painel conta o resgate de outra pessoa (antes saía sempre zero).
    expect((await call('POST', `/events/${ev.body.id}/claim`, {}, comum.cookie)).status).toBe(200);
    const { events } = (await call('GET', '/admin/events', undefined, chefe)).body;
    expect(events.find((e: { id: string }) => e.id === ev.body.id).claims).toBe(1);
    expect(depois.eventos).toBe(antes.eventos + 1);
    expect(depois).toMatchObject({ denuncias: 0, espera: expect.any(Number), ideias: expect.any(Number) });
    expect((await call('DELETE', `/admin/events/${ev.body.id}`, undefined, chefe)).status).toBe(200);
    const { log } = (await call('GET', '/admin/historico', undefined, chefe)).body;
    expect(log[0]).toMatchObject({ action: 'evento:apagar', target: 'Semana do sono', author: 'Chefe' });
    expect(log[1].action).toBe('evento:criar');
    const velho = (await call('GET', `/admin/historico?antes=${log[1].id}`, undefined, chefe)).body.log;
    expect(velho.every((l: { id: number }) => l.id < log[1].id)).toBe(true);
    // Quem recebeu a ação aparece pelo nome.
    expect(velho.some((l: { person: string | null }) => l.person === 'Lia Ficha')).toBe(true);
  });
});
