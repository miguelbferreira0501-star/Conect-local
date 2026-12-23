// Coleção "Casa" (móveis novos): junta as partes e desenha uma peça pela chave.
import type { CasaPiece } from './base';
import { CASA_ALIAS } from '../../data/casa';
import { QUARTO } from './quarto';
import { SALA } from './sala';
import { ENFEITES } from './enfeites';
import { TEMAS } from './temas';
import { TEMAS2 } from './temas2';
import { TEMAS3 } from './temas3';
import { LUA } from './lua';

export const CASA: Record<string, CasaPiece> = { ...QUARTO, ...SALA, ...ENFEITES, ...TEMAS, ...TEMAS2, ...TEMAS3, ...LUA };

/** Desenha uma peça da coleção (a base do desenho é o chão). */
export function CasaArt({ k, c1, c2 }: { k: string; c1: string; c2: string }) {
  const p = CASA[k];
  if (!p) return null;
  return (
    <svg viewBox={p.vb.join(' ')} className="block h-auto w-full overflow-visible" aria-hidden="true">
      {p.art(c1, c2)}
    </svg>
  );
}

/** A chave do desenho novo para um `svg` (ou id) de item, se houver. */
export function casaKey(svg: string | undefined): string | null {
  if (!svg) return null;
  if (svg.startsWith('c-')) return CASA[svg.slice(2)] ? svg.slice(2) : null;
  return CASA_ALIAS[svg] ?? null;
}

/** Onde a peça nova fica (parede, tapete ou chão), pelo `svg` do item. */
export function casaPlace(svg: string | undefined): 'chao' | 'parede' | 'tapete' | undefined {
  const k = casaKey(svg);
  return k ? (CASA[k].place ?? 'chao') : undefined;
}
