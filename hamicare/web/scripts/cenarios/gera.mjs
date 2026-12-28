// Gera os cenários chapados: node scripts/cenarios/gera.mjs
import { readdirSync, writeFileSync } from 'node:fs';
import { svg, zera } from './kit.mjs';
const aqui = new URL('.', import.meta.url);
for (const f of readdirSync(aqui).filter((x) => x.endsWith('.mjs') && !['kit.mjs', 'gera.mjs'].includes(x))) {
  zera();
  const k = (await import(new URL(f, aqui))).default;
  writeFileSync(new URL(`../../src/assets/cenarios/${f.replace('.mjs', '.svg')}`, aqui), svg(...k.flat(9)));
}
