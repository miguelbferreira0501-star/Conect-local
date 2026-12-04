// O Lumbi sentadinho no Início, com vida: respira, abana o rabo devagar, pisca, olha para os lados,
// inclina a cabeça, fica curioso ("?") ou solta coraçõezinhos. Um gesto pequeno por vez, em intervalos
// variados (nada de robô). Quando a pessoa toca na tela, ele olha para o dedo. Ao abrir o app, ele "acorda": pisca devagar, olha em volta curioso e sorri.
import { useContext, useEffect, useRef, useState } from 'react';
import { DogPose } from './DogPose';
import { GrowthContext } from './Hamster';
import { useGaze } from './useGaze';
import type { Outfit } from '../types';

type Beat = 'glance-l' | 'glance-r' | 'tilt' | 'tilt-r' | 'wag' | 'think' | 'love' | 'up' | 'blink2' | 'hop' | 'sleepy';
const BEATS: [Beat, number][] = [['glance-l', 5], ['glance-r', 5], ['tilt', 3], ['tilt-r', 2], ['wag', 3], ['up', 2], ['blink2', 2.5], ['love', 1.1]];
const MS: Record<Beat, number> = { 'glance-l': 1600, 'glance-r': 1600, tilt: 1800, 'tilt-r': 1800, wag: 1400, up: 1400, blink2: 900, think: 2100, love: 2000, hop: 800, sleepy: 1700 };
/** Abertura (como um bichinho que acabou de acordar): pisca devagar, olha para um lado e outro, "?" e sorriso. */
const INTRO: Beat[] = ['sleepy', 'glance-l', 'glance-r', 'tilt-r'];
let introDone = false;
/** Sentadinho ele fica quietinho: só pisca. */
const STILL = true;

const pick = (): Beat => {
  let r = Math.random() * BEATS.reduce((n, [, w]) => n + w, 0);
  for (const [b, w] of BEATS) if ((r -= w) <= 0) return b;
  return 'glance-l';
};
const reduce = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** `width` é o tamanho adulto: ele cresce junto com o Lumbi em pé (filhote sentado também é pequenino). */
export function SitPet({ fur, outfit, width }: { fur: string; outfit?: Outfit; width: number }) {
  const k = Math.min(1, Math.max(0.4, useContext(GrowthContext)));
  const [beat, setBeat] = useState<Beat | null>(null);
  // olha para onde a pessoa toca
  const ref = useRef<HTMLSpanElement>(null);
  const looking = useGaze(ref, true);
  useEffect(() => {
    // parado: só pisca (sem gestos sozinho)
    if (STILL || reduce()) return;
    let id = 0;
    let last: Beat | null = null;
    // a abertura só conta como vista quando começa de verdade (no modo estrito o efeito roda duas vezes)
    const queue: Beat[] = introDone ? [] : [...INTRO];
    const step = (wait: number) => {
      id = window.setTimeout(() => {
        if (document.hidden) return step(2000);
        introDone = true;
        let b = queue.shift() ?? pick();
        if (!queue.length && b === last) b = pick();
        last = b;
        setBeat(b);
        id = window.setTimeout(() => {
          setBeat(null);
          step(queue.length ? 260 : 2200 + Math.random() * 3800);
        }, MS[b]);
      }, wait);
    };
    step(queue.length ? 500 : 1400);
    return () => clearTimeout(id);
  }, []);
  return (
    <span ref={ref} className={`sit-pet ll-on ${looking ? 'll-look' : beat ? `sp-${beat}` : ''}`}>
      <DogPose kind="senta" fur={fur} outfit={outfit} width={Math.round(width * k)} label="" />
      {beat === 'think' && !looking && <span className="ll-think sp-q">?</span>}
      {beat === 'love' && (
        <span className="ll-love">
          <i />
          <i />
        </span>
      )}
    </span>
  );
}
