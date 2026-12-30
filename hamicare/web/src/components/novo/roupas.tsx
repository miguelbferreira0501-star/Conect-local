// Coleção nova de roupas (feita do zero). Tudo chapado, sem contorno e sem textura: a peça é uma cor lisa,
// um tom mais escuro nas barras (punho, gola, bainha) e detalhes simples (botões, bolso, um desenhinho).
// A mesma peça veste o Lumbi em todas as poses: em pé (de frente e de três-quartos), sentado, dormindo e
// andando. Cada pose tem os seus pontos (pescoço, peito, cintura, barra); o corpo de cada pose recorta a
// roupa, então ela nunca sai do corpo. Chapéus e óculos são desenhados no quadro do rosto (olhos em 75 e
// 125, altura 80), que cada pose já leva para a cabeça dela.
import { useId, type ReactNode } from 'react';
import { mix } from '../room/kit';
import { itemById } from '../../data/items';
import { MacacaoThumb, PecaThumb, pecaOf } from './atelier';

const dk = (c: string, t = 0.16) => mix(c, '#2B2140', t);
const lt = (c: string, t = 0.3) => mix(c, '#FFFFFF', t);
const WHITE = '#FFFFFF';

export type NovaPose = 'pe' | 'senta' | 'dorme' | 'anda';
type Motif = 'osso' | 'coracao' | 'patinha' | 'estrela' | 'raio' | 'nuvem' | 'arvore' | 'floco';
type Front = 'botoes' | 'ziper' | 'bolso' | 'listras' | 'cinto' | Motif;
interface Top {
  /** Gola: redonda (tricô), camisa (golinha branca), capuz (capuz caído nas costas), alta, polo. */
  collar?: 'redonda' | 'camisa' | 'capuz' | 'alta' | 'polo' | 'babado';
  front?: Front[];
  sleeves?: boolean;
  /** Barra mais comprida (vestido/capa). */
  long?: boolean;
  /** Colete por cima de uma camisa (c2): a frente abre em V e as mangas são da camisa. */
  vest?: boolean;
  /** Barra e gola de pelúcia branca (c2), como a roupinha de Papai Noel. */
  pelo?: boolean;
  /** Barra de babado (ondinhas) na saia: num tom claro da roupa ('claro') ou do detalhe ('c2'). */
  ruffle?: 'claro' | 'c2';
  /** Risquinho branco na cintura, onde a saia começa. */
  waistLine?: boolean;
  /** Vestido de princesa: babador de ondinhas com lacinho, bolinhas e a bolsinha de coração (tudo em c2). */
  princesa?: boolean;
  /** Modelos de luxo (Plus), cada um com a sua silhueta e os seus enfeites. */
  estilo?: 'bailarina' | 'gala' | 'kimono' | 'sereia';
}
export interface NovaDef {
  top?: Top;
  /** salopete: saia com peitilho e alças (c1) por cima de uma camisa branca, com um lencinho (c2) no pescoço. */
  bottom?: 'bermuda' | 'calca' | 'jardineira' | 'saia' | 'salopete';
  costume?: 'raposa' | 'urso' | 'sapo' | 'abelha' | 'coelho' | 'elefante';
  /** Calça da mesma cor da blusa (pijama). */
  matching?: boolean;
}

/** Os modelos da coleção nova. c1 é a cor principal; c2, o detalhe (ou a segunda peça do conjunto). */
export const NOVA_ROUPA: Record<string, NovaDef> = {
  'n-moletom': { top: { collar: 'capuz', front: ['bolso'], sleeves: true } },
  'n-sueter': { top: { collar: 'redonda', front: ['osso'], sleeves: true } },
  'n-sueter-coracao': { top: { collar: 'redonda', front: ['coracao'], sleeves: true } },
  'n-listrada': { top: { collar: 'redonda', front: ['listras'], sleeves: true }, bottom: 'bermuda' },
  'n-polo': { top: { collar: 'polo', front: ['patinha'], sleeves: true }, bottom: 'bermuda' },
  'n-colete': { top: { collar: 'camisa', front: ['botoes'], sleeves: true, vest: true }, bottom: 'calca' },
  'n-jardineira': { top: { collar: 'redonda', sleeves: true }, bottom: 'jardineira' },
  'n-capa-chuva': { top: { collar: 'alta', front: ['botoes'], sleeves: true, long: true } },
  'n-pijama': { top: { collar: 'redonda', front: ['nuvem'], sleeves: true }, bottom: 'calca', matching: true },
  'n-jaqueta': { top: { collar: 'alta', front: ['ziper', 'raio'], sleeves: true }, bottom: 'calca' },
  'n-vestido': { top: { collar: 'camisa', front: ['estrela'], sleeves: true }, bottom: 'saia' },
  'n-sueter-natal': { top: { collar: 'redonda', front: ['arvore'], sleeves: true } },
  'n-sueter-floco': { top: { collar: 'redonda', front: ['floco'], sleeves: true } },
  'n-noel-roupa': { top: { collar: 'alta', front: ['cinto'], sleeves: true, pelo: true }, bottom: 'calca', matching: true },
  'n-raposa': { costume: 'raposa' },
  'n-urso': { costume: 'urso' },
  'n-sapo': { costume: 'sapo' },
  'n-abelha': { costume: 'abelha' },
  'n-coelho': { costume: 'coelho' },
  // vestidinhos e conjuntos de babado (tons pastel, cada um em seis cores)
  'n-babado': { top: { collar: 'babado', front: ['botoes'], sleeves: true, ruffle: 'claro', waistLine: true }, bottom: 'saia' },
  'n-princesa': { top: { collar: 'redonda', sleeves: true, ruffle: 'c2', princesa: true }, bottom: 'saia' },
  'n-salopete': { top: { collar: 'redonda', sleeves: true }, bottom: 'salopete' },
  'n-elefante': { costume: 'elefante' },
  // luxo (Plus)
  'n-bailarina': { top: { sleeves: false, estilo: 'bailarina' }, bottom: 'saia' },
  'n-gala': { top: { sleeves: true, estilo: 'gala', ruffle: 'c2' }, bottom: 'saia' },
  'n-kimono': { top: { sleeves: true, long: true, estilo: 'kimono' } },
  'n-sereia': { top: { sleeves: false, estilo: 'sereia' }, bottom: 'saia' },
};

/** Saia que abre para fora do corpo (em pé): lisa ou com a barra de ondinhas. */
const SKIRT = 'M66 150 Q100 156 134 150 L146 184 Q100 192 54 184 Z';
const SKIRT_RUFFLE =
  'M66 150 Q100 156 134 150 L146 184 A6.11 6.11 0 0 1 134.50 185.75 A6.07 6.07 0 0 1 123.00 187.00 A6.05 6.05 0 0 1 111.50 187.75 A6.04 6.04 0 0 1 100.00 188.00 A6.04 6.04 0 0 1 88.50 187.75 A6.05 6.05 0 0 1 77.00 187.00 A6.07 6.07 0 0 1 65.50 185.75 A6.11 6.11 0 0 1 54.00 184.00 Z';
/** A mesma saia um pouco mais curta: o que fica abaixo dela é a faixa do babado. */
const SKIRT_UP = 'M66 150 Q100 156 134 150 L143.4 176.5 Q100 184.5 56.6 176.5 Z';
/** Tutu de tule: abre bem para os lados e acaba em ondinhas. */
const scallops = (x0: number, x1: number, y: number, n: number, r: number) => {
  let d = '';
  for (let i = 1; i <= n; i++) d += ` A${r} ${r} 0 0 1 ${(x1 - ((x1 - x0) * i) / n).toFixed(2)} ${y}`;
  return d;
};
const TUTU = `M66 147 Q100 153 134 147 L164 170${scallops(36, 164, 170, 8, 8.6)} Z`;
const TUTU_IN = `M68 147 Q100 153 132 147 L154 164${scallops(46, 154, 164, 7, 8.2)} Z`;
/** Vestido de gala: saia longa em A até os pezinhos. */
const GALA = `M66 149 Q100 155 134 149 L154 194${scallops(46, 154, 194, 9, 6.4)} Z`;
const GALA_UP = 'M66 149 Q100 155 134 149 L150 186 Q100 194 50 186 Z';
/** Sereia: saia justinha até os joelhos e a nadadeira abrindo embaixo. */
const SEREIA = 'M66 149 Q100 155 134 149 L134 174 Q146 180 156 196 Q128 190 100 196 Q72 190 44 196 Q54 180 66 174 Z';
const SEREIA_FIN = 'M66 174 Q100 182 134 174 Q146 180 156 196 Q128 190 100 196 Q72 190 44 196 Q54 180 66 174 Z';
/** O desenho da saia (para recortar a roupa em pé), ou null se a peça não tem saia. */
export function skirtOf(n: ReturnType<typeof novaOf>): string | null {
  if (!n || n.def.costume) return null;
  const e = n.def.top?.estilo;
  if (e === 'bailarina') return TUTU;
  if (e === 'gala') return GALA;
  if (e === 'sereia') return SEREIA;
  const b = n.def.bottom;
  if (b !== 'saia' && b !== 'salopete') return null;
  return n.def.top?.ruffle ? SKIRT_RUFFLE : SKIRT;
}
const isSkirt = (b: NovaDef['bottom']) => b === 'saia' || b === 'salopete';
/** Ponto na curva (quadrática) entre a e c, puxada por b. */
const qpt = (t: number, a: readonly [number, number], b: readonly [number, number], c: readonly [number, number]) =>
  [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1]] as const;
/** Lacinho (gravata-borboleta) chapado. */
function Bow({ x, y, k, c }: { x: number; y: number; k: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M0 0 L-13 -8 Q-16 0 -13 8 Z" fill={c} stroke={c} strokeWidth="3" strokeLinejoin="round" />
      <path d="M0 0 L13 -8 Q16 0 13 8 Z" fill={c} stroke={c} strokeWidth="3" strokeLinejoin="round" />
      <circle r="4" fill={dk(c, 0.16)} />
    </g>
  );
}

/** A peça nova que o Lumbi está vestindo (ou null se for uma roupa antiga). */
export function novaOf(id: string | null | undefined): { def: NovaDef; base: string; c1: string; c2: string } | null {
  if (!id) return null;
  const it = itemById(id);
  const base = it?.base ?? '';
  const def = NOVA_ROUPA[base];
  if (!def) return null;
  return { def, base, c1: it?.c1 ?? '#7EC8E3', c2: it?.c2 ?? WHITE };
}

// --------------------------------------------------------------------------- fantasias
interface CostumeLook {
  body: string;
  belly: string;
  /** Orelhas/antenas do capuz (quadro do rosto). */
  ears: 'ponta' | 'redonda' | 'olhos' | 'antena' | 'comprida' | 'elefante';
  tail?: 'fofa' | 'bolinha' | 'ferrao';
  stripes?: string;
  /** Gravatinha borboleta no pescoço. */
  bow?: string;
}
const COSTUME: Record<NonNullable<NovaDef['costume']>, (c1: string, c2: string) => CostumeLook> = {
  raposa: (c1, c2) => ({ body: c1, belly: c2, ears: 'ponta', tail: 'fofa' }),
  urso: (c1, c2) => ({ body: c1, belly: c2, ears: 'redonda', tail: 'bolinha' }),
  sapo: (c1, c2) => ({ body: c1, belly: c2, ears: 'olhos' }),
  abelha: (c1, c2) => ({ body: c1, belly: c1, ears: 'antena', tail: 'ferrao', stripes: c2 }),
  coelho: (c1, c2) => ({ body: c1, belly: c2, ears: 'comprida', tail: 'bolinha' }),
  elefante: (c1, c2) => ({ body: c1, belly: '#F8F6FB', ears: 'elefante', tail: 'bolinha', bow: c2 }),
};
export function costumeLook(n: ReturnType<typeof novaOf>): CostumeLook | null {
  return n?.def.costume ? COSTUME[n.def.costume](n.c1, n.c2) : null;
}

