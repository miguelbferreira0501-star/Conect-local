// Peças dos cenários das arenas. O estilo, em regras:
// 1. tudo se apoia na mesma linha do chão, e as casas mostram DOIS lados (a fachada com o telhado em bico e a
//    lateral comprida, com a água do telhado deitada em faixas);
// 2. desenho chapado, sem contorno, com dois ou três tons por peça (claro, cor e sombra) e moldura grossa;
// 3. profundidade por camadas: serra bem clarinha, morros, arvoredo, construções e, na frente, o chão quase vazio;
// 4. objetos de verdade em volta (caixote, regador, luminária), sempre na proporção do Lumbi.
// As peças são funções (não componentes): enquanto desenham, juntam em `t.luzes` o que acende de noite.
import type { ReactNode } from 'react';
import type { SkyTime } from '../Scene';
import { dk, lt, mix } from '../casa/base';

export { dk, lt, mix };
export type P = [number, number];
export interface Cena {
  night: boolean;
  time: SkyTime;
  id: string;
  /** O que brilha por cima do escuro da noite. */
  luzes: ReactNode[];
}

/** Linha do chão: onde as construções se apoiam. */
export const B = 222;
const f = (n: number) => +n.toFixed(1);
export const reta = (p: P[]) => `M${p.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`;
/** Curva macia que passa por todos os pontos. */
export function curva(p: P[], fecha = true) {
  const n = p.length;
  const g = (i: number) => (fecha ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < (fecha ? n : n - 1); i++) {
    const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d + (fecha ? 'Z' : '');
}
export const pol = (p: P[], c: string, o?: number) => <path d={reta(p)} fill={c} opacity={o} />;
export const org = (p: P[], c: string, o?: number) => <path d={curva(p)} fill={c} opacity={o} />;
export const ret = (x: number, y: number, w: number, h: number, c: string, r = 0, o?: number) => <rect x={f(x)} y={f(y)} width={f(w)} height={f(h)} rx={r} fill={c} opacity={o} />;
export const bola = (x: number, y: number, r: number, c: string, ry = r, o?: number) => <ellipse cx={f(x)} cy={f(y)} rx={r} ry={ry} fill={c} opacity={o} />;
export const risco = (d: string, c: string, w = 2, o?: number) => <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
/** Número "ao acaso" que é sempre o mesmo. */
export const acaso = (i: number) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
/** O mesmo que `varios`, para uma lista de posições. */
export const cada = <T,>(xs: T[], fn: (x: T, i: number) => ReactNode) => xs.map((x, i) => <g key={i}>{fn(x, i)}</g>);
export const varios = (n: number, fn: (i: number) => ReactNode) => Array.from({ length: n }, (_, i) => <g key={i}>{fn(i)}</g>);

// ---------- Paisagem ----------

/** Morro: a linha de cima passa pelos pontos; embaixo vai até o chão. */
export const morro = (p: P[], c: string, base = 300) => <path d={`${curva(p, false)}L${p[p.length - 1][0]} ${base}L${p[0][0]} ${base}Z`} fill={c} />;

/** Montanha com o lado da sombra e, se quiser, a neve no pico. */
export function montanha(x: number, y: number, w: number, h: number, c: string, neve?: string) {
  const T: P = [x + w * 0.52, y - h];
  return (
    <g>
      <path d={`M${x} ${y} L${x + w * 0.2} ${y - h * 0.42} L${x + w * 0.27} ${y - h * 0.46} L${T[0] - w * 0.06} ${T[1] + 3} Q${T[0]} ${T[1] - 4} ${T[0] + w * 0.05} ${T[1] + 4} L${x + w * 0.72} ${y - h * 0.55} L${x + w * 0.79} ${y - h * 0.5} L${x + w} ${y}Z`} fill={c} />
      <path d={`M${T[0] + w * 0.05} ${T[1] + 4} L${x + w * 0.72} ${y - h * 0.55} L${x + w * 0.79} ${y - h * 0.5} L${x + w} ${y} H${x + w * 0.6} L${x + w * 0.66} ${y - h * 0.34} L${x + w * 0.55} ${y - h * 0.62}Z`} fill={dk(c, 0.07)} />
      {neve && (
        <path
          d={`M${T[0] - w * 0.06} ${T[1] + 3} Q${T[0]} ${T[1] - 4} ${T[0] + w * 0.05} ${T[1] + 4} L${x + w * 0.665} ${y - h * 0.69} L${x + w * 0.615} ${y - h * 0.63} L${x + w * 0.575} ${y - h * 0.74} L${x + w * 0.52} ${y - h * 0.6} L${x + w * 0.47} ${y - h * 0.73} L${x + w * 0.41} ${y - h * 0.64} L${x + w * 0.362} ${y - h * 0.66}Z`}
          fill={neve}
          strokeLinejoin="round"
        />
      )}
    </g>
  );
}

/** Nuvem chapada de base reta. */
export const nuvem = (x: number, y: number, s = 1, c = '#FFFFFF', o = 0.9, cls = '') => (
  <g className={cls}>
    <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill={c} d="M-38 0 C-46 0 -48 -11 -38 -13 C-38 -24 -24 -28 -17 -21 C-12 -34 9 -35 14 -21 C23 -26 34 -20 33 -12 C44 -12 45 0 36 0Z" />
  </g>
);

/** Arvoredo ao fundo: uma massa só, com copas arredondadas. */
export function moita(x: number, y: number, w: number, h: number, c: string, k = 0) {
  const n = Math.max(3, Math.round(w / (h * 0.7)));
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const u = (i + 0.5) / n;
        const r = (w / n) * (0.72 + acaso(i + k) * 0.22);
        const alto = h * (0.55 + 0.45 * Math.sin(Math.PI * u)) * (0.86 + acaso(i + k + 9) * 0.2);
        return <path key={i} d={`M${f(x + u * w - r)} ${y} V${f(y - alto + r * 0.9)} A${f(r)} ${f(r * 0.9)} 0 0 1 ${f(x + u * w + r)} ${f(y - alto + r * 0.9)} V${y}Z`} fill={c} />;
      })}
    </g>
  );
}

