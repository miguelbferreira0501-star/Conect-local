// Peças grandes dos lugares "lá fora" (tela em pé, 400×866). As regras do desenho:
// 1. câmera um pouco de cima: o horizonte fica no alto e o chão ocupa mais da metade da tela, quase vazio, para os Lumbis andarem;
// 2. tudo grande e cortado nas bordas: a moldura (árvore, coqueiro, cristal…) à esquerda e a casa, de canto, à direita;
// 3. água (ou o que faz as vezes dela) no meio à esquerda, e um caminho claro que sai da porta e se abre até a frente;
// 4. chapado, sem contorno, em dois ou três tons; longe é claro, perto é forte.
import type { ReactNode } from 'react';
import { acaso, bola, curva, dk, lt, ret, risco, varios, type Cena, type P } from '../arenas/kit';
import { osso } from '../arenas/terra';

export const W = 400;
export const A = 866;
/** Linha onde o chão encontra o fundo. */
export const H = 344;
/** Linha onde a casa se apoia. */
export const C = 392;

/** Desenha um pedaço em outra escala, levando junto as luzes da noite. */
export function escala(t: Cena, x: number, y: number, s: number, draw: (t: Cena) => ReactNode, extra = '') {
  const sub: Cena = { ...t, luzes: [] };
  const d = draw(sub);
  const tr = `translate(${x} ${y}) ${extra} scale(${s})`;
  if (sub.luzes.length) t.luzes.push(<g key={`e${t.luzes.length}`} transform={tr}>{sub.luzes}</g>);
  return <g transform={tr}>{d}</g>;
}

export const chaoQ = (c: string, y = H) => <path d={`M-20 ${y + 8} C50 ${y - 6} 130 ${y + 6} 210 ${y} S340 ${y - 6} 420 ${y + 2} V890 H-20Z`} fill={c} />;
/** Faixa de chão perto da casa, num tom mais forte (dá a inclinação do terreno). */
export const encosta = (c: string) => <path d={`M196 ${H + 4} C260 ${H - 6} 340 ${H - 4} 420 ${H + 2} V640 C396 610 372 566 330 524 C284 478 226 438 196 ${H + 4}Z`} fill={c} />;
/** Caminho claro: sai da porta e se abre até a frente. */
export const caminhoQ = (c: string, x0 = 258, x1 = 322, y0 = C) => <path d={`M${x0} ${y0} H${x1} C${x1 + 4} ${y0 + 44} ${x1 - 4} 486 286 548 C262 606 262 720 304 890 H8 C44 748 84 648 146 566 C200 494 ${x0 - 2} 450 ${x0} ${y0}Z`} fill={c} />;
/** Pedra de pisar, com espessura. */
export const pisar = (x: number, y: number, w: number, c: string) => <g>{bola(x, y + w * 0.13, w, dk(c, 0.18), w * 0.36)}{bola(x, y, w, c, w * 0.36)}{bola(x - w * 0.14, y - w * 0.04, w * 0.62, lt(c, 0.22), w * 0.2)}</g>;
export const pisadas = (c: string, k = 1) => <g>{([[286, 424, 19], [262, 462, 24], [286, 498, 23], [236, 526, 27]] as [number, number, number][]).map(([x, y, w]) => <g key={y}>{pisar(x, y, w * k, c)}</g>)}</g>;

/** Lago com margem: borda escura em cima (a terra), água em dois tons e brilhos. */
export function lago(c: string, margem: string, o: { x?: number; y?: number; s?: number; brilho?: string } = {}) {
  const { x = 0, y = 0, s = 1, brilho = '#FFFFFF' } = o;
  const forma = 'M-60 410 C-10 396 60 398 104 408 C142 417 168 430 164 448 C160 464 128 462 112 474 C98 486 74 500 30 502 C-10 504 -40 500 -60 498Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="agua">
      <path d={forma} fill={margem} transform="translate(0 -7)" />
      <path d={forma} fill={c} />
      <path d="M-60 410 C-10 396 60 398 104 408 C142 417 168 430 164 448 C162 430 130 421 96 416 C50 409 -10 410 -60 422Z" fill={dk(c, 0.14)} />
      <path d="M-60 470 C-20 462 40 478 84 470 C102 466 112 468 118 470 C100 484 74 500 30 502 C-10 504 -40 500 -60 498Z" fill={lt(c, 0.2)} opacity="0.8" />
      {risco('M22 432 H70 M80 432 H88 M-2 448 H30 M96 446 H132 M52 462 H72', brilho, 3.4, 0.6)}
    </g>
  );
}

