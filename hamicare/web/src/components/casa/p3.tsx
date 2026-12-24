// Motor dos móveis em 3/4: cada peça é montada com blocos simples em 3D e desenhada sempre pela mesma câmera
// (a profundidade sobe para a direita). Assim todo móvel fica no mesmo ângulo e pode ser posto de frente ou
// virado para a direita, como nos quartos ilustrados. Desenho chapado: tampo claro, frente na cor, lateral escura.
//
// Coordenadas da peça: x da esquerda para a direita (vista de frente), y do chão para cima, z da frente para o fundo.
import type { ReactNode } from 'react';
import { dk, lt, mix, WHITE } from './base';
import { KX, KY } from '../../data/planta';

/** Quanto cada unidade de fundo anda para a direita e para cima na tela. */
export { KX, KY };
/** Achatamento dos círculos deitados (mesas redondas, pufes, vasos). */
export const KE = 0.36;

export type P2 = [number, number];
export type P3 = [number, number, number];
type Box3 = [number, number, number, number, number, number];

/** A câmera: `t` = 0 de frente, 1 virado para a direita. `D` = profundidade da peça. */
export interface View {
  t: 0 | 1;
  D: number;
  p: (x: number, y: number, z: number) => P2;
}
export function view(D: number, t: 0 | 1): View {
  return {
    t,
    D,
    p: (x, y, z) => {
      const X = t ? D - z : x;
      const Z = t ? x : z;
      return [X + Z * KX, -y - Z * KY];
    },
  };
}
/** Essa face (normal na peça) aparece para a câmera? */
const seen = (n: P3, t: 0 | 1) => {
  const X = t ? -n[2] : n[0];
  const Z = t ? n[0] : n[2];
  return X * KX + n[1] * KY - Z > 0.001;
};

/** Um pedaço da peça: a caixa que ocupa (para saber quem fica na frente) e o desenho. */
export interface Prim {
  b: Box3;
  draw: (v: View) => ReactNode;
}

const n2 = (n: number) => +n.toFixed(2);
export const pathOf = (pts: P2[], close = true) => `M${pts.map((p) => `${n2(p[0])} ${n2(p[1])}`).join('L')}${close ? 'Z' : ''}`;
const Poly = ({ pts, fill, sw = 1.2, o }: { pts: P2[]; fill: string; sw?: number; o?: number }) => <path d={pathOf(pts)} fill={fill} stroke={fill} strokeWidth={sw} strokeLinejoin="round" opacity={o} />;

export type FaceName = 'front' | 'left' | 'right' | 'top';
type FaceArt = (w: number, h: number) => ReactNode;

/** Matriz que deita um desenho plano (origem no canto de cima à esquerda) numa face da caixa. */
function faceM(v: View, face: FaceName, [x, y, z]: P3, [w, h, d]: P3) {
  const at = (a: number, b: number): P2 =>
    face === 'front' ? v.p(x + a, y + h - b, z) : face === 'right' ? v.p(x + w, y + h - b, z + a) : face === 'left' ? v.p(x, y + h - b, z + d - a) : v.p(x + a, y + h, z + d - b);
  const o = at(0, 0);
  const u = at(1, 0);
  const k = at(0, 1);
  return `matrix(${n2(u[0] - o[0])} ${n2(u[1] - o[1])} ${n2(k[0] - o[0])} ${n2(k[1] - o[1])} ${n2(o[0])} ${n2(o[1])})`;
}

export interface BoxOpts {
  c: string;
  top?: string;
  side?: string;
  front?: string;
  /** Cantos macios (almofadas, colchões): raio do arredondado. */
  soft?: number;
  /** Desenhos nas faces, em coordenadas da própria face. */
  on?: { front?: FaceArt; side?: FaceArt; left?: FaceArt; right?: FaceArt; top?: FaceArt };
  /** Não desenha estas faces. */
  hide?: FaceName[];
}