// --------------------------------------------------------------------------- desenhinhos
function MotifArt({ m, x, y, s = 1, c }: { m: Motif; x: number; y: number; s?: number; c: string }) {
  const g = (n: ReactNode) => <g transform={`translate(${x} ${y}) scale(${s})`}>{n}</g>;
  switch (m) {
    case 'osso':
      return g(
        <g fill={c}>
          <rect x="-10" y="-3" width="20" height="6" rx="3" />
          {[-1, 1].map((sx) => [-1, 1].map((sy) => <circle key={`${sx}${sy}`} cx={sx * 11} cy={sy * 3.2} r="4" />))}
        </g>,
      );
    case 'coracao':
      return g(<path d="M0 9 C-14 0 -11 -11 -4.5 -10 C-2 -9.6 -0.6 -8 0 -6 C0.6 -8 2 -9.6 4.5 -10 C11 -11 14 0 0 9 Z" fill={c} />);
    case 'patinha':
      return g(
        <g fill={c}>
          <ellipse cx="0" cy="3" rx="7" ry="6" />
          <circle cx="-8" cy="-4" r="3" />
          <circle cx="-3" cy="-9" r="3" />
          <circle cx="3" cy="-9" r="3" />
          <circle cx="8" cy="-4" r="3" />
        </g>,
      );
    case 'estrela':
      return g(<path d="M0 -10 L2.9 -3.1 L10 -3.1 L4.4 1.5 L6.4 8.6 L0 4.4 L-6.4 8.6 L-4.4 1.5 L-10 -3.1 L-2.9 -3.1 Z" fill={c} stroke={c} strokeWidth="2" strokeLinejoin="round" />);
    case 'raio':
      return g(<path d="M2 -11 L-7 2 H-1 L-3 11 L7 -2 H1 Z" fill={c} stroke={c} strokeWidth="1.6" strokeLinejoin="round" />);
    case 'nuvem':
      return g(<path d="M-11 5 Q-13 -3 -5 -3 Q-3 -10 4 -8 Q11 -8 10 0 Q14 2 11 6 Z" fill={c} />);
    case 'arvore':
      return g(
        <g>
          <rect x="-2.4" y="8" width="4.8" height="5" rx="1" fill="#8A5A3B" />
          <path d="M0 -10 L9 2 H5 L11 10 H-11 L-5 2 H-9 Z" fill={c} stroke={c} strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="0" cy="-11" r="2.6" fill="#FFD66B" />
          <circle cx="-4" cy="6" r="1.5" fill="#FFD66B" />
          <circle cx="4" cy="2" r="1.5" fill="#FFFFFF" />
        </g>,
      );
    case 'floco':
      return g(
        <g stroke={c} strokeWidth="2.2" strokeLinecap="round">
          {[0, 60, 120].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <path d="M0 -11 V11 M-3.5 -8 L0 -5 L3.5 -8 M-3.5 8 L0 5 L3.5 8" fill="none" />
            </g>
          ))}
        </g>,
      );
  }
}

// --------------------------------------------------------------------------- pontos de cada pose
/**
 * Pontos de cada pose (no desenho da pose): pescoço, peito, onde a blusa acaba (barra), cintura da calça e
 * onde a calça/bermuda acaba. Em pé usa o corpo de frente (o três-quartos é o mesmo corpo virado).
 */
const PTS = {
  pe: { neck: [100, 97], chest: [100, 132], hem: 'M0 164 C40 170 70 171.5 100 171.5 C130 171.5 160 170 200 164', hemLong: 'M0 182 C40 185 70 186 100 186 C130 186 160 185 200 182', waist: 158, shorts: 179, pants: 184, k: 1 },
  senta: { neck: [94, 103], chest: [94, 120], hem: 'M0 130 Q94 141 189 130', hemLong: 'M0 146 Q94 156 189 146', waist: 128, shorts: 150, pants: 150, k: 0.82 },
  dorme: { neck: [130, 80], chest: [120, 100], hem: '', hemLong: '', waist: 0, shorts: 0, pants: 0, k: 0.7 },
  anda: { neck: [56, 101], chest: [78, 124], hem: 'M0 146 L165 146', hemLong: 'M0 160 L165 160', waist: 140, shorts: 166, pants: 178, k: 0.86 },
} as const;

/**
 * O corpo vestido numa pose (já recortado no corpo pela pose): calça/bermuda, blusa com gola, frente e barra,
 * ou a fantasia inteira com a barriga. Mangas ficam com os bracinhos (NovaManga).
 */
