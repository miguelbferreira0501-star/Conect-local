// História do começo: o filhotinho da caixa de papelão. À noite, na chuva, ele está sozinho e com lágrimas nos olhos.
// A pessoa chega perto e faz carinho (toque ou passada de dedo): no primeiro as lágrimas somem e ele sorri de olhinho
// fechado; no segundo levanta as orelhas, balança as patinhas e fica olhando para ela. Aí ela leva ele para casa.
// A chuva (gotas e barulho) é a mesma do começo ao fim e só vai sumindo na hora de ir para casa.
// São cinco vídeos curtos da mesma cena, com a câmera parada, que emendam um no outro: três que repetem (triste, confia,
// feliz) e dois de passagem (carinho, alegria). Com "reduzir movimento", são imagens paradas.
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { play, startLoop } from '../lib/sound';
import { rain } from '../lib/particles';
import { StormClouds } from './StormClouds';
import { prefersReducedMotion } from '../lib/util';
import triste from '../assets/historia/triste.mp4';
import carinho from '../assets/historia/carinho.mp4';
import confia from '../assets/historia/confia.mp4';
import alegria from '../assets/historia/alegria.mp4';
import feliz from '../assets/historia/feliz.mp4';
import tristeImg from '../assets/historia/triste.webp';
import confiaImg from '../assets/historia/confia.webp';
import alegriaImg from '../assets/historia/alegria.webp';
import felizImg from '../assets/historia/feliz.webp';

type Clip = 'triste' | 'carinho' | 'confia' | 'alegria' | 'feliz';
type Scene = 'rua' | 'caixa' | 'medo' | 'carinho' | 'confia' | 'alegria' | 'feliz' | 'casa';

const CLIPS: { id: Clip; src: string; loop: boolean }[] = [
  { id: 'triste', src: triste, loop: true },
  { id: 'carinho', src: carinho, loop: false },
  { id: 'confia', src: confia, loop: true },
  { id: 'alegria', src: alegria, loop: false },
  { id: 'feliz', src: feliz, loop: true },
];
const CLIP: Record<Scene, Clip> = { rua: 'triste', caixa: 'triste', medo: 'triste', carinho: 'carinho', confia: 'confia', alegria: 'alegria', feliz: 'feliz', casa: 'feliz' };
const PARADA: Record<Clip, string> = { triste: tristeImg, carinho: confiaImg, confia: confiaImg, alegria: alegriaImg, feliz: felizImg };
/** Depois de cada vídeo de passagem vem a próxima cena. O tempo é uma garantia, caso o celular não toque o vídeo. */
const PASSAGEM: Partial<Record<Scene, { to: Scene; ms: number }>> = { carinho: { to: 'confia', ms: 2100 }, alegria: { to: 'feliz', ms: 4800 } };

const COMECANDO = 'Isso… ele está começando a confiar. Mais um pouquinho?';
const GOSTOU = 'Olha só! Ele gostou de você. Vamos levar ele para casa?';
const LINES: Record<Scene, string> = {
  rua: 'Numa esquina fria, alguém deixou uma caixinha de papelão…',
  caixa: 'Dentro dela, um filhotinho sozinho. Faz dias que ninguém para.',
  medo: 'Ele está com medo… Faça carinho bem devagar.',
  carinho: COMECANDO,
  confia: COMECANDO,
  alegria: GOSTOU,
  feliz: GOSTOU,
  casa: 'Agora ele tem uma casa. E tem você.',
};

/** Texto que aparece letra por letra. */
function useTyped(text: string, wait: boolean, speed = 30) {
  // guarda de qual frase são as letras: quando a frase muda, a conta já recomeça do zero
  const [st, setSt] = useState({ text, n: 0 });
  const n = prefersReducedMotion() ? text.length : st.text === text ? st.n : 0;
  useEffect(() => {
    if (wait || n >= text.length) return;
    const t = setTimeout(() => setSt({ text, n: n + 1 }), n === 0 ? 300 : speed);
    return () => clearTimeout(t);
  }, [n, text, speed, wait]);
  return { shown: text.slice(0, n), rest: text.slice(n), done: n >= text.length };
}

