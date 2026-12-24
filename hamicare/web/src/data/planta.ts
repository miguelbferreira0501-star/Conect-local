// A planta do cômodo: um canto de verdade (parede do fundo + parede da esquerda) visto sempre pela mesma câmera
// dos móveis. Tudo aqui é conta (sem React): onde cada peça pode ficar, se está encostando em outra, se tapa a
// janela ou o Lumbi, e a arrumação automática. Medidas da casa em "unidades" (1 unidade = U px na tela).
import type { House, HouseItem } from '../types';

/** Quanto cada unidade de fundo anda para a direita e para cima na tela (a câmera de todos os móveis). */
export const KX = 0.52;
export const KY = 0.36;

/** Tamanho do cômodo desenhado, em px (na tela ele é encolhido ou aumentado inteiro, sem mudar as proporções). */
export const ROOM_W = 680;
export const ROOM_H = 330;
/** Altura da parede do fundo e onde fica o canto. */
export const WALL_PX = 198;
export const CORNER = 170;
/** Px por unidade de móvel. */
export const U = 0.84;
/** A janela na parede do fundo [esquerda, em cima, largura, altura] em px. */
export const WINDOW = { x: 198, y: 10, w: 110, h: 104 };
/** A luminária do teto, no meio da sala. */
export const LAMP = { x: 340, w: 48, h: 60 };
/** O Lumbi no meio do chão: a área que precisa ficar livre na frente dele. */
export const PET = { x0: 268, x1: 412, y0: 160, foot: 318 };

export type Place = 'chao' | 'parede' | 'tapete';
/** Forma de uma peça: largura, altura e fundo (unidades), onde fica e se tem o desenho virado. */
export interface Forma {
  w: number;
  h: number;
  d: number;
  place: Place;
  gira: boolean;
}

/** Tamanho na tela (px), de frente ou virada. */
export const telaDe = (f: Forma, t: boolean): [number, number] => {
  const [a, b] = t ? [f.d, f.w] : [f.w, f.d];
  return [(a + b * KX) * U, (f.h + b * KY) * U];
};

/** Onde o rodapé da parede da esquerda está nessa altura da tela (px). */
export const wallX = (y: number) => Math.max(0, CORNER - ((y - WALL_PX) * KX) / KY);

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(Math.max(a, b), v));

export interface Spot {
  x: number;
  y: number;
  flip: boolean;
}
/** Prende a peça dentro do cômodo (x e y em %): no chão ela não atravessa as paredes; na parede ela não dobra o canto. */
export function prender(f: Forma, x: number, y: number, flip: boolean): Spot {
  let px = (x / 100) * ROOM_W;
  let py = (y / 100) * ROOM_H;
  if (f.place === 'parede') {
    const lado = px < CORNER - 4;
    const [w, h] = telaDe(f, lado && f.gira);
    const ww = f.gira || !lado ? w : w * KX;
    if (lado) {
      px = clamp(px, ww / 2 + 2, CORNER - ww / 2 - 4);
      // o pé da peça acompanha o rodapé inclinado
      const base = WALL_PX + ((CORNER - (px - ww / 2)) * KY) / KX;
      py = clamp(py, Math.min(h * 0.72, base - 14), base - 10);
    } else {
      px = clamp(px, CORNER + ww / 2 + 3, ROOM_W - ww / 2 - 2);
      py = clamp(py, Math.min(h + 2, WALL_PX - 12), WALL_PX - 8);
    }
    return { x: (px / ROOM_W) * 100, y: (py / ROOM_H) * 100, flip: lado };
  }
  const t = flip && f.gira;
  const [w, h] = telaDe(f, t);
  if (f.place === 'tapete') {
    py = clamp(py, WALL_PX + h * 0.7 + 2, ROOM_H - h * 0.3 - 1);
    px = clamp(px, wallX(py + h * 0.3) + w / 2 + 2, ROOM_W - w * 0.36);
    return { x: (px / ROOM_W) * 100, y: (py / ROOM_H) * 100, flip };
  }
  const fundo = (t ? f.w : f.d) * KY * U;
  py = clamp(py, WALL_PX + fundo + 0.5, ROOM_H - 2);
  px = clamp(px, wallX(py) + w / 2 + 1, ROOM_W - w / 2 + 6);
  return { x: (px / ROOM_W) * 100, y: (py / ROOM_H) * 100, flip };
}

/* ---------- a planta em unidades (para montar os quartos) ---------- */

