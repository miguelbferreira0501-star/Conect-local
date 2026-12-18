// Contagem de movimentos pela câmera ("Mexer o corpo", Lumbi+). A câmera acha os pontos do corpo
// (ombros, quadril, joelhos…) e estas regras decidem quando um movimento foi feito.
// Tudo roda no celular: a imagem nunca sai do aparelho.
//
// Os exercícios são leves, sem academia e sem equipamento, pensados para quem está parado há tempo ou
// sem energia: sentar e levantar da cadeira, braços para o alto (dá para fazer sentado), marcha no lugar,
// agachamento e polichinelo sem pular.

/** Um ponto do corpo, com x e y de 0 a 1 (y cresce para baixo) e a certeza de que ele está visível. */
export interface Pt {
  x: number;
  y: number;
  visibility?: number;
}

/** Índices dos pontos (modelo de 33 pontos do corpo). */
export const P = {
  nariz: 0,
  ombroE: 11,
  ombroD: 12,
  pulsoE: 15,
  pulsoD: 16,
  quadrilE: 23,
  quadrilD: 24,
  joelhoE: 25,
  joelhoD: 26,
  tornozeloE: 27,
  tornozeloD: 28,
} as const;

export type ExerciseId = 'sentar' | 'bracos' | 'marcha' | 'agachamento' | 'polichinelo';

export interface Exercise {
  id: ExerciseId;
  title: string;
  emoji: string;
  /** Como fazer, em uma frase. */
  how: string;
  /** Onde deixar o celular. */
  frame: string;
  /** Metas para escolher (a do meio é a sugerida). */
  goals: [number, number, number];
  /** Precisa ver o corpo inteiro (pernas)? */
  fullBody: boolean;
  /** Dá para fazer sentado. */
  seated?: boolean;
}

export const EXERCISES: Exercise[] = [
  {
    id: 'sentar',
    title: 'Sentar e levantar',
    emoji: '🪑',
    how: 'Sente numa cadeira firme e levante devagar, sem pressa. Pode usar as mãos para ajudar.',
    frame: 'Celular apoiado no chão ou numa mesa, uns 2 passos à frente, mostrando você e a cadeira inteiros.',
    goals: [5, 10, 15],
    fullBody: true,
  },
  {
    id: 'bracos',
    title: 'Braços para o alto',
    emoji: '🙌',
    how: 'Levante os dois braços acima da cabeça e desça. Dá para fazer sentado, no seu ritmo.',
    frame: 'Celular em pé numa mesa, mostrando da cintura para cima.',
    goals: [10, 15, 20],
    fullBody: false,
    seated: true,
  },
  {
    id: 'marcha',
    title: 'Marcha no lugar',
    emoji: '🚶',
    how: 'Marche parado, levantando um joelho de cada vez. Cada joelho que sobe conta 1.',
    frame: 'Celular apoiado no chão ou numa mesa, uns 2 passos à frente, mostrando o corpo inteiro.',
    goals: [20, 30, 40],
    fullBody: true,
  },
  {
    id: 'agachamento',
    title: 'Agachamento',
    emoji: '🦵',
    how: 'Pés afastados, desça como se fosse sentar numa cadeira e suba. Meio agachamento já conta.',
    frame: 'Celular apoiado no chão ou numa mesa, uns 2 passos à frente, mostrando o corpo inteiro.',
    goals: [5, 10, 15],
    fullBody: true,
  },
  {
    id: 'polichinelo',
    title: 'Polichinelo sem pulo',
    emoji: '⭐',
    how: 'Abra uma perna para o lado levantando os braços, volte, e troque de perna. Sem pular.',
    frame: 'Celular apoiado no chão ou numa mesa, uns 3 passos à frente, mostrando o corpo inteiro.',
    goals: [10, 15, 20],
    fullBody: true,
  },
];

export const exerciseById = (id: string) => EXERCISES.find((e) => e.id === id);

const VIS = 0.5;
const seen = (p?: Pt) => !!p && (p.visibility ?? 1) >= VIS;

