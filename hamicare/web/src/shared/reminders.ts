// Lembretes ao longo do dia: água, cuidar do Lumbi, missões, pausa, hora de dormir e a volta dos passeios (só as versões antigas do app têm passeios).
// O servidor usa este planejador a cada poucos minutos. Regras de gentileza:
// - no máximo 5 por dia, com pelo menos 1 hora entre um e outro;
// - nunca de madrugada (silêncio das 22h30 às 8h; para menores, das 21h30 às 8h);
// - cada lembrete sai uma vez só no seu horário, e nenhum fala em culpa.

export type ReminderKind = 'agua' | 'hami' | 'tarefas' | 'pausa' | 'dormir' | 'aventura' | 'missoes' | 'amigos';
export type WaterPlan = 'pouco' | 'normal' | 'muito';

export interface ReminderPrefs {
  enabled: boolean;
  /** Horário do lembrete das missões. */
  time: string;
  kinds: Partial<Record<ReminderKind, boolean>>;
  water: WaterPlan;
  /** Hora de dormir (lembrete para desacelerar). */
  bedtime: string;
}

/** Ligados quando a pessoa não escolheu: pausa e hora de dormir só se ela quiser. */
export const REMINDER_DEFAULTS: Record<ReminderKind, boolean> = { agua: true, hami: true, tarefas: true, aventura: true, missoes: true, amigos: true, pausa: false, dormir: false };

export const WATER_SLOTS: Record<WaterPlan, string[]> = {
  pouco: ['11:00', '16:00'],
  normal: ['10:00', '13:00', '16:00', '19:00'],
  muito: ['09:00', '11:00', '13:00', '15:00', '17:00', '19:00'],
};
export const PAUSE_TIME = '15:30';
export const HAMI_FROM = '12:00';
export const WEEKLY_TIME = '09:30';
export const DAILY_MAX = 5;
export const MIN_GAP_MS = 60 * 60_000;
/** Um horário vale até 2 horas depois (se o servidor estava dormindo, não manda atrasado demais). */
const WINDOW_MIN = 120;
export const QUIET = { adulto: { from: '22:30', to: '08:00' }, menor: { from: '21:30', to: '08:00' } };

/** Quanto a alegria do Lumbi cai por hora (o mesmo do app). */
export const DECAY_PER_HOUR = { felicidade: 1.5, limpeza: 1, energia: 1.2 };

/** [título, texto]. O título já diz do que se trata e o texto cabe em uma linha com o celular bloqueado
 *  (umas 28 letras, com o rosto do Lumbi ao lado). Sem "o/a" antes do nome: o cachorrinho pode ser menino ou menina. */
const MSG: Record<Exclude<ReminderKind, 'amigos'>, [string, string][]> = {
  agua: [
    ['Hora da água', '{pet} já pegou o copinho.'],
    ['Um golinho agora?', '{pet} brinda com você.'],
    ['Pausa para a água', '{pet} lembrou de você.'],
    ['Água fresquinha', 'Um copo junto com {pet}?'],
  ],
  hami: [
    ['Que tal um carinho?', '{pet} está do seu lado.'],
    ['Um minutinho juntos?', '{pet} quer brincar.'],
  ],
  tarefas: [
    ['Uma missão leve hoje?', '{pet} torce por você.'],
    ['Só uma coisinha', '{pet} te espera.'],
    ['Um cuidado pequeno', '{pet} vai junto.'],
  ],
  pausa: [
    ['Pausa de 1 minuto', 'Respira junto com {pet}?'],
    ['Solta os ombros', '{pet} respira com você.'],
    ['Um alongamento rapidinho', '{pet} já começou.'],
  ],
  dormir: [
    ['Hora de desacelerar', '{pet} já está bocejando.'],
    ['Vamos descansar?', '{pet} vai dormir também.'],
    ['Uma respiração calma', '{pet} te acompanha.'],
  ],
  aventura: [
    ['Alguém voltou do passeio', '{pet} trouxe novidades.'],
    ['De volta para casa', 'Vem ver o que {pet} achou.'],
  ],
  missoes: [
    ['Desafios novos da semana', '{pet} já escolheu um.'],
    ['Semana nova', '{pet} tem desafio novo.'],
  ],
};

