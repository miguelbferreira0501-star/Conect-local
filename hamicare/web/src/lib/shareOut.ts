// Compartilhar para fora do app (WhatsApp, Instagram, TikTok…). No app instalado usa o menu nativo do celular
// (o WebView do Android não tem o compartilhar do navegador); no navegador, o compartilhar do próprio navegador,
// com imagem quando dá. Sem nenhum dos dois, copia o texto. Devolve o aviso para mostrar ('' = nenhum).
import { Share } from '@capacitor/share';
import { copyText } from './util';
import { isNativeApp, STORE_URL } from './native';

/** Link do app com a origem marcada (?ref=), para o painel mostrar de onde as pessoas vieram. */
/** Link para mandar para os outros: a página do app na Play Store (o site abria no navegador, fora do app). */
export const refLink = (ref: string) => `${STORE_URL}&referrer=${encodeURIComponent(`utm_source=${ref}`)}`;

export async function shareOut(p: { title: string; text: string; url?: string; file?: File }): Promise<string> {
  if (isNativeApp()) {
    try {
      await Share.share({ title: p.title, text: p.text, url: p.url, dialogTitle: p.title });
      return '';
    } catch (e) {
      if (/cancel/i.test(String((e as Error)?.message ?? e))) return '';
    }
  } else if (typeof navigator.share === 'function') {
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    const withFile: ShareData = p.file ? { title: p.title, text: p.text, url: p.url, files: [p.file] } : { title: p.title, text: p.text, url: p.url };
    try {
      await navigator.share(p.file && nav.canShare?.(withFile) ? withFile : { title: p.title, text: p.text, url: p.url });
      return '';
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return '';
    }
  }
  return (await copyText(p.url ? `${p.text}\n${p.url}` : p.text)) ? 'Texto copiado. É só colar onde quiser.' : 'Não deu para compartilhar agora.';
}
