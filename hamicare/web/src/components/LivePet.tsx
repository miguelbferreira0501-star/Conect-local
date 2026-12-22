// O mascote reage ao toque de um jeito natural: um latidinho, pulinho, rabo abanando e os bracinhos batendo.
// Sozinho, ele respira, pisca, mexe a cabeça e as orelhas e abana o rabo.
import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Hamster, PetMotion, type DogPose } from './Hamster';
import { SleepingHami } from './SleepingHami';
import { useGaze } from './useGaze';
import { play, type SoundId } from '../lib/sound';
import { useApp } from '../lib/store';
import type { Outfit, PetMood } from '../types';
import type { Condition, HamiProp } from '../lib/hamiDay';

/**
 * Ações do Lumbi (tiradas da folha de poses que a dona do app desenhou): ele mesmo faz, com o corpo inteiro
 * animado. Um toque faz uma ação diferente; parado, de tempos em tempos ele faz uma sozinho.
 */
export type Trick = 'toque' | 'carinho' | 'choro' | 'acenar' | 'coracao' | 'danca' | 'musica' | 'travesseiro' | 'estrela' | 'comemora' | 'rola' | 'late' | 'curioso';

type TrickInfo = { mood: PetMood; sound: SoundId; ms: number; say?: string; pose?: DogPose; prop?: HamiProp; fx?: string };
export const TRICKS: Record<Trick, TrickInfo> = {
  // carinho: amassadinho, pulinho, olhinhos fechados de alegria, bracinhos batendo e coraçõezinhos
  // toque simples do Início: só um latidinho e um pulinho bem pequeno
  toque: { mood: 'risada', sound: 'latido', ms: 1300 },
  carinho: { mood: 'risada', sound: 'latido', ms: 1400, fx: 'gest-pat' },
  // chorão fofinho (sozinho, de tempos em tempos, quando ele precisa de ajuda)
  choro: { mood: 'choro', sound: 'choro', ms: 2600, fx: 'fx-sob' },
  acenar: { mood: 'feliz', sound: 'feliz', ms: 2400, pose: 'tchau', fx: 'lb-act-hello' },
  coracao: { mood: 'amor', sound: 'coracao', ms: 2800, prop: 'coracao', fx: 'lb-act-hug' },
  danca: { mood: 'risada', sound: 'festa', ms: 2800, pose: 'festa', fx: 'lb-act-dance' },
  musica: { mood: 'calmo', sound: 'cancao', ms: 3800, prop: 'fones', fx: 'lb-act-groove' },
  travesseiro: { mood: 'sono', sound: 'bocejo', ms: 3200, prop: 'travesseiro', fx: 'lb-act-cuddle' },
  estrela: { mood: 'animado', sound: 'feliz', ms: 2600, prop: 'estrela', fx: 'lb-act-proud' },
  comemora: { mood: 'risada', sound: 'feliz', ms: 1900, pose: 'festa' },
  rola: { mood: 'risada', sound: 'risada', ms: 2200, pose: 'rolar' },
  late: { mood: 'boca', sound: 'latido', ms: 1300, fx: 'lb-act-bark' },
  curioso: { mood: 'surpreso', sound: 'squeak', ms: 2200, fx: 'lb-act-tilt' },
};
/** O que ele faz quando alguém toca (cada toque, uma diferente). */
const TAP_TRICKS: Trick[] = ['carinho', 'coracao', 'acenar', 'danca', 'estrela', 'late', 'rola', 'musica', 'comemora', 'curioso'];
/** O que ele faz sozinho, de leve, quando está parado. */
const AUTO_TRICKS: Trick[] = ['acenar', 'curioso', 'coracao', 'musica', 'estrela', 'travesseiro', 'late'];

