// Gera os cenários chapados: node scripts/cenarios/gera.mjs
import { readdirSync, writeFileSync } from 'node:fs';
import { svg, svgDe, zera } from './kit.mjs';
const aqui = new URL('.', import.meta.url);
for (const f of readdirSync(aqui).filter((x) => x.endsWith('.mjs') && !['kit.mjs', 'gera.mjs'].includes(x))) {
  zera();
  const { default: k, tamanho } = await import(new URL(f, aqui));
  writeFileSync(new URL(`../../src/assets/cenarios/${f.replace('.mjs', '.svg')}`, aqui), tamanho ? svgDe(...tamanho, ...k.flat(9)) : svg(...k.flat(9)));
}
