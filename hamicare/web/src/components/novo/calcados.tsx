// Calçados do Lumbi: meias, tênis, botas e pantufas. O pé esquerdo é desenhado (centro em x≈76, chão em y=194) e o
// direito é o espelho dele; cada um anda junto com a sua perna. Na vitrine aparece o par inteiro, com o cano.
import { type ReactNode } from 'react';
import { itemById } from '../../data/items';
import { DESENHO } from '../boneco/useMotor';
import type { Quadro } from '../boneco/motor';
import { Estrela, Flor, Laco, W, cl, coracao, tom } from './pano';

const BAIXO = 'M53 194C50 194 49.4 191 49.8 187C51 176.6 57 171 66 171H87C95 171 98.4 176.6 99.2 187C99.6 191 99 194 96 194Z';
const CANO = 'M59 143Q76 147 94 143L94.6 170C97.4 175 99.4 181 99.4 188C99.4 192.6 98.4 194 95.6 194H53C50.2 194 49.2 192.6 49.4 188C49.6 181 53 175 58 170Z';
/** A boca do cano, por dentro. */
const Boca = ({ c, y = 143, r = 17.4 }: { c: string; y?: number; r?: number }) => <ellipse cx="76.4" cy={y} rx={r} ry="4" fill={tom(c, 0.3)} />;
/** Barra em volta do cano. */
const Punho = ({ c, h = 9 }: { c: string; h?: number }) => <path d={`M58.4 144Q76.4 149.6 94.6 144L94.6 ${144 + h}Q76.4 ${149.6 + h} 58.4 ${144 + h}Z`} fill={c} stroke={c} strokeWidth="2" strokeLinejoin="round" />;
const Sola = ({ c, y = 188.6, h = 6 }: { c: string; y?: number; h?: number }) => <rect x="48.8" y={y} width="50.8" height={h} rx="3" fill={c} />;
const Cadarco = ({ c, y = 176 }: { c: string; y?: number }) => <path d={`M68 ${y}L84 ${y + 3.4}M84 ${y}L68 ${y + 3.4}`} stroke={c} strokeWidth="2.6" strokeLinecap="round" />;
const Bico = ({ c }: { c: string }) => <path d="M57 190C57 182 64 179.6 76 179.6C88 179.6 94 182 94 190Z" fill={c} />;
const Olhos = ({ x = 76, y, d = 9, r = 1.9 }: { x?: number; y: number; d?: number; r?: number }) => <g fill="#33283F"><circle cx={x - d} cy={y} r={r} /><circle cx={x + d} cy={y} r={r} /></g>;

interface Modelo {
  /** Cor do pé sentado (a solinha virada para a gente) e a sola. */
  cor: (a: string, b: string) => string;
  sola?: (a: string, b: string) => string;
  /** O pé inteiro. */
  pe: (a: string, b: string) => ReactNode;
  /** Altura de cima na vitrine. */
  topo?: number;
}
const meia = (frente: (a: string, b: string) => ReactNode): Modelo => ({
  cor: (a) => a,
  topo: 139,
  pe: (a, b) => (
    <g>
      <path d={CANO} fill={a} />
      {frente(a, b)}
      <Punho c={b} h={8} /><Boca c={b} />
    </g>
  ),
});

