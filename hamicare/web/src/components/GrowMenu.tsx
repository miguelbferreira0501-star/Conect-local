// Menu do Crescer: abre ao tocar em "Crescer" na barra de abas, por cima da tela atual.
// Ilustrações desenhadas aqui mesmo (sem emoji), no traço dos ícones da barra.
import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Lock } from 'lucide-react';
import { useApp } from '../lib/store';
import { openUi, requestGrow, type GrowAction } from '../lib/bus';
import { canSeeMove, moveUnlocked } from '../screens/Grow';
import { requestTool } from '../screens/Wellbeing';
import { play } from '../lib/sound';

type Dest = 'atividades' | 'bem-estar';
type Item = { id: string; label: string; art: ReactNode; locked?: boolean; act: () => void };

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
    kid
      ? { id: 'diario', label: 'Diário', art: <DiaryArt />, act: () => (onClose(), requestTool('diario'), onGo('bem-estar')) }
      : { id: 'mexer', label: 'Mexer o corpo', art: <SneakerArt />, locked: !moveUnlocked(s), act: open_('mexer') },
    { id: 'missoes', label: 'Missões', art: <ClipboardArt />, act: () => (onClose(), onGo('atividades')) },
    { id: 'rotinas', label: 'Rotinas', art: <CalendarArt />, act: open_('rotinas') },
    { id: 'testes', label: 'Testes', art: <PuzzleArt />, act: open_('testes') },
    { id: 'planejar', label: 'Planejar', art: <MapArt />, act: open_('planejar') },
    { id: 'evolucao', label: 'Evolução', art: <StepsArt />, act: () => (onClose(), openUi('evolucao')) },
  ];

  return createPortal(
    <>
      <button className="gm-dim" aria-label="Fechar o menu do Crescer" onClick={onClose} style={{ bottom: bar }} />
      <section className="gm" role="dialog" aria-label="Crescer" style={{ bottom: bar }}>
        <div className="gm-badge" aria-hidden="true">
          <SproutArt />
        </div>
        <h2 className="gm-title">
          <span>Crescer</span>
        </h2>
        <div className="gm-grid">
          {items.map((it, i) => (
            <button
              key={it.id}
              className="gm-tile"
              style={{ animationDelay: `${40 + i * 30}ms` }}
              onClick={() => {
                play('toque');
                it.act();
              }}
            >
              <span className="gm-art">{it.art}</span>
              <span className="gm-label">{it.label}</span>
              {it.locked && (
                <span className="gm-plus">
                  <Lock size={11} strokeWidth={3} /> Plus
                </span>
              )}
            </button>
          ))}
        </div>
      </section>
    </>,
    document.body,
  );
}

// ---------- Ilustrações (64×64) ----------

const OUT = { strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 64 64" width="50" height="50" aria-hidden="true">
      {children}
    </svg>
  );
}

/** Broto no vaso: o selo do topo. */
function SproutArt() {
  return (
    <svg viewBox="0 0 64 64" width="50" height="50" aria-hidden="true">
      <path d="M32 34 C32 24 25 17 14 17 C14 28 21 34 32 34 Z" fill="#8EDB86" stroke="#3E9B4F" strokeWidth="2.5" {...OUT} />
      <path d="M32 30 C32 20 39 12 51 12 C51 24 43 30 32 30 Z" fill="#6FCB72" stroke="#3E9B4F" strokeWidth="2.5" {...OUT} />
      <path d="M32 44 V27" stroke="#3E9B4F" strokeWidth="3" {...OUT} />
      <path d="M17 40 H47 L43 58 H21 Z" fill="#F08A5D" stroke="#C25E35" strokeWidth="2.5" {...OUT} />
      <rect x="14" y="37" width="36" height="8" rx="4" fill="#FFA97E" stroke="#C25E35" strokeWidth="2.5" />
      <path d="M24 50 h6" stroke="#FFD0B8" strokeWidth="3" {...OUT} />
    </svg>
  );
}

/** Tênis: Mexer o corpo. */
function SneakerArt() {
  return (
    <Svg>
      <g transform="translate(-5 -6) scale(1.12)">
      <path d="M8 44 C8 33 12 25 19 22 L27 20 C29 27 36 30 44 31 L52 33 C57 34 59 38 59 43 V45 H8 Z" fill="#FF7E9D" stroke="#D2506F" strokeWidth="2.5" {...OUT} />
      <path d="M19 22 C22 29 30 33 40 34" stroke="#FFC1D0" strokeWidth="3" fill="none" {...OUT} />
      <path d="M25 25 l4 -3 M29 28 l4 -3 M33 30 l4 -3" stroke="#FFFFFF" strokeWidth="2.6" {...OUT} />
      <rect x="6" y="43" width="55" height="9" rx="4.5" fill="#FFFFFF" stroke="#B9AFCB" strokeWidth="2.5" />
      <path d="M12 47.5 h8 M25 47.5 h8 M38 47.5 h8" stroke="#E4DDF3" strokeWidth="2.4" {...OUT} />
      <circle cx="13" cy="35" r="3" fill="#FFE07A" stroke="#D9A93A" strokeWidth="2" />
      </g>
    </Svg>
  );
}

