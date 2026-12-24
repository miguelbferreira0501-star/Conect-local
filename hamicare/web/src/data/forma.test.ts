import { describe, expect, it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { CASA, CASA3 } from '../components/casa';
import { CASA_SIZE } from './casa';
import { FORMAS } from './formas';
import { KX, KY, U } from './planta';

const r1 = (n: number) => Math.round(n * 10) / 10 + 0; // + 0: nunca "-0"
/** A medida de cada peça, tirada do próprio desenho. */
function medir() {
  const out: Record<string, [number, number, number, number, number]> = {};
  const P = { chao: 0, parede: 1, tapete: 2 } as const;
  for (const [k, p] of Object.entries(CASA)) {
    const pl = p.place ?? 'chao';
    const w = ((CASA_SIZE[k] ?? 20) / 100) * 390 / U;
    const h = (w * p.vb[3]) / p.vb[2];
    // desenho plano: a caixa dele na tela não muda; o fundo é só o espaço que ele ocupa no chão
    const d = pl === 'parede' ? 0 : pl === 'tapete' ? h / KY : Math.min(w * 0.4, 40);
    out[k] = [r1(w - d * KX), r1(h - d * KY), r1(d), P[pl], 0];
  }
  for (const [k, p] of Object.entries(CASA3)) out[k] = [...p.dim, P[p.place ?? 'chao'], 1];
  return out;
}

describe('medidas dos móveis', () => {
  it('a tabela (data/formas.ts) é igual aos desenhos', () => {
    const m = medir();
    if (process.env.FORMAS_WRITE)
      writeFileSync(
        'src/data/formas.ts',
        `// Medida de cada peça da casa: [largura, altura, fundo, lugar (0 chão, 1 parede, 2 tapete), vira (1 = tem o desenho virado)].\n// Gerado a partir dos desenhos: FORMAS_WRITE=1 npx vitest run src/data/forma.test.ts\nexport const FORMAS: Record<string, [number, number, number, number, number]> = {\n${Object.entries(m).map(([k, v]) => `  ${/^[a-z]+$/.test(k) ? k : `'${k}'`}: [${v.join(', ')}],`).join('\n')}\n};\n`,
      );
    else expect(FORMAS).toEqual(m);
  });
});
