// O Lumbi em outras poses: sentadinho, andando e dormindo. É o mesmo boneco (boneco/forma.ts); dormindo ele deita
// de bruços, com o queixo nas patinhas, e a roupa que está usando continua no corpo.
import { useContext, useId, useRef } from 'react';
import { Cabeca, Hamster, NO_OUTFIT, PetMotion, colorsOf, mix, shadeHex } from './Hamster';
import { costumeOf } from './Wear';
import { furById } from '../data/fur';
import type { Outfit } from '../types';
import { NovaCorpo, costumeLook, novaOf, novaSleeve } from './novo/roupas';
import { PecaDeitada, pecaManga, pecaOf, tapaShort } from './novo/atelier';
import { ShortDeitado, shortOf } from './novo/shorts';
import { REPOUSO, alvo } from './boneco/motor';
import { DESENHO, useMotor } from './boneco/useMotor';

export type DogPoseKind = 'dorme' | 'senta' | 'anda';
/** Quadro de cada pose [largura, altura, tamanho do Lumbi para cada 1 de largura]. */
const QUADRO = { senta: [188.7, 169.4, 0.98], anda: [165, 189.2, 1.08], dorme: [194, 126.5, 1] } as const;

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
  if (kind === 'dorme') return <Deitado fur={fur} outfit={outfit} width={width} still={still} label={label} />;
  const [w, h, k] = QUADRO[kind];
  const size = width * k;
  return (
    <span className="dog-pose" style={{ width, height: (width * h) / w }}>
      <Hamster fur={fur} outfit={outfit} size={size} idle={!still} wet={wet} label={label} growth={1} {...(kind === 'senta' ? { pose: 'sentar' as const } : { gesto: flip ? ('andar' as const) : ('andar-e' as const) })} />
    </span>
  );
}

/** Deitadinho de lado: a cabeça apoiada nos braços, o corpinho encolhido atrás e o rabo para cima. */
const COSTAS = 'M80 121C74 92 88 52 122 46C152 41 174 62 178 92C180 111 172 121 156 121Z';
const BRACO = 'M75 111C75 103 81.6 99.4 90 99C107 98 121 92 131 84.6C142 77 157 89 154 105C152 116 144 121 134 121H85C78.6 121 75 117 75 111Z';

function Deitado({ fur: furId, outfit = NO_OUTFIT, width, still, label }: Omit<Props, 'kind' | 'flip' | 'wet'> & { width: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const ref = useRef<SVGSVGElement>(null);
  const motion = useContext(PetMotion);
  useMotor(ref, { ativo: motion && !still, gesto: 'dormir', vida: false });
  const q = alvo('dormir', 0.35, REPOUSO, true);
  const fur = furById(furId);
  const C = colorsOf(fur);
  const perna = mix(C.body, C.rim ?? C.body, 0.34);
  const peca = pecaOf(outfit.roupa);
  const nova = peca ? null : novaOf(outfit.roupa);
  const costume = nova || peca ? null : costumeOf(outfit.roupa);
  const pele = costumeLook(nova)?.body ?? costume?.c1 ?? null;
  const short = pele || tapaShort(outfit.roupa) ? null : shortOf(outfit.short);
  const manga = pele ?? (peca ? pecaManga(peca) : novaSleeve(nova));
  const [w, h] = QUADRO.dorme;
  return (
    <svg ref={ref} viewBox={`0 0 ${w} ${h}`} width={width} height={(width * h) / w} role="img" aria-label={label ?? 'Mascote'} className="block overflow-visible dog-front">
      <defs>
        <clipPath id={`co${uid}`}><path d={COSTAS} /></clipPath>
      </defs>
      <ellipse cx="180" cy="82" rx="12.5" ry="25" transform="rotate(12 180 82)" fill={pele ?? C.ear} />
      <rect x="42" y="100" width="54" height="21" rx="10.5" fill={mix(perna, C.rim ?? perna, 0.34)} />
      {manga && <path d="M62 100H90V121H62Q67 110.5 62 100Z" fill={shadeHex(manga, 0.05)} />}
      <g data-m="sono" transform={DESENHO.sono(q)}>
        <path d={COSTAS} fill={C.body} />
        {(peca || nova || costume || short) && (
          <g clipPath={`url(#co${uid})`}>
            {costume && <rect width="200" height="130" fill={costume.c1} />}
            {nova && <NovaCorpo n={nova} pose="dorme" w={w} h={h} uid={uid} />}
            {short && <ShortDeitado u={short} uid={uid} />}
            {peca && <PecaDeitada u={peca} uid={uid} />}
          </g>
        )}
      </g>
      {/* patinha de trás */}
      <rect x="142" y="105" width="42" height="16" rx="8" fill={pele ? shadeHex(pele, 0.09) : mix(perna, C.rim ?? perna, 0.16)} />
      {/* o braço da frente, dobrado embaixo do queixo */}
      <path d={BRACO} fill={perna} />
      {manga && <path d="M95 98.7C110 97 122 91.2 131 84.6C142 77 157 89 154 105C152 116 144 121 134 121H95Q101 110 95 98.7Z" fill={manga} />}
      <g transform="translate(92 61) rotate(-12) scale(0.98) translate(-97.7 -60)">
        <g data-m="cab" transform={DESENHO.cab(q)}>
          <Cabeca {...{ C, fur, outfit, uid, q, mood: 'dormindo', costume, nova }} />
        </g>
      </g>
    </svg>
  );
}
