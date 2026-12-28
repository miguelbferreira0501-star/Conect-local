// "Meu ciclo": tudo aqui fica SÓ neste aparelho, numa chave separada do progresso. Não entra no backup da conta,
// no código de exportação nem em nenhum pedido ao servidor. As contas são estimativas pela média dos ciclos:
// não calculam período fértil e não servem para evitar nem planejar gravidez.
import { useSyncExternalStore } from 'react';
import { addDays } from './util';

export const CICLO_KEY = 'hamicare:ciclo';

export interface Period {
  /** Primeiro e último dia (AAAA-MM-DD). Sem `e`, ainda não disse que acabou. */
  s: string;
  e?: string;
}
export interface DayNote {
  /** Fluxo: 1 leve, 2 médio, 3 intenso. */
  f?: 1 | 2 | 3;
  x?: string[];
}
export interface Ciclo {
  v: 1;
  /** Duração que a pessoa informou (null: não sabe) e dias de menstruação. */
  len: number | null;
  dur: number;
  periods: Period[];
  log: Record<string, DayNote>;
  /** Cartão de colo no Início, e o dia em que ela fechou. */
  home: boolean;
  hid?: string;
  remind: boolean;
  /** Missões guardadas pelo "dia leve" de hoje (para desfazer). */
  light?: { date: string; ids: string[] };
}

export const SYMPTOMS = ['Cólica', 'Cólica forte', 'Cansaço', 'Inchaço', 'Dor de cabeça', 'Seios sensíveis', 'Irritada', 'Sensível', 'Triste', 'Com sono'];

const DAY = 86_400_000;
const at = (k: string) => {
  const [y, m, d] = k.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};
/** Dias de `a` até `b`. */
export const between = (a: string, b: string) => Math.round((at(b) - at(a)) / DAY);
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

// ---------- Contas ----------

/** Dias entre um começo e o outro (os 6 últimos). Buracos grandes são meses sem marcar, não ciclos. */
export function gapsOf(c: Ciclo): number[] {
  return c.periods
    .slice(1)
    .map((p, i) => between(c.periods[i].s, p.s))
    .filter((n) => n >= 15 && n <= 90)
    .slice(-6);
}

export function lengthOf(c: Ciclo): number {
  const g = gapsOf(c);
  const base = c.len ?? 28;
  if (!g.length) return base;
  const list = g.length === 1 ? [...g, base] : g;
  return Math.round(list.reduce((a, b) => a + b, 0) / list.length);
}

/** Margem da previsão, em dias para cada lado. */
export function marginOf(c: Ciclo): number {
  const g = gapsOf(c);
  if (g.length < 3) return 3;
  return clamp(Math.ceil((Math.max(...g) - Math.min(...g)) / 2), 2, 7);
}

/** Último dia da menstruação: o que ela marcou ou, sem marcar, a duração de costume. */
export const endOf = (c: Ciclo, p: Period) => p.e ?? addDays(p.s, c.dur - 1);
/** Sem "acabou" marcado, o Lumbi ainda pergunta até o 10º dia. */
const OPEN_MAX = 10;

export interface Status {
  phase: 'menstruada' | 'acabou?' | 'livre' | 'perto' | 'janela' | 'depois' | 'parado';
  /** Dia do ciclo (1 = primeiro dia da menstruação). */
  day: number;
  /** Dias até a data prevista (negativo: já passou). */
  left: number;
  next: string;
  colo: boolean;
}

export function statusOf(c: Ciclo, today: string): Status | null {
  const past = c.periods.filter((p) => p.s <= today);
  const last = past[past.length - 1];
  if (!last) return null;
  const day = between(last.s, today) + 1;
  const next = addDays(last.s, lengthOf(c));
  const left = between(today, next);
  const m = marginOf(c);
  const sore = (c.log[today]?.x ?? []).length > 0;
  const out = (phase: Status['phase'], colo: boolean): Status => ({ phase, day, left, next, colo: colo || sore });
  if (today <= endOf(c, last)) return out('menstruada', true);
  if (!last.e && day <= OPEN_MAX) return out('acabou?', false);
  if (day > 90) return out('parado', false);
  if (left < -m) return out('depois', false);
  if (left <= m) return out('janela', true);
  if (left <= m + 3) return out('perto', false);
  return out('livre', false);
}

/** Dias previstos (os próximos 3 ciclos), a partir de amanhã. */
export function forecast(c: Ciclo, today: string): Set<string> {
  const out = new Set<string>();
  const past = c.periods.filter((p) => p.s <= today);
  const last = past[past.length - 1];
  if (!last || between(last.s, today) > 90) return out;
  const len = lengthOf(c);
  for (let i = 1; i <= 3; i++) for (let d = 0; d < c.dur; d++) out.add(addDays(last.s, len * i + d));
  for (const k of [...out]) if (k <= today) out.delete(k);
  return out;
}

export const periodAt = (c: Ciclo, k: string, today: string) => c.periods.find((p) => p.s <= k && k <= (p.e ?? (endOf(c, p) < today ? endOf(c, p) : today)));

/** Coisas que se repetem: o mesmo sinal, na mesma época, em pelo menos 2 ciclos. */
export function patterns(c: Ciclo): string[] {
  const list = c.periods.slice(-6);
  const out: { n: number; text: string }[] = [];
  for (const x of SYMPTOMS) {
    const has = (from: string, to: string) => Object.entries(c.log).some(([k, d]) => k >= from && k <= to && d.x?.includes(x));
    const before = list.filter((p) => has(addDays(p.s, -5), addDays(p.s, -1))).length;
    const during = list.filter((p) => has(p.s, endOf(c, p))).length;
    if (before >= 2) out.push({ n: before, text: `${x}: apareceu nos dias antes da menstruação em ${before} ciclos.` });
    if (during >= 2) out.push({ n: during, text: `${x}: apareceu durante a menstruação em ${during} ciclos.` });
  }
  return out.sort((a, b) => b.n - a.n).slice(0, 4).map((o) => o.text);
}

