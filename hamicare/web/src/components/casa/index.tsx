// Coleção "Casa" (móveis novos): junta as partes e desenha uma peça pela chave.
import { memo } from 'react';
import type { CasaPiece } from './base';
import { CASA_ALIAS } from '../../data/casa';
import { QUARTO } from './quarto';
import { SALA } from './sala';
import { ENFEITES } from './enfeites';
import { TEMAS } from './temas';
import { TEMAS2 } from './temas2';
import { TEMAS3 } from './temas3';
import { LUA } from './lua';
import { MOVEIS3 } from './moveis3';
import { TEMAS3D } from './temas3d';
import { TEMAS3E } from './temas3e';
import { Piece3Art, vbOf, type Piece3 } from './p3';

/** Móveis em 3/4 (components/casa/p3.tsx): uma câmera só, de frente ou virados. */
export const CASA3: Record<string, Piece3> = { ...MOVEIS3, ...TEMAS3D, ...TEMAS3E };
/** Desenhos planos (plantas, brinquedos, peças dos primeiros temas). */
export const CASA: Record<string, CasaPiece> = { ...QUARTO, ...SALA, ...ENFEITES, ...TEMAS, ...TEMAS2, ...TEMAS3, ...LUA };

/** Desenha uma peça da coleção (a base do desenho é o chão). `turn` = virada para a direita (ou na parede do lado). */
export const CasaArt = memo(function CasaArt({ k, c1, c2, turn }: { k: string; c1: string; c2: string; turn?: boolean }) {
  const p3 = CASA3[k];
  if (p3)
    return (
      <svg viewBox={vbOf(p3, turn ? 1 : 0).join(' ')} className="block h-auto w-full overflow-visible" aria-hidden="true">
        <Piece3Art p={p3} c1={c1} c2={c2} turn={turn} />
      </svg>
    );
  const p = CASA[k];
  if (!p) return null;
  return (
    <svg viewBox={p.vb.join(' ')} className="block h-auto w-full overflow-visible" aria-hidden="true">
      {p.art(c1, c2)}
    </svg>
  );
});

export const temCasa = (k: string) => !!(CASA3[k] ?? CASA[k]);

/** A chave do desenho novo para um `svg` (ou id) de item, se houver. */
export function casaKey(svg: string | undefined): string | null {
  if (!svg) return null;
  if (svg.startsWith('c-')) return temCasa(svg.slice(2)) ? svg.slice(2) : null;
  return CASA_ALIAS[svg] ?? null;
}
