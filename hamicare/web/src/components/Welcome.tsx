// Primeira tela do app: o Lumbi dorme dentro de uma bolha, a bolha balança, estoura soltando confete e
// ele pula para fora (achata e estica, como em desenho animado). Depois sobem o título e o botão.
// Em "Começar", nuvens de tempestade fecham a tela com relâmpago e a história começa.
// Animação feita com GSAP (linha do tempo com curvas de aceleração) + confete com física num <canvas>.
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Hamster, PetMotion } from './Hamster';
import { StormClouds } from './StormClouds';
import { confetti } from '../lib/particles';
import { play, unlockSound } from '../lib/sound';
import { prefersReducedMotion } from '../lib/util';
import type { PetMood } from '../types';

const NO_OUTFIT = { chapeu: null, oculos: null, roupa: null, acessorio: null, efeito: null };
const TITLE = ['Cuide', 'do', 'Lumbi', 'e', 'de', 'você,', 'um', 'passinho', 'por', 'dia.'];

export function Welcome({ fur, onStart, onLogin }: { fur: string; onStart: () => void; onLogin?: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fx = useRef<ReturnType<typeof confetti> | null>(null);
  const [mood, setMood] = useState<PetMood>('dormindo');
  const [leaving, setLeaving] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const fxi = confetti(cv);
    fx.current = fxi;
    const q = gsap.utils.selector(el);
    if (prefersReducedMotion()) {
      setMood('feliz');
      setReady(true);
      gsap.set(q('.wl-bubble'), { opacity: 0 });
      return () => fxi.stop();
    }
    const center = () => {
      const r = q('.wl-pet')[0].getBoundingClientRect();
      const c = cv.getBoundingClientRect();
      return { x: r.left + r.width / 2 - c.left, y: r.top + r.height * 0.55 - c.top };
    };
    const tl = gsap.timeline({ delay: 0.25 });
    gsap.set(q('.wl-word'), { opacity: 0, y: 26, rotationX: -70, transformOrigin: '50% 100%' });
    gsap.set(q('.wl-actions'), { opacity: 0, y: 70 });
    gsap.set(q('.wl-pet'), { scale: 0.56, transformOrigin: '50% 85%' });
    tl
      // a bolha aparece flutuando
      .fromTo(q('.wl-orb'), { scale: 0, rotation: -20 }, { scale: 1, rotation: 0, duration: 0.8, ease: 'back.out(2.2)' })
      .fromTo(q('.wl-orb'), { y: 30 }, { y: 0, duration: 1.2, ease: 'sine.out' }, 0)
      // balança: tem alguém aí dentro!
      .to(q('.wl-bubble'), { scaleX: 1.12, scaleY: 0.9, duration: 0.16, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 1.0)
      .to(q('.wl-bubble'), { scaleX: 0.9, scaleY: 1.1, duration: 0.13, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 1.35)
      .to(q('.wl-orb'), { rotation: 6, duration: 0.08, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 1.62)
      .call(() => setMood('surpreso'), [], 1.55)
      // estica antes de estourar (antecipação)
      .to(q('.wl-bubble'), { scaleX: 1.22, scaleY: 0.84, duration: 0.18, ease: 'power2.in' }, 2.1)
      .call(
        () => {
          const c = center();
          fxi.burst(c.x, c.y, 170, 1);
          play('estouro');
          setMood('animado');
        },
        [],
        2.28,
      )
      .to(q('.wl-bubble'), { scale: 1.5, opacity: 0, duration: 0.14, ease: 'power1.out' }, 2.28)
      .fromTo(q('.wl-ring'), { scale: 0.5, opacity: 0.9 }, { scale: 2.6, opacity: 0, duration: 0.6, ease: 'power2.out', immediateRender: false }, 2.28)
      .fromTo(q('.wl-drop'), { x: 0, y: 0, opacity: 1, scale: 1 }, { x: (i) => Math.cos(i * 0.785) * 120, y: (i) => Math.sin(i * 0.785) * 120, opacity: 0, scale: 0.3, duration: 0.5, ease: 'power2.out', immediateRender: false }, 2.28)
      // o Lumbi pula para fora: estica subindo, achata ao cair, assenta balançando
      .to(q('.wl-pet'), { scaleX: 0.82, scaleY: 1.22, y: -70, duration: 0.3, ease: 'power2.out' }, 2.3)
      .to(q('.wl-pet'), { scaleX: 1, scaleY: 1, duration: 0.18, ease: 'sine.inOut' }, 2.6)
      .to(q('.wl-pet'), { y: 0, duration: 0.3, ease: 'power2.in' }, 2.6)
      .to(q('.wl-pet'), { scaleX: 1.2, scaleY: 0.8, duration: 0.09, ease: 'power1.out' }, 2.9)
      .to(q('.wl-pet'), { scaleX: 1, scaleY: 1, duration: 0.9, ease: 'elastic.out(1.1, 0.35)' }, 2.99)
      .to(q('.wl-shadow'), { scaleX: 0.55, opacity: 0.12, duration: 0.3, ease: 'power2.out' }, 2.3)
      .to(q('.wl-shadow'), { scaleX: 1.15, opacity: 0.3, duration: 0.3, ease: 'power2.in' }, 2.6)
      .to(q('.wl-shadow'), { scaleX: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' }, 2.95)
      .call(() => setMood('feliz'), [], 3.6)
      // título palavra por palavra e o botão subindo
      .to(q('.wl-word'), { opacity: 1, y: 0, rotationX: 0, duration: 0.55, ease: 'back.out(2)', stagger: 0.05 }, 2.7)
      .to(q('.wl-actions'), { opacity: 1, y: 0, duration: 0.7, ease: 'back.out(1.6)' }, 3.2)
      .call(() => (fxi.rain(2600), setReady(true)), [], 3.0);
    return () => {
      tl.kill();
      fxi.stop();
    };
  }, []);

  const tapPet = () => {
    if (!ready || leaving) return;
    const el = root.current!;
    const pet = el.querySelector('.wl-pet');
    gsap.timeline()
      .to(pet, { scaleX: 1.15, scaleY: 0.86, duration: 0.1, ease: 'power1.out' })
      .to(pet, { scaleX: 0.9, scaleY: 1.12, y: -46, duration: 0.24, ease: 'power2.out' })
      .to(pet, { scaleX: 1, scaleY: 1, y: 0, duration: 0.26, ease: 'power2.in' })
      .to(pet, { scaleX: 1.12, scaleY: 0.9, duration: 0.08 })
      .to(pet, { scaleX: 1, scaleY: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const r = (pet as Element).getBoundingClientRect();
    fx.current?.burst(r.left + r.width / 2, r.top + r.height * 0.4, 40, 0.6);
    play('latido');
    setMood('risada');
    setTimeout(() => setMood('feliz'), 1100);
  };

  const start = () => {
    if (leaving) return;
    unlockSound();
    play('toque');
    setLeaving(true);
  };

  return (
    <div ref={root} className={`wl ${leaving ? 'is-leaving' : ''}`} role="dialog" aria-modal="true" aria-label="Boas-vindas ao Lumbi">
      <div className="wl-rays" aria-hidden="true" />
      <div className="wl-hills" aria-hidden="true">
        <span className="wl-cloud is-a" />
        <span className="wl-cloud is-b" />
        <span className="wl-cloud is-c" />
      </div>
      <div className="wl-stage">
        <div className="wl-orb">
          <span className="wl-shadow" aria-hidden="true" />
          <button className="wl-pet" onClick={tapPet} aria-label="Fazer carinho no Lumbi" tabIndex={ready ? 0 : -1}>
            <PetMotion.Provider value={true}>
              <Hamster fur={fur} size={190} mood={mood} outfit={NO_OUTFIT} grams={90} growth={0.85} idle label="" />
            </PetMotion.Provider>
          </button>
          <span className="wl-bubble" aria-hidden="true">
            <i className="wl-shine" />
          </span>
          <span className="wl-ring" aria-hidden="true" />
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} className="wl-drop" aria-hidden="true" />
          ))}
        </div>
      </div>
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
      <canvas ref={canvas} className="wl-fx" aria-hidden="true" />
      {leaving && <StormClouds mode="fechar" onDone={onStart} />}
    </div>
  );
}