/**
 * Quanto a coxa está "em pé": queda do quadril até o joelho dividida pelo tamanho da canela.
 * Em pé ≈ 1; sentado ou agachado (coxa deitada, de frente ou de lado) ≈ 0 a 0,4.
 */
export function thighRatio(hip: Pt, knee: Pt, ankle: Pt): number {
  const shin = Math.hypot(ankle.x - knee.x, ankle.y - knee.y);
  if (shin < 0.02) return NaN;
  return (knee.y - hip.y) / shin;
}

/** Média dos dois lados, usando só os pontos visíveis. */
function bothLegs(pts: Pt[]): number {
  const sides = [
    [P.quadrilE, P.joelhoE, P.tornozeloE],
    [P.quadrilD, P.joelhoD, P.tornozeloD],
  ]
    .filter((s) => s.every((i) => seen(pts[i])))
    .map(([h, k, a]) => thighRatio(pts[h], pts[k], pts[a]))
    .filter((v) => Number.isFinite(v));
  return sides.length ? sides.reduce((a, b) => a + b, 0) / sides.length : NaN;
}

/** O que a câmera precisa ver para contar este exercício. */
export function framed(ex: Exercise, pts: Pt[] | null | undefined): boolean {
  if (!pts?.length) return false;
  const upper = [P.ombroE, P.ombroD].every((i) => seen(pts[i]));
  if (!ex.fullBody) return upper;
  const legs = [P.quadrilE, P.joelhoE, P.tornozeloE].every((i) => seen(pts[i])) || [P.quadrilD, P.joelhoD, P.tornozeloD].every((i) => seen(pts[i]));
  return upper && legs;
}

/** Fase de cada exercício: 'base' é a posição de descanso; um movimento conta ao voltar para ela. */
type Phase = 'base' | 'ativo';

export interface Counter {
  ex: ExerciseId;
  count: number;
  phase: Phase;
  /** Para a marcha: qual perna está levantada agora. */
  leg: 'E' | 'D' | null;
  /** Valor suavizado da medida principal (evita contar tremidinhas). */
  smooth: number | null;
  last: number;
}

export const newCounter = (ex: ExerciseId): Counter => ({ ex, count: 0, phase: 'base', leg: null, smooth: null, last: 0 });

/** Intervalo mínimo entre duas contagens (ms): ninguém faz dois movimentos em menos que isso. */
const MIN_GAP = 350;
const ALPHA = 0.5;

function ema(prev: number | null, v: number) {
  return prev == null ? v : prev + ALPHA * (v - prev);
}

/** Medida principal e limites (entrar no movimento / voltar para a base) de cada exercício. */
function measure(ex: ExerciseId, pts: Pt[]): { v: number; enter: (v: number) => boolean; leave: (v: number) => boolean } | null {
  switch (ex) {
    case 'sentar':
    case 'agachamento': {
      const v = bothLegs(pts);
      if (!Number.isFinite(v)) return null;
      // Sentado na cadeira a coxa deita de vez; no agachamento, meio agachamento já conta.
      const down = ex === 'sentar' ? 0.45 : 0.6;
      return { v, enter: (x) => x < down, leave: (x) => x > 0.82 };
    }
    case 'bracos': {
      const sh = [P.ombroE, P.ombroD].filter((i) => seen(pts[i]));
      const wr = [P.pulsoE, P.pulsoD].filter((i) => seen(pts[i]));
      if (sh.length < 2 || wr.length < 2) return null;
      const shoulderY = (pts[P.ombroE].y + pts[P.ombroD].y) / 2;
      const width = Math.abs(pts[P.ombroE].x - pts[P.ombroD].x) || 0.1;
      // Quanto os pulsos estão acima dos ombros, na medida da largura dos ombros (os dois braços juntos).
      const v = Math.min(shoulderY - pts[P.pulsoE].y, shoulderY - pts[P.pulsoD].y) / width;
      return { v, enter: (x) => x > 0.9, leave: (x) => x < 0.1 };
    }
    case 'polichinelo': {
      const ok = [P.ombroE, P.ombroD, P.pulsoE, P.pulsoD, P.tornozeloE, P.tornozeloD].every((i) => seen(pts[i]));
      if (!ok) return null;
      const width = Math.abs(pts[P.ombroE].x - pts[P.ombroD].x) || 0.1;
      const shoulderY = (pts[P.ombroE].y + pts[P.ombroD].y) / 2;
      const arms = Math.min(shoulderY - pts[P.pulsoE].y, shoulderY - pts[P.pulsoD].y) / width;
      const feet = Math.abs(pts[P.tornozeloE].x - pts[P.tornozeloD].x) / width;
      // Aberto: braços acima dos ombros e pés bem afastados. Fechado: braços embaixo e pés juntos.
      const v = Math.min(arms / 0.6, (feet - 1) / 0.5);
      return { v, enter: (x) => x > 1, leave: (x) => x < 0 };
    }
    case 'marcha':
      return null; // tratada à parte (uma perna de cada vez)
  }
}

