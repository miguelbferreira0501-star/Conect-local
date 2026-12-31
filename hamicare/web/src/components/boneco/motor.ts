// O movimento do Lumbi. Cada parte tem uma mola com peso próprio: o corpo vai na frente, a cabeça chega depois e
// as orelhas, os braços e o rabo chegam por último e passam um tiquinho do ponto. É esse atraso que deixa tudo
// macio: nada começa nem para de repente, e dá para trocar de gesto no meio do caminho.

export interface Quadro {
  /** Altura do pulo e inclinação do corpo (graus). */
  y: number; lean: number;
  /** Esticar (>1) e amassar (<1). */
  sy: number;
  /** Cabeça: giro, deslocamento. */
  cab: number; cx: number; cy: number;
  /** Rosto: para onde ele olha. */
  rx: number; ry: number;
  /** Orelhas, braços e rabo: ângulo na raiz e curva até a ponta. */
  oe: number; oec: number; od: number; odc: number;
  be: number; bec: number; bd: number; bdc: number;
  ra: number; rac: number;
  /** Perninhas: quanto cada pé sobe e avança. */
  pe: number; pd: number;
}
export type Canal = keyof Quadro;
export const REPOUSO: Quadro = { y: 0, lean: 0, sy: 1, cab: 0, cx: 0, cy: 0, rx: 0, ry: 0, oe: 50, oec: -46, od: 50, odc: -46, be: 57, bec: -20, bd: 57, bdc: -20, ra: 96, rac: 34, pe: 0, pd: 0 };
/** Com alguma coisa na patinha: o braço direito abre um pouco para ela aparecer. */
export const LEVANDO: Quadro = { ...REPOUSO, bd: 80, bdc: 4 };

export type Gesto =
  | 'tchau' | 'festa' | 'pular' | 'danca' | 'comer' | 'segurar' | 'lua' | 'meditar' | 'sentar' | 'dormir'
  | 'pensa' | 'olha-e' | 'olha-d' | 'inclina' | 'cheira' | 'espreguica' | 'abana' | 'timido' | 'carinho' | 'triste' | 'abraca' | 'frio' | 'andar' | 'andar-e' | 'puxar' | 'apoiado';

const { sin, PI, abs, max } = Math;
const TAU = PI * 2;
const onda = (t: number, hz: number, fase = 0) => sin(t * TAU * hz + fase);
/** 0→1→0 suave num ciclo (para pulos). */
const pulo = (t: number, hz: number) => {
  const p = (t * hz) % 1;
  return p < 0.72 ? sin((p / 0.72) * PI) : 0;
};
const chao = (t: number, hz: number) => {
  const p = (t * hz) % 1;
  return p >= 0.72 ? sin(((p - 0.72) / 0.28) * PI) : 0;
};

/** O braço que dobra para dentro (segurar, abraçar) passa por cima do corpo; o que levanta (tchau, patinha na
 *  bochecha) sai de trás do ombro e só a mão passa na frente da orelha. */
export const bracoLevantado = (curva: number) => curva > 26;
export const bracoNaFrente = (curva: number) => curva < -42 || bracoLevantado(curva);