/** Copa feita de gomos grandes: uma massa só. */
export const gomos = (p: [number, number, number][], c: string) => <g>{p.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={c} />)}</g>;

/** Árvore grande da moldura: tronco cortado à esquerda e copa por cima da tela. */
export function molduraArvore(c: string, tronco: string, o: { fruta?: string; flor?: string } = {}) {
  const T = tronco;
  const pontos: P[] = [[24, 128], [66, 96], [104, 132], [122, 62], [150, 88], [44, 58], [170, 30], [86, 28]];
  return (
    <g className="lg-balanca" data-tap="arvore">
      {gomos([[-6, 150, 48], [50, 150, 44], [100, 134, 42], [140, 104, 36], [176, 58, 34], [60, 90, 70]], dk(c, 0.22))}
      <path d="M-40 428 C-16 390 -10 320 -14 240 L-24 90 H44 C36 170 36 240 44 318 C50 366 62 400 88 424 C70 416 58 418 46 426 C32 412 18 412 2 428 C-12 418 -26 420 -40 428Z" fill={T} />
      <path d="M24 90 H44 C36 170 36 240 44 318 C50 366 62 400 88 424 C70 416 58 418 46 426 C44 400 24 360 20 300 C16 220 18 150 24 90Z" fill={dk(T, 0.16)} />
      <path d="M36 222 C62 206 84 178 94 140 L108 144 C100 188 74 222 40 246Z" fill={dk(T, 0.08)} />
      {risco('M0 190 C-4 230 -2 260 2 292 M10 236 C8 262 10 280 12 300 M-6 330 C-4 352 -8 370 -14 384', dk(T, 0.2), 4)}
      <path d="M2 178 a9 13 0 1 0 0.1 0Z" fill={dk(T, 0.28)} />
      {gomos([[-14, 118, 46], [34, 122, 42], [82, 108, 40], [124, 82, 36], [160, 40, 36], [186, 6, 34], [40, 60, 78], [110, 30, 66]], c)}
      {gomos([[-6, 76, 36], [40, 66, 34], [84, 50, 32], [122, 22, 32], [20, 20, 60]], lt(c, 0.13))}
      <path d="M20 118 q9 9 18 0 M64 104 q9 9 18 0 M104 82 q9 9 18 0 M136 48 q8 8 16 0 M-2 90 q8 8 16 0" stroke={dk(c, 0.14)} strokeWidth="4" fill="none" strokeLinecap="round" />
      {o.fruta && pontos.slice(0, 7).map(([x, y]) => <g key={x}>{risco(`M${x} ${y - 10} q1 -5 4 -7`, dk(T, 0.2), 2.4)}{bola(x, y, 9.5, o.fruta!)}{bola(x + 2.6, y + 2, 7, dk(o.fruta!, 0.08))}{bola(x - 1, y - 1, 7.4, o.fruta!)}{bola(x - 3.4, y - 3.6, 2.4, '#FFFFFF', 2.4, 0.7)}</g>)}
      {o.flor && varios(26, (i) => florzona(-14 + acaso(i) * 196, 4 + acaso(i + 40) * 132 * (1 - acaso(i) * 0.5), 4.4 + (i % 3) * 1.6, i % 3 ? o.flor! : '#FFFFFF'))}
    </g>
  );
}

