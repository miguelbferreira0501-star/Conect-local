// Abertura do app, minimalista e num verde só (o mesmo da tela de carregamento do celular): o ícone some, a
// cabecinha do Lumbi (na pelagem da pessoa) espia por trás do nome de olhinhos apertados, pula para a frente
// dele, inclina a cabeça e dá uma piscadinha com um sininho. Aí a tela se dissolve no app.
// Uma vez por abertura; tocar pula. Com "reduzir movimento" do aparelho, só aparece e some.
import { useEffect, useState } from 'react';
import iconNormal from '../assets/brand/lumbi-icon.webp';
import iconNatal from '../assets/brand/lumbi-icon-natal.webp';
import { SplashHead } from './SplashHead';
import { play } from '../lib/sound';
import { getState } from '../lib/store';
import { prefersReducedMotion } from '../lib/util';

// Em dezembro a abertura usa a logo de Natal; a partir de 1º de janeiro volta sozinha ao normal.
const NATAL = new Date().getMonth() === 11;
const icon = NATAL ? iconNatal : iconNormal;


let shown = false;
let gone = false;
const NAME = 'Lumbi';
/** Quando a cabecinha pisca e quando a abertura começa a sair (a coreografia está em macio.css). */
const PISCA_MS = 1640;
const FIM_MS = 2400;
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
  const [stage, setStage] = useState<'on' | 'out' | 'off'>(() => (shown || !firstLoad ? 'off' : 'on'));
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
    const t = stage === 'on' ? setTimeout(() => setStage('out'), calm ? 900 : FIM_MS) : setTimeout(() => setStage('off'), 420);
    if (stage === 'on') tiraCarregamento();
    const som = stage === 'on' && !calm ? window.setTimeout(() => play('brilho'), PISCA_MS) : 0;
    return () => (clearTimeout(t), clearTimeout(som));
  }, [stage]);
  useEffect(() => {
    if (stage === 'on' || gone) return;
    gone = true;
    window.dispatchEvent(new Event('lumbi:splash-out'));
  }, [stage]);
  if (stage === 'off') return null;
  return (
    <div className={`splash ${stage === 'out' ? 'is-out' : ''}`} onPointerDown={() => setStage('out')} aria-hidden="true">
      <span className="sp-icon">
        <img src={icon} alt="" draggable={false} />
      </span>
      <div className="sp-palco">
        <p className="sp-name">{NAME}</p>
        <div className="sp-janela">
          <div className="sp-pula">
            <div className="sp-inclina">
              <SplashHead fur={getState().pet.fur} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