/** Árvore de copa cheia, em três massas de folhas (sombra, cor e luz). */
export function arvore(x: number, y: number, s: number, c: string, extra?: { fruta?: string; flor?: string; tronco?: string }) {
  const T = extra?.tronco ?? '#8A5F44';
  const massa = (cx: number, cy: number, r: number, cor: string) => (
    <path d={curva([[cx - r, cy + r * 0.1], [cx - r * 0.86, cy - r * 0.42], [cx - r * 0.45, cy - r * 0.62], [cx - r * 0.3, cy - r * 0.98], [cx + r * 0.28, cy - r * 0.96], [cx + r * 0.52, cy - r * 0.62], [cx + r * 0.92, cy - r * 0.4], [cx + r, cy + r * 0.14], [cx + r * 0.7, cy + r * 0.5], [cx + r * 0.3, cy + r * 0.62], [cx - r * 0.24, cy + r * 0.56], [cx - r * 0.72, cy + r * 0.52]])} fill={cor} />
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} className="tree-sway" data-tap="arvore">
      <path d="M-7 1 C-4 -14 -4 -30 -6 -46 H7 C5 -30 5 -14 9 1Z" fill={T} />
      <path d="M2 1 C2 -14 2 -30 2 -46 H7 C5 -30 5 -14 9 1Z" fill={dk(T, 0.18)} />
      <path d="M-3 -30 L-18 -46 M4 -34 L18 -48" stroke={T} strokeWidth="5" strokeLinecap="round" />
      {massa(20, -58, 30, dk(c, 0.15))}
      {massa(-6, -72, 36, c)}
      {massa(-22, -54, 24, lt(c, 0.12))}
      <path d="M-20 -88 q5 -5 10 0 M2 -78 q5 -5 10 0 M-32 -58 q5 -5 10 0 M22 -60 q5 -5 10 0 M-10 -62 q4 -4 8 0" stroke={dk(c, 0.16)} strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.6" />
      {extra?.fruta && ([[-26, -66], [-4, -84], [12, -66], [28, -54], [-12, -52], [18, -86]] as P[]).map(([a, b]) => <g key={a}><circle cx={a} cy={b} r="4.2" fill={extra.fruta} /><circle cx={a - 1.3} cy={b - 1.4} r="1.3" fill="#FFFFFF" opacity="0.6" /></g>)}
      {extra?.flor && Array.from({ length: 13 }, (_, i) => <circle key={i} cx={f(-40 + acaso(i) * 84)} cy={f(-98 + acaso(i + 20) * 58)} r={2.2 + (i % 3)} fill={i % 3 ? extra.flor! : lt(extra.flor!, 0.45)} />)}
    </g>
  );
}

