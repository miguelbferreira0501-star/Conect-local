// Menu do Crescer: abre ao tocar em "Crescer" na barra de abas, por cima da tela atual.
// Cartões coloridos como as portas da Loja: borda branca, base alta e o Lumbi vestido para cada assunto; sem emoji.
import { useEffect, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Lock } from 'lucide-react';
import { useApp } from '../lib/store';
import { openUi, requestGrow, type GrowAction } from '../lib/bus';
import { canSeeMove, moveUnlocked } from '../screens/Grow';
import { requestTool } from '../screens/Wellbeing';
import { play } from '../lib/sound';
import { CRESCER, CrescerArte, type CrescerId } from './CrescerArte';

type Dest = 'atividades' | 'bem-estar';
type Item = { id: CrescerId; label: string; desc: string; locked?: boolean; act: () => void };

export function GrowMenu({ open, onClose, onGo }: { open: boolean; onClose: () => void; onGo: (t: Dest) => void }) {
  const s = useApp();
  const [bar, setBar] = useState(72);

  // O painel fica logo acima da barra de abas, que continua visível.
  useLayoutEffect(() => {
    if (!open) return;
    const nav = document.querySelector<HTMLElement>('.tabbar');
    if (nav) setBar(nav.offsetHeight);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  // As telas do Crescer abrem por cima da tela atual: ao voltar, a pessoa continua onde estava.
  const open_ = (a: GrowAction) => () => {
    onClose();
    requestGrow(a);
  };
  const kid = !canSeeMove(s);
  const items: Item[] = [
    { id: 'missoes', label: 'Missões', desc: 'Seus hábitos de hoje', act: () => (onClose(), onGo('atividades')) },
    { id: 'rotinas', label: 'Rotinas', desc: 'Manhã, noite e pausas', act: open_('rotinas') },
    kid
      ? { id: 'diario', label: 'Diário', desc: 'Como foi o dia', act: () => (onClose(), requestTool('diario'), onGo('bem-estar')) }
      : { id: 'mexer', label: 'Mexer o corpo', desc: 'Treino leve com a câmera', locked: !moveUnlocked(s), act: open_('mexer') },
    { id: 'testes', label: 'Testes', desc: 'Como você anda', act: open_('testes') },
    { id: 'planejar', label: 'Planejar', desc: 'Organize a semana', act: open_('planejar') },
    { id: 'evolucao', label: 'Evolução', desc: 'Seu progresso', act: () => (onClose(), openUi('evolucao')) },
  ];

  return createPortal(
    <>
      <button className="gm-dim" aria-label="Fechar o menu do Crescer" onClick={onClose} style={{ bottom: bar }} />
      <section className="gm" role="dialog" aria-label="Crescer" style={{ bottom: bar }}>
        <span className="gm-grab" aria-hidden="true" />
        <header className="gm-head">
          <h2>Crescer</h2>
          <p>Hábitos, rotina e o seu progresso</p>
        </header>
        <div className="gm-grid">
          {items.map((it, i) => (
            <button
              key={it.id}
              className="gm-tile"
              style={{ background: CRESCER[it.id].cor, ['--borda' as string]: CRESCER[it.id].borda, animationDelay: `${30 + i * 25}ms` }}
              onClick={() => {
                play('toque');
                it.act();
              }}
            >
              <span className="gm-text">
                <span className="gm-label">{it.label}</span>
                <span className="gm-desc">{it.desc}</span>
                {it.locked && (
                  <span className="gm-plus">
                    <Lock size={9} strokeWidth={3} /> Plus
                  </span>
                )}
              </span>
              <CrescerArte id={it.id} fur={s.pet.fur} />
            </button>
          ))}
        </div>
      </section>
    </>,
    document.body,
  );
}
