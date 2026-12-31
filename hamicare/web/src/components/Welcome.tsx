// Primeira tela do app, bem simples: o Lumbi sorrindo como se segurasse o celular para uma foto, o título e o botão.
// Em "Começar", nuvens de tempestade fecham a tela com relâmpago e a história começa.
import { useEffect, useRef, useState } from 'react';
import { StormClouds } from './StormClouds';
import { afterSplash } from './Splash';
import { openLegal } from './Legal';
import { play, unlockSound } from '../lib/sound';
import { prefersReducedMotion } from '../lib/util';
import lumbiSelfie from '../assets/onboarding/lumbi-selfie.webp';

export function Welcome({ onStart, onLogin }: { onStart: () => void; onLogin?: () => void }) {
  const foto = useRef<HTMLImageElement>(null);
  const [leaving, setLeaving] = useState(false);

  // ele chega pelo lado do braço quando a abertura da marca sai da frente
  useEffect(() => {
    const el = foto.current;
    if (!el || prefersReducedMotion()) return;
    const anim = el.animate([{ transform: 'translate(16%, 34%) rotate(9deg)' }, { transform: 'none' }], { duration: 760, easing: 'cubic-bezier(0.22, 1.25, 0.36, 1)', fill: 'backwards' });
    anim.pause();
    const stop = afterSplash(() => anim.play());
    return () => {
      stop();
      anim.cancel();
    };
  }, []);

  const start = () => {
    if (leaving) return;
    unlockSound();
    play('toque');
    setLeaving(true);
  };

  return (
    <div className="wl" role="dialog" aria-modal="true" aria-label="Boas-vindas ao Lumbi">
      <div className="wl-foto" aria-hidden="true">
        <div className="wl-lumbi">
          <img ref={foto} src={lumbiSelfie} alt="" draggable={false} />
        </div>
      </div>
      <h1 className="wl-title">Cuide do Lumbi e de você, um passinho por dia.</h1>
      <div className="wl-actions">
        <button className="wl-start" onClick={start} disabled={leaving}>
          Começar
        </button>
        {onLogin && (
          <button className="wl-login" onClick={onLogin} disabled={leaving}>
            Já tem uma conta? <b>Entrar</b>
          </button>
        )}
        <p className="wl-legal">
          Ao continuar, você concorda com os <button onClick={() => openLegal('termos')}>Termos de uso</button> e a <button onClick={() => openLegal('privacidade')}>Política de privacidade</button>.
        </p>
      </div>
      {leaving && <StormClouds mode="fechar" onDone={onStart} />}
    </div>
  );
}
