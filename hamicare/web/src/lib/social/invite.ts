// Convite por link (#amigo=HAMI-XXXXXX): quem abre o link cai em Amigos com o código já procurado.
// Fica guardado até a pessoa terminar o começo do app e entrar na conta.
import { copyText } from '../util';
import { isNativeApp, STORE_URL } from '../native';
import { shareOut } from '../shareOut';

const KEY = 'hamicare:convite';
const WEEK = 7 * 24 * 3600 * 1000;

/** Lê o convite do endereço (se tiver) e troca o endereço por #amigos. */
export function captureInvite(): boolean {
  const m = location.hash.match(/^#amigo=([\w-]{4,20})$/i);
  if (!m) return false;
  try {
    localStorage.setItem(KEY, JSON.stringify({ code: decodeURIComponent(m[1]), at: Date.now() }));
    history.replaceState(null, '', '#amigos');
  } catch {
    /* sem armazenamento: o convite só não fica guardado */
  }
  return true;
}

export function pendingInvite(): string | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { code: string; at: number } | null;
    return v && Date.now() - v.at < WEEK ? v.code : null;
  } catch {
    return null;
  }
}

export function clearInvite() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nada a limpar */
  }
}

/** Link do convite: a página do Lumbi na Play Store (abre o app de quem já tem, ou baixa para quem não tem).
 *  Nada de link do site: ele abria no navegador, fora do app. O código vai junto no texto e no "referrer". */
export const inviteLink = (code: string) => `${STORE_URL}&referrer=${encodeURIComponent(`amigo=${code}`)}`;

/** Manda o convite pelo menu de compartilhar do celular; sem ele, copia. Devolve o aviso para mostrar ('' = nenhum). */
export async function shareInvite(code: string, withLink: boolean): Promise<string> {
  const text = `Vem cuidar do seu Lumbi comigo! Baixe o app Lumbi e, em Amigos, toque em Adicionar amigo e digite meu código: ${code}`;
  const url = withLink ? inviteLink(code) : undefined;
  // No app instalado, o menu de compartilhar nativo (antes o convite só era copiado).
  if (isNativeApp()) return shareOut({ title: 'Lumbi', text, url });
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: 'Lumbi', text, url });
      return '';
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return '';
    }
  }
  return (await copyText(url ? `${text}\n${url}` : text)) ? 'Convite copiado. É só colar na conversa.' : `Seu código é ${code}`;
}
