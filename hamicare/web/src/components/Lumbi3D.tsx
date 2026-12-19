import acenar from '../assets/lumbi3d/acenar.webp';
import pular from '../assets/lumbi3d/pular.webp';
import { prefersReducedMotion } from '../lib/util';
import type { Outfit } from '../types';
import { furLikeArt } from '../lib/ilustra';

/** Clipes curtos do Lumbi 3D (renderizados no Blender, fundo transparente). */
const CLIPS = { acenar, pular } as const;
export type Clip3D = keyof typeof CLIPS;

/** O modelo 3D tem a pelagem caramelo e nenhuma roupa: só aparece quando o Lumbi da pessoa é igual. */
export const can3D = (pet: { fur: string; outfit: Outfit }) =>
  furLikeArt(pet.fur) && !pet.outfit.chapeu && !pet.outfit.oculos && !pet.outfit.roupa && !pet.outfit.acessorio && !prefersReducedMotion();

export function Lumbi3D({ clip, size = 180, className = '' }: { clip: Clip3D; size?: number; className?: string }) {
  return <img className={`lumbi3d ${className}`} src={CLIPS[clip]} width={size} height={size} alt="" draggable={false} />;
}
