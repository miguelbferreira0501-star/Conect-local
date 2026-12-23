// Cenário para escolher a cor do Lumbi: um quintal no fim de tarde, com a casinha dele, bandeirinhas e uma
// toalha de piquenique. O Lumbi escolhido fica grande no meio; as outras cores ficam em volta, cada uma
// numa almofadinha. Usado no começo do app e nos Ajustes.
import { Lock } from 'lucide-react';
import { Hamster } from './Hamster';
import { FURS, type Fur } from '../data/fur';

const NO_OUTFIT = { chapeu: null, oculos: null, roupa: null, acessorio: null };

/** Posições (em % da cena) das almofadinhas, conforme quantas cores aparecem. */
const SLOTS: Record<number, [number, number][]> = {
  4: [[17, 22], [83, 22], [13, 66], [87, 66]],
  9: [[16, 13], [50, 9], [84, 13], [10, 41], [90, 41], [11, 70], [89, 70], [30, 90], [70, 90]],
};
function slots(n: number): [number, number][] {
  if (SLOTS[n]) return SLOTS[n];
  // qualquer outro número: em volta de uma elipse, deixando livre o meio de baixo
  return Array.from({ length: n }, (_, i) => {
    const a = Math.PI * (1.05 + (i / Math.max(1, n - 1)) * 0.9 * 2) - Math.PI / 2;
    return [50 + Math.cos(a) * 40, 50 + Math.sin(a) * 38] as [number, number];
  });
}