/** Flor chapada de cinco pétalas, vista de cima. */
export const florzona = (x: number, y: number, r: number, c: string, miolo = '#FFD45E') => <g>{varios(5, (i) => bola(x + Math.cos((i * 72 - 90) * 0.01745) * r * 0.78, y + Math.sin((i * 72 - 90) * 0.01745) * r * 0.7, r * 0.62, c))}{bola(x, y, r * 0.4, miolo)}</g>;
/** Flor no chão, com folhinhas e sombra. */
export const florChao = (x: number, y: number, c: string, folha: string, s = 1) => <g data-tap="flor">{bola(x, y + 7 * s, 15 * s, dk(folha, 0.06), 4.4 * s, 0.45)}<path d={`M${x} ${y + 6 * s} C${x - 16 * s} ${y + 6 * s} ${x - 19 * s} ${y - 3 * s} ${x - 17 * s} ${y - 6 * s} C${x - 9 * s} ${y - 6 * s} ${x - 2 * s} ${y - 2 * s} ${x} ${y + 6 * s} C${x + 2 * s} ${y - 2 * s} ${x + 9 * s} ${y - 6 * s} ${x + 17 * s} ${y - 6 * s} C${x + 19 * s} ${y - 3 * s} ${x + 16 * s} ${y + 6 * s} ${x} ${y + 6 * s}Z`} fill={folha} />{florzona(x, y - 4 * s, 9.6 * s, c)}</g>;
/** Tufo de grama de três gominhos. */
export const tufoQ = (x: number, y: number, c: string, s = 1) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M-24 0 C-27 -10 -18 -15 -12 -11 C-13 -22 -4 -27 1 -25 C8 -23 10 -16 9 -11 C16 -15 25 -9 22 0Z" fill={c} />;
/** Arbusto redondo, com luz em cima e sombra embaixo. */
export const arbusto = (x: number, y: number, s: number, c: string, flor?: string) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="arvore">
    <path d="M-56 0 C-66 -20 -52 -38 -36 -36 C-34 -58 -4 -66 10 -48 C28 -56 48 -40 44 -22 C60 -20 64 -6 58 0Z" fill={c} />
    <path d="M58 0 C64 -6 60 -20 44 -22 C46 -30 43 -38 37 -43 C40 -26 30 -16 20 -14 C4 -8 -30 -4 -56 0Z" fill={dk(c, 0.12)} />
    <path d="M-34 -30 C-30 -46 -10 -54 2 -46 C-6 -46 -20 -40 -22 -28 C-26 -32 -30 -32 -34 -30Z" fill={lt(c, 0.2)} />
    {flor && ([[-38, -16], [-14, -30], [12, -34], [34, -16], [-6, -12], [16, -12]] as P[]).map(([a, b], i) => <g key={i}>{florzona(a, b, 6.4, i % 3 === 1 ? '#FFFFFF' : flor)}</g>)}
  </g>
);
/** Pedra grande, com topo claro. */
export const pedrona = (x: number, y: number, s: number, c: string) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-30 0 C-36 -14 -26 -30 -10 -32 C6 -36 24 -28 30 -12 C33 -4 32 0 30 0Z" fill={c} />
    <path d="M30 0 C32 0 33 -4 30 -12 C25 -25 14 -32 2 -33 C14 -24 12 -8 0 0Z" fill={dk(c, 0.14)} />
    <path d="M-24 -16 C-20 -26 -12 -29 -4 -29 C-12 -24 -16 -20 -18 -13Z" fill={lt(c, 0.3)} />
  </g>
);
/** Pilha de toras. */
export const lenha = (x: number, y: number, s: number, c = '#C58550') => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {([[0, 0], [23, 0], [46, 0], [11.5, -19], [34.5, -19], [23, -38]] as P[]).map(([a, b], i) => <g key={i}>{ret(a, b - 22, 70, 22, dk(c, i % 2 ? 0.2 : 0.26), 11)}{risco(`M${a + 26} ${b - 14} h18 M${a + 34} ${b - 8} h22`, dk(c, 0.36), 2)}{bola(a, b - 11, 11, lt(c, 0.36))}{bola(a, b - 11, 8.4, lt(c, 0.5))}<circle cx={a} cy={b - 11} r="4.8" fill="none" stroke={c} strokeWidth="1.8" /></g>)}
  </g>
);

/** Plaquinha com osso (a marca das nossas casas). */
export const placa = (x: number, y: number, c = '#F6CE8A', s = 1) => <g transform={`translate(${x} ${y}) scale(${s})`}>{ret(-23, -11, 46, 24, dk(c, 0.22), 6)}{ret(-23, -13, 46, 24, c, 6)}{osso(0, -1, 1.35, '#FFFFFF')}</g>;

