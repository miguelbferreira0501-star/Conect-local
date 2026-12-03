// O Lumbi olha para onde a pessoa toca (como um bichinho de verdade acompanhando a sua mão): enquanto a pessoa
// mexe na tela, o rostinho e a cabeça viram para o dedo; um pouco depois ele volta ao jeito dele.
// Escreve a direção em --lx/--ly (de -1 a 1) no elemento e devolve `looking` para ligar a classe `ll-look`.
import { useEffect, useState, type RefObject } from 'react';

const reduceMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function useGaze(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  const [looking, setLooking] = useState(false);
  useEffect(() => {
    if (!enabled || reduceMotion()) return;
    let t = 0;
    const look = (e: PointerEvent) => {
      const el = ref.current;
      // com mouse, só segue quando o botão está apertado (no celular, todo toque conta)
      if (!el || (e.type === 'pointermove' && e.pointerType === 'mouse' && !e.buttons)) return;
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.32;
      const k = (v: number) => Math.max(-1, Math.min(1, v));
      el.style.setProperty('--lx', k((e.clientX - cx) / 170).toFixed(3));
      el.style.setProperty('--ly', k((e.clientY - cy) / 260).toFixed(3));
      setLooking(true);
      clearTimeout(t);
      t = window.setTimeout(() => setLooking(false), 1700);
    };
    window.addEventListener('pointerdown', look, { passive: true });
    window.addEventListener('pointermove', look, { passive: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener('pointerdown', look);
      window.removeEventListener('pointermove', look);
      setLooking(false);
    };
  }, [ref, enabled]);
  return looking;
}
