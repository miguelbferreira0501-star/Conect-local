// Shorts do Lumbi: uma peça só, com o cós que acompanha a barriga, vestindo o quadril e a parte de cima das
// perninhas. O quadril balança com o corpo e cada perna anda com o seu pé. Mesmo quadro do corpo (0–200).
import { useId, type ReactNode } from 'react';
import { mix } from '../room/kit';
import { itemById } from '../../data/items';
import { DESENHO } from '../boneco/useMotor';
import { REPOUSO, type Quadro } from '../boneco/motor';

const W = '#FFFFFF';
const OURO = '#EFC15A';
const claridade = (c: string) => (0.21 * parseInt(c.slice(1, 3), 16) + 0.72 * parseInt(c.slice(3, 5), 16) + 0.07 * parseInt(c.slice(5, 7), 16)) / 255;
const esc = (c: string, t = 0.14) => (claridade(c) < 0.24 ? mix(c, W, t) : mix(c, '#2F2140', t));

const QUADRIL = 'M50.4 144.6Q100 155.6 149.6 144.6C151.6 151 152 159 151 166.6L149.6 178.4Q126 183 104.4 181.4Q103 178.8 100 178.8Q97 178.8 95.6 181.4Q74 183 50.4 178.4L49 166.6C48 159 48.4 151 50.4 144.6Z';
const PERNA = { pe: 'M49.4 164H98.6V180Q98.4 184.8 93.6 185L56.4 184.6Q51.8 184.4 51.2 180Z', pd: 'M150.6 164H101.4V180Q101.6 184.8 106.4 185L143.6 184.6Q148.2 184.4 148.8 180Z' } as const;
const SAIA = 'M50.4 144.6Q100 155.6 149.6 144.6C153 156 157 167 160.4 178.4Q161.4 182 157.6 183Q100 194.6 42.4 183Q38.6 182 39.6 178.4C43 167 47 156 50.4 144.6Z';
const COS = 'M46 148.8Q100 160.6 154 148.8';

type Fecho = 'prata' | 'ouro' | 'botao' | 'cordao';
interface Modelo {
  saia?: boolean;
  /** Cinto (cor) ou cós da própria cor; o fecho no meio. */
  cinto?: (c2: string, c1: string) => string;
  fecho: Fecho;
  passadores?: boolean;
  frente: (c1: string, c2: string, uid: string) => ReactNode;
}
const ponto = (c: string) => ({ fill: 'none', stroke: c, strokeWidth: 1.5, strokeDasharray: '3.4 2.6', strokeLinecap: 'round' as const });
/** Bolso da frente: a curvinha dos dois lados com o pesponto. */
const Bolsos = ({ c, p }: { c: string; p: string }) => (
  <g>
    {[1, -1].map((s) => (
      <g key={s} transform={s < 0 ? 'translate(200 0) scale(-1 1)' : undefined}>
        <path d="M72 150C71 161 63 167.4 44 168V140Z" fill={c} />
        <path d="M74.8 151C73.6 163.4 64 170.6 47 171" {...ponto(p)} />
      </g>
    ))}
  </g>
);
const Braguilha = ({ c }: { c: string }) => <path d="M100 156V179M107.6 156V165.6Q107 172.4 100.6 174" {...ponto(c)} />;
const Flor = ({ x, y, r, c }: { x: number; y: number; r: number; c: string }) => (
  <g>{[0, 1, 2, 3, 4].map((i) => { const a = ((i * 72 - 90) * Math.PI) / 180; return <circle key={i} cx={x + Math.cos(a) * r * 0.72} cy={y + Math.sin(a) * r * 0.72} r={r * 0.56} fill={c} />; })}<circle cx={x} cy={y} r={r * 0.4} fill={OURO} /></g>
);
const coracao = (x: number, y: number, s: number) =>
  `M${x} ${y + 0.8 * s}C${x - 1.5 * s} ${y - 0.2 * s} ${x - 0.9 * s} ${y - 1.2 * s} ${x} ${y - 0.4 * s}C${x + 0.9 * s} ${y - 1.2 * s} ${x + 1.5 * s} ${y - 0.2 * s} ${x} ${y + 0.8 * s}Z`;

