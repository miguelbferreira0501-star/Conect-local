// Ateliê do Lumbi: todas as roupas (menos as fantasias de bicho), feitas do mesmo jeito.
// Tudo liso: sem contorno, sem textura e sem sombra borrada. A peça tem a silhueta dela (ombro estreitinho, barra
// que abre, manga curta e larguinha) e o MESMO desenho aparece na loja e no Lumbi, então o que se vê na vitrine é
// exatamente o que ele veste. Em pé a roupa passa um tiquinho do corpo, como roupa de verdade; sentado, dormindo e
// andando ela é recortada no corpo da pose.
// Quadro: o do Lumbi em pé (0–200), pescoço em y≈106, barra da blusa em y≈166, pezinhos em y≈190.
import { useId, type ReactNode } from 'react';
import { mix } from '../room/kit';
import { itemById, type Item } from '../../data/items';
import type { Outfit } from '../../types';
import { CORPO, PERNA_D, PERNA_E, QUADRIL_JUSTO } from '../boneco/forma';
import { modeloChapeu } from './chapeus';
import { REPOUSO, alvo, type Quadro } from '../boneco/motor';
import { DESENHO } from '../boneco/useMotor';

const W = '#FFFFFF';
const OURO = '#F6C453';
const claridade = (c: string) => (0.21 * parseInt(c.slice(1, 3), 16) + 0.72 * parseInt(c.slice(3, 5), 16) + 0.07 * parseInt(c.slice(5, 7), 16)) / 255;
/** Um tom vizinho para barras, bolsos e golas: mais escuro nas cores claras, mais claro nas bem escuras. */
const tom = (c: string, t = 0.13) => (claridade(c) < 0.26 ? mix(c, W, t * 0.95) : mix(c, '#3A2350', t));
const cl = (c: string, t = 0.4) => mix(c, W, t);

type Tons = { a: string; b: string; ae: string; be: string; al: string };
type Corpo = 'blusa' | 'curta' | 'longa' | 'vestido' | 'regata' | 'nada';
type Baixo = 'short' | 'calca' | 'saia' | 'tule' | 'cauda';
type Padrao = 'listras' | 'xadrez' | 'bolas' | 'estrelas' | 'flores' | 'nuvens' | 'patos' | 'escamas';
interface Manga { c: string; punho?: string; longa?: boolean; padrao?: [Padrao, string, string?]; arte?: ReactNode }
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
}

// ---------------------------------------------------------------- molde
// A peça é o próprio corpo do Lumbi "pintado" até a barra, com um fio de pano por cima do pelo: não existe folga.
// Só a saia, o casaco comprido e o tule descem soltos, e sempre começam na cintura dele.
const BARRA_Y: Record<Exclude<Corpo, 'nada'>, [number, number]> = { blusa: [159, 167.4], curta: [150, 159], longa: [159, 167.4], vestido: [136, 145], regata: [159, 167.4] };
const barraD = (c: Exclude<Corpo, 'nada'>, sobe = 0) => { const [a, b] = BARRA_Y[c]; return `Q100 ${2 * b - a - sobe} 40 ${a - sobe}`; };
/** Tudo acima da barra. */
const acima = (c: Exclude<Corpo, 'nada'>) => `M40 80H160V${BARRA_Y[c][0]}${barraD(c)}Z`;
const SAIA: Partial<Record<Corpo | Baixo, string>> = {
  vestido: 'M58.2 134Q100 143 141.8 134C145 146 150.6 160 157 173.4Q158.6 177.2 154.4 178.4Q100 190 45.6 178.4Q41.4 177.2 43 173.4C49.4 160 55 146 58.2 134Z',
  longa: 'M52 149H148L150.4 176Q150.8 179.4 147.6 179.8Q100 187.4 52.4 179.8Q49.2 179.4 49.6 176Z',
  saia: 'M54 146Q100 155 146 146C149 157 152 167 156 175Q157.4 178.6 153.4 179.4Q100 189.4 46.6 179.4Q42.6 178.6 44 175C48 167 51 157 54 146Z',
};
const BARRA: Record<Exclude<Corpo, 'nada'>, string> = {
  blusa: `M160 ${BARRA_Y.blusa[0]}${barraD('blusa')}`,
  curta: `M160 ${BARRA_Y.curta[0]}${barraD('curta')}`,
  longa: 'M44 175.4Q100 184.4 156 175.4',
  vestido: 'M36 174Q100 187.6 164 174',
  regata: `M160 ${BARRA_Y.regata[0]}${barraD('regata')}`,
};
/** Manga curta e comprida: até onde vão no braço. */
const MANGA = { curta: 0.56, longa: 0.8 } as const;

