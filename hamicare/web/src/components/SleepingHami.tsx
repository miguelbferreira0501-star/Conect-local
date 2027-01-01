// O Lumbi dormindo: sentadinho, de olhos fechados, respirando devagar e soltando os "z". Ele nunca deita.
import { SitPet } from './SitPet';
import { Zzz } from './HamiPhoto';
import type { Outfit } from '../types';

/** `size` é a largura dele sentado (adulto). */
export function SleepingHami({ fur, size = 152, outfit }: { fur: string; size?: number; outfit?: Outfit }) {
  return (
    <span className="sleep-hami sleep-3d" role="img" aria-label="Dormindo sentadinho">
      <SitPet fur={fur} outfit={outfit} width={size} mood="dormindo" />
      <span className="sleep-zzz">
        <Zzz size={Math.max(26, size * 0.2)} />
      </span>
    </span>
  );
}
