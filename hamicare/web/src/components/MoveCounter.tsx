// "Mexer o corpo" (Lumbi+): a câmera conta os movimentos enquanto o Lumbi torce por você.
// Exercícios leves, sem academia e sem equipamento, para quem está parado há tempo ou sem energia.
// A imagem não é gravada e não sai do celular: só os pontos do corpo são usados, na hora, para contar.
import { Alive } from './LivePet';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Armchair, Check, ChevronLeft, Footprints, Hand, Lock, PersonStanding, Play, ShieldCheck, Smartphone, Sparkles, X, type LucideIcon } from 'lucide-react';
import { Hamster } from './Hamster';
import { Glyph } from './art';
import { burstConfetti } from '../lib/confetti';
import { play } from '../lib/sound';
import { claudeRuntime } from '../lib/platform';
import { getState, logEvent, todayKey, useApp } from '../lib/store';
import { BONES, loadPose, type PoseDetector } from '../lib/pose';
import { cheer, EXERCISES, framed, newCounter, step, type Counter, type Exercise, type Pt } from '../logic/reps';

type Stage = 'escolher' | 'camera' | 'fim';
type Status = 'abrindo' | 'ao-vivo' | 'bloqueada' | 'sem-camera' | 'erro';

const DAY_KEY = 'lumbi:movimento';
/** Cor de cada movimento (a mesma paleta dos cartões do Crescer: um tom só, suave) e o ícone de traço. */
const TONES: Record<string, string> = { sentar: '#D9773A', bracos: '#B8902A', marcha: '#3A7FC9', agachamento: '#CF4F76', polichinelo: '#6A5BD6' };
const ICONS: Record<string, LucideIcon> = { sentar: Armchair, bracos: Hand, marcha: Footprints, agachamento: PersonStanding, polichinelo: Sparkles };
const GOAL_LABELS = ['Leve', 'Médio', 'Desafio'];
/** Movimentos feitos hoje (só neste aparelho). */
function todayTotal(): number {
  try {
    const v = JSON.parse(localStorage.getItem(DAY_KEY) ?? 'null');
    return v?.day === todayKey() ? Number(v.n) || 0 : 0;
  } catch {
    return 0;
  }
}
function addToday(n: number) {
  try {
    localStorage.setItem(DAY_KEY, JSON.stringify({ day: todayKey(), n: todayTotal() + n }));
  } catch {
    /* sem armazenamento: só não guarda o total do dia */
  }
}