/** Pinheiro de três andares arredondados; com neve em cima, se quiser. */
export function pinheiro(x: number, y: number, s: number, c: string, neve?: boolean) {
  const andar = (cy: number, w: number, h: number, cor: string, i: number) => (
    <g key={i}>
      <path d={`M-3 ${cy - h} Q0 ${cy - h - 5} 3 ${cy - h} L${w} ${cy - 7} Q${w + 3} ${cy} ${w - 6} ${cy + 1} Q0 ${cy + 7} ${-w + 6} ${cy + 1} Q${-w - 3} ${cy} ${-w} ${cy - 7}Z`} fill={cor} />
      <path d={`M2 ${cy - h - 1} L${w} ${cy - 7} Q${w + 3} ${cy} ${w - 6} ${cy + 1} Q${w * 0.6} ${cy + 3} ${w * 0.3} ${cy + 4}Z`} fill={dk(cor, 0.1)} />
      {neve && <path d={`M-3 ${cy - h} Q0 ${cy - h - 5} 3 ${cy - h} L${w * 0.62} ${cy - h * 0.42} Q${w * 0.4} ${cy - h * 0.24} ${w * 0.22} ${cy - h * 0.44} Q0 ${cy - h * 0.18} ${-w * 0.26} ${cy - h * 0.42} Q${-w * 0.46} ${cy - h * 0.24} ${-w * 0.62} ${cy - h * 0.42}Z`} fill="#FFFFFF" />}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} className="tree-sway" data-tap="arvore">
      <path d="M-5 1 V-14 H5 V1Z" fill="#7C5540" />
      {andar(-10, 27, 36, dk(c, 0.2), 0)}
      {andar(-32, 22, 34, dk(c, 0.08), 1)}
      {andar(-54, 16, 30, lt(c, 0.06), 2)}
    </g>
  );
}

export const tufo = (x: number, y: number, c: string, s = 1) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M-9 0 C-9 -5 -12 -8 -14 -9 C-8 -10 -5 -6 -4 -3 C-4 -8 -4 -13 -2 -16 C1 -12 2 -7 2 -3 C4 -7 7 -10 12 -11 C9 -7 8 -4 8 0Z" fill={c} />;
export const pedra = (x: number, y: number, s = 1, c = '#B9B6B0') => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-12 0 C-14 -8 -6 -13 1 -12 C9 -12 14 -6 12 0Z" fill={c} />
    <path d="M2 0 C6 -4 6 -9 1 -12 C9 -12 14 -6 12 0Z" fill={dk(c, 0.12)} />
  </g>
);
export const florzinha = (x: number, y: number, c: string, s = 1, haste = 9, folha = '#4F8A4A') => (
  <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="flor" className="flower">
    <path d={`M0 0 V${-haste} M0 ${-haste * 0.35} q4 -1 5 -4`} stroke={folha} strokeWidth="1.8" fill="none" strokeLinecap="round" />
    {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={f(Math.cos((a * Math.PI) / 180) * 3.2)} cy={f(-haste - 2 + Math.sin((a * Math.PI) / 180) * 3.2)} r="2.8" fill={c} />)}
    <circle cy={-haste - 2} r="2" fill="#FFE07A" />
  </g>
);

// ---------- Luz da noite ----------

/** Halo de uma lâmpada (só de noite). */
export function halo(t: Cena, x: number, y: number, r: number, c = '#FFE08A') {
  if (!t.night) return;
  t.luzes.push(<g key={t.luzes.length}><circle cx={x} cy={y} r={r * 2.6} fill={c} opacity="0.12" /><circle cx={x} cy={y} r={r * 1.6} fill={c} opacity="0.22" /><circle cx={x} cy={y} r={r * 0.6} fill="#FFF6D2" /></g>);
}

// ---------- Construções ----------