const MODELOS: Record<string, Modelo> = {
  's-bermuda': { cinto: (c2) => c2, fecho: 'prata', passadores: true, frente: (c) => <><Bolsos c={esc(c, 0.1)} p={esc(c, 0.26)} /><Braguilha c={esc(c, 0.26)} /></> },
  's-jeans': { fecho: 'botao', passadores: true, frente: (c) => <><Bolsos c={esc(c, 0.12)} p={mix(c, '#FFE3B0', 0.62)} /><Braguilha c={mix(c, '#FFE3B0', 0.62)} /></> },
  's-social': { cinto: (c2) => c2, fecho: 'ouro', frente: (c) => <><Bolsos c={esc(c, 0.1)} p={esc(c, 0.1)} /><path d="M74 156V190M126 156V190" stroke={esc(c, 0.2)} strokeWidth="1.8" /></> },
  's-cargo': { cinto: (_, c1) => esc(c1, 0.2), fecho: 'botao', passadores: true, frente: (c) => <>{[48, 134].map((x) => <g key={x}><rect x={x} y="160" width="18" height="17" rx="3" fill={mix(c, W, 0.2)} /><rect x={x - 1} y="159" width="20" height="6.4" rx="2" fill={mix(c, W, 0.32)} /></g>)}<Braguilha c={esc(c, 0.24)} /></> },
  's-xadrez': { cinto: (_, c1) => esc(c1, 0.3), fecho: 'prata', frente: (_, c2, u) => <><defs><pattern id={`xs${u}`} width="14" height="14" patternUnits="userSpaceOnUse"><path d="M4 0V14M0 5H14" stroke={c2} strokeWidth="3.4" opacity="0.42" /><path d="M10 0V14M0 11.4H14" stroke={W} strokeWidth="1" opacity="0.5" /></pattern></defs><rect x="30" y="140" width="140" height="50" fill={`url(#xs${u})`} /></> },
  's-listrado': { fecho: 'cordao', frente: (_, c2) => <path d={Array.from({ length: 11 }, (_, i) => `M${40 + i * 12} 140V192`).join('')} stroke={c2} strokeWidth="5" opacity="0.6" /> },
  's-moletom': { fecho: 'cordao', frente: (c, c2) => <><Bolsos c={esc(c, 0.09)} p={esc(c, 0.09)} /><path d={coracao(130, 172, 5)} fill={c2} /></> },
  's-praia': { fecho: 'cordao', frente: (_, c2) => <>{[[62, 164, 6], [84, 174, 5], [80, 161, 3.4], [118, 165, 6], [139, 175, 5.4], [139, 160, 3.4], [60, 180, 3.4], [106, 177, 3]].map(([x, y, r]) => <Flor key={`${x}${y}`} x={x} y={y} r={r} c={c2} />)}</> },
  's-saia-jeans': { saia: true, fecho: 'botao', passadores: true, frente: (c) => <><Bolsos c={esc(c, 0.12)} p={mix(c, '#FFE3B0', 0.62)} /><path d="M100 156V200" {...ponto(mix(c, '#FFE3B0', 0.62))} /><path d="M36 178Q100 191 164 178" {...ponto(mix(c, '#FFE3B0', 0.62))} /></> },
  's-saia-pregas': { saia: true, fecho: 'botao', frente: (c, c2) => <><path d="M66 150L56 200M83 152L78 200M100 153V200M117 152L122 200M134 150L144 200" stroke={esc(c, 0.16)} strokeWidth="2.2" /><path d="M36 176Q100 189 164 176" fill="none" stroke={c2} strokeWidth="3" /></> },
};

export interface ShortUsado { m: Modelo; c1: string; c2: string }
export function shortOf(id: string | null | undefined): ShortUsado | null {
  const it = id ? itemById(id) : undefined;
  const m = it?.kind === 'short' && it.base ? MODELOS[it.base] : undefined;
  return m ? { m, c1: it!.c1 ?? '#7A9CC6', c2: it!.c2 ?? W } : null;
}

