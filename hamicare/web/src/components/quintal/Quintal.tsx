// Lá fora: um lugar em tela cheia para cada arena, onde o Lumbi passeia com os Lumbis dos amigos.
// Abre pelo botão da árvore no Início. Os amigos só aparecem para quem tem conta e amizade aceita (nunca para menores de 13).
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { currentArena, homeArenaOf, useApp } from '../../lib/store';
import { gameCfg } from '../../lib/game';
import { socialBlocked, useSocial } from '../../lib/social';
import type { Profile, PublicPet } from '../../lib/social/types';
import { ProfilePage } from '../../screens/social/Profile';
import { MOON_N } from '../../data/arenas';
import { play } from '../../lib/sound';
import { GrowthContext, Hamster, PetMotion, PetView } from '../Hamster';
import { skyOf, type SkyTime } from '../Scene';
import { Sheet, toast } from '../ui';
import { A, W } from './pecas';
import { LugarScene, lugarDe } from './LugarScene';
import { lotacao, novoPonto, passeio, vagas, type Ponto } from './passeio';

let opener: (() => void) | null = null;
export const openQuintal = () => opener?.();

const idDaArena = (n: number) => (n === MOON_N ? 'lua' : gameCfg().arenas.find((a) => a.n === n)?.id ?? 'casinha');

export function QuintalHost({ onInvite }: { onInvite: () => void }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    opener = () => (play('abrir'), setOpen(true));
    return () => {
      opener = null;
    };
  }, []);
  const close = useCallback(() => (play('fechar'), setOpen(false)), []);
  if (!open) return null;
  return <Quintal onClose={close} onInvite={() => (setOpen(false), onInvite())} />;
}

interface Bicho {
  id: string;
  nome: string;
  pet: PublicPet;
  dono?: Profile;
}

export function Quintal({ onClose, onInvite, time = skyOf() }: { onClose: () => void; onInvite: () => void; time?: SkyTime }) {
  const s = useApp();
  const menor = socialBlocked(s);
  const { api, loading } = useSocial();
  const [friends, setFriends] = useState<Profile[] | null>(null);
  const [myId, setMyId] = useState('');
  const casa = idDaArena(homeArenaOf(s));
  const [lugar, setLugar] = useState(casa);
  const [escolher, setEscolher] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [perfil, setPerfil] = useState<string | null>(null);
  const [oi, setOi] = useState<Record<string, boolean>>({});
  const l = lugarDe(lugar);

  const load = useCallback(() => {
    if (!api || menor) return;
    Promise.all([api.me(), api.friends()])
      .then(([me, f]) => (setMyId(me?.id ?? ''), setFriends(f.friends)))
      .catch(() => setFriends([]));
  }, [api, menor]);
  useEffect(load, [load]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !escolher && !perfil && onClose();
    window.addEventListener('keydown', onKey);
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = old;
    };
  }, [onClose, escolher, perfil]);

  const bichos = useMemo<Bicho[]>(
    () => [
      { id: 'eu', nome: s.pet.name.trim() || 'Lumbi', pet: s.pet },
      ...[...(friends ?? [])].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 4).map((p) => ({ id: p.id, nome: p.pet.name || 'Lumbi', pet: p.pet, dono: p })),
    ],
    [friends, s.pet],
  );
  const amigo = bichos.find((b) => b.id === sel)?.dono;

  async function darOi(p: Profile) {
    if (!api || oi[p.id]) return;
    setOi((v) => ({ ...v, [p.id]: true }));
    try {
      const r = await api.visit(p.id, 'abraco');
      play('coracao');
      toast(r === 'ok' ? `${p.name} vai ver o seu oi!` : `Você já deixou um carinho para ${p.name} hoje.`);
    } catch {
      setOi((v) => ({ ...v, [p.id]: false }));
      toast('Não deu certo agora. Tente de novo.');
    }
  }

  return (
    <div className="lg-tela" role="dialog" aria-modal="true" aria-label={`Lá fora: ${l.nome}`} style={{ background: l.chao }}>
      <div className="lg-palco">
        <Palco key={lugar} lugar={lugar} time={time} bichos={bichos} sel={sel} onTap={(b) => setSel(b.dono && sel !== b.id ? b.id : null)} />
        <header className="lg-topo">
          <button className="lg-volta" onClick={onClose} aria-label="Voltar para dentro de casa">
            <ChevronLeft size={26} strokeWidth={2.6} />
          </button>
          <button className="lg-nome" onClick={() => setEscolher(true)} aria-label={`${l.nome}. Trocar de lugar`}>
            <span>{l.nome}</span>
            <ChevronDown size={18} strokeWidth={3} />
          </button>
        </header>
        <div className="lg-base">
          {amigo ? (
            <section className="lg-cartao is-amigo" key={amigo.id} aria-label={`Lumbi de ${amigo.name}`}>
              <p className="lg-txt">
                <b>{amigo.pet.name || 'Lumbi'}</b>
                <small>Lumbi de {amigo.name}</small>
              </p>
              <button className="lg-perfil" onClick={() => setPerfil(amigo.id)}>
                Ver perfil
              </button>
              <button className="lg-oi" onClick={() => darOi(amigo)} disabled={oi[amigo.id]}>
                {oi[amigo.id] ? 'Oi enviado' : 'Dar um oi'}
              </button>
            </section>
          ) : menor ? (
            <button className="lg-cartao" onClick={() => setEscolher(true)}>
              <span className="lg-txt">
                <b>Conhecer outros lugares</b>
                <small>Cada arena tem o seu cenário lá fora</small>
              </span>
              <ChevronRight size={24} strokeWidth={2.6} />
            </button>
          ) : friends?.length ? (
            <button className="lg-cartao" onClick={onInvite}>
              <span className="lg-txt">
                <b>{friends.length === 1 ? `${friends[0].pet.name || 'Um amigo'} veio passear` : 'Os amigos vieram passear'}</b>
                <small>Toque em um Lumbi para dar um oi, ou aqui para chamar mais gente</small>
              </span>
              <ChevronRight size={24} strokeWidth={2.6} />
            </button>
          ) : (
            <button className="lg-cartao" onClick={onInvite} aria-busy={loading}>
              <span className="lg-txt">
                <b>Convide um amigo</b>
                <small>O Lumbi dele vem passear aqui com o {bichos[0].nome}</small>
              </span>
              <span className="lg-dupla" aria-hidden="true">
                <Hamster fur="chocolate" size={64} neutral view="3q" idle={false} />
              </span>
              <ChevronRight size={24} strokeWidth={2.6} />
            </button>
          )}
        </div>
      </div>
      <Lugares open={escolher} atual={lugar} casa={casa} time={time} onClose={() => setEscolher(false)} onPick={(id) => (setLugar(id), setSel(null), setEscolher(false))} />
      {perfil && api && <ProfilePage userId={perfil} api={api} myId={myId} onClose={() => setPerfil(null)} onChanged={load} />}
    </div>
  );
}