interface JanOpt {
  /** Moldura. */
  c?: string;
  /** Vidro. */
  v?: string;
  arco?: boolean;
  redonda?: boolean;
  /** Divisões [colunas, linhas]. */
  g?: [number, number];
  veneziana?: string;
  flores?: string;
  peitoril?: boolean;
}
/** Janela: moldura grossa, vidro em dois tons, divisões e, se quiser, venezianas e floreira. x,y = canto de cima. */
export function jan(t: Cena, x: number, y: number, w: number, h: number, o: JanOpt = {}) {
  const c = o.c ?? '#FFFFFF';
  const v = o.v ?? '#7FA9BD';
  const m = 2.4;
  const forma = (k: number, cor: string, op?: number) =>
    o.redonda ? (
      <ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2 - k} ry={h / 2 - k} fill={cor} opacity={op} />
    ) : o.arco ? (
      <path d={`M${x + k} ${y + h - k} V${y + w / 2} A${w / 2 - k} ${w / 2 - k} 0 0 1 ${x + w - k} ${y + w / 2} V${y + h - k}Z`} fill={cor} opacity={op} />
    ) : (
      ret(x + k, y + k, w - 2 * k, h - 2 * k, cor, 0.6, op)
    );
  const [gc, gl] = o.g ?? [2, 2];
  const grade = (
    <path d={`${Array.from({ length: gc - 1 }, (_, i) => `M${f(x + (w * (i + 1)) / gc)} ${y + m} V${y + h - m}`).join('')}${Array.from({ length: gl - 1 }, (_, i) => `M${x + m} ${f(y + (h * (i + 1)) / gl)} H${x + w - m}`).join('')}`} stroke={c} strokeWidth="1.5" fill="none" />
  );
  if (t.night) t.luzes.push(<g key={t.luzes.length}>{forma(m, '#FFDF8C')}<g opacity="0.55">{grade}</g></g>);
  return (
    <g>
      {o.veneziana && [x - w * 0.5 - 1, x + w + 1].map((vx, i) => <g key={i}>{ret(vx, y, w * 0.5, h, o.veneziana!, 0.8)}{Array.from({ length: Math.floor(h / 4) - 1 }, (_, j) => <path key={j} d={`M${f(vx + 1.6)} ${y + 4 + j * 4} h${f(w * 0.5 - 3.2)}`} stroke={dk(o.veneziana!, 0.2)} strokeWidth="1.1" />)}</g>)}
      {forma(0, c)}
      {forma(m, v)}
      {!o.redonda && <path d={`M${f(x + w * 0.16)} ${f(y + h - m)} L${f(x + w * 0.62)} ${f(y + (o.arco ? w * 0.3 : m))} H${f(x + w * 0.84)} L${f(x + w * 0.4)} ${f(y + h - m)}Z`} fill="#FFFFFF" opacity="0.28" />}
      {grade}
      {o.peitoril !== false && !o.redonda && ret(x - 2, y + h - 0.5, w + 4, 2.8, dk(c, 0.08), 0.8)}
      {o.flores && (
        <g data-tap="flor">
          {Array.from({ length: Math.ceil(w / 4.4) }, (_, i) => <circle key={i} cx={f(x + 1 + i * 4.4)} cy={y + h + 0.5 - (i % 2) * 2} r="3.2" fill="#5E9A54" />)}
          {Array.from({ length: Math.ceil(w / 4.4) }, (_, i) => <circle key={`f${i}`} cx={f(x + 1 + i * 4.4)} cy={y + h - 1 - (i % 2) * 2.4} r="1.9" fill={i % 2 ? '#FFFFFF' : o.flores} />)}
          {ret(x - 3, y + h + 2, w + 6, 5, '#A8744C', 1)}
        </g>
      )}
    </g>
  );
}

/** Porta com moldura e maçaneta. x = canto esquerdo; y = chão. */
export function porta(x: number, y: number, w: number, h: number, c: string, o: { arco?: boolean; m?: string; vidro?: boolean } = {}) {
  const m = o.m ?? '#FFFFFF';
  const F = (k: number, cor: string) =>
    o.arco ? <path d={`M${x - k} ${y} V${y - h + w / 2} A${w / 2 + k} ${w / 2 + k} 0 0 1 ${x + w + k} ${y - h + w / 2} V${y}Z`} fill={cor} /> : ret(x - k, y - h - k, w + 2 * k, h + k, cor, 1);
  return (
    <g>
      {F(2.8, m)}
      {F(0, c)}
      <path d={`M${f(x + w * 0.34)} ${y} V${f(y - h + (o.arco ? 3 : 1))} M${f(x + w * 0.67)} ${y} V${f(y - h + (o.arco ? 3 : 1))}`} stroke={dk(c, 0.16)} strokeWidth="1.1" />
      {o.vidro && ret(x + w * 0.22, y - h * 0.78, w * 0.56, h * 0.3, '#BFE0EA', 1.4)}
      <circle cx={x + w * 0.83} cy={y - h * 0.42} r="1.5" fill="#F6CE5E" />
    </g>
  );
}