const MODELOS: Record<string, Modelo> = {
  'x-pantufa-coelho': {
    cor: (a) => a, sola: () => '#F6E3EA', topo: 138,
    pe: (a) => (
      <g>
        {[-1, 1].map((k) => <g key={k} transform={`translate(${76 + k * 9} 172) rotate(${k * 13})`}><ellipse cy="-13" rx="6.6" ry="16" fill={tom(a, 0.05)} /><ellipse cy="-12" rx="3" ry="10.4" fill="#FFC3D4" /></g>)}
        <path d={BAIXO} fill={a} /><Olhos y={181} d={10} r={2.1} /><path d="M73.6 183.4H78.4L76 186.2Z" fill="#F07FA0" stroke="#F07FA0" strokeWidth="1.4" strokeLinejoin="round" /><ellipse cx="60" cy="185.6" rx="3.8" ry="2.4" fill="#FFB3C8" /><ellipse cx="92" cy="185.6" rx="3.8" ry="2.4" fill="#FFB3C8" />
      </g>
    ),
  },
  'x-bota-sapo': {
    cor: (a) => a, sola: (a) => tom(a, 0.2), topo: 139,
    pe: (a) => (
      <g>
        <path d={CANO} fill={a} /><Punho c={cl(a, 0.35)} h={6} /><Boca c={a} />
        {[-1, 1].map((k) => <g key={k}><circle cx={76 + k * 12} cy="173" r="7" fill={a} /><circle cx={76 + k * 12} cy="172.6" r="4.8" fill={W} /><circle cx={76 + k * 11.4} cy="173" r="2.6" fill="#33283F" /></g>)}
        <path d="M66 183.4Q76 189 86 183.4" fill="none" stroke={tom(a, 0.42)} strokeWidth="2.6" strokeLinecap="round" /><ellipse cx="60.4" cy="184" rx="3.6" ry="2.2" fill="#FF9DB0" /><ellipse cx="91.6" cy="184" rx="3.6" ry="2.2" fill="#FF9DB0" /><Sola c={tom(a, 0.2)} y={189.6} h={5} />
      </g>
    ),
  },
  'x-tenis-raio': {
    cor: (a) => a, sola: () => W, topo: 164,
    pe: (a, b) => <g><Boca c={a} y={171.4} r={13} /><path d={BAIXO} fill={a} /><path d="M64 170Q76 166 88 170L86 181H66Z" fill={cl(a, 0.24)} /><Bico c={W} /><Cadarco c={W} y={173} /><path d="M60.6 173L53.4 183.6H58.6L55.6 191.6L65 180.6H59.6L64 173Z" fill={b} stroke={b} strokeWidth="1.4" strokeLinejoin="round" /><Sola c={W} /><path d="M50 192.4H98.6" stroke={b} strokeWidth="1.8" /></g>,
  },
  'x-tenis-asa': {
    cor: (a) => a, sola: (_, b) => b, topo: 160,
    pe: (a, b) => <g><path d="M57 187C46 188 38 183 34 174C41 176 44 176 46 175C41 173 38 169 37 163C46 169 56 171 62 177Z" fill={cl(b, 0.7)} stroke={cl(b, 0.7)} strokeWidth="2" strokeLinejoin="round" /><path d="M44 181Q52 184 58 182M44 172Q51 177 58 177" stroke={cl(b, 0.25)} strokeWidth="1.8" fill="none" strokeLinecap="round" /><Boca c={a} y={171.4} r={13} /><path d={BAIXO} fill={a} /><path d="M64 170Q76 166 88 170L86 181H66Z" fill={cl(b, 0.45)} /><Bico c={tom(a, 0.05)} /><Cadarco c={b} y={173} /><Sola c={b} /></g>,
  },
  'x-patins': {
    cor: (a) => a, sola: (_, b) => b, topo: 139,
    pe: (a, b) => <g><g transform="translate(0 -7)"><path d={CANO} fill={a} /><Punho c={W} h={6} /><Boca c={a} /><Bico c={cl(a, 0.4)} /><Cadarco c={W} y={169} /><path d={coracao(76, 185.4, 4.4)} fill={W} /></g><rect x="52" y="184" width="46" height="4.6" rx="2" fill={b} />{[59, 91].map((x) => <g key={x}><rect x={x - 6} y="186" width="12" height="9" rx="4.2" fill="#FFD66B" /><circle cx={x} cy="190.6" r="2" fill={W} /></g>)}</g>,
  },
  'x-bota-lunar': {
    cor: (a) => a, sola: () => '#8E99B4', topo: 139,
    pe: (a, b) => <g><path d={CANO} fill={a} /><Punho c={b} /><Boca c={b} /><path d="M54.6 175Q76 180.4 98 175" stroke={b} strokeWidth="5" fill="none" /><rect x="70" y="172.8" width="12" height="9" rx="2.6" fill="#FF9A5C" /><Sola c="#8E99B4" y={188} h={6.6} />{[58, 67, 76, 85, 94].map((x) => <rect key={x} x={x - 1.6} y="191" width="3.2" height="3.6" fill="#6E7894" />)}</g>,
  },
  'x-pantufa-abacate': {
    cor: (a) => a, sola: () => '#E9F2B8', topo: 164,
    pe: (a) => <g><Boca c={a} y={171.4} r={13} /><path d={BAIXO} fill={a} /><path d="M56 191C55 181 62 175 69 174.6H83C90.4 175 96.4 181 95.4 191Z" fill="#E6F0AE" /><circle cx="76" cy="184.6" r="7" fill="#9A6238" /><circle cx="73.8" cy="182.4" r="2" fill="#C08B5C" /><Olhos y={178.6} d={13} r={1.6} /></g>,
  },
  'x-bota-cowboy': {
    cor: (a) => a, sola: (a) => tom(a, 0.34), topo: 139,
    pe: (a, b) => <g><path d="M57 140Q76.4 134 96 140Q87 153 76.4 153Q66 153 57 140Z" fill={tom(a, 0.4)} /><path d="M57 140Q66 151 76.4 151Q87 151 96 140L94.6 170C97.4 175 99.4 181 99.4 188C99.4 192.6 98.4 194 95.6 194H53C50.2 194 49.2 192.6 49.4 188C49.6 181 53 175 58 170Z" fill={a} /><path d="M57 180C62 175.4 90 175.4 95 180C97 184 98 187 98 190H51.6C51.8 186 54 183 57 180Z" fill={tom(a, 0.12)} /><path d="M64 158Q70 166 76.4 158Q83 166 89 158M64 166Q70 174 76.4 166Q83 174 89 166M66 183.6Q76 178 86 183.6" stroke={b} strokeWidth="2.2" fill="none" strokeLinecap="round" /><Sola c={tom(a, 0.34)} y={189.6} h={5} /></g>,
  },
  'x-sapatilha': {
    cor: (a) => a, sola: (a) => tom(a, 0.12), topo: 139,
    pe: (a, b) => <g><path d="M62 146L90 160L62 174M91 146L62 160L91 174" stroke={b} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" fill="none" /><path d="M53 194C50 194 49.4 191 49.8 187C51 178.6 55 174.4 60 173.4Q76 189 92 173.4C96.4 174.4 98.4 179 99.2 187C99.6 191 99 194 96 194Z" fill={a} /><path d="M60 174.6Q76 190 92 174.6" stroke={cl(a, 0.4)} strokeWidth="3" fill="none" /><Laco x={76} y={184} s={0.62} c={b} pontas={false} /></g>,
  },
  'x-bota-estrelas': {
    cor: (a) => a, sola: (_, b) => b, topo: 139,
    pe: (a, b) => <g><path d={CANO} fill={a} /><Estrela x={66} y={172} r={3.2} c={b} /><Estrela x={86} y={176} r={4.2} c={b} /><Estrela x={68} y={184} r={3.6} c={cl(b, 0.4)} /><circle cx="78" cy="168.6" r="1.4" fill={W} /><circle cx="82" cy="186" r="1.4" fill={W} /><Punho c={b} h={7} /><Boca c={b} /><Estrela x={80} y={161} r={2.8} c={cl(b, 0.4)} /><Sola c={b} y={189.6} h={5} /></g>,
  },
  'x-pantufa-nuvem': {
    cor: () => W, sola: () => '#D6E8FA', topo: 160,
    pe: () => <g><g fill="none" strokeWidth="4.4"><path d="M59 180A17 17 0 0 1 93 180" stroke="#FF8FA8" /><path d="M63.4 180A12.6 12.6 0 0 1 88.6 180" stroke="#FFD25A" /><path d="M67.8 180A8.2 8.2 0 0 1 84.2 180" stroke="#7CC8F2" /></g><g fill={W}><circle cx="58" cy="185" r="8.6" /><circle cx="70" cy="181.6" r="8.8" /><circle cx="83" cy="181.6" r="8.8" /><circle cx="92" cy="186" r="7.6" /><rect x="50" y="183" width="49.4" height="11" rx="5.4" /></g><Olhos y={186} d={6} r={1.7} /><path d="M73.4 188.4Q76 190.6 78.6 188.4" stroke="#33283F" strokeWidth="1.5" fill="none" strokeLinecap="round" /></g>,
  },
  'x-tenis': {
    cor: (a) => a, sola: () => W, topo: 164,
    pe: (a, b) => <g><Boca c={a} y={171.4} r={13} /><path d={BAIXO} fill={a} /><path d="M64 170Q76 166 88 170L86 181H66Z" fill={cl(a, 0.3)} /><Bico c={tom(a, 0.12)} /><Cadarco c={W} y={173} /><path d="M53.6 188Q56 180 62.4 176.6M57.6 189Q60 182.6 65 179.6" stroke={b} strokeWidth="2.6" fill="none" strokeLinecap="round" /><Sola c={W} /></g>,
  },
  'x-cano-alto': {
    cor: (a) => a, sola: () => W, topo: 139,
    pe: (a) => <g><path d={CANO} fill={a} /><path d="M66 145Q76 148 87 145L85 181H67Z" fill={tom(a, 0.12)} /><path d="M67 152L86 156M86 152L67 156M67 161L85 165M85 161L67 165M67 170L85 174M85 170L67 174" stroke={W} strokeWidth="2.4" strokeLinecap="round" /><path d="M58 190C58 183 65 180.6 76 180.6C87 180.6 93 183 93 190Z" fill={W} /><Boca c={a} /><Sola c={W} /><path d="M50 191.8H98.6" stroke={a} strokeWidth="1.8" /></g>,
  },
  'x-chinelo': {
    cor: (a) => a, sola: (a) => tom(a, 0.12), topo: 168,
    pe: (a, b) => <g><path d="M52 186Q60 170 76 170Q92 170 97 186L97 191H52Z" fill={a} /><path d="M58 178.6Q76 171.4 92.6 178.6M54.4 185Q76 177 95.6 185" stroke={b} strokeWidth="4" fill="none" /><Sola c={tom(a, 0.16)} y={189} h={5.4} /></g>,
  },
  'x-galocha': {
    cor: (a) => a, sola: (a) => tom(a, 0.16), topo: 139,
    pe: (a, b) => <g><path d={CANO} fill={a} /><Punho c={b} h={7} /><Boca c={b} /><path d="M65 159V172" stroke={cl(a, 0.55)} strokeWidth="4" strokeLinecap="round" /><Sola c={tom(a, 0.16)} y={189} h={5.4} /></g>,
  },
  'x-sandalia': {
    cor: (a) => a, sola: (a) => tom(a, 0.2), topo: 160,
    pe: (a, b) => <g><path d="M57 170Q76 164 95 170" stroke={a} strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M54 187L88 173.6M97.6 187L64 173.6" stroke={a} strokeWidth="6.6" strokeLinecap="round" /><Flor x={76} y={179.4} r={6.4} c={b} /><Sola c={tom(a, 0.2)} y={187} h={7.4} /></g>,
  },
  'x-meia-listras': meia((_, b) => <path d="M58 161Q76 165.4 94.6 161M55 172.6Q76 177.4 97 172.6M50.4 183.6Q76 188.4 99.4 183.6" stroke={b} strokeWidth="4.6" fill="none" />),
  'x-meia-bolas': meia((_, b) => <g fill={b}>{[[66, 161], [80, 163], [72, 172.6], [89, 170], [59, 184], [72, 184.6], [86, 184.6]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.7" />)}<path d="M57 194Q62 187.4 76 187.4Q90 187.4 94 194Z" /></g>),
  'x-meia-croche': meia((_, b) => <g><path d="M58.4 164L64.4 158L70.4 164L76.4 158L82.4 164L88.4 158L94 164M54 178L60 172L66 178L72 172L78 178L84 172L90 178L97 172" stroke={b} strokeWidth="2.8" fill="none" strokeLinejoin="round" strokeLinecap="round" />{[60, 72, 84, 95].map((x) => <circle key={x} cx={x} cy="183" r="1.8" fill={b} />)}<path d="M56 194Q61 186.4 76 186.4Q91 186.4 95 194Z" fill={b} /></g>),
};

export interface CalcadoUsado { m: Modelo; a: string; b: string }
export function calcadoOf(id: string | null | undefined): CalcadoUsado | null {
  const it = id ? itemById(id) : undefined;
  const m = it?.kind === 'calcado' && it.base ? MODELOS[it.base] : undefined;
  return m ? { m, a: it!.c1 ?? '#7EB6E8', b: it!.c2 ?? W } : null;
}
/** Uma cor só, para as poses em que o pé aparece de lado ou virado. */
export const corCalcado = (u: CalcadoUsado) => u.m.cor(u.a, u.b);

const ESPELHO = 'translate(200 0) scale(-1 1)';
/** Em pé: um calçado em cada perna. */
export function Calcados({ u, q }: { u: CalcadoUsado; q: Quadro }) {
  const pe = u.m.pe(u.a, u.b);
  return (
    <>
      {(['pe', 'pd'] as const).map((k) => (
        <g key={k} data-m={k} transform={DESENHO[k](q)}>
          <g transform={k === 'pd' ? ESPELHO : undefined}>{pe}</g>
        </g>
      ))}
    </>
  );
}
/** Sentado: as solinhas viradas para a gente. */
export function CalcadoSentado({ u, p }: { u: CalcadoUsado; p: { cx: number; cy: number; rx: number; ry: number } }) {
  const c = corCalcado(u);
  return (
    <g>
      <ellipse {...p} rx={p.rx + 1.4} ry={p.ry + 1.2} fill={c} />
      <ellipse cx={p.cx} cy={p.cy + 1.4} rx={p.rx - 4.4} ry={p.ry - 3.6} fill={u.m.sola?.(u.a, u.b) ?? tom(c, 0.08)} />
    </g>
  );
}
/** O par na vitrine: um atrás do outro, mais estreitos que as perninhas gordinhas dele. */
export function CalcadoThumb({ u }: { u: CalcadoUsado }) {
  const topo = u.m.topo ?? 160;
  const alto = 196 - topo;
  const pe = u.m.pe(u.a, u.b);
  const e = alto > 45 ? 1.02 : 1.2;
  return (
    <svg viewBox={`-54 ${-alto * e * 0.5 - 58} 108 108`} data-fit="fixo" className="block h-full w-full overflow-visible" aria-hidden="true">
      <g transform={`translate(21 -7) rotate(5) scale(${-0.8 * e} ${e}) translate(-76 -194)`}>{pe}</g>
      <g transform={`translate(-19 2) rotate(-5) scale(${0.8 * e} ${e}) translate(-76 -194)`}>{pe}</g>
    </svg>
  );
}