/**
 * Quando vale conversar com um médico (NHS: ciclos com menos de 21 ou mais de 35 dias, menstruação com mais de
 * 7 dias, dor que atrapalha a vida). Na adolescência os ciclos variam mais, então o limite é 45.
 */
export function doctorNotes(c: Ciclo, today: string, minor = false): string[] {
  const out: string[] = [];
  const g = gapsOf(c);
  const max = minor ? 45 : 35;
  if (g.filter((n) => n < 21 || n > max).length >= 2) out.push(`Alguns dos seus ciclos tiveram menos de 21 ou mais de ${max} dias.`);
  if (c.periods.slice(-3).some((p) => p.e && between(p.s, p.e) + 1 > 7)) out.push('Uma das últimas menstruações durou mais de 7 dias.');
  const strong = c.periods.slice(-6).filter((p) => Object.entries(c.log).some(([k, d]) => k >= addDays(p.s, -2) && k <= endOf(c, p) && d.x?.includes('Cólica forte'))).length;
  if (strong >= 2) out.push('Você marcou cólica forte em mais de um ciclo.');
  const st = statusOf(c, today);
  if (st?.phase === 'parado') out.push('Faz mais de 90 dias desde a última menstruação marcada.');
  return out;
}

// ---------- Mudanças (puras) ----------

const sorted = (c: Ciclo, periods: Period[]): Ciclo => ({ ...c, periods: periods.sort((a, b) => (a.s < b.s ? -1 : 1)).slice(-36) });

/** "Desceu neste dia". Perto de um começo já marcado (10 dias), corrige aquele em vez de criar outro. */
export function withStart(c: Ciclo, k: string): Ciclo {
  const near = c.periods.find((p) => Math.abs(between(p.s, k)) <= 10);
  if (!near) return sorted(c, [...c.periods, { s: k }]);
  return sorted(c, c.periods.map((p) => (p === near ? { s: k, ...(p.e && p.e >= k ? { e: p.e } : {}) } : p)));
}
/** "Acabou neste dia": fecha a menstruação mais recente que começou até `k` (até 14 dias antes). */
export function withEnd(c: Ciclo, k: string): Ciclo {
  const p = [...c.periods].reverse().find((x) => x.s <= k);
  if (!p || between(p.s, k) > 14) return c;
  return sorted(c, c.periods.map((x) => (x === p ? { ...x, e: k } : x)));
}
export const without = (c: Ciclo, p: Period): Ciclo => ({ ...c, periods: c.periods.filter((x) => x.s !== p.s) });

export function withNote(c: Ciclo, k: string, n: DayNote): Ciclo {
  const log = { ...c.log };
  if (n.f || n.x?.length) log[k] = { ...(n.f ? { f: n.f } : {}), ...(n.x?.length ? { x: n.x } : {}) };
  else delete log[k];
  return { ...c, log };
}

export const newCiclo = (start: string, len: number | null, dur: number): Ciclo => ({ v: 1, len, dur, periods: [{ s: start }], log: {}, home: true, remind: false });

// ---------- Guardar (só no aparelho) ----------

const isKey = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

export function parseCiclo(raw: string | null): Ciclo | null {
  try {
    const c = JSON.parse(raw ?? 'null') as Ciclo | null;
    if (c?.v !== 1 || !Array.isArray(c.periods)) return null;
    return {
      ...c,
      len: typeof c.len === 'number' ? clamp(Math.round(c.len), 18, 60) : null,
      dur: clamp(Math.round(Number(c.dur)) || 5, 1, 10),
      periods: c.periods.filter((p) => isKey(p?.s)).map((p) => (isKey(p.e) && p.e >= p.s ? { s: p.s, e: p.e } : { s: p.s })),
      log: c.log && typeof c.log === 'object' ? c.log : {},
      home: c.home !== false,
      remind: !!c.remind,
    };
  } catch {
    return null;
  }
}

let cur: Ciclo | null | undefined;
const subs = new Set<() => void>();
export function getCiclo(): Ciclo | null {
  if (cur === undefined) {
    try {
      cur = parseCiclo(localStorage.getItem(CICLO_KEY));
    } catch {
      cur = null;
    }
  }
  return cur;
}
export function setCiclo(next: Ciclo | null) {
  cur = next;
  try {
    if (next) localStorage.setItem(CICLO_KEY, JSON.stringify(next));
    else localStorage.removeItem(CICLO_KEY);
  } catch {
    /* sem armazenamento: vale só nesta sessão */
  }
  subs.forEach((f) => f());
}
export function watchCiclo(f: () => void) {
  subs.add(f);
  return () => void subs.delete(f);
}
export const useCiclo = () => useSyncExternalStore(watchCiclo, getCiclo, getCiclo);

/** Lembrete no celular, sem dizer do que se trata (a tela bloqueada pode ser vista por outras pessoas). */
export function cicloReminder(c: Ciclo | null, today: string): { date: string; body: string } | null {
  if (!c?.remind) return null;
  const st = statusOf(c, today);
  if (!st) return null;
  const date = addDays(st.next, -2);
  return date >= today ? { date, body: 'Separei uma mantinha para os próximos dias. Passa aqui?' } : null;
}
