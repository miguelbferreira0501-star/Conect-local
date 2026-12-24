// Configuração do jogo em uso no app (a padrão, ou a que o servidor mandar).
import { DEFAULT_GAME, type GameConfig } from '../shared/game';
import type { Task } from '../types';

let cfg: GameConfig = DEFAULT_GAME;
export const gameCfg = () => cfg;
export function setGameCfg(next: GameConfig) {
  cfg = next;
}
/** Quantos lumis esta missão vale hoje (o valor guardado na missão pode ser de antes de uma mudança). */
export const taskCoins = (t: Pick<Task, 'energy'>) => cfg.task.coins[(t.energy >= 3 ? 3 : t.energy <= 1 ? 1 : 2) - 1];
