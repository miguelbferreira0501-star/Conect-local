// Carrossel do Lumbi+: um cartão por novidade (planetas, quartos temáticos, roupas, relatório e trilha,
// lumis toda semana). Desliza com o dedo (scroll-snap) e as bolinhas mostram em qual está; passa sozinho
// devagar até a pessoa mexer.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Hamster } from './Hamster';
import { PlanetArt, PLANETS } from './Planets';
import { RoomPreview } from './RoomPreview';
import { Glyph } from './art';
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
            <Hamster growth={1} fur={fur} outfit={{ ...off, roupa: 'astronauta' }} size={84} idle={false} mood="animado" label="" />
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
      title: 'Fantasias e roupas exclusivas',
      text: `Sereia, maga, astronauta e muito mais para vestir o ${pet}.`,
      bg: 'linear-gradient(160deg,#d0558f,#f49ac0)',
      art: (
        <div className="ps-pets">
          <Hamster growth={1} fur={fur} outfit={{ ...off, roupa: 'sereia-lilas' }} size={92} idle={false} mood="feliz" label="" />
          <Hamster growth={1} fur={fur} outfit={{ ...off, roupa: 'manto-mago-rosa', chapeu: 'chapeu-mago-rosa' }} size={112} idle={false} mood="animado" label="" />
          <Hamster growth={1} fur={fur} outfit={{ ...off, roupa: 'fantasia-unicornio' }} size={92} idle={false} mood="feliz" label="" />
        </div>
      ),
    },
    {
      id: 'habito',
      title: 'Hábito que fica e relatório',
      text: 'A trilha de 21 dias e o seu relatório toda semana, para ver o que está mudando.',
      bg: 'linear-gradient(160deg,#2e9a6a,#7fd39a)',
      art: (
        <div className="ps-icons">
          <Glyph e="🌱" size={74} />
          <Glyph e="📊" size={74} />
        </div>
      ),
    },
    {
      id: 'lumis',
      title: `${PLUS_WEEKLY} lumis toda semana`,
      text: 'Uma mesada para os mimos do Lumbi e um martelinho grátis por mês para salvar a sequência.',
      bg: 'linear-gradient(160deg,#d9901f,#f6c453)',
      art: (
        <div className="ps-icons">
          <Seed size={86} />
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
