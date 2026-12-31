// Shorts do Lumbi: uma peça só, com o cós que acompanha a barriga, vestindo o quadril e a parte de cima das
// perninhas. O quadril balança com o corpo e cada perna anda com o seu pé. Mesmo quadro do corpo (0–200).
import { useId, type ReactNode } from 'react';
import { mix } from '../room/kit';
import { itemById } from '../../data/items';
import { DESENHO } from '../boneco/useMotor';
import type { Quadro } from '../boneco/motor';
import { QUADRIL_JUSTO, PERNA_D, PERNA_E } from '../boneco/forma';

const W = '#FFFFFF';
const OURO = '#EFC15A';
const claridade = (c: string) => (0.21 * parseInt(c.slice(1, 3), 16) + 0.72 * parseInt(c.slice(3, 5), 16) + 0.07 * parseInt(c.slice(5, 7), 16)) / 255;
const esc = (c: string, t = 0.14) => (claridade(c) < 0.24 ? mix(c, W, t) : mix(c, '#2F2140', t));

// O short é o próprio corpo pintado: o quadril usa o contorno do tronco e as pernas o das perninhas, sem sobra nenhuma.
const CINTURA = 'M30 146Q100 160 170 146V200H30Z';
const PERNA = { pe: PERNA_E, pd: PERNA_D } as const;
const BARRA = 'M40 150H160V181.6H40Z';
const SAIA = 'M52.6 146.4Q100 155.4 147.4 146.4C149.6 151 150.8 158 152.6 166L155.4 177.6Q156 181 152.4 181.8Q100 191 47.6 181.8Q44 181 44.6 177.6L47.4 166C49.2 158 50.4 151 52.6 146.4Z';
const COS = 'M30 150Q100 164 170 150';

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