export function FurScene({ value, onPick, furs, locked, label, className = '' }: {
  value: string;
  onPick: (f: Fur) => void;
  furs: Fur[];
  /** Cor bloqueada (Plus ou ainda não comprada): mostra o cadeado. */
  locked?: (f: Fur) => boolean;
  label?: string;
  className?: string;
}) {
  const pos = slots(furs.length);
  const tall = furs.length > 4;
  const name = FURS.find((f) => f.id === value)?.label;
  return (
    <div className={`fs-wrap ${className}`}>
    <div className={`fs ${tall ? 'fs-tall' : ''}`} role="group" aria-label={label ?? 'Cor do Lumbi'}>
      <Backdrop tall={tall} />
      <div className="fs-hero" aria-hidden="true">
        <Hamster key={value} fur={value} size={tall ? 132 : 128} growth={1} mood="feliz" outfit={NO_OUTFIT} label="" />
      </div>
      {furs.map((f, i) => {
        const [x, y] = pos[i] ?? [50, 50];
        const lock = locked?.(f) ?? false;
        const on = value === f.id;
        return (
          <button
            key={f.id}
            type="button"
            className="fs-opt"
            style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 60}ms` }}
            aria-pressed={on}
            aria-label={lock ? `${f.label} (bloqueado)` : f.label}
            onClick={() => onPick(f)}
          >
            <span className="fs-pad" />
            <Hamster fur={f.id} size={tall ? 62 : 66} idle={false} outfit={NO_OUTFIT} />
            {lock && (
              <span className="fs-lock">
                <Lock size={11} strokeWidth={2.6} />
              </span>
            )}
          </button>
        );
      })}
      {!tall && <p className="fs-name fs-name-in" aria-live="polite">{name}</p>}
    </div>
      {tall && <p className="fs-name" aria-live="polite">{name}</p>}
    </div>
  );
}

/** Fundo desenhado: céu de fim de tarde, morros, cerca, casinha do Lumbi, bandeirinhas e a toalha. */
function Backdrop({ tall }: { tall: boolean }) {
  // a versão baixa (4 cores, no começo do app) mostra só a faixa do meio do quintal
  return (
    <svg className="fs-bg" viewBox={tall ? '0 0 360 420' : '0 60 360 300'} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="fs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9e4ff" />
          <stop offset="0.55" stopColor="#ffe3d3" />
          <stop offset="1" stopColor="#ffd9b8" />
        </linearGradient>
        <linearGradient id="fs-lawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe39b" />
          <stop offset="1" stopColor="#9fd27e" />
        </linearGradient>
        <pattern id="fs-check" width="22" height="22" patternUnits="userSpaceOnUse">
          <rect width="22" height="22" fill="#fff7f2" />
          <rect width="11" height="11" fill="#f7a8bf" />
          <rect x="11" y="11" width="11" height="11" fill="#f7a8bf" />
        </pattern>
      </defs>
      <rect width="360" height="420" fill="url(#fs-sky)" />
      {/* sol e nuvens */}
      <circle cx="292" cy="70" r="30" fill="#fff1b8" />
      <circle cx="292" cy="70" r="44" fill="#fff1b8" opacity="0.35" />
      <g fill="#ffffff" opacity="0.9">
        <ellipse cx="70" cy="62" rx="34" ry="13" />
        <ellipse cx="92" cy="54" rx="22" ry="14" />
        <ellipse cx="214" cy="104" rx="26" ry="9" />
      </g>
      {/* morros */}
      <path d="M0 196 Q70 150 150 180 T300 168 T360 176 V260 H0Z" fill="#cfe9b4" />
      <path d="M0 214 Q90 182 190 206 T360 198 V270 H0Z" fill="#b6dd98" />
      {/* bandeirinhas */}
      <path d="M-4 122 Q90 150 180 130 T364 124" fill="none" stroke="#8a6a55" strokeWidth="1.6" />
      {[
        [18, 128, '#ff9bb5'], [48, 135, '#ffd36b'], [78, 140, '#8fd3c7'], [108, 141, '#b9a2f2'], [138, 137, '#ff9bb5'],
        [168, 132, '#ffd36b'], [198, 129, '#8fd3c7'], [228, 130, '#b9a2f2'], [258, 131, '#ff9bb5'], [288, 130, '#ffd36b'], [318, 127, '#8fd3c7'],
      ].map(([x, y, c], i) => (
        <path key={i} d={`M${x as number - 8} ${y} L${x as number + 8} ${y} L${x} ${(y as number) + 15}Z`} fill={c as string} />
      ))}
      {/* cerca */}
      <g fill="#fffaf3" stroke="#e7cdb6" strokeWidth="1.5">
        <rect x="-2" y="214" width="364" height="7" rx="3" />
        <rect x="-2" y="234" width="364" height="7" rx="3" />
        {Array.from({ length: 13 }, (_, i) => (
          <path key={i} d={`M${6 + i * 29} 252 V206 l7 -8 l7 8 V252Z`} />
        ))}
      </g>
      {/* gramado */}
      <path d="M0 244 Q180 226 360 244 V420 H0Z" fill="url(#fs-lawn)" />
      {/* casinha do Lumbi */}
      <g transform="translate(262 178)">
        <rect x="6" y="30" width="72" height="58" rx="6" fill="#ffe3c2" stroke="#d9a77d" strokeWidth="2" />
        <path d="M-4 34 L42 0 L88 34Z" fill="#ef7f9c" stroke="#c95a78" strokeWidth="2" strokeLinejoin="round" />
        <path d="M26 88 V62 a16 16 0 0 1 32 0 V88Z" fill="#7a5a4a" />
        <circle cx="42" cy="22" r="6" fill="#fff4d8" />
      </g>
      {/* arbusto e flores */}
      <g>
        <circle cx="34" cy="252" r="22" fill="#86c46b" />
        <circle cx="58" cy="258" r="16" fill="#93cf77" />
        {[[30, 246], [50, 252], [40, 262]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.4" fill={i % 2 ? '#ffd36b' : '#ff9bb5'} />
        ))}
      </g>
      {[[40, 330], [322, 318], [80, 392], [286, 396], [176, 404], [24, 290], [338, 282]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 4} cy={Math.sin((a * Math.PI) / 180) * 4} r="3" fill={i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#ffc2d3' : '#fff0a8'} />
          ))}
          <circle r="2.2" fill="#f2a93b" />
        </g>
      ))}
      {/* toalha de piquenique, onde o Lumbi escolhido senta */}
      <ellipse cx="180" cy="318" rx="104" ry="34" fill="#000" opacity="0.06" />
      <ellipse cx="180" cy="312" rx="100" ry="31" fill="url(#fs-check)" stroke="#f08aa8" strokeWidth="2.5" />
    </svg>
  );
}
