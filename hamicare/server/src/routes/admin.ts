// Área administrativa protegida: só quem tem papel de admin (conferido no banco).
import { Hono } from 'hono';
import { z } from 'zod';
import type pg from 'pg';
import { withUser } from '../db';
import { forbidden, invalid, notFound } from '../lib/errors';
import { type AppEnv, requireAuth } from '../auth';
import { gameConfig, resetGameConfigCache } from './game';
import { DEFAULT_GAME, chestPool, validateGameConfig, type GameConfig } from '../../../web/src/shared/game';
import { itemById } from '../../../web/src/data/items';

export const admin = new Hono<AppEnv>();
admin.use('*', requireAuth);

async function asAdmin<T>(c: { get: (k: 'userId') => string | null }, fn: (db: pg.PoolClient) => Promise<T>): Promise<T> {
  return withUser(c.get('userId'), async (db) => {
    if (!(await db.query('SELECT app.is_admin() AS ok')).rows[0].ok) throw forbidden();
    return fn(db);
  });
}

/** Guarda no histórico quem fez o quê. */
const logAction = (db: pg.PoolClient, action: string, target: string) =>
  db.query('INSERT INTO moderation_log (actor, action, target) VALUES (app.current_user_id(), $1, $2)', [action, target]);

admin.get('/stats', (c) => asAdmin(c, async (db) => c.json({ stats: (await db.query('SELECT app.admin_stats() AS s')).rows[0].s })));

// Painel do negócio: usuários, ativos, assinantes por loja, receita estimada (preço de tabela) e pagamentos recentes.
admin.get('/dashboard', (c) =>
  asAdmin(c, async (db) => c.json({ dashboard: (await db.query('SELECT app.admin_dashboard($1, $2) AS d', [1000, 6590])).rows[0].d })),
);

admin.get('/metrics', (c) => asAdmin(c, async (db) => c.json({ metrics: (await db.query('SELECT app.admin_metrics() AS m')).rows[0].m })));
admin.get('/cohorts', (c) => asAdmin(c, async (db) => c.json({ cohorts: (await db.query('SELECT app.admin_cohorts() AS c')).rows[0].c })));

/** O que está esperando a equipe: denúncias abertas, ideias para ler, eventos no ar e a lista de espera. */
admin.get('/pendencias', (c) =>
  asAdmin(c, async (db) => {
    const { rows } = await db.query(
      `SELECT (SELECT count(DISTINCT (target_type, target_id))::int FROM reports WHERE status = 'aberta') AS denuncias,
         (SELECT count(*)::int FROM ideas WHERE status = 'nova') AS ideias,
         (SELECT count(*)::int FROM events WHERE current_date BETWEEN starts_on AND ends_on) AS eventos,
         jsonb_array_length(coalesce(app.admin_waitlist(), '[]'::jsonb)) AS espera`,
    );
    return c.json(rows[0]);
  }),
);

/** Filtros da lista de pessoas (cada um é uma condição fixa: nada do que a pessoa digita entra no SQL). */
const USER_FILTER = {
  todas: 'true',
  plus: 'premium_until >= current_date',
  novas: "created_at > now() - interval '7 days'",
  sumidas: "last_seen_at < now() - interval '14 days'",
  menores: "age_group <> '18mais'",
  suspensas: 'banned_at IS NOT NULL',
} as const;
const USERS_PAGE = 30;

admin.get('/users', (c) =>
  asAdmin(c, async (db) => {
    const q = `%${(c.req.query('q') ?? '').trim().toLowerCase()}%`;
    const filtro = c.req.query('filtro') ?? 'todas';
    const where = Object.hasOwn(USER_FILTER, filtro) ? USER_FILTER[filtro as keyof typeof USER_FILTER] : 'true';
    const pagina = Math.min(1000, Math.max(0, Math.floor(Number(c.req.query('pagina')) || 0)));
    const { rows } = await db.query(
      `SELECT id, email, name, age_group AS "ageGroup", role, premium_until AS "premiumUntil", banned_at IS NOT NULL AS banned,
         to_char(created_at, 'YYYY-MM-DD') AS "createdAt", to_char(last_seen_at, 'YYYY-MM-DD') AS "lastSeen", count(*) OVER ()::int AS total
       FROM users WHERE (${where}) AND (lower(email) LIKE $1 OR lower(name) LIKE $1
         OR id IN (SELECT user_id FROM profiles WHERE lower(code) LIKE $1))
       ORDER BY created_at DESC, id LIMIT ${USERS_PAGE} OFFSET $2`,
      [q, pagina * USERS_PAGE],
    );
    return c.json({ users: rows.map(({ total: _, ...u }) => u), total: rows[0]?.total ?? 0, porPagina: USERS_PAGE });
  }),
);

