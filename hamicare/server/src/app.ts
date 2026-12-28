import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Hono } from 'hono';
import { serveStatic } from '@hono/node-server/serve-static';
import { env } from './env';
import { AppError } from './lib/errors';
import { allow, clientIp } from './lib/rateLimit';
import { type AppEnv, csrfMiddleware, NATIVE_ORIGINS, sessionMiddleware } from './auth';
import { account } from './routes/account';
import { social } from './routes/social';
import { admin } from './routes/admin';
import { push } from './routes/push';
import { game } from './routes/game';
import { legal } from './routes/legal';
import { site } from './routes/site';
import { baixar } from './routes/baixar';
import { bilheteApi, bilhetePage } from './routes/bilhete';
import { stores } from './routes/stores';
import { guardian, guardianWebhook } from './routes/guardian';
import { appleWebhook, billing } from './routes/billing';
import { googleBilling, googleWebhook } from './routes/googlePlay';
import { ideas } from './routes/ideas';
import { emailsApi, emailsPage, waitlistApi } from './routes/emails';

export function createApp() {
  const app = new Hono<AppEnv>();

  app.use('*', async (c, next) => {
    await next();
    c.header('X-Content-Type-Options', 'nosniff');
    c.header('Referrer-Policy', 'same-origin');
    c.header('X-Frame-Options', 'DENY');
    c.header('Permissions-Policy', 'geolocation=(), microphone=(), usb=()');
    // HTTPS sempre (o Render já redireciona; isto avisa o navegador para nunca tentar sem cadeado).
    if (env.COOKIE_SECURE) c.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  });

  const api = new Hono<AppEnv>();
  // App da loja: os pedidos saem pelo lado nativo (sem CORS), mas, se algum sair pelo navegador do app,
  // a origem dele é aceita (só ela; o site continua na mesma origem).
  api.use('*', async (c, next) => {
    const origin = c.req.header('origin');
    if (origin && NATIVE_ORIGINS.includes(origin)) {
      c.header('Access-Control-Allow-Origin', origin);
      c.header('Access-Control-Allow-Credentials', 'true');
      c.header('Vary', 'Origin');
      if (c.req.method === 'OPTIONS') {
        c.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
        c.header('Access-Control-Allow-Headers', 'content-type, x-requested-with');
        c.header('Access-Control-Max-Age', '600');
        return c.body(null, 204);
      }
    }
    await next();
  });
  // Limite geral de pedidos por IP (protege a API e o banco de robôs). Bem acima do uso normal do app.
  api.use('*', async (c, next) => {
    if (c.req.method !== 'OPTIONS' && !allow(`api:${clientIp(c)}`, 600, 60_000)) {
      c.header('Retry-After', '60');
      return c.json({ error: 'limite', message: 'Muitos pedidos em pouco tempo. Espere um minutinho.' }, 429);
    }
    await next();
  });
  api.use('*', sessionMiddleware, csrfMiddleware);
  // Gravações por pessoa logada: no máximo 120 por minuto.
  api.use('*', async (c, next) => {
    const uid = c.get('userId');
    if (uid && !['GET', 'HEAD', 'OPTIONS'].includes(c.req.method) && !allow(`w:${uid}`, 120, 60_000)) {
      return c.json({ error: 'limite', message: 'Muitas ações seguidas. Espere um minutinho.' }, 429);
    }
    await next();
  });
  api.get('/health', (c) => c.json({ ok: true, app: 'hamicare' }));
  api.route('/', account);
  api.route('/social', social);
  api.route('/admin', admin);
  api.route('/push', push);
  api.route('/game', game);
  api.route('/guardiao', guardian);
  api.route('/billing/google', googleBilling);
  api.route('/billing', billing);
  api.route('/ideias', ideas);
  api.route('/emails', emailsApi);
  api.route('/lista-espera', waitlistApi);
  api.route('/bilhetes', bilheteApi);
  api.notFound((c) => c.json({ error: 'nao_encontrado', message: 'Rota não encontrada.' }, 404));
  // Aviso do Mercado Pago (Guardiões): sem cookie e sem CSRF, conferido direto na API do Mercado Pago.
  app.route('/api/guardiao-webhook', guardianWebhook);
  // Avisos da App Store (renovação, cancelamento, reembolso): sem cookie, conferidos pela assinatura da Apple.
  app.route('/api/apple-webhook', appleWebhook);
  app.route('/api/google-webhook', googleWebhook);
  app.route('/api', api);

  app.onError((err, c) => {
    if (err instanceof AppError) return c.json({ error: err.code, message: err.message }, err.status as 400);
    console.error(err);
    return c.json({ error: 'erro_interno', message: 'Algo deu errado do nosso lado. Tente de novo.' }, 500);
  });

  // Política de privacidade e termos (endereços para as lojas de apps).
  app.route('/', legal);
  // Site de apresentação do Lumbi (com os Guardiões).
  app.route('/', site);
  // Página de download dos anúncios (a única com o pixel do TikTok, isolada do app).
  app.route('/', baixar);
  // Bilhete do Lumbi ("Pede por mim"): quem recebe lê e responde sem instalar nada.
  app.route('/', bilhetePage);
  // Vínculo do app Android com o site e a página para excluir a conta (pedidos das lojas).
  app.route('/', stores);
  // Link "Parar de receber" dos e-mails de acompanhamento.
  app.route('/', emailsPage);

  // App web compilado (um arquivo + service worker e ícones), servido pelo mesmo processo.
  if (existsSync(env.WEB_DIST)) {
    app.use('/*', serveStatic({ root: env.WEB_DIST }));
    const index = readFileSync(join(env.WEB_DIST, 'index.html'), 'utf8');
    app.get('*', (c) => c.html(index));
  }
  return app;
}
