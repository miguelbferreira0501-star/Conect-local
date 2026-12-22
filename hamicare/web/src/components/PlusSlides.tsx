// Carrossel do Lumbi+: um cartão por novidade (planetas, quartos temáticos, roupas, relatório e trilha,
// lumis toda semana). Desliza com o dedo (scroll-snap) e as bolinhas mostram em qual está; passa sozinho
// devagar até a pessoa mexer.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Hamster } from './Hamster';
import { PlanetArt, PLANETS } from './Planets';
import { RoomPreview } from './RoomPreview';
import { Alive } from './LivePet';
import { Seed } from './ui';
import { STYLES } from '../data/items';
import { PLUS_WEEKLY } from '../lib/store';

interface Slide {
  id: string;
  title: string;
  text: string;
  bg: string;
  art: ReactNode;
}

const off = { chapeu: null, oculos: null, roupa: null, acessorio: null, efeito: null };

/** A trilha de 21 dias (pedrinhas que vão se acendendo) e o relatório da semana em barrinhas. */
function HabitArt() {
  const stones = Array.from({ length: 11 }, (_, i) => {
    const t = i / 10;
    return [24 + t * 150, 150 - Math.sin(t * Math.PI * 1.4) * 34 - t * 40] as const;
  });
  const bars = [34, 46, 40, 58, 52, 66, 74];
  return (
    <svg viewBox="0 0 320 190" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="160" cy="196" rx="220" ry="40" fill="#5FB57E" />
      {/* trilha */}
      {stones.map(([x, y], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y + 2} rx="9" ry="5" fill="rgba(0,0,0,0.12)" />
          <ellipse cx={x} cy={y} rx="9" ry="5" fill={i < 7 ? '#FFE27A' : '#FFFFFF'} opacity={i < 7 ? 1 : 0.7} />
        </g>
      ))}
      <g transform="translate(182 66)">
        <rect x="-1.5" y="0" width="3" height="30" rx="1.5" fill="#FFFFFF" />
        <path d="M1.5 1 L22 7 L1.5 13 Z" fill="#FF8FB4" />
      </g>
      {/* cartão do relatório */}
      <g transform="translate(208 26)">
        <rect width="98" height="116" rx="16" fill="#FFFFFF" />
        <rect x="12" y="12" width="44" height="8" rx="4" fill="#CDEBD8" />
        <path d="M80 13 C74 9 72 15 76 18 L80 21 L84 18 C88 15 86 9 80 13 Z" fill="#FF8FB4" />
        {bars.map((h, i) => (
          <rect key={i} x={12 + i * 11.5} y={100 - h} width="8" height={h} rx="4" fill={i === bars.length - 1 ? '#2E9A6A' : '#8FD3A9'} />
        ))}
        <rect x="10" y="102" width="80" height="2.4" rx="1.2" fill="#E6F2EA" />
      </g>
    </svg>
  );
}