/** Caixa: at = canto da frente, embaixo, à esquerda; size = largura, altura, fundo. */
export function box(at: P3, size: P3, o: BoxOpts): Prim {
  const [x, y, z] = at;
  const [w, h, d] = size;
  return {
    b: [x, y, z, x + w, y + h, z + d],
    draw: (v) => {
      const s = Math.min(o.soft ?? 0, w / 2.01, h / 2.01, d / 2.01);
      const [x0, y0, z0, x1, y1, z1] = [x + s, y + s, z + s, x + w - s, y + h - s, z + d - s];
      const sw = s ? s * 2 : 1.2;
      const c = o.c;
      const side = o.side ?? dk(c, 0.17);
      const faces: [FaceName, string, P2[]][] = v.t
        ? [
            ['left', side, [v.p(x0, y0, z0), v.p(x0, y0, z1), v.p(x0, y1, z1), v.p(x0, y1, z0)]],
            ['top', o.top ?? lt(c, 0.3), [v.p(x0, y1, z0), v.p(x1, y1, z0), v.p(x1, y1, z1), v.p(x0, y1, z1)]],
            ['front', o.front ?? c, [v.p(x0, y0, z0), v.p(x1, y0, z0), v.p(x1, y1, z0), v.p(x0, y1, z0)]],
          ]
        : [
            ['right', side, [v.p(x1, y0, z0), v.p(x1, y0, z1), v.p(x1, y1, z1), v.p(x1, y1, z0)]],
            ['top', o.top ?? lt(c, 0.3), [v.p(x0, y1, z0), v.p(x1, y1, z0), v.p(x1, y1, z1), v.p(x0, y1, z1)]],
            ['front', o.front ?? c, [v.p(x0, y0, z0), v.p(x1, y0, z0), v.p(x1, y1, z0), v.p(x0, y1, z0)]],
          ];
      const on = o.on ?? {};
      return (
        <>
          {s > 0 && <path d={faces.map((f) => pathOf(f[2])).join('')} fill={dk(c, 0.2)} stroke={dk(c, 0.2)} strokeWidth={sw + 1.6} strokeLinejoin="round" />}
          {faces.map(([f, fill, pts]) => {
            if (o.hide?.includes(f)) return null;
            const art = f === 'front' ? on.front : f === 'top' ? on.top : (on[f] ?? on.side);
            const fw = f === 'left' || f === 'right' ? d : w;
            const fh = f === 'top' ? d : h;
            return (
              <g key={f}>
                <Poly pts={pts} fill={fill} sw={sw} />
                {art && <g transform={faceM(v, f, at, size)}>{art(fw, fh)}</g>}
              </g>
            );
          })}
        </>
      );
    },
  };
}

/** Desenho plano numa parede imaginária da peça (tela de TV, espelho, porta de vidro…). */
export const panel = (face: FaceName, at: P3, size: P3, art: FaceArt, thick = 0.5): Prim => ({
  b: [at[0], at[1], at[2] - (face === 'front' ? thick : 0), at[0] + size[0], at[1] + size[1], at[2] + size[2]],
  draw: (v) => {
    const vis = face === 'front' || face === 'top' || (face === 'left') === !!v.t;
    return vis ? <g transform={faceM(v, face, at, size)}>{art(face === 'left' || face === 'right' ? size[2] : size[0], face === 'top' ? size[2] : size[1])}</g> : null;
  },
});

/** Perfis (curvas viradas em pontos) para as peças arredondadas. */
export const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 8, ry = r): P2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + (n ? ((a1 - a0) * i) / n : 0)) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * ry] as P2;
  });