/** Os vídeos empilhados. O novo só aparece quando o primeiro quadro dele já está pronto, então a troca não pisca. */
function Filme({ clip, onEnd }: { clip: Clip; onEnd: (c: Clip) => void }) {
  const els = useRef<Partial<Record<Clip, HTMLVideoElement | null>>>({});
  const [top, setTop] = useState<Clip | null>(null);
  const [under, setUnder] = useState<Clip | null>(null);
  const cur = useRef<Clip | null>(null);

  useEffect(() => {
    const v = els.current[clip];
    if (!v) return;
    let off = false;
    let t = 0;
    const show = () => {
      if (off || cur.current === clip) return;
      const old = cur.current;
      cur.current = clip;
      setUnder(old);
      setTop(clip);
      t = window.setTimeout(() => {
        for (const c of CLIPS) if (c.id !== clip) els.current[c.id]?.pause();
        setUnder(null);
      }, 260);
    };
    v.currentTime = 0;
    v.play().catch(() => undefined);
    if ('requestVideoFrameCallback' in v) v.requestVideoFrameCallback(show);
    else (v as HTMLVideoElement).addEventListener('timeupdate', show, { once: true });
    return () => {
      off = true;
      clearTimeout(t);
    };
  }, [clip]);

  // o celular pausa o vídeo sozinho (app em segundo plano, economia de bateria): volta ao abrir de novo ou ao tocar na tela
  useEffect(() => {
    const wake = () => {
      const v = els.current[clip];
      if (!document.hidden && v?.paused && !v.ended) v.play().catch(() => undefined);
    };
    document.addEventListener('visibilitychange', wake);
    document.addEventListener('pointerdown', wake);
    return () => {
      document.removeEventListener('visibilitychange', wake);
      document.removeEventListener('pointerdown', wake);
    };
  }, [clip]);

  return (
    <>
      {CLIPS.map((c) => (
        <video
          key={c.id}
          ref={(el) => void (els.current[c.id] = el)}
          className={`${c.id === top ? 'is-top' : c.id === under ? 'is-under' : ''} ${c.loop ? '' : 'is-soft'}`}
          src={c.src}
          loop={c.loop}
          onEnded={() => onEnd(c.id)}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
        />
      ))}
    </>
  );
}

interface Mark {
  id: number;
  x: number;
  y: number;
  heart: boolean;
}
const CORES = ['#ff7d95', '#ff9fae', '#ffc2a6'];

