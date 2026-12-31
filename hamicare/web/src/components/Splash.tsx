// Abertura do app: o verde da tela de carregamento do celular abre para uma manhã no campo. O Lumbi (na pelagem da
// pessoa) vem andando pela estradinha com uma cordinha, ela estica, ele dá um tranco e sai puxando a tela do app.
// Uma vez por abertura; tocar pula. Com "reduzir movimento" do aparelho, só aparece e some.
import { useEffect, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import iconNormal from '../assets/brand/lumbi-icon.webp';
import iconNatal from '../assets/brand/lumbi-icon-natal.webp';
import { WalkLumbi } from './WalkLumbi';
import { AberturaCena } from './AberturaCena';
import { play } from '../lib/sound';
import { getState } from '../lib/store';
import { prefersReducedMotion } from '../lib/util';

// Em dezembro a abertura usa a logo de Natal; a partir de 1º de janeiro volta sozinha ao normal.
const NATAL = new Date().getMonth() === 11;
const icon = NATAL ? iconNatal : iconNormal;

let shown = false;
let gone = false;
/** Quando a cordinha estica, quando ele começa a puxar e quanto dura o puxão (a coreografia está em macio.css). */
const TRANCO_MS = 1240;
const PUXA_MS = 1440;
const PUXANDO_MS = 1300;
/** A tela do app só desliza junto quando está no topo e sem janela aberta por cima (sempre assim ao abrir o app).
 *  Se a pessoa voltou no meio de uma página, ela fica parada e só o cenário sai da frente. */
const podeDeslizar = () =>
  window.scrollY < 1 &&
  ![...document.body.children].some((e) => e.id !== 'root' && !e.classList.contains('splash') && getComputedStyle(e).position === 'fixed');
/** No app das lojas, tira a tela de carregamento do celular assim que a abertura está pronta (senão ela
 *  cobriria o começo da animação). No navegador não existe. */
const tiraCarregamento = () => {
  try {
    const w = window as unknown as { Capacitor?: { Plugins?: { SplashScreen?: { hide?: (o: object) => Promise<void> } } } };
    void w.Capacitor?.Plugins?.SplashScreen?.hide?.({ fadeOutDuration: 100 })?.catch(() => undefined);
  } catch {
    /* some sozinha */
  }
};
const LAST = 'lumbi:ultimo-uso';
/** Depois de quanto tempo sem usar o app a abertura volta a aparecer. */
const AWAY_MS = 4 * 3600_000;

const dayOf = (t: number) => new Date(t).toDateString();
const readLast = () => {
  try {
    return Number(localStorage.getItem(LAST)) || 0;
  } catch {
    return 0;
  }
};
const touch = () => {
  try {
    localStorage.setItem(LAST, String(Date.now()));
  } catch {
    /* sem armazenamento: tudo bem */
  }
};
/** A abertura só aparece na primeira vez do dia ou quando a pessoa ficou bastante tempo longe. */
const wantSplash = (last: number, now = Date.now()) => !last || dayOf(last) !== dayOf(now) || now - last > AWAY_MS;
const firstLoad = wantSplash(readLast());
if (typeof window !== 'undefined') {
  touch();
  // marca o último uso enquanto o app está aberto e quando ele vai para o fundo
  window.setInterval(() => document.visibilityState === 'visible' && touch(), 60_000);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && touch());
}

/** Chama quando a abertura da marca começa a sumir (ou na hora, se ela já foi). A tela de boas-vindas
 *  espera por isso para começar o vídeo, e assim ninguém perde o Lumbi acordando. */
export function afterSplash(cb: () => void): () => void {
  if (gone || !document.querySelector('.splash')) {
    cb();
    return () => undefined;
  }
  const on = () => cb();
  window.addEventListener('lumbi:splash-out', on, { once: true });
  const safety = window.setTimeout(on, 4200);
  return () => (window.removeEventListener('lumbi:splash-out', on), clearTimeout(safety));
}

export function Splash() {
  const [stage, setStage] = useState<'on' | 'out' | 'pula' | 'off'>(() => (shown || !firstLoad ? 'off' : 'on'));
  // voltando ao app depois de muito tempo (sem recarregar): a abertura aparece de novo
  useEffect(() => {
    let hiddenAt = 0;
    const on = () => {
      if (document.visibilityState === 'hidden') hiddenAt = Date.now();
      else if (hiddenAt && wantSplash(hiddenAt)) setStage('on');
    };
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  useEffect(() => {
    if (stage === 'off') return;
    shown = true;
    const calm = prefersReducedMotion();
    const t = stage === 'on' ? setTimeout(() => setStage('out'), calm ? 900 : PUXA_MS) : setTimeout(() => setStage('off'), stage === 'out' && !calm ? PUXANDO_MS : 320);
    if (stage === 'on') tiraCarregamento();
    const som = stage === 'on' && !calm ? window.setTimeout(() => play('pega', { step: 4 }), TRANCO_MS) : 0;
    return () => (clearTimeout(t), clearTimeout(som));
  }, [stage]);
  useLayoutEffect(() => {
    if (stage !== 'out' || prefersReducedMotion() || !podeDeslizar()) return;
    const raiz = document.documentElement;
    raiz.classList.add('sp-puxando');
    return () => raiz.classList.remove('sp-puxando');
  }, [stage]);
  useEffect(() => {
    if (stage === 'on' || gone) return;
    gone = true;
    window.dispatchEvent(new Event('lumbi:splash-out'));
  }, [stage]);
  if (stage === 'off') return null;
  return createPortal(
    <div className={`splash ${stage === 'on' ? '' : `is-out is-${stage}`}`} onPointerDown={() => setStage((v) => (v === 'on' ? 'pula' : v))} aria-hidden="true">
      <div className="sp-fundo">
        <div className="sp-quadro">
          <AberturaCena />
        </div>
      </div>
      <span className="sp-icon">
        <img src={icon} alt="" draggable={false} />
      </span>
      <div className="sp-anda">
        <svg className="sp-corda" viewBox="0 0 100 60" preserveAspectRatio="none">
          <path d="M0 0Q56 100 100 0" />
        </svg>
        <span className="sp-no" />
        <div className="sp-cao">
          <WalkLumbi fur={getState().pet.fur} width={170} speed={2} />
        </div>
      </div>
    </div>,
    document.body,
  );
}
