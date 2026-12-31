// Lembretes no app da loja (iPhone/Android): agendados no próprio celular, chegam mesmo com o app fechado
// e sem internet. Reagendados quando o app abre e quando algo muda (horários, missões feitas, nome do Lumbi).
import { LocalNotifications } from '@capacitor/local-notifications';
import { planDay } from '../shared/reminders';
import { isNativeApp } from './native';
import { dayOf, getState, isDue, todayKey, todayTasks, updateSettings, watchState } from './store';
import { cicloReminder, getCiclo, watchCiclo } from './ciclo';
import { horaDoAviso } from './teste';
import type { State } from '../types';

/** Quantos dias para frente ficam agendados (o app reagenda sempre que abre). */
const DAYS_AHEAD = 4;
let perm: 'granted' | 'denied' | 'default' = 'default';

export const nativePermission = () => perm;

export async function askNativePermission(): Promise<'granted' | 'denied' | 'default'> {
  try {
    const r = await LocalNotifications.requestPermissions();
    perm = r.display === 'granted' ? 'granted' : r.display === 'denied' ? 'denied' : 'default';
  } catch {
    perm = 'denied';
  }
  return perm;
}

async function refreshPermission() {
  try {
    const r = await LocalNotifications.checkPermissions();
    perm = r.display === 'granted' ? 'granted' : r.display === 'denied' ? 'denied' : 'default';
  } catch {
    /* sem o plugin: fica como está */
  }
}

/** Monta a lista de notificações dos próximos dias (pura, para conferir nos testes). */
export function plannedNotifications(s: State, now = new Date()) {
  const n = s.settings.notif;
  if (!s.onboarded) return [];
  return [...(n.enabled ? generalNotifications(s, now) : []), ...taskNotifications(s, now), ...cicloNotification(now), ...testeNotification(now)];
}

/** Teste grátis do Lumbi+: lembra 2 dias antes de acabar (é aviso de cobrança, vale com os outros desligados). */
function testeNotification(now: Date) {
  const at = horaDoAviso(now.getTime());
  return at ? [{ id: 9_002, title: 'Seu teste acaba em 2 dias', body: 'Toque e decida com calma', schedule: { at, allowWhileIdle: true } }] : [];
}

/** "Meu ciclo": um aviso discreto 2 dias antes (só se ela ligou; os dados não saem do aparelho). */
function cicloNotification(now: Date) {
  const r = cicloReminder(getCiclo(), todayKey());
  if (!r) return [];
  const [y, m, d] = r.date.split('-').map(Number);
  const at = new Date(y, m - 1, d, 10, 0);
  return at.getTime() > now.getTime() + 30_000 ? [{ id: 9_001, title: 'Lumbi', body: r.body, schedule: { at, allowWhileIdle: true } }] : [];
}

/** Lembrete no horário de cada tarefa do calendário (só nos dias em que ela aparece e se ainda não foi feita). */
function taskNotifications(s: State, now: Date) {
  const list = s.tasks.filter((t) => t.remind && t.at).slice(0, 40);
  const out: { id: number; title: string; body: string; schedule: { at: Date; allowWhileIdle: boolean } }[] = [];
  for (let d = 0; d < DAYS_AHEAD; d++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d);
    const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
    list.forEach((t, i) => {
      if (!isDue(t, key) || (t.id in dayOf(s, key).done)) return;
      const [h, m] = t.at!.split(':').map(Number);
      const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
      if (at.getTime() > now.getTime() + 30_000) out.push({ id: 10_000 + d * 100 + i, title: `Hora de: ${t.title}`, body: `${s.pet.name || 'Lumbi'} vai com você.`, schedule: { at, allowWhileIdle: true } });
    });
  }
  return out;
}

