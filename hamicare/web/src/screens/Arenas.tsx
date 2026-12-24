// Mapa das Arenas: a trilha das 12 arenas, a arena de agora, as já abertas e as que vêm depois.
// Daqui o Lumbi muda de casa (as casas antigas ficam guardadas) e você espia as casas de cada arena.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronLeft, Home as HomeIcon, Lock, MapPin } from 'lucide-react';
import { abaDaArena, ArenaScene, ceuDaArena, chaoDaArena } from '../components/ArenaScene';
import { RoomPreview } from '../components/RoomPreview';
import { Chest } from '../components/Chest';
import { Hamster } from '../components/Hamster';
import { Glyph } from '../components/art';
import { ItemIcon } from '../components/ItemIcon';
import { Seed, toast } from '../components/ui';
import { itemById } from '../data/items';
import { gameCfg } from '../lib/game';
import { backToEarth, buyMoon, currentArena, homeArenaOf, houseOf, moveHome, useApp } from '../lib/store';
import { MoonTrip } from '../components/MoonTrip';
import { arenaHouse, MOON_N, MOON_PRICE } from '../data/arenas';
import { levelProgress } from '../logic/progress';
import { arenaItemsOf } from '../shared/game/catalog';
import { nextArena, xpAt } from '../shared/game/levels';
import type { ArenaDef } from '../shared/game/config';
import type { Outfit, State } from '../types';
import { Egg } from '../components/Companion';
import { companionOfArena } from '../data/companions';

