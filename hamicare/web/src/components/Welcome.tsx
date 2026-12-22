// Primeira tela do app: uma manhã calma. O vídeo mostra o Lumbi dormindo na poltrona, enroladinho na manta,
// acordando, bocejando, se espreguiçando e se ajeitando de novo, sorrindo. Depois sobem o título (palavra por palavra) e o botão.
// Em "Começar", nuvens de tempestade fecham a tela com relâmpago e a história começa.
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { StormClouds } from './StormClouds';
import { afterSplash } from './Splash';
import { play, unlockSound } from '../lib/sound';
import { prefersReducedMotion } from '../lib/util';
import manhaMp4 from '../assets/abertura/manha.mp4';
import manhaIni from '../assets/abertura/manha-ini.webp';
import manhaFim from '../assets/abertura/manha-fim.webp';

const TITLE = ['Cuide', 'do', 'Lumbi', 'e', 'de', 'você,', 'um', 'passinho', 'por', 'dia.'];

export function Welcome({ onStart, onLogin }: { fur?: string; onStart: () => void; onLogin?: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState(false);
  const still = prefersReducedMotion();

  const film = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || still) return;
    const q = gsap.utils.selector(el);
    gsap.set(q('.wl-word'), { opacity: 0, y: 18, filter: 'blur(4px)' });
    gsap.set(q('.wl-actions'), { opacity: 0, y: 40 });
    let tl: gsap.core.Timeline | null = null;
    // o vídeo só começa quando a abertura da marca sai (ele ainda está dormindo na primeira imagem)
    const stop = afterSplash(() => {
      film.current?.play().catch(() => undefined);
      // o texto sobe depois do bocejo, enquanto ele se espreguiça (o vídeo tem 5 s)
      tl = gsap.timeline({ delay: 3.2 });
      tl.to(q('.wl-word'), { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.7, ease: 'power3.out', stagger: 0.06 })
        .to(q('.wl-actions'), { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.35');
    });
    return () => {
      stop();
      tl?.kill();
    };
  }, [still]);

  const start = () => {
    if (leaving) return;
    unlockSound();
    play('toque');
    setLeaving(true);
  };

  return (
    <div ref={root} className={`wl ${leaving ? 'is-leaving' : ''}`} role="dialog" aria-modal="true" aria-label="Boas-vindas ao Lumbi">
      <div className="wl-film" aria-hidden="true">
        {still ? (
          <img src={manhaFim} alt="" draggable={false} />
        ) : (
          <video ref={film} src={manhaMp4} poster={manhaIni} muted playsInline preload="auto" disablePictureInPicture />
        )}
      </div>
      <div className="wl-stage" />
      <h1 className="wl-title">
        {TITLE.map((w, i) => (
          <span key={i} className={`wl-word ${w === 'Lumbi' ? 'is-name' : ''}`}>
            {w}{' '}
          </span>
        ))}
      </h1>
      <div className="wl-actions">
        <button className="wl-start" onClick={start} disabled={leaving}>
          Começar
        </button>
        {onLogin && (
          <button className="wl-login" onClick={onLogin} disabled={leaving}>
            Já tem uma conta? <b>Entrar</b>
          </button>
        )}
      </div>
      {leaving && <StormClouds mode="fechar" onDone={onStart} />}
    </div>
  );
}