// ---------------------------------------------------------------- desenhinhos
const estrela = (x: number, y: number, r: number) =>
  `M${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r * 0.5 : r; return `${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`; }).join('L')}Z`;
const Estrela = ({ x, y, r, c }: { x: number; y: number; r: number; c: string }) => <path d={estrela(x, y, r)} fill={c} stroke={c} strokeWidth={r * 0.28} strokeLinejoin="round" />;
const coracao = (x: number, y: number, s: number) => `M${x} ${y + 0.8 * s} C${x - 1.5 * s} ${y - 0.2 * s} ${x - 0.9 * s} ${y - 1.2 * s} ${x} ${y - 0.4 * s} C${x + 0.9 * s} ${y - 1.2 * s} ${x + 1.5 * s} ${y - 0.2 * s} ${x} ${y + 0.8 * s}Z`;
const Osso = ({ x, y, s = 1, c, r = 0 }: { x: number; y: number; s?: number; c: string; r?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill={c}><rect x="-9" y="-3" width="18" height="6" rx="2" />{[-9, 9].map((k) => [-3.4, 3.4].map((j) => <circle key={`${k}${j}`} cx={k} cy={j} r="4.2" />))}</g>
);
const Pata = ({ x, y, s = 1, c }: { x: number; y: number; s?: number; c: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}><path d="M0 -1C5 -1 8 4 6.4 7.4C5 10 2 8.6 0 8.6C-2 8.6 -5 10 -6.4 7.4C-8 4 -5 -1 0 -1Z" /><ellipse cx="-7.4" cy="-1.6" rx="2.6" ry="3.3" /><ellipse cx="-2.8" cy="-6" rx="2.6" ry="3.5" /><ellipse cx="2.8" cy="-6" rx="2.6" ry="3.5" /><ellipse cx="7.4" cy="-1.6" rx="2.6" ry="3.3" /></g>
);
const Flor = ({ x, y, r, c, m = OURO }: { x: number; y: number; r: number; c: string; m?: string }) => (
  <g>{[0, 1, 2, 3, 4].map((i) => { const a = (i * 72 - 90) * (Math.PI / 180); return <circle key={i} cx={x + Math.cos(a) * r * 0.72} cy={y + Math.sin(a) * r * 0.72} r={r * 0.56} fill={c} />; })}<circle cx={x} cy={y} r={r * 0.42} fill={m} /></g>
);
/** Laço liso: duas asas gordinhas, as pontas e o nó num tom vizinho. */
const Laco = ({ x, y, s = 1, c, pontas = true }: { x: number; y: number; s?: number; c: string; pontas?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {pontas && <path d="M-2 1 L-9 17 L-3.4 15.6 L0 19 L0 2 L0 19 L3.4 15.6 L9 17 L2 1Z" fill={tom(c, 0.12)} />}
    <path d="M0 0C-5 -8 -15 -10 -17 -7.4C-18.6 -4 -18.6 4 -17 7.4C-15 10 -5 8 0 0C5 8 15 10 17 7.4C18.6 4 18.6 -4 17 -7.4C15 -10 5 -8 0 0Z" fill={c} />
    <rect x="-4.4" y="-4.8" width="8.8" height="9.6" rx="3.6" fill={tom(c, 0.17)} />
  </g>
);
const Botoes = ({ x = 100, y = 122, n = 3, d = 13, c, r = 2.3 }: { x?: number; y?: number; n?: number; d?: number; c: string; r?: number }) => <>{Array.from({ length: n }, (_, i) => <circle key={i} cx={x} cy={y + i * d} r={r} fill={c} />)}</>;
const Bolso = ({ x, y, w = 15, h = 13, c, aba }: { x: number; y: number; w?: number; h?: number; c: string; aba?: string }) => (
  <g><path d={`M${x} ${y}h${w}v${h - 4}q0 4 -4 4h${-(w - 8)}q-4 0 -4 -4Z`} fill={c} />{aba && <path d={`M${x - 1} ${y}h${w + 2}v3.4q0 1.8 -1.8 1.8h${-(w - 1.6)}q-1.8 0 -1.8 -1.8Z`} fill={aba} />}</g>
);

// ---------------------------------------------------------------- golas
const GolaRedonda = ({ c, l = 6 }: { c: string; l?: number }) => <path d="M73.4 98.6 Q100 124 126.6 98.6" fill="none" stroke={c} strokeWidth={l} strokeLinecap="round" />;
/** Golinha de camisa: duas pontas. */
const GolaCamisa = ({ c }: { c: string }) => <path d="M100 110.6 L74 97 Q69.4 98.6 68.6 104 L81.6 122.4 Q83.4 124 85.4 122.4 Z M100 110.6 L126 97 Q130.6 98.6 131.4 104 L118.4 122.4 Q116.6 124 114.6 122.4 Z" fill={c} />;
/** Gola boneca: duas metades redondinhas. */
const GolaBoneca = ({ c }: { c: string }) => <path d="M100 111 C94 111 76 104 73 97 C64.6 98 62.4 106 64.6 111.6 C68 120.6 83 124.6 92 122 C98 120 100 115 100 111 C100 115 102 120 108 122 C117 124.6 132 120.6 135.4 111.6 C137.6 106 135.4 98 127 97 C124 104 106 111 100 111Z" fill={c} />;
/** Gola boneca com a beirada de ondinhas. */
const GolaBabado = ({ c }: { c: string }) => <g fill={c}><path d="M73 97 Q100 116 127 97 L136 108 Q100 132 64 108 Z" />{[[66, 109], [74, 115], [83, 119.4], [94, 121.6], [106, 121.6], [117, 119.4], [126, 115], [134, 109]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5.8" />)}</g>;
const GolaV = ({ c, l = 6 }: { c: string; l?: number }) => <path d="M74 98.6 L100 122 L126 98.6" fill="none" stroke={c} strokeWidth={l} strokeLinecap="round" strokeLinejoin="round" />;
const GolaAlta = ({ c }: { c: string }) => <path d="M73 97 Q100 108 127 97 L130 107 Q100 120.6 70 107 Z" fill={c} stroke={c} strokeWidth="3" strokeLinejoin="round" />;
/** Capuz caído nas costas: aparece dos dois lados do pescoço, com os cordões. */
const Capuz = ({ c, fio }: { c: string; fio?: string }) => (
  <g><path d="M72 96 C62 98 60.6 108 67 113.6 C76 121 90 122 100 122 C110 122 124 121 133 113.6 C139.4 108 138 98 128 96 Q100 120 72 96Z" fill={c} />
    {fio && <g><path d="M91 119 V133 M109 119 V131" stroke={fio} strokeWidth="2.6" strokeLinecap="round" /><circle cx="91" cy="134.4" r="2.7" fill={fio} /><circle cx="109" cy="132.4" r="2.7" fill={fio} /></g>}</g>
);
/** Lapelas de paletó/casaco com a camisa aparecendo no V. */
const Lapela = ({ c, camisa, fundo = 146 }: { c: string; camisa: string; fundo?: number }) => (
  <g><path d={`M76 96 Q100 110 124 96 L${100} ${fundo} Z`} fill={camisa} /><path d={`M76 96 L66 104 L72 118 L79 119 L78 125 L99.6 ${fundo} Q90 118 80 98Z M124 96 L134 104 L128 118 L121 119 L122 125 L100.4 ${fundo} Q110 118 120 98Z`} fill={c} /></g>
);
/** Casaco aberto: a camiseta de dentro numa faixa que abre para baixo. */
const Aberto = ({ c, x = 11, y = 200 }: { c: string; x?: number; y?: number }) => <path d={`M${100 - x} 96 L${100 - x - 7} ${y} H${100 + x + 7} L${100 + x} 96Z`} fill={c} />;
const Barrinha = ({ d, c, l = 9 }: { d: string; c: string; l?: number }) => <path d={d} fill="none" stroke={c} strokeWidth={l} />;

// ---------------------------------------------------------------- estampas
function Estampa({ p: [tipo, c, c2], uid }: { p: [Padrao, string, string?]; uid: string }) {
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
const mg = (c: string, punho?: string, longa?: boolean): Manga => ({ c, punho, longa });
const moletom = (extra?: (t: Tons) => ReactNode): Peca => ({
  corpo: 'blusa', cor: (t) => t.a, barra: (t) => t.ae, manga: (t) => mg(tom(t.a, 0.06), t.ae, true),
  arte: (t) => <><path d="M80 158 L85 142 Q86 140 88 140 H112 Q114 140 115 142 L120 158Z" fill={t.ae} />{extra?.(t)}</>,
  gola: (t) => <Capuz c={cl(t.a, 0.22)} fio={claridade(t.a) > 0.85 ? '#B9A6EE' : W} />,
});
const sueter = (motivo: (t: Tons) => ReactNode, gola?: (t: Tons) => string): Peca => ({
  corpo: 'blusa', cor: (t) => t.a, barra: (t) => gola?.(t) ?? t.ae, manga: (t) => mg(tom(t.a, 0.06), gola?.(t) ?? t.ae, true), arte: motivo, gola: (t) => <GolaRedonda c={gola?.(t) ?? t.ae} l={8} />,
});
const vestido = (o: Partial<Peca>): Peca => ({ corpo: 'vestido', cor: (t) => t.a, manga: (t) => mg(tom(t.a, 0.06)), ...o });
const faixa = (c: string, y = 140, l = 7) => <path d={`M40 ${y} Q100 ${y + 7} 160 ${y}`} fill="none" stroke={c} strokeWidth={l} />;
const ondas = (c: string, y = 179, r = 8.6, n = 9, l = 55) => <g fill={c}>{Array.from({ length: n }, (_, i) => { const k = (i / (n - 1)) * 2 - 1; return <circle key={i} cx={100 + k * l} cy={y + 5 - k * k * 5} r={r} />; })}</g>;
const FITA = '#5B4636';

const camiseta: Peca = { corpo: 'blusa', cor: (t) => t.a, manga: (t) => mg(tom(t.a, 0.06), t.b), arte: (t) => <path d={coracao(100, 138, 10)} fill={claridade(t.a) > 0.9 ? '#FF7FA0' : W} />, gola: (t) => <GolaRedonda c={t.b} /> };
const havaiana = (flor: (t: Tons) => string): Peca => ({ corpo: 'blusa', cor: (t) => t.a, padrao: (t) => ['flores', flor(t), OURO], manga: (t) => ({ c: tom(t.a, 0.06), padrao: ['flores', flor(t), OURO] }), arte: () => <Botoes y={128} n={3} c={W} />, gola: (t) => <GolaCamisa c={cl(t.a, 0.35)} /> });
const pijama = (padrao: Peca['padrao']): Peca => ({ corpo: 'curta', cor: (t) => t.a, padrao, manga: (t) => ({ c: tom(t.a, 0.06), punho: cl(t.a, 0.5), longa: true }), baixo: 'calca', corBaixo: (t) => tom(t.a, 0.05), arte: (t) => <Botoes y={128} n={2} c={cl(t.a, 0.8)} />, gola: (t) => <GolaBoneca c={cl(t.a, 0.55)} /> });
const jardineira = (camisa: (t: Tons) => string, listrada?: boolean): Peca => ({
  corpo: 'curta', cor: camisa, padrao: listrada ? (t) => ['listras', mix(t.a, W, 0.35)] : undefined, manga: (t) => ({ c: tom(camisa(t), 0.06), padrao: listrada ? ['listras', mix(t.a, W, 0.35)] : undefined }), baixo: 'calca', corBaixo: (t) => t.a,
  gola: (t) => (
    <g><path d="M80 126 H120 L124 152 H76Z" fill={t.a} stroke={t.a} strokeWidth="4" strokeLinejoin="round" /><path d="M82 126 L73 102 M118 126 L127 102" stroke={t.a} strokeWidth="7" strokeLinecap="round" />
      <path d="M54.6 150 Q100 158 145.4 150 V164 Q100 170 54.6 164Z" fill={t.a} /><path d="M89 133h22v8q0 5 -5 5h-12q-5 0 -5 -5Z" fill={t.ae} /><Osso x={100} y={139.4} s={0.42} c={cl(t.a, 0.6)} /><circle cx="82" cy="127" r="3" fill={OURO} /><circle cx="118" cy="127" r="3" fill={OURO} /></g>
  ),
});
const quimono = (flores: boolean): Peca => ({
  corpo: 'longa', cor: (t) => t.a, padrao: flores ? (t) => ['flores', cl(t.a, 0.72), t.b] : undefined, manga: (t) => ({ c: tom(t.a, 0.06), punho: flores ? t.b : cl(t.a, 0.7), longa: true, padrao: flores ? ['flores', cl(t.a, 0.72), t.b] : undefined }),
  arte: (t) => <><path d="M108 116 L88 200" stroke={t.ae} strokeWidth="3" /><path d="M40 138 H160 V154 Q100 160 40 154Z" fill={flores ? t.b : t.ae} /><path d="M40 145 Q100 151 160 145" fill="none" stroke={cl(t.a, 0.7)} strokeWidth="2.6" /></>,
  gola: (t) => <g fill="none" strokeLinecap="round"><path d="M74 99 L97 121" stroke={cl(t.a, 0.75)} strokeWidth="8" /><path d="M126 99 L90 135" stroke={flores ? t.b : cl(t.a, 0.75)} strokeWidth="8" /></g>,
});
const astronauta: Peca = {
  corpo: 'curta', cor: (t) => t.a, manga: (t) => ({ c: tom(t.a, 0.05), punho: t.b, longa: true }), baixo: 'calca', corBaixo: (t) => tom(t.a, 0.05),
  arteBaixo: (t) => <path d="M40 178 H160" stroke={t.b} strokeWidth="6" />,
  arte: (t) => <><rect x="82" y="127" width="36" height="22" rx="6" fill={t.b} /><circle cx="91" cy="135" r="3.4" fill="#FF7F8E" /><circle cx="101" cy="135" r="3.4" fill={OURO} /><rect x="88" y="141.4" width="24" height="3.6" rx="1.8" fill={W} opacity=".85" /><Estrela x={111} y={135} r={3.4} c={W} /></>,
  gola: (t) => <g><path d="M70 101 Q100 123 130 101" fill="none" stroke={tom(t.a, 0.16)} strokeWidth="11" strokeLinecap="round" /><path d="M70 100 Q100 121 130 100" fill="none" stroke={t.b} strokeWidth="4" strokeLinecap="round" /></g>,
};
const avental = (padrao: Peca['padrao'] | undefined, frente: (t: Tons) => ReactNode): Peca => ({
  corpo: 'nada', cor: (t) => t.a, padrao,
  gola: (t) => <g><path d="M83 124 L75 100 M117 124 L125 100" stroke={t.b === W ? t.ae : t.b} strokeWidth="5.6" strokeLinecap="round" />{frente(t)}<path d="M53 142.5Q64 141.3 76 140.5L75.4 146Q63 146.8 51.2 148.2ZM147 142.5Q136 141.3 124 140.5L124.6 146Q137 146.8 148.8 148.2Z" fill={t.b === W ? t.ae : t.b} /></g>,
});
/** Avental: o peitilho e a saia que dá a volta no corpo, no contorno do quadril (nada da barriga aparece dos lados). */
const PEITILHO = 'M83 120H117Q120 120 121 123L124 140.6Q136 141.4 147 142.6C149 146.8 150 151 150 155.6C150 164.4 147.4 169.6 146 177.6Q100 186.4 54 177.6C52.6 169.6 50 164.4 50 155.6C50 151 51 146.8 53 142.6Q64 141.4 76 140.6L79 123Q80 120 83 120Z';
const colete = (camisa: (t: Tons) => string, frente: (t: Tons) => ReactNode, calca?: (t: Tons) => string, manga?: (t: Tons) => Manga, padrao?: Peca['padrao']): Peca => ({
  corpo: calca ? 'curta' : 'blusa', cor: camisa, manga: manga ?? ((t) => mg(tom(camisa(t), 0.06))), padrao, baixo: calca ? 'calca' : undefined, corBaixo: calca,
  arte: (t) => <><path d="M40 90 H84 L98 134 L96 200 H40Z M160 90 H116 L102 134 L104 200 H160Z" fill={t.a} /><path d="M96.6 134 H103.4 V200 H96.6Z" fill={t.ae} />{frente(t)}</>,
  gola: (t) => <GolaCamisa c={claridade(camisa(t)) > 0.9 ? W : cl(camisa(t), 0.5)} />,
});
const capa = (borda: (t: Tons) => ReactNode): Peca => ({ corpo: 'nada', cor: (t) => t.a, atras: (t) => <path d="M70 100 C56 116 40 152 33 180 Q32 184 36 185 Q100 197 164 185 Q168 184 167 180 C160 152 144 116 130 100Z" fill={t.a} />, gola: borda });
const sereia = (concha: (t: Tons) => string, cauda: (t: Tons) => string): Peca => ({
  corpo: 'nada', cor: cauda, padrao: (t) => ['escamas', tom(cauda(t), 0.2)], baixo: 'cauda', corBaixo: cauda,
  gola: (t) => <g>{[84, 116].map((x) => <g key={x}><path d={`M${x} 133 C${x - 15} 131 ${x - 17} 116 ${x - 8} 112 Q${x} 107 ${x + 8} 112 C${x + 17} 116 ${x + 15} 131 ${x} 133Z`} fill={concha(t)} /><path d={`M${x} 130 L${x - 7} 117 M${x} 130 V114.6 M${x} 130 L${x + 7} 117`} stroke={tom(concha(t), 0.16)} strokeWidth="2.4" strokeLinecap="round" /></g>)}<path d="M94 120 H106" stroke={concha(t)} strokeWidth="4" />{[76, 84, 92, 100, 108, 116, 124].map((x, i) => <circle key={x} cx={x} cy={[103.6, 107.6, 110, 110.8, 110, 107.6, 103.6][i]} r="2.6" fill="#FFF6E4" />)}</g>,
});
const tutu = (o: Partial<Peca>): Peca => ({ corpo: 'nada', cor: (t) => t.a, baixo: 'tule', corBaixo: (t) => t.a, gola: (t) => <path d="M57 143 Q100 152 143 143 L143.6 151 Q100 160 56.4 151Z" fill={t.b} />, ...o });
const princesa: Peca = vestido({
  cor: (t) => cl(t.b, 0.82), manga: (t) => ({ c: cl(t.b, 0.62), punho: t.b }), arteBaixo: undefined,
  arte: (t) => <><path d="M30 200 L58 142 Q100 150 142 142 L170 200Z" fill={t.b} /><path d="M100 146 L76 200 H124Z" fill={cl(t.b, 0.82)} />{[[100, 160], [94, 175], [107, 177]].map(([x, y]) => <path key={y} d={coracao(x, y, 3.4)} fill={t.b} />)}{faixa(tom(t.b, 0.14), 141)}</>,
  gola: (t) => <><GolaBabado c={W} /><Laco x={100} y={117} s={0.62} c={t.b} /></>, barra: (t) => cl(t.b, 0.55),
});
const babado: Peca = vestido({ arte: (t) => <>{ondas(cl(t.a, 0.5))}<path d="M30 168 Q100 180 170 168 V150 H30Z" fill={t.a} />{ondas(cl(t.a, 0.25), 163, 7.6)}<path d="M36 140 L46 158 Q100 170 154 158 L164 140Z" fill={t.a} />{faixa(cl(t.a, 0.72), 140, 5)}<Botoes y={128} n={1} c={W} /></>, gola: (t) => <><GolaBabado c={cl(t.a, 0.72)} /><Laco x={100} y={141} s={0.6} c={tom(t.a, 0.1)} /></> });

// ---------------------------------------------------------------- o guarda-roupa
/** Por peça (id) ou por modelo (base). O id ganha do modelo. */
const PECAS: Record<string, Peca> = {
  moletom: moletom((t) => <Pata x={100} y={148} s={0.62} c={cl(t.a, 0.5)} />),
  'moletom-urso': moletom((t) => <path d={coracao(100, 149, 7.4)} fill={cl(t.a, 0.62)} />),
  'moletom-assombrado': moletom((t) => <g><path d="M88 153 V138 a12 12 0 0 1 24 0 V153 l-4 -3.4 l-4 3.4 l-4 -3.4 l-4 3.4 l-4 -3.4z" fill={W} /><circle cx="96" cy="138" r="2" fill={t.a} /><circle cx="104" cy="138" r="2" fill={t.a} /><circle cx="92.6" cy="142" r="1.8" fill={t.b} /><circle cx="107.4" cy="142" r="1.8" fill={t.b} /></g>),
  regata: { corpo: 'regata', cor: (t) => t.a, arte: (t) => <><path d="M50 118 H64 L58 200 H40Z M150 118 H136 L142 200 H160Z" fill={t.b} /><Pata x={100} y={138} s={1.35} c={W} /></>, gola: (t) => <path d="M73 98.4 Q100 128 127 98.4" fill="none" stroke={t.b} strokeWidth="6" strokeLinecap="round" /> },
  tutu: tutu({}),
  'n-bailarina': tutu({ corpo: 'regata', baixo: 'tule', cor: (t) => t.a, corBaixo: (t) => cl(t.a, 0.2), gola: (t) => <><path d="M54 150 Q100 159 146 150 L146.6 158 Q100 167 53.4 158Z" fill={tom(t.a, 0.12)} /><Laco x={100} y={156} s={0.62} c={t.b} pontas={false} /><GolaRedonda c={cl(t.a, 0.6)} l={5} />{[90, 100, 110].map((x) => <circle key={x} cx={x} cy={x === 100 ? 132 : 129} r="2" fill={cl(t.a, 0.8)} />)}</> }),
  capa: capa((t) => <g><path d="M72 100 Q100 124 128 100" fill="none" stroke={t.ae} strokeWidth="9" strokeLinecap="round" /><circle cx="100" cy="114" r="8" fill={OURO} /><Osso x={100} y={114} s={0.42} c={W} /></g>),
  'manto-real': capa((t) => <g><path d="M68 98 Q100 122 132 98 L138 112 Q100 138 62 112Z" fill={W} stroke={W} strokeWidth="4" strokeLinejoin="round" />{[[74, 109], [86, 116], [114, 116], [126, 109]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="1.8" ry="3" fill={FITA} />)}<circle cx="100" cy="122" r="7.4" fill={t.b} /><path d={coracao(100, 122, 3.6)} fill={t.a} /></g>),
  pijama: pijama((t) => ['estrelas', '#FFE27A', cl(t.a, 0.5)]),
  'pijama-nuvem': pijama((t) => ['nuvens', W, cl(t.a, 0.5)]),
  'pijama-patos': pijama(() => ['patos', W]),
  'n-pijama': pijama((t) => ['nuvens', W, cl(t.a, 0.5)]),
  camiseta,
  listrada: { corpo: 'blusa', cor: () => W, padrao: (t) => ['listras', t.a], manga: (t) => ({ c: '#F6F3FA', punho: t.a, padrao: ['listras', t.a] }), arte: (t) => <Bolso x={108} y={124} w={15} h={14} c={t.a} />, gola: (t) => <GolaRedonda c={t.a} /> },
  vestido: vestido({ padrao: (t) => ['bolas', cl(t.a, 0.65)], arte: (t) => <>{faixa(t.b)}</>, gola: (t) => <><GolaBoneca c={W} /><Laco x={100} y={143} s={0.62} c={t.b} /></>, barra: (t) => t.b }),
  'vestido-flores': vestido({ padrao: (t) => ['flores', t.b, OURO], gola: () => <GolaBoneca c={W} />, arte: (t) => faixa(t.ae) }),
  'vestido-amor': vestido({ arte: (t) => <>{[[78, 158], [100, 164], [122, 158], [66, 174], [89, 178], [111, 178], [134, 174]].map(([x, y]) => <path key={x} d={coracao(x, y, 4.6)} fill={t.b} />)}{faixa(W)}</>, gola: (t) => <><GolaBoneca c={W} /><path d={coracao(100, 124, 6)} fill={t.ae} /></> }),
  jaqueta: { corpo: 'blusa', cor: (t) => t.a, barra: (t) => t.ae, manga: (t) => mg(tom(t.a, 0.06), t.ae, true), arte: (t) => <><Aberto c="#FFF6E8" x={9} /><Pata x={100} y={142} s={0.85} c={cl(t.a, 0.25)} /><Bolso x={65} y={142} w={14} h={12} c={t.ae} /><Bolso x={121} y={142} w={14} h={12} c={t.ae} /></>, gola: (t) => <GolaCamisa c={t.ae} /> },
  'jaqueta-college': { corpo: 'blusa', cor: (t) => t.a, barra: (t) => t.b, manga: (t) => mg(t.b, t.ae, true), arte: (t) => <><path d="M100 100 V200" stroke={t.ae} strokeWidth="2.6" /><Botoes y={126} n={3} c={t.b} /><Osso x={122} y={130} s={0.62} c={t.b} r={-14} /><path d="M66 146 l12 5 M134 146 l-12 5" stroke={t.b} strokeWidth="4" strokeLinecap="round" /></>, gola: (t) => <GolaRedonda c={t.b} l={9} /> },
  'jaqueta-rock': { corpo: 'blusa', cor: (t) => t.a, barra: (t) => t.ae, manga: (t) => mg(tom(t.a, 0.09), t.ae, true), arte: (t) => <><Aberto c={W} x={9} /><path d="M103 124 L95 138 H102 L98 152 L109 135 H102 L107 124Z" fill="#F0525F" /><path d="M66 130 l14 -4 M66 146 l14 4 M134 146 l-14 4" stroke={t.b} strokeWidth="2.8" strokeLinecap="round" /></>, gola: (t) => <><GolaCamisa c={t.ae} /><circle cx="75" cy="111" r="1.8" fill={t.b} /><circle cx="125" cy="111" r="1.8" fill={t.b} /></> },
  'jaqueta-neon': { corpo: 'blusa', cor: (t) => t.a, barra: (t) => t.b, manga: (t) => ({ c: tom(t.a, 0.08), punho: t.b, longa: true }), arte: (t) => <><path d="M40 130 L100 146 L160 130 V140 L100 156 L40 140Z" fill={t.b} /><path d="M100 100 V200" stroke={cl(t.a, 0.6)} strokeWidth="3" /></>, gola: (t) => <GolaAlta c={t.ae} /> },
  'casaco-neve': { corpo: 'blusa', cor: (t) => t.a, manga: (t) => ({ c: tom(t.a, 0.06), punho: W, longa: true }), arte: (t) => <><path d="M40 126 Q100 136 160 126 M40 144 Q100 154 160 144" fill="none" stroke={t.ae} strokeWidth="3" /><path d="M100 100 V200" stroke={W} strokeWidth="4" /></>, barra: () => W, gola: () => <GolaBabado c={W} /> },
  'capa-chuva': { corpo: 'longa', cor: (t) => t.a, manga: (t) => mg(tom(t.a, 0.06), t.ae, true), arte: (t) => <><path d="M100 104 V200" stroke={t.ae} strokeWidth="2.8" /><Botoes x={107} y={130} n={3} d={14} c={W} r={3} /><Bolso x={66} y={152} w={18} h={13} c={t.ae} /><Bolso x={120} y={152} w={18} h={13} c={t.ae} /></>, gola: (t) => <Capuz c={cl(t.a, 0.28)} /> },
  kimono: quimono(false),
  'n-kimono': quimono(true),
  florida: havaiana((t) => cl(t.a, 0.75)),
  'camisa-praia': havaiana((t) => t.b),
  jardineira: jardineira(() => W, true),
  'n-jardineira': jardineira((t) => t.b),
  futebol: { corpo: 'curta', cor: (t) => t.a, manga: (t) => mg(tom(t.a, 0.05), t.b), baixo: 'short', corBaixo: () => '#3D6FD8', arteBaixo: () => <path d="M59.4 140C56.6 148 56 156 58 166L60.4 190M140.6 140C143.4 148 144 156 142 166L139.6 190" fill="none" stroke={W} strokeWidth="4" />, arte: (t) => <><path d="M73.6 112C71 124 62.6 131 59.4 140C57.4 146 56.6 150 56.4 156M126.4 112C129 124 137.4 131 140.6 140C142.6 146 143.4 150 143.6 156" fill="none" stroke={t.b} strokeWidth="4" /><path d="M92 129 L97 126 V146 M104.6 126.4 h7 v19.6 h-7z" fill="none" stroke={t.b} strokeWidth="4.6" strokeLinejoin="round" strokeLinecap="round" /></>, gola: (t) => <GolaV c={t.b} /> },
  abelha: { corpo: 'blusa', cor: (t) => t.a, manga: (t) => mg(t.a, t.b), arte: (t) => <path d="M40 122 Q100 132 160 122 M40 142 Q100 152 160 142 M40 162 Q100 172 160 162" fill="none" stroke={t.b} strokeWidth="9" />, gola: () => <GolaBabado c="#FFF6DC" /> },
  avental: avental(undefined, (t) => <g><path d={PEITILHO} fill={t.a} /><Bolso x={84} y={148} w={32} h={17} c={t.b} /><path d={coracao(100, 133, 5)} fill={t.b} /></g>),
  'avental-doce': avental(undefined, (t) => <g><path d={PEITILHO} fill={t.a} />{ondas(t.b, 172, 5, 11, 43)}<path d="M94 136 h12 l-2 9 h-8z" fill={FITA} /><path d="M92 136 a8 8 0 0 1 16 0z" fill={t.b} /><circle cx="100" cy="127" r="2.6" fill="#F0525F" /><Bolso x={86} y={152} w={28} h={13} c={t.ae} /></g>),
  'avental-costura': avental(undefined, (t) => <g><path d={PEITILHO} fill={t.a} /><Bolso x={66} y={152} w={22} h={15} c={t.ae} /><Bolso x={112} y={152} w={22} h={15} c={t.ae} /><path d="M74 102 Q76 126 88 146 M126 102 Q126 122 118 138" fill="none" stroke={t.b} strokeWidth="6.6" strokeLinecap="round" /><path d="M77 116l5 -1M80 126l5 -2M84 135l5 -3M126 114l-5 -1M124 124l-5 -2" stroke={FITA} strokeWidth="1.8" strokeLinecap="round" /></g>),
  'avental-vendinha': avental(undefined, (t) => <g><path d={PEITILHO} fill={W} /><path d="M83 120 h6 v60 l-6 -.6z M97 120h6v61h-6z M111 120h6l-0 59.4l-6 .8z M66 143 l5 -1 v37 l-6 -1z M129 142 l5 1 l2 35 l-7 1z" fill={t.a} /><Bolso x={85} y={149} w={30} h={17} c={W} /><path d={coracao(100, 157, 5)} fill={t.a} /></g>),
  smoking: { corpo: 'curta', cor: (t) => t.a, manga: (t) => mg(tom(t.a, 0.08), W, true), baixo: 'calca', corBaixo: (t) => tom(t.a, 0.06), arte: (t) => <><Botoes y={150} n={1} c={cl(t.a, 0.4)} /><path d="M118 131 l9 -2 l-1 5 l-8 1z" fill={W} /></>, gola: (t) => <><Lapela c={tom(t.a, 0.16)} camisa={t.b} /><Botoes y={126} n={2} d={9} c={t.a} r={1.8} /><Laco x={100} y={114} s={0.62} c="#E8505F" pontas={false} /></> },
  astronauta,
  'traje-estelar': { ...astronauta, padrao: (t) => ['estrelas', cl(t.b, 0.45), '#FFE27A'] },
  princesa: vestido({ manga: (t) => ({ c: cl(t.a, 0.4), punho: t.b }), arte: (t) => <><path d="M30 200 L58 142 Q100 150 142 142 L170 200Z" fill={cl(t.a, 0.35)} /><path d="M100 146 L72 200 H128Z" fill={t.a} />{[[84, 164], [116, 164], [68, 172], [132, 172]].map(([x, y]) => <Estrela key={x} x={x} y={y} r={3.4} c={t.b} />)}{faixa(t.b, 141, 5)}</>, gola: (t) => <><GolaBoneca c={W} /><circle cx="100" cy="117" r="4.6" fill={t.b} /></>, barra: (t) => t.b }),
  'n-princesa': princesa,
  sueter: sueter((t) => <><path d="M40 130 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8" fill="none" stroke={t.b} strokeWidth="4" strokeLinejoin="round" />{[64, 82, 100, 118, 136].map((x) => <Estrela key={x} x={x} y={146} r={4} c={t.b} />)}</>),
  'sueter-trancas': sueter((t) => <g fill="none" stroke={t.b} strokeWidth="4" strokeLinecap="round">{[76, 100, 124].map((x) => <path key={x} d={`M${x - 4} 116 q9 6 0 12 q-9 6 0 12 q9 6 0 12 M${x + 4} 116 q-9 6 0 12 q9 6 0 12 q-9 6 0 12`} />)}</g>),
  'cardiga-perolas': { corpo: 'blusa', cor: (t) => t.a, barra: (t) => t.ae, manga: (t) => mg(tom(t.a, 0.06), t.ae, true), arte: (t) => <><Aberto c="#FFF8F0" x={7} /><path d="M92 96 L85 200 M108 96 L115 200" stroke={t.ae} strokeWidth="5" />{[128, 141, 154].map((y) => <circle key={y} cx={111 + (y - 128) * 0.07} cy={y} r="2.7" fill="#FFF8F0" />)}{[[70, 128], [77, 143], [66, 153], [132, 130], [126, 147], [135, 155]].map(([x, y]) => <Flor key={x} x={x} y={y} r={4} c={t.b} />)}</>, gola: () => <g>{[74, 82, 91, 100, 109, 118, 126].map((x, i) => <circle key={x} cx={x} cy={[101, 107, 111, 112.6, 111, 107, 101][i]} r="4" fill="#FFF8F0" />)}</g> },
  abobora: { corpo: 'longa', cor: (t) => t.a, manga: (t) => mg(tom(t.a, 0.08), t.b), arte: (t) => <><path d="M82 104 Q66 140 80 190 H64 Q52 140 72 100Z M118 104 Q134 140 120 190 H136 Q148 140 128 100Z" fill={t.ae} /><path d="M80 138 l7 -10 l7 10z M106 138 l7 -10 l7 10z M80 150 q20 14 40 0 l-6 3 l-4 -3 l-5 5 l-5 -4 l-5 4 l-5 -5 l-4 3z" fill="#5A3524" /></>, gola: (t) => <path d="M70 98 Q100 112 130 98 L140 110 L124 112 L120 124 L108 115 L100 128 L92 115 L80 124 L76 112 L60 110Z" fill={t.b} stroke={t.b} strokeWidth="3" strokeLinejoin="round" /> },
  xadrez: { corpo: 'curta', cor: (t) => t.a, padrao: (t) => ['xadrez', cl(t.a, 0.6), '#FFE27A'], manga: (t) => ({ c: tom(t.a, 0.06), punho: W, padrao: ['xadrez', cl(t.a, 0.6), '#FFE27A'] }), baixo: 'calca', corBaixo: () => '#5E7FB8', arteBaixo: () => <><path d="M66 166 h15 v13 h-15z" fill="#F6C453" /><path d="M66 166 h15 v13 h-15z" fill="none" stroke={W} strokeWidth="1.8" strokeDasharray="3 2.6" /></>, arte: () => <Botoes y={130} n={2} c={W} />, gola: (t) => <><GolaCamisa c={cl(t.a, 0.75)} /><path d="M84 106 Q100 118 116 106 L100 130Z" fill="#4DA772" stroke="#4DA772" strokeWidth="3" strokeLinejoin="round" /></> },
  'manto-mago': { corpo: 'longa', cor: (t) => t.a, padrao: (t) => ['estrelas', t.b, cl(t.a, 0.35)], barra: (t) => t.b, manga: (t) => ({ c: tom(t.a, 0.08), punho: t.b, longa: true }), arte: (t) => <><path d="M40 143 Q100 151 160 143" fill="none" stroke={t.b} strokeWidth="5" /><path d="M100 148 q-6 9 -4 20 M104 148 q5 8 6 16" fill="none" stroke={t.b} strokeWidth="4" strokeLinecap="round" /></>, gola: (t) => <><GolaAlta c={cl(t.a, 0.18)} /><path d="M107 121 a8 8 0 1 1 -9 -9 a6.4 6.4 0 0 0 9 9z" fill={t.b} /></> },
  sereia: sereia(() => cl('#FF9FC2', 0.1), (t) => t.a),
  'n-sereia': sereia((t) => t.b, (t) => t.a),
  'arco-iris': vestido({ cor: () => '#FFF6FA', manga: () => ({ c: '#FFE3EC', punho: '#FF9DB4' }), arte: () => <><g fill="none" strokeWidth="9">{['#FF9DB4', '#FFC48A', '#FFE58F', '#A9DFA6', '#9CCDF3', '#C3AEF2'].map((c, i) => <path key={c} d={`M20 ${184 - i * 7.6} Q100 ${198 - i * 7.6} 180 ${184 - i * 7.6}`} stroke={c} />)}</g><path d={coracao(100, 130, 6)} fill="#FF9DB4" /></>, gola: () => <GolaBoneca c="#C3AEF2" /> }),
  babado,
  'n-babado': babado,
  estrelado: vestido({ padrao: (t) => ['estrelas', t.b, cl(t.a, 0.4)], arte: (t) => <>{ondas(tom(t.a, 0.1))}{faixa(t.b, 140, 5)}</>, gola: (t) => <><path d="M72 99 Q100 122 128 99" fill="none" stroke={t.b} strokeWidth="5" strokeLinecap="round" /><Estrela x={100} y={117} r={6.4} c={t.b} /></> }),
  'colete-obra': colete(() => '#FFF6E8', () => <path d="M40 140 H93 V148 H40Z M107 140 H160 V148 H107Z" fill="#FFF1A8" />, () => '#5E7FB8'),
  'colete-explorador': colete((t) => cl(t.b, 0.72), (t) => <><Bolso x={66} y={122} w={15} h={12} c={cl(t.a, 0.28)} aba={t.ae} /><Bolso x={119} y={122} w={15} h={12} c={cl(t.a, 0.28)} aba={t.ae} /><Bolso x={63} y={143} w={21} h={15} c={cl(t.a, 0.28)} aba={t.ae} /><Bolso x={116} y={143} w={21} h={15} c={cl(t.a, 0.28)} aba={t.ae} /></>, undefined, (t) => ({ c: cl(t.b, 0.66), padrao: ['xadrez', cl(t.b, 0.3)] }), (t) => ['xadrez', cl(t.b, 0.3)]),
  dolma: { corpo: 'blusa', cor: (t) => t.a, manga: (t) => mg(tom(t.a, 0.05), t.b, true), arte: (t) => <><path d="M112 106 L118 200" stroke={tom(t.a, 0.1)} strokeWidth="2.6" />{[126, 139, 152].map((y) => <g key={y}><circle cx="91" cy={y} r="2.8" fill={t.b} /><circle cx="107" cy={y} r="2.8" fill={t.b} /></g>)}</>, gola: (t) => <GolaAlta c={tom(t.a, 0.08)} /> },
  'jaleco-chef': { corpo: 'blusa', cor: (t) => t.a, manga: (t) => mg(tom(t.a, 0.05), t.b, true), arte: () => <>{[136, 148].map((y) => <g key={y}><circle cx="91" cy={y} r="2.8" fill={FITA} /><circle cx="109" cy={y} r="2.8" fill={FITA} /></g>)}</>, gola: (t) => <g><path d="M70 100 Q100 124 130 100 L128 110 Q100 132 72 110Z" fill={t.b} stroke={t.b} strokeWidth="4" strokeLinejoin="round" /><path d="M98 118 L90 136 L99 132 L104 138 L104 119Z" fill={t.be} /></g> },
  'casaco-capitao': { corpo: 'longa', cor: (t) => t.a, manga: (t) => ({ c: tom(t.a, 0.07), punho: t.b, longa: true, arte: undefined }), barra: (t) => t.b, arte: (t) => <>{[134, 148, 162].map((y) => <g key={y}><circle cx="89" cy={y} r="3.4" fill={t.b} /><circle cx="111" cy={y} r="3.4" fill={t.b} /></g>)}</>, gola: (t) => <><Lapela c={tom(t.a, 0.16)} camisa={W} fundo={130} /><path d="M58 106 Q64 99 74 99 L74 106 Q66 107 61 113Z M142 106 Q136 99 126 99 L126 106 Q134 107 139 113Z" fill={t.b} stroke={t.b} strokeWidth="3" strokeLinejoin="round" /></> },
  marinheiro: { corpo: 'curta', cor: (t) => t.a, manga: (t) => mg(tom(t.a, 0.04), t.b), baixo: 'short', corBaixo: (t) => t.b, arte: (t) => <path d="M40 150 Q100 158 160 150" fill="none" stroke={t.b} strokeWidth="3.4" />, gola: (t) => <g><path d="M72 96 L100 122 L128 96 Q138 99 140 108 L134 124 L110 124 L100 130 L90 124 L66 124 L60 108 Q62 99 72 96Z" fill={t.b} stroke={t.b} strokeWidth="3" strokeLinejoin="round" /><path d="M66 107 L70 119 L91 119 L100 125.4 L109 119 L130 119 L134 107" fill="none" stroke={W} strokeWidth="2.4" strokeLinejoin="round" /><Laco x={100} y={129} s={0.66} c="#E8606A" /></g> },
  'blusa-jardim': { corpo: 'blusa', cor: (t) => t.a, manga: (t) => mg(tom(t.a, 0.06), W), arte: (t) => <><path d="M72 160 V146 M88 160 V141 M104 160 V147 M120 160 V140 M134 160 V148" stroke={tom(t.a, 0.24)} strokeWidth="2.6" /><Flor x={72} y={144} r={6} c={t.b} /><Flor x={88} y={138} r={7} c={W} /><Flor x={104} y={145} r={6} c={t.b} /><Flor x={120} y={137} r={7} c="#FFE58F" m="#F29A45" /><Flor x={134} y={146} r={5.6} c={W} /></>, barra: (t) => tom(t.a, 0.18), gola: () => <GolaBabado c={W} /> },
  'n-moletom': moletom(),
  'n-sueter': sueter((t) => <Osso x={100} y={138} s={1.35} c={t.b} />, (t) => t.b),
  'n-sueter-coracao': sueter((t) => <><path d={coracao(100, 137, 13)} fill={t.b} /><path d={coracao(74, 128, 4)} fill={cl(t.b, 0.35)} /><path d={coracao(127, 150, 4)} fill={cl(t.b, 0.35)} /></>),
  'n-sueter-natal': sueter((t) => <g><path d="M100 118 l11 14 h-5 l9 12 h-6 l8 11 h-34 l8 -11 h-6 l9 -12 h-5z" fill={t.b === W ? W : cl(t.b, 0.05)} stroke={t.b} strokeWidth="2.4" strokeLinejoin="round" /><Estrela x={100} y={118} r={5} c={OURO} /><circle cx="96" cy="136" r="2" fill="#FFE27A" /><circle cx="105" cy="146" r="2" fill="#FFB3C4" /><circle cx="93" cy="149" r="2" fill={OURO} /></g>, () => '#FFF4E4'),
  'n-sueter-floco': sueter((t) => <><g transform="translate(100 137)" stroke={t.b} strokeWidth="3.4" strokeLinecap="round">{[0, 60, 120].map((r) => <path key={r} transform={`rotate(${r})`} d="M0 -14 V14 M-4 -10 L0 -6 L4 -10 M-4 10 L0 6 L4 10" fill="none" />)}</g>{[[70, 128], [130, 128], [72, 152], [128, 152]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.6" fill={cl(t.a, 0.6)} />)}</>, (t) => t.b),
  'n-listrada': { corpo: 'curta', cor: (t) => t.a, padrao: (t) => ['listras', t.b], manga: (t) => ({ c: '#F6F3FA', punho: t.b, padrao: ['listras', t.b] }), baixo: 'short', corBaixo: (t) => t.b, gola: (t) => <GolaRedonda c={t.b} />, arteBaixo: () => <path d="M95 160 q-3 8 -6 10 M105 160 q3 6 5 9" fill="none" stroke={W} strokeWidth="2.6" strokeLinecap="round" /> },
  'n-polo': { corpo: 'curta', cor: (t) => t.a, manga: (t) => mg(tom(t.a, 0.06), t.b), baixo: 'short', corBaixo: (t) => t.b, arte: (t) => <><path d="M95 108 H105 V132 Q105 135 102 135 H98 Q95 135 95 132Z" fill={cl(t.a, 0.35)} /><Botoes y={122} n={2} d={8} c={t.b} r={1.9} /><Osso x={124} y={128} s={0.42} c={t.b} r={-12} /></>, gola: (t) => <GolaCamisa c={t.b} /> },
  'n-colete': { ...colete((t) => t.b, (t) => <><Botoes y={140} n={2} d={10} c={OURO} r={2} /><path d="M66 146 l13 4 M134 146 l-13 4" stroke={t.ae} strokeWidth="4" strokeLinecap="round" /></>, (t) => tom(t.a, 0.1)), gola: () => <><GolaCamisa c={W} /><Laco x={100} y={114} s={0.62} c="#E8606A" pontas={false} /></> },
  'n-capa-chuva': { corpo: 'longa', cor: (t) => t.a, manga: (t) => mg(tom(t.a, 0.06), t.ae, true), arte: (t) => <><path d="M100 104 V200" stroke={t.ae} strokeWidth="2.8" />{[132, 148, 164].map((y) => <g key={y}><Osso x={100} y={y} s={0.42} c={t.b} /></g>)}<path d="M64 156 l16 4 M136 156 l-16 4" stroke={t.ae} strokeWidth="5" strokeLinecap="round" /></>, gola: (t) => <Capuz c={cl(t.a, 0.28)} /> },
  'n-jaqueta': { corpo: 'curta', cor: (t) => t.a, barra: (t) => t.b, manga: (t) => mg(tom(t.a, 0.06), t.b, true), baixo: 'calca', corBaixo: (t) => t.b, arte: (t) => <><path d="M100 100 V200" stroke={cl(t.a, 0.7)} strokeWidth="3" /><path d="M126 118 l-7 12 h5 l-2 10 l8 -13 h-5 z" fill={OURO} stroke={OURO} strokeWidth="1.6" strokeLinejoin="round" /></>, gola: (t) => <GolaAlta c={t.b} /> },
  'n-vestido': vestido({ arte: (t) => <>{[[78, 160], [122, 160], [100, 168], [62, 174], [138, 174]].map(([x, y]) => <Estrela key={x} x={x} y={y} r={4.4} c={t.b} />)}{faixa(t.b, 140, 5)}</>, gola: (t) => <><GolaBoneca c={t.b} /><Laco x={100} y={118} s={0.58} c={t.ae} /></> }),
  'n-noel-roupa': { corpo: 'curta', cor: (t) => t.a, manga: (t) => mg(tom(t.a, 0.06), t.b, true), baixo: 'calca', corBaixo: (t) => t.a, arteBaixo: (t) => <path d="M40 184 H160" stroke={t.b} strokeWidth="9" />, barra: (t) => t.b, arte: (t) => <><path d="M100 104 V144" stroke={t.b} strokeWidth="7" /><path d="M40 137 Q100 144 160 137 V146 Q100 153 40 146Z" fill="#4A3B40" /><rect x="91" y="137" width="18" height="13" rx="3.4" fill={OURO} /><rect x="95.6" y="141" width="8.8" height="5.4" rx="1.4" fill="#4A3B40" /></>, gola: (t) => <GolaBabado c={t.b} /> },
  'n-salopete': { corpo: 'curta', cor: () => W, manga: () => ({ c: '#F4F1F8' }), baixo: 'saia', corBaixo: (t) => t.a, arteBaixo: (t) => <path d="M74 150 L68 190 M91 150 L89 190 M109 150 L111 190 M126 150 L132 190" stroke={t.ae} strokeWidth="3" />,
    gola: (t) => <g><path d="M80 128 H120 L124 150 H76Z" fill={t.a} stroke={t.a} strokeWidth="4" strokeLinejoin="round" /><path d="M56.6 147 Q100 156 143.4 147 L145 159 Q100 168 55 159Z" fill={t.a} /><path d="M82 128 L73 104 M118 128 L127 104" stroke={t.a} strokeWidth="7" strokeLinecap="round" /><path d={coracao(100, 140, 5.4)} fill={cl(t.a, 0.65)} /><path d="M73 98 Q100 116 127 98 L129 107 Q100 126 71 107Z" fill={t.b} stroke={t.b} strokeWidth="3" strokeLinejoin="round" /><path d="M99 114 L91 130 L99 127 L103 132 L104 115Z" fill={t.be} /></g> },
  'n-gala': vestido({ corpo: 'vestido', arte: (t) => <><path d="M100 140 C84 158 70 172 40 184 V200 H160 V184 C130 172 116 158 100 140Z" fill={tom(t.a, 0.1)} />{ondas(cl(t.b, 0.25), 182, 6, 11)}{[[84, 170], [100, 164], [116, 170], [72, 178], [128, 178]].map(([x, y]) => <path key={x} d={`M${x} ${y - 4} Q${x} ${y} ${x + 4} ${y} Q${x} ${y} ${x} ${y + 4} Q${x} ${y} ${x - 4} ${y} Q${x} ${y} ${x} ${y - 4}Z`} fill={cl(t.b, 0.3)} />)}{faixa(t.b)}</>, gola: (t) => <><path d="M70 99 Q100 126 130 99" fill="none" stroke={tom(t.a, 0.12)} strokeWidth="9" strokeLinecap="round" />{[76, 84, 92, 100, 108, 116, 124].map((x, i) => <circle key={x} cx={x} cy={[103.4, 108, 111, 112, 111, 108, 103.4][i]} r="2.9" fill="#FFF6E4" />)}<Laco x={112} y={143} s={0.66} c={t.b} /></> }),
  // ------- coleção Ateliê: modelos novos
  'a-cardiga-xadrez': { corpo: 'curta', cor: (t) => t.a, barra: (t) => t.ae, manga: (t) => mg(tom(t.a, 0.06), t.ae, true), baixo: 'saia', corBaixo: (t) => t.b, arteBaixo: (t) => <><path d="M66 146 L56 190 M84 146 L80 190 M100 146 V190 M116 146 L120 190 M134 146 L144 190" stroke={cl(t.b, 0.4)} strokeWidth="4" /><path d="M40 164 Q100 172 160 164 M40 174 Q100 183 160 174" fill="none" stroke={cl(t.b, 0.55)} strokeWidth="2.6" /></>, arte: (t) => <><path d="M82 96 L100 134 L118 96Z" fill="#FFF8EE" /><path d="M100 134 V200" stroke={t.ae} strokeWidth="3" /><Botoes x={106} y={140} n={2} d={9} c="#FFF8EE" /><Bolso x={64} y={138} w={16} h={12} c={t.ae} /><Bolso x={120} y={138} w={16} h={12} c={t.ae} /></>, gola: (t) => <><path d="M74 98 L100 135 L126 98" fill="none" stroke={t.ae} strokeWidth="6.6" strokeLinecap="round" strokeLinejoin="round" /><Laco x={100} y={114} s={0.6} c={t.b} /></> },
  'a-uniforme': { corpo: 'curta', cor: (t) => t.a, manga: (t) => mg(tom(t.a, 0.06), W), baixo: 'short', corBaixo: (t) => t.b, arte: (t) => <><path d="M100 110 V200" stroke={t.ae} strokeWidth="2.4" /><Botoes x={100} y={130} n={2} d={13} c={W} /><path d="M66 134 h17 v6 q0 4 -4 4 h-9 q-4 0 -4 -4z" fill={W} /><rect x="117" y="133" width="18" height="10" rx="2.6" fill={W} /><Osso x={126} y={138} s={0.36} c={t.b} /></>, gola: (t) => <><GolaBabado c={W} /><Laco x={100} y={117} s={0.66} c={t.b} /></> },
  'a-jaqueta-orelhinha': { corpo: 'blusa', cor: (t) => t.a, barra: (t) => t.ae, manga: (t) => mg(t.b, t.ae, true), arte: (t) => <><path d="M100 118 V200" stroke={t.ae} strokeWidth="2.6" /><Botoes y={132} n={3} d={11} c={t.b} /><path d={coracao(125, 135, 6)} fill={t.b} /><path d="M64 146 l14 5" stroke={t.b} strokeWidth="4.6" strokeLinecap="round" /></>, gola: (t) => <Capuz c={cl(t.a, 0.2)} fio={t.b} /> },
  'a-colete-laco': { ...colete(() => '#FFF3DC', (t) => <><Botoes y={140} n={2} d={10} c={OURO} r={2.2} /><path d="M64 142 l15 4 M136 142 l-15 4" stroke={t.ae} strokeWidth="4.6" strokeLinecap="round" /></>, (t) => t.b), baixo: 'short', gola: () => <><GolaCamisa c="#FFF9EC" /><Laco x={100} y={114} s={0.72} c="#E8606A" pontas={false} /></> },
  'a-camiseta-lumbi': { corpo: 'blusa', cor: (t) => t.a, manga: (t) => mg(t.b, tom(t.b, 0.14)), arte: () => <Flor x={100} y={139} r={13} c={W} />, gola: (t) => <GolaRedonda c={t.b} /> },
  'a-vestido-jardineira': { corpo: 'vestido', cor: (t) => t.a, padrao: (t) => ['xadrez', cl(t.a, 0.45)], manga: () => ({ c: '#FFF9F0', punho: '#F3E4D2' }), arte: () => <path d="M56 90 H82 L78 124 H122 L118 90 H144 V126 L141 134 Q100 142 59 134 L56 126Z" fill="#FFF9F0" />, gola: (t) => <><path d="M80 126 H120 L122 142 Q100 147 78 142Z" fill={t.a} stroke={t.a} strokeWidth="4" strokeLinejoin="round" /><path d="M82 126 L74 103 M118 126 L126 103" stroke={t.a} strokeWidth="7" strokeLinecap="round" /><path d="M59 135 Q100 144 141 135 L141.6 143 Q100 152 58.4 143Z" fill={t.b} /><Flor x={100} y={132} r={6} c={W} /><GolaBoneca c="#FFF9F0" /></> },
};

const PADRAO_COR: Record<string, [string, string]> = { moletom: ['#8FA8E8', '#6F86CC'], regata: ['#FF6F91', '#E2557F'], tutu: ['#FFB3CF', '#FF7FA8'], capa: ['#E8505F', '#B8324A'], pijama: ['#4C5CA6', '#FFE27A'], smoking: ['#3A3440', '#FFFFFF'] };
export interface PecaUsada { p: Peca; t: Tons; chave: string }
/** A peça do ateliê que o Lumbi está vestindo (null para fantasias de bicho e sem roupa). */
export function pecaOf(id: string | null | undefined): PecaUsada | null {
  if (!id) return null;
  const it = itemById(id);
  // chapéu e roupa podem ter o mesmo nome de modelo (marinheiro): aqui é só roupa
  if (it && it.kind !== 'roupa') return null;
  const base = it?.base ?? id;
  const chave = PECAS[id] ? id : base;
  const p = PECAS[chave];
  if (!p) return null;
  const [d1, d2] = PADRAO_COR[base] ?? ['#7EC8E3', W];
  const a = it?.c1 ?? d1, b = it?.c2 ?? d2;
  return { p, chave, t: { a, b, ae: tom(a), be: tom(b), al: cl(a) } };
}

// ---------------------------------------------------------------- vestir
const Tule = ({ c, uid }: { c: string; uid: string }) => (
  <g key={uid}>
    {[[cl(c, 0.5), 66, 176, 9.4, 9], [cl(c, 0.22), 58, 168, 8.6, 8], [c, 49, 160, 7.8, 7]].map(([cor, w, y, r, n], i) => {
      const L = w as number, Y = y as number, R = r as number, N = n as number;
      return <g key={i} fill={cor as string}><path d={`M55.8 145 Q100 154 144.2 145 L${100 + L} ${Y} Q100 ${Y + 12} ${100 - L} ${Y}Z`} />{Array.from({ length: N + 1 }, (_, j) => { const k = (j / N) * 2 - 1; return <circle key={j} cx={100 + k * (L - 3)} cy={Y + 5 - k * k * 5} r={R} />; })}</g>;
    })}
  </g>
);
const CAUDA = 'M57.4 139 Q100 149 142.6 139 C146 148 148.6 156 146 164 Q143 171 137 174 Q149 178 158 190 Q159.4 193.4 155 193 Q126 188 100 193.6 Q74 188 45 193 Q40.6 193.4 42 190 Q51 178 63 174 Q57 171 54 164 C51.4 156 54 148 57.4 139Z';

/** O que fica atrás do corpo: capa. */
export function PecaAtras({ u }: { u: PecaUsada }) {
  return u.p.atras ? <>{u.p.atras(u.t)}</> : null;
}
/** A parte de baixo que veste as perninhas (cada uma anda com o seu pé). */
export function PecaPernas({ u, uid, q }: { u: PecaUsada; uid: string; q: Quadro }) {
  const { p, t } = u;
  if (p.baixo !== 'calca' && p.baixo !== 'short') return null;
  const cb = p.corBaixo?.(t) ?? t.b;
  const ate = p.baixo === 'short' ? 178 : 185.4;
  return (
    <>
      <clipPath id={`pl${uid}`}><path d={`M40 150H160V${ate}Q121 ${ate + 3.4} 100 ${ate}Q79 ${ate + 3.4} 40 ${ate}Z`} /></clipPath>
      {([['pe', PERNA_E], ['pd', PERNA_D]] as const).map(([k, d]) => (
        <g key={k} data-m={k} transform={DESENHO[k](q)}>
          <clipPath id={`${k}${uid}`}><path d={d} /></clipPath>
          <g clipPath={`url(#pl${uid})`}>
            <path d={d} fill={cb} stroke={cb} strokeWidth="1.6" />
            {p.arteBaixo && <g clipPath={`url(#${k}${uid})`}>{p.arteBaixo(t)}</g>}
          </g>
        </g>
      ))}
    </>
  );
}
/** Tronco e quadril (as mangas vão com os bracinhos e as pernas da calça com as perninhas). */
export function PecaCorpo({ u, uid, senta, curta }: { u: PecaUsada; uid: string; senta?: boolean; curta?: boolean }) {
  const { p, t } = u;
  // com um short por baixo a blusa sobe um pouco, para ele aparecer
  const c = p.corpo === 'nada' ? null : curta && (p.corpo === 'blusa' || p.corpo === 'regata') ? 'curta' : p.corpo;
  const cb = p.corBaixo?.(t) ?? t.b;
  const calca = p.baixo === 'calca' || p.baixo === 'short';
  const solta = c === 'vestido' || c === 'longa' ? SAIA[c]! : null;
  const cor = p.cor(t);
  const pano = (
    <>
      {p.padrao && <Estampa p={p.padrao(t)} uid={`t${uid}`} />}
      {p.arte?.(t)}
      {p.barra && c && <Barrinha d={BARRA[c]} c={p.barra(t)} l={c === 'vestido' ? 8 : 9} />}
    </>
  );
  return (
    <g transform={senta && solta ? 'translate(0 -3)' : undefined}>
      <defs>
        <clipPath id={`co${uid}`}><path d={CORPO} /></clipPath>
        {calca && <clipPath id={`qj${uid}`}><path d={`${QUADRIL_JUSTO} M54 170H146V178.4H54Z`} /></clipPath>}
        {c && <clipPath id={`k${uid}`}><path d={acima(c)} /></clipPath>}
        {solta && <clipPath id={`so${uid}`}><path d={solta} /></clipPath>}
        {p.baixo === 'saia' && <clipPath id={`j${uid}`}><path d={SAIA.saia} /></clipPath>}
        {p.baixo === 'cauda' && <clipPath id={`j${uid}`}><path d={CAUDA} /></clipPath>}
      </defs>
      {calca && (
        <g>
          <path d={QUADRIL_JUSTO} fill={cb} stroke={cb} strokeWidth="1.6" clipPath={`url(#q${uid}b)`} />
          <clipPath id={`q${uid}b`}><path d="M40 142H160V190H40Z" /></clipPath>
          {p.arteBaixo && <g clipPath={`url(#qj${uid})`}>{p.arteBaixo(t)}</g>}
        </g>
      )}
      {p.baixo === 'saia' && <g><path d={SAIA.saia} fill={cb} />{p.arteBaixo && <g clipPath={`url(#j${uid})`}>{p.arteBaixo(t)}</g>}</g>}
      {p.baixo === 'tule' && <Tule c={cb} uid={uid} />}
      {p.baixo === 'cauda' && <g><path d={CAUDA} fill={cb} /><g clipPath={`url(#j${uid})`}>{p.padrao && <Estampa p={p.padrao(t)} uid={`c${uid}`} />}<path d="M50 171 Q100 184 150 171 L170 200 H30Z" fill={cl(cb, 0.35)} /><path d="M50 143 Q100 154 150 143" fill="none" stroke={cl(cb, 0.55)} strokeWidth="6" /></g></g>}
      {solta && <g><path d={solta} fill={cor} /><g clipPath={`url(#so${uid})`}>{pano}</g></g>}
      {c && (
        <g clipPath={`url(#k${uid})`}>
          <path d={CORPO} fill={cor} stroke={cor} strokeWidth="1.6" />
          <g clipPath={`url(#co${uid})`}>{pano}</g>
        </g>
      )}
      {p.gola?.(t)}
    </g>
  );
}
/** Uma manga: o mesmo molde do bracinho (dobra junto com ele) e a patinha de fora. */
export function PecaManga({ u, s, uid, q }: { u: PecaUsada; s: 'e' | 'd'; uid: string; q: Quadro }) {
  const m = u.p.manga?.(u.t);
  if (!m) return null;
  const ate = MANGA[m.longa ? 'longa' : 'curta'];
  const id = `m${s}${uid}`;
  const k = `b${s}` as const;
  const pe = ate - (m.longa ? 0.15 : 0.16);
  const tira = (de: number, folga: number, fill?: string) => <path data-m={k} data-de={de} data-ate={ate} data-folga={folga} d={DESENHO[k](q, de, ate, folga)} fill={fill} />;
  return (
    <g>
      {tira(0, 0.8, m.c)}
      {m.padrao && (
        <>
          <clipPath id={id}>{tira(0, 0.8)}</clipPath>
          <g clipPath={`url(#${id})`}><g data-m={`g${s}`} transform={DESENHO[`g${s}`](q)}><Estampa p={m.padrao} uid={`e${s}${uid}`} /></g></g>
        </>
      )}
      {m.punho && tira(pe, 1.1, m.punho)}
    </g>
  );
}

/** Deitado: a mesma peça veste o corpo até o quadril (o bumbum e o rabo ficam de fora, menos na calça e na saia). */
export function PecaDeitada({ u, uid }: { u: PecaUsada; uid: string }) {
  const { p, t } = u;
  const cb = p.baixo ? (p.corBaixo?.(t) ?? t.b) : null;
  const ate = p.corpo === 'curta' ? 128 : p.corpo === 'vestido' || p.corpo === 'longa' ? 168 : 146;
  const corte = (x: number) => `M0 0H${x - 8}Q${x + 14} 64 ${x} 130H0Z`;
  if (p.corpo === 'nada' && !cb) return p.atras ? <path d={corte(150)} fill={t.a} /> : <path d={corte(20)} fill={t.a} />;
  return (
    <g>
      {cb && <path d={corte(p.baixo === 'short' ? 172 : 200)} fill={cb} />}
      {p.corpo === 'nada' && cb && <path d={corte(126)} fill="none" />}
      {p.corpo !== 'nada' && (
        <g>
          <clipPath id={`dt${uid}`}><path d={corte(ate)} /></clipPath>
          <g clipPath={`url(#dt${uid})`}>
            <rect width="200" height="130" fill={p.cor(t)} />
            {p.padrao && <Estampa p={p.padrao(t)} uid={`dt${uid}`} />}
            {p.barra && p.cor(t) !== t.a && cb !== t.a && <path d={corte(94)} fill={t.a} />}
            {(p.barra || (p.cor(t) !== t.a && cb !== t.a)) && <path d={`M${ate - 8} 0Q${ate + 14} 64 ${ate} 130`} fill="none" stroke={p.barra?.(t) ?? t.a} strokeWidth="12" />}
          </g>
        </g>
      )}
    </g>
  );
}
/** Macacão de fantasia sozinho (miniatura): corpo inteiro com pezinhos, manga comprida e a barriguinha. */
export function MacacaoThumb({ cor, barriga, listras }: { cor: string; barriga?: string; listras?: string }) {
  const m = tom(cor, 0.07);
  const id = `mc${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <g>
      <path d={FORRO} fill={tom(cor, 0.26)} />
      <path d={`${PERNA_E} ${PERNA_D}`} fill={m} />
      <path d={CORPO} fill={cor} />
      {barriga && <ellipse cx="100" cy="141" rx="24" ry="27" fill={barriga} />}
      {listras && <g><clipPath id={id}><path d={CORPO} /></clipPath><path clipPath={`url(#${id})`} d="M40 122 Q100 132 160 122 M40 143 Q100 153 160 143 M40 164 Q100 174 160 164" fill="none" stroke={listras} strokeWidth="10" /></g>}
      <path d={DESENHO.be(CABIDE, 0, 0.84, 0.8)} fill={m} />
      <path d={DESENHO.bd(CABIDE, 0, 0.84, 0.8)} fill={m} />
      <GolaRedonda c={tom(cor, 0.14)} l={6} />
    </g>
  );
}
/** Os braços abertos de quem está no cabide, e o forro que aparece na gola. */
const CABIDE: Quadro = { ...alvo(null, 0, REPOUSO, true), be: 44, bd: 44, bec: -6, bdc: -6 };
const FORRO = 'M74 99 Q100 91 126 99 Q124 114 100 116 Q76 114 74 99Z';
/** Cor da manga de lado (andando). */
export const pecaManga = (u: PecaUsada | null) => u?.p.manga?.(u.t).c ?? null;
/** Cor da calça nas perninhas de lado (andando). */
export const pecaPerna = (u: PecaUsada | null) => (u && (u.p.baixo === 'calca' || u.p.baixo === 'short') ? { c: u.p.corBaixo?.(u.t) ?? u.t.b, ate: u.p.baixo === 'short' ? 166 : 177 } : null);

/** Quadro da miniatura: cada silhueta enche o quadradinho do mesmo jeito. */
function quadro(p: Peca): [number, number, number] {
  const cy = p.baixo ? (p.corpo === 'nada' ? 158 : 142) : p.corpo === 'longa' || p.corpo === 'vestido' || p.atras ? 142 : p.corpo === 'nada' ? 139 : 134;
  const lado = p.baixo === 'tule' ? 142 : p.baixo === 'cauda' ? 130 : p.manga ? 138 : 122;
  return p.baixo === 'cauda' ? [100, 150, lado] : [98.6, cy, lado];
}
/** A roupa sozinha, "no cabide": o mesmo desenho que ele veste, com o forro da gola aparecendo atrás. */
export function PecaThumb({ u }: { u: PecaUsada }) {
  const uid = `a${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const { p, t } = u;
  const [cx, cy, l] = quadro(p);
  const forro = p.corpo !== 'nada' ? tom(p.cor(t), 0.26) : null;
  return (
    <svg viewBox={`${cx - l / 2} ${cy - l / 2} ${l} ${l}`} data-fit="fixo" className="block h-full w-full overflow-visible" aria-hidden="true">
      <PecaAtras u={u} />
      {forro && <path d={FORRO} fill={forro} />}
      <PecaPernas u={u} uid={uid} q={CABIDE} />
      <PecaManga u={u} s="e" uid={uid} q={CABIDE} />
      <PecaManga u={u} s="d" uid={uid} q={CABIDE} />
      <PecaCorpo u={u} uid={uid} />
    </svg>
  );
}

/** Esta roupa já cobre o quadril (vestido, conjunto, casaco comprido ou fantasia)? Então o short não aparece. */
export function tapaShort(id: string | null | undefined): boolean {
  if (!id) return false;
  const u = pecaOf(id);
  if (!u) return true;
  return !!u.p.baixo || u.p.corpo === 'vestido' || u.p.corpo === 'longa';
}

/** Veste a peça por cima do que ele já usa: o short tira o vestido ou a fantasia que o cobriria, e vice-versa. */
export function comPeca(o: Outfit, item: Item): Outfit {
  const n = { ...o, [item.kind]: item.id } as Outfit;
  if (item.kind === 'short' && tapaShort(n.roupa)) n.roupa = null;
  if (item.kind === 'roupa' && n.short && tapaShort(item.id)) n.short = null;
  return n;
}

/** Prateleira da peça na loja. */
export type Prateleira = 'blusas' | 'conjuntos' | 'vestidos' | 'fantasias';
export function prateleiraDe(id: string): Prateleira {
  const u = pecaOf(id);
  if (!u) return 'fantasias';
  const { corpo, baixo } = u.p;
  if (corpo === 'vestido' || baixo === 'saia' || baixo === 'tule' || baixo === 'cauda') return 'vestidos';
  return baixo ? 'conjuntos' : 'blusas';
}
/** Modelo da peça: peças de desenho próprio (jaqueta college, moletom de urso) contam como modelo separado. */
export const modeloDe = (id: string): string | null => {
  const it = itemById(id);
  return it?.kind === 'chapeu' ? modeloChapeu(it.base ?? it.id) : (pecaOf(id)?.chave ?? null);
};
