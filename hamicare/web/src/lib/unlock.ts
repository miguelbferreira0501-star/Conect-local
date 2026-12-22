// Primeiro dia simples (lição do Finch): quem acabou de chegar vê só o essencial (o Lumbi, as tarefas,
// Crescer, Bem-estar, Amigos e a Bolsa, onde ficam as coisas dele). A Loja abre no 2º dia e o Mundo no 3º, com uma bolinha na aba
// até a pessoa visitar. Quem já usa o app há mais tempo vê tudo como antes. Bem-estar nunca fica escondido.
import { introDay } from './store';
import type { State } from '../types';

export type Unlockable = 'loja' | 'bolsa' | 'mundo';

/** Em que dia de uso cada parte abre (dia 1 = dia do cadastro). */
export const UNLOCK_DAY: Record<Unlockable, number> = { loja: 2, bolsa: 1, mundo: 3 };
/** Por quantos dias depois de abrir a novidade ainda ganha a bolinha. */
const NEW_FOR = 5;
const KEY = 'hamicare:liberado-visto';

export const isUnlocked = (s: Pick<State, 'createdAt'>, what: Unlockable, today?: string) => introDay(s as State, today) >= UNLOCK_DAY[what];

function seenList(): Unlockable[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/** Acabou de abrir e a pessoa ainda não visitou: mostra a bolinha de novidade. */
export function isFresh(s: Pick<State, 'createdAt'>, what: Unlockable, today?: string): boolean {
  const d = introDay(s as State, today);
  return d >= UNLOCK_DAY[what] && d < UNLOCK_DAY[what] + NEW_FOR && !seenList().includes(what);
}

export function markSeen(what: Unlockable) {
  const list = seenList();
  if (list.includes(what)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify([...list, what]));
  } catch {
    /* sem armazenamento: a bolinha só some quando passar o prazo */
  }
}
