import { play } from '../lib/sound';
import { MoodSlider } from '../components/MoodSlider';
import { PlusCard } from '../components/PlusCard';
import { useEffect, useRef, useState } from 'react';
import { Copy, Lock, Maximize2, Minimize2, Pause, Phone, Play, RefreshCw, RotateCcw, Shuffle, Smartphone, Square, Trash2, X } from 'lucide-react';
import { Hamster } from '../components/Hamster';
import { DogPose } from '../components/DogPose';
import { LineChart, toast } from '../components/ui';
import { AFFIRMATIONS, EMOTIONS, MOODS, REFLECTIONS } from '../data/lines';
import { BODY_SCAN, BREATHS, MEDITATION_CUES, SLEEP_ROUTINE } from '../data/wellbeing';
import { Quizzes } from '../components/Quizzes';
import { addJar, addJournal, dayOf, deleteJar, deleteJournal, getState, isPremium, logEvent, setEmotions, setMood, todayKey, todayTasks, toggleTask, useApp } from '../lib/store';
import { addDays, copyText, formatDay, hashStr, prefersReducedMotion } from '../lib/util';
import type { PetMood } from '../types';
import { Glyph } from '../components/art';
import { ILUSTRA } from '../lib/ilustra';

type Tool = 'sos' | 'respirar' | 'meditar' | 'foco' | 'relaxar' | 'sono' | 'afirmacoes' | 'aterrar' | 'pote' | 'quiz' | 'humor' | 'diario' | 'ajuda' | null;

/** Abrir uma ferramenta vindo de outra aba (ex.: o SOS do cantinho da calma, no Início). */
let requested: Tool = null;
export function requestTool(t: Exclude<Tool, null>) {
  requested = t;
}

/** Os blocos coloridos da página (o primeiro é o grandão). */
const TILES: { id: Exclude<Tool, null>; emoji: string; title: string; desc?: string; color: string }[] = [
  { id: 'humor', emoji: '😌', title: 'Como você está?', desc: 'Registre seu humor e veja como ele muda com o tempo.', color: '#6567D2' },
  { id: 'diario', emoji: '📝', title: 'Diário', color: '#EE6A93' },
  { id: 'sos', emoji: '🫶', title: 'SOS ansiedade', color: '#5BB7C2' },
  { id: 'respirar', emoji: '🌬️', title: 'Respirar', color: '#3E95EE' },
  { id: 'foco', emoji: '🍅', title: 'Foco', color: '#F2903A' },
  { id: 'sono', emoji: '🌙', title: 'Para dormir', color: '#1F2A5E' },
  { id: 'pote', emoji: '🫙', title: 'Pote de coisas boas', color: '#F1B252' },
  { id: 'meditar', emoji: '🧘', title: 'Meditação', color: '#8A63D2' },
  { id: 'afirmacoes', emoji: '🌻', title: 'Afirmações', color: '#3E8BEB' },
  { id: 'relaxar', emoji: '🛀', title: 'Relaxar', color: '#A17A5B' },
  { id: 'aterrar', emoji: '🖐️', title: '5-4-3-2-1', color: '#6567D2' },
  { id: 'quiz', emoji: '🧩', title: 'Quizzes', color: '#4FAF73' },
];

export function Wellbeing({ onPlus }: { onPlus: () => void }) {
  const s = useApp();
  const today = todayKey();
  const day = dayOf(s, today);
  const [tool, setTool] = useState<Tool>(() => {
    const t = requested;
    requested = null;
    return t;
  });
  const range = isPremium(s) ? 180 : 30;
  const moodPoints = Array.from({ length: range }, (_, i) => addDays(today, -(range - 1 - i)))
    .filter((k) => s.days[k]?.mood)
    .map((k) => ({ label: formatDay(k, { day: 'numeric', month: 'short' }), value: s.days[k].mood! }));

  return (
    <div className="wb-page grid gap-3">
      <header className="wb-hero">
        <img className="wb-hero-img" src={ILUSTRA.humor} alt="" draggable={false} />
        <h1 className="font-display text-[30px] font-bold leading-tight">Bem-estar</h1>
        <span className="wb-private">
          <Lock size={12} /> Só você vê
        </span>
      </header>

      <div className="wb-grid">
        {TILES.map((t, i) => (
          <button key={t.id} className={`wb-tile ${i === 0 ? 'is-big' : ''}`} style={{ background: t.color }} onClick={() => setTool(t.id)}>
            <span className="wb-tile-text">
              <b>{t.title}</b>
              {t.desc && <small>{t.desc}</small>}
              {t.id === 'humor' && day.mood && <small className="wb-today">Hoje: {MOODS[day.mood - 1].label}</small>}
            </span>
            <span className="wb-tile-ico" aria-hidden="true">
              <Glyph e={t.id === 'humor' && day.mood ? MOODS[day.mood - 1].emoji : t.emoji} size={i === 0 ? 58 : 46} />
            </span>
          </button>
        ))}
      </div>

      <button className="wb-help" onClick={() => setTool('ajuda')}>
        <Phone size={16} /> Precisa de ajuda agora? CVV 188
      </button>

      {tool === 'humor' && (
        <ToolScreen title="Como você está?" sub="Arraste a barrinha e marque o que está sentindo" theme="lavanda" onClose={() => setTool(null)}>
          <section className="card grid gap-3 p-4" aria-label="Humor de hoje">
            <MoodSlider value={day.mood} onCommit={(m) => setMood(m)} />
            <div className="flex flex-wrap gap-1.5">
              {EMOTIONS.map((e) => {
                const on = day.emotions?.includes(e);
                return (
                  <button key={e} className={`chip ${on ? 'chip-accent' : 'chip-plain'}`} aria-pressed={!!on} onClick={() => setEmotions(on ? (day.emotions ?? []).filter((x) => x !== e) : [...(day.emotions ?? []), e])}>
                    {e}
                  </button>
                );
              })}
            </div>
            <LineChart points={moodPoints} label="Seu humor" min={1} max={5} tone="var(--accent)" />
            <p className="text-[12px] text-muted">1 = muito mal · 5 = muito bem. Últimos {range} dias.</p>
          </section>
          <PlusCard onOpen={onPlus} title="Seu humor em 6 meses" text="Com o Plus, os gráficos de humor e de bem-estar mostram 6 meses, não só 30 dias." />
        </ToolScreen>
      )}
      {tool === 'diario' && (
        <ToolScreen title="Diário" sub="Só você vê o que escreve aqui" theme="rosa" onClose={() => setTool(null)}>
          <Journal />
        </ToolScreen>
      )}
      {tool === 'ajuda' && (
        <ToolScreen title="Ajuda agora" theme="ceu" onClose={() => setTool(null)}>
          <SosCard />
        </ToolScreen>
      )}
      {tool === 'sos' && <Sos onClose={() => setTool(null)} />}
      {tool === 'respirar' && <Breath onClose={() => setTool(null)} />}
      {tool === 'aterrar' && <Grounding onClose={() => setTool(null)} />}
      {tool === 'meditar' && <Meditate onClose={() => setTool(null)} />}
      {tool === 'foco' && <Focus onClose={() => setTool(null)} />}
      {tool === 'relaxar' && <BodyScan onClose={() => setTool(null)} />}
      {tool === 'sono' && <SleepRoutine onClose={() => setTool(null)} onBreath={() => setTool('respirar')} />}
      {tool === 'afirmacoes' && <Affirmations onClose={() => setTool(null)} />}
      {tool === 'pote' && <Jar onClose={() => setTool(null)} />}
      {tool === 'quiz' && <Quizzes onClose={() => setTool(null)} />}
    </div>
  );
}