export function StoryIntro({ onDone, entrance }: { onDone: () => void; entrance?: boolean }) {
  const still = prefersReducedMotion();
  const [scene, setScene] = useState<Scene>('rua');
  // Chegando da tela de boas-vindas: as nuvens que fecharam a tela se abrem mostrando a rua.
  const [clouds, setClouds] = useState(!!entrance);
  const typed = useTyped(LINES[scene], clouds && !still);
  const more = useRef(false);

  // Chuva de verdade (canvas) com o barulhinho, sem parar até a tela clarear no fim.
  const [leaving, setLeaving] = useState(false);
  const rainCv = useRef<HTMLCanvasElement>(null);
  const rainFx = useRef<ReturnType<typeof rain> | null>(null);
  useEffect(() => {
    if (still || !rainCv.current) return;
    rainFx.current = rain(rainCv.current, { ground: 0.86 });
    return () => rainFx.current?.stop();
  }, [still]);
  useEffect(() => {
    if (still) return;
    if (leaving) rainFx.current?.setLevel(0);
    else return startLoop('chuva');
  }, [leaving, still]);

  useEffect(() => {
    if (scene !== 'rua' || !typed.done) return;
    const t = window.setTimeout(() => setScene('caixa'), 1300);
    return () => clearTimeout(t);
  }, [scene, typed.done]);
  const advance = useCallback(() => {
    const p = PASSAGEM[scene];
    if (!p) return;
    // tocou de novo enquanto ele ainda se aconchegava: já passa para a alegria
    const skip = p.to === 'confia' && more.current;
    more.current = false;
    setScene(skip ? 'alegria' : p.to);
  }, [scene]);
  useEffect(() => {
    const p = PASSAGEM[scene];
    if (!p) return;
    const t = window.setTimeout(advance, still ? p.ms / 3 : p.ms);
    return () => clearTimeout(t);
  }, [scene, still, advance]);

  // Corações e a luzinha do carinho
  const [marks, setMarks] = useState<Mark[]>([]);
  const nextId = useRef(0);
  const addMarks = useCallback((list: Omit<Mark, 'id'>[]) => {
    const made = list.map((m) => ({ ...m, id: ++nextId.current }));
    setMarks((v) => [...v.slice(-24), ...made]);
  }, []);
  const drop = (id: number) => setMarks((v) => v.filter((m) => m.id !== id));

  const canPet = scene === 'medo' || !!PASSAGEM[scene] || scene === 'confia' || scene === 'feliz';
  const pet = (x: number, y: number) => {
    if (!canPet) return;
    const n = scene === 'feliz' || scene === 'alegria' ? 3 : 1;
    addMarks([{ x, y, heart: false }, ...Array.from({ length: n }, () => ({ x: x + Math.random() * 50 - 25, y: y - 14 - Math.random() * 14, heart: true }))]);
    navigator.vibrate?.(12);
    play('coracao');
    if (scene === 'medo') setScene('carinho');
    else if (scene === 'carinho') more.current = true;
    else if (scene === 'confia' || scene === 'feliz') setScene('alegria'); // já feliz: comemora de novo
  };
  const drag = useRef<{ x: number; y: number; d: number } | null>(null);
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, d: 0 };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* sem captura: o toque vale do mesmo jeito */
    }
    pet(e.clientX, e.clientY);
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const g = drag.current;
    if (!g) return;
    g.d += Math.hypot(e.clientX - g.x, e.clientY - g.y);
    g.x = e.clientX;
    g.y = e.clientY;
    if (g.d > 70) {
      g.d = 0;
      pet(g.x, g.y);
    }
  };
  const up = () => (drag.current = null);

  // Levar para casa: corações, a tela esquenta e o app continua.
  const done = useRef(onDone);
  done.current = onDone;
  const takeHome = () => {
    play('pulo');
    setScene('casa');
    const w = window.innerWidth;
    const h = window.innerHeight;
    addMarks(Array.from({ length: 10 }, () => ({ x: w * (0.15 + Math.random() * 0.7), y: h * (0.38 + Math.random() * 0.06), heart: true })));
  };
  useEffect(() => {
    if (scene !== 'casa' || !typed.done) return;
    const a = window.setTimeout(() => setLeaving(true), still ? 400 : 1300);
    const b = window.setTimeout(() => done.current(), still ? 500 : 2200);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [scene, typed.done, still]);

  const hint = (scene === 'medo' || scene === 'confia') && typed.done;

  return createPortal(
    <div className="cxa" role="dialog" aria-modal="true" aria-label="Como tudo começou">
      <div className="cxa-cena">
        <img src={PARADA[CLIP[scene]]} alt="" draggable={false} />
        {!still && <Filme clip={CLIP[scene]} onEnd={(c) => c === CLIP[scene] && advance()} />}
        <button
          className="cxa-toque"
          disabled={!canPet}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onClick={(e) => {
            // teclado e leitor de tela (o toque do dedo já valeu no pointerdown)
            if (e.detail !== 0) return;
            const r = e.currentTarget.getBoundingClientRect();
            pet(r.x + r.width * 0.45, r.y + r.height * 0.4);
          }}
          aria-label="Fazer carinho no filhotinho"
        />
        <div className={`cxa-dica ${hint ? 'is-on' : ''}`} aria-hidden="true">
          <i />
          <i />
          <svg viewBox="0 0 48 56">
            <path d="M16 30V9a5 5 0 0 1 10 0v15l12 3c4 1 6 4 6 8 0 10-5 18-16 18-9 0-13-5-17-13l-6-10c-2-4 3-7 6-4z" fill="#fff" stroke="#3a2f5c" strokeWidth="3" strokeLinejoin="round" />
          </svg>
        </div>
        <p className="cxa-texto">
          <span aria-hidden="true">
            {typed.shown}
            <span className="cxa-resto">{typed.rest}</span>
          </span>
          <span className="cxa-ler" aria-live="polite">
            {LINES[scene]}
          </span>
        </p>
      </div>
      <canvas ref={rainCv} className="cxa-chuva" aria-hidden="true" />
      <div className={`cxa-calor ${scene === 'casa' ? 'is-on' : ''}`} aria-hidden="true" />
      <div className="cxa-marcas" aria-hidden="true">
        {marks.map((m) =>
          m.heart ? (
            <svg
              key={m.id}
              className="cxa-cor"
              viewBox="0 0 24 22"
              style={{ left: m.x, top: m.y, '--x': `${((m.id * 37) % 60) - 30}px`, '--e': 0.7 + ((m.id * 13) % 10) / 16, '--r': `${((m.id * 23) % 40) - 20}deg`, animationDelay: `${(m.id % 4) * 0.07}s` } as CSSProperties}
              onAnimationEnd={() => drop(m.id)}
            >
              <path d="M12 21C5 15 1 11.5 1 7a5.8 5.8 0 0 1 11-2.6A5.8 5.8 0 0 1 23 7c0 4.500-4 8-11 14z" fill={CORES[m.id % 3]} />
            </svg>
          ) : (
            <span key={m.id} className="cxa-luz" style={{ left: m.x, top: m.y }} onAnimationEnd={() => drop(m.id)} />
          ),
        )}
      </div>
      <button className="cxa-pular" onClick={onDone}>
        Pular
      </button>
      <div className="cxa-acoes">
        {scene === 'caixa' && typed.done && (
          <button className="cxa-botao" onClick={() => (play('toque'), setScene('medo'))}>
            Chegar perto
          </button>
        )}
        {(scene === 'feliz' || (scene === 'alegria' && typed.done)) && (
          <button className="cxa-botao" onClick={takeHome}>
            Levar ele para casa
          </button>
        )}
      </div>
      <div className={`cxa-fim ${leaving ? 'is-on' : ''}`} aria-hidden="true" />
      {clouds && <StormClouds mode="abrir" onDone={() => setClouds(false)} />}
    </div>,
    document.body,
  );
}
