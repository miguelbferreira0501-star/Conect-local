// Namorada (ou namorado) do Lumbi, do Lumbi+. Fica do lado dele no Início, virada para ele, e os dois têm
// momentos juntos (beijinho, flor, cabeça encostada, dancinha); comemora as tarefas com ele e cochila junto. Nos Ajustes dá para escolher nome, pelagem e ligar/desligar.
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Lock } from 'lucide-react';
import { Hamster } from './Hamster';
import { FURS } from '../data/fur';
import { isPremium, partnerWord, updatePartner, useApp } from '../lib/store';
import { play } from '../lib/sound';
import { toast } from './ui';
import type { Outfit, PetMood, State } from '../types';

export function partnerOutfit(s: State): Outfit {
  const girl = partnerWord(s) === 'namorada';
  // nada na cabeça (as orelhinhas ficam livres): ela usa um colar de coração; ele, gravata
  return { chapeu: null, oculos: null, roupa: null, acessorio: girl ? 'colar-coracao-ouro' : 'gravata', efeito: null } as Outfit;
}

/** Momentos a dois. Cada um é uma cena curta com começo, meio e fim:
 *  - beijo: ela se inclina e dá um beijinho na bochecha dele; ele fica apaixonado;
 *  - flor: ela entrega uma florzinha; ele se surpreende e fica todo bobo;
 *  - encosta: os dois encostam a cabeça um no outro, de olhinhos fechados;
 *  - danca: dancinha juntos, cada um para um lado;
 *  - festa: ela comemora com ele quando uma tarefa é concluída;
 *  - consolo: ela abraça de lado e faz carinho quando ele está tristinho. */
export type DuoMoment = 'beijo' | 'flor' | 'encosta' | 'danca' | 'festa' | 'consolo';
const LEN: Record<DuoMoment, number> = { beijo: 2600, flor: 3300, encosta: 3200, danca: 2800, festa: 1500, consolo: 3400 };
/** Em que instante (ms) cada cena muda de "batida" (o rostinho de cada um muda nas batidas). */
const BEATS: Record<DuoMoment, number[]> = { beijo: [0, 800], flor: [0, 1350, 1900], encosta: [0, 700], danca: [0], festa: [0], consolo: [0, 1200] };
const SOLO: DuoMoment[] = ['beijo', 'flor', 'encosta', 'danca'];
const SEATED: DuoMoment[] = ['beijo', 'flor', 'encosta'];

export interface DuoState {
  m: DuoMoment;
  id: number;
  beat: number;
}

/** Comanda os momentos a dois: de tempos em tempos um momento sozinho, e na hora certa um "de propósito"
 *  (tarefa concluída, toque nela, ele tristinho). Dormindo, ninguém se mexe. */