function Journal() {
  const s = useApp();
  const [text, setText] = useState('');
  const [prompt, setPrompt] = useState(() => REFLECTIONS[hashStr(todayKey()) % REFLECTIONS.length]);
  const [usePrompt, setUsePrompt] = useState(true);
  const recent = [...s.journal].reverse().slice(0, 6);
  return (
    <section className="card grid gap-3 p-4" aria-label="Diário">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-[20px] font-bold">Diário</h2>
        <span className="chip chip-plain">
          <Lock size={13} /> Privado
        </span>
      </div>
      {usePrompt && (
        <div className="flex items-start gap-2 rounded-2xl bg-accent-soft p-3">
          <p className="min-w-0 flex-1 text-[15px] font-semibold">{prompt}</p>
          <button className="icon-btn !h-8 !w-8" aria-label="Outra reflexão" onClick={() => setPrompt(REFLECTIONS[(REFLECTIONS.indexOf(prompt) + 1) % REFLECTIONS.length])}>
            <Shuffle size={15} />
          </button>
        </div>
      )}
      <label className="sr-only" htmlFor="journal-text">
        Escreva no diário
      </label>
      <textarea id="journal-text" className="field min-h-[110px] resize-none" placeholder="Escreva do seu jeito. Ninguém mais vê." value={text} onChange={(e) => setText(e.target.value)} />
      <div className="flex gap-2">
        <button className="btn btn-ghost btn-sm" onClick={() => setUsePrompt(!usePrompt)}>
          {usePrompt ? 'Escrever livre' : 'Usar reflexão guiada'}
        </button>
        <button
          className="btn btn-primary btn-sm flex-1"
          disabled={!text.trim()}
          onClick={() => {
            addJournal(text, usePrompt ? prompt : undefined);
            setText('');
            toast('Guardado no diário');
          }}
        >
          Guardar
        </button>
      </div>
      {recent.length > 0 && (
        <ul className="grid gap-2">
          {recent.map((j) => (
            <li key={j.id} className="rounded-2xl bg-surface2 p-3">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-bold text-muted">{formatDay(j.date, { day: 'numeric', month: 'long' })}</p>
                  {j.prompt && <p className="text-[13px] italic text-muted">{j.prompt}</p>}
                  <p className="whitespace-pre-wrap text-[15px]">{j.text}</p>
                </div>
                <button className="icon-btn !h-8 !w-8" aria-label="Apagar texto" onClick={() => deleteJournal(j.id)}>
                  <Trash2 size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function SosCard() {
  return (
    <section className="card grid gap-3 p-4" aria-label="Ajuda agora">
      <div>
        <h2 className="font-display text-[20px] font-bold leading-tight">Precisa de ajuda agora?</h2>
        <p className="text-[15px] text-muted">Se você está pensando em se machucar ou não está conseguindo sozinho, fale com alguém. Você merece apoio.</p>
      </div>
      <HelpLine name="CVV: apoio emocional, grátis, 24h" number="188" />
      <HelpLine name="SAMU: emergência médica" number="192" />
      <p className="text-[14px] text-muted">
        Também dá pra conversar por chat no site{' '}
        <a className="font-bold text-accent underline underline-offset-4" href="https://cvv.org.br" target="_blank" rel="noreferrer">
          cvv.org.br
        </a>
        . O Lumbi ajuda no dia a dia, mas não substitui terapia nem atendimento médico.
      </p>
    </section>
  );
}

function HelpLine({ name, number }: { name: string; number: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface2 px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-semibold text-muted">{name}</p>
        <p className="select-all font-display text-[26px] font-bold leading-none tabular-nums">{number}</p>
      </div>
      <a className="icon-btn" href={`tel:${number}`} aria-label={`Ligar para ${number}`}>
        <Phone size={18} />
      </a>
      <button className="icon-btn" aria-label={`Copiar ${number}`} onClick={async () => toast((await copyText(number)) ? 'Número copiado' : `O número é ${number}`)}>
        <Copy size={18} />
      </button>
    </div>
  );
}

// ---------- Ferramentas: cada uma com cenário próprio e o Lumbi reagindo ----------

type Theme = 'ceu' | 'noite' | 'aurora' | 'foco' | 'jardim' | 'rosa' | 'lavanda';

/** Cenário animado de fundo (nuvens, estrelas, pétalas, corações…). */
function Ambient({ theme }: { theme: Theme }) {
  const n = (i: number, m: number, k = 37) => (i * k) % m;
  return (
    <div className="ambient" aria-hidden="true">
      {(theme === 'noite' || theme === 'aurora') && (
        <>
          {Array.from({ length: 22 }, (_, i) => (
            <span key={i} className="amb-star" style={{ left: `${n(i, 100)}%`, top: `${n(i, 60, 23)}%`, animationDelay: `${(i % 7) * 0.4}s`, width: i % 4 ? 3 : 5, height: i % 4 ? 3 : 5 }} />
          ))}
          <span className="amb-moon" />
          <span className="amb-shooting" />
        </>
      )}
      {theme === 'aurora' && (
        <>
          <span className="amb-aurora amb-aurora-1" />
          <span className="amb-aurora amb-aurora-2" />
        </>
      )}
      {theme === 'ceu' && (
        <>
          <span className="amb-cloud" style={{ top: '9%', animationDuration: '46s' }} />
          <span className="amb-cloud" style={{ top: '26%', animationDuration: '62s', animationDelay: '-30s', transform: 'scale(0.7)' }} />
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} className="amb-bubble" style={{ left: `${n(i, 100, 29)}%`, animationDelay: `${i * 1.1}s`, width: 10 + (i % 3) * 8, height: 10 + (i % 3) * 8 }} />
          ))}
        </>
      )}
      {theme === 'jardim' &&
        Array.from({ length: 12 }, (_, i) => (
          <span key={i} className="amb-petal" style={{ left: `${n(i, 100, 31)}%`, animationDelay: `${i * 0.9}s`, background: i % 3 ? '#FFC2D4' : '#FFFFFF' }} />
        ))}
      {theme === 'rosa' &&
        Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="amb-heart" style={{ left: `${n(i, 100, 41)}%`, animationDelay: `${i * 1.2}s`, fontSize: 14 + (i % 3) * 8 }}>
            <Glyph e="💗" size={16 + (i % 3) * 9} />
          </span>
        ))}
      {theme === 'lavanda' &&
        Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="amb-bubble amb-bubble-lilac" style={{ left: `${n(i, 100, 33)}%`, animationDelay: `${i * 1.3}s`, width: 12 + (i % 3) * 10, height: 12 + (i % 3) * 10 }} />
        ))}
      {theme === 'foco' && (
        <>
          <span className="amb-sun" />
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className="amb-dust" style={{ left: `${n(i, 100, 27)}%`, top: `${n(i, 90, 19)}%`, animationDelay: `${i * 0.7}s` }} />
          ))}
        </>
      )}
    </div>
  );
}

function ToolScreen({ title, sub, theme, onClose, children }: { title: string; sub?: string; theme: Theme; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className={`fullscreen tool-screen tool-${theme}`} role="dialog" aria-modal="true" aria-label={title}>
      <Ambient theme={theme} />
      <div className="relative z-[1] mx-auto grid max-w-[440px] gap-4">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="tool-title">{title}</h2>
            {sub && <p className="tool-sub">{sub}</p>}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Sair">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function PetBig({ mood = 'calmo', size = 200, oculos, className }: { mood?: PetMood; size?: number; oculos?: string; className?: string }) {
  const s = useApp();
  const outfit = oculos && !s.pet.outfit.oculos ? { ...s.pet.outfit, oculos } : s.pet.outfit;
  return (
    <div className={className} style={{ transformOrigin: '50% 100%' }}>
      <Hamster fur={s.pet.fur} grams={s.pet.grams} phase={s.pet.phase} outfit={outfit} mood={mood} size={size} idle={false} label={s.pet.name} />
    </div>
  );
}

/** Pequena explosão de emojis (comemoração). */
function Burst({ emoji, k }: { emoji: string; k: number }) {
  if (!k) return null;
  return (
    <div className="burst" key={k} aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <span key={i} style={{ ['--a' as string]: `${i * 45}deg` }}>
          <Glyph e={emoji} size={26} />
        </span>
      ))}
    </div>
  );
}

function hop(el: HTMLElement | null) {
  if (!el || prefersReducedMotion()) return;
  el.animate(
    [{ transform: 'translateY(0) scale(1,1)' }, { transform: 'translateY(0) scale(1.1,0.9)', offset: 0.15 }, { transform: 'translateY(-26px) scale(0.95,1.06)', offset: 0.45 }, { transform: 'translateY(0) scale(1.06,0.94)', offset: 0.8 }, { transform: 'translateY(0) scale(1,1)' }],
    { duration: 600, easing: 'cubic-bezier(0.23,1,0.32,1)' },
  );
}

// ---------- Respirar ----------