/** Peça no chão: X = distância da parede da esquerda, q = distância da parede do fundo até as costas dela. */
export function noChao(f: Forma, X: number, q: number, flip = false): Spot {
  const [w] = telaDe(f, flip);
  const q1 = q + (flip ? f.w : f.d);
  const px = CORNER + X * U - q1 * KX * U + w / 2;
  const py = WALL_PX + q1 * KY * U;
  return prender(f, (px / ROOM_W) * 100, (py / ROOM_H) * 100, flip);
}
/** Peça na parede do fundo: X = distância do canto, h = altura do pé dela até o chão. */
export function naParede(f: Forma, X: number, h: number): Spot {
  const [w] = telaDe(f, false);
  return prender(f, ((CORNER + X * U + w / 2) / ROOM_W) * 100, ((WALL_PX - h * U) / ROOM_H) * 100, false);
}
/** Peça na parede da esquerda: q = distância do canto, h = altura até o chão. */
export function noLado(f: Forma, q: number, h: number): Spot {
  const w = f.gira ? telaDe(f, true)[0] : telaDe(f, false)[0] * KX;
  const q1 = q + f.w;
  const px = Math.max(w / 2 + 2, CORNER - q1 * KX * U + w / 2);
  return prender(f, (Math.min(px, CORNER - 5) / ROOM_W) * 100, ((WALL_PX + q1 * KY * U - h * U) / ROOM_H) * 100, true);
}

/* ---------- conferência ---------- */

type Rect = [number, number, number, number]; // x0, y0, x1, y1
const cruza = (a: Rect, b: Rect, m = 0) => a[0] < b[2] - m && b[0] < a[2] - m && a[1] < b[3] - m && b[1] < a[3] - m;
const area = (r: Rect) => Math.max(0, r[2] - r[0]) * Math.max(0, r[3] - r[1]);
const parte = (a: Rect, b: Rect): number => area([Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])]);

/** Base da peça no chão, em unidades [X0, q0, X1, q1]. */
export function base(f: Forma, s: Spot): Rect {
  const t = s.flip && f.gira;
  const [w] = telaDe(f, t);
  const q1 = ((s.y / 100) * ROOM_H - WALL_PX) / (KY * U);
  const X0 = ((s.x / 100) * ROOM_W - w / 2 - CORNER) / U + q1 * KX;
  return t ? [X0, q1 - f.w, X0 + f.d, q1] : [X0, q1 - f.d, X0 + f.w, q1];
}
/** Retângulo que a peça ocupa na tela (px). */
export function tela(f: Forma, s: Spot): Rect {
  const lado = f.place === 'parede' && s.flip;
  const [w0, h] = telaDe(f, s.flip && f.gira);
  const w = lado && !f.gira ? w0 * KX : w0;
  const cx = (s.x / 100) * ROOM_W;
  const by = (s.y / 100) * ROOM_H + (f.place === 'tapete' ? h * 0.3 : 0);
  return [cx - w / 2, by - h, cx + w / 2, by];
}

