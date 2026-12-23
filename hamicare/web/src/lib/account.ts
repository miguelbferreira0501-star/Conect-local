// Conta no servidor do Lumbi: login, backup automático, Plus e push.
import { useEffect, useState } from 'react';
import { http, resetServerCheck } from './social/api';
import { resetSocial, syncProfile } from './social';
import { getState, grantPremium, replaceState, setChangeHook } from './store';
import { LEGAL_INFO } from '../shared/legal';
import { startGameSync, stopGameSync } from './gameSync';
import type { State } from '../types';

export interface User {
  id: string;
  email: string;
  name: string;
  ageGroup: 'ate12' | '13a17' | '18mais';
  role: 'user' | 'admin';
  premiumUntil: string | null;
  trialUsed: boolean;
  /** E-mail confirmado pelo link (contas antigas já vêm confirmadas). */
  emailVerified?: boolean;
}

let reachable: Promise<boolean> | null = null;
/** É a página de teste (dentro do Claude) ou o arquivo local? Lá não existe servidor do Lumbi. */
export const isPreview = () => location.protocol === 'file:' || !!(window as unknown as { claude?: unknown }).claude;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/**
 * Existe servidor do Lumbi neste endereço? O servidor gratuito "dorme" e leva até um minuto para acordar,
 * então tenta algumas vezes antes de desistir, e uma falha não fica guardada (a próxima tela tenta de novo).
 */
export function serverReachable(): Promise<boolean> {
  if (isPreview()) return Promise.resolve(false);
  if (!reachable) {
    reachable = (async () => {
      for (let i = 0; i < 4; i++) {
        const ok = await http<{ app: string }>('GET', '/health').then((r) => r.app === 'hamicare').catch(() => false);
        if (ok) return true;
        await wait(3000 + i * 3000);
      }
      return false;
    })();
    reachable.then((ok) => {
      if (!ok) reachable = null;
    });
  }
  return reachable;
}

let current: User | null = null;
const listeners = new Set<(u: User | null) => void>();
function setUser(u: User | null) {
  current = u;
  listeners.forEach((l) => l(u));
  resetSocial();
  resetServerCheck();
  if (u) grantPremium(u.premiumUntil);
}

/**
 * Retenção: o servidor marca o dia de uso quando o app pergunta "quem sou eu" (/auth/me). No celular o app
 * costuma voltar do segundo plano sem recarregar, então, ao voltar num dia novo, pergunta de novo (uma vez por dia).
 */
let touchedDay = new Date().toDateString();
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    const today = new Date().toDateString();
    if (document.visibilityState !== 'visible' || !current || today === touchedDay) return;
    touchedDay = today;
    void http('GET', '/auth/me').catch(() => {});
  });
}

export function useAccount() {
  const [user, setU] = useState<User | null>(current);
  const [ready, setReady] = useState(false);
  const [online, setOnline] = useState(false);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    listeners.add(setU);
    setReady(false);
    serverReachable().then(async (ok) => {
      setOnline(ok);
      if (ok && !current) {
        const r = await http<{ user: User | null }>('GET', '/auth/me').catch(() => ({ user: null }));
        if (r.user) {
          setUser(r.user);
          startSync();
          startGameSync();
        }
      }
      setReady(true);
    });
    return () => {
      listeners.delete(setU);
    };
  }, [tries]);
  return { user, ready, online, retry: () => setTries((t) => t + 1) };
}

export async function register(input: { name: string; email: string; password: string; ageGroup: User['ageGroup']; guardianConsent: boolean }) {
  const r = await http<{ user: User }>('POST', '/auth/register', { ...input, acceptTerms: true, healthConsent: true, termsVersion: LEGAL_INFO.atualizado, ref: signupRef() });
  setUser(r.user);
  return afterSignIn();
}

export async function login(email: string, password: string) {
  const r = await http<{ user: User }>('POST', '/auth/login', { email, password });
  setUser(r.user);
  return afterSignIn();
}

/** Depois de criar a conta ou entrar: junta o progresso e já cria o perfil (com o código de amigo). */
async function afterSignIn() {
  const r = await firstSync();
  // Se a pessoa ainda vai escolher qual Lumbi fica, o perfil sai depois da escolha.
  if (r !== 'escolher') void syncProfile(getState());
  return r;
}

/** Esqueci minha senha: o servidor manda o link se a conta existir (a resposta é sempre igual). */
export async function requestReset(email: string) {
  await http('POST', '/auth/forgot', { email });
}

export async function checkReset(token: string): Promise<boolean> {
  return http<{ valid: boolean }>('POST', '/auth/reset/check', { token }).then((r) => r.valid);
}

/** Troca a senha com o link do e-mail e já entra na conta. */
export async function finishReset(token: string, password: string) {
  const r = await http<{ user: User }>('POST', '/auth/reset', { token, password });
  setUser(r.user);
  return firstSync();
}

