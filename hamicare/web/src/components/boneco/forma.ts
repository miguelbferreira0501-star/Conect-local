// O molde do Lumbi: formas lisas, sem contorno. Braços, orelhas e rabo são "membros" que dobram como borracha
// (o desenho é refeito a cada quadro a partir de um ângulo e de uma curva), e as roupas usam exatamente o mesmo
// molde: por isso ficam coladinhas no corpo em qualquer movimento.
// Quadro 0–200: pescoço em y≈102, quadril em y≈172, chão em y=192.

export interface Membro {
  /** Onde nasce. */
  x: number;
  y: number;
  /** Lado: -1 abre para a esquerda, 1 para a direita. */
  lado: 1 | -1;
  comp: number;
  /** Meia largura em quatro pontos (raiz, 1/3, 2/3, ponta). */
  larg: [number, number, number, number];
}

export const BRACO_E: Membro = { x: 65.4, y: 114, lado: -1, comp: 41, larg: [9.4, 9.9, 10.6, 10.4] };
export const BRACO_D: Membro = { x: 134.6, y: 114, lado: 1, comp: 41, larg: [9.4, 9.9, 10.6, 10.4] };
export const ORELHA_E: Membro = { x: 54, y: 35, lado: -1, comp: 47, larg: [9.4, 14, 17.2, 17] };
export const ORELHA_D: Membro = { x: 141.4, y: 35, lado: 1, comp: 47, larg: [9.4, 14, 17.2, 17] };
export const RABO: Membro = { x: 134, y: 168, lado: 1, comp: 34, larg: [7.6, 9.6, 11, 10.4] };

const G = Math.PI / 180;
const f = (v: number) => Math.round(v * 10) / 10;

/** Largura no ponto t (0 = raiz, 1 = ponta), macia entre os quatro pontos. */
function meia(l: Membro['larg'], t: number) {
  const p = Math.min(2.999, Math.max(0, t * 3));
  const i = Math.floor(p);
  const u = p - i;
  const a = l[Math.max(0, i - 1)], b = l[i], c = l[i + 1], d = l[Math.min(3, i + 2)];
  return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
}

const PASSOS = 7;
/**
 * O membro como um caminho só. `ang` é o ângulo na raiz (0 = para baixo, 90 = para fora, 180 = para cima) e
 * `curva` é quanto ele vira até a ponta. `de`/`ate` pegam só um pedaço (mangas e punhos) e `folga` engorda um
 * tiquinho (o pano por cima do pelo).
 */
export function membro(m: Membro, ang: number, curva: number, de = 0, ate = 1, folga = 0): string {
  const F = 28;
  const pts: [number, number, number][] = [];
  let x = m.x, y = m.y;
  const ds = m.comp / F;
  const ca = (t: number) => (ang + curva * t * t * (1.7 - 0.7 * t)) * G;
  pts.push([x, y, ca(0)]);
  for (let i = 1; i <= F; i++) {
    const a = ca((i - 0.5) / F);
    x += m.lado * Math.sin(a) * ds;
    y += Math.cos(a) * ds;
    pts.push([x, y, ca(i / F)]);
  }
  const em = (t: number) => {
    const q = t * F;
    const i = Math.min(F - 1, Math.floor(q));
    const u = q - i;
    const A = pts[i], B = pts[i + 1];
    return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u] as const;
  };
  const fora: [number, number][] = [];
  const dentro: [number, number][] = [];
  for (let i = 0; i <= PASSOS; i++) {
    const t = de + ((ate - de) * i) / PASSOS;
    const [px, py, a] = em(t);
    const w = meia(m.larg, t) + folga;
    // normal ao caminho
    const nx = m.lado * Math.cos(a), ny = -Math.sin(a);
    fora.push([px + nx * w, py + ny * w]);
    dentro.push([px - nx * w, py - ny * w]);
  }
  const giro = m.lado > 0 ? 1 : 0;
  const r1 = meia(m.larg, ate) + folga, r0 = meia(m.larg, de) + folga;
  const lisa = (P: [number, number][]) => {
    let d = '';
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d;
  };
  const fim = fora[PASSOS], volta = dentro[PASSOS];
  // ponta redonda (pata) ou barra levemente curva (manga)
  const [mx, my, ma] = em(ate);
  const bico = 1.6;
  const ponta = ate >= 1
    ? `A${f(r1)} ${f(r1)} 0 0 ${giro} ${f(volta[0])} ${f(volta[1])}`
    : `Q${f(mx + m.lado * Math.sin(ma) * bico * 2)} ${f(my + Math.cos(ma) * bico * 2)} ${f(volta[0])} ${f(volta[1])}`;
  const ini = fora[0];
  const raiz = de <= 0
    ? `A${f(r0)} ${f(r0)} 0 0 ${giro} ${f(ini[0])} ${f(ini[1])}`
    : (() => {
        const [ix, iy, ia] = em(de);
        return `Q${f(ix + m.lado * Math.sin(ia) * bico * 2)} ${f(iy + Math.cos(ia) * bico * 2)} ${f(ini[0])} ${f(ini[1])}`;
      })();
  return `M${f(ini[0])} ${f(ini[1])}${lisa(fora)}L${f(fim[0])} ${f(fim[1])}${ponta}${lisa([...dentro].reverse())}${raiz}Z`;
}

/** Tronco: ombro largo e redondinho, barriga redonda embaixo. */
export const CORPO = 'M73 98C82 94 118 94 127 98C137.6 100.6 142.4 107 143 118C143.6 131 146.8 146 146.8 157.6C146.8 170.4 131 176.4 100 176.4C69 176.4 53.2 170.4 53.2 157.6C53.2 146 56.4 131 57 118C57.6 107 62.4 100.6 73 98Z';
/** Perninhas (ficam no chão enquanto o corpo balança). */
export const PERNA_E = 'M55 160H97.4V184.6C97.4 189.6 94.4 192 89.6 192H67.4C61.4 192 58.4 188.6 57.6 183.6C56.8 177.6 54.8 168 55 160Z';
export const PERNA_D = 'M145 160H102.6V184.6C102.6 189.6 105.6 192 110.4 192H132.6C138.6 192 141.6 188.6 142.4 183.6C143.2 177.6 145.2 168 145 160Z';
/** Sentado: pezinhos redondos na frente. */
export const PE_E = { cx: 72, cy: 180.6, rx: 17.6, ry: 12.4 };
export const PE_D = { cx: 128, cy: 180.6, rx: 17.6, ry: 12.4 };
/** Cabeça larga e redondinha, um tiquinho mais bochechuda embaixo. */
export const CABECA = 'M97.7 11.6C127.4 11.6 149 30.6 153 57.4C156.6 83.6 140.4 107.4 97.7 107.4C55 107.4 38.8 83.6 42.4 57.4C46.4 30.6 68 11.6 97.7 11.6Z';