const URL: Record<ReminderKind, string> = {
  agua: '/#atividades',
  hami: '/#cuidar',
  tarefas: '/#atividades',
  pausa: '/#bem-estar',
  dormir: '/#bem-estar',
  aventura: '/#inicio',
  missoes: '/#atividades',
  amigos: '/#amigos',
};

export interface Reminder {
  key: string;
  kind: ReminderKind;
  title: string;
  body: string;
  url: string;
  tag: string;
}

const toMin = (hm: string) => {
  const [h, m] = hm.split(':').map(Number);
  return h * 60 + m;
};
/** Está no silêncio da noite? (janela que passa da meia-noite) */
export function isQuiet(hm: string, minor: boolean): boolean {
  const q = minor ? QUIET.menor : QUIET.adulto;
  const t = toMin(hm);
  return t >= toMin(q.from) || t < toMin(q.to);
}
const inWindow = (hm: string, at: string) => {
  const d = toMin(hm) - toMin(at);
  return d >= 0 && d <= WINDOW_MIN;
};

export function reminderText(kind: Exclude<ReminderKind, 'amigos'>, pet: string, seed: number): { title: string; body: string } {
  const [title, body] = MSG[kind][Math.abs(seed) % MSG[kind].length];
  return { title, body: body.replace(/\{pet\}/g, pet || 'Lumbi') };
}

/** A alegria de agora, pelo estado salvo e o tempo que passou. */
export function petNeeds(state: any, now: number): { felicidade: number } | null {
  const st = state?.pet?.stats;
  if (!st) return null;
  const hours = Math.max(0, (now - (state.pet.statsAt ?? now)) / 3_600_000);
  return { felicidade: st.felicidade - DECAY_PER_HOUR.felicidade * hours };
}

export interface LocalNow {
  /** AAAA-MM-DD no fuso da pessoa. */
  date: string;
  /** HH:MM no fuso da pessoa. */
  hm: string;
  /** 0 = domingo. */
  weekday: number;
  ms: number;
}

/** Hora local da pessoa no fuso dela. */
export function localNow(now: Date, tz: string): LocalNow {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  const hour = parts.hour === '24' ? '00' : parts.hour;
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hm: `${hour}:${parts.minute}`, weekday, ms: now.getTime() };
}

/** Controle do que já saiu: chave → dia (ou valor), mais a hora do último e quantos saíram no dia. */
export type SentLog = Record<string, string | number>;

/**
 * O próximo lembrete que deve sair agora (ou nenhum). Devolve também o que gravar no controle,
 * inclusive horários que passaram sem enviar (para não sair atrasado depois).
 */
export function dueReminder(args: { prefs: ReminderPrefs; state: any; sent: SentLog; now: LocalNow; minor: boolean }): { reminder: Reminder | null; sent: SentLog } {
  const { prefs, state, now, minor } = args;
  const sent: SentLog = { ...args.sent };
  if (sent._day !== now.date) {
    sent._day = now.date;
    sent._count = 0;
  }
  const on = (k: ReminderKind) => prefs.kinds[k] ?? REMINDER_DEFAULTS[k];
  if (!prefs.enabled || isQuiet(now.hm, minor)) return { reminder: null, sent };
  if (Number(sent._count ?? 0) >= DAILY_MAX) return { reminder: null, sent };
  if (now.ms - Number(sent._last ?? 0) < MIN_GAP_MS) return { reminder: null, sent };

  const pet = String(state?.pet?.name ?? 'Lumbi');
  const seed = Math.floor(now.ms / 86_400_000);
  const done = (key: string, value: string = now.date) => sent[key] === value;
  const pick = (kind: Exclude<ReminderKind, 'amigos'>, key: string, value: string = now.date): { reminder: Reminder; sent: SentLog } => ({
    reminder: { key, kind, ...reminderText(kind, pet, seed + key.length), url: URL[kind], tag: `hamicare-${kind}` },
    sent: { ...sent, [key]: value, _last: now.ms, _count: Number(sent._count ?? 0) + 1 },
  });

  // 1. Voltou do passeio (uma vez por passeio).
  const adv = state?.adventure;
  if (on('aventura') && adv?.endsAt && adv.endsAt <= now.ms && !done('aventura', String(adv.endsAt))) return pick('aventura', 'aventura', String(adv.endsAt));

  // 2. O Lumbi precisa de você (uma vez por dia, depois do meio-dia).
  const needs = petNeeds(state, now.ms);
  if (on('hami') && needs && needs.felicidade < 30 && toMin(now.hm) >= toMin(HAMI_FROM) && !done('hami')) return pick('hami', 'hami');

  // 3. Missões do dia, no horário escolhido, se ainda faltar alguma.
  const today = state?.days?.[now.date];
  const doneCount = today?.done ? Object.keys(today.done).length : 0;
  const total = Array.isArray(state?.tasks) ? state.tasks.length : 0;
  if (on('tarefas') && inWindow(now.hm, prefs.time) && !done('tarefas') && (total === 0 || doneCount < total)) return pick('tarefas', 'tarefas');

  // 4. Hora de dormir (só se a pessoa ligou).
  if (on('dormir') && inWindow(now.hm, prefs.bedtime) && !done('dormir')) return pick('dormir', 'dormir');

  // 5. Água: o horário mais recente que ainda não saiu (os anteriores ficam marcados, sem atraso).
  if (on('agua')) {
    const slots = WATER_SLOTS[prefs.water] ?? WATER_SLOTS.normal;
    const due = slots.filter((at) => toMin(at) <= toMin(now.hm) && !done(`agua:${at}`));
    const latest = due[due.length - 1];
    if (latest) {
      for (const at of due.slice(0, -1)) sent[`agua:${at}`] = now.date;
      if (inWindow(now.hm, latest)) return pick('agua', `agua:${latest}`);
      sent[`agua:${latest}`] = now.date;
    }
  }

  // 6. Pausa da tarde (só se a pessoa ligou).
  if (on('pausa') && inWindow(now.hm, PAUSE_TIME) && !done('pausa')) return pick('pausa', 'pausa');

  // 7. Desafios novos da semana (segunda de manhã).
  if (on('missoes') && now.weekday === 1 && inWindow(now.hm, WEEKLY_TIME) && !done('missoes')) return pick('missoes', 'missoes');

  return { reminder: null, sent };
}