interface Props {
  size?: number;
  /** Humor de quando ele está parado. */
  mood?: PetMood;
  /** O que mais acontece no toque (ex.: contar o carinho). Devolva false para não reagir. */
  onTap?: () => boolean | void;
  /** Fala de agora (aparece num balãozinho em cima dele). */
  say?: string | null;
  className?: string;
  children?: ReactNode;
  label?: string;
  growth?: number;
  /** Situação do dia (rostinho e efeitos) e roupinha que ela pede (gorro, cachecol…). */
  cond?: Condition | null;
  wear?: Partial<Outfit>;
  /** Objeto da atividade de agora (livro, fones…). */
  prop?: HamiProp;
  /** Animação do corpo (tremendo de frio, dançando…). */
  fx?: string;
  /** Gesto contínuo do corpo (ex.: 'lua' = pulinhos lentos; a sombra fica no chão). */
  pose?: DogPose;
  /** Chorar sozinho a cada tantos milissegundos (0 = não chora). */
  cryEvery?: number;
  /** Fazer ações sozinho de tempos em tempos (Início, Bem-estar). */
  auto?: boolean;
  /** Pedir uma ação agora (muda o id para repetir). */
  act?: { t: Trick; id: number; quiet?: boolean } | null;
  /** Toque simples: só o latidinho e um pulinho bem pequeno (Início). */
  simple?: boolean;
  /** Vida própria parado: respirar e, de vez em quando, um gesto pequeno (padrão: junto com `simple`). */
  life?: boolean;
}

let seq = 0;