type BreathKind = 'in' | 'hold' | 'out' | 'wait';
const kindOf = (label: string): BreathKind => (/^puxa/i.test(label) ? 'in' : /^segura/i.test(label) ? 'hold' : /^solta/i.test(label) ? 'out' : 'wait');
const BREATH_LOOK: Record<BreathKind, { word: string; color: string; ring: number; mood: PetMood }> = {
  in: { word: 'Inspire', color: '#6FB7FF', ring: 1.3, mood: 'comendo' },
  hold: { word: 'Segure', color: '#B48CFF', ring: 1.3, mood: 'calmo' },
  out: { word: 'Solte', color: '#5FD3A2', ring: 0.9, mood: 'calmo' },
  wait: { word: 'Espere', color: '#FFC75F', ring: 0.9, mood: 'feliz' },
};

function Breath({ onClose, auto, next }: { onClose: () => void; auto?: boolean; next?: { label: string; go: () => void } }) {
  const [pat, setPat] = useState(BREATHS[0]);
  const [step, setStep] = useState(auto ? 0 : -1);
  const [finished, setFinished] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [felt, setFelt] = useState<string | null>(null);
  const started = useRef(0);
  const timer = useRef<number>();
  const pet = useRef<HTMLDivElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (step < 0 || finished) return;
    started.current = Date.now();
    timer.current = window.setTimeout(() => {
      if (step + 1 >= pat.cycles * pat.phases.length) {
        setFinished(true);
        logEvent('respirar');
        hop(pet.current);
      } else setStep(step + 1);
    }, pat.phases[step % pat.phases.length].ms);
  }, [step, finished, pat]);
  useEffect(() => {
    if (step < 0 || finished) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [step, finished]);

  const phase = step >= 0 && !finished ? pat.phases[step % pat.phases.length] : null;
  const kind = phase ? kindOf(phase.label) : null;
  // Som bem baixinho que sobe ao puxar o ar e desce ao soltar.
  useEffect(() => {
    if (!phase) return;
    if (kind === 'in') play('inspira', { ms: phase.ms });
    else if (kind === 'out') play('expira', { ms: phase.ms });
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (finished) play('bomdia');
  }, [finished]);
  const lk = kind ? BREATH_LOOK[kind] : null;
  const secLeft = phase ? Math.max(1, Math.ceil((started.current + phase.ms - now) / 1000)) : 0;
  const cycle = Math.floor(Math.max(0, step) / pat.phases.length);
  const smooth = kind === 'in' || kind === 'out';
  const theme: Theme = pat.id === 'sono' ? 'noite' : 'ceu';

  return (
    <ToolScreen title="Respirar" sub={phase ? `Respiração ${cycle + 1} de ${pat.cycles}` : 'Respire junto com o Lumbi'} theme={theme} onClose={onClose}>
      {step < 0 && (
        <div className="grid gap-2">
          <img className="tool-hero" src={ILUSTRA.respiracao} alt="" draggable={false} />
          {BREATHS.map((b) => (
            <button key={b.id} className="opt" aria-pressed={pat.id === b.id} onClick={() => setPat(b)}>
              <span className="tool-ico" style={{ background: b.id === 'sono' ? '#D6DBFF' : b.id === 'caixa' ? '#E6DBFF' : '#CFE8FF' }} aria-hidden="true">
                <Glyph e={b.id === 'sono' ? '🌙' : b.id === 'caixa' ? '🟪' : '🌬️'} size={30} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block">{b.name}</span>
                <span className="block text-[13px] font-semibold text-muted">{b.desc}</span>
              </span>
              <span className="rhythm">{b.phases.map((p) => Math.round(p.ms / 1000)).join(' · ')}</span>
            </button>
          ))}
        </div>
      )}
      <div className="breath-stage">
        <span className="breath-ring" style={{ transform: `scale(${lk ? lk.ring : 1})`, transitionDuration: `${phase && smooth ? phase.ms : 500}ms`, borderColor: lk?.color ?? 'rgba(255,255,255,0.7)', boxShadow: `0 0 60px ${lk?.color ?? 'transparent'}` }} />
        <span className="breath-ring breath-ring-2" style={{ transform: `scale(${lk ? lk.ring * 1.12 : 1.1})`, transitionDuration: `${phase && smooth ? phase.ms + 300 : 500}ms`, borderColor: lk?.color ?? 'rgba(255,255,255,0.4)' }} />
        <div className="breath-pet" style={{ transform: `scale(${phase ? phase.scale : 1})`, transitionDuration: `${phase && smooth ? phase.ms : 500}ms` }}>
          <div ref={pet}>
            <PetBig mood={finished ? 'animado' : lk?.mood ?? 'feliz'} size={180} />
          </div>
        </div>
        {kind === 'out' && (
          <div className="breath-wind" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <span key={i} style={{ animationDelay: `${i * 0.5}s` }} />
            ))}
          </div>
        )}
        {kind === 'hold' && <span className="breath-sparkle" aria-hidden="true"><Glyph e="✨" size={34} /></span>}
        {finished && <Burst emoji="💙" k={1} />}
      </div>
      <div className="grid justify-items-center gap-2 text-center" aria-live="polite">
        {phase && lk ? (
          <>
            <span className="breath-word" style={{ background: lk.color }}>
              {lk.word} <b className="tabular-nums">{secLeft}</b>
            </span>
            <p className="tool-text font-display text-[24px] font-bold leading-tight">{phase.label}</p>
            <div className="flex gap-1.5">
              {Array.from({ length: pat.cycles }, (_, i) => (
                <span key={i} className={`cycle-dot ${i < cycle ? 'is-done' : i === cycle ? 'is-now' : ''}`} />
              ))}
            </div>
          </>
        ) : finished ? (
          <>
            <p className="tool-text font-display text-[26px] font-bold leading-tight">Pronto. Como você tá agora?</p>
            {felt ? (
              <p className="tool-text text-[16px] font-semibold">{felt}</p>
            ) : (
              <div className="grid w-full grid-cols-3 gap-2">
                {[
                  ['😌', 'Melhor', 'Que bom! Seu corpo agradece.'],
                  ['🙂', 'Igual', 'Tudo bem. Às vezes leva mais de uma vez.'],
                  ['😣', 'Ainda tenso', 'Tá tudo bem. Que tal mais uma rodada, bem devagar?'],
                ].map(([e, l, msg]) => (
                  <button key={l} className="opt flex-col !items-center !gap-0.5 !px-2 !py-2 text-[13px]" onClick={() => setFelt(msg)}>
                    <Glyph e={e} size={32} />
                    {l}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <p className="tool-text font-display text-[22px] font-bold">O Lumbi enche as bochechas quando você puxa o ar</p>
        )}
      </div>
      {finished && next && (
        <button className="btn btn-primary w-full" onClick={next.go}>
          {next.label}
        </button>
      )}
      {(step < 0 || finished) && (
        <button className={`btn w-full ${finished && next ? 'btn-ghost' : 'btn-primary'}`} onClick={() => (setFinished(false), setFelt(null), setStep(0))}>
          {finished ? 'De novo' : 'Começar'}
        </button>
      )}
    </ToolScreen>
  );
}

// ---------- SOS da ansiedade: respirar → 5-4-3-2-1 → como está agora → ajuda ----------

function Sos({ onClose }: { onClose: () => void }) {
  const s = useApp();
  const [stage, setStage] = useState<0 | 1 | 2 | 3>(0);
  const [felt, setFelt] = useState<'melhor' | 'ainda' | null>(null);
  const [marked, setMarked] = useState<string[]>([]);

  // Conta como missão feita (se a pessoa tiver "Respirar" ou "5-4-3-2-1" no dia).
  function markMissions() {
    const day = dayOf(getState(), todayKey());
    const ids = todayTasks(getState()).filter((t) => ['respirar', 'aterrar'].includes(t.id) && !(t.id in day.done)).map((t) => t.id);
    ids.forEach((id) => toggleTask(id));
    setMarked(ids);
  }

  if (stage === 1) return <Breath auto onClose={onClose} next={{ label: 'Próximo: 5-4-3-2-1', go: () => setStage(2) }} />;
  if (stage === 2) return <Grounding onClose={onClose} next={{ label: 'Último passo', go: () => (markMissions(), setStage(3)) }} />;
  if (stage === 3) {
    return (
      <ToolScreen title="SOS com o Lumbi" sub="Passo 3 de 3" theme="lavanda" onClose={onClose}>
        <div className="grid justify-items-center gap-3 text-center">
          <PetBig mood={felt === 'melhor' ? 'animado' : 'calmo'} size={160} className={felt === 'melhor' ? 'hop-loop' : ''} />
          {!felt ? (
            <>
              <p className="tool-text font-display text-[24px] font-bold leading-tight">E agora, como você está?</p>
              <div className="grid w-full grid-cols-2 gap-2">
                <button className="opt flex-col !items-center !gap-1 !py-3" onClick={() => setFelt('melhor')}>
                  <Glyph e="😌" size={36} /> Mais calmo
                </button>
                <button className="opt flex-col !items-center !gap-1 !py-3" onClick={() => setFelt('ainda')}>
                  <Glyph e="😣" size={36} /> Ainda ansioso
                </button>
              </div>
            </>
          ) : felt === 'melhor' ? (
            <>
              <p className="tool-text font-display text-[24px] font-bold leading-tight">Que bom. Você atravessou isso.</p>
              <p className="tool-text text-[15px] opacity-90">Fique um pouquinho aqui antes de voltar. Se der, beba um copo d'água devagar.</p>
            </>
          ) : (
            <div className="grid w-full gap-2 text-left">
              <p className="tool-text text-center font-display text-[22px] font-bold leading-tight">Tudo bem. Às vezes leva mais tempo.</p>
              <ul className="grid gap-1.5 rounded-3xl bg-white/85 p-4 text-[14.5px] font-semibold text-ink">
                <li>• Lave o rosto com água fria ou segure algo gelado.</li>
                <li>• Mande uma mensagem para alguém de confiança.</li>
                <li>• Fique num lugar seguro e repita a respiração.</li>
              </ul>
              <HelpLine name="CVV: conversar com alguém agora, grátis, 24h" number="188" />
              <HelpLine name="SAMU: emergência médica" number="192" />
              <button className="btn btn-primary w-full" onClick={() => (setFelt(null), setStage(1))}>
                Respirar de novo
              </button>
            </div>
          )}
          {marked.length > 0 && <p className="tool-text text-[13px] font-bold opacity-80">Missão feita: {marked.length === 2 ? 'Respirar e 5-4-3-2-1' : marked[0] === 'respirar' ? 'Respirar com o Lumbi' : '5-4-3-2-1'}</p>}
          <button className={`btn w-full ${felt === 'ainda' ? 'btn-ghost' : 'btn-primary'}`} onClick={onClose}>
            Voltar
          </button>
        </div>
      </ToolScreen>
    );
  }
  return (
    <ToolScreen title="SOS com o Lumbi" sub="3 passos, uns 3 minutos" theme="lavanda" onClose={onClose}>
      <div className="grid justify-items-center gap-4 text-center">
        <PetBig mood="calmo" size={170} />
        <p className="tool-text font-display text-[24px] font-bold leading-tight">Ei{s.profile.name ? `, ${s.profile.name}` : ''}. Eu tô aqui com você.</p>
        <p className="tool-text text-[16px] opacity-90">O que você está sentindo é forte, mas passa. Vamos juntos: primeiro respirar, depois voltar para o agora.</p>
        <ol className="grid w-full gap-1.5 text-left">
          {[
            ['🌬️', 'Respirar devagar com o Lumbi'],
            ['🖐️', '5-4-3-2-1: voltar para o agora'],
            ['🫶', 'Ver como você está e pedir ajuda se precisar'],
          ].map(([e, t], k) => (
            <li key={t} className="flex items-center gap-3 rounded-2xl bg-white/80 px-3 py-2 text-[15px] font-bold text-ink">
              <Glyph e={e} size={28} /> {k + 1}. {t}
            </li>
          ))}
        </ol>
        <button className="btn btn-primary w-full" onClick={() => setStage(1)}>
          Começar
        </button>
        <p className="tool-text text-[13px] opacity-80">Em perigo agora? Ligue 192 (SAMU). Para conversar com alguém, 188 (CVV).</p>
      </div>
    </ToolScreen>
  );
}

// ---------- 5-4-3-2-1 ----------

const SENSES: { n: number; text: string; emoji: string; verb: string; mood: PetMood; color: string }[] = [
  { n: 5, text: 'coisas que você consegue ver agora', emoji: '👀', verb: 'Olhe ao redor', mood: 'surpreso', color: '#6FB7FF' },
  { n: 4, text: 'coisas que você pode tocar', emoji: '🖐️', verb: 'Toque em algo', mood: 'feliz', color: '#FF9A4D' },
  { n: 3, text: 'sons que você está ouvindo', emoji: '👂', verb: 'Escute', mood: 'calmo', color: '#A57CF0' },
  { n: 2, text: 'cheiros que você sente (ou de que gosta)', emoji: '👃', verb: 'Sinta o cheiro', mood: 'boca', color: '#FF6F91' },
  { n: 1, text: 'gosto na boca, ou uma comida que você ama', emoji: '👅', verb: 'Sinta o gosto', mood: 'comendo', color: '#5FBF77' },
];

function Grounding({ onClose, next }: { onClose: () => void; next?: { label: string; go: () => void } }) {
  const [i, setI] = useState(0);
  const [count, setCount] = useState(0);
  const [pop, setPop] = useState(0);
  const pet = useRef<HTMLDivElement>(null);
  const done = i >= SENSES.length;
  const sense = SENSES[Math.min(i, SENSES.length - 1)];
  const full = count >= sense.n;
  return (
    <ToolScreen title="5-4-3-2-1" sub="Volte para o agora, um sentido de cada vez" theme="jardim" onClose={onClose}>
      <div className="sense-steps">
        {SENSES.map((x, k) => (
          <span key={x.n} className={k < i ? 'is-done' : k === i && !done ? 'is-now' : ''} style={{ ['--c' as string]: x.color }}>
            {k < i || done ? '✓' : x.n}
          </span>
        ))}
      </div>
      {done ? (
        <div className="grid justify-items-center gap-4 text-center">
          <div className="relative">
            <PetBig mood="feliz" size={190} className="hop-loop" />
            <Burst emoji="🌼" k={1} />
          </div>
          <p className="tool-text font-display text-[26px] font-bold leading-tight">Você tá aqui, agora. Isso já ajuda muito.</p>
          <button className="btn btn-primary w-full" onClick={next ? next.go : onClose}>
            {next ? next.label : 'Voltar'}
          </button>
        </div>
      ) : (
        <div className="grid justify-items-center gap-4 text-center">
          <div className="sense-stage">
            <span className="sense-num" style={{ background: sense.color }}>
              {sense.n}
            </span>
            <div ref={pet} className="relative">
              <PetBig mood={full ? 'animado' : sense.mood} size={170} />
              <span className="sense-emoji" key={i}>
                <Glyph e={sense.emoji} size={52} />
              </span>
            </div>
            {pop > 0 && (
              <span className="sense-pop" key={pop}>
                +1
              </span>
            )}
          </div>
          <p className="tool-text font-display text-[24px] font-bold leading-tight">
            {sense.verb}: {sense.n} {sense.text}
          </p>
          <p className="tool-text text-[14px] opacity-80">Toque numa bolinha a cada coisa que você encontrar.</p>
          <div className="flex flex-wrap justify-center gap-3">
            {Array.from({ length: sense.n }, (_, k) => (
              <button
                key={k}
                className="sense-ball"
                aria-pressed={k < count}
                style={{ ['--c' as string]: sense.color }}
                aria-label={`Item ${k + 1}`}
                onClick={() => {
                  if (k < count) return;
                  setCount(k + 1);
                  setPop(Date.now());
                  hop(pet.current);
                }}
              >
                {k < count ? <Glyph e={sense.emoji} size={26} /> : ''}
              </button>
            ))}
          </div>
          <button className="btn btn-primary w-full" onClick={() => (setI(i + 1), setCount(0))}>
            {full ? 'Próximo' : 'Pular'}
          </button>
        </div>
      )}
    </ToolScreen>
  );
}

function useCountdown(totalSec: number | null, onEnd: () => void) {
  const [left, setLeft] = useState(totalSec ?? 0);
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    if (totalSec === null) return;
    setLeft(totalSec);
    const started = Date.now();
    const id = setInterval(() => {
      const l = Math.max(0, totalSec - Math.floor((Date.now() - started) / 1000));
      setLeft(l);
      if (l === 0) {
        clearInterval(id);
        end.current();
      }
    }, 500);
    return () => clearInterval(id);
  }, [totalSec]);
  return left;
}

const mmss = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

/** Anel de progresso em volta do Lumbi. */
function Ring({ progress, color, size = 260, children }: { progress: number; color: string; size?: number; children: React.ReactNode }) {
  const r = size / 2 - 10;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg className="absolute inset-0" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="10" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - progress)} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset 600ms linear' }} />
      </svg>
      {children}
    </div>
  );
}

