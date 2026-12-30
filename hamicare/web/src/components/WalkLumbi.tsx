// O Lumbi andando (viagens, passeios e a abertura do app): rebola, levanta um pezinho de cada vez e olha para onde
// vai. É o mesmo boneco de sempre, então a pelagem e a roupa vão junto.
import { Hamster, PetMotion } from './Hamster';
import type { Outfit } from '../types';

export function WalkLumbi({ width = 160, walking = true, puxando = false, className = '', fur = 'caramelo', outfit }: { width?: number; walking?: boolean; puxando?: boolean; className?: string; fur?: string; outfit?: Outfit }) {
  return (
    <span className={`dog-pose ${className}`} style={{ width, height: width * 1.46 }}>
      <PetMotion.Provider value={true}>
        <Hamster fur={fur} outfit={outfit} size={width * 1.52} growth={1} label="Lumbi andando" gesto={puxando ? 'puxar' : walking ? 'andar' : undefined} />
      </PetMotion.Provider>
    </span>
  );
}
