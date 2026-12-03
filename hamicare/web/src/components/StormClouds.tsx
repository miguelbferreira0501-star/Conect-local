// Nuvens de tempestade que fecham e abrem a tela (passagem da tela de boas-vindas para a história).
// Duas "frentes" de nuvem (de cima e de baixo), cada uma com 3 camadas de profundidade que andam em
// velocidades diferentes, relâmpago com dois clarões e trovão. Animado com GSAP (curvas de aceleração de
// animação de verdade: começa devagar, acelera e assenta).
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { play } from '../lib/sound';
import { prefersReducedMotion } from '../lib/util';

/** Borda "fofinha" de nuvem: um retângulo com bolotas ao longo da borda. */
function bank(edge: number, down: boolean, seed: number, r0: number) {
  const parts: string[] = [];
  const y0 = down ? -300 : edge;
  const y1 = down ? edge : 1144;
  parts.push(`M-40 ${y0} H430 V${y1} H-40Z`);
  let x = -40 + ((seed * 37) % 30);
  let i = 0;
  while (x < 440) {
    const r = r0 * (0.75 + (((seed + i) * 53) % 50) / 100);
    const cy = edge + (down ? -r * 0.15 : r * 0.15) + ((((seed + i) * 29) % 30) - 15);
    parts.push(`M${x - r} ${cy} a${r} ${r} 0 1 1 ${2 * r} 0 a${r} ${r} 0 1 1 ${-2 * r} 0Z`);
    x += r * 1.35;
    i++;
  }
  return parts.join(' ');
}

const TOP = [
  { edge: 430, r: 70, d: bank(430, true, 3, 70), c: '#1A1C45' },
  { edge: 380, r: 62, d: bank(380, true, 7, 62), c: '#262960' },
  { edge: 320, r: 54, d: bank(320, true, 11, 54), c: '#34357A' },
];
const BOTTOM = [
  { edge: 400, r: 72, d: bank(400, false, 5, 72), c: '#1A1C45' },
  { edge: 460, r: 64, d: bank(460, false, 9, 64), c: '#262960' },
  { edge: 530, r: 56, d: bank(530, false, 13, 56), c: '#34357A' },
];
/** Quanto cada camada precisa andar para ficar inteira fora da tela (em unidades do desenho). */
const offTop = (i: number) => -(TOP[i].edge + TOP[i].r * 1.4 + 30);
const offBot = (i: number) => 844 - BOTTOM[i].edge + BOTTOM[i].r * 1.4 + 30;

export function StormClouds({ mode, onDone }: { mode: 'fechar' | 'abrir'; onDone?: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const top = [...el.querySelectorAll<HTMLElement>('.sc-layer.is-top')];
    const bot = [...el.querySelectorAll<HTMLElement>('.sc-layer.is-bot')];
    // o desenho (390×844) cobre a tela inteira ("slice"): converte as distâncias para pixels da tela
    const k = Math.max(window.innerWidth / 390, window.innerHeight / 844);
    const flash = el.querySelector('.sc-flash');
    const shade = el.querySelector('.sc-shade');
    if (prefersReducedMotion()) {
      const t = setTimeout(() => done.current?.(), mode === 'fechar' ? 200 : 0);
      return () => clearTimeout(t);
    }
    const tl = gsap.timeline({ onComplete: () => done.current?.() });
    if (mode === 'fechar') {
      // cada camada começa logo fora da tela e entra rolando (um pouco de lado), as de trás primeiro
      gsap.set(top, { y: (i) => offTop(i) * k, x: (i) => (i % 2 ? 40 : -40) });
      gsap.set(bot, { y: (i) => offBot(i) * k, x: (i) => (i % 2 ? -40 : 40) });
      gsap.set(shade, { opacity: 0 });
      play('vento');
      tl.to(shade, { opacity: 0.55, duration: 0.9, ease: 'power1.in' }, 0)
        .to(top, { y: 0, x: 0, duration: 1, ease: 'power2.out', stagger: 0.11 }, 0)
        .to(bot, { y: 0, x: 0, duration: 1, ease: 'power2.out', stagger: 0.11 }, 0.04)
        // assenta com um "respiro" (as nuvens incham um pouquinho)
        .to([...top, ...bot], { scale: 1.03, duration: 0.25, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.95)
        .call(() => play('trovao'), [], 1.0)
        .to(flash, { opacity: 0.85, duration: 0.05 }, 1.02)
        .to(flash, { opacity: 0, duration: 0.12 }, 1.09)
        .to(flash, { opacity: 0.7, duration: 0.05 }, 1.24);
    } else {
      gsap.set([...top, ...bot], { y: 0, x: 0 });
      gsap.set(shade, { opacity: 0.55 });
      // as da frente saem primeiro e as de trás depois, e a câmera avança: parece que atravessa as nuvens
      gsap.set(flash, { opacity: 0.7 });
      tl.to(flash, { opacity: 0, duration: 0.35, ease: 'power2.out' }, 0)
        .to([...top].reverse(), { y: (i) => offTop(2 - i) * 1.05 * k, x: (i) => (i % 2 ? -30 : 30), duration: 1.15, ease: 'power2.in', stagger: 0.09 }, 0.08)
        .to([...bot].reverse(), { y: (i) => offBot(2 - i) * 1.05 * k, x: (i) => (i % 2 ? 30 : -30), duration: 1.15, ease: 'power2.in', stagger: 0.09 }, 0.1)
        .to(shade, { opacity: 0, duration: 0.9, ease: 'power1.out' }, 0.25)
        .fromTo(el, { scale: 1 }, { scale: 1.22, duration: 1.4, ease: 'power1.in' }, 0.1);
    }
    return () => {
      tl.kill();
    };
  }, [mode]);

  // direto no <body>: fica por cima de tudo, sem depender das camadas da tela de baixo
  return createPortal(
    <div ref={root} className={`sc ${mode === 'fechar' ? 'is-closing' : 'is-opening'}`} aria-hidden="true">
      <div className="sc-shade" />
      {/* cada camada é uma folha separada (movida pela placa de vídeo, fica lisinho no celular) */}
      {TOP.map((l, i) => (
        <div key={`t${i}`} className="sc-layer is-top">
          <svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">
            <path d={l.d} fill={l.c} />
          </svg>
        </div>
      ))}
      {BOTTOM.map((l, i) => (
        <div key={`b${i}`} className="sc-layer is-bot">
          <svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">
            <path d={l.d} fill={l.c} />
          </svg>
        </div>
      ))}
      <div className="sc-flash" />
    </div>,
    document.body,
  );
}