// ---------- Meditação ----------

function Meditate({ onClose }: { onClose: () => void }) {
  const [mins, setMins] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const left = useCountdown(mins ? mins * 60 : null, () => (setDone(true), logEvent('respirar')));
  const total = mins ? mins * 60 : 1;
  const cueIdx = mins ? Math.min(MEDITATION_CUES.length - 1, Math.floor(((total - left) / total) * MEDITATION_CUES.length)) : 0;
  return (
    <ToolScreen title="Meditação" sub={mins && !done ? 'O Lumbi medita junto com você' : 'Um tempinho só seu'} theme="aurora" onClose={onClose}>
      <div className="grid justify-items-center gap-4 text-center">
        {!mins ? (
          <>
            <ZenPet size={180} />
            <p className="tool-text text-[16px]">Escolha quanto tempo. Feche os olhos se quiser: o Lumbi avisa quando acabar.</p>
            <div className="grid w-full grid-cols-3 gap-2">
              {[
                [3, '🌱', 'Rapidinho'],
                [5, '🌿', 'Tranquilo'],
                [10, '🌳', 'Profundo'],
              ].map(([m, e, l]) => (
                <button key={m} className="opt flex-col !items-center !gap-0.5 !px-2 !py-3" onClick={() => setMins(m as number)}>
                  <Glyph e={e as string} size={34} />
                  <span className="font-display text-[20px] font-bold">{m} min</span>
                  <span className="text-[12px] font-semibold text-muted">{l}</span>
                </button>
              ))}
            </div>
          </>
        ) : done ? (
          <>
            <div className="relative">
              <PetBig mood="feliz" size={190} className="hop-loop" />
              <Burst emoji="⭐" k={1} />
            </div>
            <p className="tool-text font-display text-[26px] font-bold">Que bom que você se deu esse tempo.</p>
            <button className="btn btn-primary w-full" onClick={onClose}>
              Voltar
            </button>
          </>
        ) : (
          <>
            <Ring progress={(total - left) / total} color="#B9A6FF">
              <ZenPet size={170} breathe />
            </Ring>
            <BreathCue />
            <p className="tool-text font-display text-[40px] font-bold tabular-nums">{mmss(left)}</p>
            <p className="cue tool-text min-h-[56px] text-[19px] font-semibold" key={cueIdx} aria-live="polite">
              {MEDITATION_CUES[cueIdx]}
            </p>
          </>
        )}
      </div>
    </ToolScreen>
  );
}