const arco = (cx: number, y: number, cy: number, k: number) => {
  const h = Math.sqrt(Math.max(0, k * k - (y - cy) ** 2));
  return `M${(cx - h).toFixed(1)} ${y} A${k} ${k} 0 1 1 ${(cx + h).toFixed(1)} ${y}Z`;
};
/** Portona redonda, com a espessura da parede à mostra. */
export function portaR(id: string, x: number, y: number, r: number, c: string, m: string, o: { placa?: string; sem?: boolean } = {}) {
  const cy = y - r * 0.8;
  return (
    <g data-tap="casa">
      <path d={arco(x, y, cy, r + 15)} fill={m} />
      <path d={arco(x, y, cy, r + 15)} fill={dk(m, 0.16)} clipPath={`url(#${id}m)`} />
      <clipPath id={`${id}m`}><rect x={x + r * 0.3} y={0} width={r * 2} height={y} /></clipPath>
      <path d={arco(x, y, cy, r + 1)} fill={dk(m, 0.4)} />
      <clipPath id={`${id}p`}><path d={arco(x, y, cy, r + 1)} /></clipPath>
      <g clipPath={`url(#${id}p)`}>
        <circle cx={x + 6} cy={cy + 2} r={r} fill={c} />
        {[-0.6, 0.1].map((u) => <path key={u} d={`M${x + 6 + u * r} ${cy - r} h${r * 0.34} V${y + 2} h${-r * 0.34}Z`} fill={lt(c, 0.16)} />)}
        <path d={`M${x + 6 - r * 0.26} ${cy - r} V${y} M${x + 6 + r * 0.1} ${cy - r} V${y} M${x + 6 + r * 0.44} ${cy - r} V${y} M${x + 6 - r * 0.6} ${cy - r} V${y}`} stroke={dk(c, 0.13)} strokeWidth="2.4" />
        <path d={`M${x + 6 - r} ${cy + 2} a${r} ${r} 0 0 1 ${r} ${-r} a${r * 1.02} ${r * 1.02} 0 0 0 ${-r * 0.9} ${r}Z`} fill="#FFFFFF" opacity="0.25" />
      </g>
      {bola(x - r * 0.52, cy + r * 0.24, 6.6, dk('#F2B33D', 0.14))}{bola(x - r * 0.52, cy + r * 0.24 - 1.6, 6.2, '#F9CB5C')}
      {!o.sem && placa(x + 8, cy - r * 0.28, o.placa, r / 46)}
    </g>
  );
}
/** Porta em arco (mais alta que larga), com espessura e janelinha. x = meio. */
export function portaA(id: string, x: number, y: number, w: number, h: number, c: string, m: string, o: { placa?: string | false; olho?: string } = {}) {
  const F = (k: number, cor: string, dx = 0) => <path d={`M${x - w / 2 - k + dx} ${y} V${y - h + w / 2} A${w / 2 + k} ${w / 2 + k} 0 0 1 ${x + w / 2 + k + dx} ${y - h + w / 2} V${y}Z`} fill={cor} />;
  return (
    <g data-tap="casa">
      {F(10, m)}{F(1, dk(m, 0.42))}
      <clipPath id={`${id}a`}>{F(1, '#000')}</clipPath>
      <g clipPath={`url(#${id}a)`}>
        {F(0, c, 5)}
        {[-0.25, 0.25].map((u) => ret(x + 5 + u * w - w * 0.125, y - h, w * 0.25, h, lt(c, 0.13)))}
        <path d={`M${x + 5 - w * 0.25} ${y} V${y - h} M${x + 5} ${y} V${y - h} M${x + 5 + w * 0.25} ${y} V${y - h}`} stroke={dk(c, 0.14)} strokeWidth="2" />
      </g>
      {o.olho && <>{bola(x + 4, y - h * 0.68, w * 0.2, m)}{bola(x + 4, y - h * 0.68, w * 0.14, o.olho)}</>}
      {bola(x - w * 0.26, y - h * 0.36, 5, dk('#F2B33D', 0.14))}{bola(x - w * 0.26, y - h * 0.36 - 1.2, 4.6, '#F9CB5C')}
      {o.placa !== false && placa(x, y - h - 21, o.placa || undefined, 0.86)}
    </g>
  );
}