export interface CasaOpt {
  x: number;
  y?: number;
  /** Comprimento da lateral. */
  w: number;
  /** Largura da fachada (o lado do bico). */
  g: number;
  /** Altura da parede e do telhado. */
  h: number;
  r: number;
  parede: string;
  telha: string;
  moldura?: string;
  tex?: 'liso' | 'tabua' | 'tronco' | 'tijolo';
  tipo?: 'telha' | 'chapa' | 'palha' | 'neve';
  linhas?: number;
  beiral?: number;
  /** Base de pedra (altura e cor). */
  base?: [number, string];
  /** A fachada fica à esquerda (e a lateral à direita). */
  vira?: boolean;
}

/** Casa vista de canto: lateral comprida + fachada em bico, as duas apoiadas na mesma linha do chão. */
export function casa({ x, y = B, w, g, h, r, parede, telha, moldura = '#FFFFFF', tex = 'liso', tipo = 'telha', linhas = 5, beiral = 7, base, vira }: CasaOpt) {
  const X = (u: number) => (vira ? x + w + g - u : x + u);
  const pt = (u: number, v: number): P => [X(u), y - v];
  const lado = dk(parede, 0.1);
  const k = 0.16;
  // paredes
  const linhasDe = (u0: number, u1: number, v0: number, v1: number, cor: string) => {
    if (tex === 'liso') return null;
    const passo = tex === 'tronco' ? 8 : tex === 'tijolo' ? 5 : 6.5;
    return (
      <g>
        {Array.from({ length: Math.floor((v1 - v0) / passo) }, (_, i) => {
          const v = v0 + (i + 1) * passo;
          const over = Math.max(0, (v - h) / r) * (g / 2);
          const a = u0 >= w ? u0 + over : u0;
          const b = u0 >= w ? u1 - over : u1;
          if (b - a < 3) return null;
          if (tex === 'tijolo') return <path key={i} d={Array.from({ length: Math.max(1, Math.round((b - a) / 26)) }, (_, j) => { const u = a + 3 + acaso(i * 7 + j) * Math.max(2, b - a - 12); return `M${f(X(u))} ${f(y - v)} H${f(X(u + 7))}`; }).join('')} stroke={dk(cor, 0.13)} strokeWidth="2.6" />;
          return <path key={i} d={`M${f(X(a))} ${f(y - v)} H${f(X(b))}`} stroke={dk(cor, tex === 'tronco' ? 0.2 : 0.1)} strokeWidth={tex === 'tronco' ? 1.8 : 1.2} />;
        })}
        {tex === 'tronco' && Array.from({ length: Math.floor(h / 8) }, (_, i) => <g key={`c${i}`}><circle cx={f(X(w))} cy={y - 4 - i * 8} r="3.9" fill={lt(parede, 0.25)} /><circle cx={f(X(w))} cy={y - 4 - i * 8} r="1.7" fill={dk(parede, 0.12)} /></g>)}
      </g>
    );
  };
  // água do telhado: faixas deitadas, da mais clara (em cima) para a mais escura (no beiral)
  const L = (s: number): P => pt(-beiral + (g / 2) * s, h + r * s);
  const D = (s: number): P => pt(w + (g / 2) * s + 0.6, h + r * s);
  const ys = Array.from({ length: linhas + 1 }, (_, i) => -k + ((1 + k) * i) / linhas);
  const faixa = (i: number) => {
    const [a, b] = [ys[i], ys[i + 1]];
    const cor = i % 2 ? lt(telha, 0.1 + i * 0.015) : mix(telha, '#FFFFFF', i * 0.02);
    const [p, q, m, n] = [L(a), D(a), D(b), L(b)];
    if (tipo === 'telha' || tipo === 'palha') {
      const nd = Math.max(6, Math.round((w + beiral) / (tipo === 'palha' ? 6 : 9)));
      const dx = (q[0] - p[0]) / nd;
      const rr = Math.abs(dx) / 2;
      const borda = Array.from({ length: nd }, (_, j) => (tipo === 'telha' ? `a${f(rr)} ${f(rr * 0.75)} 0 0 ${dx > 0 ? 0 : 1} ${f(dx)} 0` : `l${f(dx / 2)} ${2.4 + acaso(i * 9 + j) * 2.6} l${f(dx / 2)} ${-(2.4 + acaso(i * 9 + j) * 2.6)}`)).join('');
      return <path key={i} d={`M${f(p[0])} ${f(p[1])}${borda}L${f(q[0])} ${f(q[1])}L${f(m[0])} ${f(m[1])}L${f(n[0])} ${f(n[1])}Z`} fill={cor} />;
    }
    return <path key={i} d={reta([p, q, m, n])} fill={cor} stroke={cor} strokeWidth="0.6" />;
  };
  const bico = pt(w + g / 2, h + r);
  const e1 = pt(w - (g / 2) * k, h - r * k);
  const e2 = pt(w + g + (g / 2) * k, h - r * k);
  const neveD = (() => {
    const [a, b] = [L(1), D(1)];
    const n = 7;
    const s = 0.28;
    const [p, q] = [L(s), D(s)];
    const onda = Array.from({ length: n }, (_, j) => `q${f((q[0] - p[0]) / n / 2)} ${j % 2 ? 9 : 5} ${f((q[0] - p[0]) / n)} 0`).join('');
    return `M${f(a[0])} ${f(a[1])}L${f(p[0])} ${f(p[1])}${onda}L${f(b[0])} ${f(b[1])}Z`;
  })();
  return (
    <g>
      {/* lateral */}
      <path d={reta([pt(0, 0), pt(w + 1, 0), pt(w + 1, h), pt(0, h)])} fill={lado} />
      {linhasDe(0, w, 0, h, lado)}
      <path d={reta([pt(0, h), pt(w, h), pt(w, h - 7), pt(0, h - 7)])} fill={dk(parede, 0.24)} opacity="0.55" />
      {/* fachada */}
      <path d={reta([pt(w, 0), pt(w + g, 0), pt(w + g, h), bico, pt(w, h)])} fill={parede} />
      {linhasDe(w, w + g, 0, h + r - 6, parede)}
      {base && (
        <g>
          <path d={reta([pt(-1, 0), pt(w, 0), pt(w, base[0]), pt(-1, base[0])])} fill={dk(base[1], 0.1)} />
          <path d={reta([pt(w, 0), pt(w + g + 1, 0), pt(w + g + 1, base[0]), pt(w, base[0])])} fill={base[1]} />
          {Array.from({ length: Math.floor((w + g) / 13) }, (_, i) => <rect key={i} x={f(Math.min(X(4 + i * 13), X(12 + i * 13)))} y={f(y - base[0] + 2.4 + (i % 2) * base[0] * 0.38)} width="8" height={f(Math.min(4.6, base[0] * 0.36))} rx="2" fill={i % 3 ? dk(base[1], 0.17) : lt(base[1], 0.28)} />)}
        </g>
      )}
      {/* telhado */}
      {Array.from({ length: linhas }, (_, i) => faixa(i))}
      {tipo === 'neve' && <><path d={neveD} fill="#DCE8F6" transform="translate(0 2.6)" /><path d={neveD} fill="#FFFFFF" /></>}
      <path d={`M${f(e1[0])} ${f(e1[1])}L${f(bico[0])} ${f(bico[1])}L${f(e2[0])} ${f(e2[1])}`} stroke={dk(parede, 0.26)} strokeWidth="6" fill="none" opacity="0.35" transform="translate(0 4.6)" />
      <path d={`M${f(e1[0])} ${f(e1[1])}L${f(bico[0])} ${f(bico[1])}L${f(e2[0])} ${f(e2[1])}`} stroke={moldura} strokeWidth="6.4" fill="none" strokeLinejoin="miter" />
      {tipo === 'neve' && <path d={`M${f(e1[0])} ${f(e1[1] - 3)}L${f(bico[0])} ${f(bico[1] - 4)}L${f(e2[0])} ${f(e2[1] - 3)}`} stroke="#FFFFFF" strokeWidth="6.4" fill="none" strokeLinejoin="round" strokeLinecap="round" />}
    </g>
  );
}

