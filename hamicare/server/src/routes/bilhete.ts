// "Pede por mim": o bilhete do Lumbi. Quem usa o app cria e manda o link; quem recebe abre no navegador,
// sem instalar nada e sem conta, e responde com um toque. A resposta volta para o Lumbi de quem pediu.
// Não ligamos o bilhete à conta, não contamos se foi aberto e apagamos tudo depois de 7 dias.
import { randomBytes } from 'node:crypto';
import { Hono } from 'hono';
import { z } from 'zod';
import { pool } from '../db';
import { env } from '../env';
import { AppError, invalid } from '../lib/errors';
import { allow, clientIp } from '../lib/rateLimit';
import { type AppEnv, hashToken } from '../auth';
import { esc } from './legal';
import { ANSWER_IDS, ANSWERS, type Answer, type Bilhete, cleanName, helloOf, NEED_IDS, textOf } from '../../../web/src/shared/bilhete';

const name = z.string().max(80).transform(cleanName).refine((s) => s.length > 0);
const Novo = z.object({ de: name, para: name, pet: z.string().max(80).transform((s) => cleanName(s) || 'Lumbi'), need: z.enum(NEED_IDS), v: z.number().int().min(0).max(9) });
const code = z.string().regex(/^[\w-]{12,40}$/);
const limit = (key: string, max: number) => {
  if (!allow(key, max, 3600_000)) throw new AppError(429, 'limite', 'Muitos bilhetes seguidos. Tente de novo daqui a pouco.');
};

export const bilheteApi = new Hono<AppEnv>();

bilheteApi.post('/', async (c) => {
  limit(`bilhete:${clientIp(c)}`, 30);
  const body = Novo.safeParse(await c.req.json().catch(() => ({})));
  if (!body.success) throw invalid('Confira os nomes: use só letras.');
  const b = body.data;
  const id = randomBytes(12).toString('base64url');
  const key = randomBytes(24).toString('base64url');
  await pool.query('SELECT app.bilhete_new($1,$2,$3,$4,$5,$6,$7)', [id, hashToken(key), b.de, b.para, b.pet, b.need, b.v]);
  return c.json({ code: id, key }, 201);
});

/** As respostas dos bilhetes deste aparelho (cada um com a sua chave). */
bilheteApi.post('/respostas', async (c) => {
  const body = z.object({ items: z.array(z.object({ code, key: z.string().min(20).max(64) })).max(20) }).safeParse(await c.req.json().catch(() => ({})));
  if (!body.success) throw invalid('Pedido inválido.');
  const out: { code: string; answer: Answer }[] = [];
  for (const i of body.data.items) {
    const answer = (await pool.query('SELECT app.bilhete_reply($1,$2) AS a', [i.code, hashToken(i.key)])).rows[0].a;
    if (answer) out.push({ code: i.code, answer });
  }
  return c.json({ answers: out });
});

bilheteApi.post('/:code/responder', async (c) => {
  limit(`responder:${clientIp(c)}`, 60);
  const id = code.safeParse(c.req.param('code'));
  const body = z.object({ answer: z.enum(ANSWER_IDS) }).safeParse(await c.req.json().catch(() => ({})));
  if (!id.success || !body.success) throw invalid('Pedido inválido.');
  const answer = (await pool.query('SELECT app.bilhete_answer($1,$2) AS a', [id.data, body.data.answer])).rows[0]?.a;
  if (!answer) throw new AppError(404, 'nao_encontrado', 'Este bilhete já voou.');
  return c.json({ answer });
});

const PLAY = 'https://play.google.com/store/apps/details?id=com.hamicare.app&amp;referrer=utm_source%3Dbilhete%26utm_medium%3Dconvite';

const THANKS: Record<Answer, string> = {
  sim: 'Obrigado! Vou correndo contar para {de}.',
  depois: 'Combinado! Vou avisar {de}.',
  abraco: 'Tudo bem! Vou levar o seu abraço para {de}.',
};

