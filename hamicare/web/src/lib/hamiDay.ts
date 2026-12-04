// A vida do Lumbi no Início, sem a pessoa precisar fazer nada:
// 1) Situação do dia: cada dia novo ele acorda com alguma coisa (muito frio, muito calor, gripado, encharcado
//    de chuva, entediado, sujinho de terra, com medo do trovão ou chorando de saudade) e pede algumas tarefas
//    para melhorar. Enquanto espera, cai num chorinho fofo de tempos em tempos (para dar dó).
//    É sempre a mesma o dia todo (sorteio fixo pelo dia) e nunca repete a de ontem.
// 2) Atividade: cada vez que a pessoa abre o app, ele está fazendo uma coisa diferente (lendo, brincando
//    de bolinha, ouvindo música, fazendo bolhas, tirando uma soneca…), sem repetir a da vez anterior.
import type { Outfit, PetMood } from '../types';

export type Condition = 'frio' | 'calor' | 'gripado' | 'chuva' | 'tedio' | 'terra' | 'medo' | 'saudade';

export interface ConditionInfo {
  /** Nome curto (para o selinho). */
  label: string;
  /** Pedido do Lumbi ({n} = quantas tarefas). */
  ask: string;
  /** O que ele diz quando melhora. */
  fixed: string;
  /** Roupinha que ele veste enquanto está assim (por cima da escolhida). */
  wear?: Partial<Outfit>;
  /** Fica de olhinhos marejados (chorão fofinho) enquanto espera ajuda. */
  teary?: boolean;
}

export const CONDITIONS: Record<Condition, ConditionInfo> = {
  frio: { label: 'Muito frio', ask: 'Brrr! Acordei congelando… Faz {n} tarefas pra me esquentar?', fixed: 'Ufa, agora estou quentinho! Obrigado por cuidar de mim.', wear: { chapeu: 'gorro', acessorio: 'cachecol-azul' } },
  calor: { label: 'Muito calor', ask: 'Que calor! Estou derretendo… Faz {n} tarefas pra me refrescar?', fixed: 'Ahh, que fresquinho! Bem melhor agora.' },
  gripado: { label: 'Gripadinho', ask: 'Atchim! Acordei gripadinho… Faz {n} tarefas pra eu melhorar?', fixed: 'Sarei! Obrigado pelo carinho.', wear: { acessorio: 'cachecol-amarelo' } },
  chuva: { label: 'Encharcado', ask: 'Peguei uma chuva no caminho e fiquei encharcado! Faz {n} tarefas pra me secar?', fixed: 'Sequinho e fofinho de novo!', teary: true },
  tedio: { label: 'Entediado', ask: 'Que tédio… Faz {n} tarefas pra gente se animar?', fixed: 'Agora sim, que dia divertido!' },
  terra: { label: 'Sujinho', ask: 'Rolei na terra brincando e fiquei todo sujinho! Faz {n} tarefas pra eu ficar limpinho?', fixed: 'Limpinho e cheiroso!' },
  medo: { label: 'Com medinho', ask: 'Teve trovão de noite e fiquei com medinho… Faz {n} tarefas pra eu me sentir seguro?', fixed: 'Com você aqui eu fico tranquilo.', teary: true },
  saudade: { label: 'Com saudade', ask: 'Acordei chorando de saudade de você… Faz {n} tarefas pra me dar um abraço?', fixed: 'Que abraço gostoso! Agora estou feliz de novo.', teary: true },
};
export const CONDITION_ORDER: Condition[] = ['frio', 'calor', 'gripado', 'chuva', 'tedio', 'terra', 'medo', 'saudade'];

/** Número estável a partir de um texto (o mesmo dia dá sempre o mesmo resultado). */
function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

function prevDay(day: string) {
  const [y, m, d] = day.split('-').map(Number);
  const t = new Date(y, m - 1, d - 1);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}

function rawCondition(seed: number, day: string): Condition {
  return CONDITION_ORDER[hash(`${seed}:${day}`) % CONDITION_ORDER.length];
}

/** A situação do Lumbi no dia (nunca a mesma de ontem). */
export function conditionOf(seed: number, day: string): Condition {
  const c = rawCondition(seed, day);
  if (c !== rawCondition(seed, prevDay(day))) return c;
  return CONDITION_ORDER[(CONDITION_ORDER.indexOf(c) + 1) % CONDITION_ORDER.length];
}

/** Quantas tarefas ele pede (2, ou menos se a pessoa tiver menos tarefas no dia). */
export const conditionNeed = (tasksToday: number) => Math.max(1, Math.min(2, tasksToday));

