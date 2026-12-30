// Lá fora, no Início: cada arena tem o seu cenário (praia, neve, espaço…) e a Lua também. Nada se mexe além do Lumbi.
import type { ReactNode } from 'react';
import type { SkyTime } from '../Scene';
import { CENARIOS, chaoDeFora } from './cenarios';
import { Foto } from './Foto';

/** Largura do cenário numa tela de 390 (um pouco mais larga que a tela: arrasta de leve para os lados). */
export const OUTDOOR_W = 480;

export function Fora({ arena, time, height, children }: { arena: string; time: SkyTime; height?: number; children?: ReactNode }) {
  const pe = (CENARIOS[arena] ?? CENARIOS.casinha).pe;
  return (
    <div className="outdoors" style={{ height, background: chaoDeFora(arena, time) }}>
      <Foto c={CENARIOS[arena] ?? CENARIOS.casinha} time={time} />
      {children && (
        <div className="od-pet" style={pe ? { bottom: `${pe}%` } : undefined}>
          <span className="od-sombra" />
          {children}
        </div>
      )}
    </div>
  );
}
