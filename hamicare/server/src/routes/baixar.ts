// Página de download (/baixar): para onde vão os anúncios do TikTok. Uma tela só, com o botão da Google Play.
//
// É a única página com o pixel do TikTok, e ele fica isolado do resto do Lumbi:
// - a página abre em "sandbox" (cabeçalho CSP, sem allow-same-origin): o script do TikTok não alcança a conta,
//   o cookie de sessão nem o que o app guarda no aparelho, que ficam no mesmo endereço;
// - o pixel só carrega depois que a pessoa aceita. Recusar não muda nada: o botão funciona igual;
// - não há formulário na página e nunca chamamos ttq.identify (e-mail, telefone).
import { Hono } from 'hono';
import { hills, playButton } from './site';

export const TIKTOK_PIXEL = 'DCOFOKJC77U6H5CSNMBG';
/** O "referrer" faz o Play Console mostrar quantas instalações vieram do anúncio. */
const PLAY_FROM_AD =
  'https://play.google.com/store/apps/details?id=com.hamicare.app&amp;referrer=utm_source%3Dtiktok%26utm_medium%3Danuncio%26utm_campaign%3Dlumbi';

const CSP = [
  'sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation allow-top-navigation-to-custom-protocols',
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

export function baixarHtml(): string {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Baixe o Lumbi</title>
<meta name="description" content="Um cachorrinho que cresce junto com cada pequeno cuidado seu.">
<meta property="og:title" content="Lumbi: Self-Care">
<meta property="og:description" content="Cuide de você, ele cresce junto.">
<meta property="og:image" content="/hami-icon-512.png">
<meta name="robots" content="noindex">
<link rel="icon" href="/hami-icon-192.png">
<style>
  @font-face { font-family: 'Baloo 2'; font-weight: 800; font-display: swap; src: url(/site/fonts/baloo-2-800.woff2) format('woff2'); }
  @font-face { font-family: Nunito; font-weight: 200 1000; font-display: swap; src: url(/site/fonts/nunito-sans.woff2) format('woff2'); }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Nunito, system-ui, sans-serif; color: #2b3240; background: #5AAE60; }
  .hero { position: relative; min-height: 100vh; min-height: 100svh; display: flex; flex-direction: column; align-items: center; padding: 18px 20px 0; text-align: center; overflow: hidden; background: linear-gradient(180deg, #7CC2F2 0%, #A9D8F5 45%, #DDEFF2 75%, #F6E7C6 100%); }
  .brand { display: flex; align-items: center; gap: 9px; font-family: 'Baloo 2', sans-serif; font-size: 26px; font-weight: 800; color: #23415a; }
  .brand img { width: 40px; height: 40px; border-radius: 50%; border: 3px solid #fff; background: #FDE0AD; }
  h1 { margin: clamp(14px, 4svh, 40px) auto 0; max-width: 620px; font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: clamp(34px, 9.4vw, 60px); line-height: 1.04; letter-spacing: -.5px; color: #23415a; text-wrap: balance; }
  .lead { margin: 10px auto 0; max-width: 440px; font-size: 17px; font-weight: 700; line-height: 1.35; color: #2f4b5f; text-wrap: balance; }
  .play { display: inline-flex; align-items: center; gap: 14px; margin-top: 20px; padding: 12px 28px 12px 20px; border-radius: 16px; background: #111; color: #fff; text-decoration: none; box-shadow: 0 6px 0 rgba(0,0,0,.2); transition: transform .12s ease-out; }
  .play:active { transform: translateY(3px); }
  .play span { display: grid; text-align: left; font-size: 28px; font-weight: 700; line-height: 1; letter-spacing: -.5px; }
  .play small { margin-bottom: 3px; font-size: 14px; font-weight: 700; letter-spacing: 0; }
  .free { margin: 14px 0 0; font-size: 15px; font-weight: 800; color: #2f4b5f; }
  .iphone { margin: 6px 0 0; font-size: 15px; font-weight: 700; color: #2f4b5f; }
  .iphone a { color: inherit; display: inline-block; padding: 4px 0; }
  .ground { position: relative; flex: 1 0 200px; width: 100vw; margin-top: 8px; }
  .hills { position: absolute; left: 0; bottom: 0; width: 100%; height: 100%; }
  .dog { position: absolute; left: 50%; bottom: 40px; height: min(80%, 300px); width: auto; transform: translateX(-50%); }
  footer { padding: 14px 20px calc(18px + env(safe-area-inset-bottom)); background: #2E6B45; color: #fff; text-align: center; font-size: 15px; font-weight: 700; }
  footer a { display: inline-block; padding: 8px; color: inherit; }
  .ask { position: fixed; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom)); z-index: 5; max-width: 460px; margin: 0 auto; padding: 14px 16px; border-radius: 18px; background: #fff; box-shadow: 0 6px 24px rgba(20,40,60,.25); font-size: 14px; font-weight: 700; line-height: 1.35; }
  .ask[hidden] { display: none; }
  .ask p { margin: 0 0 10px; }
  .ask div { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .ask button { min-height: 44px; border: 2px solid #23415a; border-radius: 12px; background: #fff; color: #23415a; font: 800 16px Nunito, system-ui, sans-serif; cursor: pointer; }
</style>
</head>
<body>
<main class="hero">
  <div class="brand"><img src="/hami-icon-192.png" alt="">Lumbi</div>
  <h1>Cuide de você. Ele cresce junto.</h1>
  <p class="lead">Beber água, respirar, descansar: cada pequeno cuidado seu deixa o Lumbi mais feliz.</p>
  ${playButton('Baixar grátis na', PLAY_FROM_AD)}
  <p class="free">Sem anúncios. Feito no Brasil.</p>
  <p class="iphone">Usa iPhone? <a href="/site#iphone">Avisamos quando chegar</a></p>
  <div class="ground" aria-hidden="true">${hills}<img class="dog" src="/site/dog-hoodie.webp" alt=""></div>
</main>
<footer><a href="/site">Conheça o Lumbi</a> <a href="/privacidade">Privacidade</a> <a href="/termos">Termos</a></footer>
<section class="ask" id="ask" aria-label="Cookies do TikTok">
  <p>Podemos contar ao TikTok que você visitou esta página e se tocou em baixar? Ajuda a divulgar o Lumbi. Nada do que você faz no app é enviado.</p>
  <div><button type="button" id="no">Recusar</button><button type="button" id="yes">Aceitar</button></div>
</section>
<script>
(function () {
  var ask = document.getElementById('ask');
  // Na página isolada o navegador não oferece cookies nem armazenamento: o pixel usa estes, que somem ao sair.
  function memory() {
    var m = {};
    return { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; }, clear: function () { m = {}; }, key: function (i) { return Object.keys(m)[i] || null; }, get length() { return Object.keys(m).length; } };
  }
  function shims() {
    var jar = {};
    Object.defineProperty(document, 'cookie', { configurable: true, get: function () { return Object.keys(jar).map(function (k) { return k + '=' + jar[k]; }).join('; '); }, set: function (v) { var p = String(v).split(';')[0], i = p.indexOf('='); if (i > 0) jar[p.slice(0, i).trim()] = p.slice(i + 1); } });
    Object.defineProperty(window, 'localStorage', { configurable: true, value: memory() });
    Object.defineProperty(window, 'sessionStorage', { configurable: true, value: memory() });
  }
  function pixel() {
    shims();
    !function (w, d, t) {
      w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
      ttq.load('${TIKTOK_PIXEL}');
      ttq.page();
    }(window, document, 'ttq');
  }
  document.getElementById('no').addEventListener('click', function () { ask.hidden = true; });
  document.getElementById('yes').addEventListener('click', function () { ask.hidden = true; pixel(); });
  document.querySelector('.play').addEventListener('click', function () {
    if (window.ttq) window.ttq.track('ClickButton', { content_name: 'baixar' });
  });
})();
</script>
</body>
</html>`;
}

export const baixar = new Hono();
// As letras do site: a página isolada conta como "outro endereço" e precisa desta permissão para usá-las.
baixar.use('/site/fonts/*', async (c, next) => {
  await next();
  c.header('Access-Control-Allow-Origin', '*');
});
baixar.get('/baixar', (c) => {
  c.header('Content-Security-Policy', CSP);
  c.header('cache-control', 'public, max-age=600');
  return c.html(baixarHtml());
});