export function bilheteHtml(b: Bilhete | null, answer: Answer | null, nonce: string, id = ''): string {
  const og = `${env.APP_URL.replace(/\/$/, '')}/site/bilhete.jpg`;
  const more = `<section class="more"${b && !answer ? ' hidden' : ''} id="more">
  <p>O Lumbi é um cachorrinho que cresce quando a pessoa cuida de si. Quer um também?</p>
  <a class="get" href="${PLAY}">Baixar grátis na Google Play</a>
  <a class="ios" href="/site#iphone">Usa iPhone? Avisamos quando chegar</a>
</section>`;
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Um bilhete do Lumbi para você</title>
<meta name="robots" content="noindex, nofollow">
<meta property="og:title" content="Tem um bilhete para você">
<meta property="og:description" content="Um cachorrinho escreveu. Toque para ler e responder.">
<meta property="og:image" content="${esc(og)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/hami-icon-192.png">
<style>
  @font-face { font-family: 'Baloo 2'; font-weight: 800; font-display: swap; src: url(/site/fonts/baloo-2-800.woff2) format('woff2'); }
  @font-face { font-family: Nunito; font-weight: 200 1000; font-display: swap; src: url(/site/fonts/nunito-sans.woff2) format('woff2'); }
  * { box-sizing: border-box; }
  [hidden] { display: none !important; }
  body { margin: 0; min-height: 100svh; font-family: Nunito, system-ui, sans-serif; color: #4a2c3a; background: #FFE9EF; }
  main { max-width: 480px; margin: 0 auto; }
  .art { display: block; width: 100%; height: clamp(170px, 32svh, 290px); object-fit: cover; object-position: 50% 45%; }
  .note { position: relative; margin: -26px 14px 0; padding: 22px 22px 20px; border-radius: 26px; background: #FFFDF8; box-shadow: 0 10px 26px rgba(150, 60, 95, .16); }
  .hi { margin: 0 0 10px; font-size: 16px; font-weight: 700; line-height: 1.4; color: #85606f; }
  h1 { margin: 0; font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: clamp(23px, 6.6vw, 29px); line-height: 1.18; text-wrap: pretty; overflow-wrap: anywhere; }
  .sign { margin: 12px 0 0; font-size: 15px; font-weight: 800; color: #C2386A; }
  .acts { display: grid; gap: 10px; margin: 18px 14px 0; }
  button, .get { display: grid; place-items: center; width: 100%; min-height: 54px; padding: 10px 16px; border: 0; border-radius: 18px; font: 800 17px Nunito, system-ui, sans-serif; text-align: center; text-decoration: none; cursor: pointer; transition: transform .12s ease-out; }
  button:active, .get:active { transform: scale(.975); }
  button:disabled { opacity: .55; }
  .sim { min-height: 62px; background: #C2386A; color: #fff; font-size: 20px; box-shadow: 0 4px 0 #8E2149; }
  .depois { background: #fff; color: #A62A58; box-shadow: inset 0 0 0 2px #F3B6CB; }
  .abraco { min-height: 46px; background: none; color: #85495f; font-size: 16px; }
  .done { margin: 18px 14px 0; padding: 18px; border-radius: 22px; background: #E4F6DF; color: #215232; text-align: center; font: 800 21px/1.25 'Baloo 2', sans-serif; }
  .err { margin: 0 14px; text-align: center; font-weight: 700; color: #A3203F; }
  .more { margin: 18px 14px 0; text-align: center; font-weight: 700; line-height: 1.4; }
  .more p { margin: 0 10px 12px; }
  .get { background: #2b2240; color: #fff; }
  .ios, footer a { display: inline-block; padding: 12px 8px; color: #85495f; font-size: 15px; font-weight: 700; }
  footer { padding: 8px 14px calc(16px + env(safe-area-inset-bottom)); text-align: center; }
  @media (prefers-reduced-motion: no-preference) {
    .note { animation: in .5s cubic-bezier(.23,1,.32,1) both; }
    .done { animation: in .4s cubic-bezier(.23,1,.32,1) both; }
    @keyframes in { from { opacity: 0; transform: translateY(18px) scale(.97); } }
  }
</style>
</head>
<body>
<main>
<img class="art" src="/site/bilhete-lumbi.webp" alt="O Lumbi segurando uma cartinha" width="960" height="540">
${
  b
    ? `<div class="note"><p class="hi">${esc(helloOf(b))}</p><h1>${esc(textOf(b))}</h1><p class="sign">Com carinho, ${esc(b.pet)}</p></div>
<div class="acts" id="acts"${answer ? ' hidden' : ''}>${ANSWERS.map((a) => `<button type="button" class="${a.id}" data-a="${a.id}">${esc(a.label)}</button>`).join('')}</div>
<p class="err" id="err" role="alert"></p>
<div class="done" id="done" role="status"${answer ? '' : ' hidden'}>${answer ? esc(THANKS[answer].replace('{de}', b.de)) : ''}</div>`
    : `<div class="note"><h1>Este bilhete já voou.</h1><p class="hi" style="margin:10px 0 0">Os bilhetes do Lumbi somem depois de 7 dias. Que tal mandar um oi para quem escreveu?</p></div>`
}
${more}
<footer><a href="/site">Conheça o Lumbi</a> <a href="/privacidade">Privacidade</a></footer>
</main>
${
  b && !answer
    ? `<script nonce="${nonce}">
(function () {
  var acts = document.getElementById('acts'), done = document.getElementById('done'), err = document.getElementById('err'), more = document.getElementById('more');
  var thanks = ${JSON.stringify(Object.fromEntries(ANSWER_IDS.map((a) => [a, THANKS[a].replace('{de}', b.de)]))).replace(/</g, '\\u003c')};
  function lock(v) { acts.querySelectorAll('button').forEach(function (x) { x.disabled = v; }); }
  acts.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    lock(true); err.textContent = '';
    fetch('/api/bilhetes/${id}/responder', { method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'hamicare' }, body: JSON.stringify({ answer: t.dataset.a }) })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (r) { acts.hidden = true; done.textContent = thanks[r.answer]; done.hidden = false; more.hidden = false; })
      .catch(function () { lock(false); err.textContent = 'Não deu certo agora. Tente de novo.'; });
  });
})();
</script>`
    : ''
}
</body>
</html>`;
}

export const bilhetePage = new Hono();
bilhetePage.get('/bilhete/:code', async (c) => {
  const id = code.safeParse(c.req.param('code'));
  const row = id.success ? (await pool.query('SELECT * FROM app.bilhete_get($1)', [id.data])).rows[0] : null;
  const nonce = randomBytes(16).toString('base64');
  c.header('Content-Security-Policy', `default-src 'none'; img-src 'self'; font-src 'self'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; form-action 'none'`);
  c.header('cache-control', 'no-store');
  return c.html(bilheteHtml(row, row?.answer ?? null, nonce, id.success ? id.data : ''), row ? 200 : 404);
});

export const purgeBilhetes = () => pool.query('SELECT app.bilhete_purge()');
