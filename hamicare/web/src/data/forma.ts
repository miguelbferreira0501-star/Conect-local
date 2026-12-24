// Que tamanho e que lugar cada item da casa tem (sem React): usado pelo cômodo, pela Loja e para montar os quartos.
import { CASA_EMOJI, casaKeyOf } from './casa';
import { FORMAS } from './formas';
import { KX, KY, telaDe, U, type Forma, type Place } from './planta';

const LUGAR: Place[] = ['chao', 'parede', 'tapete'];
/** Lembranças da Lua desenhadas à parte: as que ficam penduradas. */
const PENDURADAS = new Set(['luminaria-lua', 'mobile-planetas']);

/** A forma de uma peça pela chave do desenho. */
export function formaDaChave(k: string | null): Forma | null {
  const m = k ? FORMAS[k] : undefined;
  return m ? { w: m[0], h: m[1], d: m[2], place: LUGAR[m[3]], gira: m[4] === 1 } : null;
}
export function formaDe(item: { id: string; svg?: string; size?: number }): Forma {
  const f = formaDaChave(casaKeyOf(item.svg)) ?? formaDaChave(CASA_EMOJI[item.id]?.[0] ?? null);
  if (f) return f;
  // desenho quadrado, do tamanho do item
  const w = ((item.size ?? 14) / 100) * 390 / U;
  const place: Place = PENDURADAS.has(item.id) ? 'parede' : /^tapete/.test(item.id) ? 'tapete' : 'chao';
  const d = place === 'chao' ? w * 0.35 : 0;
  return { w: w - d * KX, h: w - d * KY, d, place, gira: false };
}
/** Largura da peça na casa antiga, em % (usada nos quadradinhos da Loja): a mesma proporção entre todas. */
export const larguraDaChave = (k: string): number | null => {
  const f = formaDaChave(k);
  return f ? +((telaDe(f, false)[0] / 390) * 100).toFixed(1) : null;
};
