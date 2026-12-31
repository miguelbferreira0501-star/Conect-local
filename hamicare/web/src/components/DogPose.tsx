// O Lumbi em outras poses: sentadinho, andando e dormindo. É o mesmo boneco (boneco/forma.ts); dormindo ele fica
// largado de barriga para cima (poses/Poses.tsx), e a roupa que está usando continua no corpo.
import { Hamster } from './Hamster';
import { Largado } from './poses/Poses';
import type { Outfit } from '../types';

export type DogPoseKind = 'dorme' | 'senta' | 'anda';
/** Quadro de cada pose [largura, altura, tamanho do Lumbi para cada 1 de largura]. */
const QUADRO = { senta: [188.7, 169.4, 0.98], anda: [165, 189.2, 1.08] } as const;

interface Props {
  kind: DogPoseKind;
  fur: string;
  outfit?: Outfit;
  width?: number;
  still?: boolean;
  wet?: boolean;
  label?: string;
  /** Andando para a direita (sem isto, para a esquerda). */
  flip?: boolean;
}

export function DogPose({ kind, fur, outfit, width = 160, still, wet, label, flip }: Props) {
  if (kind === 'dorme') return <Largado fur={fur} outfit={outfit} width={width} still={still} label={label} />;
  const [w, h, k] = QUADRO[kind];
  const size = width * k;
  return (
    <span className="dog-pose" style={{ width, height: (width * h) / w }}>
      <Hamster fur={fur} outfit={outfit} size={size} idle={!still} wet={wet} label={label} growth={1} {...(kind === 'senta' ? { pose: 'sentar' as const } : { gesto: flip ? ('andar' as const) : ('andar-e' as const) })} />
    </span>
  );
}