/** Ficha de uma pessoa (sem diário, humor nem peso: isso é só dela). */
admin.get('/users/:id', (c) =>
  asAdmin(c, async (db) => {
    const id = z.string().uuid().safeParse(c.req.param('id'));
    const user = id.success ? (await db.query('SELECT app.admin_user($1) AS u', [id.data])).rows[0].u : null;
    if (!user) throw notFound('Pessoa não encontrada.');
    return c.json({ user });
  }),
);

/** Histórico do que a equipe (e a proteção automática) fez, do mais novo para o mais antigo. */
admin.get('/historico', (c) =>
  asAdmin(c, async (db) => {
    const antes = Math.floor(Number(c.req.query('antes')) || 0);
    const { rows } = await db.query(
      `SELECT m.id::int AS id, m.action, m.target, (extract(epoch from m.created_at) * 1000)::bigint AS at,
         (SELECT u.name FROM users u WHERE u.id = m.actor) AS author,
         (SELECT u.name FROM users u WHERE u.id::text = replace(m.target, 'user:', '')) AS person
       FROM moderation_log m WHERE $1 = 0 OR m.id < $1 ORDER BY m.id DESC LIMIT 40`,
      [antes],
    );
    return c.json({ log: rows.map((r) => ({ ...r, at: Number(r.at) })) });
  }),
);

admin.post('/users/:id/premium', (c) =>
  asAdmin(c, async (db) => {
    const body = z.object({ until: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable() }).safeParse(await c.req.json().catch(() => ({})));
    if (!body.success) throw invalid('Data inválida.');
    const ok = (await db.query('SELECT app.admin_set_premium($1, $2) AS ok', [c.req.param('id'), body.data.until])).rows[0].ok;
    if (!ok) throw notFound('Usuário não encontrado.');
    return c.json({ ok: true });
  }),
);

admin.post('/users/:id/coins', (c) =>
  asAdmin(c, async (db) => {
    const body = z.object({ coins: z.number().int().min(1).max(50000) }).safeParse(await c.req.json().catch(() => ({})));
    if (!body.success) throw invalid('Valor inválido (de 1 a 50.000 lumis).');
    const total = (await db.query('SELECT app.admin_give_coins($1, $2) AS t', [c.req.param('id'), body.data.coins])).rows[0].t;
    if (total == null) throw notFound('Usuário não encontrado.');
    return c.json({ ok: true, coins: total });
  }),
);

admin.post('/users/:id/ban', (c) =>
  asAdmin(c, async (db) => {
    const body = z.object({ banned: z.boolean() }).safeParse(await c.req.json().catch(() => ({})));
    if (!body.success) throw invalid('Pedido inválido.');
    const ok = (await db.query('SELECT app.admin_set_ban($1, $2) AS ok', [c.req.param('id'), body.data.banned])).rows[0].ok;
    if (!ok) throw invalid('Não foi possível alterar esta conta.');
    return c.json({ ok: true });
  }),
);

/** Denúncias abertas, com o conteúdo denunciado para revisão. */
admin.get('/reports', (c) =>
  asAdmin(c, async (db) => {
    const reports = (
      await db.query(
        `SELECT r.target_type AS "type", r.target_id AS "targetId", count(*)::int AS total, array_agg(DISTINCT r.reason) AS reasons,
           min(r.created_at) AS since,
           CASE r.target_type WHEN 'post' THEN (SELECT p.text FROM posts p WHERE p.id = r.target_id)
             WHEN 'comment' THEN (SELECT x.text FROM comments x WHERE x.id = r.target_id) ELSE NULL END AS content,
           CASE r.target_type WHEN 'post' THEN (SELECT p.image IS NOT NULL FROM posts p WHERE p.id = r.target_id) ELSE false END AS "hasImage",
           CASE r.target_type WHEN 'post' THEN (SELECT p.hidden FROM posts p WHERE p.id = r.target_id)
             WHEN 'comment' THEN (SELECT x.hidden FROM comments x WHERE x.id = r.target_id) ELSE false END AS hidden,
           (SELECT u.name || ' (' || u.email || ')' FROM users u WHERE u.id = max(r.target_user::text)::uuid) AS "targetUser",
           max(r.target_user::text) AS "targetUserId"
         FROM reports r WHERE r.status = 'aberta'
         GROUP BY r.target_type, r.target_id ORDER BY count(*) DESC, min(r.created_at) LIMIT 100`,
      )
    ).rows;
    return c.json({ reports });
  }),
);

