// O Lumbi sentadinho no Início: respira, abana o rabo, olha para os lados e para o dedo de quem toca.
import { useContext } from 'react';
import { DogPose } from './DogPose';
import { GrowthContext } from './Hamster';
import type { Outfit, PetMood } from '../types';

/** `width` é o tamanho adulto: ele cresce junto com o Lumbi em pé (filhote sentado também é pequenino). */
export function SitPet({ fur, outfit, width, mood }: { fur: string; outfit?: Outfit; width: number; mood?: PetMood }) {
  const k = Math.min(1, Math.max(0.4, useContext(GrowthContext)));
  return (
    <span className="sit-pet">
      <DogPose kind="senta" fur={fur} outfit={outfit} width={Math.round(width * k)} mood={mood} label="" />
    </span>
  );
}