/** Confirma o e-mail com o código do link (…/#confirmar=TOKEN) e atualiza a conta. */
export async function confirmEmail(token: string) {
  await http('POST', '/auth/verify', { token });
  const r = await http<{ user: User | null }>('GET', '/auth/me').catch(() => null);
  if (r?.user) setUser(r.user);
}

/** Manda de novo o e-mail de confirmação. `false` = já estava confirmado. */
export async function resendConfirm(): Promise<boolean> {
  return http<{ sent: boolean }>('POST', '/auth/verify/resend').then((r) => r.sent);
}

export async function logout() {
  stopSync();
  stopGameSync();
  await http('POST', '/auth/logout').catch(() => {});
  setUser(null);
}

export async function deleteAccount(password: string) {
  await http('DELETE', '/account', { password });
  stopSync();
  stopGameSync();
  setUser(null);
}

// ---------- Backup automático ----------

export type SyncChoice = { server: State; local: State } | null;
let pendingChoice: ((c: SyncChoice) => void) | null = null;
export function onSyncChoice(fn: (c: SyncChoice) => void) {
  pendingChoice = fn;
  return () => {
    pendingChoice = null;
  };
}

/** Na primeira entrada: se a nuvem e o aparelho têm progresso, a pessoa escolhe qual manter. */
async function firstSync(): Promise<'nuvem' | 'aparelho' | 'escolher'> {
  const r = await firstSyncInner();
  if (r !== 'escolher') startGameSync();
  return r;
}

async function firstSyncInner(): Promise<'nuvem' | 'aparelho' | 'escolher'> {
  const r = await http<{ state: State | null }>('GET', '/state');
  const local = getState();
  if (r.state && !local.onboarded) {
    replaceState(r.state, { silent: true });
    startSync();
    return 'nuvem';
  }
  // Mesmo Lumbi (criado neste aparelho ou vindo do mesmo backup): fica a versão mais nova, sem perguntar.
  if (r.state && local.onboarded && sameOrigin(r.state, local)) {
    if ((r.state.updatedAt ?? 0) > (local.updatedAt ?? 0)) {
      replaceState(r.state, { silent: true });
      startSync();
      return 'nuvem';
    }
  } else if (r.state && local.onboarded && JSON.stringify(r.state.pet) !== JSON.stringify(local.pet)) {
    pendingChoice?.({ server: r.state, local });
    return 'escolher';
  }
  startSync();
  await pushNow();
  return 'aparelho';
}

/** Os dois lados nasceram do mesmo começo (mesma estrelinha e mesmo dia de criação)? */
function sameOrigin(a: State, b: State) {
  return a.seed === b.seed && a.createdAt === b.createdAt && a.pet?.name === b.pet?.name;
}

export async function resolveChoice(keep: 'nuvem' | 'aparelho', server: State) {
  if (keep === 'nuvem') replaceState(server, { silent: true });
  startSync();
  await pushNow();
  startGameSync();
  void syncProfile(getState());
}

let timer: number | undefined;
async function pushNow() {
  const s = getState();
  if (!s.onboarded) return;
  await http('PUT', '/state', { state: s, clientUpdatedAt: s.updatedAt }).catch(() => {});
}

function startSync() {
  setChangeHook(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(pushNow, 3000);
  });
}

function stopSync() {
  setChangeHook(null);
  window.clearTimeout(timer);
}

// ---------- Push (app instalado) ----------

function urlBase64ToUint8Array(base64: string) {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

/** Liga o push no servidor: assina o navegador e envia horário e tipos de lembrete. */
export async function syncPush(s: State): Promise<'ok' | 'sem-suporte' | 'sem-permissao' | 'sem-conta'> {
  if (!current) return 'sem-conta';
  const reg = await navigator.serviceWorker?.getRegistration?.();
  if (!reg || !('PushManager' in window)) return 'sem-suporte';
  try {
    if (s.settings.notif.enabled) {
      if (Notification.permission !== 'granted') return 'sem-permissao';
      const { publicKey } = await http<{ publicKey: string }>('GET', '/push/key');
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(publicKey) }));
      await http('POST', '/push/subscribe', sub.toJSON());
    }
    const n = s.settings.notif;
    await http('PUT', '/push/prefs', { enabled: n.enabled, time: n.time, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, kinds: n.kinds, water: n.water ?? 'normal', bedtime: n.bedtime ?? '22:00' });
    return 'ok';
  } catch {
    return 'sem-suporte';
  }
}

/** Origem do cadastro: ?ref=… ou ?utm_source=… no link, ou "amigo" quando veio por convite. Guardada até criar a conta. */
export function captureRef() {
  try {
    const q = new URLSearchParams(location.search);
    const r = q.get('ref') || q.get('utm_source') || (/^#amigo=/.test(location.hash) ? 'amigo' : '');
    if (r && !localStorage.getItem('hamicare:ref')) localStorage.setItem('hamicare:ref', r.slice(0, 40));
  } catch {
    /* sem armazenamento */
  }
}
function signupRef(): string | undefined {
  try {
    return localStorage.getItem('hamicare:ref') ?? undefined;
  } catch {
    return undefined;
  }
}
