// Botão "voltar" do Android (gesto ou botão do celular): antes ele fechava o app de qualquer lugar.
// Agora ele faz o que a pessoa espera: fecha a janela de cima (folha, tela cheia, dica), depois volta para o
// Início, e só no Início deixa o app ir para segundo plano (sem fechar, sem perder nada).
import { useEffect, useRef } from 'react';
import { App as CapApp } from '@capacitor/app';
import { isNativeApp } from '../lib/native';

const CLOSE = /^(fechar|voltar|depois|cancelar|agora não)/i;

const visible = (el: Element) => {
  const r = (el as HTMLElement).getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
};

/** A janela aberta mais de cima (a última no documento entre as visíveis). */
function topDialog(): HTMLElement | null {
  const all = [...document.querySelectorAll<HTMLElement>('[role="dialog"], [aria-modal="true"]')].filter(visible);
  return all.length ? all[all.length - 1] : null;
}

/** Fecha a janela de cima pelo próprio botão dela (Fechar, Voltar, Depois…). Devolve se achou uma janela. */
export function closeTopDialog(): boolean {
  const d = topDialog();
  if (!d) return false;
  const buttons = [...d.querySelectorAll<HTMLButtonElement>('button, [role="button"]')].filter(visible);
  const btn = buttons.find((b) => CLOSE.test((b.getAttribute('aria-label') ?? '').trim()) || CLOSE.test((b.textContent ?? '').trim()));
  if (btn) btn.click();
  // Folhas e janelas que fecham com Esc.
  else window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  return true;
}

export function BackButton({ atHome, goHome }: { atHome: boolean; goHome: () => void }) {
  const state = useRef({ atHome, goHome });
  state.current = { atHome, goHome };
  useEffect(() => {
    if (!isNativeApp()) return;
    const sub = CapApp.addListener('backButton', () => {
      if (closeTopDialog()) return;
      if (!state.current.atHome) return state.current.goHome();
      void CapApp.minimizeApp();
    });
    return () => {
      void sub.then((h) => h.remove());
    };
  }, []);
  return null;
}