/** De quanto em quanto tempo ele chora enquanto espera ajuda (mais vezes de noite, se ninguém ajudou). */
export const cryEvery = (hour: number) => (hour >= 18 ? 7000 : 11000);

export const askText = (c: Condition, n: number) => CONDITIONS[c].ask.replace('{n}', String(n));

// ---------- Atividades ----------

export type Activity = 'parado' | 'sentado' | 'soneca' | 'cama';
/** O que ele segura enquanto faz a atividade (desenhado no próprio mascote). */
export type HamiProp = 'livro' | 'fones' | 'desenho' | 'halteres' | 'varinha' | 'coracao' | 'estrela' | 'travesseiro';

export interface ActivityInfo {
  mood: PetMood;
  prop?: HamiProp;
  lines: string[];
}

/** Ao abrir o app ele está tranquilo: em pé, sentadinho ou tirando uma soneca (nada de agitação). */
export const ACTIVITIES: Record<Activity, ActivityInfo> = {
  parado: { mood: 'feliz', lines: ['Oi! Que bom te ver!', 'Tô aqui te esperando!', 'Vamos fazer as tarefas juntos?'] },
  sentado: { mood: 'feliz', lines: ['Sentadinho aqui, curtindo o dia.', 'Sentei pra te esperar!', 'Tô de boa, só sentadinho.'] },
  // soneca no chão (enroladinho) ou na caminha
  soneca: { mood: 'dormindo', lines: ['Zzz… (uma sonequinha rapidinha)', 'Zzz… sonhando com petiscos…'] },
  cama: { mood: 'dormindo', lines: ['Zzz… que caminha gostosa…', 'Zzz… (abraçadinho no travesseiro)'] },
};
export const ACTIVITY_ORDER: Activity[] = ['parado', 'sentado', 'soneca', 'cama'];

/**
 * Sorteia o que ele está fazendo agora, sem repetir a anterior. De noite a soneca é mais provável;
 * de dia ela é rara (para ele não parecer que só dorme).
 */
export function pickActivity(last: Activity | null, hour: number, rnd: number): Activity {
  const night = hour >= 21 || hour < 7;
  const weights: number[] = ACTIVITY_ORDER.map((a) => (a === last ? 0 : a === 'soneca' || a === 'cama' ? (night ? 3 : 0.1) : 1));
  const total = weights.reduce((x, y) => x + y, 0);
  let r = rnd * total;
  for (let i = 0; i < ACTIVITY_ORDER.length; i++) {
    r -= weights[i];
    if (r < 0) return ACTIVITY_ORDER[i];
  }
  return ACTIVITY_ORDER.find((a) => a !== last) ?? 'parado';
}

const KEY = 'hamicare:atividade';
/** Quanto tempo ele fica na mesma posição antes de mudar sozinho (sorteado a cada vez: 15 a 25 minutos). */
export const HOLD_MIN_MS = 15 * 60_000;
export const HOLD_MAX_MS = 25 * 60_000;
interface Visit {
  a: Activity;
  /** Até quando ele fica assim. */
  until: number;
  /** A pessoa acordou/levantou ele (continua de pé ao voltar para o Início). */
  awake?: boolean;
}
function readVisit(): Visit | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    if (raw in ACTIVITIES) return { a: raw as Activity, until: 0 };
    const v = JSON.parse(raw) as Visit;
    return v && v.a in ACTIVITIES && typeof v.until === 'number' ? v : null;
  } catch {
    return null;
  }
}
function writeVisit(v: Visit) {
  try {
    localStorage.setItem(KEY, JSON.stringify(v));
  } catch {
    /* sem armazenamento */
  }
}
let memo: Visit | null = null;

/**
 * O que ele está fazendo agora. Fica igual por um tempo (15 a 25 minutos), mesmo trocando de aba ou fechando o app:
 * só depois disso ele muda sozinho de posição (sem repetir a anterior).
 */
export function currentVisit(hour: number, now = Date.now()): Visit {
  const v = memo ?? readVisit();
  if (v && now < v.until) return (memo = v);
  const a = pickActivity(v?.a ?? null, hour, Math.random());
  const next: Visit = { a, until: now + HOLD_MIN_MS + Math.random() * (HOLD_MAX_MS - HOLD_MIN_MS) };
  writeVisit(next);
  return (memo = next);
}
/** A pessoa acordou/levantou ele: fica de pé até a próxima mudança. */
export function markVisitAwake() {
  const v = memo ?? readVisit();
  if (!v || v.awake) return;
  memo = { ...v, awake: true };
  writeVisit(memo);
}
/** A atividade desta visita (compatível com o uso antigo). */
export function activityForVisit(hour: number): Activity {
  return currentVisit(hour).a;
}
