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
  /** Dobra no meio (braço) em vez de curvar até a ponta (orelha, rabo). */
  cotovelo?: boolean;
}

/** Bracinho: nasce no ombro redondo, atrás do corpo, engorda até a mão, dobra no cotovelo e fica solto do tronco. */
export const BRACO_E: Membro = { x: 72.4, y: 108.4, lado: -1, comp: 42, larg: [8, 9.6, 11.2, 11.6], cotovelo: true };
export const BRACO_D: Membro = { x: 127.6, y: 108.4, lado: 1, comp: 42, larg: [8, 9.6, 11.2, 11.6], cotovelo: true };
export const ORELHA_E: Membro = { x: 54, y: 35, lado: -1, comp: 47, larg: [11.4, 14, 16.8, 17.2] };
export const ORELHA_D: Membro = { x: 141.4, y: 35, lado: 1, comp: 47, larg: [11.4, 14, 16.8, 17.2] };
export const RABO: Membro = { x: 134, y: 168, lado: 1, comp: 34, larg: [7.6, 9.6, 11, 10.4] };

const G = Math.PI / 180;
const f = (v: number) => Math.round(v * 1e3) / 1e3;

/** Largura no ponto t (0 = raiz, 1 = ponta), macia entre os quatro pontos. */
function meia(l: Membro['larg'], t: number) {
  const p = Math.min(2.999, Math.max(0, t * 3));
  const i = Math.floor(p);
  const u = p - i;
  // nas pontas a largura para de crescer: assim o lado encontra a ponta redonda sem quina
  const a = i ? l[i - 1] : l[1], b = l[i], c = l[i + 1], d = i < 2 ? l[i + 2] : l[2];
  return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
}

const PASSOS = 10;
const F = 28;
/** O caminho pelo meio do membro: [x, y, ângulo] da raiz até a ponta. */
function caminho(m: Membro, ang: number, curva: number): [number, number, number][] {
  const pts: [number, number, number][] = [];
  let x = m.x, y = m.y;
  // braço levantado estica um pouco: a cabeça é grande e a mão precisa passar por fora dela
  const estica = m.cotovelo ? 1 + 0.36 * Math.min(1, Math.max(0, (curva - 6) / 34)) : 1;
  const ds = (m.comp * estica) / F;
  const dobra = (t: number) => {
    if (!m.cotovelo) return t * t * (1.7 - 0.7 * t);
    const u = Math.min(1, Math.max(0, (t - 0.12) / 0.8));
    return u * u * (3 - 2 * u);
  };
  const ca = (t: number) => (ang + curva * dobra(t)) * G;
  pts.push([x, y, ca(0)]);
  for (let i = 1; i <= F; i++) {
    const a = ca((i - 0.5) / F);
    x += m.lado * Math.sin(a) * ds;
    y += Math.cos(a) * ds;
    pts.push([x, y, ca(i / F)]);
  }
  return pts;
}
/** Onde fica a patinha (o centro da ponta do braço). */
export function ponta(m: Membro, ang: number, curva: number): [number, number] {
  const p = caminho(m, ang, curva)[F];
  return [p[0], p[1]];
}
/**
 * O membro como um caminho só. `ang` é o ângulo na raiz (0 = para baixo, 90 = para fora, 180 = para cima) e
 * `curva` é quanto ele vira até a ponta. `de`/`ate` pegam só um pedaço (mangas e punhos) e `folga` engorda um
 * tiquinho (o pano por cima do pelo).
 */
export function membro(m: Membro, ang: number, curva: number, de = 0, ate = 1, folga = 0): string {
  const pts = caminho(m, ang, curva);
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
  // ponto imaginário antes do começo, continuando a mesma curva
  const vira = (a: [number, number], b: [number, number], c: [number, number]): [number, number] => [3 * b[0] - 3 * a[0] + c[0], 3 * b[1] - 3 * a[1] + c[1]];
  const lisa = (P: [number, number][]) => {
    let d = '';
    for (let i = 0; i < P.length - 1; i++) {
      const p1 = P[i], p2 = P[i + 1];
      const p0 = i ? P[i - 1] : vira(P[1], p1, P[2]), p3 = P[i + 2] ?? vira(P[i], p2, P[i - 1]);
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

/** Tronco: peito fininho em cima e barriga fofinha embaixo. */
export const CORPO = 'M76.6 98C86 94.4 114 94.4 123.4 98C127.6 101.4 129.4 110 132.8 119.6C137 131 149.4 139.6 149.4 155.6C149.4 170.6 129.4 178 100 178C70.6 178 50.6 170.6 50.6 155.6C50.6 139.6 63 131 67.2 119.6C70.6 110 72.4 101.4 76.6 98Z';
/** Perninhas (ficam no chão enquanto o corpo balança). */
/** Tronco com a coxa: a mesma silhueta, sem o degrau entre a barriga e a perna (para o que veste o quadril). */
export const QUADRIL_JUSTO = `${CORPO} M50.6 155.6H149.4C149.4 164 146.6 169.6 145.2 177H54.8C53.4 169.6 50.6 164 50.6 155.6Z`;
export const PERNA_E = 'M54.4 160H97.6V182.6C97.6 188.8 94 192 88.4 192H69.4C61.6 192 57.4 188.6 56 181.6C54.8 175.6 54 168 54.4 160Z';
export const PERNA_D = 'M145.6 160H102.4V182.6C102.4 188.8 106 192 111.6 192H130.6C138.4 192 142.6 188.6 144 181.6C145.2 175.6 146 168 145.6 160Z';
/** Sentado: pezinhos redondos na frente. */
export const PE_E = { cx: 72, cy: 180.6, rx: 17.6, ry: 12.4 };
export const PE_D = { cx: 128, cy: 180.6, rx: 17.6, ry: 12.4 };
/** Põe a cabeça bem no meio do corpo. */
export const CABECA_NO_CORPO = 'translate(2.3 0)';
/** Cabeça larga e redondinha, um tiquinho mais bochechuda embaixo. */
export const CABECA = 'M97.7 11.6C127.4 11.6 149 30.6 153 57.4C156.6 83.6 140.4 107.4 97.7 107.4C55 107.4 38.8 83.6 42.4 57.4C46.4 30.6 68 11.6 97.7 11.6Z';
