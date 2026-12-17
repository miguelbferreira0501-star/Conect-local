// Coleção nova de roupas (feita do zero). Tudo chapado, sem contorno e sem textura: a peça é uma cor lisa,
// um tom mais escuro nas barras (punho, gola, bainha) e detalhes simples (botões, bolso, um desenhinho).
// A mesma peça veste o Lumbi em todas as poses: em pé (de frente e de três-quartos), sentado, dormindo e
// andando. Cada pose tem os seus pontos (pescoço, peito, cintura, barra); o corpo de cada pose recorta a
// roupa, então ela nunca sai do corpo. Chapéus e óculos são desenhados no quadro do rosto (olhos em 75 e
// 125, altura 80), que cada pose já leva para a cabeça dela.
import type { ReactNode } from 'react';
import { mix } from '../room/kit';
import { itemById } from '../../data/items';

const dk = (c: string, t = 0.16) => mix(c, '#2B2140', t);
const lt = (c: string, t = 0.3) => mix(c, '#FFFFFF', t);
const WHITE = '#FFFFFF';

export type NovaPose = 'pe' | 'senta' | 'dorme' | 'anda';
type Motif = 'osso' | 'coracao' | 'patinha' | 'estrela' | 'raio' | 'nuvem';
type Front = 'botoes' | 'ziper' | 'bolso' | 'listras' | Motif;
interface Top {
  /** Gola: redonda (tricô), camisa (golinha branca), capuz (capuz caído nas costas), alta, polo. */
  collar?: 'redonda' | 'camisa' | 'capuz' | 'alta' | 'polo';
  front?: Front[];
  sleeves?: boolean;
  /** Barra mais comprida (vestido/capa). */
  long?: boolean;
  /** Colete por cima de uma camisa (c2): a frente abre em V e as mangas são da camisa. */
  vest?: boolean;
}
export interface NovaDef {
  top?: Top;
  bottom?: 'bermuda' | 'calca' | 'jardineira' | 'saia';
  costume?: 'raposa' | 'urso' | 'sapo' | 'abelha' | 'coelho';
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
  'n-raposa': { costume: 'raposa' },
  'n-urso': { costume: 'urso' },
  'n-sapo': { costume: 'sapo' },
  'n-abelha': { costume: 'abelha' },
  'n-coelho': { costume: 'coelho' },
};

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
  ears: 'ponta' | 'redonda' | 'olhos' | 'antena' | 'comprida';
  tail?: 'fofa' | 'bolinha' | 'ferrao';
  stripes?: string;
}
const COSTUME: Record<NonNullable<NovaDef['costume']>, (c1: string, c2: string) => CostumeLook> = {
  raposa: (c1, c2) => ({ body: c1, belly: c2, ears: 'ponta', tail: 'fofa' }),
  urso: (c1, c2) => ({ body: c1, belly: c2, ears: 'redonda', tail: 'bolinha' }),
  sapo: (c1, c2) => ({ body: c1, belly: c2, ears: 'olhos' }),
  abelha: (c1, c2) => ({ body: c1, belly: c1, ears: 'antena', tail: 'ferrao', stripes: c2 }),
  coelho: (c1, c2) => ({ body: c1, belly: c2, ears: 'comprida', tail: 'bolinha' }),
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
      </g>
    );
  }
  const top = def.top;
  const shirt = top?.vest ? c2 : c1;
  const pantsC = def.bottom === 'jardineira' || def.matching ? c1 : def.bottom ? (top?.vest ? dk(c1, 0.05) : c2) : null;
  const topC = def.bottom === 'jardineira' ? c2 : shirt;
  const hem = top?.long || def.bottom === 'saia' ? P.hemLong : P.hem;

  // ---------- dormindo: deitado de lado, sem frente; a blusa veste o tronco e a calça a parte de trás
  if (pose === 'dorme') {
    return (
      <g>
        <rect x="0" y="0" width={w} height={h} fill={top?.vest ? c1 : topC} />
        {top?.front?.includes('listras') && [100, 118, 136].map((x) => <rect key={x} x={x} y="0" width="7" height={h} fill={c2} />)}
        {pantsC && def.bottom !== 'saia' && <rect x="146" y="0" width={w} height={h} fill={pantsC} />}
        {pantsC && def.bottom !== 'saia' && <rect x="143" y="0" width="5" height={h} fill={dk(pantsC, 0.12)} />}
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
      {pantsC && def.bottom !== 'saia' && (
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
          {/* barra: um tom mais escuro */}
          <path d={hem} fill="none" stroke={dk(topC, 0.14)} strokeWidth="6" />
        </g>
      )}
      {/* saia: abre embaixo da blusa */}
      {def.bottom === 'saia' && pose === 'pe' && <path d="M66 150 Q100 156 134 150 L146 184 Q100 192 54 184 Z" fill={c1} />}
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
      {/* gola */}
      {top && pose !== 'anda' && <Collar kind={top.collar} x={nx} y={ny} k={k} c={topC} c2={top.vest ? WHITE : c2} vest={!!top.vest} />}
      {top && pose === 'anda' && <path d={`M${nx - 14} ${ny - 1} Q${nx} ${ny + 6} ${nx + 18} ${ny - 2}`} fill="none" stroke={dk(topC, 0.14)} strokeWidth="5" strokeLinecap="round" />}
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
          ) : f === 'listras' ? null : (
            <MotifArt key={f} m={f} x={top.front?.includes('ziper') ? cx + 15 * k : cx} y={top.front?.includes('ziper') ? cy - 6 * k : cy} s={top.front?.includes('ziper') ? 0.6 * k : 0.95 * k} c={c2} />
          ),
        )}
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
export const NOVO_CHAPEU = new Set(['n-gorro', 'n-bone', 'n-balde', 'n-boina', 'n-laco', 'n-flores', 'n-festa', 'n-coroa']);
export const NOVO_OCULOS = new Set(['n-redondo', 'n-sol', 'n-coracao', 'n-estrela']);
export const NOVO_PESCOCO = new Set(['n-cachecol', 'n-bandana', 'n-gravata', 'n-coleira']);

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
          <path d="M60 79 L53 80 M140 79 L147 80" strokeLinecap="round" />
        </g>
      );
    case 'n-sol':
      return (
        <g>
          <rect x="56" y="68" width="38" height="26" rx="11" fill={c2} />
          <rect x="106" y="68" width="38" height="26" rx="11" fill={c2} />
          <path d="M94 78 Q100 74 106 78 M56 78 L51 79 M144 78 L149 79" stroke={c1} strokeWidth="4" fill="none" strokeLinecap="round" />
          <rect x="56" y="68" width="38" height="26" rx="11" fill="none" stroke={c1} strokeWidth="3.4" />
          <rect x="106" y="68" width="38" height="26" rx="11" fill="none" stroke={c1} strokeWidth="3.4" />
          <path d="M64 74 L72 74 M114 74 L122 74" stroke={WHITE} strokeWidth="3" strokeLinecap="round" opacity="0.6" />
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
    default:
      return null;
  }
}