/** Retângulo de cantos redondos [esq-baixo, dir-baixo, dir-cima, esq-cima]. */
export const rr = (x: number, y: number, w: number, h: number, r: number | [number, number, number, number], n = 5): P2[] => {
  const [a, b, c, d] = typeof r === 'number' ? [r, r, r, r] : r;
  return [...arc(x + a, y + a, a, 180, 270, a ? n : 0), ...arc(x + w - b, y + b, b, 270, 360, b ? n : 0), ...arc(x + w - c, y + h - c, c, 0, 90, c ? n : 0), ...arc(x + d, y + h - d, d, 90, 180, d ? n : 0)];
};
/** Curva macia passando pelos pontos (Catmull-Rom). */
export function curve(pts: P2[], n = 6, closed = false): P2[] {
  const out: P2[] = [];
  const L = pts.length;
  const at = (i: number) => (closed ? pts[(i + L) % L] : pts[Math.max(0, Math.min(L - 1, i))]);
  for (let i = 0; i < (closed ? L : L - 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < n; k++) {
      const s = k / n;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (c - a) * s + (2 * a - 5 * b + 4 * c - d) * s * s + (3 * b - a - 3 * c + d) * s * s * s);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  if (!closed) out.push(pts[L - 1]);
  return out;
}

/** Tom da face pela direção dela: para cima clara, para a frente na cor, para o lado escura (em degraus). */
function tone(c: string, [nx, ny, nz]: P3) {
  const l = ny * 0.3;
  const side = Math.abs(nx) * 0.17;
  const v = l - side - (nz > 0 ? 0.08 : 0);
  const q = Math.round(v * 14) / 14;
  return q > 0 ? lt(c, q) : q < 0 ? dk(c, -q) : c;
}

export interface ExtOpts {
  c: string;
  /** Cor das duas tampas (a ponta cortada). */
  cap?: string;
  /** Desenho na tampa que aparece (coordenadas do perfil, y para baixo). */
  capArt?: ReactNode;
}
/**
 * Perfil "puxado" ao longo de um eixo, com a luz calculada em cada pedacinho da curva.
 * axis x: perfil em [z, y]; axis z: perfil em [x, y]; axis y: perfil em [x, z].
 */
export function ext(axis: 'x' | 'y' | 'z', prof: P2[], from: number, to: number, o: ExtOpts): Prim {
  const P = (p: P2, k: number): P3 => (axis === 'x' ? [k, p[1], p[0]] : axis === 'z' ? [p[0], p[1], k] : [p[0], k, p[1]]);
  const us = prof.map((p) => p[0]);
  const vs = prof.map((p) => p[1]);
  const [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)];
  const b: Box3 = axis === 'x' ? [from, v0, u0, to, v1, u1] : axis === 'z' ? [u0, v0, from, u1, v1, to] : [u0, from, v0, u1, to, v1];
  // sentido do perfil (para a normal apontar para fora)
  let area = 0;
  prof.forEach((p, i) => {
    const q = prof[(i + 1) % prof.length];
    area += p[0] * q[1] - q[0] * p[1];
  });
  const s = area > 0 ? 1 : -1;
  return {
    b,
    draw: (v) => {
      const quads: { k: number; fill: string; pts: P2[] }[] = [];
      prof.forEach((p, i) => {
        const q = prof[(i + 1) % prof.length];
        const du = q[0] - p[0];
        const dv = q[1] - p[1];
        const L = Math.hypot(du, dv);
        if (L < 0.01) return;
        const a = (dv / L) * s;
        const c = (-du / L) * s;
        const n: P3 = axis === 'x' ? [0, c, a] : axis === 'z' ? [a, c, 0] : [a, 0, c];
        if (!seen(n, v.t)) return;
        const m = P([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], (from + to) / 2);
        // mais perto da câmera por último
        const X = v.t ? v.D - m[2] : m[0];
        const Z = v.t ? m[0] : m[2];
        const f = P(p, from);
        const g = P(q, from);
        const h = P(q, to);
        const j = P(p, to);
        quads.push({ k: X * KX + m[1] * KY - Z, fill: tone(o.c, n), pts: [v.p(...f), v.p(...g), v.p(...h), v.p(...j)] });
      });
      quads.sort((x, y) => x.k - y.k);
      // emenda os pedacinhos do mesmo tom (menos elementos no desenho)
      const merged: { fill: string; d: string }[] = [];
      for (const q of quads) {
        const last = merged[merged.length - 1];
        if (last && last.fill === q.fill) last.d += pathOf(q.pts);
        else merged.push({ fill: q.fill, d: pathOf(q.pts) });
      }
      const capN: [number, P3] = axis === 'x' ? (v.t ? [from, [-1, 0, 0]] : [to, [1, 0, 0]]) : axis === 'z' ? [from, [0, 0, -1]] : [to, [0, 1, 0]];
      const capFill = o.cap ?? tone(o.c, capN[1]);
      const cap = prof.map((p) => v.p(...P(p, capN[0])));
      return (
        <>
          {merged.map((m, i) => (
            <path key={i} d={m.d} fill={m.fill} stroke={m.fill} strokeWidth={1} strokeLinejoin="round" />
          ))}
          <Poly pts={cap} fill={capFill} sw={1} />
          {o.capArt && axis !== 'y' && <g transform={`matrix(${axis === 'z' ? faceU(v, 'front') : faceU(v, v.t ? 'leftZ' : 'right')} ${v.p(...P([0, 0], capN[0])).map(n2).join(' ')})`}>{o.capArt}</g>}
        </>
      );
    },
  };
}
const faceU = (v: View, f: 'front' | 'right' | 'leftZ') => {
  const o = v.p(0, 0, 0);
  const u = f === 'front' ? v.p(1, 0, 0) : v.p(0, 0, 1);
  const k = v.p(0, -1, 0);
  return [u[0] - o[0], u[1] - o[1], k[0] - o[0], k[1] - o[1]].map(n2).join(' ');
};

