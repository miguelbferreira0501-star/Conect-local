// Planetas para o Lumbi explorar: cada planeta é um mapa com os destinos como ilhazinhas ligadas por uma
// trilha pontilhada. O Lumbi fica em pé na ilha do destino escolhido. Tocar numa ilha abre o cartão dela
// (escolher, liberar com lumis ou ver o Lumbi+). "Trocar de planeta" leva para os outros mapas; o Planeta
// Cristal é todo do Lumbi+. Para crianças (até 12 anos) nada do Plus aparece.
import { useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronRight, Crown, Lock, MapPin, Rocket, X } from 'lucide-react';
import { Glyph } from './art';
import { Seed, toast } from './ui';
import { Hamster } from './Hamster';
import { TripScene } from './TripScene';
import { CARDS_GOAL, DESTINATIONS, SOUVENIR_GOAL, destById, souvenirPieces, type Destination } from '../data/destinations';
import { buyDestination, chooseDestination, destinationOwned, isPremium, trekPlaceOf, useApp } from '../lib/store';
import { openUi } from '../lib/bus';
import { play } from '../lib/sound';
import type { State } from '../types';

interface Planet {
  id: string;
  name: string;
  desc: string;
  /** Céu do mapa (em cima e embaixo) e a cor da terra. */
  bg: [string, string];
  land: string;
  /** Cores do planetinha desenhado (oceano, continentes) e se tem anel. */
  globe: [string, string];
  ring?: string;
  night?: boolean;
  plus?: boolean;
  places: string[];
}

export const PLANETS: Planet[] = [
  { id: 'verde', name: 'Planeta Verdinho', desc: 'Bosque, parque de diversões, Velho Oeste, praia e vila nevada', bg: ['#BDE7F8', '#C9EBC0'], land: '#D7F0C2', globe: ['#6FC4EE', '#7DCB6A'], places: ['casinha', 'jardim', 'vila', 'floresta', 'tropical', 'neve'] },
  { id: 'cidade', name: 'Planeta Cidade', desc: 'Pracinha, vitrines e prédios gigantes', bg: ['#D5DDF6', '#EEDDF0'], land: '#E9E4F6', globe: ['#8FA6E6', '#F2C9DC'], places: ['centro', 'pracinha', 'cidade', 'shopping', 'predios'] },
  { id: 'sonhos', name: 'Planeta dos Sonhos', desc: 'Fundo do mar, nuvens, castelo e estrelas', bg: ['#D9CCFB', '#FCD7EA'], land: '#F4E3FB', globe: ['#B59CF2', '#FFC2DD'], ring: '#FFE08A', places: ['mar', 'sonhos', 'castelo', 'celeste', 'espaco', 'lua'] },
  { id: 'cristal', name: 'Planeta Cristal', desc: 'Cerejeiras, aurora e uma caverna que brilha', bg: ['#2A2466', '#5E4BAE'], land: '#3D3486', globe: ['#5B47B8', '#F7A8C8'], ring: '#A5E6F4', night: true, plus: true, places: ['cerejeiras', 'aurora', 'cristais'] },
];

const planetOf = (place: string) => PLANETS.find((p) => p.places.includes(place)) ?? PLANETS[0];

/** Planetinha desenhado (oceano, dois continentes, brilho e anel). */
export function PlanetArt({ p, size = 64 }: { p: Planet; size?: number }) {
  const [sea, land] = p.globe;
  const id = `pg${p.id}`;
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} aria-hidden="true" className="pl-globe">
      <defs>
        <clipPath id={id}>
          <circle r="34" />
        </clipPath>
      </defs>
      {p.ring && <path d="M-48 6 A48 13 -14 0 1 46 -16" stroke={p.ring} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.9" />}
      <circle r="34" fill={sea} />
      <g clipPath={`url(#${id})`}>
        <path d="M-40 -10 Q-26 -30 -6 -22 Q4 -10 -8 2 Q-20 14 -36 8 Z" fill={land} />
        <path d="M6 12 Q20 0 34 8 L40 30 Q22 40 8 30 Q0 22 6 12 Z" fill={land} />
        <circle cx="16" cy="-18" r="5" fill={land} />
        <circle r="34" fill="none" stroke="#000" strokeOpacity="0.12" strokeWidth="10" transform="translate(6 6)" />
      </g>
      <path d="M-22 -18 Q-14 -28 -2 -30" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.55" />
      {p.ring && <path d="M46 -16 A48 13 -14 0 1 -48 6" stroke={p.ring} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.9" />}
    </svg>
  );
}

