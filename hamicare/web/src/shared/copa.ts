// Copa dos Lumbis: liga semanal só entre amigos (segunda a domingo) em que ganha quem se cuida mais vezes.
// Cada dia vale no máximo 100 patinhas, então quem aparece todos os dias quase sempre ganha.
// Só entra presença e cuidado: nunca peso, calorias, humor ou o que foi escrito no diário.
// Usado pelo app (página de teste e prévia do dia) e pelo servidor (placar oficial).

/** O que a pessoa fez num dia, sem detalhes: só se apareceu e quantas vezes se cuidou. */
export interface CopaDay {
  /** Fez alguma coisa no app (check-in, cuidar do Lumbi, missão…). */
  presenca: boolean;
  /** Missões feitas. */
  tarefas: number;
  /** Usou alguma ferramenta do Bem-estar, escreveu no diário ou no pote. */
  mente: boolean;
  /** Deixou um carinho na casa de um amigo. */
  carinho: boolean;
  /** Marcou o dia como descanso. */
  descanso: boolean;
}

export const COPA = {
  /** Teto de patinhas por dia. */
  maxDia: 100,
  presenca: 20,
  /** 1ª, 2ª e 3ª missão do dia. */
  tarefas: [30, 15, 15],
  mente: 10,
  carinho: 10,
  /** Dia de descanso garante pelo menos isto (no máximo 2 dias por semana). */
  descanso: 50,
  descansosPorSemana: 2,
  /** Dias com patinhas para ganhar o prêmio de presença. */
  diasPresenca: 5,
  /** Quantas pessoas cabem no placar (você + amigos). */
  maxPessoas: 10,
  /** Diamantes de cada prêmio da semana. */
  premios: { ouro: 100, prata: 70, bronze: 50, presenca: 30 },
} as const;

export type CopaPrize = keyof typeof COPA.premios;
export const PRIZE_LABEL: Record<CopaPrize, string> = {
  ouro: 'Troféu de ouro',
  prata: 'Troféu de prata',
  bronze: 'Troféu de bronze',
  presenca: 'Prêmio de presença',
};

export const emptyDay = (): CopaDay => ({ presenca: false, tarefas: 0, mente: false, carinho: false, descanso: false });

/** Patinhas de um dia, parte por parte (para mostrar à própria pessoa). */
export function dayParts(d: CopaDay, restAllowed = true): { label: string; n: number }[] {
  const out: { label: string; n: number }[] = [];
  const present = d.presenca || d.tarefas > 0 || d.mente || d.carinho || d.descanso;
  if (present) out.push({ label: 'Apareceu', n: COPA.presenca });
  const t = Math.min(d.tarefas, COPA.tarefas.length);
  for (let i = 0; i < t; i++) out.push({ label: `${i + 1}ª missão`, n: COPA.tarefas[i] });
  if (d.mente) out.push({ label: 'Cuidou da mente', n: COPA.mente });
  if (d.carinho) out.push({ label: 'Carinho num amigo', n: COPA.carinho });
  const sum = out.reduce((a, p) => a + p.n, 0);
  if (d.descanso && restAllowed && sum < COPA.descanso) out.push({ label: 'Dia de descanso', n: COPA.descanso - sum });
  return out;
}

export function dayPoints(d: CopaDay, restAllowed = true): number {
  return Math.min(COPA.maxDia, dayParts(d, restAllowed).reduce((a, p) => a + p.n, 0));
}

const shift = (d: string, n: number) => {
  const t = new Date(`${d}T12:00:00Z`);
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
};

/** Segunda-feira da semana do dia (a Copa vai de segunda a domingo). */
export function weekStart(day: string): string {
  const dow = new Date(`${day}T12:00:00Z`).getUTCDay(); // 0 = domingo
  return shift(day, dow === 0 ? -6 : 1 - dow);
}
export const weekDays = (start: string) => Array.from({ length: 7 }, (_, i) => shift(start, i));
export const prevWeek = (start: string) => shift(start, -7);
/** Dias que faltam para a Copa acabar (0 = hoje é domingo, o dia da final). */
export const daysLeft = (day: string) => 6 - weekDays(weekStart(day)).indexOf(day);

/** Patinhas de cada dia da semana (7 números), com no máximo 2 descansos contando. */
export function weekPoints(days: Record<string, CopaDay>, start: string, upTo?: string): number[] {
  let rests = 0;
  return weekDays(start).map((d) => {
    if (upTo && d > upTo) return 0;
    const day = days[d];
    if (!day) return 0;
    const restAllowed = day.descanso && rests < COPA.descansosPorSemana;
    const n = dayPoints(day, restAllowed);
    if (restAllowed && dayPoints(day, false) < COPA.descanso) rests++;
    return n;
  });
}

export interface CopaPlayer<P = unknown> {
  userId: string;
  name: string;
  pet: P;
  me: boolean;
  /** Patinhas de cada dia (segunda a domingo). */
  days: number[];
  total: number;
  /** Posição (empate divide a posição). */
  place: number;
}

/** Ordena o placar: mais patinhas primeiro; empate divide a posição (ninguém fica "atrás" no empate). */
export function standings<P>(rows: Omit<CopaPlayer<P>, 'total' | 'place'>[]): CopaPlayer<P>[] {
  const withTotal = rows.map((r) => ({ ...r, total: r.days.reduce((a, n) => a + n, 0), place: 0 }));
  withTotal.sort((a, b) => b.total - a.total || Number(b.me) - Number(a.me) || a.name.localeCompare(b.name));
  let place = 0;
  let last = -1;
  withTotal.forEach((r, i) => {
    if (r.total !== last) place = i + 1;
    last = r.total;
    r.place = place;
  });
  return withTotal;
}

/** Prêmios da pessoa numa semana encerrada: pódio (só com patinhas e com pelo menos 1 amigo) e presença. */
export function prizesOf(rows: CopaPlayer[], meId: string): CopaPrize[] {
  const me = rows.find((r) => r.userId === meId);
  if (!me) return [];
  const out: CopaPrize[] = [];
  if (rows.length >= 2 && me.total > 0) {
    if (me.place === 1) out.push('ouro');
    else if (me.place === 2) out.push('prata');
    else if (me.place === 3) out.push('bronze');
  }
  if (me.days.filter((n) => n > 0).length >= COPA.diasPresenca) out.push('presenca');
  return out;
}

/** Quanto falta para passar a pessoa logo à frente (null se você já está em 1º). */
export function gapAhead(rows: CopaPlayer[], meId: string): { name: string; gap: number } | null {
  const me = rows.find((r) => r.userId === meId);
  if (!me) return null;
  const ahead = rows.filter((r) => r.total > me.total).sort((a, b) => a.total - b.total)[0];
  return ahead ? { name: ahead.name, gap: ahead.total - me.total + 1 } : null;
}
