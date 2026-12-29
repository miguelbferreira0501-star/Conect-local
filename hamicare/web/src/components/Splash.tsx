// Abertura do app, minimalista e num verde só (o mesmo da tela de carregamento do celular). O Lumbi (na pelagem
// da pessoa) chega de narigão na tela para cheirar quem está do outro lado, reconhece, fica feliz e bate a
// patinha na tela: as almofadinhas da pata viram janelas e o app se abre por dentro delas.
// Uma vez por abertura; tocar pula. Com "reduzir movimento" do aparelho, só aparece e some.
import { useEffect, useState } from 'react';
import iconNormal from '../assets/brand/lumbi-icon.webp';
import iconNatal from '../assets/brand/lumbi-icon-natal.webp';
import { SplashHead, SplashPaw, SplashTela } from './SplashHead';
import { play } from '../lib/sound';
import { getState } from '../lib/store';
import { prefersReducedMotion } from '../lib/util';

// Em dezembro a abertura usa a logo de Natal; a partir de 1º de janeiro volta sozinha ao normal.
const NATAL = new Date().getMonth() === 11;
const icon = NATAL ? iconNatal : iconNormal;


let shown = false;
let gone = false;
/** Quando a patinha encosta na tela e quando a janela começa a crescer (a coreografia está em macio.css). */
const TOQUE_MS = 1680;
const ABRE_MS = 1800;
const ABRINDO_MS = 640;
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
    const t = stage === 'on' ? setTimeout(() => setStage('out'), calm ? 900 : ABRE_MS) : setTimeout(() => setStage('off'), stage === 'out' ? ABRINDO_MS : 320);
    if (stage === 'on') tiraCarregamento();
    const som = stage === 'on' && !calm ? window.setTimeout(() => play('pega', { step: 4 }), TOQUE_MS) : 0;
    return () => (clearTimeout(t), clearTimeout(som));
  }, [stage]);
  useEffect(() => {
    if (stage === 'on' || gone) return;
    gone = true;
    window.dispatchEvent(new Event('lumbi:splash-out'));
  }, [stage]);
  if (stage === 'off') return null;
  const fur = getState().pet.fur;
  return (
    <div className={`splash ${stage === 'on' ? '' : `is-out is-${stage}`}`} onPointerDown={() => setStage((v) => (v === 'on' ? 'pula' : v))} aria-hidden="true">
      <div className="sp-fundo">
        <span className="sp-icon">
          <img src={icon} alt="" draggable={false} />
        </span>
        <div className="sp-chega">
          <div className="sp-fareja">
            <SplashHead fur={fur} />
          </div>
        </div>
        <div className="sp-bate">
          <SplashPaw fur={fur} />
        </div>
      </div>
      <div className="sp-janela">
        <SplashTela />
        <div className="sp-parado">
          <SplashHead fur={fur} />
        </div>
        <SplashPaw fur={fur} furada />
      </div>
    </div>
  );
}
