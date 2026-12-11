// Aviso de versão nova na Google Play, dentro do app.
// Quem diz se há versão nova é a própria Play Store (In-App Updates, pelo plugin @capawesome/capacitor-app-update):
// basta publicar o AAB novo na Play que o aviso aparece sozinho, sem mexer no servidor.
// Só no app Android instalado pela Play. No site, na página de teste e no iPhone não aparece nada.
import { AppUpdate, AppUpdateAvailability, AppUpdateResultCode, type AppUpdateInfo } from '@capawesome/capacitor-app-update';
import { nativePlatform } from './native';

export const UPDATE_SNOOZE_KEY = 'lumbi:atualizacao-depois';
/** Depois de tocar em "Depois", o aviso daquela versão volta só depois disso. */
export const SNOOZE_MS = 2 * 24 * 60 * 60 * 1000;

export type Snooze = { code: string; until: number };

/** Versão nova (número da Play) que vale avisar agora, ou `null`. Parte pura, testada em appUpdate.test.ts. */
export function updateToShow(info: Pick<AppUpdateInfo, 'updateAvailability' | 'availableVersionCode' | 'currentVersionCode'> | null, snooze: Snooze | null, now: number): string | null {
  if (!info) return null;
  const ok = info.updateAvailability === AppUpdateAvailability.UPDATE_AVAILABLE || info.updateAvailability === AppUpdateAvailability.UPDATE_IN_PROGRESS;
  if (!ok) return null;
  const code = info.availableVersionCode ?? '?';
  // Por garantia: se a Play disser um número que não é maior que o instalado, não avisa.
  const avail = Number(info.availableVersionCode);
  const cur = Number(info.currentVersionCode);
  if (Number.isFinite(avail) && Number.isFinite(cur) && avail <= cur) return null;
  if (snooze && snooze.code === code && now < snooze.until) return null;
  return code;
}

export function readSnooze(): Snooze | null {
  try {
    const v = JSON.parse(localStorage.getItem(UPDATE_SNOOZE_KEY) ?? 'null');
    return v && typeof v.code === 'string' && typeof v.until === 'number' ? v : null;
  } catch {
    return null;
  }
}

export function snoozeUpdate(code: string, now = Date.now()) {
  try {
    localStorage.setItem(UPDATE_SNOOZE_KEY, JSON.stringify({ code, until: now + SNOOZE_MS } satisfies Snooze));
  } catch {
    /* sem armazenamento: só some agora */
  }
}

let last: AppUpdateInfo | null = null;

/** Pergunta à Play se há versão nova. `null` fora do Android ou se a Play não responder. */
export async function checkForUpdate(): Promise<AppUpdateInfo | null> {
  if (nativePlatform() !== 'android') return null;
  try {
    last = await AppUpdate.getAppUpdateInfo();
    return last;
  } catch {
    // Instalado fora da Play (APK de teste), sem Play Store ou sem internet: fica quieto.
    return null;
  }
}

/** Atualiza pela tela da própria Play (baixa, instala e reabre o app). Se não der, abre a página do app na Play. */
export async function startUpdate(): Promise<'ok' | 'cancelado' | 'loja'> {
  try {
    if (last?.immediateUpdateAllowed) {
      const r = await AppUpdate.performImmediateUpdate();
      if (r.code === AppUpdateResultCode.OK) return 'ok';
      if (r.code === AppUpdateResultCode.CANCELED) return 'cancelado';
    }
  } catch {
    /* cai para a página da loja */
  }
  try {
    await AppUpdate.openAppStore();
  } catch {
    window.open('https://play.google.com/store/apps/details?id=com.hamicare.app', '_blank');
  }
  return 'loja';
}