export function NovaCorpo({ n, pose, w = 200, h = 200, uid }: { n: NonNullable<ReturnType<typeof novaOf>>; pose: NovaPose; w?: number; h?: number; uid: string }) {
  const { def, c1, c2 } = n;
  const P = PTS[pose];
  const [nx, ny] = P.neck;
  const [cx, cy] = P.chest;
  const k = P.k;
  const cl = costumeLook(n);
  if (cl) {
    // fantasia: corpo inteiro na cor do bicho, barriga clara (de frente e sentado) e listras (abelha)
    return (
      <g>
        <rect x="0" y="0" width={w} height={h} fill={cl.body} />
        {cl.stripes &&
          (pose === 'dorme'
            ? [96, 120, 144].map((x) => <rect key={x} x={x} y="0" width="11" height={h} fill={cl.stripes} />)
            : [0, 1, 2].map((i) => <rect key={i} x="0" y={cy - 8 + i * 22 * k} width={w} height={10 * k} fill={cl.stripes} />))}
        {!cl.stripes && (pose === 'pe' || pose === 'senta') && <ellipse cx={cx} cy={cy + 14 * k} rx={25 * k} ry={30 * k} fill={cl.belly} />}
        {!cl.stripes && pose === 'anda' && <ellipse cx={cx - 20} cy={cy + 6} rx={14} ry={22} fill={cl.belly} />}
        {cl.bow && (pose === 'pe' || pose === 'senta') && <Bow x={nx} y={ny + 6 * k} k={k} c={cl.bow} />}
        {cl.bow && pose === 'anda' && <Bow x={nx - 22} y={ny + 4} k={0.7} c={cl.bow} />}
      </g>
    );
  }
  const top = def.top;
  const shirt = top?.vest ? c2 : c1;
  const pantsC = isSkirt(def.bottom) ? null : def.bottom === 'jardineira' || def.matching ? c1 : def.bottom ? (top?.vest ? dk(c1, 0.05) : c2) : null;
  const topC = def.bottom === 'jardineira' ? c2 : def.bottom === 'salopete' ? WHITE : shirt;
  const ruffleC = top?.ruffle === 'c2' ? lt(c2, 0.2) : top?.ruffle ? lt(c1, 0.38) : null;
  const hem = top?.long || isSkirt(def.bottom) ? P.hemLong : P.hem;

  // ---------- dormindo: deitado de lado, sem frente; a blusa veste o tronco e a calça a parte de trás
  if (pose === 'dorme') {
    return (
      <g>
        <rect x="0" y="0" width={w} height={h} fill={top?.vest ? c1 : topC} />
        {top?.front?.includes('listras') && [100, 118, 136].map((x) => <rect key={x} x={x} y="0" width="7" height={h} fill={c2} />)}
        {top?.princesa && [[108, 70], [132, 96], [160, 74], [150, 118]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" fill={lt(c2, 0.7)} />)}
        {def.bottom === 'salopete' && <rect x="112" y="0" width={w} height={h} fill={c1} />}
        {pantsC && <rect x="146" y="0" width={w} height={h} fill={pantsC} />}
        {pantsC && <rect x="143" y="0" width="5" height={h} fill={dk(pantsC, 0.12)} />}
      </g>
    );
  }

  // a blusa vai até a barra (a curva da bainha): tudo acima dela
  const hemRev = hem ? `${hem} V0 H0 Z` : '';
  const clipId = `nh${uid}${pose}`;
  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <path d={hemRev} />
        </clipPath>
      </defs>
      {/* calça, bermuda, saia ou jardineira (embaixo da blusa) */}
      {pantsC && (
        <g>
          <rect x="0" y={P.waist} width={w} height={(def.bottom === 'bermuda' ? P.shorts : P.pants) - P.waist} fill={pantsC} />
          {pose !== 'senta' && <rect x="0" y={(def.bottom === 'bermuda' ? P.shorts : P.pants) - 3.4} width={w} height="3.4" fill={dk(pantsC, 0.14)} />}
          {pose === 'pe' && <path d="M100 166 V176" stroke={dk(pantsC, 0.16)} strokeWidth="1.6" />}
        </g>
      )}
      {/* blusa até a barra */}
      {top && (
        <g clipPath={`url(#${clipId})`}>
          <rect x="0" y="0" width={w} height={h} fill={topC} />
          {top.front?.includes('listras') && [0, 1, 2, 3].map((i) => <rect key={i} x="0" y={cy - 18 * k + i * 15 * k} width={w} height={6 * k} fill={c2} />)}
          {top.princesa &&
            [[-27, 4], [24, 14], [-14, 34], [30, 44], [-34, 50], [6, 52]].map(([dx, dy], i) => <circle key={i} cx={cx + dx * k} cy={cy + dy * k} r={8 * k} fill={lt(c2, 0.72)} />)}
          {/* barra: um tom mais escuro */}
          <path d={hem} fill="none" stroke={top.pelo ? c2 : dk(topC, 0.14)} strokeWidth={top.pelo ? 11 : 6} />
        </g>
      )}
      {/* saia: abre embaixo da blusa (com a barra de babado, se tiver) */}
      {isSkirt(def.bottom) && pose === 'pe' && !top?.estilo && (
        <g>
          {ruffleC && <path d={SKIRT_RUFFLE} fill={ruffleC} />}
          <path d={ruffleC ? SKIRT_UP : SKIRT} fill={c1} />
          {top?.princesa && [[-26, 166], [18, 172], [36, 160]].map(([dx, y], i) => <circle key={i} cx={100 + dx} cy={y} r="7" fill={lt(c2, 0.72)} />)}
          {def.bottom === 'salopete' && <path d="M78 164 h14 v9 q-7 4 -14 0 Z" fill={dk(c1, 0.1)} />}
        </g>
      )}
      {/* sentado ou andando: o babado vira uma barra de ondinhas na bainha */}
      {ruffleC && pose !== 'pe' && hem && (
        <g>
          <path d={hem} fill="none" stroke={ruffleC} strokeWidth={7 * k} />
          {Array.from({ length: 14 }, (_, i) => {
            const t = (i + 0.5) / 14;
            const [x, y] = pose === 'senta' ? qpt(t, [0, 146], [94, 156], [189, 146]) : ([t * 165, 160] as const);
            return <circle key={i} cx={x} cy={y + 3.2 * k} r={4.4 * k} fill={ruffleC} />;
          })}
        </g>
      )}
      {/* risquinho branco na cintura */}
      {top?.waistLine && pose === 'pe' && <path d="M66 150 Q100 156 134 150" fill="none" stroke={WHITE} strokeWidth="3" />}
      {top?.waistLine && pose === 'senta' && <path d={`M0 ${P.waist} Q${cx} ${P.waist + 9 * k} ${w} ${P.waist}`} fill="none" stroke={WHITE} strokeWidth={3 * k} />}
      {/* colete: a frente da camisa aparece num V, o colete (c1) dos lados */}
      {top?.vest && pose !== 'anda' && (
        <g clipPath={`url(#${clipId})`}>
          <path d={`M0 0 H${w} V${h} H0 Z M${nx - 12 * k} ${ny} L${cx} ${cy + 2 * k} L${nx + 12 * k} ${ny} Z`} fill={c1} fillRule="evenodd" />
        </g>
      )}
      {top?.vest && pose === 'anda' && <rect x="0" y="0" width={w} height={P.hem ? 146 : h} fill={c1} clipPath={`url(#${clipId})`} />}
      {/* jardineira: peitilho e alças por cima da camiseta */}
      {def.bottom === 'jardineira' && pose !== 'anda' && (
        <g>
          <rect x={cx - 17 * k} y={cy - 8 * k} width={34 * k} height={30 * k} rx={4 * k} fill={c1} />
          <rect x={cx - 9 * k} y={cy} width={18 * k} height={11 * k} rx={3 * k} fill={dk(c1, 0.1)} />
          <path d={`M${cx - 15 * k} ${cy - 6 * k} L${nx - 24 * k} ${ny} M${cx + 15 * k} ${cy - 6 * k} L${nx + 24 * k} ${ny}`} stroke={c1} strokeWidth={6 * k} strokeLinecap="round" />
          <circle cx={cx - 12 * k} cy={cy - 3 * k} r={2.6 * k} fill="#F6C453" />
          <circle cx={cx + 12 * k} cy={cy - 3 * k} r={2.6 * k} fill="#F6C453" />
        </g>
      )}
      {def.bottom === 'jardineira' && pose === 'anda' && <path d="M30 104 L44 140" stroke={c1} strokeWidth="6" strokeLinecap="round" />}
      {/* salopete: peitilho com bolso e as alças por cima da camisa branca */}
      {def.bottom === 'salopete' && pose !== 'anda' && (
        <g>
          <rect x={0} y={pose === 'pe' ? 148 : P.waist} width={w} height={h} fill={c1} />
          <path d={`M${cx - 19 * k} ${cy - 4 * k} H${cx + 19 * k} L${cx + 21 * k} ${(pose === 'pe' ? 152 : P.waist + 2)} H${cx - 21 * k} Z`} fill={c1} stroke={c1} strokeWidth={3 * k} strokeLinejoin="round" />
          <path d={`M${cx - 10 * k} ${cy + 4 * k} h${20 * k} v${10 * k} q${-10 * k} ${5 * k} ${-20 * k} 0 Z`} fill={dk(c1, 0.1)} />
          <path d={`M${cx - 16 * k} ${cy - 3 * k} L${nx - 25 * k} ${ny} M${cx + 16 * k} ${cy - 3 * k} L${nx + 25 * k} ${ny}`} stroke={c1} strokeWidth={6 * k} strokeLinecap="round" />
          <circle cx={cx - 14 * k} cy={cy} r={2.4 * k} fill={WHITE} />
          <circle cx={cx + 14 * k} cy={cy} r={2.4 * k} fill={WHITE} />
        </g>
      )}
      {def.bottom === 'salopete' && pose === 'anda' && (
        <g>
          <rect x="0" y="136" width={w} height={h} fill={c1} />
          <path d="M30 104 L44 140" stroke={c1} strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
      {/* gola */}
      {top?.estilo && <Luxo estilo={top.estilo} pose={pose} P={P} nx={nx} ny={ny} cx={cx} cy={cy} k={k} c1={c1} c2={c2} clip={clipId} w={w} h={h} />}
      {top && pose !== 'anda' && !top.pelo && !top.princesa && !top.estilo && <Collar kind={top.collar} x={nx} y={ny} k={k} c={topC} c2={top.vest ? WHITE : c2} vest={!!top.vest} />}
      {/* salopete: lencinho amarrado no pescoço */}
      {def.bottom === 'salopete' && pose !== 'anda' && (
        <g>
          <path d={`M${nx - 27 * k} ${ny - 1} Q${nx} ${ny + 12 * k} ${nx + 27 * k} ${ny - 1}`} fill="none" stroke={c2} strokeWidth={7 * k} strokeLinecap="round" />
          <path d={`M${nx - 9 * k} ${ny + 6 * k} L${nx} ${ny + 22 * k} L${nx + 9 * k} ${ny + 6 * k} Z`} fill={c2} stroke={c2} strokeWidth={3 * k} strokeLinejoin="round" />
          <path d={`M${nx + 4 * k} ${ny + 8 * k} l${7 * k} ${13 * k} M${nx - 2 * k} ${ny + 8 * k} l${-6 * k} ${12 * k}`} stroke={dk(c2, 0.12)} strokeWidth={4 * k} strokeLinecap="round" />
        </g>
      )}
      {def.bottom === 'salopete' && pose === 'anda' && <path d={`M${nx - 6} ${ny + 1} Q${nx + 4} ${ny + 6} ${nx + 18} ${ny - 2}`} fill="none" stroke={c2} strokeWidth="6" strokeLinecap="round" />}
      {/* vestido de princesa: babador de ondinhas com lacinho e a bolsinha de coração a tiracolo */}
      {top?.princesa && pose !== 'anda' && <PrincesaFront nx={nx} ny={ny} cx={cx} cy={cy} k={k} c2={c2} />}
      {top?.princesa && pose === 'anda' && <Bow x={nx - 18} y={ny + 4} k={0.6} c={c2} />}
      {top?.pelo && pose !== 'anda' && <path d={`M${nx - 28 * k} ${ny - 2} Q${nx} ${ny + 13 * k} ${nx + 28 * k} ${ny - 2}`} fill="none" stroke={c2} strokeWidth={11 * k} strokeLinecap="round" />}
      {/* cinto (roupinha de Papai Noel): de frente e de lado */}
      {top?.front?.includes('cinto') && (
        <g clipPath={`url(#${clipId})`}>
          <rect x="0" y={pose === 'anda' ? 128 : cy + 14 * k} width={w} height={8 * k} fill="#3A3440" />
          <rect x={(pose === 'anda' ? 34 : cx) - 6 * k} y={(pose === 'anda' ? 128 : cy + 14 * k) - 1.5 * k} width={12 * k} height={11 * k} rx={2 * k} fill="none" stroke="#F6C445" strokeWidth={2.6 * k} />
        </g>
      )}
      {top && pose === 'anda' && <path d={`M${nx - 6} ${ny + 1} Q${nx + 4} ${ny + 6} ${nx + 18} ${ny - 2}`} fill="none" stroke={top.pelo ? c2 : dk(topC, 0.14)} strokeWidth={top.pelo ? 9 : 5} strokeLinecap="round" />}
      {/* frente: botões, zíper, bolso e o desenhinho */}
      {top && pose !== 'anda' &&
        top.front?.map((f) =>
          f === 'botoes' ? (
            <g key={f}>{[0, 1, 2].map((i) => <circle key={i} cx={cx} cy={cy - 12 * k + i * 13 * k} r={2.4 * k} fill={top.vest ? dk(c1, 0.3) : lt(topC, 0.6)} />)}</g>
          ) : f === 'ziper' ? (
            <g key={f}>
              <path d={`M${cx} ${ny + 4} V${cy + 34 * k}`} stroke={dk(topC, 0.22)} strokeWidth={2.2 * k} />
              <rect x={cx - 2.5 * k} y={ny + 6} width={5 * k} height={8 * k} rx={2} fill="#D9DDE6" />
            </g>
          ) : f === 'bolso' ? (
            <path key={f} d={`M${cx - 20 * k} ${cy + 26 * k} L${cx - 15 * k} ${cy + 8 * k} H${cx + 15 * k} L${cx + 20 * k} ${cy + 26 * k} Z`} fill={dk(topC, 0.1)} stroke={dk(topC, 0.1)} strokeWidth="3" strokeLinejoin="round" />
          ) : f === 'listras' || f === 'cinto' ? null : (
            <MotifArt key={f} m={f} x={top.front?.includes('ziper') ? cx + 15 * k : cx} y={top.front?.includes('ziper') ? cy - 6 * k : cy} s={top.front?.includes('ziper') ? 0.6 * k : 0.95 * k} c={c2} />
          ),
        )}
    </g>
  );
}

/** Flor de cerejeira (cinco pétalas) para o quimono. */
function Sakura({ x, y, r, c }: { x: number; y: number; r: number; c: string }) {
  return (
    <g>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={x + Math.cos(((a - 90) * Math.PI) / 180) * r} cy={y + Math.sin(((a - 90) * Math.PI) / 180) * r} r={r * 0.72} fill={c} />
      ))}
      <circle cx={x} cy={y} r={r * 0.42} fill="#F6C453" />
    </g>
  );
}
const sparkleP = (x: number, y: number, r: number) => `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`;

