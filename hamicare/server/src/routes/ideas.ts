// Mural de ideias ("Ideias para o Lumbi"): quem usa manda sugestões e vota nas que a equipe publicou.
// As mais votadas sobem. Ideia nova só aparece para a equipe e para quem mandou (texto livre nunca vai
// direto para outra pessoa, o que protege crianças e adolescentes). Menores de 13 só votam.
import { Hono } from 'hono';
import { z } from 'zod';
import { withUser } from '../db';
import { AppError, forbidden, invalid, notFound } from '../lib/errors';
import { type AppEnv, requireAuth } from '../auth';
import { checkKindness, REASON_TEXT } from '../../../web/src/shared/moderation';
import { IDEA_MAX, IDEAS_PER_DAY } from '../../../web/src/shared/ideas';

export const ideas = new Hono<AppEnv>();
ideas.use('*', requireAuth);

ideas.get('/', (c) =>
  withUser(c.get('userId'), async (db) => {
    const board = (await db.query('SELECT * FROM app.idea_board()')).rows;
    const mine = (
      await db.query(
        `SELECT id, text, status, to_char(created_at, 'YYYY-MM-DD') AS "createdAt" FROM ideas
         WHERE author_id = app.current_user_id() ORDER BY created_at DESC LIMIT 20`,
      )
    ).rows;
    const age = (await db.query('SELECT age_group FROM users WHERE id = app.current_user_id()')).rows[0]?.age_group;
    return c.json({ board, mine, canSend: age !== 'ate12' && age !== undefined, perDay: IDEAS_PER_DAY });
  }),
);

ideas.post('/', (c) =>
  withUser(c.get('userId'), async (db) => {
    const body = z.object({ text: z.string() }).safeParse(await c.req.json().catch(() => ({})));
    if (!body.success) throw invalid('Escreva a sua ideia.');
    const text = body.data.text.replace(/\s+/g, ' ').trim();
    if (text.length < 3) throw invalid('Conte um pouco mais da sua ideia.');
    if (text.length > IDEA_MAX) throw invalid(`Use até ${IDEA_MAX} caracteres.`);
    // Contato e links nunca entram (a equipe lê tudo, mas assim ninguém expõe telefone ou rede social).
    const k = checkKindness(text);
    if (!k.ok && (k.reason === 'contato' || k.reason === 'link')) throw invalid(REASON_TEXT[k.reason]);
    const u = (await db.query('SELECT age_group FROM users WHERE id = app.current_user_id()')).rows[0];
    if (!u) throw forbidden();
    if (u.age_group === 'ate12') throw forbidden('Quem tem até 12 anos pode votar nas ideias do mural.');
    const today = (await db.query(`SELECT count(*)::int AS n FROM ideas WHERE author_id = app.current_user_id() AND created_at > now() - interval '1 day'`)).rows[0].n;
    if (today >= IDEAS_PER_DAY) throw new AppError(429, 'limite', `Você já mandou ${IDEAS_PER_DAY} ideias hoje. Amanhã tem mais!`);
    const row = (await db.query('INSERT INTO ideas (author_id, text) VALUES (app.current_user_id(), $1) RETURNING id', [text])).rows[0];
    return c.json({ ok: true, id: row.id }, 201);
  }),
);

ideas.post('/:id/voto', (c) =>
  withUser(c.get('userId'), async (db) => {
    const id = z.string().uuid().safeParse(c.req.param('id'));
    const body = z.object({ on: z.boolean() }).safeParse(await c.req.json().catch(() => ({})));
    if (!id.success || !body.success) throw invalid('Voto inválido.');
    const idea = (await db.query('SELECT status FROM ideas WHERE id = $1', [id.data])).rows[0];
    if (!idea || !['publicada', 'planejada', 'feita'].includes(idea.status)) throw notFound('Ideia não encontrada.');
    if (idea.status === 'feita') throw invalid('Essa ideia já está no Lumbi.');
    if (body.data.on) await db.query('INSERT INTO idea_votes (idea_id, user_id) VALUES ($1, app.current_user_id()) ON CONFLICT DO NOTHING', [id.data]);
    else await db.query('DELETE FROM idea_votes WHERE idea_id = $1 AND user_id = app.current_user_id()', [id.data]);
    const votes = (await db.query('SELECT votes FROM app.idea_board() WHERE id = $1', [id.data])).rows[0]?.votes ?? 0;
    return c.json({ ok: true, votes, voted: body.data.on });
  }),
);