/** Para onde cada parte quer ir agora, em cada gesto. */
export function alvo(g: Gesto | null, t: number, base: Quadro, parado = false): Quadro {
  const q = { ...base };
  const o = parado ? () => 0 : onda;
  const v = parado ? 0 : 1;
  // respirando: o peito sobe, a cabeça acompanha, os braços abrem um fio
  const r = o(t, 0.3);
  q.sy += r * 0.012;
  q.lean += o(t, 0.13) * 1.5;
  q.cab += o(t, 0.13, -0.8) * 2;
  q.cy += r * -0.7;
  q.be += r * 2.4 + o(t, 0.13, -1.2) * 2.6;
  q.bd += r * 2.4 - o(t, 0.13, -1.2) * 2.6;
  q.ra += o(t, 0.8) * 9;
  q.rac += o(t, 0.8, -0.9) * 12;
  if (!g) return q;
  switch (g) {
    case 'tchau':
      q.lean += 2.4; q.cab += 7 + o(t, 0.85) * 1.6; q.rx -= 1.4;
      q.bd = 92 + o(t, 1.7) * 6; q.bdc = 54 + o(t, 1.7, -0.8) * 20; q.od = 60;
      q.be = 46; q.ra += o(t, 2.4) * 14;
      break;
    case 'festa':
      q.y = pulo(t, 1.5) * 13 * v; q.sy += (pulo(t, 1.5) * 0.045 - chao(t, 1.5) * 0.075) * v;
      q.be = 96 + o(t, 1.5) * 8; q.bd = q.be; q.bec = 66 + o(t, 1.5, -1.1) * 12; q.bdc = q.bec;
      q.cab += o(t, 0.75) * 6; q.oe = 64 + o(t, 1.5, -1) * 22; q.od = q.oe; q.ra += o(t, 3) * 18;
      break;
    case 'pular':
      q.y = pulo(t, 1.35) * 27 * v; q.sy += (pulo(t, 1.35) * 0.06 - chao(t, 1.35) * 0.12) * v;
      q.be = 74 + pulo(t, 1.35) * 46 * v; q.bd = q.be; q.bec = 18; q.bdc = 18;
      q.oe = 66 + o(t, 1.35, -1.7) * 40; q.od = q.oe; q.cab += o(t, 0.675) * 5; q.ra += o(t, 2.7) * 20;
      break;
    case 'danca':
      q.lean += o(t, 0.95) * 6.4; q.cab += o(t, 0.95, -0.8) * 10; q.cx += o(t, 0.95) * 2.4; q.sy += abs(o(t, 0.95)) * 0.026;
      q.be = 72 + o(t, 0.95) * 44; q.bd = 72 - o(t, 0.95) * 44; q.bec = 2 + o(t, 0.95, -1.2) * 18; q.bdc = 2 - o(t, 0.95, -1.2) * 18;
      q.ra += o(t, 1.9) * 16;
      break;
    case 'comer':
      q.be = 12 + o(t, 2.6) * 4; q.bd = 12 - o(t, 2.6) * 4; q.bec = -128; q.bdc = -128;
      q.cy += o(t, 2.6) * 1.1; q.cab += o(t, 0.65) * 2.4; q.ra += o(t, 2) * 14;
      break;
    case 'segurar':
      q.be = 14 + r * 1.6; q.bd = 14 + r * 1.6; q.bec = -78; q.bdc = -78;
      break;
    case 'abraca':
      q.be = 22 + r * 2; q.bd = 22 + r * 2; q.bec = -92; q.bdc = -92; q.cab += 7; q.cy += 1.6; q.lean += o(t, 0.5) * 2.4; q.ra += o(t, 2.2) * 14;
      break;
    case 'lua':
      q.y = (14 + o(t, 0.28) * 9) * (parado ? 0.6 : 1); q.lean += o(t, 0.17) * 3.4; q.cab += o(t, 0.17, -0.9) * 5;
      q.be = 78 + o(t, 0.28, -1) * 18; q.bd = 78 + o(t, 0.28, -1.6) * 18; q.bec = 6 + o(t, 0.28, -2) * 14; q.bdc = 6 + o(t, 0.28, -2.6) * 14;
      q.oe = 74 + o(t, 0.28, -1.4) * 14; q.od = 74 + o(t, 0.28, -2) * 14; q.oec = -14; q.odc = -14;
      break;
    case 'meditar':
      q.lean *= 0.3; q.cab *= 0.4; q.sy += r * 0.012; q.be = 34 + r * 3; q.bd = q.be; q.bec = -60; q.bdc = -60;
      break;
    case 'pensa': // patinha na bochecha, cabeça deitada nela
      q.lean -= 2.6; q.cab += 10 + o(t, 0.42) * 2; q.cx += 1.6; q.rx += 1.4; q.ry -= 2.2;
      q.bd = 62 + o(t, 0.84) * 3; q.bdc = 118 + o(t, 0.84, -1) * 7; q.be = 48; q.bec = -14;
      break;
    case 'olha-e':
      q.lean += 2.2; q.cab -= 3; q.rx -= 5.2; q.cx -= 2.2; q.ry += 0.4;
      break;
    case 'olha-d':
      q.lean -= 2.2; q.cab += 3; q.rx += 5.2; q.cx += 2.2; q.ry += 0.4;
      break;
    case 'inclina':
      q.cab -= 12; q.lean += 2.4; q.cx -= 1.4; q.ry -= 1; q.od = 74; q.odc = -60; q.ra += o(t, 1.6) * 10;
      break;
    case 'cheira':
      q.ry -= 4.4 - o(t, 1.1) * 0.9; q.cy -= 1.6; q.cab += o(t, 0.5) * 4.6; q.cx += o(t, 0.5) * 2.6; q.sy += 0.014;
      break;
    case 'espreguica': {
      const s = parado ? 1 : max(0, sin(Math.min(1, t / 2.1) * PI));
      q.sy += 0.075 * s; q.be = 50 + 46 * s; q.bd = q.be; q.bec = -20 + 92 * s; q.bdc = q.bec; q.cab += 7 * s; q.ry -= 3 * s; q.oe = 50 + 8 * s; q.od = q.oe;
      break;
    }
    case 'abana':
      q.cab += 4; q.ra = 100 + o(t, 1.7) * 30; q.rac = 34 + o(t, 1.7, -1.1) * 40; q.cy -= 0.8; // só o rabo: o corpo fica quieto
      break;
    case 'timido':
      q.be = 30; q.bd = 30; q.bec = -196; q.bdc = -196; q.cab += o(t, 0.7) * 5; q.lean += o(t, 0.7, 0.7) * 2.4; q.cy += 1.8; q.ra += o(t, 2) * 14;
      break;
    case 'carinho':
      q.sy -= 0.03 - o(t, 1.4) * 0.014; q.cab += o(t, 0.7) * 6; q.cy += 1.4; q.be = 50 + o(t, 1.4) * 8; q.bd = 50 - o(t, 1.4) * 8; q.oe = 44; q.od = 44; q.ra += o(t, 2.6) * 24;
      break;
    case 'triste':
      q.sy -= 0.028; q.cab += 5; q.cy += 3; q.ry += 2.4; q.oe = 38; q.od = 38; q.be = 28; q.bd = 28; q.ra = 60; q.rac = 6;
      break;
    case 'frio':
      q.be = 20; q.bd = 20; q.bec = -96; q.bdc = -96; q.lean += o(t, 5) * 0.7; q.cab += o(t, 5, -1) * 0.9; q.sy -= 0.02;
      break;
    case 'dormir':
      q.cab += 5; q.cy += 2 + r; q.oe = 46; q.oec = -40; q.od = 30; q.odc = -30;
      break;
    case 'andar': // rebolando, um pé de cada vez, olhando para onde vai
    case 'andar-e':
    case 'puxar': {
      const d = g === 'andar-e' ? -1 : 1;
      const hz = g === 'puxar' ? 2.1 : 1.35;
      const s = o(t, hz);
      const forca = g === 'puxar' ? 8 : 2.6;
      q.pe = max(0, s) * 8.5; q.pd = max(0, -s) * 8.5; q.y = abs(s) * 2.6; q.lean += d * forca + s * 3.4; q.cab += s * 3.6 + d * 2; q.cx += d * 2.6; q.rx += d * 7.6; q.sy += (abs(s) - 0.5) * 0.03;
      q.be = 48 - s * 22; q.bd = 48 + s * 22; q.bec = -8 - o(t, hz, -1) * 16; q.bdc = -8 + o(t, hz, -1) * 16;
      q.oe += o(t, hz * 2, -1) * 9; q.od += o(t, hz * 2, -1) * 9; q.ra += o(t, hz * 2) * 20;
      if (g === 'puxar') { q.be = 20; q.bd = 20; q.bec = -84; q.bdc = -84; q.sy -= 0.03; q.oe += 14; q.od -= 4; }
      break;
    }
    case 'apoiado': // espiando por cima do balão: as patas estão na borda, então só cabeça, orelhas e olhar se mexem
      q.lean *= 0.3; q.sy = 1 + r * 0.006; q.be = 16; q.bd = 16; q.bec = 0; q.bdc = 0;
      q.cab += o(t, 0.21) * 5; q.cx += o(t, 0.21, 0.4) * 1.6; q.rx += o(t, 0.11) * 3.4; q.cy += r * -0.5;
      break;
    case 'sentar':
      break;
  }
  return q;
}

