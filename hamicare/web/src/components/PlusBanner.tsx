// Faixa do Lumbi+ no Início (embaixo da Aventura), em carrossel: o Lumbi (vivo, mexendo) espiando, a namorada
// dele e as pelagens raras. Passa sozinha a cada poucos segundos e dá para arrastar com o dedo.
// Não aparece para quem já é Plus nem para crianças de até 12 anos.
import { useEffect, useRef, useState } from 'react';
import { ChevronRight, Crown } from 'lucide-react';
import { Hamster } from './Hamster';
import { DogPose } from './DogPose';
import { showPlusOffers } from './PlusCard';
import { partnerWord, useApp } from '../lib/store';
import { prefersReducedMotion } from '../lib/util';

export function PlusBanner({ onOpen }: { onOpen: () => void }) {
  const s = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const ele = s.pet.gender === 'menina' ? 'ela' : 'ele';
  const word = partnerWord(s);
  const slides = [
    {
      id: 'momentos',
      cls: 'pb-yellow',
      title: `Mais pequenos momentos com ${ele}`,
      // arte do banner (fixa, igual ao modelo)
      // o Lumbi de verdade (desenho em vetor, nítido e inteiro), de frente, com brilhinhos
      art: (
        <span className="pb-scene">
          <Sparks />
          <Hamster fur={s.pet.fur} outfit={s.pet.outfit} mood="feliz" size={82} idle={false} label="" />
        </span>
      ),
    },
    {
      id: 'par',
      cls: 'pb-pink',
      title: `${word === 'namorada' ? 'Uma namorada' : 'Um namorado'} para o ${s.pet.name}`,
      art: (
        <span className="pb-scene is-par">
          <DogPose kind="senta" fur={s.pet.fur} outfit={s.pet.outfit} width={56} still />
          <svg className="pb-love" viewBox="0 0 40 36" width="24" height="22" aria-hidden="true">
            <path d="M20 34 C8 25 2 19 2 11.5 C2 5.8 6.4 2 11.4 2 C15.2 2 18.2 4.2 20 7.6 C21.8 4.2 24.8 2 28.6 2 C33.6 2 38 5.8 38 11.5 C38 19 32 25 20 34 Z" fill="#FF5D73" />
            <ellipse cx="11" cy="10" rx="4.4" ry="2.8" fill="#FFFFFF" opacity="0.6" transform="rotate(-30 11 10)" />
          </svg>
          <Hamster fur={word === 'namorada' ? 'rosinha' : 'creme'} mood="risada" size={70} growth={0.92} idle={false} label="" />
        </span>
      ),
    },
  ];
  // Passa sozinha (para quando a pessoa está arrastando).
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const t = setInterval(() => {
      const el = ref.current;
      if (!el || el.matches(':active')) return;
      const next = (Math.round(el.scrollLeft / el.clientWidth) + 1) % el.children.length;
      el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
    }, 4500);
    return () => clearInterval(t);
  }, [slides.length]);
  // Quem já é Plus (ou criança) não vê a faixa (o convite de amigos virou o banner próprio, depois das tarefas).
  const shown = showPlusOffers(s) ? slides : [];
  if (!shown.length) return null;
  return (
    <section className="pb" aria-label="Lumbi+">
      <div ref={ref} className="pb-track" onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}>
        {shown.map((sl) => (
          <button key={sl.id} className={`pb-slide ${sl.cls}`} onClick={onOpen} aria-label={`Lumbi+: ${sl.title}. Ver planos`}>
            <span className="pb-text">
              <span className="pb-chip"><Crown size={13} /> PREMIUM</span>
              <b>{sl.title}</b>
            </span>
            <span className="pb-art">{sl.art}</span>
            <span className="pb-go" aria-hidden="true">
              <ChevronRight size={20} strokeWidth={3} />
            </span>
          </button>
        ))}
      </div>
      <span className="pb-dots" aria-hidden="true">
        {shown.length > 1 && shown.map((sl, k) => (
          <i key={sl.id} className={k === i ? 'is-on' : ''} />
        ))}
      </span>
    </section>
  );
}

/** Tracinhos de brilho (como na arte do banner), em vetor. */
function Sparks() {
  return (
    <svg className="pb-sparks" viewBox="0 0 30 30" width="26" height="26" aria-hidden="true">
      <path d="M12 4 L15 14" stroke="#FFF6C2" strokeWidth="4.4" strokeLinecap="round" />
      <path d="M3 15 L12 18" stroke="#FFF6C2" strokeWidth="4.4" strokeLinecap="round" />
    </svg>
  );
}