function generalNotifications(s: State, now: Date) {
  const n = s.settings.notif;
  const prefs = { enabled: true, time: n.time, bedtime: n.bedtime ?? '22:00', water: n.water ?? 'normal', kinds: n.kinds };
  const minor = s.profile.ageGroup !== '18mais';
  const today = todayKey();
  const allDone = todayTasks(s, today).every((t) => t.id in dayOf(s, today).done);
  const out: { id: number; title: string; body: string; schedule: { at: Date; allowWhileIdle: boolean } }[] = [];
  for (let d = 0; d < DAYS_AHEAD; d++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d);
    const plan = planDay({ prefs, pet: s.pet.name || 'Lumbi', weekday: day.getDay(), minor, seed: Math.floor(day.getTime() / 86_400_000), skipTasks: d === 0 && allDone });
    plan.forEach((p, i) => {
      const [h, m] = p.at.split(':').map(Number);
      const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
      if (at.getTime() > now.getTime() + 30_000) out.push({ id: (d + 1) * 100 + i, title: p.title, body: p.body, schedule: { at, allowWhileIdle: true } });
    });
  }
  return out;
}

/** No Android, o rosto do Lumbi aparece ao lado do texto e, abrindo o lembrete, a frase aparece inteira.
 *  (O símbolo branco da barra é o `smallIcon` do capacitor.config.ts.) O iPhone já mostra o ícone do app. */
const comRosto = <T extends { body: string }>(n: T) => ({ ...n, largeBody: n.body, largeIcon: 'lembrete_lumbi' });

let last = '';
export async function scheduleNativeReminders(s: State = getState()) {
  if (!isNativeApp()) return;
  await refreshPermission();
  const list = perm === 'granted' ? plannedNotifications(s) : [];
  const sig = JSON.stringify(list.map((n) => [n.id, n.schedule.at.getTime(), n.title, n.body]));
  if (sig === last) return;
  last = sig;
  try {
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications.map((x) => ({ id: x.id })) });
    if (list.length) await LocalNotifications.schedule({ notifications: list.map(comRosto) });
  } catch {
    last = '';
  }
}

/** Liga os lembretes do app da loja: agenda ao abrir e reagenda (com calma) quando o estado muda. */
export function installNativeReminders() {
  if (!isNativeApp()) return;
  void scheduleNativeReminders();
  void askOnce();
  let t: ReturnType<typeof setTimeout> | undefined;
  const later = () => {
    clearTimeout(t);
    t = setTimeout(() => void scheduleNativeReminders(), 1500);
  };
  watchState(later);
  watchCiclo(later);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) void scheduleNativeReminders();
  });
}

const KEY = 'lumbi:notif-perguntado';

/** A página do começo já perguntou (sim ou "mais tarde"): o app não pergunta de novo sozinho. */
export function jaPerguntouAvisos() {
  try {
    localStorage.setItem(KEY, '1');
  } catch {
    /* sem armazenamento */
  }
}

/** No app da loja, quem não passou pela página de avisos do começo (já usava o app) é perguntado uma vez. */
async function askOnce() {
  const run = async () => {
    const s = getState();
    if (!s.onboarded) return false;
    try {
      if (localStorage.getItem(KEY)) return true;
      localStorage.setItem(KEY, '1');
    } catch {
      /* sem armazenamento: pergunta mesmo assim */
    }
    await refreshPermission();
    if (perm === 'default') await askNativePermission();
    if (perm === 'granted' && !getState().settings.notif.enabled) updateSettings({ notif: { ...getState().settings.notif, enabled: true } });
    void scheduleNativeReminders();
    return true;
  };
  if (await run()) return;
  const stop = watchState((s) => {
    if (s.onboarded) {
      stop();
      setTimeout(() => void run(), 2500);
    }
  });
}

/** Botão "Testar lembrete" no app da loja: uma notificação de verdade em 5 segundos. */
export async function testNativeNotification(name: string): Promise<'ok' | 'bloqueado' | 'erro'> {
  await refreshPermission();
  if (perm !== 'granted') await askNativePermission();
  if (perm !== 'granted') return 'bloqueado';
  try {
    await LocalNotifications.schedule({ notifications: [comRosto({ id: 99_999, title: 'Deu certo!', body: `É assim que ${name || 'Lumbi'} vai te chamar.`, schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true } })] });
    return 'ok';
  } catch {
    return 'erro';
  }
}
