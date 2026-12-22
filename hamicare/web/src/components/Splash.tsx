// Abertura do app: "um respiro com o Lumbi". O ícone começa parado no mesmo lugar e tamanho da tela de
// carregamento do celular (a passagem não dá pulo) e ganha vida: uma luz atrás dele cresce enquanto aparece
// "inspira", diminui em "solta" e solta ondinhas; um brilho passa pelo ícone, o nome sobe letra por letra e,
// no fim, um portal redondo se abre a partir do Lumbi e mostra o app. Em dezembro neva e a logo é a de
// Natal; no resto do ano, luzinhas sobem devagar. Uma vez por abertura; tocar pula. Com "reduzir
// movimento" do aparelho, só aparece e some.
import { useEffect, useMemo, useState } from 'react';
import iconNormal from '../assets/brand/lumbi-icon.webp';
import iconNatal from '../assets/brand/lumbi-icon-natal.webp';

// Em dezembro a abertura usa a logo de Natal e neva; a partir de 1º de janeiro volta sozinha ao normal.
const NATAL = new Date().getMonth() === 11;
const icon = NATAL ? iconNatal : iconNormal;
import { prefersReducedMotion } from '../lib/util';

let shown = false;
let gone = false;
const NAME = 'Lumbi';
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
    const t = stage === 'on' ? setTimeout(() => setStage('out'), calm ? 700 : 2750) : setTimeout(() => setStage('off'), calm ? 300 : 900);
    return () => clearTimeout(t);
  }, [stage]);
  useEffect(() => {
    if (stage === 'on' || gone) return;
    gone = true;
    window.dispatchEvent(new Event('lumbi:splash-out'));
  }, [stage]);
  // flocos (dezembro) ou luzinhas: posição, tamanho e ritmo variados, sempre os mesmos
  const dots = useMemo(
    () =>
      Array.from({ length: NATAL ? 26 : 16 }, (_, i) => ({
        x: (i * 37 + 11) % 100,
        s: 3 + ((i * 7) % 5),
        d: 3.2 + ((i * 13) % 9) * 0.35,
        w: -((i * 29) % 40) / 10,
      })),
    [],
  );
  if (stage === 'off') return null;
  return (
    <div className={`splash ${NATAL ? 'is-natal' : ''} ${stage === 'out' ? 'is-out' : ''}`} onPointerDown={() => setStage('out')} aria-hidden="true">
      <div className="sp-bg">
        <div className="sp-sky">
          {dots.map((p, i) => (
            <i key={i} style={{ left: `${p.x}%`, width: p.s, height: p.s, animationDuration: `${p.d}s`, animationDelay: `${p.w}s` }} />
          ))}
        </div>
        <span className="sp-glow" />
        <p className="sp-name">
          {NAME.split('').map((ch, i) => (
            <span key={i} style={{ ['--i' as string]: i }}>
              {ch}
            </span>
          ))}
        </p>
        <p className="sp-line">
          <span className="sp-in">inspira…</span>
          <span className="sp-out">e solta</span>
          <span className="sp-tag">um dia de cada vez, juntinhos</span>
        </p>
      </div>
      <div className="sp-mark">
        <span className="sp-ripple" />
        <span className="sp-ripple is-2" />
        <span className="sp-icon">
          <img src={icon} alt="" draggable={false} />
        </span>
      </div>
    </div>
  );
}
