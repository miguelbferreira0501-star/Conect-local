// O balão de fala do Lumbi: azul, com ele espiando por cima e as duas patinhas segurando a borda.
import type { ReactNode } from 'react';
import { Hamster } from '../Hamster';
import { useApp } from '../../lib/store';
import { FURS } from '../../data/fur';
import type { PetMood } from '../../types';

export function Patinhas({ fur }: { fur: string }) {
  const cor = FURS.find((f) => f.id === fur)?.body ?? '#FBE6C8';
  return (
    <span className="bl-patas" aria-hidden="true">
      {[0, 1].map((i) => (
        <svg key={i} viewBox="0 0 40 30">
          <path d="M4 14C4 4 12 1 20 1C28 1 36 4 36 14C36 24 30 29 20 29C10 29 4 24 4 14Z" fill={cor} />
          <path d="M14.5 20V27M25.5 20V27" stroke="#2f2740" strokeOpacity="0.28" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      ))}
    </span>
  );
}

export function Balao({ children, mood = 'feliz', className = '' }: { children: ReactNode; mood?: PetMood; className?: string }) {
  const s = useApp();
  return (
    <div className={`bl ${className}`}>
      <span className="bl-pet" aria-hidden="true">
        <Hamster fur={s.pet.fur} grams={s.pet.grams} phase={s.pet.phase} outfit={s.pet.outfit} mood={mood} gesto="apoiado" size={124} label="" />
      </span>
      <div className="bl-fala">
        <Patinhas fur={s.pet.fur} />
        {children}
      </div>
    </div>
  );
}