type Beat = 'glance-l' | 'glance-r' | 'ear' | 'tilt' | 'wag' | 'think' | 'love' | 'happy' | 'up' | 'sleepy' | 'stretch';
/** Peso de cada gesto: olhar para os lados é o mais comum; coraçõezinhos são raros (ficam especiais). Sem "?". */
// (sem a risada de língua de fora: parado, ele fica com o sorrisinho calmo e só muda o olhar, a cabeça, as orelhas e o rabo)
const BEATS: [Beat, number][] = [['glance-l', 5], ['glance-r', 5], ['ear', 4], ['tilt', 3], ['wag', 3.4], ['up', 2], ['love', 0.8]];
const BEAT_MS: Record<Beat, number> = { 'glance-l': 1500, 'glance-r': 1500, ear: 900, tilt: 1700, wag: 1300, up: 1400, think: 2000, love: 1900, happy: 1400, sleepy: 1500, stretch: 1500 };
/** Ao abrir o app, ele "acorda" (como um bichinho de verdade): sonolento, espreguiça, olha em volta curioso e sorri. */
const INTRO: Beat[] = ['glance-l', 'glance-r', 'wag'];
let introDone = false;
function pickBeat(): Beat {
  const total = BEATS.reduce((n, [, w]) => n + w, 0);
  let r = Math.random() * total;
  for (const [b, w] of BEATS) if ((r -= w) <= 0) return b;
  return 'glance-l';
}
const reduceMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function LivePet({ size = 200, mood = 'feliz', onTap, say, className = '', children, label, growth, cond, wear, prop, pose, fx = '', cryEvery = 0, auto = false, act = null, simple = false, life = simple }: Props) {
  const s = useApp();
  // fora da tela principal e do Bem-estar ele fica parado: sem gestos, ações sozinho nem truques
  const motion = useContext(PetMotion);
  if (!motion) {
    life = false;
    auto = false;
    cryEvery = 0;
  }
  // parado ele vive (respira, olha em volta, mexe orelha e rabo), mas não faz ações sozinho (sem braço levantando
  // nem olhinho fechado balançando). Toques continuam respondendo.
  auto = false;
  const [trick, setTrick] = useState<{ t: Trick; id: number } | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  const asleep = s.pet.sleeping;
  const trickRef = useRef<typeof trick>(null);
  trickRef.current = trick;
  // Chorinho de tempos em tempos (o primeiro logo depois de abrir, para a pessoa ver).
  useEffect(() => {
    if (!cryEvery || asleep) return;
    const cry = () => !trickRef.current && run('choro');
    const first = window.setTimeout(cry, 1800);
    const id = window.setInterval(cry, cryEvery);
    return () => (clearTimeout(first), clearInterval(id));
  }, [cryEvery, asleep]); // eslint-disable-line react-hooks/exhaustive-deps

  // Ações sozinho: a cada 9 a 16 segundos, se não estiver fazendo nada.
  useEffect(() => {
    if (!auto || asleep) return;
    let id = 0;
    const next = () => {
      id = window.setTimeout(() => {
        if (!trickRef.current && !document.hidden) run(AUTO_TRICKS[Math.floor(Math.random() * AUTO_TRICKS.length)], true);
        next();
      }, 9000 + Math.random() * 7000);
    };
    next();
    return () => clearTimeout(id);
  }, [auto, asleep]); // eslint-disable-line react-hooks/exhaustive-deps
  // Ação pedida de fora (ex.: comemorar ao responder um quiz).
  useEffect(() => {
    if (act && !asleep) run(act.t, act.quiet);
  }, [act?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const lastTap = useRef(-1);

  // Vida própria quando está parado (como um bichinho de verdade): de tempos em tempos, um gesto pequeno
  // e diferente — olhar para um lado, mexer a orelha, inclinar a cabeça, abanar o rabo, ficar curioso ("?")
  // ou soltar coraçõezinhos. Intervalos variados para não parecer robô; um gesto por vez (leve no celular).
  const [beat, setBeat] = useState<Beat | null>(null);
  useEffect(() => {
    if (!life || asleep || reduceMotion()) return;
    let id = 0;
    let last: Beat | null = null;
    // a abertura só conta como vista quando começa de verdade (no modo estrito o efeito roda duas vezes)
    const queue: Beat[] = introDone ? [] : [...INTRO];
    const next = (first = false) => {
      id = window.setTimeout(() => {
        if (!trickRef.current && !document.hidden) {
          introDone = true;
          let b = queue.shift() ?? pickBeat();
          if (!queue.length && b === last) b = pickBeat();
          last = b;
          setBeat(b);
          id = window.setTimeout(() => {
            setBeat(null);
            next();
          }, BEAT_MS[b]);
          return;
        }
        next();
      }, queue.length ? (first ? 500 : 240) : first ? 1400 : 1900 + Math.random() * 3400);
    };
    next(true);
    return () => clearTimeout(id);
  }, [life, asleep]); // eslint-disable-line react-hooks/exhaustive-deps

  // Ele olha para onde a pessoa toca (o rostinho e a cabeça viram para o dedo).
  const rootRef = useRef<HTMLDivElement>(null);
  const looking = useGaze(rootRef, life && !asleep);

  function run(t: Trick, quiet = false) {
    if (!motion) return;
    const id = ++seq;
    setTrick({ t, id });
    if (!quiet || t === 'late') play(TRICKS[t].sound);
    later(() => setTrick((cur) => (cur?.id === id ? null : cur)), TRICKS[t].ms);
  }

  function tap() {
    if (onTap?.() === false) return;
    if (asleep) {
      play('ronco');
      return;
    }
    if (simple) {
      run('toque');
      return;
    }
    // cada toque, uma ação diferente da anterior
    let k = Math.floor(Math.random() * TAP_TRICKS.length);
    if (k === lastTap.current) k = (k + 1) % TAP_TRICKS.length;
    lastTap.current = k;
    run(TAP_TRICKS[k]);
  }

  const now = trick ? TRICKS[trick.t] : null;
  const idleBeat = !trick && !asleep ? beat : null;
  const petMood: PetMood = asleep ? 'dormindo' : (now?.mood ?? (idleBeat === 'love' ? 'amor' : idleBeat === 'happy' ? 'risada' : idleBeat === 'sleepy' || idleBeat === 'stretch' ? 'sono' : mood));
  const bubble = now?.say ?? say;
  return (
    <div ref={rootRef} className={`live-pet ${life && !asleep ? 'll-on' : ''} ${looking && !trick ? 'll-look' : ''} ${idleBeat ? `ll-${idleBeat}` : ''} ${className}`}>
      {bubble && (
        <p key={bubble + (trick?.id ?? 0)} className="live-say" aria-live="polite">
          {bubble}
        </p>
      )}
      <button className="live-pet-btn" data-sound="none" aria-label={label ?? `Fazer carinho no ${s.pet.name}`} onClick={tap} onContextMenu={(e) => e.preventDefault()}>
        <span key={trick?.id ?? 0} className={`live-body ${trick ? (now?.fx ?? '') : fx}`}>
          {asleep ? (
            <SleepingHami fur={s.pet.fur} size={size * 0.72} place="chao" outfit={s.pet.outfit} />
          ) : (
            <Hamster
              fur={s.pet.fur}
              grams={s.pet.grams}
              phase={s.pet.phase}
              outfit={wear ? { ...s.pet.outfit, ...wear } : s.pet.outfit}
              mood={petMood}
              cond={cond ?? undefined}
              condFace={!trick}
              prop={trick ? now?.prop : prop}
              size={size}
              label={s.pet.name}
              pose={trick ? now?.pose : pose}
              growth={growth}
            />
          )}
        </span>
        {idleBeat === 'think' && (
          <span className="ll-think" aria-hidden="true">
            ?
          </span>
        )}
        {idleBeat === 'love' && (
          <span className="ll-love" aria-hidden="true">
            <i />
            <i />
          </span>
        )}
        {trick?.t === 'carinho' && (
          <span key={`h${trick.id}`} className="pet-hearts" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        )}
      </button>
      {children}
    </div>
  );
}

/**
 * O Lumbi fazendo uma ação (ex.: comemorar), animado de verdade, para enfeitar uma tela: faz ao aparecer e,
 * com `every`, repete de tempos em tempos (sem som na repetição). Um toque faz outra ação.
 */
export function PetAct({ t, size = 140, every = 0, auto = false, className = '', quiet = false }: { t: Trick; size?: number; every?: number; auto?: boolean; className?: string; quiet?: boolean }) {
  const [act, setAct] = useState<{ t: Trick; id: number; quiet?: boolean }>({ t, id: 1, quiet });
  useEffect(() => setAct((a) => ({ t, id: a.id + 1, quiet })), [t]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!every) return;
    const i = window.setInterval(() => setAct((a) => ({ t: a.t, id: a.id + 1, quiet: true })), every);
    return () => clearInterval(i);
  }, [every]);
  return <LivePet size={size} act={act} auto={auto} className={className} />;
}

