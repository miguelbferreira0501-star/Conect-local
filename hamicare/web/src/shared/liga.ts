// Ligas do Lumbi: competição semanal por XP no estilo das ligas de apps de idioma, com arte e nomes nossos.
// Toda segunda começa uma liga nova. Quem ganha XP na semana entra num grupo de até 30 pessoas da mesma
// divisão. No domingo à noite: os 7 primeiros sobem de divisão e os 5 últimos descem (na primeira não se
// desce e na última não se sobe). Só conta XP, que vem de se cuidar: nunca peso, humor ou diário.
// Menores de 13 nunca entram; 13 a 17 anos só competem entre si. Quem saiu do ranking também sai das ligas.
// Estas regras são repetidas no SQL (server/src/migrations/023_ligas.sql): mude nos dois lugares.

export const LIGA = {
  /** Pessoas por grupo. */
  tamanho: 30,
  /** Quantos sobem no fim da semana. */
  sobem: 7,
  /** Quantos descem (só se o grupo tiver pelo menos `minParaDescer` pessoas). */
  descem: 5,
  minParaDescer: 10,
} as const;

export interface Division {
  id: number;
  name: string;
  /** Cor principal, clara e escura (para o selo). */
  c: [string, string, string];
}

/** Divisões, da primeira à última. Tema: crescer (da semente à floresta). */
export const DIVISIONS: Division[] = [
  { id: 0, name: 'Semente', c: ['#C89B6D', '#F4E6D6', '#8F6540'] },
  { id: 1, name: 'Broto', c: ['#7CC36E', '#E3F4DE', '#4E9441'] },
  { id: 2, name: 'Folha', c: ['#3FAE8C', '#DAF2EA', '#267A61'] },
  { id: 3, name: 'Flor', c: ['#F06C9B', '#FDE2EC', '#C2426F'] },
  { id: 4, name: 'Girassol', c: ['#F4B731', '#FDF1CF', '#C08613'] },
  { id: 5, name: 'Lua', c: ['#7C8CF0', '#E5E8FD', '#5060C8'] },
  { id: 6, name: 'Estrela', c: ['#9A6CF0', '#EDE4FD', '#6F45C6'] },
];
export const LAST_DIVISION = DIVISIONS.length - 1;
export const divisionOf = (tier: number) => DIVISIONS[Math.max(0, Math.min(LAST_DIVISION, tier | 0))];

export interface LigaRow<P = unknown> {
  userId: string;
  name: string;
  pet: P;
  xp: number;
  me: boolean;
}

/** Ordem do placar: mais XP primeiro; empate fica por nome (sempre a mesma ordem para todo mundo). */
export function sortLiga<T extends { xp: number; name: string; userId: string }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => b.xp - a.xp || a.name.localeCompare(b.name, 'pt-BR') || (a.userId < b.userId ? -1 : 1));
}

export type Zone = 'sobe' | 'fica' | 'desce';

/** Em que zona fica a posição `rank` (1 = primeiro) num grupo de `n` pessoas da divisão `tier`. */
export function zoneOf(rank: number, n: number, tier: number): Zone {
  if (tier < LAST_DIVISION && rank <= LIGA.sobem) return 'sobe';
  if (tier > 0 && n >= LIGA.minParaDescer && rank > n - LIGA.descem) return 'desce';
  return 'fica';
}

/** Divisão da semana seguinte para quem terminou em `rank` de `n` na divisão `tier`. */
export function nextTier(rank: number, n: number, tier: number): number {
  const z = zoneOf(rank, n, tier);
  return z === 'sobe' ? tier + 1 : z === 'desce' ? tier - 1 : tier;
}

/** XP da semana a partir do histórico do aparelho (`at` em milissegundos, semana começando em `startMs`). */
export function weekXpOf(ledger: { at: number; xp: number }[], startMs: number, endMs = startMs + 7 * 864e5): number {
  return ledger.reduce((n, e) => (e.at >= startMs && e.at < endMs && e.xp > 0 ? n + e.xp : n), 0);
}