/** Os enfeites das roupas de luxo (Plus), por cima da blusa, em cada pose. */
function Luxo({ estilo, pose, P, nx, ny, cx, cy, k, c1, c2, clip, w, h }: {
  estilo: NonNullable<Top['estilo']>; pose: NovaPose; P: (typeof PTS)[NovaPose]; nx: number; ny: number; cx: number; cy: number; k: number; c1: string; c2: string; clip: string; w: number; h: number;
}) {
  const pe = pose === 'pe';
  const waistY = pe ? 150 : pose === 'anda' ? 136 : P.waist;
  const pearls = (n: number, rx: number) =>
    Array.from({ length: n }, (_, i) => {
      const t = i / (n - 1);
      return <circle key={i} cx={nx - rx * k + t * rx * 2 * k} cy={ny + 1 + Math.sin(t * Math.PI) * 9 * k} r={2.6 * k} fill={WHITE} stroke="#E9E1F2" strokeWidth={0.8} />;
    });
  if (estilo === 'bailarina') {
    const tule = lt(c1, 0.42);
    return (
      <g>
        {pe && (
          <g>
            <path d={TUTU} fill={tule} />
            <path d={TUTU_IN} fill={lt(c1, 0.2)} />
            {[[-40, 162], [-20, 158], [0, 163], [22, 158], [42, 162], [-30, 168], [32, 168]].map(([dx, y], i) => (
              <path key={i} d={sparkleP(100 + dx, y, 2.6)} fill={WHITE} opacity={0.9} />
            ))}
            {[-46, -26, -6, 14, 34].map((dx) => <path key={dx} d={`M${100 + dx} 152 L${100 + dx * 1.5} 168`} stroke={WHITE} strokeWidth="1.2" opacity="0.4" />)}
          </g>
        )}
        {pose === 'senta' && (
          <g>
            <path d={P.hem} fill="none" stroke={tule} strokeWidth={12 * k} />
            {Array.from({ length: 12 }, (_, i) => {
              const [x, y] = qpt((i + 0.5) / 12, [0, 130], [94, 141], [189, 130]);
              return <circle key={i} cx={x} cy={y + 6 * k} r={6 * k} fill={tule} />;
            })}
          </g>
        )}
        {/* corpete: costura do corpete em V e um laço de cetim (c2) na cintura */}
        {pose !== 'dorme' && pose !== 'anda' && (
          <g>
            <path d={`M${cx - 22 * k} ${waistY - 4 * k} L${cx} ${waistY + 4 * k} L${cx + 22 * k} ${waistY - 4 * k}`} fill="none" stroke={dk(c1, 0.12)} strokeWidth={4 * k} strokeLinejoin="round" />
            <path d={`M${cx - 6 * k} ${ny + 8 * k} V${waistY - 6 * k} M${cx + 6 * k} ${ny + 8 * k} V${waistY - 6 * k}`} stroke={lt(c1, 0.25)} strokeWidth={1.6 * k} />
            <Bow x={cx} y={waistY - 2 * k} k={k * 0.8} c={c2} />
            <path d={`M${nx - 24 * k} ${ny - 1} Q${nx} ${ny + 10 * k} ${nx + 24 * k} ${ny - 1}`} fill="none" stroke={lt(c1, 0.2)} strokeWidth={4 * k} strokeLinecap="round" />
          </g>
        )}
        {pose === 'anda' && <Bow x={nx - 20} y={waistY - 4} k={0.6} c={c2} />}
      </g>
    );
  }
  if (estilo === 'gala') {
    const sash = c2;
    return (
      <g>
        {pe && (
          <g>
            <path d={GALA} fill={lt(sash, 0.35)} />
            <path d={GALA_UP} fill={c1} />
            <path d="M84 156 Q80 172 74 188 M116 156 Q120 172 126 188 M100 157 V190" stroke={dk(c1, 0.08)} strokeWidth="2.4" fill="none" opacity="0.7" />
            {[[-30, 170], [26, 166], [-12, 180], [38, 182], [-40, 184], [8, 172]].map(([dx, y], i) => (
              <path key={i} d={sparkleP(100 + dx, y, 3)} fill={WHITE} opacity={0.85} />
            ))}
          </g>
        )}
        {pose !== 'dorme' && (
          <g clipPath={`url(#${clip})`}>
            <rect x="0" y={waistY - 7 * k} width={w} height={9 * k} fill={sash} />
            <rect x="0" y={waistY - 7 * k} width={w} height={2.4 * k} fill={WHITE} opacity="0.3" />
          </g>
        )}
        {pose !== 'dorme' && pose !== 'anda' && (
          <g>
            <Bow x={cx + 18 * k} y={waistY - 2.5 * k} k={k * 0.9} c={sash} />
            <path d={`M${cx + 18 * k} ${waistY} l${-6 * k} ${16 * k} M${cx + 18 * k} ${waistY} l${6 * k} ${15 * k}`} stroke={sash} strokeWidth={4 * k} strokeLinecap="round" />
            {pearls(9, 22)}
          </g>
        )}
        {pose === 'anda' && <Bow x={44} y={waistY - 3} k={0.65} c={sash} />}
      </g>
    );
  }
  if (estilo === 'kimono') {
    const obiY = pe ? 136 : pose === 'anda' ? 124 : cy + 6 * k;
    const flowers: [number, number][] = pe
      ? [[72, 118], [126, 128], [84, 164], [118, 172], [66, 178], [134, 152]]
      : pose === 'senta'
        ? [[60, 112], [130, 116], [76, 142], [116, 144]]
        : pose === 'anda'
          ? [[40, 112], [96, 118], [70, 150], [120, 150]]
          : [[110, 70], [140, 100], [160, 70]];
    return (
      <g>
        <g clipPath={pose === 'dorme' ? undefined : `url(#${clip})`}>
          {flowers.map(([x, y], i) => <Sakura key={i} x={x} y={y} r={4.4 * k} c={i % 2 ? WHITE : lt(c2, 0.35)} />)}
          {pose !== 'dorme' && (
            <g>
              <rect x="0" y={obiY - 9 * k} width={w} height={18 * k} fill={c2} />
              <rect x="0" y={obiY - 2 * k} width={w} height={3.4 * k} fill={dk(c2, 0.2)} />
              <rect x="0" y={obiY - 9 * k} width={w} height={2.4 * k} fill={WHITE} opacity="0.3" />
            </g>
          )}
        </g>
        {/* gola transpassada: faixa clara por baixo e a do quimono por cima, cruzando em V */}
        {pose !== 'dorme' && pose !== 'anda' && (
          <g>
            <path d={`M${nx - 20 * k} ${ny - 2} L${cx + 4 * k} ${obiY - 9 * k}`} stroke={WHITE} strokeWidth={9 * k} strokeLinecap="round" />
            <path d={`M${nx + 20 * k} ${ny - 2} L${cx - 6 * k} ${obiY - 9 * k}`} stroke={WHITE} strokeWidth={9 * k} strokeLinecap="round" />
            <path d={`M${nx + 22 * k} ${ny - 2} L${cx - 2 * k} ${obiY - 9 * k}`} stroke={dk(c1, 0.16)} strokeWidth={5 * k} strokeLinecap="round" />
            <circle cx={cx + 22 * k} cy={obiY} r={5 * k} fill={dk(c2, 0.12)} />
            <path d={`M${cx + 22 * k} ${obiY} l${-4 * k} ${12 * k} M${cx + 22 * k} ${obiY} l${5 * k} ${11 * k}`} stroke="#F6C453" strokeWidth={2.4 * k} strokeLinecap="round" />
          </g>
        )}
        {pose === 'anda' && <path d={`M${nx - 4} ${ny + 2} L${nx + 22} ${obiY - 8}`} stroke={WHITE} strokeWidth="6" strokeLinecap="round" />}
      </g>
    );
  }
  // sereia: top de conchinhas, colar de pérolas, saia de escamas e a nadadeira
  const scale = (x0: number, y0: number, x1: number, y1: number, r: number) => {
    const out: ReactNode[] = [];
    for (let y = y0, row = 0; y < y1; y += r * 1.1, row++)
      for (let x = x0 + (row % 2 ? r : 0); x < x1; x += r * 2) out.push(<path key={`${x}-${y}`} d={`M${x - r} ${y} A${r} ${r} 0 0 0 ${x + r} ${y}`} fill="none" stroke={lt(c1, 0.35)} strokeWidth={1.8 * k} />);
    return out;
  };
  return (
    <g>
      {pe && (
        <g>
          <path d={SEREIA} fill={c1} />
          <g clipPath={`url(#${clip}sk)`}>{scale(60, 152, 142, 176, 6)}</g>
          <defs>
            <clipPath id={`${clip}sk`}>
              <path d={SEREIA} />
            </clipPath>
          </defs>
          <path d={SEREIA_FIN} fill={lt(c1, 0.3)} />
          {[-38, -20, 0, 20, 38].map((dx) => <path key={dx} d={`M${100 + dx * 0.5} 178 L${100 + dx} 192`} stroke={lt(c1, 0.55)} strokeWidth="2" strokeLinecap="round" />)}
          <path d="M66 174 Q100 182 134 174" stroke={c2} strokeWidth="3" fill="none" />
        </g>
      )}
      {pose === 'senta' && <g clipPath={`url(#${clip})`}>{scale(0, cy + 18 * k, w, h, 6 * k)}</g>}
      {pose !== 'dorme' && pose !== 'anda' && (
        <g>
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`translate(${cx + sd * 13 * k} ${cy - 4 * k}) scale(${k})`}>
              <path d="M-11 6 Q-13 -8 0 -11 Q13 -8 11 6 Q0 9 -11 6 Z" fill={c2} />
              {[-6, -2, 2, 6].map((x) => <path key={x} d={`M0 5 L${x * 1.3} -8`} stroke={dk(c2, 0.14)} strokeWidth="1.4" />)}
            </g>
          ))}
          {pearls(9, 22)}
        </g>
      )}
      {pose === 'anda' && <g clipPath={`url(#${clip})`}>{scale(0, 130, w, h, 6)}</g>}
    </g>
  );
}

function PrincesaFront({ nx, ny, cx, cy, k, c2 }: { nx: number; ny: number; cx: number; cy: number; k: number; c2: string }) {
  const bib = lt(c2, 0.5);
  const top = ny + 4 * k;
  const bot = cy + 6 * k;
  const half = 20 * k;
  // a borda de baixo do babador: quatro ondinhas
  let d = `M${cx - half} ${top} Q${cx} ${top + 8 * k} ${cx + half} ${top} V${bot}`;
  const n = 4;
  for (let i = 1; i <= n; i++) d += ` A${(half / n) * 1.04} ${(half / n) * 1.04} 0 0 1 ${cx + half - (2 * half * i) / n} ${bot}`;
  d += ' Z';
  return (
    <g>
      <path d={d} fill={bib} stroke={bib} strokeWidth={2 * k} strokeLinejoin="round" />
      <path d={`M${nx - 26 * k} ${ny - 1} Q${nx} ${ny + 12 * k} ${nx + 26 * k} ${ny - 1}`} fill="none" stroke={bib} strokeWidth={6 * k} strokeLinecap="round" />
      <Bow x={cx} y={top + 9 * k} k={k * 0.95} c={c2} />
      {/* alça da bolsinha (do ombro até o quadril) e a bolsinha de coração */}
      <path d={`M${nx - 24 * k} ${ny + 1} L${cx + 22 * k} ${cy + 24 * k}`} stroke={dk(c2, 0.08)} strokeWidth={2.4 * k} strokeLinecap="round" />
      <g transform={`translate(${cx + 24 * k} ${cy + 33 * k}) scale(${k})`}>
        <path d="M0 10 C-16 0 -12 -12 -5 -11 C-2.4 -10.6 -0.7 -9 0 -7 C0.7 -9 2.4 -10.6 5 -11 C12 -12 16 0 0 10 Z" fill={c2} stroke={c2} strokeWidth="2" strokeLinejoin="round" />
        <path d="M0 4.5 C-6 0.8 -4.4 -4 -1.8 -3.7 C-0.9 -3.5 -0.3 -2.9 0 -2.2 C0.3 -2.9 0.9 -3.5 1.8 -3.7 C4.4 -4 6 0.8 0 4.5 Z" fill={WHITE} opacity="0.9" />
      </g>
    </g>
  );
}