// ---------- Foco: o Lumbi medita no gramado enquanto o tempo corre ----------

const FOCUS_PLANS = [
  { id: 'curto', focus: 15, rest: 3, label: 'Leve' },
  { id: 'classico', focus: 25, rest: 5, label: 'Clássico' },
  { id: 'longo', focus: 50, rest: 10, label: 'Profundo' },
] as const;
type FocusPlan = (typeof FOCUS_PLANS)[number];

/** Acompanha uma media query (ex.: celular deitado de verdade). */
function useMedia(q: string) {
  const [on, setOn] = useState(() => typeof matchMedia === 'function' && matchMedia(q).matches);
  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const m = matchMedia(q);
    const f = () => setOn(m.matches);
    m.addEventListener?.('change', f);
    return () => m.removeEventListener?.('change', f);
  }, [q]);
  return on;
}

/** O Lumbi meditando de perninhas cruzadas numa almofada, flutuando de leve; com `breathe`, um halo cresce
 *  quando é para puxar o ar (4 s) e diminui quando é para soltar (6 s). */
function ZenPet({ size, breathe }: { size: number; breathe?: boolean }) {
  const s = useApp();
  return (
    <div className="zen" style={{ width: size * 1.2 }}>
      {breathe && <span className="zen-halo" aria-hidden="true" />}
      <svg className="zen-cushion" viewBox="0 0 160 46" aria-hidden="true">
        <ellipse cx="80" cy="40" rx="70" ry="5" fill="rgba(20,10,60,0.25)" />
        <ellipse cx="80" cy="22" rx="72" ry="19" fill="#7E6FE0" />
        <ellipse cx="80" cy="19" rx="60" ry="12" fill="#978AF0" />
        <path d="M30 14 Q80 4 130 14" fill="none" stroke="#B9AEFF" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
      </svg>
      <div className="zen-float">
        <Hamster fur={s.pet.fur} grams={s.pet.grams} phase={s.pet.phase} outfit={s.pet.outfit} mood="calmo" pose="meditar" size={size} idle={false} label={`${s.pet.name} meditando`} />
      </div>
      <ZenSparks />
    </div>
  );
}

/** "Puxe o ar" / "Solte devagar", no mesmo ritmo do halo (4 s + 6 s). */
function BreathCue() {
  const [inhale, setInhale] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setInhale((v) => !v), inhale ? 4000 : 6000);
    return () => clearTimeout(id);
  }, [inhale]);
  return (
    <p className="zen-cue" aria-hidden="true">
      {inhale ? 'Puxe o ar…' : 'Solte devagar…'}
    </p>
  );
}

/** Brilhinhos subindo devagar em volta do Lumbi meditando. */
function ZenSparks() {
  return (
    <span className="zen-sparks" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <i key={i} style={{ left: `${[14, 80, 30, 68, 50][i]}%`, animationDelay: `${i * -1.6}s` }} />
      ))}
    </span>
  );
}

/** Relógio que pode pausar: guarda quando acaba e, pausado, quanto falta. */
function usePausableTimer(onEnd: () => void) {
  const [endAt, setEndAt] = useState<number | null>(null);
  const [frozen, setFrozen] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    if (endAt === null) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= endAt) {
        setEndAt(null);
        end.current();
      }
    }, 250);
    return () => clearInterval(id);
  }, [endAt]);
  const left = frozen ?? (endAt === null ? 0 : Math.max(0, Math.ceil((endAt - now) / 1000)));
  return {
    left,
    paused: frozen !== null,
    start: (sec: number) => (setFrozen(null), setNow(Date.now()), setEndAt(Date.now() + sec * 1000)),
    pause: () => (setFrozen(left), setEndAt(null)),
    resume: () => frozen !== null && (setNow(Date.now()), setEndAt(Date.now() + frozen * 1000), setFrozen(null)),
    stop: () => (setFrozen(null), setEndAt(null)),
  };
}