export interface Peca {
  id: string;
  f: Forma;
  s: Spot;
}
/** O que está errado entre duas peças (uma dentro da outra, um quadro atrás do guarda-roupa…). */
export function bate(a: Peca, b: Peca): boolean {
  const [pa, pb] = [a.f.place, b.f.place];
  if (pa === 'tapete' || pb === 'tapete') return pa === pb && parte(tela(a.f, a.s), tela(b.f, b.s)) > Math.min(area(tela(a.f, a.s)), area(tela(b.f, b.s))) * 0.25;
  if (pa === 'chao' && pb === 'chao') return cruza(base(a.f, a.s), base(b.f, b.s), 3);
  if (pa === 'parede' && pb === 'parede') return a.s.flip === b.s.flip && (a.s.flip ? cruza(noMuro(a), noMuro(b), 2) : cruza(tela(a.f, a.s), tela(b.f, b.s), 2));
  // parede × chão: a peça alta encostada na parede não pode esconder o quadro
  const [w, c] = pa === 'parede' ? [a, b] : [b, a];
  if (w.s.flip) {
    // parede da esquerda: quanto do quadro some atrás do móvel, medido em cima da própria parede
    const r = noMuro(w);
    const [X0, q0, X1, q1] = base(c.f, c.s);
    return parte(r, [q0 - X1 / KX, 0, q1 - X0 / KX, c.f.h - (X0 * KY) / KX]) > area(r) * 0.15;
  }
  const r = tela(w.f, w.s);
  return parte(r, tela(c.f, c.s)) > area(r) * 0.15;
}
/** Peça da parede da esquerda medida na própria parede: [q0, altura0, q1, altura1]. */
const noMuro = (p: Peca): Rect => {
  const cx = (p.s.x / 100) * ROOM_W;
  const meia = p.f.gira ? telaDe(p.f, true)[0] / 2 : (telaDe(p.f, false)[0] * KX) / 2;
  const q1 = (CORNER - (cx - meia)) / (KX * U);
  const h0 = (WALL_PX + q1 * KY * U - (p.s.y / 100) * ROOM_H) / U;
  return [q1 - p.f.w, h0, q1, h0 + p.f.h];
};
export function tapaJanela(p: Peca): boolean {
  if (p.f.place === 'tapete' || (p.f.place === 'parede' && p.s.flip)) return false;
  const j: Rect = [WINDOW.x - 2, WINDOW.y, WINDOW.x + WINDOW.w + 2, WINDOW.y + WINDOW.h];
  const r = tela(p.f, p.s);
  if (p.f.place === 'parede') return cruza(r, j, 3) || cruza(r, [LAMP.x - LAMP.w / 2, 0, LAMP.x + LAMP.w / 2, LAMP.h], 3);
  return parte(r, j) > area(j) * 0.12;
}
export function tapaLumbi(p: Peca): boolean {
  if (p.f.place !== 'chao') return false;
  const r = tela(p.f, p.s);
  const alvo: Rect = [PET.x0, PET.y0, PET.x1, PET.foot];
  // na frente dele: nada. Atrás dele: tudo bem, desde que a peça não fique quase toda escondida.
  if (r[3] > PET.foot - 26) return cruza(r, alvo, 2);
  return parte(r, alvo) > area(r) * 0.62;
}
/** Tudo o que está fora do lugar (em português, para os testes). */
export function problemas(ps: Peca[]): string[] {
  const out: string[] = [];
  ps.forEach((a, i) => {
    if (tapaJanela(a)) out.push(`${a.id} tapa a janela`);
    if (tapaLumbi(a)) out.push(`${a.id} em cima do Lumbi`);
    for (const b of ps.slice(i + 1)) if (bate(a, b)) out.push(`${a.id} bate em ${b.id}`);
  });
  return out;
}

/* ---------- quem fica na frente ---------- */

/** Base do Lumbi no chão (ele fica sempre no meio da frente). */
const PET_BASE: Rect = (() => {
  const q1 = (PET.foot - WALL_PX) / (KY * U);
  const X = (ROOM_W / 2 - CORNER) / U + q1 * KX;
  return [X - 50, q1 - 40, X + 50, q1];
})();
/** Altura (z-index) de cada peça do chão: quem está mais no fundo ou mais à esquerda fica atrás. O Lumbi é o 98. */
export function alturas(ps: { uid: string; f: Forma; s: Spot; z: number }[]): Map<string, number> {
  const N = ps.length;
  const B = [...ps.map((p) => base(p.f, p.s)), PET_BASE];
  const zs = [...ps.map((p) => p.z), -1];
  const lado = (a: Rect, b: Rect) => {
    const x = Math.min(a[2] - b[0], b[2] - a[0]);
    const q = Math.min(a[3] - b[1], b[3] - a[1]);
    const cx = a[0] + a[2] < b[0] + b[2] ? 1 : -1;
    const cq = a[1] + a[3] < b[1] + b[3] ? 1 : -1;
    // separados nos dois sentidos e discordando: um não tapa o outro
    if (x <= 0 && q <= 0) return cx === cq ? cx : 0;
    if (x <= 0) return cx;
    if (q <= 0) return cq;
    return q / Math.min(a[3] - a[1], b[3] - b[1]) <= x / Math.min(a[2] - a[0], b[2] - b[0]) ? cq : cx;
  };
  const antes: number[][] = B.map(() => []);
  for (let i = 0; i <= N; i++) for (let j = i + 1; j <= N; j++) { const k = lado(B[i], B[j]); if (k > 0) antes[j].push(i); else if (k < 0) antes[i].push(j); }
  const ordem: number[] = [];
  const st = new Uint8Array(N + 1);
  const go = (i: number) => { if (st[i]) return; st[i] = 1; for (const k of [...antes[i]].sort((a, b) => zs[a] - zs[b])) go(k); ordem.push(i); };
  // o Lumbi entra primeiro (com tudo o que está atrás dele); o resto fica na frente só se precisar
  const semOrdem = B.map((_, i) => i).filter((i) => i < N && B[i][3] <= PET_BASE[3]);
  semOrdem.sort((a, b) => B[a][3] - B[b][3]).forEach(go);
  go(N);
  B.map((_, i) => i).filter((i) => i < N).sort((a, b) => B[a][3] - B[b][3]).forEach(go);
  const pet = ordem.indexOf(N);
  return new Map(ordem.flatMap((i, r) => (i === N ? [] : [[ps[i].uid, r < pet ? 10 + r : 100 + r] as [string, number]])));
}