function Collar({ kind, x, y, k, c, c2, vest }: { kind: Top['collar']; x: number; y: number; k: number; c: string; c2: string; vest: boolean }) {
  const band = dk(c, 0.14);
  switch (kind) {
    case 'redonda':
      return <path d={`M${x - 26 * k} ${y - 1} Q${x} ${y + 12 * k} ${x + 26 * k} ${y - 1}`} fill="none" stroke={band} strokeWidth={6 * k} strokeLinecap="round" />;
    case 'alta':
      return <path d={`M${x - 28 * k} ${y - 2} Q${x} ${y + 13 * k} ${x + 28 * k} ${y - 2}`} fill="none" stroke={band} strokeWidth={10 * k} strokeLinecap="round" />;
    case 'babado': {
      // gola redonda larga com a beirada de ondinhas (c2, um tom clarinho da roupa)
      const a = [x - 30 * k, y - 2] as const;
      const b = [x, y + 22 * k] as const;
      const e = [x + 30 * k, y - 2] as const;
      return (
        <g fill={c2}>
          <path d={`M${a[0]} ${a[1]} Q${b[0]} ${b[1]} ${e[0]} ${e[1]}`} fill="none" stroke={c2} strokeWidth={11 * k} strokeLinecap="round" />
          {Array.from({ length: 7 }, (_, i) => {
            const [px, py] = qpt(0.1 + (i * 0.8) / 6, a, b, e);
            return <circle key={i} cx={px} cy={py + 5 * k} r={5.4 * k} />;
          })}
        </g>
      );
    }
    case 'capuz':
      return (
        <g>
          <path d={`M${x - 34 * k} ${y - 2} Q${x} ${y + 18 * k} ${x + 34 * k} ${y - 2}`} fill="none" stroke={lt(c, 0.12)} strokeWidth={13 * k} strokeLinecap="round" />
          <path d={`M${x - 8 * k} ${y + 8 * k} v${15 * k} M${x + 8 * k} ${y + 8 * k} v${15 * k}`} stroke={c2} strokeWidth={2.4 * k} strokeLinecap="round" />
          <circle cx={x - 8 * k} cy={y + 24 * k} r={2.4 * k} fill={c2} />
          <circle cx={x + 8 * k} cy={y + 24 * k} r={2.4 * k} fill={c2} />
        </g>
      );
    case 'camisa':
    case 'polo': {
      const col = kind === 'polo' ? lt(c, 0.25) : vest ? WHITE : c2;
      return (
        <g fill={col} stroke={col} strokeWidth={2.4 * k} strokeLinejoin="round">
          <path d={`M${x} ${y + 6 * k} L${x - 19 * k} ${y - 1} L${x - 14 * k} ${y + 12 * k} Z`} />
          <path d={`M${x} ${y + 6 * k} L${x + 19 * k} ${y - 1} L${x + 14 * k} ${y + 12 * k} Z`} />
          {kind === 'polo' && <circle cx={x} cy={y + 13 * k} r={2 * k} fill={c2} stroke="none" />}
        </g>
      );
    }
    default:
      return null;
  }
}

/** Cor da manga (null = sem manga). Fantasia: manga inteira da cor do bicho. Colete: a manga é da camisa. */
export function novaSleeve(n: ReturnType<typeof novaOf>): string | null {
  if (!n) return null;
  const cl = costumeLook(n);
  if (cl) return cl.body;
  if (!n.def.top?.sleeves) return null;
  if (n.def.top.vest) return n.c2;
  if (n.def.bottom === 'salopete') return WHITE;
  return n.def.bottom === 'jardineira' ? n.c2 : n.c1;
}

// --------------------------------------------------------------------------- capuz e rabo das fantasias
/**
 * Cabeça da fantasia, no quadro do rosto: uma tiara no alto da cabeça com as orelhinhas (ou olhos, antenas)
 * do bicho, do tamanho da cabeça do Lumbi. As orelhas dele continuam de fora, como na roupa.
 */
export function NovaCapuz({ n }: { n: NonNullable<ReturnType<typeof novaOf>> }) {
  const cl = costumeLook(n);
  if (!cl) return null;
  const c = cl.body;
  const inner = cl.belly === c ? lt(c, 0.45) : cl.belly;
  const band = <path d="M64 47 Q100 24 136 47" fill="none" stroke={dk(c, 0.1)} strokeWidth="5" strokeLinecap="round" />;
  switch (cl.ears) {
    case 'ponta':
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <path d={`M${100 + s * 14} 34 L${100 + s * 27} 10 L${100 + s * 34} 40 Z`} fill={c} stroke={c} strokeWidth="4" strokeLinejoin="round" />
              <path d={`M${100 + s * 19} 34 L${100 + s * 27} 18 L${100 + s * 30} 37 Z`} fill={inner} />
            </g>
          ))}
          {band}
        </g>
      );
    case 'redonda':
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <circle cx={100 + s * 25} cy="30" r="10" fill={c} />
              <circle cx={100 + s * 25} cy="31" r="5" fill={inner} />
            </g>
          ))}
          {band}
        </g>
      );
    case 'olhos':
      return (
        <g>
          {band}
          {[-1, 1].map((s) => (
            <g key={s}>
              <circle cx={100 + s * 17} cy="28" r="10" fill={c} />
              <circle cx={100 + s * 17} cy="27" r="6" fill={WHITE} />
              <circle cx={100 + s * 17} cy="28" r="3" fill="#2B2224" />
            </g>
          ))}
        </g>
      );
    case 'elefante':
      // capuz de elefantinho: cobre o alto da cabeça, com as orelhonas abertas dos lados, os olhinhos e a
      // tromba caindo na testa (enroladinha na ponta)
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s} transform={`rotate(${s * 22} ${100 + s * 40} 34)`}>
              <ellipse cx={100 + s * 44} cy="34" rx="18" ry="21" fill={c} />
              <ellipse cx={100 + s * 46} cy="35" rx="11" ry="14" fill={mix(c, '#F6B8C8', 0.45)} />
            </g>
          ))}
          <path d="M62 52 C57 8 143 8 138 52 Q100 44 62 52 Z" fill={c} />
          <path d="M63 50 Q100 42 137 50" fill="none" stroke={dk(c, 0.1)} strokeWidth="5" strokeLinecap="round" />
          <path d="M84 16 Q86 9 92 9 M96 13 Q99 5 105 7" fill="none" stroke={dk(c, 0.12)} strokeWidth="3" strokeLinecap="round" />
          <circle cx="86" cy="31" r="3" fill="#2B2224" />
          <circle cx="114" cy="31" r="3" fill="#2B2224" />
          <circle cx="80" cy="38" r="3.4" fill="#F6A8B8" opacity="0.8" />
          <circle cx="120" cy="38" r="3.4" fill="#F6A8B8" opacity="0.8" />
          <path d="M100 30 Q99 44 101 52 Q103 59 109 58 Q113 57 112 52" fill="none" stroke={c} strokeWidth="10" strokeLinecap="round" />
          <path d="M95.5 40 h9 M96 46 h9" stroke={dk(c, 0.14)} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    case 'antena':
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <path d={`M${100 + s * 10} 34 Q${100 + s * 14} 18 ${100 + s * 22} 12`} stroke="#2B2224" strokeWidth="3" fill="none" strokeLinecap="round" />
              <circle cx={100 + s * 23} cy="12" r="4.5" fill="#2B2224" />
            </g>
          ))}
          <path d="M64 47 Q100 24 136 47" fill="none" stroke="#2B2224" strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    default:
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s} transform={`rotate(${s * 10} ${100 + s * 14} 34)`}>
              <ellipse cx={100 + s * 14} cy="12" rx="8" ry="22" fill={c} />
              <ellipse cx={100 + s * 14} cy="14" rx="4" ry="15" fill={inner} />
            </g>
          ))}
          {band}
        </g>
      );
  }
}

/** Rabo da fantasia (atrás do corpo), na posição do rabo de cada pose. */
export function NovaRabo({ n, pose }: { n: NonNullable<ReturnType<typeof novaOf>>; pose: NovaPose }) {
  const cl = costumeLook(n);
  if (!cl?.tail) return null;
  const at: Record<NovaPose, [number, number, number]> = { pe: [142, 158, 0], senta: [150, 140, 10], dorme: [172, 96, 40], anda: [128, 132, -10] };
  const [x, y, a] = at[pose];
  const c = cl.body;
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      {cl.tail === 'fofa' ? (
        <g>
          <path d="M-4 6 C10 4 30 -6 34 -28 C38 -48 22 -58 12 -46 C4 -36 18 -22 6 -10 C0 -4 -8 0 -4 6 Z" fill={c} />
          <path d="M34 -28 C38 -48 22 -58 12 -46 C16 -40 24 -40 30 -30 Z" fill={cl.belly} />
        </g>
      ) : cl.tail === 'ferrao' ? (
        <path d="M-2 -6 L18 0 L-2 6 Z" fill="#2B2224" stroke="#2B2224" strokeWidth="3" strokeLinejoin="round" />
      ) : (
        <circle cx="6" cy="0" r="10" fill={cl.belly === c ? lt(c, 0.4) : cl.belly} />
      )}
    </g>
  );
}

// --------------------------------------------------------------------------- chapéus e óculos (quadro do rosto)
/** Estrelinha de cinco pontas (para os enfeites dos chapéus). */
const starP = (x: number, y: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    return `${i ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)}`;
  }).join(' ') + ' Z';
export const NOVO_CHAPEU = new Set(['n-gorro', 'n-bone', 'n-balde', 'n-boina', 'n-laco', 'n-flores', 'n-festa', 'n-coroa', 'n-noel', 'n-rena', 'n-fedora', 'n-tiara', 'n-mago']);
export const NOVO_OCULOS = new Set(['n-redondo', 'n-coracao', 'n-estrela', 'n-quadrado']);
export const NOVO_PESCOCO = new Set(['n-cachecol', 'n-bandana', 'n-gravata', 'n-coleira', 'n-sininho']);

/**
 * Chapéu da coleção nova, no quadro do rosto. Medido na cabeça do Lumbi: o alto da cabeça fica em y 35 e,
 * entre as orelhas (que nascem em x 64 e 141, altura 43), a cabeça tem uns 70 de largura. O chapéu senta
 * no alto da cabeça, entre as orelhas, sem descer até os olhos (y 70 para baixo).
 */