const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const luz = (c: number[]) => { const [r, g, b] = c.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** A cor da aba dos cartões: a cor do chão da arena, escurecida até o texto branco ler bem em cima. */
function corDaAba(chao: string) {
  let c = rgb(chao);
  while (1.05 / (luz(c) + 0.05) < 4.6) c = c.map((v) => v * 0.97);
  return `rgb(${c.map(Math.round).join(' ')})`;
}
const coresDe = (id: string) => ({ '--arn-chao': chaoDaArena(id), '--arn-aba': abaDaArena(id) ?? corDaAba(chaoDaArena(id)), '--arn-ceu': ceuDaArena(id)[0], '--arn-tinta': luz(rgb(ceuDaArena(id)[0])) > 0.2 ? '#22335c' : '#ffffff' }) as CSSProperties;

/** O Lumbi com a roupa que é prêmio daquela arena (na primeira, a roupa que ele já usa). */
function roupaDaArena(a: ArenaDef, dele: Outfit): Outfit {
  const pecas = arenaItemsOf(a.n, a.reward.items).map(itemById).filter((i) => i && i.kind in dele);
  if (!pecas.length) return dele;
  const nada = Object.fromEntries(Object.keys(dele).map((k) => [k, null])) as unknown as Outfit;
  return { ...nada, ...Object.fromEntries(pecas.map((i) => [i!.kind, i!.id])) };
}

export const arenaByN = (n: number) => gameCfg().arenas.find((a) => a.n === n) ?? gameCfg().arenas[0];

/** Nível e barra de XP, com a próxima arena. */
export function LevelCard({ s }: { s: State }) {
  const cfg = gameCfg();
  const lp = levelProgress(s.xp);
  const level = Math.max(lp.level, s.game.maxLevel);
  const next = nextArena(level, cfg);
  const toNext = next ? Math.max(0, xpAt(next.level, cfg) - s.xp) : 0;
  return (
    <section className="card grid gap-2.5 p-4" aria-label="Seu nível">
      <div className="flex items-center gap-3">
        <span className="level-badge" aria-hidden="true">{level}</span>
        <div className="min-w-0 flex-1">
          <p className="eyebrow">Nível {level}</p>
          <p className="font-display text-[19px] font-bold leading-tight">{arenaByN(currentArena(s)).name}</p>
        </div>
      </div>
      <div className="bar" role="progressbar" aria-label="XP até o próximo nível" aria-valuemin={0} aria-valuemax={lp.needed} aria-valuenow={lp.current}>
        <div className="bar-fill bar-leaf" style={{ transform: `scaleX(${Math.min(1, lp.current / Math.max(1, lp.needed))})` }} />
      </div>
      <p className="text-[14px] text-muted">
        {lp.current} de {lp.needed} XP para o nível {lp.level + 1}
        {next ? (
          <>
            {' '}· <b className="text-ink">{next.name}</b> abre no nível {next.level} (faltam {toNext} XP)
          </>
        ) : (
          ' · Você já chegou na última arena. Os níveis continuam dando prêmios.'
        )}
      </p>
    </section>
  );
}

export function ArenasTab({ onHouse }: { onHouse: () => void }) {
  const s = useApp();
  const cfg = gameCfg();
  const cur = currentArena(s);
  const home = homeArenaOf(s);
  const [open, setOpen] = useState<number | null>(null);
  const curRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (cur > 2) curRef.current?.scrollIntoView({ block: 'center' });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="grid gap-4">
      <LevelCard s={s} />
      <MoonCard onHouse={onHouse} />
      <ol className="arn-list" aria-label="Trilha das arenas">
        {cfg.arenas.map((a) => {
          const unlocked = a.n <= cur;
          const isHome = a.n === home;
          return (
            <li key={a.n} ref={a.n === cur ? curRef : undefined} className={a.n === cur ? 'is-current' : undefined} style={coresDe(a.id)}>
              <button className="arn-card" onClick={() => setOpen(a.n)} aria-label={`${a.name}, ${unlocked ? (isHome ? 'onde o Lumbi mora' : 'aberta') : `abre no nível ${a.level}`}`}>
                <ArenaScene arena={a.id} height={156} mini wide locked={!unlocked} time="dia" />
                <span className="arn-label">
                  <span>
                    <b>{a.name}</b>
                    <small>{a.desc}</small>
                  </span>
                  {isHome ? (
                    <em className="is-home"><HomeIcon size={14} strokeWidth={2.6} /> Mora aqui</em>
                  ) : unlocked ? (
                    <em><Check size={14} strokeWidth={3} /> Aberta</em>
                  ) : (
                    <em className="is-lock"><Lock size={13} strokeWidth={2.8} /> Nível {a.level}</em>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {open != null && <ArenaPage a={arenaByN(open)} onClose={() => setOpen(null)} onHouse={() => (setOpen(null), onHouse())} />}
    </div>
  );
}

/** Os prêmios da arena em quadradinhos, quatro por linha. */
function Premios({ a, fur }: { a: ArenaDef; fur: string }) {
  const items = arenaItemsOf(a.n, a.reward.items).map(itemById).filter(Boolean);
  const egg = companionOfArena(a.n);
  return (
    <ul className="arn-grid">
      {a.reward.coins > 0 && (
        <li>
          <span className="arn-tile"><Seed size={44} /></span>
          {a.reward.coins} lumis
        </li>
      )}
      {a.reward.chest && (
        <li>
          <span className="arn-tile"><Chest kind={a.reward.chest} size={58} /></span>
          {gameCfg().chests[a.reward.chest].name}
        </li>
      )}
      {egg && (
        <li>
          <span className="arn-tile"><Egg colors={egg.egg} size={46} /></span>
          Ovo misterioso
        </li>
      )}
      {items.map((it) => (
        <li key={it!.id}>
          <span className="arn-tile"><ItemIcon item={it!} size={44} fur={fur} /></span>
          {it!.name}
        </li>
      ))}
    </ul>
  );
}

/** A página da arena: a paisagem em cima, os cartões no chão dela e o botão sempre à vista embaixo. */
export function ArenaPage({ a, onClose, onHouse }: { a: ArenaDef; onClose: () => void; onHouse: () => void }) {
  const s = useApp();
  const unlocked = a.n <= currentArena(s);
  const isHome = a.n === homeArenaOf(s);
  const casa = unlocked ? houseOf(s, a.n) : arenaHouse(a.n);
  const temPremio = a.reward.coins > 0 || !!a.reward.chest || arenaItemsOf(a.n, a.reward.items).length > 0;
  const falta = Math.max(0, xpAt(a.level, gameCfg()) - s.xp);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function move() {
    if (moveHome(a.n)) toast(`${s.pet.name} se mudou para ${a.name}. A casa antiga ficou guardada.`);
  }

  return createPortal(
    <div className="arn-page" role="dialog" aria-modal="true" aria-label={a.name} style={coresDe(a.id)}>
      <button className="arn-back" onClick={onClose} aria-label="Voltar para as arenas">
        <ChevronLeft size={26} strokeWidth={2.8} />
      </button>
      <div className="arn-scroll">
        <div className="arn-hero">
          <header className="arn-top">
            <h1>{a.name}</h1>
            <p>Nível {a.level}</p>
          </header>
          <ArenaScene arena={a.id} height="100%" time="dia" wide>
            <Hamster fur={s.pet.fur} grams={s.pet.grams} phase={s.pet.phase} outfit={roupaDaArena(a, s.pet.outfit)} mood="feliz" size={158} label={s.pet.name} />
          </ArenaScene>
        </div>
        <div className="arn-cards">
          <p className="arn-desc">{a.desc}</p>
          <section className="arn-box">
            <h2>A casa daqui</h2>
            <div className="arn-in is-casa">
              <RoomPreview st={{ id: `arena-${a.n}`, ...casa }} />
            </div>
          </section>
          {temPremio && (
            <section className="arn-box">
              <h2>{unlocked ? 'O que veio com ela' : 'Prêmios desta arena'}</h2>
              <p>{unlocked ? 'Já está tudo guardado na sua Bolsa.' : 'Chegam juntos quando você abre.'}</p>
              <div className="arn-in">
                <Premios a={a} fur={s.pet.fur} />
              </div>
            </section>
          )}
        </div>
      </div>
      <footer className="arn-foot">
        {!unlocked ? (
          <div className="arn-locked">
            <b><Lock size={18} strokeWidth={2.6} /> Abre no nível {a.level}</b>
            <span>Faltam {falta} XP. Cada missão te leva mais perto.</span>
          </div>
        ) : isHome ? (
          <button className="btn btn-primary" onClick={onHouse}>
            <MapPin size={18} /> {s.pet.name} mora aqui: decorar a casa
          </button>
        ) : (
          <button className="btn btn-primary" onClick={move}>
            <HomeIcon size={18} /> Morar aqui
          </button>
        )}
      </footer>
    </div>,
    document.body,
  );
}

/** Selo do lugar onde o Lumbi mora (para o Início). */
export function ArenaPin({ s, onClick }: { s: State; onClick: () => void }) {
  const a = arenaByN(homeArenaOf(s));
  return (
    <button className="arena-pin" onClick={onClick} aria-label={`Mapa das arenas. Agora em ${a.name}`}>
      <Glyph e="🗺️" size={24} />
      <span>Mapa</span>
    </button>
  );
}

/** Viagem para a Lua: casa lunar por 5.000 lumis, com a animação do foguete. */
function MoonCard({ onHouse }: { onHouse: () => void }) {
  const s = useApp();
  const [flying, setFlying] = useState(false);
  const home = homeArenaOf(s) === MOON_N;
  const pct = Math.min(1, s.coins / MOON_PRICE);
  return (
    <section className="moon-card" aria-label="Viagem para a Lua">
      <div className="moon-card-scene">
        <ArenaScene arena="lua" height={156} mini wide time="dia" />
      </div>
      <h2>Casa na Lua</h2>
      <p>
        {s.moon
          ? home
            ? `${s.pet.name} mora na Lua, com a Terra na janela.`
            : `${s.pet.name} tem uma casa na Lua. Quer voltar para lá?`
          : 'Uma casa lunar com foguete, cama de cratera e a Terra na janela. A viagem mais especial do Lumbi.'}
      </p>
      {s.moon ? (
        home ? (
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-soft btn-sm" onClick={onHouse}>
              Ver a casa lunar
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => backToEarth() && toast(`${s.pet.name} voltou para a Terra! 🌍`)}>
              🌍 Voltar para a Terra
            </button>
          </div>
        ) : (
          <button className="btn btn-primary btn-sm justify-self-start" onClick={() => setFlying(true)}>
            Voar para a Lua
          </button>
        )
      ) : (
        <>
          <div className="bar" role="progressbar" aria-label="Lumis para a viagem" aria-valuemin={0} aria-valuemax={MOON_PRICE} aria-valuenow={Math.min(s.coins, MOON_PRICE)}>
            <div className="bar-fill bar-leaf" style={{ transform: `scaleX(${pct})` }} />
          </div>
          <button
            className="btn btn-primary btn-sm justify-self-start"
            disabled={s.coins < MOON_PRICE}
            onClick={() => {
              const r = buyMoon();
              if (r === 'ok') setFlying(true);
              else if (r === 'sem-sementes') toast(`Faltam ${MOON_PRICE - s.coins} lumis para a viagem.`);
            }}
          >
            <Seed size={14} /> {s.coins >= MOON_PRICE ? `Viajar por ${MOON_PRICE.toLocaleString('pt-BR')}` : `${s.coins.toLocaleString('pt-BR')} de ${MOON_PRICE.toLocaleString('pt-BR')} lumis`}
          </button>
        </>
      )}
      <MoonTrip
        open={flying}
        onDone={() => {
          setFlying(false);
          if (homeArenaOf(s) !== MOON_N) moveHome(MOON_N);
          toast(`${s.pet.name} chegou na Lua! 🌙`);
        }}
      />
    </section>
  );
}