/** Peça torneada (vaso, abajur, pufe, perna redonda): perfil [raio, altura] de baixo para cima. */
export function lathe(at: P3, prof: P2[], o: { c: string; top?: string; dark?: string; shine?: number; stroke?: number }): Prim {
  const [cx, cy, cz] = at;
  const R = Math.max(...prof.map((p) => p[0]));
  const ys = prof.map((p) => p[1]);
  return {
    b: [cx - R, cy + Math.min(...ys), cz - R, cx + R, cy + Math.max(...ys), cz + R],
    draw: (v) => {
      const [X, Y] = v.p(cx, cy, cz);
      const first = prof[0];
      const last = prof[prof.length - 1];
      const side = (k: number) => prof.map(([r, y]) => `${n2(X + r * k)} ${n2(Y - y)}`);
      const right = side(1);
      const left = side(-1).reverse();
      const body = `M${left.join('L')}${first[0] > 0.5 ? `A${n2(first[0])} ${n2(first[0] * KE)} 0 0 0 ${right[0]}` : ''}L${right.join('L')}Z`;
      const shade = `M${side(0.36).join('L')}L${[...right].reverse().join('L')}${first[0] > 0.5 ? `Q${n2(X + first[0] * 0.86)} ${n2(Y - first[1] + first[0] * KE * 0.62)} ${n2(X + first[0] * 0.36)} ${n2(Y - first[1] + first[0] * KE * 0.93)}` : ''}Z`;
      const shine = o.shine ?? 0.22;
      return (
        <>
          <path d={body} fill={o.c} stroke={o.c} strokeWidth={o.stroke ?? 1} strokeLinejoin="round" />
          <path d={shade} fill={o.dark ?? dk(o.c, 0.16)} />
          {shine > 0 && <path d={`M${prof.map(([r, y]) => `${n2(X - r * 0.66)} ${n2(Y - y)}`).join('L')}`} fill="none" stroke={WHITE} strokeWidth={Math.max(1.4, R * 0.12)} strokeLinecap="round" strokeLinejoin="round" opacity={shine} />}
          {last[0] > 0.6 && <ellipse cx={n2(X)} cy={n2(Y - last[1])} rx={last[0]} ry={n2(last[0] * KE)} fill={o.top ?? lt(o.c, 0.28)} />}
        </>
      );
    },
  };
}
/** Cilindro simples (raio de baixo, raio de cima). */
export const cyl = (at: P3, r: number, h: number, o: { c: string; top?: string; r2?: number; shine?: number }): Prim => lathe(at, [[r, 0], [o.r2 ?? r, h]], o);

/** Desenho em pé num ponto da peça (plantas, enfeites): origem no pé, y para cima negativo. */
export const bb = (at: P3, size: P3, art: ReactNode): Prim => ({
  b: [at[0] - size[0] / 2, at[1], at[2] - size[2] / 2, at[0] + size[0] / 2, at[1] + size[1], at[2] + size[2] / 2],
  draw: (v) => {
    const [X, Y] = v.p(...at);
    return <g transform={`translate(${n2(X)} ${n2(Y)})`}>{art}</g>;
  },
});

/** Enfeite plano pendurado na parede: de frente fica reto; na parede do lado acompanha a inclinação dela. */
export const wb = (at: P3, size: P3, art: ReactNode): Prim => ({
  ...bb(at, size, art),
  draw: (v) => {
    const [X, Y] = v.p(...at);
    return <g transform={v.t ? `matrix(${KX + 0.06} ${-KY} 0 1 ${n2(X)} ${n2(Y)})` : `translate(${n2(X)} ${n2(Y)})`}>{art}</g>;
  },
});

const bounds = (pts: P3[], pad = 0): Box3 => {
  const c = (i: 0 | 1 | 2) => pts.map((p) => p[i]);
  return [Math.min(...c(0)) - pad, Math.min(...c(1)) - pad, Math.min(...c(2)) - pad, Math.max(...c(0)) + pad, Math.max(...c(1)) + pad, Math.max(...c(2)) + pad];
};
/** Polígono solto no espaço (panos, telhadinhos, toalhas). */
export const face3 = (pts: P3[], fill: string, o: { sw?: number; o?: number } = {}): Prim => ({ b: bounds(pts), draw: (v) => <Poly pts={pts.map((p) => v.p(...p))} fill={fill} sw={o.sw} o={o.o} /> });
/** Traço no espaço (pernas finas, cabos, varetas). */
export const line3 = (pts: P3[], c: string, w = 3, dash?: string): Prim => ({
  b: bounds(pts, w / 2),
  draw: (v) => <path d={pathOf(pts.map((p) => v.p(...p)), false)} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />,
});
/** Coisas que precisam da câmera para se desenhar. */
export const raw = (b: Box3, draw: (v: View) => ReactNode): Prim => ({ b, draw });