admin.post('/reports/resolve', (c) =>
  asAdmin(c, async (db) => {
    const body = z.object({ type: z.enum(['post', 'comment', 'user']), targetId: z.string().uuid(), action: z.enum(['remover', 'manter']) }).safeParse(await c.req.json().catch(() => ({})));
    if (!body.success) throw invalid('Pedido inválido.');
    const { type, targetId, action } = body.data;
    const hidden = action === 'remover';
    if (type === 'post') await db.query('UPDATE posts SET hidden = $2 WHERE id = $1', [targetId, hidden]);
    if (type === 'comment') await db.query('UPDATE comments SET hidden = $2 WHERE id = $1', [targetId, hidden]);
    if (type === 'user' && hidden) await db.query('SELECT app.admin_set_ban($1, true)', [targetId]);
    await db.query(
      `UPDATE reports SET status = $3, resolved_at = now(), resolved_by = app.current_user_id() WHERE target_type = $1 AND target_id = $2 AND status = 'aberta'`,
      [type, targetId, hidden ? 'removida' : 'mantida'],
    );
    await logAction(db, `denuncia:${action}`, `${type}:${targetId}`);
    return c.json({ ok: true });
  }),
);

admin.get('/events', (c) =>
  asAdmin(c, async (db) => {
    const events = (await db.query(`SELECT id, title, description, starts_on AS "startsOn", ends_on AS "endsOn", reward_coins AS "rewardCoins", item_id AS "itemId", coalesce(k.claims, 0)::int AS claims FROM events e LEFT JOIN app.admin_event_claims() k ON k.event_id = e.id ORDER BY starts_on DESC LIMIT 50`)).rows;
    return c.json({ events });
  }),
);

admin.post('/events', (c) =>
  asAdmin(c, async (db) => {
    const body = z
      .object({ title: z.string().trim().min(1).max(60), description: z.string().max(300).default(''), startsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), endsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), rewardCoins: z.number().int().min(0).max(500), itemId: z.string().max(40).nullable().default(null) })
      .safeParse(await c.req.json().catch(() => ({})));
    if (!body.success || body.data.endsOn < body.data.startsOn) throw invalid('Evento inválido.');
    const b = body.data;
    const { rows } = await db.query('INSERT INTO events (title, description, starts_on, ends_on, reward_coins, item_id, created_by) VALUES ($1, $2, $3, $4, $5, $6, app.current_user_id()) RETURNING id', [b.title, b.description, b.startsOn, b.endsOn, b.rewardCoins, b.itemId]);
    await logAction(db, 'evento:criar', b.title);
    return c.json({ id: rows[0].id }, 201);
  }),
);

admin.delete('/events/:id', (c) =>
  asAdmin(c, async (db) => {
    const id = z.string().uuid().safeParse(c.req.param('id'));
    if (!id.success) throw notFound('Evento não encontrado.');
    const gone = (await db.query('DELETE FROM events WHERE id = $1 RETURNING title', [id.data])).rows[0];
    if (gone) await logAction(db, 'evento:apagar', gone.title);
    return c.json({ ok: true });
  }),
);

// ---------- Configuração do jogo (versões) ----------

const POOL = chestPool();

/** Versão em uso, a configuração padrão e o histórico de versões. */
admin.get('/game-config', (c) =>
  asAdmin(c, async (db) => {
    const versions = (
      await db.query(`SELECT g.version, (extract(epoch from g.created_at) * 1000)::bigint AS at, COALESCE(p.name, u.name) AS author, g.config->>'note' AS note
        FROM game_config g LEFT JOIN users u ON u.id = g.created_by LEFT JOIN profiles p ON p.user_id = g.created_by ORDER BY g.version DESC LIMIT 30`)
    ).rows.map((r) => ({ ...r, at: Number(r.at) }));
    return c.json({ current: await gameConfig(), defaults: DEFAULT_GAME, versions });
  }),
);

