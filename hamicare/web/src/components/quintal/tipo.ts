import type { ReactNode } from 'react';
import type { Cena } from '../arenas/kit';
import type { Clima } from '../arenas/tipo';

/** Um lugar lá fora: um para cada arena. */
export interface Lugar {
  nome: string;
  /** Uma frase curta (aparece ao trocar de lugar). */
  dica: string;
  ceu: [string, string];
  /** Céu que não muda com a hora (fundo do mar, espaço). */
  fixo?: boolean;
  sol?: [number, number];
  /** Cor de baixo do chão: a tela continua com ela. */
  chao: string;
  clima: Clima;
  draw: (t: Cena) => ReactNode;
}