/**
 * Vida própria para qualquer Lumbi de vitrine (Plus, Loja, Amigos…): respira, pisca e, em intervalos
 * irregulares, olha para um lado, inclina a cabeça, mexe a orelha ou abana o rabo, como um bichinho de verdade
 * (e não uma figura parada). Cada um começa num tempo diferente, para os vários Lumbis da tela não se mexerem juntos.
 */
export function Alive({ children, className = '', calm = false }: { children: ReactNode; className?: string; calm?: boolean }) {
  const [beat, setBeat] = useState<Beat | null>(null);
  useEffect(() => {
    if (reduceMotion()) return;
    let id = 0;
    let last: Beat | null = null;
    const pool = calm ? BEATS.filter(([b]) => b !== 'love') : BEATS;
    const pick = (): Beat => {
      const total = pool.reduce((n, [, w]) => n + w, 0);
      let r = Math.random() * total;
      for (const [b, w] of pool) if ((r -= w) <= 0) return b;
      return 'glance-l';
    };
    const next = (first = false) => {
      id = window.setTimeout(() => {
        if (!document.hidden) {
          let b = pick();
          if (b === last) b = pick();
          last = b;
          setBeat(b);
          id = window.setTimeout(() => {
            setBeat(null);
            next();
          }, BEAT_MS[b]);
          return;
        }
        next();
      }, first ? 600 + Math.random() * 2200 : 1700 + Math.random() * 3600);
    };
    next(true);
    return () => clearTimeout(id);
  }, [calm]);
  return (
    <PetMotion.Provider value={true}>
      <div className={`alive ll-on ${beat ? `ll-${beat}` : ''} ${className}`}>
        {children}
        {beat === 'love' && (
          <span className="ll-love" aria-hidden="true">
            <i />
            <i />
          </span>
        )}
      </div>
    </PetMotion.Provider>
  );
}