/** Bloco com frente e lateral (prédios, caixas, muros). d = largura da lateral, à direita. */
export const bloco = (x: number, y: number, w: number, h: number, d: number, c: string, topo?: string) => (
  <g>
    {ret(x, y - h, w + 0.5, h, c)}
    {ret(x + w, y - h, d, h, dk(c, 0.16))}
    {topo && ret(x - 2, y - h - 4, w + 2.5, 5, topo, 0.6)}
    {topo && ret(x + w, y - h - 4, d + 2, 5, dk(topo, 0.16), 0.6)}
  </g>
);

/** Torre redonda: três tons na vertical, ameias e telhado em cone. */
export function torre(t: Cena, x: number, y: number, w: number, h: number, c: string, telha: string, o: { cone?: number; bandeira?: string; jans?: number } = {}) {
  const cone = o.cone ?? w * 1.25;
  const T = y - h;
  return (
    <g>
      {ret(x, T, w, h, c)}
      {ret(x + w * 0.66, T, w * 0.34, h, dk(c, 0.13))}
      {ret(x, T, w * 0.14, h, lt(c, 0.3))}
      {varios(Math.round((h * w) / 420), (i) => ret(x + 3 + acaso(i + x) * (w - 13), T + 14 + acaso(i + 31) * (h - 26), 7, 3.6, dk(c, 0.12), 1.2))}
      {/* coroa */}
      {ret(x - 3, T - 3, w + 6, 9, lt(c, 0.12), 1)}
      {ret(x + w * 0.66, T - 3, w * 0.34 + 3, 9, dk(c, 0.1), 1)}
      {cone > 0 && (
        <g>
          <path d={`M${x - 6} ${T - 2} Q${x + w / 2} ${T + 5} ${x + w + 6} ${T - 2} L${x + w / 2} ${T - cone}Z`} fill={telha} />
          <path d={`M${x + w * 0.62} ${T + 1.4} Q${x + w} ${T} ${x + w + 6} ${T - 2} L${x + w / 2} ${T - cone}Z`} fill={dk(telha, 0.16)} />
          <path d={`M${x + w * 0.1} ${T - cone * 0.28} Q${x + w / 2} ${T - cone * 0.2} ${x + w * 0.9} ${T - cone * 0.28} M${x + w * 0.24} ${T - cone * 0.55} Q${x + w / 2} ${T - cone * 0.49} ${x + w * 0.76} ${T - cone * 0.55}`} stroke={lt(telha, 0.22)} strokeWidth="1.8" fill="none" />
        </g>
      )}
      {cone === 0 && varios(Math.round(w / 9), (i) => ret(x - 3 + (i * (w + 6)) / Math.round(w / 9), T - 9, 5.4, 7, i > w / 14 ? dk(c, 0.1) : lt(c, 0.12), 0.6))}
      {o.bandeira && (
        <g>
          {risco(`M${x + w / 2} ${T - cone} v-13`, '#8A6B8E', 1.6)}
          <path className="flag-wave" d={`M${x + w / 2 + 0.8} ${T - cone - 13} l15 4 l-15 5Z`} fill={o.bandeira} />
        </g>
      )}
      {varios(o.jans ?? 1, (i) => jan(t, x + w / 2 - 5, T + 14 + i * 30, 10, 17, { arco: true, c: lt(c, 0.4), g: [1, 1], v: '#5C6E96' }))}
    </g>
  );
}