export function PlusSlides({ fur, pet }: { fur: string; pet: string }) {
  const sea = STYLES.find((st) => st.id === 'plus-fundo-mar');
  const slides: Slide[] = [
    {
      id: 'planetas',
      title: 'Planetas para explorar',
      text: `Leve o ${pet} ao Planeta Cristal: cerejeiras, aurora e uma caverna que brilha.`,
      bg: 'linear-gradient(160deg,#3b2f86,#7a5fd0)',
      art: (
        <div className="ps-planets">
          {PLANETS.slice(1).map((p, i) => (
            <span key={p.id} className={`ps-planet ps-planet-${i}`}>
              <PlanetArt p={p} size={i === 2 ? 108 : 70} />
            </span>
          ))}
          <span className="ps-planet-pet">
            <Alive calm>
              <Hamster growth={1} fur={fur} outfit={{ ...off, roupa: 'astronauta' }} size={88} mood="feliz" label="" />
            </Alive>
          </span>
        </div>
      ),
    },
    {
      id: 'quartos',
      title: 'Quartos temáticos completos',
      text: 'Fundo do mar, Noite estrelada e Jardim encantado, com móveis feitos só para o Plus.',
      bg: 'linear-gradient(160deg,#2f8fc0,#6fd0e8)',
      art: sea ? (
        <div className="ps-room">
          <RoomPreview st={sea} />
        </div>
      ) : null,
    },
    {
      id: 'roupas',
      title: 'Roupas de luxo exclusivas',
      text: `Bailarina, vestido de gala, quimono, sereia, elefantinho e muito mais para o ${pet}.`,
      bg: 'linear-gradient(160deg,#d0558f,#f49ac0)',
      art: (
        <div className="ps-pets">
          <span className="ps-spot" aria-hidden="true" />
          <Alive calm>
            <Hamster growth={1} fur={fur} outfit={{ ...off, roupa: 'n-bailarina-rosa', chapeu: 'n-tiara-rosa' }} size={96} mood="feliz" label="" />
          </Alive>
          <Alive calm>
            <Hamster growth={1} fur={fur} outfit={{ ...off, roupa: 'n-gala-vinho', chapeu: 'n-coroa' }} size={116} mood="feliz" label="" />
          </Alive>
          <Alive calm>
            <Hamster growth={1} fur={fur} outfit={{ ...off, roupa: 'n-sereia-turquesa' }} size={96} mood="feliz" label="" />
          </Alive>
        </div>
      ),
    },
    {
      id: 'habito',
      title: 'Hábito que fica e relatório',
      text: 'A trilha de 21 dias e o seu relatório toda semana, para ver o que está mudando.',
      bg: 'linear-gradient(160deg,#2e9a6a,#7fd39a)',
      art: (
        <div className="ps-habit">
          <HabitArt />
          <span className="ps-habit-pet">
            <Alive calm>
              <Hamster growth={1} fur={fur} outfit={{ ...off, chapeu: 'n-bone-azul' }} size={78} mood="feliz" label="" />
            </Alive>
          </span>
        </div>
      ),
    },
    {
      id: 'lumis',
      title: `${PLUS_WEEKLY} lumis toda semana`,
      text: 'Uma mesada para os mimos do Lumbi e um martelinho grátis por mês para salvar a sequência.',
      bg: 'linear-gradient(160deg,#d9901f,#f6c453)',
      art: (
        <div className="ps-lumis">
          <span className="ps-coins" aria-hidden="true">
            {[
              [0, 0, 64],
              [-46, 18, 44],
              [44, 22, 48],
              [-20, -40, 30],
              [30, -36, 26],
            ].map(([x, y, sz], i) => (
              <span key={i} className="ps-coin" style={{ transform: `translate(${x}px, ${y}px)`, animationDelay: `${i * 0.35}s` }}>
                <Seed size={sz} />
              </span>
            ))}
          </span>
          <Alive calm>
            <Hamster growth={1} fur={fur} outfit={{ ...off, chapeu: 'coroa-rei' }} size={96} mood="feliz" label="" />
          </Alive>
        </div>
      ),
    },
  ];
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const touched = useRef(false);
  // passa sozinho a cada 4,5 s até a pessoa tocar
  useEffect(() => {
    const t = window.setInterval(() => {
      const el = track.current;
      if (!el || touched.current) return;
      const next = (Math.round(el.scrollLeft / el.clientWidth) + 1) % slides.length;
      el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
    }, 4500);
    return () => window.clearInterval(t);
  }, [slides.length]);
  return (
    <div className="ps">
      <div
        className="ps-track"
        ref={track}
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        onPointerDown={() => (touched.current = true)}
        aria-roledescription="carrossel"
      >
        {slides.map((sl, i) => (
          <section key={sl.id} className="ps-slide" aria-label={`${i + 1} de ${slides.length}: ${sl.title}`}>
            <div className="ps-art" style={{ background: sl.bg }}>
              {sl.art}
            </div>
            <b>{sl.title}</b>
            <p>{sl.text}</p>
          </section>
        ))}
      </div>
      <div className="ps-dots" aria-hidden="true">
        {slides.map((sl, i) => (
          <i key={sl.id} className={i === at ? 'is-on' : ''} />
        ))}
      </div>
    </div>
  );
}
