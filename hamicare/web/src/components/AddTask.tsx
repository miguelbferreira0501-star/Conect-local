// Nova meta: uma tela cor-de-rosa e limpa. Em cima, o Lumbi sentado na almofadinha falando com você;
// no meio, o cartão branco para escrever a meta (ícone, quando, horário e área); embaixo, ideias prontas
// da área escolhida, trocadas pela barrinha flutuante. Tocar numa ideia já coloca na lista.
import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarDays, Check, Clock, Plus, Repeat, Sparkles, X } from 'lucide-react';
import { Glyph } from './art';
import { Hamster } from './Hamster';
import { toast } from './ui';
import { LIBRARY, LIFE_AREAS, LIFE_ORDER, libById, type LifeArea } from '../data/tasks';
import { addLibraryTask, addTask, todayKey, useApp } from '../lib/store';
import { play } from '../lib/sound';

/** O que o Lumbi fala quando a tela abre (uma por vez, sorteada). */
const LINES = [
  'Metas pequenas também contam muito. Eu fico do seu lado!',
  'Um passinho de cada vez. A gente vai junto.',
  'O que faria o seu dia um pouquinho mais leve?',
  'Sem pressa: o importante é começar.',
];
/** Ícones para a meta escrita (tocar no quadradinho troca). */
const ICONS = ['⭐', '💧', '🌱', '📚', '🧘', '🚶', '🛁', '💛', '🌙', '🧹', '🎵', '☀️'];
const LEVEL: Record<1 | 2 | 3, string> = { 1: 'Leve, cabe num dia difícil', 2: 'Um passo do dia a dia', 3: 'Para os dias com energia' };