// ---------- Objetos ----------

/** Trepadeira subindo pela parede: folhas juntinhas, mais finas em cima, com florzinhas. */
export const hera = (x: number, y: number, h: number, larg: number, flor?: string) => (
  <g>
    {varios(Math.round(h / 2.6), (i) => { const u = i / Math.round(h / 2.6); return bola(x + (acaso(i + x) - 0.5) * larg * (1.15 - u) + Math.sin(u * 6) * 2, y - 3 - u * h, 5.4 - u * 2.2, i % 3 === 0 ? '#5F9A5E' : i % 3 === 1 ? '#74AE6C' : '#8CC07E'); })}
    {flor && varios(Math.round(h / 12), (i) => { const u = (i + 0.4) / Math.round(h / 12); return <>{bola(x + (acaso(i + 3) - 0.5) * larg * (1 - u), y - 4 - u * h, 2.5, flor)}{bola(x + (acaso(i + 3) - 0.5) * larg * (1 - u), y - 4 - u * h, 0.9, '#FFF3C4')}</>; })}
  </g>
);

export const cerca = (x: number, y: number, n: number, c = '#FFFFFF', passo = 11) => (
  <g>
    {ret(x - 2, y - 15, n * passo - 1, 3.4, dk(c, 0.08))}
    {ret(x - 2, y - 7, n * passo - 1, 3.4, dk(c, 0.08))}
    {varios(n, (i) => <path d={`M${x + i * passo} ${y} V${y - 17} L${x + i * passo + 3.5} ${y - 21.5} L${x + i * passo + 7} ${y - 17} V${y}Z`} fill={c} />)}
  </g>
);

export function caixote(x: number, y: number, w: number, h: number, c = '#D9A868', dentro?: ReactNode) {
  return (
    <g>
      {dentro}
      {ret(x, y - h, w, h, c, 1)}
      {ret(x, y - h / 2 - 0.7, w, 1.6, dk(c, 0.2))}
      {ret(x, y - h, 4, h, lt(c, 0.18), 1)}
      {ret(x + w - 4, y - h, 4, h, dk(c, 0.1), 1)}
    </g>
  );
}

