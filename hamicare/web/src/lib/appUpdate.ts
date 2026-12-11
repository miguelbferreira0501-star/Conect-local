// Aviso de versão nova: no app da loja (Android/iPhone), pergunta à própria loja se já existe uma versão
// mais nova do Lumbi. Se existir, o app mostra um aviso com "Atualizar agora". No site não há aviso: ele
// já abre sempre na versão mais nova.
import { AppUpdate, AppUpdateAvailability, AppUpdateResultCode } from '@capawesome/capacitor-app-update';
import { isNativeApp, nativePlatform } from './native';

export const UPDATE_SNOOZE_KEY = 'hamicare:atualizacao-depois';
/** Tocou em "Depois": o aviso da mesma versão volta só depois desse tempo. */
export const SNOOZE_MS = 3 * 24 * 60 * 60 * 1000;
const IOS_BUNDLE = 'com.hamicare.app';

export type UpdateOffer = { version: string; current: string };

type Snooze = { version: string; at: number };

function readSnooze(): Snooze | null {
  try {
    const raw = localStorage.getItem(UPDATE_SNOOZE_KEY);
    return raw ? (JSON.parse(raw) as Snooze) : null;
  } catch {
    return null;
  }
}

export function snoozeUpdate(version: string, now = Date.now()) {
  try {
    localStorage.setItem(UPDATE_SNOOZE_KEY, JSON.stringify({ version, at: now }));
  } catch {
    /* sem armazenamento: o aviso só some agora */
  }
}

/** Regra do aviso: há versão nova e a pessoa não adiou esta mesma versão nos últimos dias. */
export function shouldOffer(available: boolean, version: string, snooze: Snooze | null, now = Date.now()): boolean {
  if (!available) return false;
  if (snooze && snooze.version === version && now - snooze.at < SNOOZE_MS) return false;
  return true;
}

/** Pergunta à loja. Devolve a versão nova quando há uma para oferecer; em qualquer erro, nada (sem aviso). */
export async function checkForUpdate(): Promise<UpdateOffer | null> {
  // Para ver o aviso fora do celular (testes e prévias): ?atualizacao=1 no endereço.
  try {
    if (new URLSearchParams(location.search).get('atualizacao') === '1') return { version: '9.9.9', current: '1.0.0' };
  } catch {
    /* sem endereço: segue */
  }
  if (!isNativeApp()) return null;
  try {
    const info = await AppUpdate.getAppUpdateInfo({ country: 'BR' });
    const available = info.updateAvailability === AppUpdateAvailability.UPDATE_AVAILABLE;
    const version = info.availableVersionName || info.availableVersionCode || 'nova';
    if (!shouldOffer(available, version, readSnooze())) return null;
    return { version, current: info.currentVersionName };
  } catch {
    // App instalado fora da loja (testes), sem internet ou loja indisponível: sem aviso.
    return null;
  }
}

/** Número do app na App Store, que a Apple exige para abrir a página certa. */
async function appleId(): Promise<string | null> {
  try {
    const r = await fetch(`https://itunes.apple.com/lookup?bundleId=${IOS_BUNDLE}&country=br`);
    const j = (await r.json()) as { results?: { trackId?: number }[] };
    const id = j.results?.[0]?.trackId;
    return id ? String(id) : null;
  } catch {
    return null;
  }
}

/** "Atualizar agora": no Android, a própria Google Play atualiza sem sair do app; se não der, abre a página na loja. */
export async function startUpdate(): Promise<void> {
  const p = nativePlatform();
  if (p === 'android') {
    try {
      const r = await AppUpdate.performImmediateUpdate();
      if (r.code === AppUpdateResultCode.OK || r.code === AppUpdateResultCode.CANCELED) return;
    } catch {
      /* segue para a loja */
    }
    await AppUpdate.openAppStore().catch(() => {
      window.open('https://play.google.com/store/apps/details?id=com.hamicare.app', '_blank');
    });
    return;
  }
  if (p === 'ios') {
    const id = await appleId();
    if (id) await AppUpdate.openAppStore({ appId: id }).catch(() => window.open(`https://apps.apple.com/app/id${id}`, '_blank'));
    return;
  }
  // Prévia no navegador: só fecha o aviso.
}
