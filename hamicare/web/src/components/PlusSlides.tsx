// Carrossel do Lumbi+: um cartão por novidade (planetas, quartos temáticos, roupas, relatório e trilha,
// lumis toda semana). Desliza com o dedo (scroll-snap) e as bolinhas mostram em qual está; passa sozinho
// devagar até a pessoa mexer.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { RoomPreview } from './RoomPreview';
import { ILUSTRA } from '../lib/ilustra';
import { STYLES } from '../data/items';
import { PLUS_WEEKLY } from '../lib/store';

interface Slide {
  id: string;
  title: string;
  text: string;
  bg: string;
  art: ReactNode;
}

export function PlusSlides({ pet }: { fur?: string; pet: string }) {
  const sea = STYLES.find((st) => st.id === 'plus-fundo-mar');
  const slides: Slide[] = [
    {
      id: 'planetas',
      title: 'Planetas para explorar',
      text: `Leve o ${pet} ao Planeta Cristal: cerejeiras, aurora e uma caverna que brilha.`,
      bg: 'linear-gradient(160deg,#3b2f86,#7a5fd0)',
      art: <img className="ps-img" src={ILUSTRA.plusPlanetas} alt="" draggable={false} />,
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
      art: <img className="ps-img" src={ILUSTRA.plusRoupas} alt="" draggable={false} />,
    },
    {
      id: 'habito',
      title: 'Hábito que fica e relatório',
      text: 'A trilha de 21 dias e o seu relatório toda semana, para ver o que está mudando.',
      bg: 'linear-gradient(160deg,#2e9a6a,#7fd39a)',
      art: <img className="ps-img" src={ILUSTRA.plusHabito} alt="" draggable={false} />,
    },
    {
      id: 'lumis',
      title: `${PLUS_WEEKLY} lumis toda semana`,
      text: 'Uma mesada para os mimos do Lumbi e um martelinho grátis por mês para salvar a sequência.',
      bg: 'linear-gradient(160deg,#d9901f,#f6c453)',
      art: <img className="ps-img" src={ILUSTRA.plusLumis} alt="" draggable={false} />,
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