/** Quatro pés. */
export const legs = (x: number, z: number, w: number, d: number, h: number, c: string, s = 6, inset = 4): Prim[] =>
  [
    [x + inset, z + d - inset - s],
    [x + w - inset - s, z + d - inset - s],
    [x + inset, z + inset],
    [x + w - inset - s, z + inset],
  ].map(([a, b]) => box([a, 0, b], [s, h, s], { c, top: c }));

/** Quem fica atrás é desenhado primeiro. */
function order(prims: Prim[], v: View): Prim[] {
  const E = 0.05;
  const W = prims.map(({ b }) => (v.t ? [v.D - b[5], b[1], b[0], v.D - b[2], b[4], b[3]] : b));
  // 1 = a atrás de b, -1 = b atrás de a, 0 = tanto faz. Um encostando de leve no outro (até 30%) ainda conta como separado.
  const side = (a: number[], b: number[]) => {
    const gaps: [number, number][] = [0, 1, 2].map((k) => {
      const lo = b[k + 3] - a[k]; // quanto b entra em a vindo de baixo
      const hi = a[k + 3] - b[k]; // quanto a entra em b vindo de baixo
      const min = Math.min(a[k + 3] - a[k], b[k + 3] - b[k]) || 0.01;
      const aLow = hi < lo; // a está antes de b neste eixo
      const over = Math.min(lo, hi) / min;
      // x e y: quem está antes fica atrás; z (fundo): quem está depois fica atrás
      return [over, (k === 2 ? !aLow : aLow) ? 1 : -1];
    });
    const free = gaps.filter((g) => g[0] <= E);
    if (free.length) return free.every((g) => g[1] === free[0][1]) ? free[0][1] : 0;
    const best = gaps.reduce((m, g) => (g[0] < m[0] ? g : m));
    return best[0] < 0.3 ? best[1] : 1; // um dentro do outro: vale a ordem em que foram escritos
  };
  const N = prims.length;
  const before: number[][] = Array.from({ length: N }, () => []);
  for (let i = 0; i < N; i++)
    for (let j = i + 1; j < N; j++) {
      const k = side(W[i], W[j]);
      if (k > 0) before[j].push(i);
      else if (k < 0) before[i].push(j);
    }
  const out: Prim[] = [];
  const st = new Uint8Array(N);
  const go = (i: number) => {
    if (st[i]) return;
    st[i] = 1;
    for (const k of before[i]) go(k);
    out.push(prims[i]);
  };
  for (let i = 0; i < N; i++) go(i);
  return out;
}

export interface Piece3 {
  /** Largura, altura e fundo da peça. */
  dim: P3;
  place?: 'chao' | 'parede' | 'tapete';
  /** Pedaços da peça. */
  make: (c1: string, c2: string) => Prim[];
  /** Sombra no chão: [x0, z0, x1, z1] (padrão: a base toda); false = sem sombra. */
  shadow?: false | [number, number, number, number];
  /** Sombra redonda (raio) no meio da base. */
  round?: number;
}

/** A caixa do desenho na tela (viewBox) de uma peça, de frente ou virada. */
export function vbOf(p: Piece3, t: 0 | 1): [number, number, number, number] {
  const [w, h, d] = p.dim;
  const [a, b] = t ? [d, w] : [w, d];
  return [0, -h - b * KY, a + b * KX, h + b * KY];
}

export function Piece3Art({ p, c1, c2, turn = false }: { p: Piece3; c1: string; c2: string; turn?: boolean }) {
  const t = turn ? 1 : 0;
  const [w, , d] = p.dim;
  const v = view(d, t);
  const prims = order(p.make(c1, c2), v);
  const s = p.shadow;
  let shade: ReactNode = null;
  if (s !== false && (p.place ?? 'chao') === 'chao') {
    if (p.round) {
      const [X, Y] = v.p(w / 2, 0, d / 2);
      shade = <ellipse cx={n2(X + p.round * 0.08)} cy={n2(Y + p.round * 0.05)} rx={p.round * 1.08} ry={p.round * KE * 1.16} fill="#2A1830" opacity={0.15} />;
    } else {
      const [x0, z0, x1, z1] = s ?? [0, 0, w, d];
      const e = 4;
      shade = <Poly pts={[v.p(x0 - e / 2, 0, z0 - e), v.p(x1 + e, 0, z0 - e), v.p(x1 + e, 0, z1), v.p(x0 - e / 2, 0, z1)]} fill="#2A1830" sw={6} o={0.14} />;
    }
  }
  return (
    <>
      {shade}
      {prims.map((q, i) => (
        <g key={i}>{q.draw(v)}</g>
      ))}
    </>
  );
}

export { mix, dk, lt };