export function AddTaskSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useApp();
  const [title, setTitle] = useState('');
  const [icon, setIcon] = useState('⭐');
  const [pickIcon, setPickIcon] = useState(false);
  const [daily, setDaily] = useState(false);
  const [at, setAt] = useState('');
  const [area, setArea] = useState<LifeArea>('calma');
  const [added, setAdded] = useState<string[]>([]);
  const line = useMemo(() => LINES[Math.floor(Math.random() * LINES.length)], [open]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!open) return null;
  const have = new Set(s.tasks.map((t) => t.id));
  const ideas = LIFE_AREAS[area].tasks.map((id) => libById(id)).filter((t): t is (typeof LIBRARY)[number] => !!t && (!have.has(t.id) || added.includes(t.id)));
  const ready = !!title.trim();

  const close = () => {
    setTitle('');
    setIcon('⭐');
    setPickIcon(false);
    setDaily(false);
    setAt('');
    setAdded([]);
    onClose();
  };
  const create = () => {
    const t = title.trim();
    if (!t) return;
    const cat = LIFE_AREAS[area].focus[0] ?? 'autocuidado';
    addTask({ title: t, emoji: icon, cat, freq: daily ? { kind: 'diaria' } : { kind: 'hoje', date: todayKey() }, energy: 2, at: at || undefined });
    play('tarefa');
    toast(daily ? 'Meta nova, todos os dias!' : 'Meta nova para hoje!');
    close();
  };

  return createPortal(
    <div className="nm" role="dialog" aria-modal="true" aria-label="Nova meta">
      <div className="nm-scroll">
        <header className="nm-head">
          <h2>Nova meta</h2>
          <button className="nm-x" onClick={close} aria-label="Fechar">
            <X size={22} strokeWidth={3} />
          </button>
        </header>

        <div className="nm-hello">
          <span className="nm-pet" aria-hidden="true">
            <span className="nm-cushion" />
            <Hamster growth={1} fur={s.pet.fur} grams={s.pet.grams} phase={s.pet.phase} outfit={s.pet.outfit} mood="feliz" size={104} idle={false} label="" />
          </span>
          <p className="nm-say">{line}</p>
        </div>

        <form
          className="nm-card"
          onSubmit={(e) => {
            e.preventDefault();
            create();
          }}
        >
          <div className="nm-write">
            <button type="button" className="nm-icon" onClick={() => setPickIcon(!pickIcon)} aria-label="Trocar o ícone da meta" aria-expanded={pickIcon}>
              <Glyph e={icon} size={34} />
            </button>
            <input className="nm-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Qual é a sua meta?" maxLength={60} aria-label="Escreva a sua meta" />
          </div>
          {pickIcon && (
            <div className="nm-icons" role="listbox" aria-label="Ícones">
              {ICONS.map((e) => (
                <button
                  type="button"
                  key={e}
                  role="option"
                  aria-selected={icon === e}
                  className={icon === e ? 'is-on' : ''}
                  onClick={() => {
                    setIcon(e);
                    setPickIcon(false);
                  }}
                >
                  <Glyph e={e} size={26} />
                </button>
              ))}
            </div>
          )}
          <div className="nm-opts">
            <div className="nm-opt">
              <span className="nm-opt-ico is-blue">{daily ? <Repeat size={17} strokeWidth={2.6} /> : <CalendarDays size={17} strokeWidth={2.6} />}</span>
              <span className="nm-opt-label">Quando</span>
              <span className="nm-seg" role="radiogroup" aria-label="Quando">
                <button type="button" role="radio" aria-checked={!daily} className={!daily ? 'is-on' : ''} onClick={() => setDaily(false)}>
                  Só hoje
                </button>
                <button type="button" role="radio" aria-checked={daily} className={daily ? 'is-on' : ''} onClick={() => setDaily(true)}>
                  Todo dia
                </button>
              </span>
            </div>
            <label className="nm-opt">
              <span className="nm-opt-ico is-amber">
                <Clock size={17} strokeWidth={2.6} />
              </span>
              <span className="nm-opt-label">Horário</span>
              <input className="nm-time" type="time" value={at} onChange={(e) => setAt(e.target.value)} aria-label="Horário (opcional)" />
              {!at && <span className="nm-opt-hint">opcional</span>}
            </label>
            <button type="button" className="nm-opt" onClick={() => setArea(LIFE_ORDER[(LIFE_ORDER.indexOf(area) + 1) % LIFE_ORDER.length])} aria-label={`Área: ${LIFE_AREAS[area].label}. Tocar para trocar`}>
              <span className="nm-opt-ico is-pink">
                <Sparkles size={17} strokeWidth={2.6} />
              </span>
              <span className="nm-opt-label">Área</span>
              <span className="nm-opt-val">{LIFE_AREAS[area].label}</span>
            </button>
          </div>
          <div className="nm-foot">
            <span>{ready ? 'Tudo pronto!' : 'Escreva a meta para salvar'}</span>
            <button type="submit" className="nm-ok" disabled={!ready} aria-label="Salvar meta">
              <Check size={24} strokeWidth={3.4} />
            </button>
          </div>
        </form>

        <p className="nm-label">Ideias de {LIFE_AREAS[area].label.toLowerCase()}</p>
        <div className="nm-list">
          {ideas.map((t) => {
            const on = added.includes(t.id);
            return (
              <button
                key={t.id}
                className={`nm-item ${on ? 'is-on' : ''}`}
                disabled={on}
                onClick={() => {
                  addLibraryTask(t.id);
                  setAdded((a) => [...a, t.id]);
                  play('tarefa');
                  toast(`${t.title}: na sua lista`);
                }}
              >
                <span className="nm-item-ico">
                  <Glyph e={t.emoji} size={32} />
                </span>
                <span className="min-w-0 flex-1">
                  <b>{t.title}</b>
                  <small>{LEVEL[t.energy]}</small>
                </span>
                <span className="nm-item-add" aria-hidden="true">
                  {on ? <Check size={18} strokeWidth={3.4} /> : <Plus size={18} strokeWidth={3.4} />}
                </span>
              </button>
            );
          })}
          {!ideas.length && <p className="nm-empty">Você já tem todas as ideias desta área. Escreva uma meta sua lá em cima!</p>}
        </div>
      </div>

      <nav className="nm-tabs" role="tablist" aria-label="Áreas">
        {LIFE_ORDER.map((a) => (
          <button key={a} role="tab" aria-selected={area === a} className={area === a ? 'is-on' : ''} onClick={() => setArea(a)}>
            {LIFE_AREAS[a].label}
          </button>
        ))}
      </nav>
    </div>,
    document.body,
  );
}
