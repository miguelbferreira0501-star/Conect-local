// Carinha branca do Lumbi para o widget da tela de bloqueio do iPhone (lá tudo é de uma cor só).
// Aproveita o desenho de icone-lembrete.cjs. Uso: node scripts/icone-tela.cjs (precisa do Playwright).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const fonte = fs.readFileSync(path.join(__dirname, 'icone-lembrete.cjs'), 'utf8');
const pega = (n) => fonte.match(new RegExp(`const ${n} = '([^']+)'`))[1];
const svg = fonte.match(/const silhueta = `([\s\S]+?)`;/)[1].replaceAll('${orelhas}', pega('orelhas')).replaceAll('${rosto}', pega('rosto')).replace('viewBox="0 0 24 24"', 'viewBox="0.9 2 22.2 20"');
const pasta = path.join(__dirname, '../ios/App/HamiWidget/Assets.xcassets/LumbiRosto.imageset');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const k of [1, 2, 3]) {
    const [w, h] = [60 * k, 54 * k];
    await p.setViewportSize({ width: w, height: h });
    await p.setContent(`<style>*{margin:0}svg{display:block;width:${w}px;height:${h}px}</style>${svg}`);
    await p.screenshot({ path: path.join(pasta, `rosto@${k}x.png`), omitBackground: true });
  }
  const images = [1, 2, 3].map((k) => ({ filename: `rosto@${k}x.png`, idiom: 'universal', scale: `${k}x` }));
  fs.writeFileSync(path.join(pasta, 'Contents.json'), JSON.stringify({ images, info: { author: 'xcode', version: 1 }, properties: { 'template-rendering-intent': 'template' } }, null, 2) + '\n');
  await b.close();
})();