/** As duas pernas do short, cada uma com o seu pé (vão atrás do quadril). */
export function ShortPernas({ u, uid, q }: { u: ShortUsado; uid: string; q: Quadro }) {
  if (u.m.saia) return null;
  return (
    <>
      {(['pe', 'pd'] as const).map((k) => (
        <g key={k} data-m={k} transform={DESENHO[k](q)}>
          <clipPath id={`s${k}${uid}`}><path d={PERNA[k]} /></clipPath>
          <path d={PERNA[k]} fill={u.c1} />
          <g clipPath={`url(#s${k}${uid})`}>{u.m.frente(u.c1, u.c2, `${k}${uid}`)}</g>
        </g>
      ))}
    </>
  );
}

/** O quadril do short com o cós e o cinto. */
export function ShortCorpo({ u, uid, porBaixo }: { u: ShortUsado; uid: string; porBaixo?: boolean }) {
  const { m, c1, c2 } = u;
  const d = m.saia ? SAIA : QUADRIL;
  const fecho = porBaixo ? null : m.fecho;
  const cinto = m.cinto?.(c2, c1) ?? (m.fecho === 'cordao' ? esc(c1, 0.1) : esc(c1, 0.22));
  return (
    <g clipPath={porBaixo ? `url(#sb${uid})` : undefined}>
      {/* embaixo da blusa: o cós não aparece pelos lados dela */}
      {porBaixo && <clipPath id={`sb${uid}`}><path d="M20 149H40Q100 167 160 149H180V210H20Z" /></clipPath>}
      <clipPath id={`sq${uid}`}><path d={d} /></clipPath>
      <path d={d} fill={c1} />
      <g clipPath={`url(#sq${uid})`}>
        {m.frente(c1, c2, uid)}
        {!porBaixo && <path d={COS} fill="none" stroke={cinto} strokeWidth="9.6" />}
        {!porBaixo && m.passadores && [[70, 152.8, 7], [130, 152.8, -7]].map(([x, y, r]) => <rect key={x} x={x - 2.8} y={y - 6} width="5.6" height="12" rx="1.6" fill={c1} transform={`rotate(${r} ${x} ${y})`} />)}
      </g>
      {fecho === 'prata' && <rect x="93" y="150" width="14" height="9.6" rx="2.6" fill="#D9DDE4" />}
      {fecho === 'ouro' && <rect x="92.6" y="150" width="14.8" height="9.6" rx="2.6" fill={OURO} />}
      {fecho === 'botao' && <circle cx="100" cy="154.8" r="2.9" fill={OURO} />}
      {fecho === 'cordao' && <g fill="none" stroke={claridade(c1) > 0.86 ? esc(c1, 0.3) : W} strokeWidth="2.4" strokeLinecap="round"><path d="M100 155.6C94 149 87 153 91 156.6C94 159 98 157.6 100 155.6C106 149 113 153 109 156.6C106 159 102 157.6 100 155.6M99 157L95.4 168.6M101 157L105 167.4" /></g>}
    </g>
  );
}

/** Deitado: o short veste o quadril encolhido (de onde a blusa acaba até o bumbum). */
export function ShortDeitado({ u, uid }: { u: ShortUsado; uid: string }) {
  const { m, c1, c2 } = u;
  const cinto = m.cinto?.(c2, c1) ?? esc(c1, 0.2);
  return (
    <g>
      <clipPath id={`sd${uid}`}><path d="M118 30Q136 70 122 130H176Q188 70 170 30Z" /></clipPath>
      <g clipPath={`url(#sd${uid})`}>
        <rect x="100" y="20" width="100" height="110" fill={c1} />
        <path d="M118 30Q136 70 122 130" fill="none" stroke={cinto} strokeWidth="15" />
      </g>
    </g>
  );
}

/** O short sozinho, na vitrine. */
export function ShortThumb({ u }: { u: ShortUsado }) {
  const uid = `v${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg viewBox="38 106 124 124" data-fit="fixo" className="block h-full w-full overflow-visible" aria-hidden="true">
      <ShortPernas u={u} uid={uid} q={REPOUSO} />
      <ShortCorpo u={u} uid={uid} />
    </svg>
  );
}
