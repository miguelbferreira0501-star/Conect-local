// A Clareira dos amigos viva: o cenário em pé e os Lumbis (o seu e os dos amigos) passeando por ele.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useApp } from '../../lib/store';
import type { Profile, PublicPet } from '../../lib/social/types';
import { play } from '../../lib/sound';
import { GrowthContext, Hamster, PetMotion, PetView } from '../Hamster';
import type { SkyTime } from '../Scene';
import { A, W } from './pecas';
import { ClareiraScene } from './ClareiraScene';
import { lotacao, novoPonto, passeio, vagas, type Ponto } from './passeio';

export interface Bicho {
  id: string;
  nome: string;
  pet: PublicPet;
  dono?: Profile;
}

/** O seu Lumbi e os dos amigos que apareceram por último no app. */
export const bichosDe = (meu: PublicPet, amigos: Profile[]): Bicho[] => [
  { id: 'eu', nome: meu.name.trim() || 'Lumbi', pet: meu },
  ...[...amigos].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 4).map((p) => ({ id: p.id, nome: p.pet.name || 'Lumbi', pet: p.pet, dono: p })),
];

/** O cenário e os Lumbis andando por ele. As posições são do desenho (400×866) e viram pixels aqui. */
export function Palco({ time, bichos: todos, sel = null, onTap, rodape }: { time: SkyTime; bichos: Bicho[]; sel?: string | null; onTap?: (b: Bicho) => void; rodape: number }) {
  const s = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 390, h: 844 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const medir = () => el.clientWidth && setBox({ w: el.clientWidth, h: el.clientHeight });
    medir();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const k = Math.max(box.w / W, box.h / A);
  const dx = (box.w - W * k) / 2;
  /** Até onde dá para andar: acima do que estiver embaixo (o cartão, por exemplo). */
  const fundo = Math.min(720, (box.h - rodape) / k);
  const lado = -dx / k;

  const bichos = todos.slice(0, 1 + lotacao(fundo).amigos);
  const dorme = s.pet.sleeping;
  const ids = bichos.map((b) => b.id).join();
  const [pos, setPos] = useState<Record<string, Ponto>>({});
  const parado = useRef(sel);
  parado.current = sel;
  // cada Lumbi começa num lugar vago; quem chega depois ocupa o próximo
  useEffect(() => {
    const v = vagas(fundo);
    setPos((old) => Object.fromEntries(bichos.map((b, i) => [b.id, old[b.id] && old[b.id].y <= fundo ? old[b.id] : { ...v[i], vira: i % 2 ? -1 : 1, t: 0 }])));
  }, [ids, Math.round(fundo)]); // eslint-disable-line react-hooks/exhaustive-deps
  // passeio: de tempo em tempo, um deles vai até outro ponto livre
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let i = 0;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      const quem = bichos[i++ % bichos.length].id;
      if (quem === parado.current || (quem === 'eu' && dorme)) return;
      setPos((old) => (old[quem] ? { ...old, [quem]: novoPonto(quem, old, { fundo, lado }) } : old));
    }, Math.max(1700, 4600 / bichos.length));
    return () => window.clearInterval(id);
  }, [ids, Math.round(fundo), dorme]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={ref} className="lg-mundo">
      <ClareiraScene time={time} />
      <PetView.Provider value="3q">
        <PetMotion.Provider value={true}>
          {bichos.map((b) => {
            const p = pos[b.id];
            if (!p) return null;
            const eu = b.id === 'eu';
            const tam = (eu ? 128 : 108) * k * (0.84 + (0.2 * (p.y - 470)) / 230);
            const nome = b.dono?.name.trim().split(/\s+/)[0] ?? '';
            return <Lumbi key={b.id} b={b} p={p} x={dx + p.x * k} y={p.y * k} k={k} tam={tam} nome={nome} on={sel === b.id} dorme={eu && dorme} onTap={() => onTap?.(b)} />;
          })}
        </PetMotion.Provider>
      </PetView.Provider>
    </div>
  );
}

function Lumbi({ b, p, x, y, k, tam, nome, on, dorme, onTap }: { b: Bicho; p: Ponto; x: number; y: number; k: number; tam: number; nome: string; on: boolean; dorme: boolean; onTap: () => void }) {
  const [anda, setAnda] = useState(false);
  const [pulo, setPulo] = useState(0);
  useEffect(() => {
    if (!p.t) return;
    setAnda(true);
    const id = window.setTimeout(() => setAnda(false), p.t);
    return () => window.clearTimeout(id);
  }, [p.x, p.y, p.t]);
  const eu = !b.dono;
  return (
    <button
      type="button"
      className={`lg-lumbi ${anda ? 'is-anda' : ''} ${on ? 'is-on' : ''}`}
      data-sound="none"
      style={{ width: tam, height: tam, margin: `${-tam * 0.965}px 0 0 ${-tam / 2}px`, transform: `translate(${x}px, ${y}px)`, transitionDuration: `${p.t}ms`, zIndex: Math.round(p.y), '--passo': `${Math.round(passeio.passo)}ms` } as CSSProperties}
      onClick={() => (play('pulo'), setPulo((n) => n + 1), onTap())}
      aria-label={eu ? `${b.nome}, o seu Lumbi` : `${b.nome}, Lumbi de ${nome}`}
    >
      <span className="lg-sombra" style={{ width: tam * 0.62, height: tam * 0.13 }} />
      <span className="lg-corpo" style={{ transform: `scaleX(${p.vira})` }}>
        <span key={pulo} className={`lg-ginga ${pulo ? 'is-pulo' : ''}`}>
          {eu ? (
            <Hamster fur={b.pet.fur} phase={b.pet.phase} outfit={b.pet.outfit} size={tam} mood={dorme ? 'dormindo' : 'feliz'} />
          ) : (
            <GrowthContext.Provider value={1}>
              <Hamster fur={b.pet.fur} phase={b.pet.phase} outfit={b.pet.outfit} size={tam} neutral mood="feliz" />
            </GrowthContext.Provider>
          )}
        </span>
      </span>
      {!!pulo && <Coracoes key={pulo} s={k} alto={tam * (eu ? 1 : 1.16)} />}
      {!eu && <span className="lg-tag">{nome}</span>}
    </button>
  );
}

function Coracoes({ s, alto }: { s: number; alto: number }) {
  return (
    <svg className="lg-coracoes" width={90 * s} height={70 * s} viewBox="-45 -60 90 70" style={{ bottom: alto * 0.8 }} aria-hidden="true">
      {[[-18, 0, 0.8], [2, -8, 1.1], [20, 2, 0.75]].map(([x, y, e], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${e})`}>
          <path style={{ animationDelay: `${i * 90}ms` }} d="M0 7 C-14 -2 -10 -13 0 -6 C10 -13 14 -2 0 7Z" fill={i === 1 ? '#F0607F' : '#FF9DB4'} />
        </g>
      ))}
    </svg>
  );
}
