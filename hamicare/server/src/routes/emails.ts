// E-mails de acompanhamento: ligar/desligar em Ajustes (com conta) e a página do link "Parar de receber"
// (sem login, pelo código que vai no próprio e-mail).
import { Hono } from 'hono';
import { z } from 'zod';
import { pool, withUser } from '../db';
import { AppError, invalid } from '../lib/errors';
import { allow } from '../lib/rateLimit';
import { type AppEnv, requireAuth } from '../auth';
import { esc } from './legal';

export const emailsApi = new Hono<AppEnv>();
emailsApi.use('*', requireAuth);

emailsApi.get('/', (c) =>
  withUser(c.get('userId'), async (db) => {
    const u = (await db.query('SELECT age_group FROM users WHERE id = app.current_user_id()')).rows[0];
    const off = (await db.query('SELECT off FROM mail_prefs WHERE user_id = app.current_user_id()')).rows[0]?.off ?? false;
    return c.json({ available: u?.age_group === '18mais', on: !off });
  }),
);

emailsApi.put('/', (c) =>
  withUser(c.get('userId'), async (db) => {
    const body = z.object({ on: z.boolean() }).safeParse(await c.req.json().catch(() => ({})));
    if (!body.success) throw invalid('Pedido inválido.');
    await db.query(
      `INSERT INTO mail_prefs (user_id, off) VALUES (app.current_user_id(), $1) ON CONFLICT (user_id) DO UPDATE SET off = EXCLUDED.off`,
      [!body.data.on],
    );
    return c.json({ ok: true, on: body.data.on });
  }),
);

/** Página simples do link do e-mail. Pede um toque para confirmar (antivírus de e-mail abrem links sozinhos). */
function page(title: string, body: string) {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · Lumbi</title>
<style>body{margin:0;background:#E9F6F1;font-family:system-ui,Arial,sans-serif;color:#24323A}main{max-width:440px;margin:40px auto;padding:0 16px}
.c{background:#fff;border:2px solid #CBE9DF;border-radius:24px;padding:26px 22px}h1{font-size:22px;margin:0 0 10px}p{line-height:1.5}
button{background:#2F9E83;color:#fff;border:0;border-bottom:4px solid #1F7461;border-radius:16px;font:700 17px system-ui,Arial,sans-serif;padding:14px 22px;cursor:pointer}</style></head>
<body><main><div class="c"><p style="font-size:34px;margin:0 0 6px">🐶</p><h1>${esc(title)}</h1>${body}</div></main></body></html>`;
}

const uuid = z.string().uuid();
export const emailsPage = new Hono();

emailsPage.get('/emails/sair', async (c) => {
  const t = uuid.safeParse(c.req.query('t'));
  if (!t.success || !(await pool.query('SELECT app.mail_token_valid($1) AS ok', [t.data])).rows[0].ok)
    return c.html(page('Link inválido', '<p>Este link não funciona mais. Você também pode desligar os e-mails no app, em Ajustes.</p>'), 404);
  return c.html(
    page(
      'Parar de receber e-mails?',
      `<p>Você não vai mais receber as dicas e os avisos do Lumbi por e-mail. O e-mail de troca de senha continua funcionando.</p>
<form method="post"><input type="hidden" name="t" value="${esc(t.data)}"><button type="submit">Parar de receber</button></form>`,
    ),
  );
});

emailsPage.post('/emails/sair', async (c) => {
  const form = await c.req.parseBody().catch(() => ({}) as Record<string, unknown>);
  const t = uuid.safeParse(form.t ?? c.req.query('t'));
  const ok = t.success && (await pool.query('SELECT app.mail_unsubscribe($1) AS ok', [t.data])).rows[0].ok;
  if (!ok) return c.html(page('Link inválido', '<p>Este link não funciona mais. Você também pode desligar os e-mails no app, em Ajustes.</p>'), 404);
  return c.html(page('Pronto!', '<p>Você não vai mais receber estes e-mails. Se mudar de ideia, é só ligar de novo no app, em Ajustes.</p>'));
});

/** Lista de espera do site ("me avise quando o Lumbi chegar no iPhone"). Sem conta. */
export const waitlistApi = new Hono<AppEnv>();
waitlistApi.post('/', async (c) => {
  const ip = c.req.header('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (!allow(`wait:${ip}`, 5, 3600_000)) throw new AppError(429, 'limite', 'Muitos pedidos. Tente de novo mais tarde.');
  const body = z
    .object({ email: z.string().trim().toLowerCase().max(254).email(), platform: z.enum(['iphone']).default('iphone') })
    .safeParse(await c.req.json().catch(() => ({})));
  if (!body.success) throw invalid('Confira o e-mail.');
  await pool.query('SELECT app.waitlist_join($1, $2)', [body.data.email, body.data.platform]);
  return c.json({ ok: true }, 201);
});