// ---------- Planejamento do dia (app da loja: notificações agendadas no próprio celular) ----------

export interface PlannedReminder {
  at: string;
  kind: Exclude<ReminderKind, 'amigos' | 'aventura'>;
  title: string;
  body: string;
}

/**
 * Os lembretes de um dia inteiro, para agendar no celular: missões no horário escolhido, hora de dormir,
 * o Lumbi depois do almoço, os copos d'água, a pausa e os desafios de segunda. Fora do silêncio da noite,
 * com pelo menos 1 hora entre eles e no máximo DAILY_MAX, escolhidos por importância.
 */
export function planDay(args: { prefs: ReminderPrefs; pet: string; weekday: number; minor: boolean; seed: number; skipTasks?: boolean }): PlannedReminder[] {
  const { prefs, pet, weekday, minor, seed } = args;
  if (!prefs.enabled) return [];
  const on = (k: ReminderKind) => prefs.kinds[k] ?? REMINDER_DEFAULTS[k];
  const cands: { at: string; kind: PlannedReminder['kind']; prio: number }[] = [];
  if (on('tarefas') && !args.skipTasks) cands.push({ at: prefs.time, kind: 'tarefas', prio: 1 });
  if (on('missoes') && weekday === 1) cands.push({ at: WEEKLY_TIME, kind: 'missoes', prio: 2 });
  if (on('dormir')) cands.push({ at: prefs.bedtime, kind: 'dormir', prio: 2 });
  if (on('hami')) cands.push({ at: '12:30', kind: 'hami', prio: 3 });
  if (on('agua')) for (const at of WATER_SLOTS[prefs.water] ?? WATER_SLOTS.normal) cands.push({ at, kind: 'agua', prio: 4 });
  if (on('pausa')) cands.push({ at: PAUSE_TIME, kind: 'pausa', prio: 5 });
  const chosen: typeof cands = [];
  for (const c of cands.filter((x) => !isQuiet(x.at, minor)).sort((a, b) => a.prio - b.prio || toMin(a.at) - toMin(b.at))) {
    if (chosen.length >= DAILY_MAX) break;
    if (chosen.some((x) => Math.abs(toMin(x.at) - toMin(c.at)) < MIN_GAP_MS / 60_000)) continue;
    chosen.push(c);
  }
  return chosen.sort((a, b) => toMin(a.at) - toMin(b.at)).map((c, i) => ({ at: c.at, kind: c.kind, ...reminderText(c.kind, pet, seed + i) }));
}
