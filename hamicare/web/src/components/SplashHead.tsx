// A cabecinha do Lumbi na abertura: de frente, em desenho chapado (sem filtros, para mexer liso em qualquer
// celular), na pelagem da pessoa. As partes (orelhas, olhos, nariz, boca) são soltas para a animação em macio.css.
// E a patinha que bate na tela: as almofadinhas são furos de verdade, por onde o app aparece.
import { furById } from '../data/fur';
import { DOG_VEC_FRONT as V } from './dogVecFront';
import { shadeHex } from './Hamster';

const claro = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 > 0.4;
};
const L = 69.2;
const R = 126.2;
const Y = 62.6;

export function SplashHead({ fur }: { fur?: string }) {
  const f = furById(fur ?? 'caramelo');
  const tinta = claro(f.body) ? '#4A2B20' : '#17110F';
  const traco = { stroke: tinta, strokeWidth: 4.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const orelha = (k: 'orelhaE' | 'orelhaD', lado: 'e' | 'd') => (
    <g className={`sp-orelha is-${lado}`}>
      <path d={V[k].fill} fill={f.ear} />
      <g clipPath={`url(#sp-c${lado})`}>
        <path d={lado === 'e' ? 'M0 72C16 92 36 90 52 66V112H0Z' : 'M148 66C164 90 184 92 200 72V112H148Z'} fill={shadeHex(f.ear, 0.12)} />
      </g>
    </g>
  );
  const olho = (x: number) => (
    <>
      <ellipse cx={x} cy={Y} rx="7.4" ry="9.8" fill={tinta} />
      <circle cx={x + 2.2} cy={Y - 3.8} r="2.7" fill="#fff" />
    </>
  );
  return (
    <svg className="sp-svg" viewBox="8 8 184 104" aria-hidden="true">
      <defs>
        <clipPath id="sp-cc"><path d={V.cabeca.fill} /></clipPath>
        <clipPath id="sp-ce"><path d={V.orelhaE.fill} /></clipPath>
        <clipPath id="sp-cd"><path d={V.orelhaD.fill} /></clipPath>
      </defs>
      <path d={V.cabeca.fill} fill={f.body} />
      <g clipPath="url(#sp-cc)">
        {f.patch && f.pattern === 'malhado' && <path d="M112 16 C128 14 146 26 150 44 C142 52 126 50 118 40 C112 32 108 22 112 16 Z" fill={f.patch} />}
        <path d="M40 92C70 106 128 106 160 88V120H40Z" fill={f.shade} opacity="0.4" />
        <ellipse cx="56" cy="78" rx="12" ry="10.5" fill="#F9907F" opacity="0.75" />
        <ellipse cx="139.4" cy="78" rx="12" ry="10.5" fill="#F9907F" opacity="0.75" />
      </g>
      <g className="sp-olhos">
        <g className="sp-olho is-e">{olho(L)}</g>
        <g className="sp-olho is-d">{olho(R)}</g>
      </g>
      {/* na hora do toque, fecha de alegria */}
      <path className="sp-alegre" d={`M${L - 8} ${Y + 4}Q${L} ${Y - 8} ${L + 8} ${Y + 4}M${R - 8} ${Y + 4}Q${R} ${Y - 8} ${R + 8} ${Y + 4}`} {...traco} />
      {/* o focinho vem maior quando ele está com a cara na tela (como em câmera de campainha) */}
      <g className="sp-focinho">
        <path className="sp-boca" d="M85.4 72.4C86 77.6 94.4 78.4 97.2 73.4C100 78.4 108.4 77.6 109 72.4" {...traco} strokeWidth="4" />
        <g className="sp-boca-aberta">
          <path d="M86.6 74.4C90.4 77.6 94.4 77 97.2 74.4C100 77 104 77.6 107.8 74.4C107.6 85 103.4 90.6 97.2 90.6C91 90.6 86.8 85 86.6 74.4Z" fill="#8E3B34" />
          <path d="M91.6 86.6C93 83.4 101.4 83.4 102.8 86.6C101.2 89.4 99.4 90.6 97.2 90.6C95 90.6 93.2 89.4 91.6 86.6Z" fill="#F4837C" />
        </g>
        <g className="sp-nariz">
          <path d="M94.7 71C91.6 69.6 90.2 67.6 90.4 65.6C90.8 62.8 94 61.8 97.3 61.8C100.8 61.8 103.8 62.9 104 65.6C104.2 67.8 102.6 69.8 99.6 71C98.2 71.6 96.2 71.6 94.7 71Z" fill={tinta} />
          <ellipse cx="94.8" cy="64.3" rx="2.1" ry="1.1" fill="#fff" opacity="0.75" transform="rotate(-14 94.8 64.3)" />
        </g>
      </g>
      {orelha('orelhaE', 'e')}
      {orelha('orelhaD', 'd')}
    </svg>
  );
}

/** Elipse girada, como caminho (para furar com clip-path). */
const elipse = (x: number, y: number, rx: number, ry: number, g: number) => {
  const a = (g * Math.PI) / 180;
  const dx = rx * Math.cos(a);
  const dy = rx * Math.sin(a);
  return `M${x - dx} ${y - dy}A${rx} ${ry} ${g} 1 0 ${x + dx} ${y + dy}A${rx} ${ry} ${g} 1 0 ${x - dx} ${y - dy}Z`;
};
/** As quatro almofadinhas dos dedos e a do meio (o centro dela é o zero: é por ela que o app se abre). */
const ALMOFADAS = `${elipse(-42, -36, 10.5, 14, -22)}${elipse(-15.5, -57, 11, 15, -7)}${elipse(15.5, -57, 11, 15, 7)}${elipse(42, -36, 10.5, 14, 22)}M0 -23C15 -23 22 -11 32 -1C43 11 35 28 20 26C11 24.6 6 22.5 0 22.5C-6 22.5 -11 24.6 -20 26C-35 28 -43 11 -32 -1C-22 -11 -15 -23 0 -23Z`;
const TELA = 'M-9000 -9000H9000V9000H-9000Z';

/** A patinha aberta, de frente, vindo na direção da tela (o braço fica escondido atrás dela). `furada`: as
 *  almofadinhas são furos, e a cor delas some mostrando o app. */
export function SplashPaw({ fur, furada }: { fur?: string; furada?: boolean }) {
  const f = furById(fur ?? 'caramelo');
  return (
    <svg className="sp-pata-svg" width="1" height="1" aria-hidden="true">
      <g clipPath={furada ? 'url(#sp-furos)' : undefined}>
        <path d="M-60 -20C-70 -34 -62 -58 -44 -58C-42 -78 -20 -86 0 -72C20 -86 42 -78 44 -58C62 -58 70 -34 60 -20C64 2 58 44 0 44C-58 44 -64 2 -60 -20Z" fill={f.shade} transform="translate(0 7)" />
        <path d="M-60 -20C-70 -34 -62 -58 -44 -58C-42 -78 -20 -86 0 -72C20 -86 42 -78 44 -58C62 -58 70 -34 60 -20C64 2 58 44 0 44C-58 44 -64 2 -60 -20Z" fill={f.body} />
      </g>
      <path className="sp-almofadas" d={ALMOFADAS} fill="#F29A93" />
    </svg>
  );
}

/** A tela verde com as almofadinhas furadas. */
export const SplashTela = () => (
  <svg className="sp-pata-svg" width="1" height="1" aria-hidden="true">
    <defs>
      <clipPath id="sp-furos"><path d={TELA + ALMOFADAS} clipRule="evenodd" /></clipPath>
    </defs>
    <path d={TELA + ALMOFADAS} fillRule="evenodd" fill="#c8f299" />
  </svg>
);
