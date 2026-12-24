// Uma missão do dia com o botão de concluir "fofo" e o selo de calorias.
import { play } from '../lib/sound';
import { useCallback, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { Check, Pencil } from 'lucide-react';
import { KcalChip } from './Journey';
import { Seed } from './ui';
import { prefersReducedMotion } from '../lib/util';
import { burstConfetti } from '../lib/confetti';
import { taskCoins } from '../lib/game';
import type { Direction, Task } from '../types';
import { Glyph } from './art';

export function TaskRow({ task, done, kcal, dir, sub, onToggle, onEdit, onOpen, onGrip, className = '', quiet }: {
  task: Task;
  done: boolean;
  kcal: number;
  dir: Direction;
  sub?: string;
  onToggle: (el: HTMLElement) => void;
  onEdit?: () => void;
  /** Tocar na missão (fora do botão de concluir) abre o cartão com Pular · Concluir · Adiar. */
  onOpen?: (rect: DOMRect) => void;
  /** Alça de três pontinhos: segurar e arrastar muda a missão de lugar. */
  onGrip?: (e: RPointerEvent<HTMLElement>) => void;
  className?: string;
  /** Sem animação nem confete (no Início a tarefa sai na hora). */
  quiet?: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <li className={`task ${className}`} data-done={done} data-id={task.id}>
      {onGrip && (
        <span className="task-grip" onPointerDown={onGrip} role="button" aria-label={`Arrastar para mudar de lugar: ${task.title}`}>
          <i />
          <i />
          <i />
        </span>
      )}
      {onOpen && (
        <button
          className="task-open"
          aria-label={`Opções: ${task.title}`}
          onClick={(e) => {
            play('toque');
            onOpen((e.currentTarget.parentElement ?? e.currentTarget).getBoundingClientRect());
          }}
        />
      )}
      <span className="task-emoji" data-cat={task.cat} aria-hidden="true">
        <Glyph e={task.emoji} size={40} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="task-title block text-[15.5px] font-bold leading-snug">{task.title}</span>
        {(sub || kcal > 0) && (
          <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[12px] font-bold text-muted">
            {sub && <span>{sub}</span>}
            <KcalChip kcal={kcal} dir={dir} small />
          </span>
        )}
      </span>
      {onEdit && (
        <button className="icon-btn !h-9 !w-9" onClick={onEdit} aria-label={`Editar: ${task.title}`}>
          <Pencil size={15} />
        </button>
      )}
      <span className="task-coin" aria-label={`Vale ${taskCoins(task)} lumis`}>
        <Seed size={15} />
        {taskCoins(task)}
      </span>
      <button
        ref={ref}
        className="check3d"
        aria-pressed={done}
        aria-label={done ? `Desfazer: ${task.title}` : `Concluir: ${task.title}`}
        data-sound="none"
        onClick={() => {
          play(done ? 'desfazer' : 'acerto');
          if (!quiet && !done && ref.current && !prefersReducedMotion()) {
            ref.current.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25) rotate(-8deg)' }, { transform: 'scale(0.92)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(0.23,1,0.32,1)' });
          }
          // Confete a cada missão concluída.
          if (!quiet && !done) burstConfetti(ref.current);
          onToggle(ref.current!);
        }}
      >
        <Check size={22} strokeWidth={3.4} />
      </button>
    </li>
  );
}

/** Carimbo rápido ao concluir no Início: o botão vira "feito", dá um estalinho e sobe "+N" lumis.
 *  Fica numa camada por cima da tela, então a tarefa continua saindo da lista na hora. */
export function useDonePop() {
  const [pops, setPops] = useState<{ id: number; x: number; y: number; n: number; paw: number }[]>([]);
  /** `paw`: patinhas da Copa dos Lumbis que a missão rendeu (0 = não mostra). */
  const pop = useCallback((el: Element | null, n: number, paw = 0) => {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setPops((p) => [...p, { id, x: r.left + r.width / 2, y: r.top + r.height / 2, n, paw }]);
    setTimeout(() => setPops((p) => p.filter((x) => x.id !== id)), paw ? 1500 : 1100);
  }, []);
  const layer = (
    <div className="pointer-events-none fixed inset-0 z-[60]" aria-hidden="true">
      {pops.map((p) => (
        <span key={p.id} className="done-pop" style={{ left: p.x, top: p.y }}>
          <span className="done-ring" />
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="done-dot" style={{ ['--a' as string]: `${i * 60 + 30}deg` }} />
          ))}
          <span className="done-check">
            <Check size={22} strokeWidth={3.4} />
          </span>
          {p.n > 0 && (
            <span className="done-gain">
              <Seed size={13} /> +{p.n}
            </span>
          )}
          {p.paw > 0 && <span className="done-paw">🐾 +{p.paw} na Copa</span>}
        </span>
      ))}
    </div>
  );
  return { pop, layer };
}
