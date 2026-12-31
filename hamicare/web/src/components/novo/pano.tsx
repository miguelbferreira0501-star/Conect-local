// O pano do ateliê: molde, golas, estampas e receitas que as roupas usam (as peças ficam em atelier.tsx e luxo.tsx).
import { type ReactNode } from 'react';
import { mix } from '../room/kit';

export const W = '#FFFFFF';
export const OURO = '#F6C453';
export const claridade = (c: string) => (0.21 * parseInt(c.slice(1, 3), 16) + 0.72 * parseInt(c.slice(3, 5), 16) + 0.07 * parseInt(c.slice(5, 7), 16)) / 255;
/** Um tom vizinho para barras, bolsos e golas: mais escuro nas cores claras, mais claro nas bem escuras. */
export const tom = (c: string, t = 0.13) => (claridade(c) < 0.26 ? mix(c, W, t * 0.95) : mix(c, '#3A2350', t));
export const cl = (c: string, t = 0.4) => mix(c, W, t);

export type Tons = { a: string; b: string; ae: string; be: string; al: string };
export type Corpo = 'blusa' | 'curta' | 'longa' | 'vestido' | 'regata' | 'nada';
export type Baixo = 'short' | 'calca' | 'saia' | 'tule' | 'cauda';
export type Padrao = 'listras' | 'xadrez' | 'bolas' | 'estrelas' | 'flores' | 'nuvens' | 'patos' | 'escamas';
export interface Manga { c: string; punho?: string; /** Fio claro no meio do punho. */ fio?: string; longa?: boolean; padrao?: [Padrao, string, string?]; arte?: ReactNode }
export interface Peca {
  corpo: Corpo;
  /** Cor do tecido do tronco. */
  cor: (t: Tons) => string;
  padrao?: (t: Tons) => [Padrao, string, string?];
  /** Desenho da frente, recortado na silhueta. */
  arte?: (t: Tons) => ReactNode;
  /** Gola, laço, alças: por cima, sem recorte. */
  gola?: (t: Tons) => ReactNode;
  manga?: (t: Tons) => Manga;
  baixo?: Baixo;
  corBaixo?: (t: Tons) => string;
  arteBaixo?: (t: Tons) => ReactNode;
  /** Atrás do corpo (capa, capuz caído). */
  atras?: (t: Tons) => ReactNode;
  /** Barra de baixo em outro tom. */
  barra?: (t: Tons) => string;
  /** Quadro da miniatura [centro na vertical, lado], quando a peça passa do tamanho comum. */
  foto?: [number, number];
}

// ---------------------------------------------------------------- molde
// A peça é o próprio corpo do Lumbi "pintado" até a barra, com um fio de pano por cima do pelo: não existe folga.
// Só a saia, o casaco comprido e o tule descem soltos, e sempre começam na cintura dele.
export const BARRA_Y: Record<Exclude<Corpo, 'nada'>, [number, number]> = { blusa: [159, 167.4], curta: [150, 159], longa: [159, 167.4], vestido: [136, 145], regata: [159, 167.4] };
export const barraD = (c: Exclude<Corpo, 'nada'>, sobe = 0) => { const [a, b] = BARRA_Y[c]; return `Q100 ${2 * b - a - sobe} 40 ${a - sobe}`; };
/** Tudo acima da barra. */
export const acima = (c: Exclude<Corpo, 'nada'>) => `M40 80H160V${BARRA_Y[c][0]}${barraD(c)}Z`;
export const SAIA: Partial<Record<Corpo | Baixo, string>> = {
  vestido: 'M58.2 134Q100 143 141.8 134C145 146 150.6 160 157 173.4Q158.6 177.2 154.4 178.4Q100 190 45.6 178.4Q41.4 177.2 43 173.4C49.4 160 55 146 58.2 134Z',
  longa: 'M52 149H148L150.4 176Q150.8 179.4 147.6 179.8Q100 187.4 52.4 179.8Q49.2 179.4 49.6 176Z',
  saia: 'M54 146Q100 155 146 146C149 157 152 167 156 175Q157.4 178.6 153.4 179.4Q100 189.4 46.6 179.4Q42.6 178.6 44 175C48 167 51 157 54 146Z',
};
export const BARRA: Record<Exclude<Corpo, 'nada'>, string> = {
  blusa: `M160 ${BARRA_Y.blusa[0]}${barraD('blusa')}`,
  curta: `M160 ${BARRA_Y.curta[0]}${barraD('curta')}`,
  longa: 'M44 175.4Q100 184.4 156 175.4',
  vestido: 'M36 174Q100 187.6 164 174',
  regata: `M160 ${BARRA_Y.regata[0]}${barraD('regata')}`,
};
/** Manga curta e comprida: até onde vão no braço. */
export const MANGA = { curta: 0.56, longa: 0.8 } as const;