/** Rapidez (rad/s) e amortecimento de cada mola: corpo firme, pontas soltas. */
const MOLA: Record<Canal, [number, number]> = {
  y: [30, 0.9], lean: [8.6, 0.82], sy: [15, 0.62], cab: [7.6, 0.66], cx: [7.6, 0.72], cy: [9, 0.72], rx: [9.5, 0.86], ry: [9.5, 0.86],
  oe: [7.4, 0.36], oec: [6.2, 0.32], od: [7, 0.36], odc: [5.9, 0.32],
  be: [9.6, 0.62], bec: [7.6, 0.44], bd: [9.2, 0.62], bdc: [7.3, 0.44],
  ra: [13, 0.5], rac: [10, 0.4], pe: [26, 0.8], pd: [26, 0.8],
};
export const CANAIS = Object.keys(MOLA) as Canal[];

export class Corpo {
  q: Quadro;
  v: Quadro;
  constructor(q: Quadro = REPOUSO) {
    this.q = { ...q };
    this.v = Object.fromEntries(CANAIS.map((c) => [c, 0])) as unknown as Quadro;
  }
  passo(a: Quadro, dt: number) {
    const { q, v } = this;
    // as orelhas ficam penduradas: quando a cabeça gira ou o corpo sobe, elas sobram para trás
    const soltaE = q.cab * 0.7 + v.cab * 0.16 + v.y * 0.13;
    const soltaD = -q.cab * 0.7 - v.cab * 0.16 + v.y * 0.13;
    const N = dt > 0.018 ? 3 : 2;
    const h = dt / N;
    for (let i = 0; i < N; i++)
      for (const c of CANAIS) {
        const [w, z] = MOLA[c];
        const m = a[c] + (c === 'oe' ? soltaE : c === 'od' ? soltaD : c === 'oec' ? soltaE * 0.7 : c === 'odc' ? soltaD * 0.7 : 0);
        v[c] += (w * w * (m - q[c]) - 2 * z * w * v[c]) * h;
        q[c] += v[c] * h;
      }
  }
}

/** Gestos que ele faz sozinho, com o tempo de cada um e a chance de sair. */
export const SOZINHO: [Gesto, number, number][] = [
  ['olha-e', 2.1, 4], ['olha-d', 2.1, 4], ['inclina', 2.3, 3], ['pensa', 3.4, 3], ['abana', 2, 3], ['cheira', 2.4, 2.4], ['tchau', 2.6, 1.4], ['espreguica', 2.2, 1.4], ['danca', 3.2, 0.9], ['timido', 2.4, 1],
];
/** Os que não mexem no braço direito (para quando ele está segurando alguma coisa). */
export const SOZINHO_LEVANDO = SOZINHO.filter(([g]) => !['pensa', 'tchau', 'espreguica', 'danca', 'timido'].includes(g));