/** Salva uma versão nova (o servidor confere tudo antes; nada muda se houver erro). */
admin.post('/game-config', (c) =>
  asAdmin(c, async (db) => {
    const body = z.object({ config: z.record(z.string(), z.unknown()), note: z.string().max(120).default('') }).safeParse(await c.req.json().catch(() => ({})));
    if (!body.success) throw invalid('Configuração inválida.');
    const cfg = { ...DEFAULT_GAME, ...body.data.config } as GameConfig;
    const errors = validateGameConfig(cfg, POOL, (id) => !!itemById(id));
    if (errors.length) return c.json({ error: 'invalido', message: 'A configuração tem problemas.', errors }, 422);
    const next = (await db.query('SELECT COALESCE(max(version), 1) + 1 AS v FROM game_config')).rows[0].v;
    await db.query('INSERT INTO game_config (version, config, created_by) VALUES ($1, $2, app.current_user_id())', [next, { ...cfg, version: next, note: body.data.note }]);
    await logAction(db, 'jogo:config', `versao:${next}`);
    resetGameConfigCache();
    return c.json({ version: next }, 201);
  }),
);

/** Volta para uma versão antiga (vira uma versão nova, para ficar no histórico). */
admin.post('/game-config/:version/restore', (c) =>
  asAdmin(c, async (db) => {
    const v = Number(c.req.param('version'));
    const row = Number.isInteger(v) ? (await db.query('SELECT config FROM game_config WHERE version = $1', [v])).rows[0] : null;
    if (!row) throw notFound('Versão não encontrada.');
    const next = (await db.query('SELECT COALESCE(max(version), 1) + 1 AS n FROM game_config')).rows[0].n;
    await db.query('INSERT INTO game_config (version, config, created_by) VALUES ($1, $2, app.current_user_id())', [next, { ...row.config, version: next, note: `Volta para a versão ${v}` }]);
    await logAction(db, 'jogo:voltar', `versao:${v}`);
    resetGameConfigCache();
    return c.json({ version: next }, 201);
  }),
);

// ---------- Mural de ideias ----------

/** Ideias novas (para ler e publicar) e as do mural, com votos. */
admin.get('/ideias', (c) =>
  asAdmin(c, async (db) => {
    const ideas = (
      await db.query(
        `SELECT i.id, i.text, i.status, to_char(i.created_at, 'YYYY-MM-DD') AS "createdAt",
           (SELECT count(*)::int FROM idea_votes v WHERE v.idea_id = i.id) AS votes,
           u.age_group AS "ageGroup"
         FROM ideas i LEFT JOIN users u ON u.id = i.author_id
         WHERE i.status <> 'recusada' OR i.created_at > now() - interval '30 days'
         ORDER BY (i.status = 'nova') DESC, (i.status = 'recusada'), votes DESC, i.created_at DESC
         LIMIT 300`,
      )
    ).rows;
    return c.json({ ideas });
  }),
);

admin.post('/ideias/:id', (c) =>
  asAdmin(c, async (db) => {
    const body = z
      .object({ status: z.enum(['publicada', 'planejada', 'feita', 'recusada', 'nova']), text: z.string().min(3).max(400).optional() })
      .safeParse(await c.req.json().catch(() => ({})));
    if (!body.success) throw invalid('Pedido inválido.');
    const id = z.string().uuid().safeParse(c.req.param('id'));
    if (!id.success) throw notFound('Ideia não encontrada.');
    const r = await db.query(
      `UPDATE ideas SET status = $2, text = coalesce($3, text),
         published_at = CASE WHEN $2 IN ('publicada', 'planejada', 'feita') THEN coalesce(published_at, now()) ELSE published_at END
       WHERE id = $1`,
      [id.data, body.data.status, body.data.text?.replace(/\s+/g, ' ').trim() ?? null],
    );
    if (!r.rowCount) throw notFound('Ideia não encontrada.');
    await logAction(db, `ideia:${body.data.status}`, `ideia:${id.data}`);
    return c.json({ ok: true });
  }),
);

/** Lista de espera do site (ex.: quem quer o Lumbi no iPhone). */
admin.get('/lista-espera', (c) => asAdmin(c, async (db) => c.json({ list: (await db.query('SELECT app.admin_waitlist() AS l')).rows[0].l })));
