// Abertura do app: a carinha da marca (o ícone do Lumbi de fone) cai na tela com um pulinho, as ondinhas do
// fone balançam, o nome "Lumbi" sobe letra por letra, brilhinhos piscam e tudo some suave, mostrando o app.
// Continua o verde da tela de carregamento do celular, para a passagem não dar "pulo". Uma vez por abertura;
// tocar pula. Com "reduzir movimento" do aparelho, só aparece e some.
import { useEffect, useState } from 'react';
import icon from '../assets/brand/lumbi-icon.webp';
import { prefersReducedMotion } from '../lib/util';

let shown = false;
let gone = false;
const NAME = 'Lumbi';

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
  const [stage, setStage] = useState<'on' | 'out' | 'off'>(() => (shown ? 'off' : 'on'));
  useEffect(() => {
    if (stage === 'off') return;
    shown = true;
    const calm = prefersReducedMotion();
    const a = setTimeout(() => setStage('out'), calm ? 700 : 1900);
    const b = setTimeout(() => setStage('off'), calm ? 1000 : 2350);
    return () => (clearTimeout(a), clearTimeout(b));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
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