/** Lembrança e cartões do destino (as duas barrinhas). */
export function Progress({ d, s }: { d: Destination; s: State }) {
  const cards = s.trekCards?.[d.id] ?? 0;
  const pieces = souvenirPieces(cards);
  return (
    <div className="dst-prog">
      <div>
        <span className="dst-prog-ico">
          <Glyph e={d.souvenir.emoji} size={30} />
        </span>
        <span className="dst-prog-txt">
          <b>{d.souvenir.name}</b>
          <span className="dst-bar is-pink">
            <i style={{ width: `${Math.max(6, (pieces / SOUVENIR_GOAL) * 100)}%` }} />
            <em>
              {pieces}/{SOUVENIR_GOAL}
            </em>
          </span>
        </span>
      </div>
      <div>
        <span className="dst-prog-ico">
          <Glyph e="💌" size={28} />
        </span>
        <span className="dst-prog-txt">
          <b>Cartões de lembrança</b>
          <span className="dst-bar is-blue">
            <i style={{ width: `${Math.max(6, (Math.min(cards, CARDS_GOAL) / CARDS_GOAL) * 100)}%` }} />
            <em>
              {Math.min(cards, CARDS_GOAL)}/{CARDS_GOAL}
            </em>
          </span>
        </span>
      </div>
    </div>
  );
}