export function MoveCounter({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [stage, setStage] = useState<Stage>('escolher');
  const [ex, setEx] = useState<Exercise>(EXERCISES[0]);
  const [goal, setGoal] = useState(EXERCISES[0].goals[1]);
  const [done, setDone] = useState(0);
  useEffect(() => {
    if (open) setStage('escolher');
  }, [open]);
  if (!open) return null;

  const finish = (count: number) => {
    setDone(count);
    if (count > 0) addToday(count);
    // Recompensa do dia (uma vez por dia, como os outros momentos de bem-estar) a partir da metade da meta.
    if (count >= Math.ceil(goal / 2)) logEvent('movimento');
    setStage(count > 0 ? 'fim' : 'escolher');
  };

  return createPortal(
    <div className="mv" role="dialog" aria-modal="true" aria-label="Mexer o corpo">
      {stage === 'escolher' && <Pick ex={ex} goal={goal} onEx={(e) => (setEx(e), setGoal(e.goals[1]))} onGoal={setGoal} onStart={() => setStage('camera')} onClose={onClose} />}
      {stage === 'camera' && <Live ex={ex} goal={goal} onFinish={finish} onBack={() => setStage('escolher')} />}
      {stage === 'fim' && <Done ex={ex} goal={goal} count={done} onAgain={() => setStage('escolher')} onClose={onClose} />}
    </div>,
    document.body,
  );
}

function Pick({ ex, goal, onEx, onGoal, onStart, onClose }: { ex: Exercise; goal: number; onEx: (e: Exercise) => void; onGoal: (n: number) => void; onStart: () => void; onClose: () => void }) {
  const s = useApp();
  const total = todayTotal();
  return (
    <div className="mv-pick" style={{ '--t': TONES[ex.id] ?? '#3E9B6A' } as CSSProperties}>
      <header className="mv-head">
        <button className="mv-round" onClick={onClose} aria-label="Fechar">
          <X size={22} />
        </button>
        <span className="mv-plus">Lumbi+</span>
      </header>
      <div className="mv-hero">
        <Alive><Hamster fur={s.pet.fur} phase={s.pet.phase} outfit={s.pet.outfit} mood="feliz" size={120} label="" /></Alive>
        <div>
          <h2>Mexer o corpo</h2>
          <p>Escolha um movimento leve. A câmera conta para você e {s.pet.gender === 'menina' ? 'a' : 'o'} {s.pet.name} torce junto.</p>
          {total > 0 && <p className="mv-today">Hoje você já fez {total} {total === 1 ? 'movimento' : 'movimentos'}</p>}
        </div>
      </div>

      <ul className="mv-list" role="radiogroup" aria-label="Movimento">
        {EXERCISES.map((e) => {
          const Icon = ICONS[e.id];
          return (
          <li key={e.id}>
            <button role="radio" aria-checked={e.id === ex.id} className={`mv-ex ${e.id === ex.id ? 'is-on' : ''}`} style={{ '--t': TONES[e.id] ?? '#3E9B6A' } as CSSProperties} onClick={() => onEx(e)}>
              <span className="mv-ex-icon" aria-hidden="true">
                {Icon ? <Icon size={24} strokeWidth={2.2} /> : <Glyph e={e.emoji} size={28} />}
              </span>
              <span className="min-w-0 flex-1 text-left">
                <b>{e.title}</b>
                <small>{e.how}</small>
                {e.seated && <em>Dá para fazer sentado</em>}
              </span>
              <span className="mv-ex-check" aria-hidden="true">
                <Check size={15} strokeWidth={3.4} />
              </span>
            </button>
          </li>
          );
        })}
      </ul>

      <section className="mv-goal">
        <h3>Quantas vezes?</h3>
        <div role="radiogroup" aria-label="Quantas vezes">
          {ex.goals.map((g, i) => (
            <button key={g} role="radio" aria-checked={g === goal} className={g === goal ? 'is-on' : ''} onClick={() => onGoal(g)}>
              <b>{g}</b>
              <small>{GOAL_LABELS[i]}</small>
            </button>
          ))}
        </div>
      </section>

      <div className="mv-tips">
        <p>
          <span className="mv-tip-icon" style={{ '--tone': '#3A7FC9' } as CSSProperties}>
            <Smartphone size={18} strokeWidth={2.6} />
          </span>
          {ex.frame}
        </p>
        <p>
          <span className="mv-tip-icon" style={{ '--tone': '#3E9B6A' } as CSSProperties}>
            <ShieldCheck size={18} strokeWidth={2.6} />
          </span>
          A câmera só conta os movimentos: a imagem não é gravada e não sai do celular. Vá no seu ritmo; se sentir dor, tontura ou falta de ar, pare. Se você tem alguma condição de saúde, converse com um profissional antes.
        </p>
      </div>

      <button className="mv-start" onClick={onStart}>
        <Play size={18} fill="currentColor" strokeWidth={0} /> Começar
      </button>
    </div>
  );
}

function Live({ ex, goal, onFinish, onBack }: { ex: Exercise; goal: number; onFinish: (count: number) => void; onBack: () => void }) {
  const s = useApp();
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const counter = useRef<Counter>(newCounter(ex.id));
  const [count, setCount] = useState(0);
  const [status, setStatus] = useState<Status>('abrindo');
  const [inFrame, setInFrame] = useState(true);
  const [pop, setPop] = useState(0);
  const finished = useRef(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let raf = 0;
    let alive = true;
    let lock: { release: () => Promise<void> } | null = null;
    let lastDetect = 0;
    let lastSeen = performance.now();

    const draw = (pts: Pt[] | null) => {
      const cv = canvas.current;
      const v = video.current;
      if (!cv || !v) return;
      if (cv.width !== v.videoWidth || cv.height !== v.videoHeight) {
        cv.width = v.videoWidth;
        cv.height = v.videoHeight;
      }
      const ctx = cv.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (!pts) return;
      const W = cv.width;
      const H = cv.height;
      const r = Math.max(4, W / 90);
      ctx.lineWidth = r * 0.9;
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(126, 232, 214, 0.9)';
      for (const [a, b] of BONES) {
        const p = pts[a];
        const q = pts[b];
        if ((p.visibility ?? 1) < 0.5 || (q.visibility ?? 1) < 0.5) continue;
        ctx.beginPath();
        ctx.moveTo(p.x * W, p.y * H);
        ctx.lineTo(q.x * W, q.y * H);
        ctx.stroke();
      }
      ctx.fillStyle = '#FFFFFF';
      for (const i of [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) {
        const p = pts[i];
        if ((p.visibility ?? 1) < 0.5) continue;
        ctx.beginPath();
        ctx.arc(p.x * W, p.y * H, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (det: PoseDetector) => {
      const tick = () => {
        if (!alive) return;
        const now = performance.now();
        // ~15 quadros por segundo bastam para contar e poupam bateria.
        if (video.current && now - lastDetect > 66) {
          lastDetect = now;
          let pts: Pt[] | null = null;
          try {
            pts = det.detect(video.current, now);
          } catch {
            pts = null;
          }
          draw(pts);
          if (pts && framed(ex, pts)) lastSeen = now;
          setInFrame(now - lastSeen < 1200);
          const next = step(counter.current, pts, now);
          if (next.count !== counter.current.count) {
            play('acerto');
            navigator.vibrate?.(30);
            setCount(next.count);
            setPop((n) => n + 1);
            if (next.count >= goal && !finished.current) {
              finished.current = true;
              counter.current = next;
              setTimeout(() => alive && onFinish(next.count), 700);
              return;
            }
          }
          counter.current = next;
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) return setStatus('sem-camera');
      try {
        const [st, det] = await Promise.all([
          navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false }),
          loadPose(),
        ]);
        stream = st;
        if (!alive) return st.getTracks().forEach((t) => t.stop());
        const v = video.current!;
        v.srcObject = st;
        await v.play().catch(() => {});
        setStatus('ao-vivo');
        try {
          lock = await (navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } }).wakeLock?.request('screen') ?? null;
        } catch {
          lock = null;
        }
        loop(det);
      } catch (e) {
        const name = (e as { name?: string }).name;
        if (!alive) return;
        setStatus(name === 'NotAllowedError' || name === 'SecurityError' ? 'bloqueada' : name === 'NotFoundError' || name === 'OverconstrainedError' ? 'sem-camera' : 'erro');
      }
    })();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      lock?.release().catch(() => {});
    };
  }, [ex, goal]); // eslint-disable-line react-hooks/exhaustive-deps

  const pct = Math.min(1, count / goal);
  const R = 52;
  const C = 2 * Math.PI * R;

  return (
    <div className="mv-live">
      <header className="mv-head mv-head-dark">
        <button className="mv-round" onClick={onBack} aria-label="Voltar">
          <ChevronLeft size={24} />
        </button>
        <b>{ex.title}</b>
        <span className="w-11" />
      </header>

      <div className="mv-view">
        <video ref={video} className="mv-media" playsInline muted autoPlay />
        <canvas ref={canvas} className="mv-media" aria-hidden="true" />
        {status === 'abrindo' && <p className="mv-msg">Preparando a câmera…</p>}
        {(status === 'bloqueada' || status === 'sem-camera' || status === 'erro') && (
          <div className="mv-msg grid gap-2">
            <b className="font-display text-[20px]">{status === 'sem-camera' ? 'Não achamos uma câmera aqui' : status === 'erro' ? 'O contador não abriu neste aparelho' : 'A câmera não abriu'}</b>
            <span className="text-[14px] opacity-90">
              {claudeRuntime()
                ? 'Nesta versão de teste, dentro do app do Claude, a câmera pode ficar bloqueada. Libere a câmera para esta página ou teste no Lumbi instalado, onde ela funciona.'
                : status === 'bloqueada'
                  ? 'Libere a câmera para o Lumbi nas permissões do celular (Configurações → Apps → Lumbi → Permissões) e tente de novo.'
                  : status === 'erro'
                    ? 'Tente de novo daqui a pouco. Se continuar, atualize o app.'
                    : 'Este aparelho não tem câmera frontal disponível.'}
            </span>
          </div>
        )}
        {status === 'ao-vivo' && !inFrame && <p className="mv-hint">{ex.fullBody ? 'Afaste um pouco: preciso ver você inteiro, da cabeça aos pés.' : 'Fique de frente: preciso ver seus ombros e braços.'}</p>}
      </div>

      <div className="mv-bar">
        <div className="mv-ring" aria-live="polite" aria-label={`${count} de ${goal}`}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r={R} className="mv-ring-bg" />
            <circle cx="60" cy="60" r={R} className="mv-ring-fg" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} />
          </svg>
          <span key={pop} className="mv-num">
            {count}
            <small>de {goal}</small>
          </span>
        </div>
        <div className="mv-side">
          <div className="mv-pet">
            <Hamster fur={s.pet.fur} phase={s.pet.phase} outfit={s.pet.outfit} mood={count > 0 ? 'animado' : 'feliz'} size={64} label="" />
            <p className="mv-bubble">{cheer(count, goal)}</p>
          </div>
          <button className="mv-stop" onClick={() => onFinish(counter.current.count)}>
            {count > 0 ? 'Terminar' : 'Parar'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Done({ ex, goal, count, onAgain, onClose }: { ex: Exercise; goal: number; count: number; onAgain: () => void; onClose: () => void }) {
  const s = useApp();
  const box = useRef<HTMLDivElement>(null);
  const full = count >= goal;
  useEffect(() => {
    play(full ? 'festa' : 'pronto');
    if (full) burstConfetti(box.current, 34);
  }, [full]);
  return (
    <div className="mv-done" ref={box}>
      <Hamster fur={s.pet.fur} phase={s.pet.phase} outfit={s.pet.outfit} mood={full ? 'amor' : 'feliz'} size={170} label="" />
      <h2>{full ? 'Você conseguiu!' : 'Já é movimento!'}</h2>
      <p className="mv-big">
        {count} <span>{ex.title.toLowerCase()}</span>
      </p>
      <p>{full ? `${getState().pet.gender === 'menina' ? 'A' : 'O'} ${getState().pet.name} ficou orgulhos${getState().pet.gender === 'menina' ? 'a' : 'o'} de você. Seu corpo agradece.` : 'Cada movimento conta. Amanhã tem mais, no seu ritmo.'}</p>
      <div className="mv-done-btns">
        <button className="mv-start" onClick={onClose}>
          Pronto
        </button>
        <button className="mv-again" onClick={onAgain}>
          Fazer outro movimento
        </button>
      </div>
    </div>
  );
}

/** Botão de entrada (no Crescer e nas rotinas de movimento): abre o contador ou mostra o Lumbi+. */
export function MoveCounterTeaser({ locked, onOpen }: { locked: boolean; onOpen: () => void }) {
  return (
    <button className="mv-teaser" onClick={onOpen}>
      <Glyph e="📷" size={34} />
      <span className="min-w-0 flex-1 text-left">
        <b>Contar com a câmera</b>
        <small>Agachamento, braços, marcha… a câmera conta e o Lumbi torce.</small>
      </span>
      {locked ? (
        <span className="mv-lock">
          <Lock size={13} /> Plus
        </span>
      ) : (
        <span className="mv-lock is-open">Abrir</span>
      )}
    </button>
  );
}