// ---------------------------------------------------------------- desenhinhos
export const estrela = (x: number, y: number, r: number) =>
  `M${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r * 0.5 : r; return `${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`; }).join('L')}Z`;
export const Estrela = ({ x, y, r, c }: { x: number; y: number; r: number; c: string }) => <path d={estrela(x, y, r)} fill={c} stroke={c} strokeWidth={r * 0.28} strokeLinejoin="round" />;
export const coracao = (x: number, y: number, s: number) => `M${x} ${y + 0.8 * s} C${x - 1.5 * s} ${y - 0.2 * s} ${x - 0.9 * s} ${y - 1.2 * s} ${x} ${y - 0.4 * s} C${x + 0.9 * s} ${y - 1.2 * s} ${x + 1.5 * s} ${y - 0.2 * s} ${x} ${y + 0.8 * s}Z`;
export const Osso = ({ x, y, s = 1, c, r = 0 }: { x: number; y: number; s?: number; c: string; r?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill={c}><rect x="-9" y="-3" width="18" height="6" rx="2" />{[-9, 9].map((k) => [-3.4, 3.4].map((j) => <circle key={`${k}${j}`} cx={k} cy={j} r="4.2" />))}</g>
);
export const Pata = ({ x, y, s = 1, c }: { x: number; y: number; s?: number; c: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}><path d="M0 -1C5 -1 8 4 6.4 7.4C5 10 2 8.6 0 8.6C-2 8.6 -5 10 -6.4 7.4C-8 4 -5 -1 0 -1Z" /><ellipse cx="-7.4" cy="-1.6" rx="2.6" ry="3.3" /><ellipse cx="-2.8" cy="-6" rx="2.6" ry="3.5" /><ellipse cx="2.8" cy="-6" rx="2.6" ry="3.5" /><ellipse cx="7.4" cy="-1.6" rx="2.6" ry="3.3" /></g>
);
export const Flor = ({ x, y, r, c, m = OURO }: { x: number; y: number; r: number; c: string; m?: string }) => (
  <g>{[0, 1, 2, 3, 4].map((i) => { const a = (i * 72 - 90) * (Math.PI / 180); return <circle key={i} cx={x + Math.cos(a) * r * 0.72} cy={y + Math.sin(a) * r * 0.72} r={r * 0.56} fill={c} />; })}<circle cx={x} cy={y} r={r * 0.42} fill={m} /></g>
);
/** Laço liso: duas asas gordinhas, as pontas e o nó num tom vizinho. */
export const Laco = ({ x, y, s = 1, c, pontas = true }: { x: number; y: number; s?: number; c: string; pontas?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {pontas && <path d="M-2 1 L-9 17 L-3.4 15.6 L0 19 L0 2 L0 19 L3.4 15.6 L9 17 L2 1Z" fill={tom(c, 0.12)} />}
    <path d="M0 0C-5 -8 -15 -10 -17 -7.4C-18.6 -4 -18.6 4 -17 7.4C-15 10 -5 8 0 0C5 8 15 10 17 7.4C18.6 4 18.6 -4 17 -7.4C15 -10 5 -8 0 0Z" fill={c} />
    <rect x="-4.4" y="-4.8" width="8.8" height="9.6" rx="3.6" fill={tom(c, 0.17)} />
  </g>
);
export const Botoes = ({ x = 100, y = 122, n = 3, d = 13, c, r = 2.3 }: { x?: number; y?: number; n?: number; d?: number; c: string; r?: number }) => <>{Array.from({ length: n }, (_, i) => <circle key={i} cx={x} cy={y + i * d} r={r} fill={c} />)}</>;
export const Bolso = ({ x, y, w = 15, h = 13, c, aba }: { x: number; y: number; w?: number; h?: number; c: string; aba?: string }) => (
  <g><path d={`M${x} ${y}h${w}v${h - 4}q0 4 -4 4h${-(w - 8)}q-4 0 -4 -4Z`} fill={c} />{aba && <path d={`M${x - 1} ${y}h${w + 2}v3.4q0 1.8 -1.8 1.8h${-(w - 1.6)}q-1.8 0 -1.8 -1.8Z`} fill={aba} />}</g>
);

// ---------------------------------------------------------------- golas
export const GolaRedonda = ({ c, l = 6 }: { c: string; l?: number }) => <path d="M73.4 98.6 Q100 124 126.6 98.6" fill="none" stroke={c} strokeWidth={l} strokeLinecap="round" />;
/** Golinha de camisa: duas pontas. */
export const GolaCamisa = ({ c }: { c: string }) => <path d="M100 110.6 L74 97 Q69.4 98.6 68.6 104 L81.6 122.4 Q83.4 124 85.4 122.4 Z M100 110.6 L126 97 Q130.6 98.6 131.4 104 L118.4 122.4 Q116.6 124 114.6 122.4 Z" fill={c} />;
/** Gola boneca: duas metades redondinhas. */
export const GolaBoneca = ({ c }: { c: string }) => <path d="M100 111 C94 111 76 104 73 97 C64.6 98 62.4 106 64.6 111.6 C68 120.6 83 124.6 92 122 C98 120 100 115 100 111 C100 115 102 120 108 122 C117 124.6 132 120.6 135.4 111.6 C137.6 106 135.4 98 127 97 C124 104 106 111 100 111Z" fill={c} />;
/** Gola boneca com a beirada de ondinhas. */
export const GolaBabado = ({ c }: { c: string }) => <g fill={c}><path d="M73 97 Q100 116 127 97 L136 108 Q100 132 64 108 Z" />{[[66, 109], [74, 115], [83, 119.4], [94, 121.6], [106, 121.6], [117, 119.4], [126, 115], [134, 109]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5.8" />)}</g>;
export const GolaV = ({ c, l = 6 }: { c: string; l?: number }) => <path d="M74 98.6 L100 122 L126 98.6" fill="none" stroke={c} strokeWidth={l} strokeLinecap="round" strokeLinejoin="round" />;
export const GolaAlta = ({ c }: { c: string }) => <path d="M73 97 Q100 108 127 97 L130 107 Q100 120.6 70 107 Z" fill={c} stroke={c} strokeWidth="3" strokeLinejoin="round" />;
/** Capuz caído nas costas: aparece dos dois lados do pescoço, com os cordões. */
export const Capuz = ({ c, fio }: { c: string; fio?: string }) => (
  <g><path d="M72 96 C62 98 60.6 108 67 113.6 C76 121 90 122 100 122 C110 122 124 121 133 113.6 C139.4 108 138 98 128 96 Q100 120 72 96Z" fill={c} />
    {fio && <g><path d="M91 119 V133 M109 119 V131" stroke={fio} strokeWidth="2.6" strokeLinecap="round" /><circle cx="91" cy="134.4" r="2.7" fill={fio} /><circle cx="109" cy="132.4" r="2.7" fill={fio} /></g>}</g>
);
/** Lapelas de paletó/casaco com a camisa aparecendo no V. */
export const Lapela = ({ c, camisa, fundo = 146 }: { c: string; camisa: string; fundo?: number }) => (
  <g><path d={`M76 96 Q100 110 124 96 L${100} ${fundo} Z`} fill={camisa} /><path d={`M76 96 L66 104 L72 118 L79 119 L78 125 L99.6 ${fundo} Q90 118 80 98Z M124 96 L134 104 L128 118 L121 119 L122 125 L100.4 ${fundo} Q110 118 120 98Z`} fill={c} /></g>
);
/** Casaco aberto: a camiseta de dentro numa faixa que abre para baixo. */
export const Aberto = ({ c, x = 11, y = 200 }: { c: string; x?: number; y?: number }) => <path d={`M${100 - x} 96 L${100 - x - 7} ${y} H${100 + x + 7} L${100 + x} 96Z`} fill={c} />;
export const Barrinha = ({ d, c, l = 9 }: { d: string; c: string; l?: number }) => <path d={d} fill="none" stroke={c} strokeWidth={l} />;

// ---------------------------------------------------------------- estampas
export function Estampa({ p: [tipo, c, c2], uid }: { p: [Padrao, string, string?]; uid: string }) {
  const id = `p${uid}`;
  const usa = <rect x="-60" y="-20" width="320" height="260" fill={`url(#${id})`} />;
  const P = ({ w, h, children }: { w: number; h: number; children: ReactNode }) => <><defs><pattern id={id} width={w} height={h} patternUnits="userSpaceOnUse">{children}</pattern></defs>{usa}</>;
  switch (tipo) {
    case 'listras': return <P w={40} h={13}><rect y="4" width="40" height="5.4" fill={c} /></P>;
    case 'xadrez': return <P w={20} h={20}><rect x="3" width="7" height="20" fill={c} opacity="0.55" /><rect y="3" width="20" height="7" fill={c} opacity="0.55" /><rect x="15" width="1.6" height="20" fill={c2 ?? c} /><rect y="15" width="20" height="1.6" fill={c2 ?? c} /></P>;
    case 'bolas': return <P w={20} h={20}><circle cx="5" cy="5" r="2.5" fill={c} /><circle cx="15" cy="15" r="2.5" fill={c} /></P>;
    case 'estrelas': return <P w={30} h={28}><Estrela x={8} y={8} r={4} c={c} /><Estrela x={22} y={21} r={3} c={c2 ?? c} /></P>;
    case 'flores': return <P w={30} h={28}><Flor x={8} y={8} r={5} c={c} m={c2} /><Flor x={23} y={22} r={4} c={c} m={c2} /></P>;
    case 'nuvens': return <P w={36} h={30}><path d="M4 13q-3 -6 4 -6q3 -6 8 -1q6 0 4 7z" fill={c} /><path d="M22 27q-2 -5 3 -5q3 -4 6 0q5 1 3 5z" fill={c2 ?? c} /></P>;
    case 'patos': return <P w={34} h={30}>{[[9, 9], [26, 24]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><path d="M-7 0q3 1 5 -1q-1 -6 4 -6q5 0 4 5q0 6 -6 6q-6 0 -7 -4z" fill="#FFD86B" /><path d="M6 -4l4 1.4l-4 1.6z" fill="#F29A45" /><circle cx="3.2" cy="-4" r=".8" fill="#4A3526" /></g>)}</P>;
    case 'escamas': return <P w={16} h={14}><path d="M0 0a8 7 0 0 0 16 0M-8 7a8 7 0 0 0 16 0M8 7a8 7 0 0 0 16 0" fill={c} opacity="0.5" /></P>;
  }
}

// ---------------------------------------------------------------- receitas prontas
/** Conjuntos que se repetem: a mesma manga da cor da peça, com o punho num tom vizinho. */
export const mg = (c: string, punho?: string, longa?: boolean): Manga => ({ c, punho, longa });
export const moletom = (extra?: (t: Tons) => ReactNode): Peca => ({
  corpo: 'blusa', cor: (t) => t.a, barra: (t) => t.ae, manga: (t) => mg(tom(t.a, 0.06), t.ae, true),
  arte: (t) => <><path d="M80 158 L85 142 Q86 140 88 140 H112 Q114 140 115 142 L120 158Z" fill={t.ae} />{extra?.(t)}</>,
  gola: (t) => <Capuz c={cl(t.a, 0.22)} fio={claridade(t.a) > 0.85 ? '#B9A6EE' : W} />,
});
export const sueter = (motivo: (t: Tons) => ReactNode, gola?: (t: Tons) => string): Peca => ({
  corpo: 'blusa', cor: (t) => t.a, barra: (t) => gola?.(t) ?? t.ae, manga: (t) => mg(tom(t.a, 0.06), gola?.(t) ?? t.ae, true), arte: motivo, gola: (t) => <GolaRedonda c={gola?.(t) ?? t.ae} l={8} />,
});
export const vestido = (o: Partial<Peca>): Peca => ({ corpo: 'vestido', cor: (t) => t.a, manga: (t) => mg(tom(t.a, 0.06)), ...o });
export const faixa = (c: string, y = 140, l = 7) => <path d={`M40 ${y} Q100 ${y + 7} 160 ${y}`} fill="none" stroke={c} strokeWidth={l} />;
export const ondas = (c: string, y = 179, r = 8.6, n = 9, l = 55) => <g fill={c}>{Array.from({ length: n }, (_, i) => { const k = (i / (n - 1)) * 2 - 1; return <circle key={i} cx={100 + k * l} cy={y + 5 - k * k * 5} r={r} />; })}</g>;
export const FITA = '#5B4636';