export function NovaHat({ base, c1, c2 }: { base: string; c1: string; c2: string }) {
  switch (base) {
    case 'n-gorro':
      // gorro de tricô com pompom: cobre o alto da cabeça, a barra dobrada passa por cima do começo das orelhas
      return (
        <g>
          <circle cx="100" cy="11" r="8" fill={c2} />
          <path d="M64 50 C60 12 140 12 136 50 Z" fill={c1} />
          <path d="M68 34 Q100 25 132 34 L134 40 Q100 31 66 40 Z" fill={c2} />
          <rect x="59" y="45" width="82" height="12" rx="6" fill={dk(c1, 0.12)} />
          {Array.from({ length: 8 }, (_, i) => <rect key={i} x={65 + i * 10} y="47.5" width="2" height="7" rx="1" fill={WHITE} opacity="0.25" />)}
        </g>
      );
    case 'n-bone':
      // boné: copa no alto da cabeça e a aba curtinha para a frente
      return (
        <g>
          <path d="M66 50 C62 16 138 16 134 50 Z" fill={c1} />
          <path d="M100 19 V50" stroke={dk(c1, 0.1)} strokeWidth="2" />
          <circle cx="100" cy="19" r="3.6" fill={dk(c1, 0.12)} />
          <circle cx="100" cy="36" r="6" fill={c2} />
          <path d="M62 48 Q100 43 138 48 Q132 59 100 60 Q68 59 62 48 Z" fill={dk(c1, 0.14)} />
        </g>
      );
    case 'n-balde':
      // chapéu de pescador: copa redondinha, faixa e aba curta caída
      return (
        <g>
          <path d="M70 48 Q68 18 100 16 Q132 18 130 48 Z" fill={c1} />
          <rect x="69" y="37" width="62" height="7" fill={c2} />
          <path d="M54 54 Q60 44 100 44 Q140 44 146 54 Q100 50 54 54 Z" fill={dk(c1, 0.08)} stroke={dk(c1, 0.08)} strokeWidth="4" strokeLinejoin="round" />
        </g>
      );
    case 'n-boina':
      return (
        <g transform="rotate(-10 100 40)">
          <ellipse cx="97" cy="38" rx="40" ry="12" fill={c1} />
          <ellipse cx="97" cy="45" rx="34" ry="4.5" fill={dk(c1, 0.12)} />
          <rect x="95" y="22" width="5" height="7" rx="2.5" fill={dk(c1, 0.2)} />
        </g>
      );
    case 'n-laco':
      return (
        <g transform="translate(126 40) rotate(16) scale(0.75)">
          <path d="M0 0 C-10 -14 -28 -16 -28 -2 C-28 12 -10 12 0 0 Z" fill={c1} />
          <path d="M0 0 C10 -14 28 -16 28 -2 C28 12 10 12 0 0 Z" fill={c1} />
          <circle r="6.5" fill={dk(c1, 0.12)} />
        </g>
      );
    case 'n-flores': {
      const pts = [-0.85, -0.5, -0.17, 0.17, 0.5, 0.85].map((t) => [100 + t * 38, 44 - Math.cos(t * 1.5) * 9] as const);
      return (
        <g>
          {pts.map(([x, y], i) => (
            <g key={i}>
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 4} cy={y + Math.sin((a * Math.PI) / 180) * 4} r="3.5" fill={i % 2 ? c2 : c1} />
              ))}
              <circle cx={x} cy={y} r="2.6" fill="#FFD66B" />
            </g>
          ))}
        </g>
      );
    }
    case 'n-festa':
      return (
        <g transform="rotate(8 100 40)">
          <path d="M84 42 L100 4 L116 42 Z" fill={c1} stroke={c1} strokeWidth="3" strokeLinejoin="round" />
          <path d="M92 22 L108 22 M88 32 L112 32" stroke={c2} strokeWidth="3.4" />
          <circle cx="100" cy="2" r="5" fill={c2} />
        </g>
      );
    case 'n-noel':
      // gorro de Papai Noel: copa vermelha que cai para o lado, barra de pelúcia e pompom
      return (
        <g>
          <path d="M64 50 C60 10 110 4 130 18 C142 26 150 40 152 56 Q146 46 136 44 L136 50 Z" fill={c1} />
          <circle cx="153" cy="60" r="8" fill={c2} />
          <rect x="58" y="42" width="84" height="15" rx="7.5" fill={c2} />
        </g>
      );
    case 'n-rena':
      // tiara de rena: arco e dois chifrinhos com uma orelhinha de cada lado
      return (
        <g>
          {[-1, 1].map((sx) => (
            <g key={sx} transform={`translate(${100 + sx * 22} 30) scale(${sx} 1)`}>
              <path d="M0 0 L4 -26 M2 -14 L14 -20 M3 -20 L-4 -30" stroke={c1} strokeWidth="5.5" strokeLinecap="round" fill="none" />
              <ellipse cx="14" cy="6" rx="5" ry="8" fill={c1} transform="rotate(55 14 6)" />
            </g>
          ))}
          <path d="M64 47 Q100 22 136 47" fill="none" stroke={c2} strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case 'n-mago':
      // chapéu de mago(a): aba larga encaixada no alto da cabeça (passa por cima da raiz das orelhas), cone alto
      // que tomba de leve para o lado, faixa (c2), estrelinhas e uma lua
      return (
        <g>
          <path d="M70 47 Q76 20 92 -2 Q104 -20 124 -26 Q114 -12 116 6 Q120 26 130 47 Z" fill={c1} />
          <path d="M104 -12 Q114 -20 124 -26 Q114 -12 116 6 Q120 26 130 47 H118 Q110 20 104 -12 Z" fill={dk(c1, 0.12)} />
          <path d="M80 30 Q84 14 94 2" stroke={WHITE} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.35" />
          <path d="M71 41 Q100 34 129 41 L130 47 Q100 40 70 47 Z" fill={c2} />
          <path d="M46 53 Q52 43 100 43 Q148 43 154 53 Q150 59 100 56 Q50 59 46 53 Z" fill={dk(c1, 0.05)} />
          <path d="M56 51 Q100 46 144 51" stroke={WHITE} strokeWidth="1.6" fill="none" opacity="0.3" />
          <path d={starP(96, 20, 6)} fill={c2} />
          <path d={starP(110, 0, 4)} fill={c2} />
          <path d="M84 30 a5 5 0 1 0 5 6 a4 4 0 1 1 -5 -6 Z" fill={c2} />
          <circle cx="124" cy="-26" r="4.4" fill={c2} />
        </g>
      );
    case 'n-fedora':
      // chapéu fedora: copa reta em cima (cantinhos arredondados), faixa (c2) e aba larga
      return (
        <g>
          <path d="M70 46 L72.5 24 Q73.5 18 80 18 H120 Q126.5 18 127.5 24 L130 46 Z" fill={c1} />
          <rect x="69.5" y="36" width="61" height="9" fill={c2} />
          <path d="M48 52 Q54 42 100 42 Q146 42 152 52 Q148 57 100 54 Q52 57 48 52 Z" fill={dk(c1, 0.07)} />
          <path d="M80 22 Q76 28 76 34" stroke={WHITE} strokeWidth="2.6" fill="none" strokeLinecap="round" opacity="0.35" />
        </g>
      );
    case 'n-tiara':
      // tiara: um arquinho fino com três pontas arredondadas e uma pedrinha de coração no meio
      return (
        <g>
          <path d="M72 46 Q100 30 128 46" fill="none" stroke={dk(c1, 0.06)} strokeWidth="5" strokeLinecap="round" />
          <path d="M80 42 L82 28 L90 36 L100 20 L110 36 L118 28 L120 42 Q100 34 80 42 Z" fill={c1} stroke={c1} strokeWidth="3.4" strokeLinejoin="round" />
          {[[82, 27], [118, 27]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill={c1} />)}
          <circle cx="100" cy="19" r="3.4" fill={c1} />
          <path d="M100 39 C92 34 94 27 97.5 28 C98.8 28.3 99.6 29.2 100 30.3 C100.4 29.2 101.2 28.3 102.5 28 C106 27 108 34 100 39 Z" fill={c2} />
          <circle cx="86" cy="37" r="1.8" fill={WHITE} opacity="0.8" />
          <circle cx="114" cy="37" r="1.8" fill={WHITE} opacity="0.8" />
        </g>
      );
    case 'n-coroa':
      return (
        <g>
          <path d="M76 44 L77 24 L88 33 L100 18 L112 33 L123 24 L124 44 Z" fill={c1} stroke={c1} strokeWidth="3" strokeLinejoin="round" />
          <rect x="75" y="39" width="50" height="7" rx="3.5" fill={dk(c1, 0.14)} />
          <circle cx="100" cy="31" r="3.4" fill={c2} />
        </g>
      );
    default:
      return null;
  }
}

/** Óculos da coleção nova (olhos em 75 e 125, altura 80). */
export function NovaGlasses({ base, c1, c2 }: { base: string; c1: string; c2: string }) {
  switch (base) {
    case 'n-redondo':
      return (
        <g fill="none" stroke={c1} strokeWidth="4">
          <circle cx="75" cy="80" r="15" fill={WHITE} fillOpacity="0.18" />
          <circle cx="125" cy="80" r="15" fill={WHITE} fillOpacity="0.18" />
          <path d="M90 79 Q100 73 110 79" />
        </g>
      );
    case 'n-coracao': {
      const h = (x: number) => `M${x} 95 C${x - 22} 82 ${x - 17} 64 ${x - 7} 66 C${x - 3} 67 ${x - 1} 70 ${x} 73 C${x + 1} 70 ${x + 3} 67 ${x + 7} 66 C${x + 17} 64 ${x + 22} 82 ${x} 95 Z`;
      return (
        <g>
          <path d={h(75)} fill={c2} fillOpacity="0.75" stroke={c1} strokeWidth="3.4" strokeLinejoin="round" />
          <path d={h(125)} fill={c2} fillOpacity="0.75" stroke={c1} strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M92 76 Q100 72 108 76" stroke={c1} strokeWidth="3.4" fill="none" />
        </g>
      );
    }
    case 'n-quadrado':
      // óculos de armação grossa, lentes quadradinhas de cantos redondos
      return (
        <g fill="none" stroke={c1} strokeWidth="4.6">
          <rect x="58" y="69" width="34" height="25" rx="7" fill={WHITE} fillOpacity="0.2" />
          <rect x="108" y="69" width="34" height="25" rx="7" fill={WHITE} fillOpacity="0.2" />
          <path d="M92 77 Q100 73 108 77" />
        </g>
      );
    case 'n-estrela': {
      const st = (x: number) => `M${x} 62 L${x + 5.6} 74 L${x + 19} 75 L${x + 9} 84 L${x + 12} 97 L${x} 90 L${x - 12} 97 L${x - 9} 84 L${x - 19} 75 L${x - 5.6} 74 Z`;
      return (
        <g>
          <path d={st(75)} fill={c2} fillOpacity="0.8" stroke={c1} strokeWidth="3.4" strokeLinejoin="round" />
          <path d={st(125)} fill={c2} fillOpacity="0.8" stroke={c1} strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M93 80 Q100 76 107 80" stroke={c1} strokeWidth="3.4" fill="none" />
        </g>
      );
    }
    default:
      return null;
  }
}

