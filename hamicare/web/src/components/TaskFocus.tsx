// Tocar numa missão: a tela escurece, o cartão dela sobe um pouco e aparecem as ações
// Pular · Concluir · Adiar (com Editar e Excluir no topo). Desenho e ícones próprios do app.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Clock3, Pencil, SkipForward, Trash2, X } from 'lucide-react';
import { Glyph } from './art';
import { Seed } from './ui';
import { freqLabel } from '../screens/Activities';
import { prefersReducedMotion } from '../lib/util';
import { play } from '../lib/sound';
import { taskCoins } from '../lib/game';
import type { Task } from '../types';

const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';

export function TaskFocus({
  task,
  from,
  onClose,
  onDone,
  onSkip,
  onSnooze,
  onEdit,
  onDelete,
}: {
  task: Task;
  /** Onde a linha da missão estava na tela: o cartão sai dali. */
  from: DOMRect | null;
  onClose: () => void;
  onDone: (el: HTMLElement | null) => void;
  onSkip: () => void;
  onSnooze: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const card = useRef<HTMLDivElement>(null);
  const doneBtn = useRef<HTMLButtonElement>(null);
  const [top, setTop] = useState(() => place(from));
  const [confirm, setConfirm] = useState(false);
  const [leaving, setLeaving] = useState(false);

  // o cartão nasce exatamente em cima da linha e sobe para o lugar dele
  useLayoutEffect(() => {
    setTop(place(from));
    const el = card.current;
    if (!el || !from || prefersReducedMotion()) return;
    const r = el.getBoundingClientRect();
    const dy = from.top + from.height / 2 - (r.top + r.height / 2);
    el.animate([{ transform: `translateY(${dy}px) scale(${from.width / r.width})` }, { transform: 'none' }], { duration: 320, easing: EASE });
  }, [from]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const close = (then?: () => void) => {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(() => (then?.(), onClose()), prefersReducedMotion() ? 0 : 170);
  };

  return createPortal(
    <div className={`tf ${leaving ? 'is-leaving' : ''}`} role="dialog" aria-modal="true" aria-label={task.title}>
      <button className="tf-dim" aria-label="Fechar" onClick={() => close()} />
      <div className="tf-stack" style={{ top }}>
        <div className="tf-tools">
          {confirm ? (
            <>
              <span className="tf-ask">Excluir esta missão?</span>
              <button className="tf-tool is-danger" onClick={() => close(onDelete)}>
                Excluir
              </button>
              <button className="tf-tool" onClick={() => setConfirm(false)}>
                Cancelar
              </button>
            </>
          ) : (
            <>
              <button className="tf-tool" onClick={() => close(onEdit)}>
                <Pencil size={15} /> Editar
              </button>
              <button className="tf-tool is-icon" onClick={() => setConfirm(true)} aria-label="Excluir missão">
                <Trash2 size={16} />
              </button>
            </>
          )}
        </div>

        <div ref={card} className="tf-card">
          <span className="tf-reward">
            <Seed size={12} /> {taskCoins(task)}
          </span>
          <span className="tf-emoji" data-cat={task.cat} aria-hidden="true">
            <Glyph e={task.emoji} size={46} />
          </span>
          <h2 className="tf-title">{task.title}</h2>
          <p className="tf-meta">
            {[task.at, freqLabel(task.freq)].filter(Boolean).join(' · ')}
          </p>
        </div>

        <div className="tf-actions">
          <button className="tf-act" style={{ animationDelay: '60ms' }} onClick={() => (play('toque'), close(onSkip))}>
            <span className="tf-act-ico">
              <SkipForward size={22} strokeWidth={2.4} />
            </span>
            Pular
          </button>
          <button ref={doneBtn} className="tf-act is-main" style={{ animationDelay: '20ms' }} onClick={() => close(() => onDone(doneBtn.current))} data-sound="none">
            <span className="tf-act-ico">
              <Check size={34} strokeWidth={3.4} />
            </span>
            Concluir
          </button>
          <button className="tf-act" style={{ animationDelay: '100ms' }} onClick={() => (play('toque'), close(onSnooze))}>
            <span className="tf-act-ico">
              <Clock3 size={22} strokeWidth={2.4} />
            </span>
            Adiar 1 h
          </button>
        </div>

        <button className="tf-close" onClick={() => close()} aria-label="Fechar">
          <X size={20} strokeWidth={2.6} />
        </button>
      </div>
    </div>,
    document.body,
  );
}

/** Altura do bloco: perto de onde a missão estava, mas sempre inteiro na tela. */
function place(from: DOMRect | null) {
  const h = typeof window === 'undefined' ? 800 : window.innerHeight;
  const block = 450;
  const want = from ? from.top - 64 : h * 0.22;
  return Math.max(24, Math.min(want, h - block - 24));
}