/* ---------- arrumar sozinho ---------- */

/** Coloca cada peça num lugar que faz sentido: tapete no meio, móveis grandes encostados nas paredes, quadros nos
 *  espaços livres da parede, coisas pequenas nos cantos da frente. Nada na janela e nada em cima do Lumbi.
 *  `modelo` = a planta de um quarto pronto: as peças que estão nela vão para o lugar dela. */
export function arrumar(items: HouseItem[], formaDe: (itemId: string) => Forma | null, modelo: { itemId: string; x: number; y: number; flip?: boolean }[] = []): HouseItem[] {
  const vagas = [...modelo];
  const list = items.map((it) => ({ it, f: formaDe(it.itemId) }));
  const placed: Peca[] = [];
  const spots = new Map<string, Spot>();
  const peso = (f: Forma) => (f.place === 'tapete' ? 1e6 : f.place === 'chao' ? 1e5 + f.w * f.h + f.d * 20 : 0) + f.w;
  const range = (a: number, b: number, s: number) => Array.from({ length: Math.max(1, Math.floor((b - a) / s) + 1) }, (_, i) => a + i * s);
  for (const l of list) {
    const v = l.f ? vagas.findIndex((m) => m.itemId === l.it.itemId) : -1;
    if (v < 0) continue;
    const [m] = vagas.splice(v, 1);
    const s = { x: m.x, y: m.y, flip: !!m.flip };
    placed.push({ id: l.it.itemId, f: l.f!, s });
    spots.set(l.it.uid, s);
  }
  for (const { it, f } of list.filter((l) => l.f && !spots.has(l.it.uid)).sort((a, b) => peso(b.f!) - peso(a.f!))) {
    const F = f!;
    const ops: Spot[] = [];
    if (F.place === 'tapete') {
      ops.push(prender(F, 50, 93, false), prender(F, 82, 90, false), prender(F, 22, 92, false));
    } else if (F.place === 'parede') {
      const hs = F.h > 60 ? [118, 104] : [128, 112, 140, 92];
      for (const h of hs) for (const X of range(8, 600, 10)) ops.push(naParede(F, X, h));
      for (const h of [120, 104, 88]) for (const q of range(20, 260, 14)) ops.push(noLado(F, q, h));
    } else {
      const grande = F.w >= 80 || F.h >= 88;
      const fundo = range(0, 600, 6).map((X) => noChao(F, X, 0));
      const lado = F.gira ? range(4, 380 - F.w, 8).map((q) => noChao(F, 0, q, true)) : [];
      const frente = [96, 90, 84, 78].flatMap((y) => [10, 86, 18, 76, 93, 26, 69].map((x) => prender(F, x, y, false)));
      // cama embaixo da janela; os altos começam pela direita; o que for pequeno vai para a frente, dos lados
      const alto = F.h > 118;
      ops.push(...(grande ? [...(alto ? [...fundo].reverse() : fundo), ...lado, ...frente] : [...frente, ...fundo, ...lado]));
    }
    const ok = ops.find((s) => { const p = { id: it.itemId, f: F, s }; return !tapaJanela(p) && !tapaLumbi(p) && !placed.some((q) => bate(p, q)); });
    const s = ok ?? ops.find((q) => { const p = { id: it.itemId, f: F, s: q }; return !tapaJanela(p) && !tapaLumbi(p); }) ?? prender(F, it.x, it.y, !!it.flip);
    placed.push({ id: it.itemId, f: F, s });
    spots.set(it.uid, s);
  }
  return items.map((it) => { const s = spots.get(it.uid); return s ? { ...it, x: +s.x.toFixed(2), y: +s.y.toFixed(2), flip: s.flip } : it; });
}

/** As peças de uma casa já no lugar em que aparecem na tela. */
export const pecasDe = (h: Pick<House, 'items'>, formaDe: (itemId: string) => Forma | null): Peca[] =>
  h.items.flatMap((it) => { const f = formaDe(it.itemId); return f ? [{ id: it.itemId, f, s: prender(f, it.x, it.y, !!it.flip) }] : []; });