/** Janela grande, com moldura grossa; acende de noite. x,y = meio. */
export function janQ(t: Cena, x: number, y: number, w: number, h: number, o: { c?: string; v?: string; f?: 'redonda' | 'arco'; flor?: string } = {}) {
  const m = o.c ?? '#FFFFFF';
  const v = o.v ?? '#8CCBE4';
  const [X, Y] = [x - w / 2, y - h / 2];
  const F = (k: number, cor: string, op?: number) =>
    o.f === 'redonda' ? bola(x, y, w / 2 - k, cor, h / 2 - k, op) : o.f === 'arco' ? <path d={`M${X + k} ${Y + h - k} V${Y + w / 2} A${w / 2 - k} ${w / 2 - k} 0 0 1 ${X + w - k} ${Y + w / 2} V${Y + h - k}Z`} fill={cor} opacity={op} /> : ret(X + k, Y + k, w - 2 * k, h - 2 * k, cor, k ? 2 : 4, op);
  const grade = <path d={`M${x} ${Y + 4} V${Y + h - 4} M${X + 4} ${y} H${X + w - 4}`} stroke={m} strokeWidth="3.4" />;
  if (t.night) t.luzes.push(<g key={t.luzes.length}>{F(5, '#FFDF8C')}<g opacity="0.6">{grade}</g></g>);
  return (
    <g>
      {F(0, dk(m, 0.18))}<g transform="translate(-1.5 -1.5)">{F(0, m)}</g>{F(5, dk(v, 0.22))}<g transform="translate(1.6 1.6)">{F(6, v)}</g>
      <path d={`M${x - w * 0.24} ${y + h * 0.18} L${x + w * 0.06} ${y - h * 0.26}`} stroke="#FFFFFF" strokeWidth={w * 0.09} strokeLinecap="round" opacity="0.45" />
      {grade}
      {o.flor && <g data-tap="flor">{varios(Math.ceil(w / 8), (i) => bola(X + 3 + i * 8.6, Y + h - 1 - (i % 2) * 3, 6.4, i % 2 ? '#6FAE62' : '#5E9A54'))}{varios(Math.ceil(w / 9), (i) => florzona(X + 4 + i * 9.4, Y + h - 4 - (i % 2) * 3, 4.2, i % 2 ? '#FFFFFF' : o.flor!))}{ret(X - 5, Y + h + 2, w + 10, 11, '#B97A4E', 3)}{ret(X - 5, Y + h + 2, w + 10, 4, '#D0925F', 2)}</g>}
    </g>
  );
}

/** Luminária pendurada ou lampião; acende de noite. */
export function lampiao(t: Cena, x: number, y: number, c = '#5D4A44', s = 1) {
  if (t.night) t.luzes.push(<g key={t.luzes.length}>{bola(x, y + 10 * s, 46 * s, '#FFE08A', 46 * s, 0.13)}{bola(x, y + 10 * s, 26 * s, '#FFE08A', 26 * s, 0.24)}{ret(x - 7 * s, y + 2 * s, 14 * s, 17 * s, '#FFF1B8', 4)}</g>);
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{risco('M0 -12 V0', c, 2.6)}<path d="M-10 2 L-5 -5 H5 L10 2Z" fill={c} />{ret(-8, 1, 16, 19, '#FFE9A8', 4)}{ret(1, 1, 7, 19, '#F9D67C', 3)}{ret(-10, 18, 20, 4.4, c, 2)}{risco('M-8 1 V20 M8 1 V20', c, 1.8)}</g>;
}
/** Poste alto. */
export function posteQ(t: Cena, x: number, y: number, h: number, c: string) {
  return <g>{ret(x - 9, y - 9, 18, 10, dk(c, 0.12), 3)}{ret(x - 3, y - h, 6, h, c, 3)}{ret(x, y - h, 3, h, dk(c, 0.14), 1)}{lampiao(t, x, y - h - 20, c, 1.35)}</g>;
}
/** Nuvenzinha de base reta, maior. */
export const nuvemQ = (x: number, y: number, s: number, c = '#FFFFFF', o = 0.92) => <g className="cloud-drift"><path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill={c} d="M-46 0 C-58 0 -60 -15 -47 -17 C-47 -32 -28 -37 -20 -28 C-12 -45 14 -45 20 -27 C32 -33 44 -25 42 -15 C56 -15 56 0 45 0Z" /></g>;
/** Colinas do fundo. */
export const colina = (p: P[], c: string) => <path d={`${curva(p, false)}L${p[p.length - 1][0]} 420 L${p[0][0]} 420Z`} fill={c} />;