/** O cenário e os Lumbis andando por ele. As posições são do desenho (400×866) e viram pixels aqui. */
function Palco({ lugar, time, bichos: todos, sel, onTap }: { lugar: string; time: SkyTime; bichos: Bicho[]; sel: string | null; onTap: (b: Bicho) => void }) {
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
  /** Até onde dá para andar: acima do cartão de baixo. */
  const fundo = Math.min(720, (box.h - 114) / k);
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
      <LugarScene arena={lugar} time={time} />
      <PetView.Provider value="3q">
        <PetMotion.Provider value={true}>
          {bichos.map((b) => {
            const p = pos[b.id];
            if (!p) return null;
            const eu = b.id === 'eu';
            const tam = (eu ? 128 : 108) * k * (0.84 + (0.2 * (p.y - 470)) / 230);
            const nome = b.dono?.name.trim().split(/\s+/)[0] ?? '';
            return <Lumbi key={b.id} b={b} p={p} x={dx + p.x * k} y={p.y * k} k={k} tam={tam} nome={nome} on={sel === b.id} dorme={eu && dorme} onTap={() => onTap(b)} />;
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

/** Escolher o lugar: os das arenas já abertas; os outros aparecem com o cadeado e o nível. */
function Lugares({ open, atual, casa, time, onClose, onPick }: { open: boolean; atual: string; casa: string; time: SkyTime; onClose: () => void; onPick: (id: string) => void }) {
  const s = useApp();
  const n = currentArena(s);
  const lista = [...gameCfg().arenas.map((a) => ({ id: a.id, aberto: a.n <= n, falta: `Abre no nível ${a.level}` })), { id: 'lua', aberto: !!s.moon, falta: 'Abre com a casa na Lua' }];
  return (
    <Sheet open={open} onClose={onClose} title="Onde passear" top>
      <div className="lg-grade">
        {lista.map(({ id, aberto, falta }) => {
          const l = lugarDe(id);
          return (
            <button key={id} className={`lg-item ${aberto ? '' : 'is-fechado'}`} aria-pressed={id === atual} onClick={() => (aberto ? onPick(id) : toast(`${l.nome}: ${falta.toLowerCase()}`))}>
              <span className="lg-mini">
                <LugarScene arena={id} time={time} mini />
                {!aberto && (
                  <span className="lg-cadeado">
                    <Lock size={16} strokeWidth={2.6} />
                  </span>
                )}
              </span>
              <b>{l.nome}</b>
              <small>{!aberto ? falta : id === casa ? 'Sua casa' : l.dica}</small>
            </button>
          );
        })}
      </div>
    </Sheet>
  );
}