/** O desenho da frente é usado no quadril e em cada perna: a barra só entra nas pernas. */
const NA_PERNA = /^(pe|pd|t)/;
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
  // Plus
  's-barra-dobrada': { cinto: (c2) => c2, fecho: 'ouro', passadores: true, frente: (c, _, u) => <><Bolsos c={esc(c, 0.12)} p={mix(c, '#FFE3B0', 0.62)} /><Braguilha c={mix(c, '#FFE3B0', 0.62)} />{NA_PERNA.test(u) && <><path d="M40 178.6H160" stroke={mix(c, W, 0.5)} strokeWidth="8" /><path d="M40 174H160" stroke={esc(c, 0.2)} strokeWidth="1.8" /></>}</> },
  's-veludo': { fecho: 'botao', passadores: true, frente: (c) => <><path d={Array.from({ length: 21 }, (_, i) => `M${40 + i * 6} 140V192`).join('')} stroke={esc(c, 0.1)} strokeWidth="1.8" /><Bolsos c={esc(c, 0.12)} p={esc(c, 0.3)} /></> },
  's-esportivo': { fecho: 'cordao', frente: (c, c2) => <><path d="M53 140V192M147 140V192" stroke={c2} strokeWidth="9" /><path d="M53 140V192M147 140V192" stroke={c} strokeWidth="2.6" /></> },
  's-alfaiataria': { cinto: (c2) => c2, fecho: 'ouro', passadores: true, frente: (c, _, u) => <><defs><pattern id={`al${u}`} width="12" height="12" patternUnits="userSpaceOnUse"><path d="M3 0V12M0 3H12" stroke={esc(c, 0.2)} strokeWidth="1.3" /><path d="M9 0V12M0 9H12" stroke={W} strokeWidth="1.1" opacity=".7" /></pattern></defs><rect x="30" y="140" width="140" height="56" fill={`url(#al${u})`} /><path d="M74 156V192M126 156V192" stroke={esc(c, 0.26)} strokeWidth="1.8" /></> },
  's-saia-xadrez': { saia: true, cinto: (_, c1) => esc(c1, 0.26), fecho: 'ouro', frente: (c, c2) => <><path d="M30 164Q100 180 170 164M30 172Q100 188 170 172" fill="none" stroke={c2} strokeWidth="4" opacity=".75" /><path d="M59 146L52 200M77 150L73 200M92 152L91 200M108 152L109 200M123 150L127 200M141 146L148 200" stroke={W} strokeWidth="1.5" opacity=".7" /><path d="M67 148L61 200M84 151L81 200M100 152V200M116 151L119 200M133 148L139 200" stroke={esc(c, 0.24)} strokeWidth="2.4" /></> },
  's-saia-botoes': { saia: true, fecho: 'botao', passadores: true, frente: (c) => <><path d="M100 152V200" stroke={esc(c, 0.09)} strokeWidth="13" /><path d="M93.6 152V200M106.4 152V200" {...ponto(esc(c, 0.28))} />{[165, 176].map((y) => <circle key={y} cx="100" cy={y} r="2.6" fill={OURO} />)}{[62, 121].map((x) => <path key={x} d={`M${x} 161h17v7q0 5 -5 5h-7q-5 0 -5 -5z`} fill={esc(c, 0.12)} />)}<path d="M36 178Q100 191 164 178" {...ponto(esc(c, 0.28))} /></> },
  's-girassol': { fecho: 'botao', passadores: true, frente: (c) => <><Bolsos c={esc(c, 0.12)} p={mix(c, '#FFE3B0', 0.62)} />{[[66, 172, 9], [131, 169, 10], [90, 176, 6], [113, 177, 5]].map(([x, y, r]) => <g key={x} transform={`translate(${x} ${y})`}>{Array.from({ length: 10 }, (_, i) => <ellipse key={i} rx={r * 0.26} ry={r * 0.46} cy={-r * 0.7} transform={`rotate(${i * 36})`} fill="#FFD25A" />)}<circle r={r * 0.46} fill="#8A5530" /></g>)}</> },
  's-galaxia': { fecho: 'cordao', frente: (c, c2) => <><path d="M30 168Q70 156 100 170T170 162V200H30Z" fill={mix(c, '#B07BE8', 0.42)} /><circle cx="68" cy="166" r="7" fill="#FFB78A" /><path d="M57 168.6Q68 173 79.6 163" fill="none" stroke="#FFE3B0" strokeWidth="2.4" strokeLinecap="round" />{[[88, 162], [118, 174], [138, 164], [98, 176], [56, 180], [128, 180], [110, 162]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 2 ? 1.6 : 2.4} fill={c2} />)}<path d="M136 170a7 7 0 1 0 6 9a5.6 5.6 0 0 1 -6 -9z" fill="#FFE39A" /></> },
  's-nuvens': { fecho: 'cordao', frente: () => <>{[[64, 166, 1], [102, 173, 0.8], [136, 165, 1], [82, 180, 0.66], [124, 181, 0.6]].map(([x, y, k]) => <path key={x} transform={`translate(${x} ${y}) scale(${k})`} d="M-11 5Q-17 5 -16 0Q-15 -5 -9 -4Q-6 -11 1 -9Q7 -11 10 -4Q16 -4 15 1Q15 5 10 5Z" fill={W} />)}</> },
  's-saia-arcoiris': { saia: true, fecho: 'botao', frente: () => <>{['#FF8FA8', '#FFB87A', '#FFE07A', '#8FD9A8', '#84C5F4', '#B79BF2'].map((c, i) => <path key={c} d={`M30 ${157 + i * 5.4}Q100 ${171 + i * 5.4} 170 ${157 + i * 5.4}`} fill="none" stroke={c} strokeWidth="5.8" />)}</> },
  's-saia-tortinha': { saia: true, fecho: 'botao', frente: (c, c2) => <><path d="M60 146L52 200M76 150L71 200M92 152L90 200M108 152L110 200M124 150L129 200M140 146L148 200" stroke={esc(c, 0.13)} strokeWidth="2.4" /><g fill={c2}><path d="M30 140Q100 160 170 140V160Q100 176 30 160Z" />{[48, 61, 74, 87, 100, 113, 126, 139, 152].map((x) => <circle key={x} cx={x} cy={166.6 - (((x - 100) / 50) ** 2) * 5} r="6.6" />)}</g>{[66, 93, 122].map((x) => <g key={x}><circle cx={x} cy={161 - (((x - 100) / 50) ** 2) * 4} r="4.6" fill="#E2445A" /><circle cx={x - 1.4} cy={159.6 - (((x - 100) / 50) ** 2) * 4} r="1.2" fill="#FF97A5" /></g>)}</> },
  's-remendos': { cinto: (_, c1) => esc(c1, 0.24), fecho: 'ouro', frente: (c) => <><Bolsos c={esc(c, 0.12)} p={mix(c, '#FFE3B0', 0.62)} />{[[58, 163, '#FFC1D2', -8], [124, 164, '#FFE08A', 8], [84, 170, '#BFE3C4', 5]].map(([x, y, k, r]) => <g key={String(x)} transform={`rotate(${r} ${+x + 7} ${+y + 7})`}><rect x={+x} y={+y} width="15" height="14" rx="3" fill={String(k)} /><rect x={+x + 1.6} y={+y + 1.6} width="11.8" height="10.8" rx="2" {...ponto(W)} /></g>)}<path d={coracao(131.4, 171, 4)} fill="#F2566E" /></> },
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
          <clipPath id={`sr${k}${uid}`}><path d={BARRA} /></clipPath>
          <clipPath id={`s${k}${uid}`}><path d={PERNA[k]} clipPath={`url(#sr${k}${uid})`} /></clipPath>
          <path d={PERNA[k]} fill={u.c1} stroke={u.c1} strokeWidth="0.9" clipPath={`url(#sr${k}${uid})`} />
          <g clipPath={`url(#s${k}${uid})`}>{u.m.frente(u.c1, u.c2, `${k}${uid}`)}</g>
        </g>
      ))}
    </>
  );
}