function Focus({ onClose }: { onClose: () => void }) {
  const [plan, setPlan] = useState<FocusPlan>(FOCUS_PLANS[1]);
  const [phase, setPhase] = useState<'pronto' | 'foco' | 'pausa' | 'fim'>('pronto');
  const [blocks, setBlocks] = useState(0);
  const [full, setFull] = useState(false);
  /** Celular deitado: 0 = em pé; 90 / -90 = a tela gira para quem virou o celular de lado (quando o aparelho não gira sozinho). */
  const [land, setLand] = useState<0 | 90 | -90>(0);
  const [nativeLand, setNativeLand] = useState(false);
  const wideMq = useMedia('(orientation: landscape) and (max-height: 600px)');
  const wide = land !== 0 || nativeLand || wideMq;
  const root = useRef<HTMLDivElement>(null);
  const timer = usePausableTimer(() => {
    play('conquista');
    if (phase === 'foco') {
      setBlocks((b) => b + 1);
      logEvent('respirar');
      setPhase('pausa');
      timer.start(plan.rest * 60);
    } else setPhase('fim');
  });
  const total = (phase === 'pausa' ? plan.rest : plan.focus) * 60;
  const running = phase === 'foco' || phase === 'pausa';
  const progress = running ? 1 - timer.left / total : phase === 'fim' ? 1 : 0;

  // tela sempre acesa enquanto o foco corre (quando o aparelho deixa)
  useEffect(() => {
    if (!running || timer.paused) return;
    let lock: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request('screen').then((l) => (lock = l)).catch(() => {});
    return () => void lock?.release().catch(() => {});
  }, [running, timer.paused]);

  // tela cheia de verdade quando o navegador deixa; se não deixar, o modo imersivo já esconde tudo
  const toggleFull = () => {
    const next = !full;
    setFull(next);
    try {
      if (next && !document.fullscreenElement) root.current?.requestFullscreen?.().catch(() => {});
      if (!next && document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    } catch {
      /* sem tela cheia neste aparelho */
    }
  };
  useEffect(() => {
    const onFs = () => !document.fullscreenElement && setFull(false);
    document.addEventListener('fullscreenchange', onFs);
    return () => {
      document.removeEventListener('fullscreenchange', onFs);
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    };
  }, []);

  // deitar o celular: primeiro tenta girar a tela de verdade (tela cheia + travar em paisagem);
  // se o aparelho não deixar, a tela gira por dentro do app e a pessoa só vira o celular
  type Orient = { lock?: (o: string) => Promise<void>; unlock?: () => void };
  const orient = () => (screen as Screen & { orientation?: Orient }).orientation;
  const toggleLand = async () => {
    if (land !== 0 || nativeLand) {
      setLand(0);
      setNativeLand(false);
      try {
        orient()?.unlock?.();
        if (document.fullscreenElement && !full) await document.exitFullscreen?.();
      } catch {
        /* nada a destravar */
      }
      return;
    }
    try {
      if (!document.fullscreenElement) await root.current?.requestFullscreen?.();
      await orient()?.lock?.('landscape');
      // alguns aparelhos dizem que travaram mas a tela não gira: confere antes de usar o layout deitado
      await new Promise((r) => setTimeout(r, 450));
      if (!matchMedia('(orientation: landscape)').matches) throw new Error('não girou');
      setNativeLand(true);
    } catch {
      if (document.fullscreenElement && !full) document.exitFullscreen?.().catch(() => {});
      setLand(90);
      toast('Vire o celular de lado');
    }
  };
  useEffect(() => () => {
    try {
      orient()?.unlock?.();
    } catch {
      /* nada a destravar */
    }
  }, []);

  const begin = () => {
    setPhase('foco');
    timer.start(plan.focus * 60);
  };
  const finish = () => {
    timer.stop();
    setPhase('fim');
    setFull(false);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  };

  return (
    <div
      ref={root}
      className={`fullscreen fx ${full ? 'is-full' : ''} ${wide ? 'is-wide' : ''} ${land ? (land === 90 ? 'is-land' : 'is-land is-land-r') : ''} is-${phase}`}
      role="dialog"
      aria-modal="true"
      aria-label="Foco"
    >
      <FocusScene meditating={phase !== 'pausa'} paused={timer.paused} wide={wide} />

      <header className="fx-top">
        <div className="min-w-0">
          <h2 className="fx-title">Foco</h2>
          <p className="fx-sub">
            {phase === 'pronto' ? 'Escolha o ritmo e deixe o celular de lado.' : phase === 'foco' ? (timer.paused ? 'Pausado. Volte quando quiser.' : `O ${getState().pet.name} faz um piquenique enquanto você foca.`) : phase === 'pausa' ? 'Pausa: levante, beba água, respire.' : 'Bloco concluído.'}
          </p>
        </div>
        <div className="fx-actions">
          {land !== 0 && (
            <button className="fx-icon" onClick={() => setLand(land === 90 ? -90 : 90)} aria-label="Girar para o outro lado">
              <RefreshCw size={19} />
            </button>
          )}
          <button className={`fx-icon fx-land ${wide ? 'is-on' : ''}`} onClick={toggleLand} aria-pressed={land !== 0 || nativeLand} aria-label={land !== 0 || nativeLand ? 'Voltar o celular em pé' : 'Deitar o celular'}>
            <Smartphone size={20} />
          </button>
          {running && (
            <button className="fx-icon" onClick={toggleFull} aria-label={full ? 'Sair da tela cheia' : 'Tela cheia'}>
              {full ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
            </button>
          )}
          <button className="fx-icon" onClick={onClose} aria-label="Sair">
            <X size={20} />
          </button>
        </div>
      </header>

      {running && (
        <section className="fx-clock" aria-live="off">
          <p className="fx-phase">{phase === 'foco' ? 'Foco' : 'Pausa'}{blocks > 0 && ` · ${blocks} ${blocks === 1 ? 'bloco feito' : 'blocos feitos'}`}</p>
          <p className="fx-time" role="timer" aria-label={`${Math.floor(timer.left / 60)} minutos restantes`}>{mmss(timer.left)}</p>
          <span className="fx-track" aria-hidden="true">
            <i style={{ transform: `scaleX(${progress})` }} />
          </span>
        </section>
      )}

      {full && running && (
        <button className="fx-exit" onClick={toggleFull}>
          <Minimize2 size={16} /> Sair da tela cheia
        </button>
      )}

      <footer className="fx-panel">
        {phase === 'pronto' && (
          <>
            <div className="fx-plans" role="radiogroup" aria-label="Ritmo do foco">
              {FOCUS_PLANS.map((p) => (
                <button key={p.id} role="radio" aria-checked={plan.id === p.id} className={`fx-plan ${plan.id === p.id ? 'is-on' : ''}`} onClick={() => setPlan(p)}>
                  <b>{p.focus} min</b>
                  <small>{p.label}</small>
                  <small className="fx-rest">pausa de {p.rest}</small>
                </button>
              ))}
            </div>
            <button className="fx-main" onClick={begin}>
              <Play size={18} fill="currentColor" /> Começar
            </button>
          </>
        )}
        {running && (
          <div className="fx-row">
            <button className="fx-main" onClick={() => (timer.paused ? timer.resume() : timer.pause())}>
              {timer.paused ? <Play size={18} fill="currentColor" /> : <Pause size={18} fill="currentColor" />} {timer.paused ? 'Continuar' : 'Pausar'}
            </button>
            <button className="fx-ghost" onClick={finish}>
              <Square size={15} fill="currentColor" /> Encerrar
            </button>
          </div>
        )}
        {phase === 'fim' && (
          <>
            <p className="fx-done">{blocks > 0 ? `${blocks * plan.focus} minutos de foco hoje. Bom trabalho.` : 'Tudo bem parar. Cada minuto conta.'}</p>
            <div className="fx-row">
              <button className="fx-main" onClick={begin}>
                <RotateCcw size={17} /> Mais um bloco
              </button>
              <button className="fx-ghost" onClick={onClose}>
                Voltar
              </button>
            </div>
          </>
        )}
      </footer>
    </div>
  );
}

/** Céu azul, sol, nuvens passando e um gramado em camadas; o Lumbi sentado na grama, de olhos fechados. */
function FocusScene({ paused, wide }: { meditating?: boolean; paused: boolean; wide?: boolean }) {
  const s = useApp();
  return (
    <div className={`fx-scene ${paused ? 'is-paused' : ''}`} aria-hidden="true">
      {/* deitado, a cena mostra só a faixa do céu baixo, do sol e dos morros (o resto sobraria) */}
      <svg className="fx-sky" viewBox={wide ? '0 330 400 330' : '0 0 400 860'} preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="fxSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3F8FE6" />
            <stop offset="0.45" stopColor="#7DBDF5" />
            <stop offset="0.72" stopColor="#CDE9FF" />
          </linearGradient>
          <radialGradient id="fxSun" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFFBE8" />
            <stop offset="0.28" stopColor="#FFF3C4" stopOpacity="0.95" />
            <stop offset="0.6" stopColor="#FFF3C4" stopOpacity="0.25" />
            <stop offset="1" stopColor="#FFF3C4" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="fxFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#A9D9C0" />
            <stop offset="1" stopColor="#8CCBA6" />
          </linearGradient>
          <linearGradient id="fxMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7FC88A" />
            <stop offset="1" stopColor="#5FB06F" />
          </linearGradient>
          <linearGradient id="fxNear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5DB56A" />
            <stop offset="1" stopColor="#3F9554" />
          </linearGradient>
        </defs>
        <rect width="400" height="860" fill="url(#fxSky)" />
        <circle cx="318" cy="500" r="150" fill="url(#fxSun)" />
        <circle cx="318" cy="500" r="34" fill="#FFF8DC" />
        <g className="fx-cloud fx-cloud-a">
          <Cloud x={40} y={390} s={1} />
        </g>
        <g className="fx-cloud fx-cloud-b">
          <Cloud x={230} y={372} s={0.7} />
        </g>
        <g className="fx-cloud fx-cloud-c">
          <Cloud x={-40} y={420} s={0.55} />
        </g>
        {/* morros: longe (pálido), meio e perto */}
        <path d="M0 560 C70 520 140 530 210 548 S330 520 400 536 V860 H0 Z" fill="url(#fxFar)" />
        <path d="M0 610 C90 572 170 584 250 600 S360 590 400 598 V860 H0 Z" fill="url(#fxMid)" />
        <path d="M0 652 C80 628 170 622 240 634 S360 650 400 640 V860 H0 Z" fill="url(#fxNear)" />
        <path d="M0 652 C80 628 170 622 240 634 S360 650 400 640" fill="none" stroke="#8ED68E" strokeWidth="3" opacity="0.7" />
        {/* tufos de grama e florzinhas */}
        {[18, 64, 112, 300, 352, 386].map((x, i) => (
          <path key={i} d={`M${x} ${662 + (i % 3) * 14} q2 -12 4 -16 q1 9 3 12 q2 -10 5 -14 q0 11 2 16 z`} fill="#3E9A52" />
        ))}
        {[
          [40, 720, '#FFFFFF'],
          [92, 770, '#FFD86B'],
          [330, 708, '#FFFFFF'],
          [362, 790, '#FFB7C9'],
          [268, 800, '#FFFFFF'],
        ].map(([x, y, c], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 3.4} cy={Math.sin((a * Math.PI) / 180) * 3.4} r="2.6" fill={c as string} />
            ))}
            <circle r="1.9" fill="#F5B83A" />
          </g>
        ))}
        {/* árvore grande à esquerda: a sombra dela cai em cima do piquenique */}
        <ellipse cx="150" cy="668" rx="150" ry="22" fill="#2F7F45" opacity="0.28" />
        <path d="M58 664 Q66 600 62 520 Q60 470 70 440 L96 440 Q92 500 96 560 Q100 620 112 664 Z" fill="#9C6A44" />
        <path d="M84 450 Q90 520 96 600 Q100 640 112 664 H100 Q88 620 84 560 Q80 500 82 450 Z" fill="#7E5233" />
        <path d="M74 520 Q50 500 30 470 M90 490 Q120 470 140 446" stroke="#9C6A44" strokeWidth="9" fill="none" strokeLinecap="round" />
        <g className="fx-tree">
          {[
            [30, 440, 58, '#4E9E5C'],
            [140, 430, 62, '#4E9E5C'],
            [84, 372, 74, '#5AAE66'],
            [20, 380, 48, '#5AAE66'],
            [160, 370, 52, '#5AAE66'],
            [92, 440, 56, '#6CC077'],
            [44, 330, 46, '#6CC077'],
            [130, 318, 48, '#6CC077'],
          ].map(([x, y, r, c], i) => (
            <circle key={i} cx={x as number} cy={y as number} r={r as number} fill={c as string} />
          ))}
          {[[60, 350], [110, 400], [150, 342], [30, 410], [90, 300]].map(([x, y], i) => (
            <circle key={`h${i}`} cx={x} cy={y} r="14" fill="#8ED68E" opacity="0.55" />
          ))}
          {[[118, 452], [40, 470], [160, 400]].map(([x, y], i) => (
            <g key={`f${i}`}>
              <circle cx={x} cy={y} r="6" fill="#F26D6D" />
              <path d={`M${x} ${y - 6} q2 -4 5 -4`} stroke="#3E7A3E" strokeWidth="1.6" fill="none" />
            </g>
          ))}
        </g>
      </svg>
      {/* folhinhas caindo devagar e borboletas */}
      <span className="fx-leaves">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} style={{ left: `${[8, 22, 36, 14][i]}%`, animationDelay: `${i * -3.2}s` }} />
        ))}
      </span>
      <span className="fx-fly fx-fly-a" />
      <span className="fx-fly fx-fly-b" />
      <div className="fx-pet">
        <svg className="fx-picnic" viewBox="0 0 300 120">
          <defs>
            <pattern id="fxCheck" width="36" height="20" patternUnits="userSpaceOnUse">
              <rect width="36" height="20" fill="#FFFFFF" />
              <rect width="18" height="10" fill="#F28B8B" />
              <rect x="18" y="10" width="18" height="10" fill="#F28B8B" />
              <rect x="18" width="18" height="10" fill="#F9C2C2" />
              <rect y="10" width="18" height="10" fill="#F9C2C2" />
            </pattern>
          </defs>
          <ellipse cx="150" cy="108" rx="148" ry="11" fill="rgba(30,80,40,0.25)" />
          <path d="M44 34 H256 L296 100 H4 Z" fill="url(#fxCheck)" />
          <path d="M4 100 H296 L292 108 H8 Z" fill="#D96A6A" />
          {/* xícara de chá com fumacinha */}
          <ellipse cx="52" cy="86" rx="20" ry="5" fill="#FFFFFF" />
          <path d="M38 64 H66 L63 82 Q52 88 41 82 Z" fill="#FFFFFF" />
          <path d="M66 68 q9 0 9 6 t-9 6" stroke="#FFFFFF" strokeWidth="3.4" fill="none" />
          <ellipse cx="52" cy="64" rx="14" ry="3.4" fill="#C98545" />
          <path className="fx-steam" d="M46 58 q-4 -6 0 -12 t0 -12 M56 58 q4 -6 0 -12 t0 -12" stroke="#FFFFFF" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          {/* cesta de piquenique */}
          <path d="M222 54 Q248 18 274 54" stroke="#B98257" strokeWidth="5" fill="none" />
          <path d="M210 54 H286 L278 92 H218 Z" fill="#D8A86A" />
          <path d="M214 66 H282 M216 78 H280" stroke="#B98257" strokeWidth="2.4" strokeDasharray="7 4" />
          <path d="M208 52 H288 V60 H208 Z" fill="#C9935A" />
          <path d="M214 52 Q232 40 248 52 Z" fill="#F28B8B" />
          <circle cx="262" cy="47" r="8" fill="#F26D6D" />
          <path d="M262 39 q3 -5 7 -4" stroke="#3E7A3E" strokeWidth="2" fill="none" />
        </svg>
        <div className="fx-pet-body">
          <DogPose kind="senta" fur={s.pet.fur} outfit={s.pet.outfit} width={168} label="" />
        </div>
      </div>
    </div>
  );
}