export function useDuo(on: boolean, opts: { asleep: boolean; seated: boolean; sad?: boolean }) {
  const [now, setNow] = useState<DuoState | null>(null);
  const timers = useRef<number[]>([]);
  const last = useRef<DuoMoment | null>(null);
  const cur = useRef<DuoState | null>(null);
  cur.current = now;
  const clear = () => {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clear, []);
  const cue = useCallback(
    (m: DuoMoment) => {
      if (!on || opts.asleep) return;
      if (opts.seated && (m === 'danca' || m === 'festa')) m = 'beijo';
      clear();
      last.current = m;
      const id = Date.now();
      setNow({ m, id, beat: 0 });
      BEATS[m].slice(1).forEach((at, i) => timers.current.push(window.setTimeout(() => setNow((n) => (n?.id === id ? { ...n, beat: i + 1 } : n)), at)));
      timers.current.push(window.setTimeout(() => setNow((n) => (n?.id === id ? null : n)), LEN[m]));
    },
    [on, opts.asleep, opts.seated],
  );
  // Sozinhos: o primeiro momento logo depois de abrir (para a pessoa ver) e depois a cada 14 a 24 segundos.
  // Se a pessoa contou que o dia está difícil, ela percebe: o primeiro é um abraço de consolo.
  useEffect(() => {
    if (!on || opts.asleep) return;
    let t = 0;
    let first = true;
    const next = (ms: number) =>
      (t = window.setTimeout(() => {
        if (!document.hidden && !cur.current) {
          const base = opts.seated ? SEATED : SOLO;
          const pool = (opts.sad ? [...base, 'consolo' as const] : base).filter((m) => m !== last.current);
          cue(first && opts.sad ? 'consolo' : pool[Math.floor(Math.random() * pool.length)]);
          first = false;
        }
        next(14_000 + Math.random() * 10_000);
      }, ms));
    next(3500);
    return () => clearTimeout(t);
  }, [on, opts.asleep, opts.seated, opts.sad, cue]);
  // Toque nela: um momento escolhido (passa por todos, um de cada vez).
  const tapOrder = useRef(0);
  const tap = useCallback(() => {
    const m = SOLO[tapOrder.current++ % SOLO.length];
    cue(m === last.current ? SOLO[tapOrder.current++ % SOLO.length] : m);
  }, [cue]);
  return { moment: now, cue, tap };
}

/** O rostinho do Lumbi durante um momento a dois (null: o de sempre). */
export function himMood(d: DuoState | null): PetMood | null {
  if (!d) return null;
  switch (d.m) {
    case 'beijo':
      return d.beat >= 1 ? 'amor' : null;
    case 'flor':
      return d.beat === 1 ? 'surpreso' : d.beat >= 2 ? 'amor' : null;
    case 'encosta':
      return 'calmo';
    case 'danca':
    case 'festa':
      return 'risada';
    case 'consolo':
      return d.beat >= 1 ? 'calmo' : null;
  }
}

function herMood(d: DuoState | null, asleep: boolean): PetMood {
  if (asleep) return 'calmo';
  if (!d) return 'feliz';
  switch (d.m) {
    case 'beijo':
      return 'calmo';
    case 'flor':
      return d.beat >= 2 ? 'calmo' : 'feliz';
    case 'encosta':
      return 'calmo';
    case 'danca':
      return 'risada';
    case 'festa':
      return 'animado';
    case 'consolo':
      return 'calmo';
  }
}

function Flower() {
  return (
    <svg viewBox="0 0 40 56" width="26" height="36" aria-hidden="true">
      <path d="M20 54 C20 44 21 34 20 24" stroke="#5aa55a" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <path d="M20 42 C13 41 9 36 9 31 C15 31 19 35 20 42 Z" fill="#7cc576" />
      <path d="M20 38 C26 37 31 33 31 28 C25 28 21 32 20 38 Z" fill="#7cc576" />
      <path d="M10 10 C10 20 14 26 20 26 C26 26 30 20 30 10 L25 15 L20 6 L15 15 Z" fill="#ff7aa2" />
      <path d="M15 15 L20 6 L25 15 C24 20 22 24 20 26 C18 24 16 20 15 15 Z" fill="#ff98b8" />
    </svg>
  );
}

