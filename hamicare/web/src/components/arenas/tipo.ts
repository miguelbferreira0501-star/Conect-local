import type { ReactNode } from 'react';
import type { Cena, P } from './kit';

export type Clima = 'petalas' | 'fumaca' | 'folhas' | 'ondas' | 'neve' | 'cidade' | 'bolhas' | 'brilhos' | 'estrelas';
export interface ArenaLook {
  /** Céu de dia, de cima para baixo. */
  ceu: [string, string];
  /** Céu que não muda com a hora (fundo do mar, espaço). */
  fixo?: boolean;
  /** Estrelas de dia também. */
  estrelas?: boolean;
  sol?: P;
  /** Cor do chão: a página da arena continua com ela. */
  chao: string;
  /** Cor da aba dos cartões na página da arena (se faltar, é o chão escurecido). */
  aba?: string;
  ambient: Clima;
  draw: (t: Cena) => ReactNode;
}