export const barril = (x: number, y: number, s = 1, c = '#A8744C') => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-12 0 C-16 -10 -16 -20 -12 -30 H12 C16 -20 16 -10 12 0Z" fill={c} />
    <path d="M4 0 C7 -10 7 -20 4 -30 H12 C16 -20 16 -10 12 0Z" fill={dk(c, 0.14)} />
    <path d="M-14.4 -8 H14.4 M-14.4 -22 H14.4" stroke="#6E5A52" strokeWidth="2.6" />
    <ellipse cy="-30" rx="12" ry="2.8" fill={lt(c, 0.2)} />
  </g>
);

export function poste(t: Cena, x: number, y: number, h: number, c = '#4E5570') {
  halo(t, x, y - h + 4, 9);
  return (
    <g>
      {ret(x - 1.7, y - h + 10, 3.4, h - 10, c, 1)}
      {ret(x - 4.5, y - 7, 9, 7, c, 1.4)}
      {ret(x - 3, y - h * 0.5, 6, 3, c, 1)}
      <path d={`M${x - 6} ${y - h + 11} L${x - 4.4} ${y - h - 2} H${x + 4.4} L${x + 6} ${y - h + 11}Z`} fill="#FFF0B8" />
      <path d={`M${x + 1} ${y - h + 11} L${x + 1} ${y - h - 2} H${x + 4.4} L${x + 6} ${y - h + 11}Z`} fill="#F6D987" />
      <path d={`M${x - 7} ${y - h - 1.5} Q${x} ${y - h - 11} ${x + 7} ${y - h - 1.5}Z`} fill={c} />
      {ret(x - 7, y - h + 10, 14, 2.6, c, 1)}
    </g>
  );
}

/** Banco de praça, com encosto. */
export const banco = (x: number, y: number, s = 1, c = '#B9814F', ferro = '#5D4A44') => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M4 0 V-11 M42 0 V-11 M2 -11 L-1 -28 M44 -11 L47 -28" stroke={ferro} strokeWidth="3" strokeLinecap="round" />
    <rect x="-3" y="-29" width="52" height="5" rx="1.5" fill={lt(c, 0.12)} />
    <rect x="-2" y="-22" width="50" height="5" rx="1.5" fill={c} />
    <rect x="-1" y="-14" width="50" height="5" rx="1.5" fill={dk(c, 0.1)} />
  </g>
);

/** Fio de luzinhas entre dois pontos. */
export function varal(t: Cena, a: P, b: P, barriga: number, n: number, cores: string[], tipo: 'luz' | 'bandeira' = 'luz') {
  const q: P = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + barriga];
  const em = (s: number): P => [(1 - s) ** 2 * a[0] + 2 * s * (1 - s) * q[0] + s * s * b[0], (1 - s) ** 2 * a[1] + 2 * s * (1 - s) * q[1] + s * s * b[1]];
  return (
    <g>
      {risco(`M${a[0]} ${a[1]} Q${q[0]} ${q[1]} ${b[0]} ${b[1]}`, '#A58A6E', 1.3)}
      {varios(n, (i) => {
        const [x, y] = em((i + 0.5) / n);
        const c = cores[i % cores.length];
        if (tipo === 'bandeira') return <path d={`M${f(x - 5)} ${f(y)} h10 l-5 11Z`} fill={c} />;
        halo(t, x, y + 5, 3.6, c === '#FFFFFF' ? '#FFF3C4' : c);
        return <>{ret(x - 1.2, y, 2.4, 3, '#8A6B5C')}{bola(x, y + 5.4, 3.3, c)}</>;
      })}
    </g>
  );
}

/** Vaso de barro com planta. */
export const vaso = (x: number, y: number, s: number, c: string, planta: ReactNode) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {planta}
    <path d="M-10 -15 H10 L7.4 0 H-7.4Z" fill={c} />
    <path d="M3 -15 H10 L7.4 0 H3Z" fill={dk(c, 0.13)} />
    <rect x="-11.5" y="-19" width="23" height="5.4" rx="1.4" fill={lt(c, 0.12)} />
  </g>
);
export const buxo = (c: string) => <><circle cy="-31" r="14" fill={c} /><path d="M4 -44.4 A14 14 0 0 1 2 -17.2 A18 18 0 0 0 4 -44.4Z" fill={dk(c, 0.14)} /></>;
