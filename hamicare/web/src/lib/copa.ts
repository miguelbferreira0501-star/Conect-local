// Copa dos Lumbis no aparelho: o que a pessoa fez em cada dia (para a página de teste e para mostrar
// na hora quantas patinhas uma missão vale). O placar oficial com conta é do servidor.
import { addDays } from './util';
import { COPA, dayPoints, emptyDay, type CopaDay } from '../shared/copa';
import type { State } from '../types';

const MIND = ['respirar', 'aterrar', 'meditar', 'relaxar', 'dormir', 'foco', 'sos', 'diario', 'pote'];

/** O dia da pessoa em termos da Copa: só se apareceu e quantas vezes se cuidou (nunca o humor em si). */
export function copaDayOf(s: State, key: string): CopaDay {
  const d = s.days[key];
  if (!d) return emptyDay();
  const events = d.events ?? [];
  const tarefas = Object.keys(d.done).length;
  return {
    presenca: tarefas > 0 || d.care.length > 0 || !!d.mood || events.length > 0 || (d.water ?? 0) > 0 || !!d.rest,
    tarefas,
    mente: events.some((e) => MIND.includes(e)),
    carinho: false,
    descanso: !!d.rest,
  };
}

/** Os últimos 14 dias (o suficiente para esta semana e a anterior). */
export function copaDaysOf(s: State, today: string): Record<string, CopaDay> {
  const out: Record<string, CopaDay> = {};
  for (let i = 0; i < 14; i++) {
    const k = addDays(today, -i);
    const d = copaDayOf(s, k);
    if (d.presenca) out[k] = d;
  }
  return out;
}

/** Patinhas que a pessoa acabou de ganhar entre dois estados do mesmo dia (para a animação da missão). */
export function pawGain(before: State, after: State, key: string): number {
  return Math.max(0, Math.min(COPA.maxDia, dayPoints(copaDayOf(after, key)) - dayPoints(copaDayOf(before, key))));
}