/** Atualiza a contagem com os pontos de um quadro da câmera. Devolve o mesmo objeto se nada mudou. */
export function step(c: Counter, pts: Pt[] | null | undefined, now: number): Counter {
  if (!pts?.length) return c;
  if (c.ex === 'marcha') return stepMarch(c, pts, now);
  const m = measure(c.ex, pts);
  if (!m) return c;
  const smooth = ema(c.smooth, m.v);
  if (c.phase === 'base' && m.enter(smooth)) return { ...c, smooth, phase: 'ativo' };
  if (c.phase === 'ativo' && m.leave(smooth)) {
    if (now - c.last < MIN_GAP) return { ...c, smooth, phase: 'base' };
    return { ...c, smooth, phase: 'base', count: c.count + 1, last: now };
  }
  return { ...c, smooth };
}

/** Marcha: cada joelho que sobe (coxa quase deitada) e desce conta 1. */
function stepMarch(c: Counter, pts: Pt[], now: number): Counter {
  const leg = (h: number, k: number, a: number) => (seen(pts[h]) && seen(pts[k]) && seen(pts[a]) ? thighRatio(pts[h], pts[k], pts[a]) : NaN);
  const e = leg(P.quadrilE, P.joelhoE, P.tornozeloE);
  const d = leg(P.quadrilD, P.joelhoD, P.tornozeloD);
  if (!Number.isFinite(e) && !Number.isFinite(d)) return c;
  // A perna mais levantada manda; as duas juntas abaixadas = parado.
  const lifted = !Number.isFinite(d) || (Number.isFinite(e) && e < d) ? 'E' : 'D';
  const v = lifted === 'E' ? e : d;
  if (c.phase === 'base' && v < 0.55) return { ...c, phase: 'ativo', leg: lifted, smooth: v };
  if (c.phase === 'ativo') {
    const cur = c.leg === 'E' ? e : d;
    if (Number.isFinite(cur) && cur > 0.8) {
      if (now - c.last < MIN_GAP) return { ...c, phase: 'base', leg: null, smooth: cur };
      return { ...c, phase: 'base', leg: null, smooth: cur, count: c.count + 1, last: now };
    }
  }
  return c;
}

/** Recadinho do Lumbi durante a série (gentil, sem cobrança). */
export function cheer(count: number, goal: number): string {
  if (count === 0) return 'Quando quiser, pode começar. Eu conto!';
  if (count >= goal) return 'Você conseguiu! Seu corpo agradece. 💛';
  const left = goal - count;
  if (left === 1) return 'Só mais um!';
  if (count === Math.floor(goal / 2)) return 'Metade! Tá indo muito bem.';
  if (left <= 3) return `Faltam ${left}. Respira e vai!`;
  return ['Isso!', 'Boa!', 'No seu ritmo.', 'Cada movimento conta.', 'Tô vendo, continua!'][count % 5];
}
