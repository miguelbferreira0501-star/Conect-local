// Cartão de lembrança da viagem (colecionável): verso roxo com moldura dourada, medalhão do Lumbi com raios
// girando, padrão de patinhas e brilho holográfico passando; frente com a ilustração do lugar, faixa com o
// nome, estrelas de raridade, número na coleção, carimbo de correio com a data e brilho que acompanha o dedo.
// Vira em 3D (rotação de verdade) quando a pessoa toca em "Virar".
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { TripScene } from './TripScene';
import { WalkLumbi } from './WalkLumbi';
import { StickerDogFace } from './Stickers';
import { gameCfg } from '../lib/game';

const NAMES: Record<string, string> = { lua: 'Lua' };
const DESCS: Record<string, string> = { lua: 'Crateras, estrelinhas e a Terra pertinho.' };
export const souvenirName = (id: string) => NAMES[id] ?? gameCfg().arenas.find((a) => a.id === id)?.name ?? 'Passeio';
const descOf = (id: string) => DESCS[id] ?? gameCfg().arenas.find((a) => a.id === id)?.desc ?? '';
/** Raridade do cartão (quanto mais longe a arena, mais estrelas). */
const starsOf = (id: string) => {
  if (id === 'lua') return 5;
  const n = gameCfg().arenas.find((a) => a.id === id)?.n ?? 1;
  return n <= 3 ? 1 : n <= 6 ? 2 : n <= 9 ? 3 : 4;
};
const RARITY = ['', 'Comum', 'Especial', 'Raro', 'Épico', 'Lendário'];

/** Cantinho dourado de enfeite (gira para cada canto). */
function Corner({ r }: { r: number }) {
  return (
    <svg className="sv-corner" viewBox="0 0 40 40" style={{ transform: `rotate(${r}deg)` }} aria-hidden="true">
      <path d="M3 37 V14 Q3 3 14 3 H37" fill="none" stroke="url(#svGold)" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M9 37 V18 Q9 9 18 9 H37" fill="none" stroke="url(#svGold)" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
      <circle cx="14" cy="14" r="4" fill="url(#svGold)" />
      <path d="M20 14 q6 -6 12 0 M14 20 q-6 6 0 12" fill="none" stroke="url(#svGold)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function Stars({ n }: { n: number }) {
  return (
    <span className="sv-stars" aria-label={`${RARITY[n]}: ${n} de 5 estrelas`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" className={i < n ? 'is-on' : ''} aria-hidden="true">
          <path d="M12 2.5 14.8 8.6 21.4 9.3 16.4 13.7 17.8 20.2 12 16.9 6.2 20.2 7.6 13.7 2.6 9.3 9.2 8.6Z" />
        </svg>
      ))}
    </span>
  );
}

export function SouvenirCard({ place, count, fur, flipped, big = true }: { place: string; count: number; fur: string; flipped: boolean; big?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0, on: false });
  // inclina com o dedo (e o brilho holográfico acompanha)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      setTilt({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5, on: true });
    };
    const leave = () => setTilt({ x: 0, y: 0, on: false });
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('pointerup', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('pointerup', leave);
    };
  }, []);
  const stars = starsOf(place);
  const today = new Date();
  const date = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${String(today.getFullYear()).slice(2)}`;
  const style = { '--mx': `${(tilt.x + 0.5) * 100}%`, '--my': `${(tilt.y + 0.5) * 100}%`, '--rx': `${-tilt.y * 12}deg`, '--ry': `${tilt.x * 14}deg` } as CSSProperties;
  return (
    <div ref={ref} className={`sv ${big ? 'is-big' : ''} ${tilt.on ? 'is-tilt' : ''} ${flipped ? 'is-flipped' : ''} sv-r${stars}`} style={style}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <linearGradient id="svGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFF4B8" />
            <stop offset="0.35" stopColor="#F6C445" />
            <stop offset="0.65" stopColor="#D9932B" />
            <stop offset="1" stopColor="#FFE58A" />
          </linearGradient>
        </defs>
      </svg>
      <div className="sv-inner">
        {/* ---------- verso ---------- */}
        <div className="sv-face is-back" aria-hidden={flipped}>
          <span className="sv-guilloche" />
          <span className="sv-paws" />
          <span className="sv-frame" />
          <Corner r={0} />
          <Corner r={90} />
          <Corner r={180} />
          <Corner r={270} />
          <span className="sv-toprow">✦ ✦ ✦</span>
          <span className="sv-medal">
            <span className="sv-rays" />
            <span className="sv-ring">
              <span className="sv-face-dog">
                <StickerDogFace size={84} />
              </span>
            </span>
          </span>
          <span className="sv-ribbon">
            <b>Lumbi</b>
          </span>
          <small className="sv-sub">cartão de viagem</small>
          <span className="sv-holo" />
          <span className="sv-sparkle is-a" />
          <span className="sv-sparkle is-b" />
          <span className="sv-sparkle is-c" />
        </div>
        {/* ---------- frente ---------- */}
        <div className="sv-face is-front" aria-hidden={!flipped}>
          <span className="sv-frame is-front" />
          <div className="sv-head">
            <Stars n={stars} />
            <small>{RARITY[stars]}</small>
          </div>
          <div className="sv-art">
            <TripScene theme={place} height={big ? 196 : 150} still>
              <WalkLumbi fur={fur} width={big ? 74 : 56} walking={false} />
            </TripScene>
            <span className="sv-art-shine" />
            <span className="sv-stamp" aria-label={`Carimbo de ${date}`}>
              <i>{date}</i>
            </span>
          </div>
          <div className="sv-name">
            <b>{souvenirName(place)}</b>
          </div>
          <p className="sv-desc">{descOf(place)}</p>
          <div className="sv-foot">
            <span className="sv-no">Nº {String(count).padStart(2, '0')}</span>
            <span className="sv-brand">
              <StickerDogFace size={18} /> Lumbi
            </span>
          </div>
          <span className="sv-holo is-front" />
        </div>
      </div>
    </div>
  );
}
