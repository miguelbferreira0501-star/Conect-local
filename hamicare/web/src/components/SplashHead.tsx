// A cabecinha do Lumbi na abertura: de frente, em desenho chapado (sem filtros, para mexer liso em qualquer
// celular), na pelagem da pessoa. As partes (orelhas, olhos, boca) são soltas para a animação em macio.css.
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
      {/* olhinhos apertados de alegria (subindo) → abertos → piscadinha */}
      <g className="sp-aperta" {...traco}>
        <path d={`M${L - 6} ${Y - 6.5}L${L + 5.5} ${Y}L${L - 6} ${Y + 6.5}`} />
        <path d={`M${R + 6} ${Y - 6.5}L${R - 5.5} ${Y}L${R + 6} ${Y + 6.5}`} />
      </g>
      <g className="sp-olhos">
        {olho(L)}
        <g className="sp-olho-d">{olho(R)}</g>
        <path className="sp-pisca" d={`M${R - 8} ${Y + 3}Q${R} ${Y - 7.5} ${R + 8} ${Y + 3}`} {...traco} />
      </g>
      <g className="sp-boca-aberta">
        <path d="M86.6 74.4C90.4 77.6 94.4 77 97.2 74.4C100 77 104 77.6 107.8 74.4C107.6 85 103.4 90.6 97.2 90.6C91 90.6 86.8 85 86.6 74.4Z" fill="#8E3B34" />
        <path d="M91.6 86.6C93 83.4 101.4 83.4 102.8 86.6C101.2 89.4 99.4 90.6 97.2 90.6C95 90.6 93.2 89.4 91.6 86.6Z" fill="#F4837C" />
      </g>
      <path className="sp-boca" d="M85.4 72.4C86 77.6 94.4 78.4 97.2 73.4C100 78.4 108.4 77.6 109 72.4" {...traco} strokeWidth="4" />
      <path d="M94.7 71C91.6 69.6 90.2 67.6 90.4 65.6C90.8 62.8 94 61.8 97.3 61.8C100.8 61.8 103.8 62.9 104 65.6C104.2 67.8 102.6 69.8 99.6 71C98.2 71.6 96.2 71.6 94.7 71Z" fill={tinta} />
      {orelha('orelhaE', 'e')}
      {orelha('orelhaD', 'd')}
    </svg>
  );
}