function Cloud({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="60" cy="38" rx="62" ry="16" fill="#E6F2FF" />
      <circle cx="30" cy="28" r="20" fill="#FFFFFF" />
      <circle cx="58" cy="18" r="26" fill="#FFFFFF" />
      <circle cx="90" cy="28" r="20" fill="#FFFFFF" />
      <rect x="12" y="26" width="96" height="16" rx="8" fill="#FFFFFF" />
    </g>
  );
}

// ---------- Relaxar (a luz desce pelo corpo do Lumbi) ----------

const SCAN_Y: Record<string, number> = { Pés: 90, Pernas: 80, Barriga: 66, Mãos: 70, Ombros: 50, Rosto: 40, 'Corpo todo': 62 };

function BodyScan({ onClose }: { onClose: () => void }) {
  const [i, setI] = useState(0);
  const end = i >= BODY_SCAN.length;
  const part = BODY_SCAN[Math.min(i, BODY_SCAN.length - 1)];
  const all = part.part === 'Corpo todo';
  return (
    <ToolScreen title="Relaxar" sub={end ? 'Corpo mais leve' : `${i + 1} de ${BODY_SCAN.length} · ${part.part}`} theme="lavanda" onClose={onClose}>
      <div className="grid justify-items-center gap-4 text-center">
        <div className="scan-stage">
          <PetBig mood={end ? 'feliz' : 'calmo'} size={220} />
          {!end && <span className={`scan-band ${all ? 'scan-all' : ''}`} style={{ top: `${SCAN_Y[part.part] ?? 60}%` }} />}
          {end && <Burst emoji="💜" k={1} />}
        </div>
        {end ? (
          <>
            <p className="tool-text font-display text-[26px] font-bold">Fica mais um pouquinho aqui, bem soltinho.</p>
            <button className="btn btn-primary w-full" onClick={onClose}>
              Voltar
            </button>
          </>
        ) : (
          <>
            <span className="chip chip-plain">{part.part}</span>
            <p className="tool-text min-h-[80px] font-display text-[24px] font-bold leading-snug">{part.text}</p>
            <div className="flex gap-1.5">
              {BODY_SCAN.map((_, k) => (
                <span key={k} className={`cycle-dot ${k < i ? 'is-done' : k === i ? 'is-now' : ''}`} />
              ))}
            </div>
            <button className="btn btn-primary w-full" onClick={() => setI(i + 1)}>
              Próximo
            </button>
          </>
        )}
      </div>
    </ToolScreen>
  );
}

