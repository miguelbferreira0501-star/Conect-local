// Placar da Copa dos Lumbis calculado no servidor (a partir do histórico do jogo e das visitas).
import type pg from 'pg';
import { emptyDay, standings, weekDays, weekPoints, type CopaDay, type CopaPlayer } from '../../../web/src/shared/copa';
import type { PublicPet } from '../../../web/src/lib/social/types';

export type CupRow = CopaPlayer<PublicPet>;

/** Placar de uma semana (segunda `start`), contando até o dia `upTo`, visto por quem está logado. */
export async function cupWeek(db: pg.PoolClient, start: string, upTo: string, meId: string): Promise<{ rows: CupRow[]; today: CopaDay }> {
  const end = weekDays(start)[6];
  const raw = (await db.query('SELECT * FROM app.cup_days($1::date, $2::date)', [start, end])).rows;
  const people = new Map<string, { name: string; pet: PublicPet; days: Record<string, CopaDay> }>();
  for (const r of raw) {
    const p = people.get(r.user_id) ?? { name: r.name as string, pet: r.pet as PublicPet, days: {} as Record<string, CopaDay> };
    p.days[r.day] = { presenca: r.presenca, tarefas: r.tarefas, mente: r.mente, carinho: r.carinho, descanso: r.descanso };
    people.set(r.user_id, p);
  }
  const rows = standings(
    [...people.entries()].map(([userId, p]) => ({ userId, name: p.name, pet: p.pet, me: userId === meId, days: weekPoints(p.days, start, upTo) })),
  );
  return { rows, today: people.get(meId)?.days[upTo] ?? emptyDay() };
}