/** Prancheta com tarefas feitas: Missões. */
function ClipboardArt() {
  return (
    <Svg>
      <rect x="12" y="10" width="40" height="48" rx="8" fill="#7BD389" stroke="#3FA45E" strokeWidth="2.5" />
      <rect x="17" y="17" width="30" height="36" rx="4" fill="#FFFFFF" />
      <rect x="23" y="6" width="18" height="9" rx="4.5" fill="#FFE07A" stroke="#D9A93A" strokeWidth="2.5" />
      <path d="M21 27 l3 3 l5 -6" stroke="#3FA45E" strokeWidth="3" fill="none" {...OUT} />
      <path d="M33 27 h9" stroke="#C9C1DA" strokeWidth="3" {...OUT} />
      <path d="M21 39 l3 3 l5 -6" stroke="#3FA45E" strokeWidth="3" fill="none" {...OUT} />
      <path d="M33 39 h9" stroke="#C9C1DA" strokeWidth="3" {...OUT} />
    </Svg>
  );
}

/** Calendário com coração: Rotinas. */
function CalendarArt() {
  return (
    <Svg>
      <rect x="9" y="13" width="46" height="44" rx="9" fill="#FFFFFF" stroke="#8E7FD6" strokeWidth="2.5" />
      <path d="M9 22 a9 9 0 0 1 9 -9 h28 a9 9 0 0 1 9 9 v4 H9 Z" fill="#9B8AF0" stroke="#8E7FD6" strokeWidth="2.5" {...OUT} />
      <rect x="19" y="7" width="6" height="12" rx="3" fill="#FFFFFF" stroke="#6E5FC0" strokeWidth="2.2" />
      <rect x="39" y="7" width="6" height="12" rx="3" fill="#FFFFFF" stroke="#6E5FC0" strokeWidth="2.2" />
      <circle cx="19" cy="35" r="2.6" fill="#D8D0F2" />
      <circle cx="32" cy="35" r="2.6" fill="#D8D0F2" />
      <circle cx="19" cy="46" r="2.6" fill="#D8D0F2" />
      <path d="M45 50 C38 45 37 41 39.5 38.5 C41.5 36.5 44 37.5 45 39.5 C46 37.5 48.5 36.5 50.5 38.5 C53 41 52 45 45 50 Z" fill="#FF7E9D" stroke="#D2506F" strokeWidth="2" {...OUT} />
    </Svg>
  );
}

/** Peça de quebra-cabeça: Testes. */
function PuzzleArt() {
  return (
    <Svg>
      <path
        d="M12 20 a6 6 0 0 1 6 -6 h8 a6 6 0 1 1 12 0 h8 a6 6 0 0 1 6 6 v8 a6 6 0 1 0 0 12 v8 a6 6 0 0 1 -6 6 h-28 a6 6 0 0 1 -6 -6 v-8 a6 6 0 1 1 0 -12 Z"
        fill="#5EC8E5"
        stroke="#2E97B6"
        strokeWidth="2.5"
        {...OUT}
      />
      <path d="M20 24 c3 -3 7 -3 9 -1" stroke="#B5ECF9" strokeWidth="3" fill="none" {...OUT} />
      <circle cx="40" cy="42" r="3" fill="#B5ECF9" />
    </Svg>
  );
}

/** Mapa dobrado com caminho e alfinete: Planejar. */
function MapArt() {
  return (
    <Svg>
      <path d="M7 16 L22 11 L42 17 L57 12 V49 L42 54 L22 48 L7 53 Z" fill="#FFE9A8" stroke="#D9A93A" strokeWidth="2.5" {...OUT} />
      <path d="M22 11 V48 M42 17 V54" stroke="#D9A93A" strokeWidth="2.2" />
      <path d="M22 11 L42 17 V54 L22 48 Z" fill="#FFDB7A" />
      <path d="M13 42 C18 36 24 40 29 34 S38 27 43 30" stroke="#8E7FD6" strokeWidth="2.6" strokeDasharray="1 5" fill="none" {...OUT} />
      <path d="M46 10 a7 7 0 0 1 7 7 c0 6 -7 13 -7 13 s-7 -7 -7 -13 a7 7 0 0 1 7 -7 Z" fill="#FF6F6F" stroke="#C94444" strokeWidth="2.2" {...OUT} />
      <circle cx="46" cy="17" r="2.6" fill="#FFFFFF" />
    </Svg>
  );
}

/** Degraus com estrela: Evolução. */
function StepsArt() {
  return (
    <Svg>
      <rect x="7" y="40" width="16" height="17" rx="3" fill="#B7A8FF" stroke="#7C68D8" strokeWidth="2.5" />
      <rect x="24" y="30" width="16" height="27" rx="3" fill="#9B8AF0" stroke="#7C68D8" strokeWidth="2.5" />
      <rect x="41" y="20" width="16" height="37" rx="3" fill="#7C68D8" stroke="#5E4BB8" strokeWidth="2.5" />
      <path
        d="M49 3 l3 6.2 l6.8 1 l-4.9 4.8 l1.2 6.8 l-6.1 -3.2 l-6.1 3.2 l1.2 -6.8 l-4.9 -4.8 l6.8 -1 Z"
        fill="#FFD54F"
        stroke="#D9A93A"
        strokeWidth="2"
        {...OUT}
      />
    </Svg>
  );
}

/** Caderno com coração: Diário (para quem não vê o contador). */
function DiaryArt() {
  return (
    <Svg>
      <rect x="13" y="8" width="40" height="50" rx="7" fill="#FF9DB5" stroke="#D2506F" strokeWidth="2.5" />
      <rect x="13" y="8" width="10" height="50" rx="5" fill="#F07796" stroke="#D2506F" strokeWidth="2.5" />
      <path d="M38 40 C29 34 28 28 31 25 C33.5 22.5 36.5 23.5 38 26 C39.5 23.5 42.5 22.5 45 25 C48 28 47 34 38 40 Z" fill="#FFFFFF" />
      <rect x="47" y="14" width="8" height="10" rx="2" fill="#FFE07A" stroke="#D9A93A" strokeWidth="2" />
    </Svg>
  );
}
