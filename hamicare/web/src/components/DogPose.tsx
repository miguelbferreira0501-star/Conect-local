// O Lumbi em outras poses: sentadinho, andando e dormindo. É o mesmo boneco (boneco/forma.ts); dormindo ele deita
// de bruços, com o queixo nas patinhas, e a roupa que está usando continua no corpo.
import { useContext, useId, useRef } from 'react';
import { Cabeca, Hamster, NO_OUTFIT, PetMotion, colorsOf, mix, shadeHex } from './Hamster';
import { costumeOf } from './Wear';
import { furById } from '../data/fur';
import type { Outfit } from '../types';
import { NovaCorpo, costumeLook, novaOf, novaSleeve } from './novo/roupas';
import { PecaDeitada, pecaManga, pecaOf } from './novo/atelier';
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

/** Corpinho deitado: as costas fazem um morrinho atrás da cabeça e o bumbum fica à direita. */
const COSTAS = 'M48 118C40 84 62 45 104 37C146 29 184 58 187 96C188 112 180 121 166 121H60C52 121 49 122 48 118Z';
const COXA = 'M136 121C126 121 122 113 125 103C129 88 143 80 157 83C173 86 184 98 183 110C182 118 176 121 168 121Z';
const RABO = 'M176 113C186 116 196 110 196 100C196 92 186 91 183 97C181 101 177 101 172 101C164 101 164 110 176 113Z';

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
  const manga = pele ?? (peca ? pecaManga(peca) : novaSleeve(nova));
  const [w, h] = QUADRO.dorme;
  return (
    <svg ref={ref} viewBox={`0 0 ${w} ${h}`} width={width} height={(width * h) / w} role="img" aria-label={label ?? 'Mascote'} className="block overflow-visible dog-front">
      <defs>
        <clipPath id={`co${uid}`}><path d={COSTAS} /></clipPath>
      </defs>
      <path d={RABO} fill={pele ?? C.ear} />
      <g data-m="sono" transform={DESENHO.sono(q)}>
        <path d={COSTAS} fill={C.body} />
        {(peca || nova || costume) && (
          <g clipPath={`url(#co${uid})`}>
            {costume && <rect width="200" height="130" fill={costume.c1} />}
            {nova && <NovaCorpo n={nova} pose="dorme" w={w} h={h} uid={uid} />}
            {peca && <PecaDeitada u={peca} uid={uid} />}
          </g>
        )}
        <g clipPath={`url(#co${uid})`}><path d="M20 130C10 60 60 40 86 44C132 50 138 100 128 130Z" fill="#2F2740" opacity="0.07" /></g>
      </g>
      <path d={COXA} fill={pele ? shadeHex(pele, 0.05) : peca?.p.baixo === 'calca' ? shadeHex(peca.p.corBaixo?.(peca.t) ?? peca.t.b, 0.05) : perna} />
      <rect x="120" y="107" width="38" height="15" rx="7.5" fill={pele ? shadeHex(pele, 0.09) : mix(perna, C.rim ?? perna, 0.25)} />
      {/* patinhas da frente, embaixo do queixo */}
      {[34, 84].map((x) => (
        <g key={x}>
          <rect x={x} y="101" width="36" height="21" rx="10.5" fill={perna} />
          {manga && <path d={x < 60 ? `M${x + 12} 101H${x + 25.5}A10.5 10.5 0 0 1 ${x + 25.5} 122H${x + 12}Q${x + 17} 111 ${x + 12} 101Z` : `M${x + 24} 101H${x + 10.5}A10.5 10.5 0 0 0 ${x + 10.5} 122H${x + 24}Q${x + 19} 111 ${x + 24} 101Z`} fill={manga} />}
        </g>
      ))}
      <g transform="translate(77 64) rotate(-5) scale(0.93) translate(-100 -60)">
        <g data-m="cab" transform={DESENHO.cab(q)}>
          <Cabeca {...{ C, fur, outfit, uid, q, mood: 'dormindo', costume, nova }} />
        </g>
      </g>
    </svg>
  );
}