/** O quadril do short com o cós e o cinto. */
export function ShortCorpo({ u, uid, porBaixo }: { u: ShortUsado; uid: string; porBaixo?: boolean }) {
  const { m, c1, c2 } = u;
  const d = m.saia ? SAIA : QUADRIL_JUSTO;
  const fecho = porBaixo ? null : m.fecho;
  const cinto = m.cinto?.(c2, c1) ?? (m.fecho === 'cordao' ? esc(c1, 0.1) : esc(c1, 0.22));
  return (
    <g clipPath={porBaixo ? `url(#sb${uid})` : undefined}>
      {/* embaixo da blusa: o cós não aparece pelos lados dela */}
      {porBaixo && <clipPath id={`sb${uid}`}><path d="M20 149H40Q100 167 160 149H180V210H20Z" /></clipPath>}
      <clipPath id={`sc${uid}`}><path d={CINTURA} /></clipPath>
      <clipPath id={`sq${uid}`}><path d={d} clipPath={m.saia ? undefined : `url(#sc${uid})`} /></clipPath>
      <path d={d} fill={c1} stroke={m.saia ? undefined : c1} strokeWidth="0.9" clipPath={m.saia ? undefined : `url(#sc${uid})`} />
      <g clipPath={`url(#sq${uid})`}>
        {m.frente(c1, c2, uid)}
        {!porBaixo && <path d={COS} fill="none" stroke={cinto} strokeWidth="8.4" />}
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

/** Na vitrine ele aparece um pouco mais comprido (no corpo, as perninhas curtas escondem a barra). */
const PERNINHAS = 'M51 160H149L152.4 192Q152.6 195 149.4 195.6Q126 200 104.4 195.6Q101.6 195 101.4 192L100 178L98.6 192Q98.4 195 95.6 195.6Q74 200 50.6 195.6Q47.4 195 47.6 192Z';
/** O short sozinho, na vitrine. */
export function ShortThumb({ u }: { u: ShortUsado }) {
  const uid = `v${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg viewBox="38 110 124 124" data-fit="fixo" className="block h-full w-full overflow-visible" aria-hidden="true">
      {!u.m.saia && (
        <g>
          <clipPath id={`st${uid}`}><path d={PERNINHAS} /></clipPath>
          <path d={PERNINHAS} fill={u.c1} />
          <g clipPath={`url(#st${uid})`}><g transform="translate(0 17)">{u.m.frente(u.c1, u.c2, `t${uid}`)}</g><path d="M48 192.6Q74 199 98.6 193M101.4 193Q126 199 152 192.6" fill="none" stroke={esc(u.c1, 0.14)} strokeWidth="5" /></g>
        </g>
      )}
      <ShortCorpo u={u} uid={uid} />
    </svg>
  );
}