/** Acessório de pescoço da coleção nova, no corpo de frente (o pescoço fica em 100, 97). */
export function NovaPescoco({ base, c1, c2 }: { base: string; c1: string; c2: string }) {
  switch (base) {
    case 'n-cachecol':
      return (
        <g>
          <path d="M112 104 L122 136 Q123 140 119 140 L109 140 Q106 140 106 136 L104 106 Z" fill={c1} />
          <rect x="106" y="128" width="16" height="4" fill={c2} />
          <path d="M70 97 Q100 114 130 97" fill="none" stroke={c1} strokeWidth="13" strokeLinecap="round" />
          <path d="M84 104 L86 99 M100 107 L100 102 M116 104 L114 99" stroke={c2} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'n-bandana':
      return (
        <g>
          <path d="M72 98 Q100 110 128 98 L100 132 Z" fill={c1} stroke={c1} strokeWidth="4" strokeLinejoin="round" />
          {[[90, 108], [108, 108], [99, 120]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.6" fill={c2} />)}
        </g>
      );
    case 'n-gravata':
      return (
        <g transform="translate(100 106)">
          <path d="M0 0 L-16 -9 Q-19 0 -16 9 Z" fill={c1} stroke={c1} strokeWidth="3" strokeLinejoin="round" />
          <path d="M0 0 L16 -9 Q19 0 16 9 Z" fill={c1} stroke={c1} strokeWidth="3" strokeLinejoin="round" />
          <circle r="4.5" fill={dk(c1, 0.14)} />
        </g>
      );
    case 'n-coleira':
      return (
        <g>
          <path d="M70 98 Q100 112 130 98" fill="none" stroke={c1} strokeWidth="7" strokeLinecap="round" />
          <circle cx="100" cy="116" r="7" fill={c2} />
          <circle cx="100" cy="116" r="3" fill={dk(c2, 0.25)} />
        </g>
      );
    case 'n-sininho':
      return (
        <g>
          <path d="M70 98 Q100 112 130 98" fill="none" stroke={c1} strokeWidth="7" strokeLinecap="round" />
          <path d="M100 108 Q89 109 89 123 L111 123 Q111 109 100 108 Z" fill={c2} />
          <rect x="88" y="121" width="24" height="4" rx="2" fill={dk(c2, 0.14)} />
          <circle cx="100" cy="126.5" r="2.6" fill={dk(c2, 0.3)} />
          <path d="M94 114 Q95 111 98 111" stroke={WHITE} strokeWidth="1.8" fill="none" opacity="0.7" />
        </g>
      );
    default:
      return null;
  }
}

/** A peça tem miniatura própria (é da coleção nova)? */
export function hasNovaThumb(id: string): boolean {
  const base = itemById(id)?.base ?? '';
  return NOVO_CHAPEU.has(base) || NOVO_OCULOS.has(base) || NOVO_PESCOCO.has(base) || !!novaOf(id) || !!pecaOf(id);
}

/** Miniatura da peça sozinha (vitrine da loja e da Bolsa): a roupa dobradinha de frente, sem o Lumbi. */
export function NovaThumb({ id }: { id: string }) {
  const peca = pecaOf(id);
  if (peca) return <PecaThumb u={peca} />;
  return <NovaThumbArt id={id} />;
}
function NovaThumbArt({ id }: { id: string }) {
  const it = itemById(id);
  const base = it?.base ?? '';
  const c1 = it?.c1 ?? '#7EC8E3';
  const c2 = it?.c2 ?? WHITE;
  if (NOVO_CHAPEU.has(base))
    return (
      <svg viewBox="50 -2 100 64" className="block h-full w-full overflow-visible" aria-hidden="true">
        <NovaHat base={base} c1={c1} c2={c2} />
      </svg>
    );
  if (NOVO_OCULOS.has(base))
    return (
      <svg viewBox="36 50 128 60" className="block h-full w-full overflow-visible" aria-hidden="true">
        <NovaGlasses base={base} c1={c1} c2={c2} />
      </svg>
    );
  if (NOVO_PESCOCO.has(base))
    return (
      <svg viewBox="62 88 76 56" className="block h-full w-full overflow-visible" aria-hidden="true">
        <NovaPescoco base={base} c1={c1} c2={c2} />
      </svg>
    );
  const n = novaOf(id);
  if (!n) return null;
  return <GarmentFlat n={n} />;
}

/** Cor da calça/bermuda do conjunto. */
export function pantsOf(n: NonNullable<ReturnType<typeof novaOf>>): string {
  if (n.def.bottom === 'salopete') return n.c1;
  return n.def.bottom === 'jardineira' || n.def.matching ? n.c1 : n.def.top?.vest ? dk(n.c1, 0.05) : n.c2;
}

/** A roupa "no cabide": o corpo da blusa, as mangas abertas e a calça embaixo, tudo chapado. */
function GarmentFlat({ n }: { n: NonNullable<ReturnType<typeof novaOf>> }) {
  // id único por desenho: com o mesmo id repetido na tela, o recorte de uma cópia escondida "some" e a roupa vaza
  const rid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const uid = `t${n.base}${n.c1.slice(1)}${n.c2.slice(1)}${rid}`;
  const sleeve = novaSleeve(n);
  const cl = costumeLook(n);
  const bodyD = 'M72 98 Q100 92 128 98 L138 112 Q144 150 136 186 Q100 194 64 186 Q56 150 62 112 Z';
  const hasBottom = !!n.def.bottom && !isSkirt(n.def.bottom) && !cl;
  const skirt = skirtOf(n);
  // fantasia: macacão de corpo inteiro com a barriguinha e o arquinho de orelhas por cima
  if (cl)
    return (
      <svg viewBox="25 58 150 150" data-fit="fixo" className="block h-full w-full overflow-visible" aria-hidden="true">
        <NovaRabo n={n} pose="pe" />
        <g transform="translate(0 6)">
          <MacacaoThumb cor={cl.body} barriga={cl.belly !== cl.body ? cl.belly : undefined} listras={cl.stripes} />
          {cl.bow && <Bow x={100} y={114} k={1.1} c={cl.bow} />}
        </g>
        <g transform="translate(100 86) scale(0.72) translate(-100 -40)">
          <NovaCapuz n={n} />
        </g>
      </svg>
    );
  return (
    // o corpo é recortado (clipPath) e a caixa do navegador conta a parte escondida: o quadro já vem certo, sem reenquadrar
    <svg viewBox="40 84 120 112" data-fit="fixo" className="block h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <clipPath id={`b${uid}`}>
          <path d={bodyD} />
          {skirt && <path d={skirt} />}
        </clipPath>
      </defs>
      {cl && n.def.costume && <NovaRabo n={n} pose="pe" />}
      {sleeve &&
        [-1, 1].map((s) => (
          <g key={s}>
            <path d={`M${100 + s * 30} 100 Q${100 + s * 46} 104 ${100 + s * 58} 134 L${100 + s * 44} 142 Q${100 + s * 38} 124 ${100 + s * 32} 120 Z`} fill={sleeve} stroke={sleeve} strokeWidth="4" strokeLinejoin="round" />
            <path d={`M${100 + s * 57} 134 L${100 + s * 44} 141`} stroke={dk(sleeve, 0.16)} strokeWidth="5" strokeLinecap="round" />
          </g>
        ))}
      {hasBottom && (
        <g>
          <path d={n.def.bottom === 'bermuda' ? 'M66 150 H134 L136 182 H104 L100 168 L96 182 H64 Z' : 'M66 150 H134 L136 198 H104 L100 172 L96 198 H64 Z'} fill={pantsOf(n)} stroke={pantsOf(n)} strokeWidth="4" strokeLinejoin="round" />
        </g>
      )}
      <g clipPath={`url(#b${uid})`}>
        <NovaCorpo n={n} pose="pe" uid={uid} />
      </g>
      {cl && (
        <g transform="translate(100 84) scale(0.6) translate(-100 -40)">
          <NovaCapuz n={n} />
        </g>
      )}
    </svg>
  );
}

/** Peças vistas de perfil (andando), desenhadas no quadro do desenho andando (dogSprites anda): olho em (52 58),
 *  queixo em (26 98), nuca em (113 99), orelha começando em x 84. Só aparece o que se veria de lado de verdade. */
function itemColors(id: string | null, set: Set<string>) {
  const it = id ? itemById(id) : undefined;
  const base = it?.base;
  if (!base || !set.has(base)) return null;
  return { base, c1: it?.c1 ?? '#2B2224', c2: it?.c2 ?? WHITE };
}

/** Óculos de lado: a lente fica na frente do olho, vista quase de quina (fininha), sem haste (ela não aparece por
 *  cima da orelha). Óculos antigos não aparecem de perfil. */
export function NovaGlassesSide({ id }: { id: string | null }) {
  const v = itemColors(id, NOVO_OCULOS);
  if (!v) return null;
  const { base, c1, c2 } = v;
  // a lente (do tamanho da de frente) achatada pela perspectiva: sx é o quanto ela aparece de lado
  const lente = (cx: number, cy: number, sx: number, sy: number, key: string) => {
    const P = (x: number, y: number) => `${(cx + x * sx).toFixed(1)} ${(cy + y * sy).toFixed(1)}`;
    if (base === 'n-coracao')
      return <path key={key} d={`M${P(0, 12)} C${P(-17, 2)} ${P(-13, -12)} ${P(-6, -12)} C${P(-2, -11)} ${P(0, -9)} ${P(0, -6)} C${P(0, -9)} ${P(2, -11)} ${P(6, -12)} C${P(13, -12)} ${P(17, 2)} ${P(0, 12)} Z`} fill={c2} fillOpacity="0.75" stroke={c1} strokeWidth="2.2" strokeLinejoin="round" />;
    if (base === 'n-estrela') {
      const pts = Array.from({ length: 10 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 ? 5.5 : 13;
        return P(Math.cos(a) * r, Math.sin(a) * r + 1).replace(' ', ',');
      }).join(' ');
      return <polygon key={key} points={pts} fill={c2} fillOpacity="0.85" stroke={c1} strokeWidth="2.2" strokeLinejoin="round" />;
    }
    if (base === 'n-quadrado') return <rect key={key} x={cx - 13 * sx} y={cy - 10 * sy} width={26 * sx} height={20 * sy} rx={5 * sx} fill={WHITE} fillOpacity="0.2" stroke={c1} strokeWidth="3" />;
    return <ellipse key={key} cx={cx} cy={cy} rx={11 * sx} ry={11 * sy} fill={WHITE} fillOpacity="0.2" stroke={c1} strokeWidth="2.6" />;
  };
  return (
    <g>
      {/* lente de lá (atrás do focinho, quase toda escondida pela perspectiva) e a ponte por cima do nariz */}
      {lente(25, 58, 0.3, 0.86, 'la')}
      <path d="M28 55 Q35 51 43 55" stroke={c1} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {lente(48, 59, 0.55, 1, 'ca')}
    </g>
  );
}

/** Peças de pescoço de lado: a volta em torno do pescoço (do queixo até a nuca) e só a parte da frente que se veria. */
const NECK_SIDE = 'M24 103 Q62 107 101 96';
export function NovaPescocoSide({ id }: { id: string | null }) {
  const v = itemColors(id, NOVO_PESCOCO);
  if (!v) return null;
  const { base, c1, c2 } = v;
  switch (base) {
    case 'n-cachecol':
      // cachecol: a volta grossa no pescoço (some atrás da orelha) e as duas pontas soltas balançando para trás
      return (
        <g>
          <path d="M97 98 Q108 100 120 97 L122 104 Q110 107 98 105 Z" fill={dk(c1, 0.08)} />
          <path d="M96 101 Q105 108 116 113 L112 119 Q101 113 93 106 Z" fill={c1} />
          <path d="M118 97.5 L120 104.5 M113.5 114 L110 118" stroke={c2} strokeWidth="2.4" />
          <path d={NECK_SIDE} fill="none" stroke={c1} strokeWidth="9" />
          <path d="M42 102 L43 108 M62 101.5 L61.5 107.5 M81 98.5 L80 104.5" stroke={c2} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'n-bandana':
      // lenço: a tira em volta do pescoço e o triângulo na frente do peito, visto de quina
      return (
        <g>
          <path d={NECK_SIDE} fill="none" stroke={c1} strokeWidth="5" />
          <path d="M23 101 L42 105 L28 120 Z" fill={c1} stroke={c1} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="31" cy="107.5" r="1.9" fill={c2} />
          <circle cx="29" cy="114" r="1.6" fill={c2} />
        </g>
      );
    case 'n-gravata':
      // gravatinha borboleta: a tirinha no pescoço e o laço na garganta, visto de lado
      return (
        <g>
          <path d={NECK_SIDE} fill="none" stroke={dk(c1, 0.14)} strokeWidth="2.4" />
          <path d="M29 103.5 L41 97.5 Q43.5 103.5 41 109.5 Z" fill={c1} stroke={c1} strokeWidth="2" strokeLinejoin="round" />
          <path d="M29 103.5 L25 99.5 Q23.8 103.5 25 107.5 Z" fill={dk(c1, 0.1)} stroke={dk(c1, 0.1)} strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="29" cy="103.5" r="3.4" fill={dk(c1, 0.16)} />
        </g>
      );
    case 'n-coleira':
      // coleira: a volta no pescoço e a plaquinha pendurada na frente
      return (
        <g>
          <path d={NECK_SIDE} fill="none" stroke={c1} strokeWidth="6" />
          <circle cx="27" cy="110" r="4.6" fill={c2} />
          <circle cx="27" cy="110" r="1.8" fill={dk(c2, 0.25)} />
        </g>
      );
    case 'n-sininho':
      // coleira de Natal: a volta no pescoço e o sininho dourado pendurado na frente
      return (
        <g>
          <path d={NECK_SIDE} fill="none" stroke={c1} strokeWidth="6" />
          <path d="M28 106 Q22 107 22 115 L35 115 Q35 107 28 106 Z" fill={c2} />
          <circle cx="28.5" cy="116" r="1.8" fill={dk(c2, 0.3)} />
          <path d="M25 110 Q26 108 28 108" stroke={WHITE} strokeWidth="1.2" fill="none" opacity="0.7" />
        </g>
      );
    default:
      return null;
  }
}

/**
 * Chapéus de lado (andando), desenhados no quadro do desenho andando (dogSprites anda). A cabeça de perfil vai da
 * testa (20 44) ao alto (73 7) e à nuca (128 32); a orelha nasce em cima (x 83–107, y 14–20). O chapéu abraça o
 * crânio e a beirada passa por cima da raiz da orelha, que sai por baixo dele, como numa cabeça de verdade.
 */
export function NovaHatSide({ id }: { id: string | null }) {
  const v = itemColors(id, NOVO_CHAPEU);
  if (!v) return null;
  const { base, c1, c2 } = v;
  switch (base) {
    case 'n-gorro':
      return (
        <g>
          <path d="M19 45 C12 -6 128 -14 130 33 Z" fill={c1} />
          <path d="M13 22 Q70 4 132 14 L132 21 Q70 12 14 30 Z" fill={c2} />
          <path d="M16 36 Q70 24 131 24 L132 36 Q70 37 18 48 Z" fill={dk(c1, 0.08)} />
          {[28, 42, 56, 70, 84, 98, 112, 124].map((x, i) => (
            <path key={i} d={`M${x} ${33.5 - (x - 20) * 0.1} v8`} stroke={dk(c1, 0.18)} strokeWidth="1.6" strokeLinecap="round" />
          ))}
          <circle cx="70" cy="-4" r="8" fill={c2} />
        </g>
      );
    case 'n-bone':
      return (
        <g>
          <path d="M21 43 C16 -3 126 -11 127 33 Q74 31 21 43 Z" fill={c1} />
          <path d="M68 2 Q78 18 76 37" stroke={dk(c1, 0.12)} strokeWidth="2" fill="none" />
          <circle cx="68" cy="2" r="3.6" fill={dk(c1, 0.12)} />
          <circle cx="96" cy="20" r="5.5" fill={c2} />
          <path d="M24 39 Q2 36 -10 46 Q6 51 29 45 Z" fill={dk(c1, 0.16)} />
        </g>
      );
    case 'n-balde':
      return (
        <g>
          <path d="M26 38 C22 2 122 -6 122 30 Z" fill={c1} />
          <path d="M25 29 Q72 18 122 22 L122 30 Q72 28 26 38 Z" fill={c2} />
          <path d="M8 44 Q70 30 139 29 Q144 35 137 38 Q72 37 15 51 Q6 49 8 44 Z" fill={dk(c1, 0.1)} />
        </g>
      );
    case 'n-boina':
      return (
        <g>
          <path d="M17 38 C8 6 74 -12 130 6 C148 13 142 33 126 32 Q72 27 17 38 Z" fill={c1} />
          <path d="M22 38 Q72 27 124 31 L124 37 Q72 34 23 45 Z" fill={dk(c1, 0.14)} />
          <rect x="62" y="-6" width="5" height="8" rx="2.5" fill={dk(c1, 0.2)} />
        </g>
      );
    case 'n-laco':
      // laço preso no alto da cabeça, em cima da raiz da orelha
      return (
        <g transform="translate(90 15) rotate(8) scale(0.72)">
          <path d="M0 0 C-10 -14 -28 -16 -28 -2 C-28 12 -10 12 0 0 Z" fill={c1} />
          <path d="M0 0 C10 -14 28 -16 28 -2 C28 12 10 12 0 0 Z" fill={dk(c1, 0.08)} />
          <circle r="6.5" fill={dk(c1, 0.14)} />
        </g>
      );
    case 'n-flores': {
      // coroa de flores em volta da cabeça: da testa até atrás da orelha
      const pts = [0, 0.16, 0.32, 0.48, 0.64, 0.8, 0.96].map((t) => {
        const x = (1 - t) * (1 - t) * 22 + 2 * (1 - t) * t * 70 + t * t * 126;
        const y = (1 - t) * (1 - t) * 40 + 2 * (1 - t) * t * 16 + t * t * 28;
        return [x, y, 1.1 - t * 0.25] as const;
      });
      return (
        <g>
          <path d="M22 40 Q70 16 126 28" fill="none" stroke="#7CCB8E" strokeWidth="3" />
          {pts.map(([x, y, sc], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${sc})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 4.4} cy={Math.sin((a * Math.PI) / 180) * 4.4} r="3.9" fill={i % 2 ? c2 : c1} />
              ))}
              <circle r="2.8" fill="#FFD66B" />
            </g>
          ))}
        </g>
      );
    }
    case 'n-festa':
      return (
        <g transform="rotate(6 72 10)">
          <path d="M52 14 Q72 6 92 12 L70 -36 Z" fill={c1} stroke={c1} strokeWidth="3" strokeLinejoin="round" />
          <path d="M61 -9 Q71 -12 80 -10 M56 3 Q72 -2 86 1" stroke={c2} strokeWidth="3.4" fill="none" />
          <circle cx="70" cy="-38" r="5.5" fill={c2} />
        </g>
      );
    case 'n-mago':
      // de lado: aba larga por cima da raiz da orelha e o cone tombando para trás
      return (
        <g>
          <path d="M30 36 Q40 0 64 -22 Q82 -38 108 -40 Q92 -26 92 -6 Q96 16 120 32 Z" fill={c1} />
          <path d="M84 -30 Q96 -38 108 -40 Q92 -26 92 -6 Q96 16 120 32 H106 Q86 10 84 -30 Z" fill={dk(c1, 0.12)} />
          <path d="M29 28 Q74 18 121 24 L121 32 Q74 27 30 36 Z" fill={c2} />
          <path d="M2 42 Q60 24 144 26 Q152 31 146 36 Q74 33 10 50 Q0 48 2 42 Z" fill={dk(c1, 0.05)} />
          <path d={starP(58, 6, 5.5)} fill={c2} />
          <path d={starP(76, -14, 3.6)} fill={c2} />
          <circle cx="108" cy="-40" r="4.2" fill={c2} />
        </g>
      );
    case 'n-fedora':
      // fedora de lado: copa reta em cima, faixa e a aba larga passando por cima da raiz da orelha
      return (
        <g>
          <path d="M28 36 L32 4 Q33 -2 40 -2 H108 Q115 -2 116 4 L122 32 Z" fill={c1} />
          <path d="M27 26 Q74 16 123 22 L123 31 Q74 26 28 36 Z" fill={c2} />
          <path d="M4 42 Q60 26 142 28 Q150 32 144 37 Q74 34 12 50 Q2 48 4 42 Z" fill={dk(c1, 0.07)} />
        </g>
      );
    case 'n-tiara':
      // tiara de lado: o arquinho em volta da cabeça e as pontinhas (a do meio, com a pedrinha, na frente)
      return (
        <g>
          <path d="M40 22 Q74 6 112 14" fill="none" stroke={dk(c1, 0.06)} strokeWidth="5" strokeLinecap="round" />
          <path d="M44 19 L46 4 L56 12 L64 -4 L74 9 L86 2 L92 14 Q70 10 44 19 Z" fill={c1} stroke={c1} strokeWidth="3.4" strokeLinejoin="round" />
          <circle cx="64" cy="-5" r="3.2" fill={c1} />
          <path d="M66 16 C59 12 60 6 63 6.6 C64.2 6.9 65 7.6 65.4 8.6 C65.9 7.7 66.7 7 68 6.9 C71 6.7 72.6 12.3 66 16 Z" fill={c2} />
        </g>
      );
    case 'n-coroa':
      // coroa: um aro em volta da cabeça na altura da testa, com as pontas para cima
      return (
        <g>
          <path d="M23 30 L26 12 L38 22 L50 4 L60 18 L72 2 L82 16 L96 2 L104 16 L118 6 L124 22 Q72 16 23 30 Z" fill={c1} stroke={c1} strokeWidth="3" strokeLinejoin="round" />
          <path d="M22 28 Q72 16 125 20 L125 29 Q72 26 23 38 Z" fill={dk(c1, 0.14)} />
          <circle cx="44" cy="25" r="3.4" fill={c2} />
          <circle cx="74" cy="19" r="3.4" fill={c2} />
          <circle cx="104" cy="19" r="3" fill={c2} />
        </g>
      );
    case 'n-noel':
      // gorro de Papai Noel: abraça a cabeça, a ponta cai para trás e a barra de pelúcia branca passa por cima da orelha
      return (
        <g>
          <path d="M22 42 C16 -2 70 -14 104 -4 C124 2 140 16 148 34 Q140 24 128 24 L126 34 Z" fill={c1} />
          <circle cx="149" cy="38" r="8" fill={c2} />
          <path d="M14 36 Q70 22 132 25 Q136 31 132 37 Q70 36 16 50 Q10 43 14 36 Z" fill={c2} />
        </g>
      );
    case 'n-rena':
      // tiara de rena de lado: o arco passa por cima da cabeça e desce na frente da orelha (visto de quina),
      // com os dois chifres em pé no alto (o de lá um pouco atrás e mais escuro)
      return (
        <g>
          <g stroke={dk(c1, 0.14)} strokeWidth="5" strokeLinecap="round" fill="none">
            <path d="M80 7 L86 -20 M84 -10 L96 -16 M85 -16 L80 -27" />
          </g>
          <path d="M70 7.5 Q82 12 84 26 Q85 34 83 42" fill="none" stroke={c2} strokeWidth="5" strokeLinecap="round" />
          <g stroke={c1} strokeWidth="5.5" strokeLinecap="round" fill="none">
            <path d="M73 8 L66 -20 M68 -10 L55 -17 M67 -15 L72 -28" />
          </g>
        </g>
      );
    default:
      return null;
  }
}