// ---------- Para dormir (cada passo acende uma estrela) ----------

function SleepRoutine({ onClose, onBreath }: { onClose: () => void; onBreath: () => void }) {
  const [done, setDone] = useState<string[]>([]);
  const all = done.length === SLEEP_ROUTINE.length;
  return (
    <ToolScreen title="Para dormir" sub={all ? 'Prontinho pra dormir' : `${done.length} de ${SLEEP_ROUTINE.length} estrelas acesas`} theme="noite" onClose={onClose}>
      <div className="sleep-sky" aria-hidden="true">
        {SLEEP_ROUTINE.map((r, k) => (
          <span key={r.id} className={`sleep-star ${done.includes(r.id) ? 'is-on' : ''}`} style={{ left: `${10 + k * 16}%`, top: `${k % 2 ? 14 : 44}%` }}>
            ★
          </span>
        ))}
      </div>
      <div className="relative flex justify-center">
        <PetBig mood="dormindo" size={170} className="sleep-breathe" />
        <span className="blanket blanket-on !w-[150px] !h-[64px]" aria-hidden="true" />
        <span className="zzz-rise" aria-hidden="true">
          <span>z</span>
          <span>z</span>
          <span>Z</span>
        </span>
      </div>
      <div className="grid gap-2">
        {SLEEP_ROUTINE.map((r) => (
          <button key={r.id} className="opt" aria-pressed={done.includes(r.id)} onClick={() => setDone(done.includes(r.id) ? done.filter((x) => x !== r.id) : [...done, r.id])}>
            <span className="tool-ico" style={{ background: done.includes(r.id) ? '#FFF1A8' : 'var(--soft-btn)' }} aria-hidden="true">
              <Glyph e={done.includes(r.id) ? '⭐' : r.emoji} size={30} />
            </span>
            <span className="min-w-0 flex-1">{r.text}</span>
          </button>
        ))}
      </div>
      <button className="btn btn-primary" onClick={onBreath}>
        <Glyph e="🌙" size={22} /> Respiração para dormir
      </button>
    </ToolScreen>
  );
}

// ---------- Afirmações ----------

function Affirmations({ onClose }: { onClose: () => void }) {
  const [i, setI] = useState(() => hashStr(todayKey()) % AFFIRMATIONS.length);
  const [burst, setBurst] = useState(0);
  const pet = useRef<HTMLDivElement>(null);
  return (
    <ToolScreen title="Afirmações" sub="Leia em voz alta, se tiver coragem 💛" theme="rosa" onClose={onClose}>
      <div className="grid justify-items-center gap-3 text-center">
        <div ref={pet} className="relative">
          <PetBig mood="feliz" size={150} />
          <Burst emoji="💖" k={burst} />
        </div>
        <figure className="affirm-card" key={i}>
          <span className="affirm-quote" aria-hidden="true">
            “
          </span>
          <p className="font-display text-[27px] font-bold leading-snug">{AFFIRMATIONS[i]}</p>
        </figure>
        <div className="flex w-full gap-2">
          <button className="btn btn-soft flex-1" onClick={() => (setI((i + 1) % AFFIRMATIONS.length), hop(pet.current))}>
            Outra
          </button>
          <button className="btn btn-primary flex-1" onClick={() => (addJar(AFFIRMATIONS[i]), setBurst(Date.now()), toast('Guardada no pote'))}>
            Guardar no pote
          </button>
        </div>
      </div>
    </ToolScreen>
  );
}

// ---------- Pote de coisas boas (o pote enche de bilhetinhos) ----------

const PAPER = ['#FFD660', '#FF9AB0', '#93CCF5', '#93D6A9', '#B39AE6', '#FFB38A'];

function JarArt({ count, dropKey }: { count: number; dropKey: number }) {
  const n = Math.min(count, 36);
  return (
    <svg viewBox="0 0 200 220" width="190" height="209" aria-hidden="true">
      <rect x="62" y="12" width="76" height="20" rx="6" fill="#B07A52" />
      <rect x="58" y="28" width="84" height="10" rx="5" fill="#8A5A3B" />
      <path d="M50 44 Q48 38 58 38 L142 38 Q152 38 150 44 L158 190 Q160 208 140 208 L60 208 Q40 208 42 190 Z" fill="#E6F4FF" fillOpacity="0.55" stroke="#BFDDF2" strokeWidth="4" />
      {Array.from({ length: n }, (_, k) => {
        const row = Math.floor(k / 6);
        const col = k % 6;
        const x = 62 + col * 15 + (row % 2) * 7;
        const y = 192 - row * 15;
        const last = k === n - 1 && dropKey > 0;
        return (
          <g key={k} className={last ? 'jar-drop' : undefined} style={last ? { transformOrigin: `${x}px ${y}px` } : undefined}>
            <rect x={x - 7} y={y - 6} width="14" height="11" rx="3" fill={PAPER[k % PAPER.length]} transform={`rotate(${((k * 37) % 50) - 25} ${x} ${y})`} />
          </g>
        );
      })}
      <path d="M62 60 Q58 120 64 180" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.6" />
    </svg>
  );
}

function Jar({ onClose }: { onClose: () => void }) {
  const s = useApp();
  const [text, setText] = useState('');
  const [drawn, setDrawn] = useState<string | null>(null);
  const [dropKey, setDropKey] = useState(0);
  const [mood, setMoodPet] = useState<PetMood>('feliz');
  const note = s.jar.find((n) => n.id === drawn);
  return (
    <ToolScreen title="Pote de coisas boas" sub={`${s.jar.length} ${s.jar.length === 1 ? 'bilhete' : 'bilhetes'} guardados`} theme="jardim" onClose={onClose}>
      <div className="flex items-end justify-center gap-2">
        <PetBig mood={mood} size={120} />
        <JarArt count={s.jar.length} dropKey={dropKey} />
      </div>
      <p className="tool-text text-center text-[15px]">Guarde uma coisa boa por dia, mesmo pequenininha. No dia ruim, tire um bilhete e lembre.</p>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          addJar(text);
          setText('');
          setDropKey(Date.now());
          setMoodPet('animado');
          setTimeout(() => setMoodPet('feliz'), 1200);
          toast('No pote!');
        }}
      >
        <label className="sr-only" htmlFor="jar-text">
          Uma coisa boa
        </label>
        <input id="jar-text" className="field min-w-0 flex-1" maxLength={140} placeholder="Ex.: o café de hoje tava bom" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn btn-primary shrink-0" type="submit" disabled={!text.trim()}>
          Guardar
        </button>
      </form>
      {s.jar.length > 0 && (
        <button className="btn btn-soft" onClick={() => setDrawn(s.jar[Math.floor(Math.random() * s.jar.length)].id)}>
          <Shuffle size={18} /> Tirar um bilhete
        </button>
      )}
      {note && (
        <figure className="paper-note" key={note.id} style={{ background: PAPER[hashStr(note.id) % PAPER.length] }}>
          <blockquote className="font-display text-[20px] font-semibold leading-snug">{note.text}</blockquote>
          <figcaption className="mt-1 flex items-center justify-between text-[13px] font-bold opacity-70">
            {formatDay(note.date)}
            <button className="underline" onClick={() => (deleteJar(note.id), setDrawn(null))}>
              apagar
            </button>
          </figcaption>
        </figure>
      )}
    </ToolScreen>
  );
}

// ---------- Quizzes ----------

