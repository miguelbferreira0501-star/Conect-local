// Desenha a carinha branca dos lembretes (barra do Android e lembrete do site). O rosto colorido que aparece ao lado
// do texto (drawable-nodpi/lembrete_lumbi.png) é o próprio boneco do app, fotografado. Uso: node scripts/icone-lembrete.cjs (precisa do Playwright).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const res = path.join(raiz, 'android/app/src/main/res');

const orelhas = '<path d="M7.7 3.9C5 3.3 2.6 6.6 1.6 10.2C.7 13.6 1.4 16.9 3.7 17.1C6.4 17.3 7.4 13.6 7.7 10.4Z"/><path d="M16.3 3.9C19 3.3 21.4 6.6 22.4 10.2C23.3 13.6 22.6 16.9 20.3 17.1C17.6 17.3 16.6 13.6 16.3 10.4Z"/>';
const rosto = 'M12 3.2C16.4 3.2 18.9 6.6 19 11.6C19.1 17 16.2 20.6 12 20.6C7.8 20.6 4.9 17 5 11.6C5.1 6.6 7.6 3.2 12 3.2Z';
/** Só branco e transparente: é o que o Android usa para pintar. */
const silhueta = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><defs>
<mask id="a"><rect width="24" height="24" fill="#fff"/><path d="${rosto}" fill="#000" stroke="#000" stroke-width="1.7"/></mask>
<mask id="b"><rect width="24" height="24" fill="#fff"/><ellipse cx="9" cy="11.2" rx="1.25" ry="1.6"/><ellipse cx="15" cy="11.2" rx="1.25" ry="1.6"/><ellipse cx="12" cy="14.1" rx="1.75" ry="1.25"/><path d="M12 14.6V16M9.3 16C9.6 17.6 11.7 17.6 12 16C12.3 17.6 14.4 17.6 14.7 16" fill="none" stroke="#000" stroke-width="1.05" stroke-linecap="round"/></mask></defs>
<g fill="#fff"><g mask="url(#a)">${orelhas}</g><path mask="url(#b)" d="${rosto}"/></g></svg>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const png = async (svg, lado, destino) => {
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    await p.setViewportSize({ width: lado, height: lado });
    await p.setContent(`<style>*{margin:0}svg{display:block;width:${lado}px;height:${lado}px}</style>${svg}`);
    await p.screenshot({ path: destino, omitBackground: true });
  };
  for (const [d, lado] of [['mdpi', 24], ['hdpi', 36], ['xhdpi', 48], ['xxhdpi', 72], ['xxxhdpi', 96]]) await png(silhueta, lado, path.join(res, `drawable-${d}`, 'ic_stat_lumbi.png'));
  await png(silhueta, 96, path.join(raiz, 'public', 'lembrete-lumbi.png'));
  await b.close();
})();