/** Mapa dos planetas, em tela cheia. */
export function PlanetMap({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useApp();
  const current = trekPlaceOf(s);
  const [planetId, setPlanetId] = useState<string | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  const [switching, setSwitching] = useState(false);
  if (!open) return null;
  const kid = s.profile.ageGroup === 'ate12';
  const premium = isPremium(s);
  const visible = PLANETS.filter((p) => !(kid && p.plus));
  const planet = visible.find((p) => p.id === planetId) ?? planetOf(current);
  const places = planet.places.map((id) => destById(id)).filter((d): d is Destination => !!d && !(kid && d.plus) && (d.id !== 'lua' || destinationOwned(s, 'lua')));
  const allDest = DESTINATIONS.filter((d) => !(kid && d.plus) && (d.id !== 'lua' || destinationOwned(s, 'lua')));
  const done = allDest.filter((d) => souvenirPieces(s.trekCards?.[d.id] ?? 0) >= SOUVENIR_GOAL);
  const sel = pick ? destById(pick) : undefined;
  // ilhas em zigue-zague: esquerda, direita, esquerda…
  const STEP = 168;
  const pos = places.map((_, i) => ({ x: i % 2 ? 66 : 34, y: 96 + i * STEP }));
  const height = 96 + places.length * STEP + 40;
  const trail = pos.map((p, i) => (i === 0 ? `M${p.x} ${p.y}` : `C${pos[i - 1].x} ${pos[i - 1].y + STEP * 0.55} ${p.x} ${p.y - STEP * 0.55} ${p.x} ${p.y}`)).join(' ');
  const close = () => {
    setPick(null);
    setSwitching(false);
    setPlanetId(null);
    onClose();
  };

  const act = (d: Destination) => {
    if (destinationOwned(s, d.id)) {
      chooseDestination(d.id);
      play('toque');
      toast(`Próximo destino: ${d.name}`);
      setPick(null);
      return;
    }
    if (d.plus && !premium) {
      close();
      openUi('plus');
      return;
    }
    const r = buyDestination(d.id);
    if (r === 'ok') {
      play('compra');
      toast(`${d.name} liberado! É o próximo destino do Lumbi.`);
      setPick(null);
    } else if (r === 'sem-sementes') toast(`Faltam ${d.price - s.coins} lumis.`);
  };

  return createPortal(
    <div className={`pl ${planet.night ? 'is-night' : ''}`} role="dialog" aria-modal="true" aria-label={planet.name} style={{ ['--pl-a' as string]: planet.bg[0], ['--pl-b' as string]: planet.bg[1], ['--pl-land' as string]: planet.land } as CSSProperties}>
      <header className="pl-top">
        <button className="pl-switch" onClick={() => setSwitching(true)}>
          <Rocket size={18} strokeWidth={2.6} /> Trocar de planeta
        </button>
        <button className="pl-x" onClick={close} aria-label="Fechar">
          <X size={22} strokeWidth={3} />
        </button>
      </header>
      <h2 className="pl-name">
        <MapPin size={22} strokeWidth={2.8} /> {planet.name}
        {planet.plus && (
          <span className="pl-crown">
            <Crown size={13} /> Plus
          </span>
        )}
      </h2>

      <div className="pl-scroll">
        <div className="pl-map" style={{ height }}>
          <svg className="pl-trail" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden="true">
            <path d={trail} fill="none" stroke="currentColor" strokeWidth="5" strokeDasharray="0.1 14" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {places.map((d, i) => {
            const own = destinationOwned(s, d.id);
            const here = current === d.id;
            const lockedPlus = !!d.plus && !premium && !own;
            return (
              <button key={d.id} className={`pl-isl ${own ? 'is-own' : 'is-locked'} ${here ? 'is-here' : ''}`} style={{ left: `${pos[i].x}%`, top: pos[i].y }} onClick={() => (play('toque'), setPick(d.id))} aria-label={`${d.name}${own ? '' : lockedPlus ? ', do Lumbi+' : ', bloqueado'}`}>
                <span className="pl-isl-art">
                  <TripScene theme={d.id} height={104} still />
                </span>
                {here && (
                  <span className="pl-isl-pet" aria-hidden="true">
                    <Hamster growth={1} fur={s.pet.fur} grams={s.pet.grams} phase={s.pet.phase} outfit={s.pet.outfit} mood="feliz" size={58} idle={false} label="" />
                  </span>
                )}
                {!own && (
                  <span className={`pl-isl-lock ${lockedPlus ? 'is-plus' : ''}`} aria-hidden="true">
                    {lockedPlus ? <Crown size={15} /> : <Lock size={15} strokeWidth={2.8} />}
                  </span>
                )}
                <span className="pl-isl-name">
                  {here && <Check size={14} strokeWidth={3.4} />}
                  {d.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pl-collect">
        <span className="pl-collect-ico" aria-hidden="true">
          <Glyph e="🎒" size={34} />
        </span>
        <span className="min-w-0 flex-1">
          <b>Colecionador de lembranças</b>
          <span className="pl-collect-row">
            {done.length ? done.slice(0, 7).map((d) => <Glyph key={d.id} e={d.souvenir.emoji} size={20} />) : <small>Viaje para juntar as 7 peças de cada lembrança</small>}
          </span>
        </span>
        <span className="pl-collect-n">
          {done.length}/{allDest.length}
        </span>
      </div>

      {sel && (
        <div className="pl-sheet-wrap" onClick={() => setPick(null)}>
          <div className="pl-sheet" role="dialog" aria-label={sel.name} onClick={(e) => e.stopPropagation()}>
            <span className="dst-banner">
              <TripScene theme={sel.id} height={150} still />
            </span>
            <div className="pl-sheet-head">
              <h3>{sel.name}</h3>
              {sel.plus && (
                <span className="pl-crown">
                  <Crown size={13} /> Plus
                </span>
              )}
            </div>
            <p className="pl-sheet-say">“{sel.line}”</p>
            {destinationOwned(s, sel.id) && <Progress d={sel} s={s} />}
            {destinationOwned(s, sel.id) ? (
              current === sel.id ? (
                <span className="pl-cta is-done">
                  <Check size={20} strokeWidth={3.2} /> É o destino de agora
                </span>
              ) : (
                <button className="pl-cta" onClick={() => act(sel)}>
                  Ir para lá na próxima viagem
                </button>
              )
            ) : sel.plus && !premium ? (
              <button className="pl-cta is-plus" onClick={() => act(sel)}>
                <Crown size={18} /> Liberar com o Lumbi+
              </button>
            ) : (
              <button className="pl-cta" onClick={() => act(sel)}>
                Liberar por <Seed /> {sel.price}
              </button>
            )}
          </div>
        </div>
      )}

      {switching && (
        <div className="pl-sheet-wrap" onClick={() => setSwitching(false)}>
          <div className="pl-sheet" role="dialog" aria-label="Trocar de planeta" onClick={(e) => e.stopPropagation()}>
            <h3 className="pl-sheet-title">Para qual planeta?</h3>
            <div className="pl-planets">
              {visible.map((p) => {
                const n = p.places.filter((id) => destById(id) && (id !== 'lua' || destinationOwned(s, 'lua')));
                const have = n.filter((id) => destinationOwned(s, id)).length;
                const lock = p.plus && !premium;
                return (
                  <button
                    key={p.id}
                    className={`pl-planet ${p.id === planet.id ? 'is-on' : ''} ${p.plus ? 'is-plus' : ''}`}
                    onClick={() => {
                      play('toque');
                      setPlanetId(p.id);
                      setSwitching(false);
                    }}
                  >
                    <PlanetArt p={p} size={70} />
                    <span className="min-w-0 flex-1">
                      <b>{p.name}</b>
                      <small>{p.desc}</small>
                      <em>{lock ? 'Só no Lumbi+' : `${have} de ${n.length} lugares`}</em>
                    </span>
                    {lock ? <Crown size={20} className="pl-planet-crown" /> : <ChevronRight size={20} />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}