/** Miniatura da peça sozinha (vitrine da loja e da Bolsa): a roupa dobradinha de frente, sem o Lumbi. */
export function NovaThumb({ id }: { id: string }) {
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
  return n.def.bottom === 'jardineira' || n.def.matching ? n.c1 : n.def.top?.vest ? dk(n.c1, 0.05) : n.c2;
}

/** A roupa "no cabide": o corpo da blusa, as mangas abertas e a calça embaixo, tudo chapado. */
function GarmentFlat({ n }: { n: NonNullable<ReturnType<typeof novaOf>> }) {
  const uid = `t${n.base}${n.c1.slice(1)}${n.c2.slice(1)}`;
  const sleeve = novaSleeve(n);
  const cl = costumeLook(n);
  const bodyD = 'M72 98 Q100 92 128 98 L138 112 Q144 150 136 186 Q100 194 64 186 Q56 150 62 112 Z';
  const hasBottom = !!n.def.bottom && n.def.bottom !== 'saia' && !cl;
  return (
    <svg viewBox="40 84 120 112" className="block h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <clipPath id={`b${uid}`}>
          <path d={bodyD} />
          {n.def.bottom === 'saia' && <path d="M66 150 Q100 156 134 150 L146 184 Q100 192 54 184 Z" />}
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

/** Óculos de perfil (andando): uma lente só, no olho de perfil, e a haste indo para trás até a orelha.
 *  Desenhado no quadro do desenho andando (dogSprites anda). Óculos antigos não aparecem de perfil. */
const SIDE_EYE = { x: 54, y: 58 };
export function NovaGlassesSide({ id }: { id: string | null }) {
  const it = id ? itemById(id) : undefined;
  const base = it?.base;
  if (!base || !NOVO_OCULOS.has(base)) return null;
  const c1 = it?.c1 ?? '#2B2224';
  const c2 = it?.c2 ?? '#FFFFFF';
  const { x, y } = SIDE_EYE;
  const haste = <path d={`M${x + 9} ${y - 1} L${x + 27} ${y - 3}`} stroke={c1} strokeWidth="3" fill="none" strokeLinecap="round" />;
  const ponte = <path d={`M${x - 9} ${y - 1} L${x - 13} ${y}`} stroke={c1} strokeWidth="3" fill="none" strokeLinecap="round" />;
  let lente: ReactNode;
  switch (base) {
    case 'n-sol':
      lente = <rect x={x - 10} y={y - 9} width="20" height="18" rx="8" fill={c2} stroke={c1} strokeWidth="2.6" />;
      break;
    case 'n-coracao': {
      const h = `M${x} ${y + 10} C${x - 14} ${y + 2} ${x - 11} ${y - 10} ${x - 5} ${y - 9} C${x - 2} ${y - 8} ${x} ${y - 6} ${x} ${y - 4} C${x} ${y - 6} ${x + 2} ${y - 8} ${x + 5} ${y - 9} C${x + 11} ${y - 10} ${x + 14} ${y + 2} ${x} ${y + 10} Z`;
      lente = <path d={h} fill={c2} fillOpacity="0.75" stroke={c1} strokeWidth="2.4" strokeLinejoin="round" />;
      break;
    }
    case 'n-estrela': {
      const pts = Array.from({ length: 10 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 ? 5 : 11;
        return `${(x + Math.cos(a) * r * 0.85).toFixed(1)},${(y + 1 + Math.sin(a) * r).toFixed(1)}`;
      }).join(' ');
      lente = <polygon points={pts} fill={c2} fillOpacity="0.8" stroke={c1} strokeWidth="2.4" strokeLinejoin="round" />;
      break;
    }
    default:
      lente = <ellipse cx={x} cy={y} rx="8.5" ry="10" fill="#FFFFFF" fillOpacity="0.18" stroke={c1} strokeWidth="2.8" />;
  }
  return (
    <g>
      {haste}
      {ponte}
      {lente}
    </g>
  );
}
