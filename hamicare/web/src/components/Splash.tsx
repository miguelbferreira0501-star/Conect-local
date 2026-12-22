// Abertura do app: a carinha da marca (o ícone do Lumbi de fone) cai na tela com um pulinho, as ondinhas do
// fone balançam, o nome "Lumbi" sobe letra por letra, brilhinhos piscam e tudo some suave, mostrando o app.
// Continua o verde da tela de carregamento do celular, para a passagem não dar "pulo". Uma vez por abertura;
// tocar pula. Com "reduzir movimento" do aparelho, só aparece e some.
import { useEffect, useState } from 'react';
import iconNormal from '../assets/brand/lumbi-icon.webp';
import iconNatal from '../assets/brand/lumbi-icon-natal.webp';

// Em dezembro a abertura usa a logo de Natal; a partir de 1º de janeiro volta sozinha para a normal.
const icon = new Date().getMonth() === 11 ? iconNatal : iconNormal;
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
  const safety = window.setTimeout(on, 3200);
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
    const t = stage === 'on' ? setTimeout(() => setStage('out'), calm ? 700 : 1900) : setTimeout(() => setStage('off'), calm ? 300 : 450);
    return () => clearTimeout(t);
  }, [stage]);
  useEffect(() => {
    if (stage === 'on' || gone) return;
    gone = true;
    window.dispatchEvent(new Event('lumbi:splash-out'));
  }, [stage]);
  if (stage === 'off') return null;
  return (
    <div className={`splash ${stage === 'out' ? 'is-out' : ''}`} onPointerDown={() => setStage('out')} aria-hidden="true">
      <span className="splash-cloud is-a" />
      <span className="splash-cloud is-b" />
      <span className="splash-cloud is-c" />
      <div className="splash-mark">
        <span className="splash-ring" />
        <img className="splash-icon" src={icon} alt="" draggable={false} />
        <span className="splash-wave is-1" />
        <span className="splash-wave is-2" />
        {[0, 1, 2, 3].map((i) => (
          <i key={i} className="splash-star" style={{ ['--i' as string]: i }} />
        ))}
      </div>
      <p className="splash-name">
        {NAME.split('').map((ch, i) => (
          <span key={i} style={{ ['--i' as string]: i }}>
            {ch}
          </span>
        ))}
      </p>
      <p className="splash-tag">um dia de cada vez, juntinhos</p>
    </div>
  );
}