/** Os dois juntos no Início: ele à esquerda olhando para ela, ela à direita virada para ele. */
export function Duo({ children, moment, onTapHer, size = 128, asleep = false }: { children: ReactNode; moment: DuoState | null; onTapHer: () => void; size?: number; asleep?: boolean }) {
  const s = useApp();
  if (!s.partner) return <>{children}</>;
  const m = asleep ? undefined : moment?.m;
  return (
    <div className="duo" data-moment={m} data-beat={moment?.beat} data-asleep={asleep || undefined}>
      <div className="duo-him">{children}</div>
      <button
        className="partner"
        onClick={() => {
          if (asleep) return toast(`Shhh… ${s.partner!.name} está cochilando do lado do ${s.pet.name}.`);
          play('coracao');
          onTapHer();
        }}
        aria-label={`${s.partner.name}, ${partnerWord(s)} do ${s.pet.name}. Toque para um momento dos dois`}
        data-sound="none"
      >
        <span className="partner-body">
          <Hamster fur={s.partner.fur} outfit={partnerOutfit(s)} mood={herMood(moment, asleep)} pose={m === 'festa' ? 'festa' : undefined} size={size} growth={0.92} label="" />
        </span>
      </button>
      {m && moment && (
        <span key={moment.id} className="duo-fx" aria-hidden="true">
          {m === 'beijo' && <span className="duo-kiss">♥</span>}
          {m === 'flor' && (
            <span className="duo-flower">
              <Flower />
            </span>
          )}
          {(m === 'encosta' || m === 'consolo') && [0, 1, 2].map((i) => <span key={i} className="duo-heart" style={{ ['--i' as string]: i }}>♥</span>)}
          {m === 'danca' && [0, 1, 2].map((i) => <span key={i} className="duo-note" style={{ ['--i' as string]: i }}>{i % 2 ? '♫' : '♪'}</span>)}
          {m === 'festa' && [0, 1, 2, 3, 4].map((i) => <span key={i} className="duo-spark" style={{ ['--i' as string]: i }} />)}
        </span>
      )}
    </div>
  );
}

/** Ajustes: escolher o par do Lumbi (ou ver o convite do Plus). */
export function PartnerSettings({ onPlus }: { onPlus: () => void }) {
  const s = useApp();
  const word = partnerWord(s);
  const Word = word[0].toUpperCase() + word.slice(1);
  if (!isPremium(s)) {
    return (
      <button className="partner-lock" onClick={onPlus}>
        <span className="partner-lock-pets" aria-hidden="true">
          <Hamster fur={s.pet.fur} outfit={s.pet.outfit} size={64} idle={false} mood="feliz" />
          <span className="partner-lock-heart">♥</span>
          <Hamster fur={partnerWord(s) === 'namorada' ? 'rosinha' : 'creme'} outfit={partnerOutfit(s)} size={58} idle={false} mood="amor" />
        </span>
        <span className="min-w-0 flex-1 text-left">
          <b>
            {Word} do {s.pet.name} <Lock size={13} className="inline" />
          </b>
          <small>Com o Lumbi+, o {s.pet.name} ganha um par que fica com ele no Início.</small>
        </span>
      </button>
    );
  }
  const p = s.partner ?? { name: word === 'namorada' ? 'Mel' : 'Bento', fur: 'creme', on: false };
  return (
    <div className="grid gap-3">
      <div className="partner-preview" aria-hidden="true">
        <Hamster fur={s.pet.fur} outfit={s.pet.outfit} size={92} idle={false} mood="feliz" />
        <span className="partner-lock-heart">♥</span>
        <Hamster fur={p.fur} outfit={partnerOutfit(s)} size={84} idle={false} mood="amor" />
      </div>
      <label className="flex items-center justify-between gap-3 font-bold">
        Mostrar {word === 'namorada' ? 'a' : 'o'} {word} no Início
        <input type="checkbox" role="switch" className="switch" checked={!!s.partner?.on} onChange={(e) => updatePartner({ on: e.target.checked })} />
      </label>
      <label className="grid gap-1 text-[14px] font-bold">
        Nome
        <input className="field" maxLength={18} value={p.name} onChange={(e) => updatePartner({ name: e.target.value })} />
      </label>
      <div className="grid grid-cols-5 gap-1.5">
        {[...FURS.filter((f) => f.partner), ...FURS.filter((f) => !f.partner)].map((f) => (
          <button key={f.id} className="color-opt !p-0.5" aria-pressed={p.fur === f.id} aria-label={f.label} onClick={() => updatePartner({ fur: f.id })}>
            <Hamster fur={f.id} size={50} idle={false} />
          </button>
        ))}
      </div>
    </div>
  );
}
