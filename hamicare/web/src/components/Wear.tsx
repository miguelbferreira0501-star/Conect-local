// Peças desenhadas no Lumbi. Cada item da loja aponta para um modelo (`base`) e cores (`c1`, `c2`),
// então as variações de cor usam o mesmo desenho. Coordenadas no quadro 0–200 do Hamster.
import { itemById } from '../data/items';

import { ChapeuNoLumbi, chapeuOf } from './novo/chapeus';
import { NOVO_CHAPEU, NOVO_OCULOS, NOVO_PESCOCO, NovaGlasses, NovaHat, NovaPescoco } from './novo/roupas';

const INK = '#2B2224';
/** Peça da coleção nova (desenhada em novo/roupas.tsx): o modelo e as cores. */
function nova(id: string | null | undefined, set: Set<string>) {
  const it = id ? itemById(id) : undefined;
  return it?.base && set.has(it.base) ? { base: it.base, c1: it.c1 ?? '#7EC8E3', c2: it.c2 ?? '#FFFFFF' } : null;
}
export type Geo = { top: number; w: number; h: number; eyeY: number; hole?: { cx: number; cy: number; rx: number; ry: number } };

function look(id: string | null | undefined, c1: string, c2: string) {
  const it = id ? itemById(id) : undefined;
  return { base: it?.base ?? id ?? null, c1: it?.c1 ?? c1, c2: it?.c2 ?? c2 };
}

function heartPath(x: number, y: number, s: number) {
  const k = s / 12;
  return `M${x} ${y + 9 * k} C${x - 14 * k} ${y - 1 * k} ${x - 9 * k} ${y - 11 * k} ${x} ${y - 4 * k} C${x + 9 * k} ${y - 11 * k} ${x + 14 * k} ${y - 1 * k} ${x} ${y + 9 * k} Z`;
}
const star = (x: number, y: number, r: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push(`${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M${pts.join(' L')} Z`;
};
const sparkle = (x: number, y: number, r: number) => `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`;

/** A roupa esconde o coração da barriga? */
export function hidesHeart(roupa: string | null | undefined): boolean {
  const base = look(roupa, '', '').base;
  return !!base && !['tutu', 'capa', 'avental'].includes(base);
}

/** Capa: fica atrás do corpo. */
export function Cape({ id, geo }: { id: string | null | undefined; geo: Geo }) {
  const { base, c1 } = look(id, '#D7263D', '#A81C2E');
  if (base !== 'capa') return null;
  const { top, w, h } = geo;
  return <path d={`M${100 - w * 0.7} ${top + h * 0.5} L${100 - w - 10} 182 L${100 + w + 10} 182 L${100 + w * 0.7} ${top + h * 0.5} Z`} fill={c1} />;
}

export function Hat({ id, geo }: { id: string | null; geo: Geo }) {
  const ch = chapeuOf(id);
  if (ch) return <ChapeuNoLumbi {...ch} />;
  const nv = nova(id, NOVO_CHAPEU);
  if (nv) return <NovaHat {...nv} />;
  const { top, w, h } = geo;
  const L = look(id, '#FF5E7E', '#E2416A');
  const { c1, c2 } = L;
  const it = id ? itemById(id) : undefined;
  switch (L.base) {
    case 'laco':
      return (
        <g transform={`translate(${100 + w * 0.42} ${top + 8})`}>
          <path d="M0 0 L-16 -11 L-14 12 Z" fill={c1} />
          <path d="M0 0 L16 -11 L14 12 Z" fill={c1} />
          <circle r="5.5" fill={c2} />
        </g>
      );
    case 'bone': {
      const a = it?.c1 ?? '#3D6FD8';
      const b = it?.c2 ?? '#2F59B3';
      return (
        <g>
          <path d={`M${100 - w * 0.66} ${top + 18} C${100 - w * 0.6} ${top - 16} ${100 + w * 0.6} ${top - 16} ${100 + w * 0.66} ${top + 18} Z`} fill={a} />
          <path d={`M${100 + w * 0.5} ${top + 14} C${100 + w * 0.9} ${top + 8} ${100 + w * 1.15} ${top + 14} ${100 + w * 1.15} ${top + 20} C${100 + w * 0.9} ${top + 22} ${100 + w * 0.6} ${top + 20} ${100 + w * 0.5} ${top + 18} Z`} fill={b} />
          <circle cx="100" cy={top - 6} r="3.5" fill={b} />
        </g>
      );
    }
    case 'gorro': {
      const a = it?.c1 ?? '#4C9F9F';
      const b = it?.c2 ?? '#3B8686';
      return (
        <g>
          <path d={`M${100 - w * 0.7} ${top + 18} C${100 - w * 0.66} ${top - 22} ${100 + w * 0.66} ${top - 22} ${100 + w * 0.7} ${top + 18} Z`} fill={a} />
          <rect x={100 - w * 0.74} y={top + 10} width={w * 1.48} height="11" rx="5.5" fill={b} />
          <circle cx="100" cy={top - 15} r="9" fill={it?.c1 ? '#FFFFFF' : '#F2C14E'} />
        </g>
      );
    }
    case 'coroa':
      return (
        <g>
          {[-0.6, -0.35, -0.12, 0.12, 0.35, 0.6].map((k, i) => (
            <g key={k} transform={`translate(${100 + w * k} ${top + 6 + Math.abs(k) * 14})`}>
              <circle r="7" fill={['#FF8FB4', '#FFD660', '#FFFFFF', '#B39AE6', '#FF8FB4', '#FFD660'][i]} />
              <circle r="2.6" fill="#E8879E" />
            </g>
          ))}
        </g>
      );
    case 'chef':
      return (
        <g>
          <rect x={100 - w * 0.4} y={top - 6} width={w * 0.8} height="18" fill="#FFFFFF" stroke="#E6E6E6" />
          {[-0.28, 0, 0.28].map((k) => (
            <circle key={k} cx={100 + w * k} cy={top - 16} r="15" fill="#FFFFFF" stroke="#E6E6E6" />
          ))}
        </g>
      );
    case 'capacete-obra':
      return (
        <g>
          <path d={`M${100 - w * 0.7} ${top + 14} C${100 - w * 0.68} ${top - 26} ${100 + w * 0.68} ${top - 26} ${100 + w * 0.7} ${top + 14} Z`} fill={c1} />
          <path d={`M${100 - w * 0.12} ${top - 15} Q100 ${top - 18} ${100 + w * 0.12} ${top - 15} L${100 + w * 0.15} ${top + 12} L${100 - w * 0.15} ${top + 12} Z`} fill={c2} />
          <rect x={100 - w * 0.88} y={top + 8} width={w * 1.76} height="9" rx="4.5" fill={c2} />
          <ellipse cx={100 - w * 0.36} cy={top - 4} rx="8" ry="4" fill="#FFFFFF" opacity="0.45" transform={`rotate(-28 ${100 - w * 0.36} ${top - 4})`} />
        </g>
      );
    case 'cartola':
      return (
        <g>
          <ellipse cx="100" cy={top + 8} rx={w * 0.62} ry="7" fill="#2B2224" />
          <rect x={100 - w * 0.38} y={top - 34} width={w * 0.76} height="42" rx="4" fill="#2B2224" />
          <rect x={100 - w * 0.38} y={top - 2} width={w * 0.76} height="7" fill="#D1495B" />
        </g>
      );
    case 'palha':
      return (
        <g>
          <ellipse cx="100" cy={top + 10} rx={w * 1.02} ry="11" fill="#E3B65C" />
          <path d={`M${100 - w * 0.5} ${top + 10} C${100 - w * 0.48} ${top - 20} ${100 + w * 0.48} ${top - 20} ${100 + w * 0.5} ${top + 10} Z`} fill="#F0CF7C" />
          <rect x={100 - w * 0.5} y={top + 1} width={w} height="7" fill="#D1495B" />
        </g>
      );
    case 'gorro-natal':
      return (
        <g>
          <path d={`M${100 - w * 0.7} ${top + 16} C${100 - w * 0.6} ${top - 18} ${100 + w * 0.2} ${top - 34} ${100 + w * 0.95} ${top - 18} C${100 + w * 0.6} ${top - 8} ${100 + w * 0.55} ${top + 2} ${100 + w * 0.68} ${top + 16} Z`} fill="#D7263D" />
          <rect x={100 - w * 0.76} y={top + 8} width={w * 1.5} height="13" rx="6.5" fill="#FFFFFF" />
          <circle cx={100 + w * 0.98} cy={top - 18} r="8" fill="#FFFFFF" />
        </g>
      );
    case 'boina':
      return (
        <g transform={`rotate(-12 100 ${top + 8})`}>
          <ellipse cx={100 - w * 0.08} cy={top + 6} rx={w * 0.66} ry="14" fill={c1} />
          <ellipse cx={100 - w * 0.08} cy={top + 10} rx={w * 0.6} ry="6" fill={c2} opacity="0.45" />
          <circle cx={100 - w * 0.08} cy={top - 9} r="4" fill={c2} />
        </g>
      );
    case 'fone':
      return (
        <g>
          <path d={`M${100 - w * 0.86} ${top + h * 0.3} C${100 - w * 0.9} ${top - 26} ${100 + w * 0.9} ${top - 26} ${100 + w * 0.86} ${top + h * 0.3}`} fill="none" stroke={c1} strokeWidth="7" strokeLinecap="round" />
          {[-1, 1].map((s) => (
            <g key={s}>
              <rect x={100 + s * w * 0.92 - 9} y={top + h * 0.3 - 14} width="18" height="28" rx="8" fill={c1} />
              <rect x={100 + s * w * 0.92 - 5} y={top + h * 0.3 - 9} width="10" height="18" rx="5" fill={c2} />
            </g>
          ))}
        </g>
      );
    case 'marinheiro': {
      // chapéu de marinheiro: copa redondinha branca, aba virada para cima e a faixa azul
      const navy = c2 ?? '#3B5BA8';
      return (
        <g>
          <path d={`M${100 - w * 0.6} ${top + 14} C${100 - w * 0.58} ${top - 20} ${100 + w * 0.58} ${top - 20} ${100 + w * 0.6} ${top + 14} Z`} fill={c1} />
          <path d={`M${100 + w * 0.1} ${top - 9} C${100 + w * 0.4} ${top - 6} ${100 + w * 0.56} ${top + 2} ${100 + w * 0.6} ${top + 14} H${100 + w * 0.36} C${100 + w * 0.34} ${top + 2} ${100 + w * 0.24} ${top - 5} ${100 + w * 0.1} ${top - 9} Z`} fill="#000000" opacity="0.06" />
          <rect x={100 - w * 0.76} y={top + 8} width={w * 1.52} height="13" rx="6.5" fill={c1} />
          <rect x={100 - w * 0.76} y={top + 16} width={w * 1.52} height="5" rx="2.5" fill="#000000" opacity="0.07" />
          <rect x={100 - w * 0.6} y={top + 3} width={w * 1.2} height="5" rx="2" fill={navy} />
          <circle cx="100" cy={top - 9} r="3.2" fill={navy} />
        </g>
      );
    }
    case 'gorro-gato': {
      // gorro de tricô com orelhinhas de gato
      const band = c2;
      const ear = (sd: number) => `M${100 + sd * w * 0.62} ${top - 2} L${100 + sd * w * 0.7} ${top - 30} L${100 + sd * w * 0.24} ${top - 14} Z`;
      return (
        <g>
          <path d={ear(-1)} fill={c1} stroke={c1} strokeWidth="4" strokeLinejoin="round" />
          <path d={ear(1)} fill={c1} stroke={c1} strokeWidth="4" strokeLinejoin="round" />
          <path d={`M${100 - w * 0.58} ${top - 6} L${100 - w * 0.62} ${top - 22} L${100 - w * 0.36} ${top - 12} Z M${100 + w * 0.58} ${top - 6} L${100 + w * 0.62} ${top - 22} L${100 + w * 0.36} ${top - 12} Z`} fill="#FFB3CF" />
          <path d={`M${100 - w * 0.7} ${top + 18} C${100 - w * 0.68} ${top - 22} ${100 + w * 0.68} ${top - 22} ${100 + w * 0.7} ${top + 18} Z`} fill={c1} />
          <rect x={100 - w * 0.75} y={top + 9} width={w * 1.5} height="13" rx="6.5" fill={band} />
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={100 - w * 0.66 + (i * w * 1.32) / 8 - 1} y={top + 11.5} width="2" height="8" rx="1" fill="#FFFFFF" opacity="0.35" />
          ))}
        </g>
      );
    }
    case 'coroa-flores': {
      // coroa de florzinhas em volta da cabeça, com folhinhas entre elas
      const pts = [-0.78, -0.48, -0.16, 0.16, 0.48, 0.78].map((t) => [100 + t * w * 0.9, top + 12 - Math.cos(t * 1.4) * 10] as const);
      const cols = [c1, c2, '#FFFFFF', c1, c2, '#FFFFFF'];
      return (
        <g>
          <path d={`M${100 - w * 0.86} ${top + 16} Q100 ${top - 8} ${100 + w * 0.86} ${top + 16}`} stroke="#5FAE6B" strokeWidth="4" fill="none" strokeLinecap="round" />
          {pts.map(([x, y], i) => (
            <ellipse key={`f${i}`} cx={x + 6} cy={y + 2} rx="5" ry="2.6" transform={`rotate(-25 ${x + 6} ${y + 2})`} fill="#7CC77A" />
          ))}
          {pts.map(([x, y], i) => (
            <g key={i}>
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 4.4} cy={y + Math.sin((a * Math.PI) / 180) * 4.4} r="4.3" fill={cols[i]} />
              ))}
              <circle cx={x} cy={y} r="2.8" fill={cols[i] === c2 ? '#FF9A4D' : '#FFD34D'} />
            </g>
          ))}
        </g>
      );
    }
    case 'flor': {
      const cx = 100 - w * 0.55;
      const cy = top + 10;
      return (
        <g>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={cx + Math.cos((a * Math.PI) / 180) * 6.5} cy={cy + Math.sin((a * Math.PI) / 180) * 6.5} r="6.5" fill={c1} />
          ))}
          <circle cx={cx} cy={cy} r="4.8" fill={c1 === '#FFD34D' ? '#FF9A4D' : '#FFD34D'} />
        </g>
      );
    }
    case 'faixa': {
      const d = `M${100 - w * 0.86} ${top + 26} Q100 ${top + 4} ${100 + w * 0.86} ${top + 26}`;
      return (
        <g fill="none" strokeLinecap="round">
          <path d={d} stroke={c1} strokeWidth="11" />
          <path d={d} stroke="#FFFFFF" strokeWidth="2.4" opacity="0.85" />
        </g>
      );
    }
    case 'orelhas-coelho':
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s} transform={`rotate(${s * 12} ${100 + s * w * 0.28} ${top})`}>
              <ellipse cx={100 + s * w * 0.28} cy={top - 20} rx="8.5" ry="25" fill={c1} stroke={c1 === '#FFFFFF' ? '#E6E2EC' : 'none'} />
              <ellipse cx={100 + s * w * 0.28} cy={top - 18} rx="4" ry="17" fill="#FFB3C7" />
            </g>
          ))}
          <path d={`M${100 - w * 0.6} ${top + 14} Q100 ${top - 6} ${100 + w * 0.6} ${top + 14}`} fill="none" stroke={c2} strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case 'festa':
      return (
        <g transform={`rotate(10 100 ${top})`}>
          <path d={`M84 ${top + 6} L100 ${top - 34} L116 ${top + 6} Z`} fill={c1} />
          <path d={`M89 ${top - 6} L111 ${top - 6} M93 ${top - 18} L107 ${top - 18}`} stroke={c2} strokeWidth="4" />
          <circle cx="100" cy={top - 36} r="5.5" fill="#FFFFFF" />
        </g>
      );
    case 'touca-urso':
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <circle cx={100 + s * w * 0.56} cy={top - 4} r="11" fill={c1} stroke={c1 === '#FFFFFF' ? '#E6E2EC' : 'none'} />
              <circle cx={100 + s * w * 0.56} cy={top - 4} r="5.5" fill="#FFE2CF" />
            </g>
          ))}
          <path d={`M${100 - w * 0.8} ${top + 22} C${100 - w * 0.76} ${top - 18} ${100 + w * 0.76} ${top - 18} ${100 + w * 0.8} ${top + 22} Z`} fill={c1} stroke={c1 === '#FFFFFF' ? '#E6E2EC' : 'none'} />
        </g>
      );
    case 'chapeu-sol':
      return (
        <g>
          <ellipse cx="100" cy={top + 10} rx={w * 1.12} ry="12" fill={c1} />
          <path d={`M${100 - w * 0.5} ${top + 10} C${100 - w * 0.48} ${top - 20} ${100 + w * 0.48} ${top - 20} ${100 + w * 0.5} ${top + 10} Z`} fill={c1} />
          <path d={`M${100 - w * 0.5} ${top + 10} C${100 - w * 0.48} ${top - 20} ${100 + w * 0.48} ${top - 20} ${100 + w * 0.5} ${top + 10} Z`} fill="#000000" opacity="0.06" />
          <rect x={100 - w * 0.5} y={top + 1} width={w} height="6" fill={c2} />
          <circle cx={100 + w * 0.45} cy={top + 4} r="5" fill={c2} />
        </g>
      );
    case 'tiara':
      return (
        <g>
          <path d={`M82 ${top + 7} L82 ${top - 8} L91 ${top} L100 ${top - 13} L109 ${top} L118 ${top - 8} L118 ${top + 7} Z`} fill={c1} stroke="#D99E1E" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="100" cy={top - 2} r="3.6" fill={c2} />
          <circle cx="89" cy={top + 2} r="2.4" fill="#7BD3F0" />
          <circle cx="111" cy={top + 2} r="2.4" fill="#7BD3F0" />
        </g>
      );
    case 'coroa-rei':
      return (
        <g>
          <path d={`M74 ${top + 10} L74 ${top - 16} L87 ${top - 4} L100 ${top - 24} L113 ${top - 4} L126 ${top - 16} L126 ${top + 10} Z`} fill={c1} stroke="#D99E1E" strokeWidth="2" strokeLinejoin="round" />
          <rect x="74" y={top + 2} width="52" height="8" fill={c2} />
          {[74, 100, 126].map((x, i) => (
            <circle key={x} cx={x} cy={[top - 17, top - 25, top - 17][i]} r="3.6" fill="#FFF3B0" />
          ))}
          <circle cx="100" cy={top - 6} r="4" fill="#5B8DEF" />
        </g>
      );
    case 'aureola':
      return (
        <g className="sparkle">
          <ellipse cx="100" cy={top - 16} rx={w * 0.55} ry="8" fill="none" stroke={c2} strokeWidth="10" opacity="0.35" />
          <ellipse cx="100" cy={top - 16} rx={w * 0.55} ry="8" fill="none" stroke={c1} strokeWidth="5" />
        </g>
      );
    case 'cowboy':
      return (
        <g>
          <path d={`M${100 - w * 1.05} ${top + 4} Q100 ${top + 26} ${100 + w * 1.05} ${top + 4} Q100 ${top + 14} ${100 - w * 1.05} ${top + 4} Z`} fill={c2} />
          <path d={`M${100 - w * 0.46} ${top + 10} C${100 - w * 0.46} ${top - 24} ${100 - w * 0.1} ${top - 14} 100 ${top - 20} C${100 + w * 0.1} ${top - 14} ${100 + w * 0.46} ${top - 24} ${100 + w * 0.46} ${top + 10} Z`} fill={c1} />
          <rect x={100 - w * 0.46} y={top + 2} width={w * 0.92} height="5" fill="#5C3A24" />
        </g>
      );
    case 'viking':
      return (
        <g>
          {[-1, 1].map((s) => (
            <path key={s} transform={s === 1 ? 'translate(200 0) scale(-1 1)' : undefined} d={`M${100 - w * 0.62} ${top + 6} C${100 - w * 1.05} ${top - 2} ${100 - w * 1.08} ${top - 26} ${100 - w * 0.95} ${top - 36} C${100 - w * 0.86} ${top - 18} ${100 - w * 0.78} ${top - 6} ${100 - w * 0.5} ${top + 2} Z`} fill={c2} stroke="#E3CFA8" strokeWidth="1.5" />
          ))}
          <path d={`M${100 - w * 0.72} ${top + 18} C${100 - w * 0.68} ${top - 22} ${100 + w * 0.68} ${top - 22} ${100 + w * 0.72} ${top + 18} Z`} fill={c1} />
          <rect x={100 - w * 0.76} y={top + 10} width={w * 1.52} height="10" rx="5" fill="#9AA3B2" />
          {[-0.45, 0, 0.45].map((k) => (
            <circle key={k} cx={100 + w * k} cy={top + 15} r="2.2" fill="#E7ECF3" />
          ))}
        </g>
      );
    case 'sapo':
      return (
        <g>
          <path d={`M${100 - w * 0.72} ${top + 18} C${100 - w * 0.68} ${top - 18} ${100 + w * 0.68} ${top - 18} ${100 + w * 0.72} ${top + 18} Z`} fill={c1} />
          {[-1, 1].map((s) => (
            <g key={s}>
              <circle cx={100 + s * w * 0.34} cy={top - 12} r="10" fill={c1} />
              <circle cx={100 + s * w * 0.34} cy={top - 12} r="6.5" fill="#FFFFFF" />
              <circle cx={100 + s * w * 0.34} cy={top - 11} r="3.4" fill={INK} />
            </g>
          ))}
          <path d={`M${100 - w * 0.3} ${top + 6} Q100 ${top + 14} ${100 + w * 0.3} ${top + 6}`} fill="none" stroke={c2} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'antenas':
      return (
        <g fill="none" stroke={c1} strokeWidth="3" strokeLinecap="round">
          <path d={`M92 ${top + 2} Q86 ${top - 12} 80 ${top - 22}`} />
          <path d={`M108 ${top + 2} Q114 ${top - 12} 120 ${top - 22}`} />
          <circle cx="80" cy={top - 24} r="5.5" fill={c2} stroke={c1} strokeWidth="2" />
          <circle cx="120" cy={top - 24} r="5.5" fill={c2} stroke={c1} strokeWidth="2" />
        </g>
      );
    case 'unicornio':
      return (
        <g>
          <path d={`M92 ${top + 4} L100 ${top - 32} L108 ${top + 4} Z`} fill={c1} stroke="#E8B020" strokeWidth="1.5" strokeLinejoin="round" />
          <path d={`M94 ${top - 4} L106 ${top - 8} M95.5 ${top - 14} L104.5 ${top - 18}`} stroke={c2} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'pirata': {
      const d = `M${100 - w * 0.92} ${top + 12} Q${100 - w * 0.6} ${top - 24} 100 ${top - 10} Q${100 + w * 0.6} ${top - 24} ${100 + w * 0.92} ${top + 12} Q100 ${top + 2} ${100 - w * 0.92} ${top + 12} Z`;
      return (
        <g>
          <path d={d} fill={c1} />
          <path d={d} fill="none" stroke={c2} strokeWidth="2.5" />
          <circle cx="100" cy={top - 3} r="4.5" fill="#FFFFFF" />
          <path d={`M94 ${top + 3} L106 ${top - 1} M94 ${top - 1} L106 ${top + 3}`} stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    }
    case 'formatura':
      return (
        <g>
          <rect x={100 - w * 0.42} y={top - 4} width={w * 0.84} height="14" rx="3" fill={c1} />
          <path d={`M${100 - w * 0.84} ${top - 4} L100 ${top - 18} L${100 + w * 0.84} ${top - 4} L100 ${top + 8} Z`} fill="#3A3440" />
          <path d={`M100 ${top - 6} L${100 + w * 0.7} ${top - 1} L${100 + w * 0.7} ${top + 16}`} fill="none" stroke={c2} strokeWidth="2.5" />
          <rect x={100 + w * 0.7 - 3} y={top + 14} width="6" height="9" rx="2" fill={c2} />
        </g>
      );
    case 'bruxa':
      return (
        <g>
          <ellipse cx="100" cy={top + 10} rx={w * 1.05} ry="9" fill={c1} />
          <path d={`M${100 - w * 0.42} ${top + 9} Q${100 - w * 0.1} ${top - 20} ${100 + w * 0.15} ${top - 40} Q${100 + w * 0.5} ${top - 48} ${100 + w * 0.64} ${top - 30} Q${100 + w * 0.36} ${top - 30} ${100 + w * 0.3} ${top - 12} L${100 + w * 0.42} ${top + 9} Z`} fill={c1} />
          <rect x={100 - w * 0.42} y={top} width={w * 0.84} height="6" fill={c2} />
        </g>
      );
    // ---------- Chapéus especiais (Plus) ----------
    case 'mago':
      return (
        <g>
          <path d={`M${100 - w * 0.62} ${top + 14} Q100 ${top + 24} ${100 + w * 0.62} ${top + 14} Q100 ${top + 4} ${100 - w * 0.62} ${top + 14} Z`} fill={c1} />
          <path d={`M${100 - w * 0.4} ${top + 14} Q${100 - w * 0.1} ${top - 30} ${100 + w * 0.22} ${top - 58} Q${100 + w * 0.12} ${top - 20} ${100 + w * 0.4} ${top + 14} Z`} fill={c1} />
          <path d={`M${100 - w * 0.4} ${top + 8} Q100 ${top + 16} ${100 + w * 0.4} ${top + 8}`} stroke={c2} strokeWidth="5" fill="none" />
          <path d={star(100 - w * 0.06, top - 14, 6)} fill={c2} />
          <path d={star(100 + w * 0.14, top - 36, 4)} fill={c2} />
          <path d={`M${100 - w * 0.22} ${top - 2} a5 5 0 1 0 5 6 a4 4 0 1 1 -5 -6 Z`} fill={c2} />
          <circle cx={100 + w * 0.22} cy={top - 58} r="4" fill={c2} />
        </g>
      );
    case 'coroa-estrelas':
      return (
        <g>
          <path d={`M${100 - w * 0.64} ${top + 12} Q100 ${top - 4} ${100 + w * 0.64} ${top + 12}`} stroke="#7CC39A" strokeWidth="4" fill="none" />
          {Array.from({ length: 7 }, (_, i) => {
            const t = i / 6;
            const x = 100 - w * 0.6 + t * w * 1.2;
            const yy = top + 12 - Math.sin(t * Math.PI) * 14;
            const col = [c1, '#FFFFFF', c2, '#BFE3FF', c1, '#FFFFFF', c2][i];
            return (
              <g key={i}>
                {[0, 72, 144, 216, 288].map((r) => <circle key={r} cx={x + Math.cos((r * Math.PI) / 180) * 4.2} cy={yy + Math.sin((r * Math.PI) / 180) * 4.2} r="3.6" fill={col} />)}
                <circle cx={x} cy={yy} r="2.4" fill="#FFD34D" />
              </g>
            );
          })}
          <path d={star(100, top - 14, 8)} fill="#FFD34D" />
          <path d={star(100 - w * 0.34, top - 6, 5)} fill="#BFA3F2" />
          <path d={star(100 + w * 0.34, top - 6, 5)} fill="#FF9FC2" />
        </g>
      );
    case 'cogumelo':
      return (
        <g>
          <path d={`M${100 - w * 0.78} ${top + 18} Q${100 - w * 0.7} ${top - 34} 100 ${top - 34} Q${100 + w * 0.7} ${top - 34} ${100 + w * 0.78} ${top + 18} Q100 ${top + 8} ${100 - w * 0.78} ${top + 18} Z`} fill={c1} />
          {[[-0.4, -14, 7], [0.1, -24, 6], [0.45, -6, 6], [-0.08, -2, 4.5], [-0.62, 4, 4]].map(([dx, dy, r], i) => <circle key={i} cx={100 + dx * w} cy={top + dy} r={r} fill={c2} />)}
          <path d={`M${100 - w * 0.5} ${top - 20} Q${100 - w * 0.3} ${top - 30} 100 ${top - 31}`} stroke="#FFFFFF" strokeWidth="3" fill="none" opacity="0.5" strokeLinecap="round" />
        </g>
      );
    case 'touca-morango':
      return (
        <g>
          <path d={`M${100 - w * 0.72} ${top + 18} C${100 - w * 0.68} ${top - 26} ${100 + w * 0.68} ${top - 26} ${100 + w * 0.72} ${top + 18} Z`} fill={c1} />
          {[[-0.4, -2], [-0.1, -12], [0.25, -6], [0.5, 6], [-0.55, 10], [0.05, 4]].map(([dx, dy], i) => <ellipse key={i} cx={100 + dx * w} cy={top + dy} rx="1.8" ry="3" fill="#FFE27A" />)}
          <rect x={100 - w * 0.75} y={top + 10} width={w * 1.5} height="10" rx="5" fill={c2} />
          {[-1, 0, 1].map((k) => <path key={k} d={`M100 ${top - 16} L${100 + k * 12} ${top - 30} L${100 + k * 5} ${top - 14} Z`} fill="#5FAE84" />)}
          <path d={`M100 ${top - 18} v-10`} stroke="#3E8C55" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'tiara-borboleta':
      return (
        <g>
          <path d={`M${100 - w * 0.66} ${top + 16} Q100 ${top - 10} ${100 + w * 0.66} ${top + 16}`} stroke="#F6C445" strokeWidth="4" fill="none" />
          <g transform={`translate(${100 + w * 0.28} ${top - 2})`}>
            <path d="M0 0 C-14 -20 -26 -6 -16 4 C-24 10 -12 22 0 6 Z" fill={c1} />
            <path d="M0 0 C14 -20 26 -6 16 4 C24 10 12 22 0 6 Z" fill={c1} />
            <circle cx="-12" cy="-4" r="3.5" fill={c2} />
            <circle cx="12" cy="-4" r="3.5" fill={c2} />
            <ellipse cx="0" cy="3" rx="2.5" ry="7" fill="#2B2224" />
            <path d="M0 -4 q-3 -8 -7 -10 M0 -4 q3 -8 7 -10" stroke="#2B2224" strokeWidth="1.2" fill="none" />
          </g>
        </g>
      );

    default:
      return null;
  }
}

/** Quanto cada óculos novo vai do meio da lente até a beirada de fora (a haste nasce ali). */
const NOVA_RIM: Record<string, number> = { 'n-redondo': 16, 'n-quadrado': 18, 'n-coracao': 19, 'n-estrela': 17 };
/**
 * Haste dos óculos, só do lado direito: sai da beirada da lente, vai um pouquinho para trás subindo de leve
 * e acaba antes da orelha (não passa por cima dela). Fininha, na cor da armação.
 */
function Temple({ x, y, col }: { x: number; y: number; col: string }) {
  // a ponta fica sempre no mesmo lugar (x 148.5, onde a orelha começa), qualquer que seja a largura da lente
  const end = Math.max(x + 3, 148.5);
  return <path d={`M${x - 2.5} ${y - 4} Q${(x + end) / 2} ${y - 5.5} ${end} ${y - 7}`} stroke={col} strokeWidth="2.6" strokeLinecap="round" fill="none" />;
}

/**
 * Óculos que encaixam nos olhos do Lumbi (olhos em 100 ± ex): armação fina, lente com brilho,
 * ponte curvinha. Com `temple` (Lumbi de três-quartos) ganha uma haste discreta só do lado direito.
 */
export function Glasses({ id, eyeY, ex = 27, temple = false }: { id: string | null; eyeY: number; ex?: number; temple?: boolean }) {
  const nv = nova(id, NOVO_OCULOS);
  if (nv)
    return (
      <g transform={`translate(0 ${eyeY - 80})`}>
        {temple && <Temple x={125 + NOVA_RIM[nv.base]} y={80} col={nv.c1} />}
        <NovaGlasses {...nv} />
      </g>
    );
  const it = id ? itemById(id) : undefined;
  const base = it?.base ?? id;
  const c1 = it?.c1;
  const c2 = it?.c2;
  if (!base) return null;
  const L = 100 - ex;
  const R = 100 + ex;
  const y = eyeY;
  // brilho diagonal da lente
  const shine = (x: number, r: number) => <path d={`M${x - r * 0.55} ${y - r * 0.1} L${x - r * 0.05} ${y - r * 0.6}`} stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.7" />;
  // só a haste do lado direito, e só quando o rosto está de três-quartos (o lado de lá fica escondido)
  const temples = (col: string, r: number) => (temple ? <Temple x={R + r} y={y} col={col} /> : null);
  const bridge = (col: string, r: number, w = 2.4) => <path d={`M${L + r - 1} ${y - 2} Q100 ${y - 8} ${R - r + 1} ${y - 2}`} stroke={col} strokeWidth={w} strokeLinecap="round" fill="none" />;
  switch (base) {
    case 'redondos': {
      const col = c1 ?? '#3A3440';
      return (
        <g>
          {temples(col, 15)}
          {[L, R].map((x) => (
            <g key={x}>
              <circle cx={x} cy={y} r="15.5" fill="#E8F6FF" fillOpacity="0.22" stroke={col} strokeWidth="2.4" />
              {shine(x, 14)}
            </g>
          ))}
          {bridge(col, 15.5)}
        </g>
      );
    }
    case 'sol': {
      const lens = c1 ?? '#2B2630';
      const frame = c2 ?? '#1E1A22';
      const shape = (x: number) => `M${x - 16} ${y - 13} Q${x} ${y - 15.5} ${x + 16} ${y - 13} Q${x + 17} ${y + 12} ${x} ${y + 15} Q${x - 17} ${y + 12} ${x - 16} ${y - 13} Z`;
      return (
        <g>
          {temples(frame, 16)}
          {[L, R].map((x) => (
            <g key={x}>
              <path d={shape(x)} fill={lens} opacity="0.92" stroke={frame} strokeWidth="2.2" strokeLinejoin="round" />
              <path d={`M${x - 10} ${y - 3} L${x - 4} ${y - 7} M${x - 9} ${y + 3} L${x + 2} ${y - 6}`} stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
            </g>
          ))}
          <path d={`M${L + 15} ${y - 8} Q100 ${y - 12} ${R - 15} ${y - 8}`} stroke={frame} strokeWidth="2.6" fill="none" strokeLinecap="round" />
        </g>
      );
    }
    case 'coracao': {
      const col = c1 ?? '#FF5E7E';
      const edge = c2 ?? '#E2416A';
      return (
        <g>
          {temples(edge, 16)}
          {[L, R].map((x) => (
            <g key={x}>
              <path d={heartPath(x, y + 1, 22)} fill={col} fillOpacity="0.55" stroke={edge} strokeWidth="2.2" strokeLinejoin="round" />
              <path d={`M${x - 11} ${y - 6} q2 -4 6 -4`} stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.8" />
            </g>
          ))}
          {bridge(edge, 13)}
        </g>
      );
    }
    case 'quadrado': {
      const col = c1 ?? '#3A3440';
      return (
        <g>
          {temples(col, 15)}
          {[L, R].map((x) => (
            <g key={x}>
              <rect x={x - 15} y={y - 14.5} width="30" height="29" rx="7" fill="#E8F6FF" fillOpacity="0.22" stroke={col} strokeWidth="2.8" />
              {shine(x, 13)}
            </g>
          ))}
          <path d={`M${L + 14} ${y - 3} Q100 ${y - 8} ${R - 14} ${y - 3}`} stroke={col} strokeWidth="2.8" fill="none" strokeLinecap="round" />
        </g>
      );
    }
    case 'gatinho': {
      const col = c1 ?? '#E85A9B';
      const lens = (x: number, s: number) => `M${x - s * 16} ${y - 15} Q${x} ${y - 13} ${x + s * 15} ${y - 10} Q${x + s * 15.5} ${y + 12} ${x} ${y + 14.5} Q${x - s * 15.5} ${y + 12} ${x - s * 16} ${y - 15} Z`;
      return (
        <g>
          {temples(col, 14)}
          {([[L, -1], [R, 1]] as const).map(([x, s]) => (
            <g key={x}>
              <path d={lens(x, -s)} fill="#E8F6FF" fillOpacity="0.22" stroke={col} strokeWidth="2.8" strokeLinejoin="round" />
              {shine(x, 12)}
            </g>
          ))}
          {bridge(col, 14, 2.6)}
        </g>
      );
    }
    case 'estrela': {
      const col = c1 ?? '#FFD34D';
      const edge = c2 ?? '#E8B020';
      return (
        <g>
          {temples(edge, 14)}
          {[L, R].map((x) => (
            <g key={x}>
              <path d={star(x, y + 1, 21)} fill={col} fillOpacity="0.6" stroke={edge} strokeWidth="2.2" strokeLinejoin="round" />
              {shine(x, 10)}
            </g>
          ))}
          {bridge(edge, 12)}
        </g>
      );
    }
    case 'aviador': {
      const lens = c1 ?? '#3A3440';
      const frame = c2 ?? '#F6C445';
      const shape = (x: number, s: number) => `M${x - 16} ${y - 13} L${x + 16} ${y - 13} Q${x + 17 + s * 1} ${y + 8} ${x + s * 3} ${y + 15} Q${x - 17} ${y + 13} ${x - 16} ${y - 13} Z`;
      return (
        <g>
          {temples(frame, 15)}
          {([[L, 1], [R, -1]] as const).map(([x, s]) => (
            <g key={x}>
              <path d={shape(x, s)} fill={lens} opacity="0.85" stroke={frame} strokeWidth="2" strokeLinejoin="round" transform={s === -1 ? `translate(${2 * x} 0) scale(-1 1)` : undefined} />
              <path d={`M${x - 9} ${y - 3} L${x - 3} ${y - 7}`} stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
            </g>
          ))}
          <path d={`M${L + 16} ${y - 12} L${R - 16} ${y - 12} M${L + 15} ${y - 5} Q100 ${y - 8} ${R - 15} ${y - 5}`} stroke={frame} strokeWidth="2" fill="none" />
        </g>
      );
    }
    case 'monoculo': {
      const col = c1 ?? '#F6C445';
      return (
        <g>
          <circle cx={R} cy={y} r="16" fill="#E8F6FF" fillOpacity="0.2" stroke={col} strokeWidth="2.8" />
          <circle cx={R} cy={y} r="16" fill="none" stroke="#FFFFFF" strokeWidth="0.8" opacity="0.5" />
          {shine(R, 13)}
          <path d={`M${R + 13} ${y + 9} Q${R + 21} ${y + 24} ${R + 15} ${y + 38}`} fill="none" stroke={c2 ?? '#D99E1E'} strokeWidth="1.6" strokeDasharray="2.4 1.8" strokeLinecap="round" />
        </g>
      );
    }
    case 'mascara': {
      const col = c1 ?? '#E8455A';
      const hole = (x: number) => `M${x - 11} ${y} a11 12.5 0 1 0 22 0 a11 12.5 0 1 0 -22 0 Z`;
      return (
        <g>
          <path d={`M${L - 20} ${y + 2} Q${L - 26} ${y + 10} ${L - 30} ${y + 16} M${L - 20} ${y + 2} Q${L - 28} ${y + 4} ${L - 34} ${y + 8}`} stroke={col} strokeWidth="3.4" strokeLinecap="round" fill="none" />
          <path fillRule="evenodd" d={`M${L - 20} ${y - 14} Q100 ${y - 23} ${R + 20} ${y - 14} Q${R + 23} ${y + 8} ${R + 12} ${y + 16} Q100 ${y + 10} ${L - 12} ${y + 16} Q${L - 23} ${y + 8} ${L - 20} ${y - 14} Z ${hole(L)} ${hole(R)}`} fill={col} />
          <path d={`M${L - 12} ${y - 15} Q100 ${y - 21} ${R + 12} ${y - 15}`} stroke="#FFFFFF" strokeWidth="2" opacity="0.35" fill="none" strokeLinecap="round" />
        </g>
      );
    }
    case 'natacao': {
      const col = c1 ?? '#5B8DEF';
      const edge = c2 ?? '#3D6FD8';
      return (
        <g>
          <path d={`M${L - 15} ${y} Q${L - 22} ${y - 1} ${L - 30} ${y + 2} M${R + 15} ${y} Q${R + 22} ${y - 1} ${R + 30} ${y + 2}`} stroke={edge} strokeWidth="4.5" strokeLinecap="round" fill="none" />
          {[L, R].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={y} rx="15.5" ry="15" fill={col} fillOpacity="0.4" stroke={edge} strokeWidth="3.4" />
              {shine(x, 13)}
            </g>
          ))}
          <path d={`M${L + 14} ${y - 1} Q100 ${y - 5} ${R - 14} ${y - 1}`} stroke={edge} strokeWidth="3.4" fill="none" strokeLinecap="round" />
        </g>
      );
    }
    default:
      return null;
  }
}

/** Roupas: desenhadas dentro do contorno do corpo (o recorte fica no Hamster). */
export function Clothes({ id, geo }: { id: string | null; geo: Geo }) {
  const { top, h } = geo;
  const y = top + h * 0.6;
  const it = id ? itemById(id) : undefined;
  const base = it?.base ?? id;
  const c1 = it?.c1;
  const c2 = it?.c2;
  const full = (fill: string, dy = 0) => <rect x="0" y={y + dy} width="200" height="100" fill={fill} />;
  switch (base) {
    case 'moletom': {
      // Moletom de verdade: gola do capuz, cordinhas, bolso canguru e um ursinho estampado.
      const m = c1 ?? '#8FA8E8';
      const d = c2 ?? '#7A93D6';
      return (
        <g>
          {full(m, -4)}
          <path d={`M60 ${y - 6} Q100 ${y + 12} 140 ${y - 6} L140 ${y + 2} Q100 ${y + 20} 60 ${y + 2} Z`} fill={d} />
          <path d={`M93 ${y + 6} l-1 16 M107 ${y + 6} l1 16`} stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="92" cy={y + 23} r="2" fill="#FFFFFF" />
          <circle cx="108" cy={y + 23} r="2" fill="#FFFFFF" />
          <path d={`M78 ${y + 26} H122 L126 ${y + 44} H74 Z`} fill={d} />
          <path d={`M78 ${y + 26} L74 ${y + 44} M122 ${y + 26} L126 ${y + 44}`} stroke="#000000" strokeOpacity="0.12" strokeWidth="2" />
          <g transform={`translate(100 ${y + 33})`}>
            <circle cx="-4.6" cy="-4" r="2.6" fill="#FFFFFF" />
            <circle cx="4.6" cy="-4" r="2.6" fill="#FFFFFF" />
            <ellipse cx="0" cy="0" rx="6" ry="5" fill="#FFFFFF" />
            <circle cx="-2" cy="-0.6" r="0.9" fill={d} />
            <circle cx="2" cy="-0.6" r="0.9" fill={d} />
            <ellipse cx="0" cy="1.6" rx="1.2" ry="0.8" fill={d} />
          </g>
          <rect x="0" y={y + 52} width="200" height="6" fill={d} />
        </g>
      );
    }
    case 'regata':
      return (
        <g>
          {full(c1 ?? '#FF6F91', 2)}
          <path d={`M78 ${y + 2} Q100 ${y + 16} 122 ${y + 2}`} fill="#FFFFFF" opacity="0.9" />
          <text x="100" y={y + 34} textAnchor="middle" fontSize="16" fontWeight="900" fill="#FFFFFF">
            1
          </text>
        </g>
      );
    case 'pijama':
      return (
        <g>
          {full('#3E4C8A')}
          {[[78, 14], [112, 24], [92, 34], [126, 12], [70, 32]].map(([x, dy], i) => (
            <circle key={i} cx={x} cy={y + dy} r="2.6" fill="#FFE07A" />
          ))}
        </g>
      );
    case 'tutu':
      return <path d={`M30 ${y + 30} L45 ${y + 18} L58 ${y + 30} L72 ${y + 18} L86 ${y + 30} L100 ${y + 18} L114 ${y + 30} L128 ${y + 18} L142 ${y + 30} L156 ${y + 18} L170 ${y + 30} L170 ${y + 44} L30 ${y + 44} Z`} fill={c1 ?? '#FFB3CF'} opacity="0.9" />;
    case 'capa':
      return <circle cx="100" cy={y - 2} r="4.5" fill="#F6C445" stroke="#D99E1E" strokeWidth="1.5" />;
    case 'camiseta': {
      const print = c1 === '#FFFFFF' ? '#FF6F91' : '#FFFFFF';
      return (
        <g>
          {full(c1 ?? '#FFFFFF', 2)}
          <path d={`M84 ${y + 2} Q100 ${y + 13} 116 ${y + 2}`} fill="none" stroke={c2 ?? '#DADAE2'} strokeWidth="3" />
          <path d={heartPath(100, y + 25, 10)} fill={print} />
        </g>
      );
    }
    case 'listrada':
      return (
        <g>
          {full('#FFFFFF')}
          {[4, 16, 28, 40, 52].map((dy) => (
            <rect key={dy} x="0" y={y + dy} width="200" height="6" fill={c1} />
          ))}
        </g>
      );
    case 'vestido':
      return (
        <g>
          {full(c1 ?? '#FFB3CF', -2)}
          <rect x="0" y={y + 14} width="200" height="5" fill={c2} />
          {[[74, 30], [98, 38], [122, 28], [86, 48], [112, 50], [64, 46], [136, 44]].map(([x, dy], i) => (
            <circle key={i} cx={x} cy={y + dy} r="2.3" fill="#FFFFFF" opacity="0.9" />
          ))}
        </g>
      );
    case 'jaqueta':
      return (
        <g>
          {full(c1 ?? '#3A3440')}
          <path d={`M100 ${y} L100 182`} stroke={c2} strokeWidth="2.5" />
          <rect x="97.5" y={y + 10} width="5" height="7" rx="1.5" fill="#D9D9E0" />
          <path d={`M82 ${y} L100 ${y + 13} L90 ${y} Z M118 ${y} L100 ${y + 13} L110 ${y} Z`} fill={c2} />
          <path d={`M70 ${y + 30} l14 0 M116 ${y + 30} l14 0`} stroke={c2} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'kimono':
      return (
        <g>
          {full(c1 ?? '#F0525F')}
          <path d={`M80 ${y - 2} L100 ${y + 22} L120 ${y - 2}`} fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinejoin="round" />
          <rect x="0" y={y + 26} width="200" height="8" fill={c2} />
          <path d={`M100 ${y + 30} l-7 10 M100 ${y + 30} l7 10`} stroke={c2} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case 'florida':
      return (
        <g>
          {full(c1 ?? '#5B8DEF')}
          {[[72, 14], [104, 10], [132, 22], [88, 32], [118, 40], [66, 42], [100, 52]].map(([x, dy], i) => (
            <g key={i}>
              {[0, 90, 180, 270].map((a) => (
                <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 3.2} cy={y + dy + Math.sin((a * Math.PI) / 180) * 3.2} r="2.6" fill="#FFFFFF" />
              ))}
              <circle cx={x} cy={y + dy} r="2" fill="#FFD34D" />
            </g>
          ))}
          <path d={`M88 ${y} L100 ${y + 10} L112 ${y}`} fill="none" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.8" />
        </g>
      );
    case 'jardineira':
      return (
        <g>
          <rect x="0" y={y + 16} width="200" height="100" fill={c1} />
          <rect x="82" y={y + 2} width="36" height="18" rx="3" fill={c1} />
          <path d={`M84 ${y + 4} L76 ${y - 16} M116 ${y + 4} L124 ${y - 16}`} stroke={c1} strokeWidth="5" strokeLinecap="round" />
          <circle cx="86" cy={y + 6} r="2.4" fill="#F6C445" />
          <circle cx="114" cy={y + 6} r="2.4" fill="#F6C445" />
          <rect x="91" y={y + 8} width="18" height="9" rx="2" fill={c2} />
        </g>
      );
    case 'futebol':
      return (
        <g>
          {full(c1 ?? '#FFD34D', 2)}
          <path d={`M88 ${y + 2} L100 ${y + 12} L112 ${y + 2}`} fill="none" stroke={c2} strokeWidth="4" strokeLinejoin="round" />
          <text x="100" y={y + 36} textAnchor="middle" fontSize="15" fontWeight="900" fill={c2}>
            10
          </text>
        </g>
      );
    case 'abelha':
      return (
        <g>
          {full(c1 ?? '#FFD34D')}
          {[10, 26, 42].map((dy) => (
            <rect key={dy} x="0" y={y + dy} width="200" height="7" fill={c2} />
          ))}
        </g>
      );
    case 'avental':
      return (
        <g>
          <path d={`M30 ${y + 2} L170 ${y + 2}`} stroke={c2} strokeWidth="2.5" />
          <rect x="76" y={y - 2} width="48" height="64" rx="10" fill={c1} stroke="#ECE8F2" strokeWidth="1.5" />
          <rect x="88" y={y + 22} width="24" height="13" rx="4" fill={c2} />
        </g>
      );
    case 'colete-obra': {
      const vest = c1 ?? '#FF8A3D';
      return (
        <g>
          {full(c2 ?? '#5E7FB8')}
          <path d={`M0 ${y - 2} H90 L95 ${y + 100} H0 Z`} fill={vest} />
          <path d={`M200 ${y - 2} H110 L105 ${y + 100} H200 Z`} fill={vest} />
          {[13, 27].map((dy) => (
            <g key={dy} fill="#F4F6FA">
              <rect x="0" y={y + dy} width="91" height="5" />
              <rect x="109" y={y + dy} width="91" height="5" />
            </g>
          ))}
          <rect x="74" y={y + 2} width="12" height="8" rx="2" fill="#000000" opacity="0.14" />
          <path d={`M100 ${y} V${y + 100}`} stroke="#3F5E94" strokeWidth="2" strokeDasharray="2 3" />
        </g>
      );
    }
    case 'dolma': {
      const tie = c2 ?? '#F0525F';
      return (
        <g>
          {full(c1 ?? '#FFFFFF')}
          <path d={`M110 ${y + 4} V${y + 100}`} stroke="#E3DEE8" strokeWidth="2" />
          {[[92, 16], [116, 16], [92, 28], [116, 28]].map(([x, dy]) => (
            <circle key={`${x}-${dy}`} cx={x} cy={y + dy} r="2.6" fill="#D6D0DC" stroke="#BDB6C6" strokeWidth="0.8" />
          ))}
          <path d={`M82 ${y - 3} Q100 ${y + 10} 118 ${y - 3} L113 ${y + 6} Q100 ${y + 14} 87 ${y + 6} Z`} fill={tie} />
          <path d={`M100 ${y + 7} l-6 13 l6 -3 l6 3 Z`} fill={tie} />
        </g>
      );
    }
    case 'avental-costura': {
      const a = c1 ?? '#C3A6F2';
      const tape = c2 ?? '#FFD34D';
      return (
        <g>
          <path d={`M30 ${y + 2} L170 ${y + 2}`} stroke={a} strokeWidth="2.5" />
          <rect x="74" y={y - 2} width="52" height="64" rx="10" fill={a} />
          <rect x="85" y={y + 18} width="30" height="14" rx="4" fill="#FFFFFF" opacity="0.6" />
          <path d={`M92 ${y + 19} l3 -11`} stroke="#F0525F" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="107" cy={y + 17} r="4.5" fill="#FF6F91" />
          {[[-2, -2], [1, -3], [2, 0]].map(([dx, dy], i) => <path key={i} d={`M${107 + dx} ${y + 17 + dy} l${dx * 2} -4`} stroke="#8A90A0" strokeWidth="1" />)}
          {[`M62 ${y - 7} Q100 ${y + 7} 138 ${y - 7}`, `M67 ${y - 4} L63 ${y + 40}`, `M133 ${y - 4} L138 ${y + 34}`].map((d) => (
            <g key={d}>
              <path d={d} stroke={tape} strokeWidth="6.5" fill="none" />
              <path d={d} stroke="#9A7A2A" strokeWidth="3" strokeDasharray="1 4" fill="none" />
            </g>
          ))}
        </g>
      );
    }
    case 'casaco-capitao': {
      const gold = c2 ?? '#F6C445';
      return (
        <g>
          {full(c1 ?? '#3B4F8C')}
          <path d={`M84 ${y - 2} L100 ${y + 28} L116 ${y - 2} Z`} fill="#FFFFFF" />
          <path d={`M84 ${y - 2} L100 ${y + 28} L90 ${y + 32} L76 ${y + 2} Z M116 ${y - 2} L100 ${y + 28} L110 ${y + 32} L124 ${y + 2} Z`} fill="#000000" opacity="0.2" />
          <path d={`M93 ${y + 1} q7 7 14 0 q-2 10 -7 15 q-5 -5 -7 -15 Z`} fill="#FFFFFF" stroke="#E3DEE8" strokeWidth="1" />
          <rect x="0" y={y + 31} width="200" height="7" fill="#3A2E2A" />
          <rect x="94" y={y + 30} width="12" height="9" rx="1.5" fill="none" stroke={gold} strokeWidth="2.2" />
          {[[80, 12], [80, 22], [120, 12], [120, 22]].map(([x, dy]) => <circle key={`${x}-${dy}`} cx={x} cy={y + dy} r="2.6" fill={gold} />)}
          <rect x="0" y={y + 42} width="200" height="3.5" fill={gold} />
        </g>
      );
    }
    case 'marinheiro': {
      // roupa de marinheiro: blusa branca, golão azul quadrado com listras brancas e laço vermelho
      const navy = c2 ?? '#3B5BA8';
      return (
        <g>
          {full(c1 ?? '#F7F8FC')}
          <path d={`M66 ${y - 4} H134 L114 ${y + 26} L100 ${y + 34} L86 ${y + 26} Z`} fill={navy} />
          <path d={`M72 ${y} H128 M78 ${y + 6} H122`} stroke="#FFFFFF" strokeWidth="2" opacity="0.9" />
          <path d={`M86 ${y + 4} L100 ${y + 26} L114 ${y + 4} Z`} fill={c1 ?? '#F7F8FC'} />
          <path d={`M100 ${y + 24} L90 ${y + 18} L90 ${y + 31} Z M100 ${y + 24} L110 ${y + 18} L110 ${y + 31} Z`} fill="#E5484D" />
          <circle cx="100" cy={y + 24.5} r="3" fill="#C93A47" />
          <rect x="0" y={y + 50} width="200" height="5" fill={navy} opacity="0.85" />
        </g>
      );
    }
    case 'avental-vendinha': {
      const st = c1 ?? '#FF86AC';
      return (
        <g>
          <path d={`M30 ${y + 2} L170 ${y + 2}`} stroke={st} strokeWidth="2.5" />
          <rect x="74" y={y - 2} width="52" height="64" rx="10" fill={c2 ?? '#FFFFFF'} />
          {[80, 89, 98, 107, 116].map((x) => <rect key={x} x={x} y={y - 2} width="4.5" height="64" fill={st} opacity="0.85" />)}
          <rect x="85" y={y + 18} width="30" height="15" rx="4" fill="#FFFFFF" stroke={st} strokeWidth="1.5" />
          <path d={heartPath(100, y + 24, 6)} fill={st} />
        </g>
      );
    }
    case 'smoking':
      return (
        <g>
          {full(c1 ?? '#2B2224')}
          <path d={`M87 ${y - 2} L100 ${y + 40} L113 ${y - 2} Z`} fill={c2} />
          <path d={`M100 ${y + 4} L92 ${y - 1} L92 ${y + 9} Z M100 ${y + 4} L108 ${y - 1} L108 ${y + 9} Z`} fill="#D7263D" />
          <circle cx="100" cy={y + 18} r="1.6" fill="#2B2224" />
          <circle cx="100" cy={y + 26} r="1.6" fill="#2B2224" />
        </g>
      );
    case 'astronauta':
      return (
        <g>
          {full(c1 ?? '#F4F6FA')}
          <path d={`M70 ${y + 1} Q100 ${y + 10} 130 ${y + 1}`} fill="none" stroke="#B8C0CC" strokeWidth="5" />
          <rect x="85" y={y + 14} width="30" height="17" rx="4" fill={c2} />
          <circle cx="92" cy={y + 22} r="2.4" fill="#FF6F91" />
          <circle cx="100" cy={y + 22} r="2.4" fill="#FFD34D" />
          <circle cx="108" cy={y + 22} r="2.4" fill="#7BD389" />
        </g>
      );
    case 'princesa':
      return (
        <g>
          {full(c1 ?? '#FFB3CF', -2)}
          <path d={`M30 ${y + 18} Q50 ${y + 24} 70 ${y + 18} Q90 ${y + 24} 110 ${y + 18} Q130 ${y + 24} 150 ${y + 18} Q160 ${y + 22} 170 ${y + 18}`} fill="none" stroke={c2} strokeWidth="3" />
          {[[80, 34], [120, 36], [100, 48]].map(([x, dy], i) => (
            <path key={i} d={sparkle(x, y + dy, 4.5)} fill="#FFFFFF" />
          ))}
        </g>
      );
    case 'sueter':
      return (
        <g>
          {full(c1 ?? '#D7263D')}
          <path d={`M30 ${y + 16} l10 -7 l10 7 l10 -7 l10 7 l10 -7 l10 7 l10 -7 l10 7 l10 -7 l10 7 l10 -7 l10 7 l10 -7 l10 7`} fill="none" stroke={c2} strokeWidth="3" strokeLinejoin="round" />
          {[78, 100, 122].map((x) => (
            <path key={x} d={star(x, y + 32, 4.5)} fill={c2} />
          ))}
        </g>
      );
    case 'abobora':
      return (
        <g>
          {full(c1 ?? '#FF9A3D')}
          {[70, 88, 112, 130].map((x) => (
            <path key={x} d={`M${x} ${y + 4} Q${x + (x < 100 ? -6 : 6)} ${y + 30} ${x} ${y + 60}`} fill="none" stroke="#E07A2E" strokeWidth="2.5" />
          ))}
          <path d={`M90 ${y} Q100 ${y + 10} 110 ${y}`} fill="none" stroke={c2} strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case 'xadrez':
      return (
        <g>
          {full(c1 ?? '#F0525F')}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <rect key={`v${i}`} x={30 + i * 15} y={y} width="6" height="100" fill={c2} opacity="0.35" />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={`h${i}`} x="0" y={y + 4 + i * 13} width="200" height="5" fill={c2} opacity="0.35" />
          ))}
        </g>
      );
    // ---------- Fantasias de corpo inteiro (capuz com orelhinhas: CostumeBack/CostumeFront) ----------
    case 'fantasia-coelho':
    case 'fantasia-urso':
    case 'fantasia-gato':
    case 'fantasia-sapo':
    case 'fantasia-dino':
    case 'fantasia-unicornio':
    case 'fantasia-pintinho':
    case 'fantasia-pinguim':
    case 'fantasia-raposa':
    case 'fantasia-panda':
    case 'fantasia-leao':
    case 'fantasia-dragao':
    case 'fantasia-tubarao':
    case 'fantasia-vaca':
    case 'fantasia-morango':
    case 'fantasia-abacate':
    case 'fantasia-rena':
    {
      const suit = c1 ?? '#FFB3CF';
      // Barriga e borda do capuz: algumas fantasias usam a 2ª cor para outra coisa (manchas, orelhas do panda).
      const belly = base === 'fantasia-panda' || base === 'fantasia-vaca' ? '#FFFFFF' : base === 'fantasia-abacate' ? '#E9F5B8' : c2 ?? '#FFFFFF';
      const rim = base === 'fantasia-panda' ? '#E6E6EE' : base === 'fantasia-vaca' ? '#FFD6E0' : base === 'fantasia-abacate' ? '#4E9A47' : belly;
      const { eyeY, w } = geo;
      const fx = geo.hole?.cx ?? 100;
      const fy = geo.hole?.cy ?? eyeY + 9;
      const rx = geo.hole?.rx ?? Math.min(44, w * 0.66);
      const ry = geo.hole?.ry ?? 27;
      const hole = `M0 0 H200 V200 H0 Z M${fx - rx} ${fy} A${rx} ${ry} 0 1 0 ${fx + rx} ${fy} A${rx} ${ry} 0 1 0 ${fx - rx} ${fy} Z`;
      return (
        <g>
          <path d={hole} fill={suit} fillRule="evenodd" />
          {/* sombra do lado e brilho do tecido */}
          <path d={`M${100 + w * 0.55} ${top} Q${100 + w * 1.05} ${top + h * 0.6} ${100 + w * 0.5} 182 L200 182 L200 ${top} Z`} fill="#000" opacity="0.06" />
          <ellipse cx={fx} cy={fy} rx={rx + 2} ry={ry + 2} fill="none" stroke={rim} strokeWidth="5" opacity="0.95" />
          <ellipse cx={fx} cy={fy} rx={rx + 5} ry={ry + 5} fill="none" stroke="#000" strokeWidth="1.5" opacity="0.08" />
          {base === 'fantasia-pinguim' ? (
            <ellipse cx="100" cy={top + h * 0.82} rx={w * 0.62} ry={h * 0.26} fill={belly} />
          ) : (
            <ellipse cx="100" cy={top + h * 0.84} rx={w * 0.5} ry={h * 0.2} fill={belly} opacity="0.95" />
          )}
          {base === 'fantasia-dino' && [0.2, 0.4, 0.6].map((t) => <circle key={t} cx={100 - w * 0.6 + t * w * 0.4} cy={top + h * (0.7 + t * 0.2)} r="4" fill={belly} opacity="0.6" />)}
          {base === 'fantasia-vaca' && [[-0.86, 0.5, 11, 14], [0.86, 0.62, 10, 13], [-0.42, 0.93, 13, 7], [0.5, 0.92, 11, 7]].map(([dx, dy, rx2, ry2], i) => <ellipse key={i} cx={100 + dx * w} cy={top + dy * h} rx={rx2} ry={ry2} fill={c2 ?? '#2B2224'} />)}
          {base === 'fantasia-morango' && Array.from({ length: 14 }, (_, i) => {
            const a = i * 2.4;
            const rr = 0.3 + (i % 4) * 0.17;
            const x = 100 + Math.cos(a) * w * rr * 1.2;
            const yy = top + h * 0.62 + Math.sin(a) * h * 0.24;
            return <ellipse key={i} cx={x} cy={yy} rx="1.8" ry="3" fill="#FFE27A" transform={`rotate(${(a * 57) % 60 - 30} ${x} ${yy})`} />;
          })}
          {base === 'fantasia-abacate' && (
            <g>
              <ellipse cx="100" cy={top + h * 0.82} rx={w * 0.56} ry={h * 0.24} fill="#4E9A47" opacity="0.35" />
              <circle cx="100" cy={top + h * 0.84} r={h * 0.13} fill="#9B6B43" />
              <circle cx={100 - 4} cy={top + h * 0.8} r={h * 0.04} fill="#FFFFFF" opacity="0.35" />
            </g>
          )}
          {base === 'fantasia-tubarao' &&
            Array.from({ length: 9 }, (_, i) => {
              const a = Math.PI * (1.08 + (i / 8) * 0.84);
              const x = fx + Math.cos(a) * (rx + 1);
              const yy = fy + Math.sin(a) * (ry + 1);
              return <path key={i} d={`M${x - 4} ${yy} L${x + 4} ${yy} L${x + (fx - x) * 0.12} ${yy + 7} Z`} fill="#FFFFFF" />;
            })}
          {base === 'fantasia-dragao' && [0.62, 0.74, 0.86].map((t) => <rect key={t} x={100 - w * 0.36} y={top + h * t} width={w * 0.72} height="2.5" rx="1.2" fill={c1 ?? '#6CC48C'} opacity="0.4" />)}
          {base === 'fantasia-sapo' && <path d={`M${100 - w * 0.3} ${top + h * 0.9} q${w * 0.3} 8 ${w * 0.6} 0`} stroke={belly} strokeWidth="3" fill="none" opacity="0.7" />}
          {/* zíper de brincadeira */}
          <path d={`M100 ${fy + ry + 6} V${top + h * 0.72}`} stroke="#000" strokeWidth="1.5" opacity="0.12" strokeDasharray="2 3" />
        </g>
      );
    }
    // ---------- Roupas especiais (Plus) ----------
    case 'manto-mago': {
      const cc = c1 ?? '#5B3FA8';
      const cd = c2 ?? '#FFE27A';
      return (
        <g>
          {full(cc, -10)}
          <path d={`M100 ${y - 10} L100 200`} stroke={cd} strokeWidth="3" />
          <path d={`M66 ${y - 10} Q100 ${y + 8} 134 ${y - 10} L134 ${y - 4} Q100 ${y + 16} 66 ${y - 4} Z`} fill={cd} />
          {[[70, 16, 5], [128, 24, 4], [84, 40, 3.5], [118, 48, 5]].map(([x, dy, r], i) => <path key={i} d={star(x, y + dy, r)} fill={cd} />)}
          <path d={`M78 ${y + 22} a8 8 0 1 0 8 10 a6 6 0 1 1 -8 -10 Z`} fill={cd} />
          <circle cx="100" cy={y + 4} r="4" fill="#FF9FC2" stroke={cd} strokeWidth="1.5" />
        </g>
      );
    }
    case 'sereia': {
      const cc = c1 ?? '#4FC3B8';
      const cd = c2 ?? '#BFF2EA';
      return (
        <g>
          {full(cc, 6)}
          {Array.from({ length: 5 }, (_, r) => (
            <path key={r} d={`M${r % 2 ? 4 : 14} ${y + 16 + r * 11} ${'q10 9 20 0 '.repeat(10)}`} stroke={cd} strokeWidth="2" fill="none" opacity="0.8" />
          ))}
          {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={64 + i * 9} cy={y + 8 + Math.sin(i * 0.8) * 1.5} r="3.2" fill="#FFFFFF" stroke="#E8E2F0" strokeWidth="0.8" />)}
          <path d={`M88 ${y - 2} q-6 -10 2 -12 q6 4 0 12 Z M112 ${y - 2} q6 -10 -2 -12 q-6 4 0 12 Z`} fill="#FF9FC2" />
        </g>
      );
    }
    case 'pijama-patos': {
      // pijama de patinhos (coleção Inverno): golinha, botões e patinhos amarelos espalhados
      const cc = c1 ?? '#6F9BE8';
      const duck = (x: number, yy: number, k: number, flip = false) => (
        <g key={`${x}-${yy}`} transform={`translate(${x} ${yy}) scale(${flip ? -1 : 1} 1)`}>
          <ellipse cx="0" cy="2" rx={5.6 * k} ry={3.8 * k} fill="#FFD34D" />
          <circle cx={-3.6 * k} cy={-2.6 * k} r={2.8 * k} fill="#FFD34D" />
          <path d={`M${-6.2 * k} ${-2.4 * k} l${-2.6 * k} ${0.8 * k} l${2.6 * k} ${1.2 * k} Z`} fill="#FF8A3D" />
          <circle cx={-4 * k} cy={-3.2 * k} r={0.7 * k} fill="#3B2A2A" />
        </g>
      );
      return (
        <g>
          {full(cc)}
          {[duck(70, y + 18, 1.1), duck(128, y + 14, 1, true), duck(84, y + 40, 1, true), duck(122, y + 42, 1.1), duck(60, y + 56, 0.9), duck(142, y + 58, 0.9, true)]}
          {[y + 16, y + 30, y + 44].map((yy) => <circle key={yy} cx="100" cy={yy} r="2.6" fill={c2 ?? '#FFFFFF'} />)}
          <path d={`M76 ${y - 2} Q88 ${y + 12} 100 ${y + 4} Q112 ${y + 12} 124 ${y - 2}`} fill={c2 ?? '#FFFFFF'} />
        </g>
      );
    }
    case 'camisa-praia': {
      // camisa de praia (coleção Praia): folhas de coqueiro e hibiscos, gola aberta
      const cc = c1 ?? '#3CC6C9';
      const leaf = (x: number, yy: number, a: number) => (
        <g key={`l${x}${yy}`} transform={`translate(${x} ${yy}) rotate(${a})`}>
          <path d="M0 0 C4 -5 12 -5 16 0 C12 5 4 5 0 0 Z" fill="#2FA36B" />
          <path d="M1 0 H14" stroke="#7FD8A6" strokeWidth="1" />
        </g>
      );
      const hib = (x: number, yy: number) => (
        <g key={`h${x}${yy}`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={x + Math.cos(((a - 90) * Math.PI) / 180) * 3.4} cy={yy + Math.sin(((a - 90) * Math.PI) / 180) * 3.4} r="3" fill={c2 ?? '#FF7A8A'} />
          ))}
          <circle cx={x} cy={yy} r="1.6" fill="#FFE27A" />
        </g>
      );
      return (
        <g>
          {full(cc)}
          {[leaf(64, y + 16, -20), leaf(120, y + 26, 30), leaf(82, y + 46, -40), leaf(132, y + 52, 10)]}
          {[hib(78, y + 24), hib(134, y + 12), hib(110, y + 44), hib(62, y + 46)]}
          <path d={`M84 ${y - 2} L100 ${y + 16} L116 ${y - 2}`} fill="#FFFFFF" opacity="0.92" />
          <path d={`M100 ${y + 16} V${y + 60}`} stroke={darkenHex(cc, 0.14)} strokeWidth="1.6" />
        </g>
      );
    }
    case 'blusa-jardim': {
      // blusa de jardim (coleção Jardim): florzinhas, folhinhas e bolsinho com broto
      const cc = c1 ?? '#A8D88A';
      const fl = (x: number, yy: number, col: string) => (
        <g key={`f${x}${yy}`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={x + Math.cos(((a - 90) * Math.PI) / 180) * 2.8} cy={yy + Math.sin(((a - 90) * Math.PI) / 180) * 2.8} r="2.4" fill={col} />
          ))}
          <circle cx={x} cy={yy} r="1.4" fill="#FFD34D" />
        </g>
      );
      return (
        <g>
          {full(cc)}
          {[fl(70, y + 16, '#FFFFFF'), fl(130, y + 20, c2 ?? '#FF9FC2'), fl(92, y + 36, c2 ?? '#FF9FC2'), fl(140, y + 46, '#FFFFFF'), fl(62, y + 50, c2 ?? '#FF9FC2')]}
          <rect x="104" y={y + 30} width="20" height="16" rx="4" fill={darkenHex(cc, 0.1)} />
          <path d={`M114 ${y + 30} V${y + 22} M114 ${y + 24} q-6 -4 -8 2 M114 ${y + 22} q6 -6 9 0`} stroke="#4E9A4A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d={`M80 ${y - 2} Q100 ${y + 12} 120 ${y - 2}`} fill="#FFFFFF" opacity="0.9" />
        </g>
      );
    }
    case 'pijama-nuvem': {
      const cc = c1 ?? '#A9D4F5';
      return (
        <g>
          {full(cc)}
          {[[66, 20], [124, 34], [86, 48]].map(([x, dy], i) => (
            <g key={i} fill="#FFFFFF" opacity="0.9">
              <ellipse cx={x} cy={y + dy} rx="10" ry="6" />
              <ellipse cx={x - 7} cy={y + dy + 2} rx="6" ry="4.5" />
              <ellipse cx={x + 7} cy={y + dy + 2} rx="6" ry="4.5" />
            </g>
          ))}
          {[y + 14, y + 28, y + 42].map((yy) => <circle key={yy} cx="100" cy={yy} r="2.8" fill={c2 ?? '#FFE27A'} />)}
          <path d={`M78 ${y} Q100 ${y + 10} 122 ${y}`} stroke="#FFFFFF" strokeWidth="4" fill="none" />
        </g>
      );
    }
    case 'arco-iris': {
      const cols = ['#FF8FA8', '#FFB86B', '#FFE27A', '#9ED99B', '#8DBEF0', '#B9A3F0'];
      return (
        <g>
          {cols.map((col, i) => <rect key={col} x="0" y={y + i * 9} width="200" height="10" fill={col} />)}
          <rect x="0" y={y + 54} width="200" height="60" fill={cols[5]} />
          <path d={`M20 ${y + 58} ${'q10 8 20 0 '.repeat(8)}`} stroke="#FFFFFF" strokeWidth="3" fill="none" />
          <path d={`M90 ${y + 4} L100 ${y + 10} L90 ${y + 16} Z M110 ${y + 4} L100 ${y + 10} L110 ${y + 16} Z`} fill="#FFFFFF" />
          <circle cx="100" cy={y + 10} r="3.5" fill="#FFFFFF" />
        </g>
      );
    }
    // ---------- Vestidos ----------
    case 'babado': {
      const cc = c1 ?? '#FF9FC2';
      const cd = c2 ?? '#FFFFFF';
      return (
        <g>
          {full(cc)}
          <path d={`M60 ${y + 2} Q100 ${y + 14} 140 ${y + 2} L140 ${y - 4} Q100 ${y + 8} 60 ${y - 4} Z`} fill={cd} />
          {[0, 1, 2].map((r) => (
            <path key={r} d={`M20 ${y + 30 + r * 13} ${'q10 8 20 0 '.repeat(8)}`} stroke={cd} strokeWidth="3" fill="none" opacity={0.9 - r * 0.15} />
          ))}
          <path d={`M90 ${y + 8} L100 ${y + 14} L90 ${y + 20} Z M110 ${y + 8} L100 ${y + 14} L110 ${y + 20} Z`} fill={cd} />
          <circle cx="100" cy={y + 14} r="3.5" fill={cd} />
          {[70, 130].map((x) => <circle key={x} cx={x} cy={y + 22} r="2.5" fill={cd} opacity="0.8" />)}
        </g>
      );
    }
    case 'estrelado': {
      const cc = c1 ?? '#7E57D6';
      const cd = c2 ?? '#FFE27A';
      return (
        <g>
          {full(cc)}
          <path d={`M0 ${y + 40} Q50 ${y + 34} 100 ${y + 40} T200 ${y + 40} V200 H0 Z`} fill="#FFFFFF" opacity="0.12" />
          {[[64, 14, 4], [86, 30, 3], [118, 18, 4.5], [138, 36, 3], [100, 48, 3.5], [74, 44, 3]].map(([x, dy, r], i) => <path key={i} d={star(x, y + dy, r)} fill={cd} />)}
          <path d={`M62 ${y} Q100 ${y + 12} 138 ${y}`} stroke={cd} strokeWidth="3" fill="none" />
        </g>
      );
    }
    default:
      return null;
  }
}

/** Acessórios da frente (no pescoço e na barriga). */
/** Acessórios que ficam no pescoço (desenhados por baixo da cabeça). */
export const NECK_ITEMS = new Set(['n-cachecol', 'n-bandana', 'n-gravata', 'n-coleira', 'n-sininho', 'colar-perolas', 'colar-flores', 'colar-pingente', 'colar-ouro', 'cordao-girassol', 'cordao-autismo', 'medalha', 'lenco', 'cachecol', 'gravata', 'gravata-longa']);

export function Accessory({ id, geo, paw, head }: { id: string | null; geo: Geo; paw?: string; head?: { cx: number; cy: number; rx: number; ry: number } }) {
  const nv = nova(id, NOVO_PESCOCO);
  if (nv) return <g transform={`translate(0 ${geo.top - 93.5 + 11})`}><NovaPescoco {...nv} /></g>;
  const { top, w, h } = geo;
  const it = id ? itemById(id) : undefined;
  const base = it?.base ?? id;
  // Colares, cordões, lenços e gravatas ficam no pescoço: logo abaixo do queixo (a cabeça do Lumbi é grande).
  const neck = !!head && NECK_ITEMS.has(base ?? '');
  const y = neck ? head!.cy + head!.ry + 3 : top + h * 0.6;
  const c1 = it?.c1;
  const c2 = it?.c2;
  // No pescoço, o colar dá a volta: sai de trás da cabeça de um lado, desce no peito e volta para trás do outro lado
  // (as pontas ficam escondidas debaixo do queixo).
  const arc = (n: number, depth: number) =>
    Array.from({ length: n }, (_, i) => {
      const t = i / (n - 1);
      const hw = neck ? head!.rx * 0.72 : w * 0.55;
      const x = 100 - hw + t * hw * 2;
      const yy = neck ? y - 12 + Math.sin(t * Math.PI) * (depth + 8) : y - 6 + Math.sin(t * Math.PI) * depth;
      return [x, yy] as const;
    });
  switch (base) {
    case 'cachecol':
      return (
        <g>
          <path d={`M${100 - w * 0.86} ${y - 6} C${100 - w * 0.4} ${y + 8} ${100 + w * 0.4} ${y + 8} ${100 + w * 0.86} ${y - 6} L${100 + w * 0.88} ${y + 6} C${100 + w * 0.4} ${y + 20} ${100 - w * 0.4} ${y + 20} ${100 - w * 0.88} ${y + 6} Z`} fill={c1 ?? '#D1495B'} />
          <path d={`M${100 + w * 0.3} ${y + 10} L${100 + w * 0.42} ${y + 42} L${100 + w * 0.22} ${y + 44} L${100 + w * 0.14} ${y + 12} Z`} fill={c2 ?? '#B83A4B'} />
        </g>
      );
    case 'gravata': {
      // laço inteiro, logo abaixo do queixo
      const c = c1 ?? '#3D6FD8';
      return (
        <g transform={`translate(100 ${y + (neck ? 9 : 0)}) scale(1.12)`}>
          <path d="M0 0C-6 -9 -16 -11 -19 -8C-21 -5 -21 5 -19 8C-16 11 -6 9 0 0Z" fill={c} />
          <path d="M0 0C6 -9 16 -11 19 -8C21 -5 21 5 19 8C16 11 6 9 0 0Z" fill={c} />
          <path d="M-7 0C-12 -1 -16 0 -19 3M7 0C12 -1 16 0 19 3" stroke={c2 ?? '#2F59B3'} strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <rect x="-5" y="-6" width="10" height="12" rx="4.5" fill={c2 ?? '#2F59B3'} />
        </g>
      );
    }
    case 'mochila':
      return (
        <g stroke={c1 ?? '#E2894B'} strokeWidth="5" strokeLinecap="round" fill="none">
          <path d={`M${100 - w * 0.55} ${top + h * 0.3} Q${100 - w * 0.62} ${y} ${100 - w * 0.5} ${y + 22}`} />
          <path d={`M${100 + w * 0.55} ${top + h * 0.3} Q${100 + w * 0.62} ${y} ${100 + w * 0.5} ${y + 22}`} />
        </g>
      );
    case 'medalha':
      return (
        <g>
          <path d={`M88 ${y - 8} L100 ${y + 10} L112 ${y - 8}`} stroke="#3D6FD8" strokeWidth="5" fill="none" />
          <circle cx="100" cy={y + 16} r="9" fill="#F6C445" stroke="#E0A92A" strokeWidth="2" />
        </g>
      );
    case 'lenco':
      return (
        <g>
          <path d={`M${100 - w * 0.5} ${y - 6} L${100 + w * 0.5} ${y - 6} L100 ${y + 20} Z`} fill={c1} />
          {[[92, y], [106, y + 1], [99, y + 9]].map(([x, yy], i) => (
            <circle key={i} cx={x} cy={yy} r="1.8" fill="#FFFFFF" />
          ))}
        </g>
      );
    case 'gravata-longa':
      return (
        <g>
          <path d={`M95 ${y - 5} L105 ${y - 5} L103 ${y + 2} L97 ${y + 2} Z`} fill={c2} />
          <path d={`M97 ${y + 2} L103 ${y + 2} L107 ${y + 32} L100 ${y + 40} L93 ${y + 32} Z`} fill={c1} />
          <path d={`M95 ${y + 14} L105 ${y + 10} M94 ${y + 24} L106 ${y + 20}`} stroke={c2} strokeWidth="2" />
        </g>
      );
    case 'bolsa':
      return (
        <g>
          <path d={`M${100 - w * 0.62} ${top + h * 0.32} L${100 + w * 0.48} ${y + 22}`} stroke={c2} strokeWidth="3.5" strokeLinecap="round" />
          <rect x={100 + w * 0.34} y={y + 16} width="20" height="15" rx="5" fill={c1} />
          <circle cx={100 + w * 0.34 + 10} cy={y + 21} r="2.2" fill="#F6C445" />
        </g>
      );
    case 'pochete': {
      // pochete: a alça contorna a barriga (curva para baixo e as pontas somem nas laterais do corpo) e a bolsinha
      // fica de lado, com o zíper e a fivela
      const hw = w * 0.74;
      const by = y + 30;
      const bag = c1 ?? '#2B2224';
      const strap = c2 ?? '#2B2224';
      return (
        <g>
          <path d={`M${100 - hw} ${by - 3} Q100 ${by + 9} ${100 + hw} ${by - 3}`} fill="none" stroke={strap} strokeWidth="4.2" strokeLinecap="round" />
          <path d={`M${100 - hw + 4} ${by - 4} Q100 ${by + 6.6} ${100 + hw - 4} ${by - 4}`} fill="none" stroke="#FFFFFF" strokeWidth="1" opacity="0.25" />
          <rect x={100 - hw * 0.62} y={by - 0.6} width="7" height="6" rx="1.6" fill={darkenHex(strap, 0.2)} transform={`rotate(-8 ${100 - hw * 0.62} ${by})`} />
          <g transform={`translate(${100 + w * 0.22} ${by + 3}) rotate(-6)`}>
            <path d="M-15 -7 Q-15 -10 -11 -10 H11 Q15 -10 15 -7 V5 Q15 10 9 10 H-9 Q-15 10 -15 5 Z" fill={bag} />
            <path d="M-15 -1 H15 V5 Q15 10 9 10 H-9 Q-15 10 -15 5 Z" fill={darkenHex(bag, 0.18)} />
            <path d="M-12 -4.4 H12" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.55" strokeLinecap="round" />
            <rect x="8" y="-6.4" width="3" height="5" rx="1" fill="#D9D3E6" />
          </g>
        </g>
      );
    }
    case 'colar-perolas':
      return (
        <g>
          {arc(11, 12).map(([x, yy], i) => (
            <circle key={i} cx={x} cy={yy} r="3.3" fill={c1} stroke={c2} strokeWidth="1" />
          ))}
        </g>
      );
    case 'colar-flores':
      return (
        <g>
          {arc(9, 12).map(([x, yy], i) => (
            <g key={i}>
              {[0, 90, 180, 270].map((a) => (
                <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 3.4} cy={yy + Math.sin((a * Math.PI) / 180) * 3.4} r="3" fill={[c1, c2, '#FFFFFF', '#B39AE6'][i % 4]} />
              ))}
              <circle cx={x} cy={yy} r="2" fill="#FF9A4D" />
            </g>
          ))}
        </g>
      );
    case 'broche':
      return <path d={heartPath(100 + w * 0.36, y + 8, 10)} fill={c1} stroke={c2} strokeWidth="1.5" />;
    // ---------- Colares com pingente ----------
    case 'colar-pingente': {
      const chain = c2 ?? '#F6C445';
      const pts = arc(11, 13);
      const [px, py] = pts[5];
      return (
        <g>
          <path d={`M${pts.map(([x, yy]) => `${x} ${yy}`).join(' L')}`} stroke={chain} strokeWidth="2.6" fill="none" strokeDasharray="3 1.5" strokeLinecap="round" />
          {it?.id?.includes('estrela') ? <path d={star(px, py + 9, 8)} fill={c1 ?? '#FFD34D'} stroke={chain} strokeWidth="1.5" /> : <path d={heartPath(px, py + 8, 10)} fill={c1 ?? '#FF5E7E'} stroke={chain} strokeWidth="1.5" />}
          <circle cx={px - 3} cy={py + 5} r="1.6" fill="#FFFFFF" opacity="0.8" />
        </g>
      );
    }
    case 'colar-ouro': {
      const pts = arc(13, 14);
      return (
        <g>
          {pts.map(([x, yy], i) => <ellipse key={i} cx={x} cy={yy} rx="3.6" ry="2.6" fill="none" stroke={c1 ?? '#F6C445'} strokeWidth="2" transform={`rotate(${(i - 6) * 8} ${x} ${yy})`} />)}
          <path d={star(pts[6][0], pts[6][1] + 10, 7)} fill={c2 ?? '#7FB8F0'} stroke={c1 ?? '#F6C445'} strokeWidth="1.5" />
        </g>
      );
    }
    // ---------- Coisinhas de segurar (na patinha direita) ----------
    case 'segurar': {
      // Patinha direita na lateral do corpo, mais baixa e para fora: a coisinha não cobre o rosto.
      const kind = it?.id?.replace(/^m-/, '') ?? '';
      // O guarda-chuva é largo: fica um pouco mais para fora para não cobrir o olho.
      const px = 100 + w * 0.95 + (kind === 'guarda-chuva' ? 16 : 0);
      const py = top + h * 0.82;
      const hold = <ellipse cx={px} cy={py + 2} rx="7.5" ry="5.5" fill={paw ?? '#E9A86C'} />;
      const body = (() => {
        switch (kind) {
          case 'suco':
            return (
              <g>
                <path d={`M${px - 9} ${py - 20} H${px + 9} L${px + 7} ${py + 6} H${px - 7} Z`} fill="#DDF0FF" opacity="0.9" />
                <path d={`M${px - 8} ${py - 12} H${px + 8} L${px + 7} ${py + 6} H${px - 7} Z`} fill={c1 ?? '#FFB347'} />
                <path d={`M${px + 2} ${py - 20} L${px + 8} ${py - 36}`} stroke={c2 ?? '#FF5E7E'} strokeWidth="3" strokeLinecap="round" />
                <circle cx={px - 7} cy={py - 20} r="6" fill="#FFD34D" />
                <circle cx={px - 7} cy={py - 20} r="3.6" fill="#FFE98A" />
              </g>
            );
          case 'microfone':
            return (
              <g>
                <rect x={px - 3.5} y={py - 16} width="7" height="24" rx="3" fill={c2 ?? '#3A3440'} />
                <circle cx={px} cy={py - 22} r="9" fill={c1 ?? '#C9CED8'} />
                <path d={`M${px - 7} ${py - 25} h14 M${px - 8} ${py - 21} h16 M${px - 7} ${py - 17} h14`} stroke="#8A90A0" strokeWidth="1.2" />
                <circle cx={px - 3} cy={py - 26} r="2" fill="#FFFFFF" opacity="0.8" />
              </g>
            );
          case 'cestinha':
            return (
              <g>
                <path d={`M${px - 12} ${py - 16} Q${px} ${py - 36} ${px + 12} ${py - 16}`} stroke="#B8854A" strokeWidth="2.5" fill="none" />
                {[-6, 0, 6].map((dx, i) => <path key={i} d={`M${px + dx} ${py - 22} q-5 4 0 10 q5 -6 0 -10 Z`} fill={c1 ?? '#F0525F'} />)}
                <path d={`M${px - 13} ${py - 16} H${px + 13} L${px + 10} ${py + 4} H${px - 10} Z`} fill="#D9A766" />
                <path d={`M${px - 12} ${py - 9} H${px + 12} M${px - 11} ${py - 3} H${px + 11}`} stroke="#B8854A" strokeWidth="1.5" />
                <path d={`M${px - 13} ${py - 16} H${px + 13}`} stroke={c2 ?? '#FFFFFF'} strokeWidth="3" />
              </g>
            );
          case 'pirulito':
            return (
              <g>
                <path d={`M${px} ${py + 4} V${py - 22}`} stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
                <circle cx={px} cy={py - 32} r="12" fill={c1 ?? '#FF86AC'} />
                <path d={`M${px} ${py - 32} m-8 0 a8 8 0 1 1 8 8 a5 5 0 1 1 -5 -5 a2 2 0 1 1 2 2`} stroke={c2 ?? '#FFFFFF'} strokeWidth="2.5" fill="none" />
              </g>
            );
          case 'balao':
            return (
              <g>
                <path d={`M${px} ${py} Q${px + 8} ${py - 24} ${px + 2} ${py - 46}`} stroke="#8A6A4F" strokeWidth="1.2" fill="none" />
                <ellipse cx={px + 4} cy={py - 62} rx="14" ry="17" fill={c1 ?? '#FF5E7E'} />
                <path d={`M${px + 1} ${py - 45} l3 -4 3 4 Z`} fill={c1 ?? '#FF5E7E'} />
                <ellipse cx={px - 1} cy={py - 68} rx="4" ry="6" fill="#FFFFFF" opacity="0.45" />
              </g>
            );
          case 'varinha':
            return (
              <g>
                <path d={`M${px} ${py + 4} L${px + 10} ${py - 26}`} stroke={c2 ?? '#FFFFFF'} strokeWidth="3" strokeLinecap="round" />
                <path d={star(px + 12, py - 32, 11)} fill={c1 ?? '#FFD34D'} />
                <path d={sparkle(px + 26, py - 44, 4)} fill={c1 ?? '#FFD34D'} />
                <path d={sparkle(px - 2, py - 44, 3)} fill={c1 ?? '#FFD34D'} />
              </g>
            );
          case 'girassol':
            return (
              <g>
                <path d={`M${px} ${py + 4} Q${px + 2} ${py - 14} ${px} ${py - 26}`} stroke="#5FAE84" strokeWidth="3" fill="none" />
                <ellipse cx={px + 6} cy={py - 12} rx="6" ry="3" fill="#7CC39A" transform={`rotate(-30 ${px + 6} ${py - 12})`} />
                {Array.from({ length: 10 }, (_, i) => {
                  const a = (i / 10) * Math.PI * 2;
                  return <ellipse key={i} cx={px + Math.cos(a) * 9} cy={py - 34 + Math.sin(a) * 9} rx="5.5" ry="3" fill={c1 ?? '#FFD34D'} transform={`rotate(${(a * 180) / Math.PI} ${px + Math.cos(a) * 9} ${py - 34 + Math.sin(a) * 9})`} />;
                })}
                <circle cx={px} cy={py - 34} r="6" fill={c2 ?? '#8A5A3B'} />
              </g>
            );
          case 'chaveiro':
            return (
              <g>
                <path d={`M${px} ${py} V${py + 10}`} stroke="#8A6A4F" strokeWidth="1.5" />
                <path d={star(px, py + 22, 12)} fill={c1 ?? '#FFD34D'} stroke={c2 ?? '#E8B020'} strokeWidth="1.5" strokeLinejoin="round" />
                <circle cx={px - 4} cy={py + 21} r="1.6" fill={INK} />
                <circle cx={px + 4} cy={py + 21} r="1.6" fill={INK} />
                <path d={`M${px - 2} ${py + 25} q2 2 4 0`} stroke={INK} strokeWidth="1.2" fill="none" />
              </g>
            );
          case 'guarda-chuva':
            return (
              <g>
                <path d={`M${px} ${py + 6} V${py - 34}`} stroke="#8A6A4F" strokeWidth="2.5" />
                <path d={`M${px} ${py + 6} q0 6 -5 6`} stroke="#8A6A4F" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                <path d={`M${px - 26} ${py - 30} Q${px} ${py - 64} ${px + 26} ${py - 30} Q${px + 17} ${py - 36} ${px + 9} ${py - 30} Q${px} ${py - 36} ${px - 9} ${py - 30} Q${px - 17} ${py - 36} ${px - 26} ${py - 30} Z`} fill={c1 ?? '#FF86AC'} />
                <path d={`M${px} ${py - 30} Q${px - 4} ${py - 52} ${px} ${py - 60} Q${px + 4} ${py - 52} ${px} ${py - 30}`} fill={c2 ?? '#FFFFFF'} opacity="0.6" />
                {[-14, 14].map((dx) => <path key={dx} d={heartPath(px + dx, py - 40, 5)} fill={c2 ?? '#FFFFFF'} />)}
              </g>
            );
          case 'pelucia':
            return (
              <g>
                <ellipse cx={px + 2} cy={py - 34} rx="4" ry="11" fill={c1 ?? '#FFFFFF'} transform={`rotate(-10 ${px + 2} ${py - 34})`} />
                <ellipse cx={px + 12} cy={py - 33} rx="4" ry="11" fill={c1 ?? '#FFFFFF'} transform={`rotate(12 ${px + 12} ${py - 33})`} />
                <ellipse cx={px + 2} cy={py - 34} rx="1.8" ry="7" fill="#FF9FC2" transform={`rotate(-10 ${px + 2} ${py - 34})`} />
                <ellipse cx={px + 12} cy={py - 33} rx="1.8" ry="7" fill="#FF9FC2" transform={`rotate(12 ${px + 12} ${py - 33})`} />
                <circle cx={px + 7} cy={py - 18} r="10" fill={c1 ?? '#FFFFFF'} />
                <ellipse cx={px + 7} cy={py - 4} rx="9" ry="8" fill={c1 ?? '#FFFFFF'} />
                <circle cx={px + 3.5} cy={py - 19} r="1.5" fill={INK} />
                <circle cx={px + 10.5} cy={py - 19} r="1.5" fill={INK} />
                <path d={`M${px + 5} ${py - 15} q2 2 4 0`} stroke={INK} strokeWidth="1.2" fill="none" />
                <path d={`M${px + 1} ${py - 10} L${px + 7} ${py - 8} L${px + 13} ${py - 10} L${px + 7} ${py - 6} Z`} fill={c2 ?? '#7FB8F0'} />
              </g>
            );
          case 'cha':
            return (
              <g>
                <path d={`M${px - 10} ${py - 26} H${px + 10} L${px + 7} ${py + 6} H${px - 7} Z`} fill="#F7E3C8" opacity="0.95" />
                <path d={`M${px - 9} ${py - 16} H${px + 9} L${px + 7} ${py + 6} H${px - 7} Z`} fill={c1 ?? '#D9A3E8'} />
                {[[-4, 0], [2, 2], [-1, -4], [4, -3]].map(([dx, dy], i) => <circle key={i} cx={px + dx} cy={py + dy} r="2.2" fill="#3A2A22" />)}
                <path d={`M${px - 11} ${py - 26} Q${px} ${py - 34} ${px + 11} ${py - 26} Z`} fill="#FFFFFF" opacity="0.9" />
                <path d={`M${px + 3} ${py - 30} L${px + 8} ${py - 46}`} stroke={c2 ?? '#FF86AC'} strokeWidth="4" strokeLinecap="round" />
              </g>
            );
          case 'sorvete':
            return (
              <g>
                <path d={`M${px - 8} ${py - 18} L${px + 8} ${py - 18} L${px} ${py + 6} Z`} fill="#E8B97A" />
                <path d={`M${px - 6} ${py - 12} l12 0 M${px - 4} ${py - 6} l8 0`} stroke="#C99A5B" strokeWidth="1.2" />
                <circle cx={px} cy={py - 24} r="9" fill={c1 ?? '#FF9FC2'} />
                <circle cx={px - 2} cy={py - 36} r="8" fill={c2 ?? '#BFE9F5'} />
                <circle cx={px + 3} cy={py - 46} r="3.5" fill="#F0525F" />
                {[[-4, -26], [3, -22], [-5, -38], [2, -34]].map(([dx, dy], i) => <rect key={i} x={px + dx} y={py + dy} width="3" height="1.2" rx="0.6" fill={['#FFD34D', '#7FB8F0', '#7CC39A', '#FF86AC'][i]} transform={`rotate(${i * 40} ${px + dx} ${py + dy})`} />)}
              </g>
            );
          case 'livro':
            return (
              <g>
                <path d={`M${px - 14} ${py - 20} Q${px - 6} ${py - 24} ${px} ${py - 20} Q${px + 6} ${py - 24} ${px + 14} ${py - 20} V${py + 2} Q${px + 6} ${py - 2} ${px} ${py + 2} Q${px - 6} ${py - 2} ${px - 14} ${py + 2} Z`} fill="#FFFFFF" stroke={c1 ?? '#7E57D6'} strokeWidth="3" />
                <path d={`M${px} ${py - 20} V${py + 2}`} stroke={c1 ?? '#7E57D6'} strokeWidth="2" />
                <path d={sparkle(px - 6, py - 34, 5)} fill={c2 ?? '#FFD34D'} />
                <path d={sparkle(px + 8, py - 40, 4)} fill={c2 ?? '#FFD34D'} />
                <path d={star(px + 2, py - 28, 4)} fill={c2 ?? '#FFD34D'} />
              </g>
            );
          case 'martelo':
            return (
              <g>
                <path d={`M${px} ${py + 6} L${px + 4} ${py - 26}`} stroke={c1 ?? '#C98A5B'} strokeWidth="4.5" strokeLinecap="round" />
                <g transform={`rotate(8 ${px + 4} ${py - 29})`}>
                  <rect x={px - 8} y={py - 35} width="22" height="10" rx="2.5" fill={c2 ?? '#8A90A0'} />
                  <rect x={px - 11} y={py - 34} width="5" height="8" rx="1.5" fill="#6E7482" />
                  <path d={`M${px + 13} ${py - 35} q8 1 7 9 l-3 -1 q0 -4 -4 -5 Z`} fill="#6E7482" />
                  <rect x={px - 6} y={py - 34} width="16" height="2.5" rx="1.2" fill="#FFFFFF" opacity="0.45" />
                </g>
              </g>
            );
          case 'frigideira':
            return (
              <g>
                <path d={`M${px} ${py + 4} L${px + 3} ${py - 14}`} stroke="#8A5A3B" strokeWidth="5" strokeLinecap="round" />
                <ellipse cx={px + 6} cy={py - 30} rx="16" ry="15" fill={c1 ?? '#3A3440'} />
                <ellipse cx={px + 6} cy={py - 31} rx="13" ry="12" fill="#57525F" />
                <path d={`M${px - 4} ${py - 32} q2 -8 9 -6 q8 -2 9 5 q2 7 -6 9 q-9 3 -12 -8 Z`} fill="#FFFFFF" />
                <circle cx={px + 6} cy={py - 31} r="4.5" fill={c2 ?? '#FFD34D'} />
                <circle cx={px + 4.6} cy={py - 32.6} r="1.3" fill="#FFFFFF" opacity="0.85" />
              </g>
            );
          case 'tesoura':
            return (
              <g>
                <path d={`M${px - 3} ${py - 8} L${px + 6} ${py - 40}`} stroke={c2 ?? '#C9CED8'} strokeWidth="4" strokeLinecap="round" />
                <path d={`M${px + 5} ${py - 8} L${px - 2} ${py - 40}`} stroke="#AEB4C2" strokeWidth="4" strokeLinecap="round" />
                <circle cx={px + 1.5} cy={py - 24} r="2" fill="#6E7482" />
                <circle cx={px - 5} cy={py - 5} r="5.5" fill="none" stroke={c1 ?? '#FF86AC'} strokeWidth="3.5" />
                <circle cx={px + 7} cy={py - 5} r="5.5" fill="none" stroke={c1 ?? '#FF86AC'} strokeWidth="3.5" />
              </g>
            );
          case 'mapa':
            return (
              <g transform={`rotate(-8 ${px} ${py})`}>
                <rect x={px - 14} y={py - 34} width="28" height="29" rx="2" fill={c1 ?? '#F3DDB0'} stroke="#C9A46A" strokeWidth="1.2" />
                <rect x={px - 16} y={py - 38} width="32" height="7" rx="3.5" fill="#E2C48A" />
                <rect x={px - 16} y={py - 8} width="32" height="7" rx="3.5" fill="#E2C48A" />
                <path d={`M${px - 9} ${py - 25} q6 -3 7 3 t9 3`} stroke="#8A6A4F" strokeWidth="1.3" strokeDasharray="2 2" fill="none" />
                <path d={`M${px + 4} ${py - 24} l6 6 m0 -6 l-6 6`} stroke={c2 ?? '#E2547A'} strokeWidth="2.4" strokeLinecap="round" />
                <circle cx={px - 8} cy={py - 14} r="3" fill="#7CC39A" />
              </g>
            );
          case 'sacola':
            return (
              <g>
                <path d={`M${px - 7} ${py - 21} Q${px - 7} ${py - 33} ${px} ${py - 33} Q${px + 7} ${py - 33} ${px + 7} ${py - 21}`} stroke={c2 ?? '#FF86AC'} strokeWidth="2.5" fill="none" />
                <path d={`M${px - 13} ${py - 22} H${px + 13} L${px + 15} ${py + 6} H${px - 15} Z`} fill={c1 ?? '#FFFFFF'} stroke={c2 ?? '#FF86AC'} strokeWidth="1.5" />
                <path d={heartPath(px, py - 11, 6)} fill={c2 ?? '#FF86AC'} />
              </g>
            );
          case 'bandeira-orgulho':
          case 'bandeira-trans':
          case 'bandeira-bi':
          case 'bandeira-brasil': {
            // Bandeirinha num cabo, balançando de leve.
            const fx = px + 1;
            const fy = py - 42;
            const fw = 30;
            const fh = 20;
            const stripes =
              kind === 'bandeira-orgulho' ? ['#E8455A', '#FF9F4D', '#FFD34D', '#5FBF77', '#5B8DEF', '#7E57D6'] : kind === 'bandeira-trans' ? ['#5BCEFA', '#F5A9B8', '#FFFFFF', '#F5A9B8', '#5BCEFA'] : kind === 'bandeira-bi' ? ['#D60270', '#D60270', '#9B4F96', '#0038A8', '#0038A8'] : null;
            const band = (y0: number, hh: number, fill: string, i: number) => (
              <path key={i} d={`M${fx} ${y0} Q${fx + fw / 2} ${y0 - 3} ${fx + fw} ${y0} V${y0 + hh} Q${fx + fw / 2} ${y0 + hh - 3} ${fx} ${y0 + hh} Z`} fill={fill} />
            );
            return (
              <g>
                <path d={`M${px} ${py + 6} V${py - 44}`} stroke="#B8854A" strokeWidth="3" strokeLinecap="round" />
                <circle cx={px} cy={py - 45} r="2.6" fill="#F6C445" />
                <g className="flag-wave" style={{ transformOrigin: `${fx}px ${fy + fh / 2}px` }}>
                  {stripes ? (
                    stripes.map((c, i) => band(fy + (i * fh) / stripes.length, fh / stripes.length + 0.4, c, i))
                  ) : (
                    <g>
                      {band(fy, fh, '#3E9C55', 0)}
                      <path d={`M${fx + 3} ${fy + fh / 2 - 1} L${fx + fw / 2} ${fy + 2} L${fx + fw - 3} ${fy + fh / 2 - 1} L${fx + fw / 2} ${fy + fh - 3} Z`} fill="#FFD34D" />
                      <circle cx={fx + fw / 2} cy={fy + fh / 2 - 1} r="5" fill="#2E4FA8" />
                      <path d={`M${fx + fw / 2 - 5} ${fy + fh / 2 - 2} Q${fx + fw / 2} ${fy + fh / 2 - 4} ${fx + fw / 2 + 5} ${fy + fh / 2}`} stroke="#FFFFFF" strokeWidth="1" fill="none" />
                    </g>
                  )}
                  <path d={`M${fx} ${fy} Q${fx + fw / 2} ${fy - 3} ${fx + fw} ${fy} V${fy + fh} Q${fx + fw / 2} ${fy + fh - 3} ${fx} ${fy + fh} Z`} fill="none" stroke="#000" strokeOpacity="0.12" strokeWidth="1" />
                </g>
              </g>
            );
          }
          default:
            return null;
        }
      })();
      return (
        <g transform={`translate(${px} ${py}) scale(1.2) translate(${-px} ${-py})`}>
          {body}
          {hold}
        </g>
      );
    }
    // ---------- Sou assim (identidade) ----------
    case 'cordao-girassol':
    case 'cordao-autismo': {
      // Cordão no pescoço com o crachá: girassol (deficiências ocultas) ou quebra-cabeça (autismo).
      const sun = base === 'cordao-girassol';
      const by = y + 26;
      const strap = sun ? '#3E9C55' : '#5B8DEF';
      const L = `M${100 - w * 0.42} ${y - 6} Q${100 - w * 0.34} ${y + 14} 100 ${by - 6}`;
      const R = `M${100 + w * 0.42} ${y - 6} Q${100 + w * 0.34} ${y + 14} 100 ${by - 6}`;
      return (
        <g>
          {[L, R].map((d) => (
            <g key={d}>
              <path d={d} stroke={strap} strokeWidth="4.4" fill="none" strokeLinecap="round" />
              <path d={d} stroke={sun ? '#FFD34D' : '#FFFFFF'} strokeWidth="2" fill="none" strokeDasharray={sun ? '0.1 6' : '3 3'} strokeLinecap="round" />
            </g>
          ))}
          <rect x="91" y={by - 7} width="18" height="20" rx="3" fill="#FFFFFF" stroke="#D9D4E2" strokeWidth="1" />
          <rect x="97" y={by - 9} width="6" height="4" rx="1" fill="#A3AEBD" />
          {sun ? (
            <g>
              {Array.from({ length: 8 }, (_, i) => {
                const a = (i / 8) * Math.PI * 2;
                return <ellipse key={i} cx={100 + Math.cos(a) * 4.6} cy={by + 3 + Math.sin(a) * 4.6} rx="2.8" ry="1.6" fill="#FFD34D" transform={`rotate(${(a * 180) / Math.PI} ${100 + Math.cos(a) * 4.6} ${by + 3 + Math.sin(a) * 4.6})`} />;
              })}
              <circle cx="100" cy={by + 3} r="3" fill="#8A5A3B" />
            </g>
          ) : (
            <g>
              {[['#5B8DEF', -3.5, -0.5], ['#F0525F', 3.5, -0.5], ['#FFD34D', -3.5, 6.5], ['#5FBF77', 3.5, 6.5]].map(([c, dx, dy]) => (
                <rect key={c as string} x={100 + (dx as number) - 3.2} y={by + (dy as number) - 3.2} width="6.4" height="6.4" rx="1.4" fill={c as string} />
              ))}
              <circle cx="100" cy={by - 0.5} r="1.6" fill="#FFFFFF" />
              <circle cx="100" cy={by + 6.5} r="1.6" fill="#FFFFFF" />
            </g>
          )}
        </g>
      );
    }
    case 'bomba-insulina': {
      // Bomba de insulina presa na lateral da barriga, com o tubinho até o adesivo.
      const bx = 100 - w * 0.62;
      const by = y + 34;
      return (
        <g>
          <path d={`M${bx + 8} ${by + 2} C${bx + 22} ${by + 12} ${100 + 4} ${by + 2} ${100 + 10} ${by - 6}`} stroke="#DDE6F5" strokeWidth="2.2" fill="none" />
          <circle cx={100 + 10} cy={by - 6} r="3.2" fill="#FFFFFF" stroke="#C9CED8" strokeWidth="1" />
          <rect x={bx - 9} y={by - 7} width="18" height="14" rx="4" fill={c1 ?? '#5B8DEF'} stroke={darkenHex(c1 ?? '#5B8DEF')} strokeWidth="1.2" />
          <rect x={bx - 6} y={by - 4.5} width="9" height="6" rx="1.5" fill={c2 ?? '#DDE6F5'} />
          <circle cx={bx + 5.5} cy={by - 1.5} r="1.6" fill="#FFFFFF" />
          <path d={`M${bx - 4.5} ${by - 2} h6`} stroke="#5B6BA8" strokeWidth="0.9" />
        </g>
      );
    }
    case 'sensor-glicose': {
      // Sensor redondinho no braço esquerdo.
      const sx = 100 - w * 0.86;
      const sy = y + 12;
      return (
        <g>
          <circle cx={sx} cy={sy} r="7.5" fill="#FFFFFF" opacity="0.85" />
          <circle cx={sx} cy={sy} r="5.6" fill={c1 ?? '#FFFFFF'} stroke={c2 ?? '#8A90A0'} strokeWidth="1.3" />
          <circle cx={sx} cy={sy} r="2" fill={c2 ?? '#8A90A0'} />
          <circle cx={sx - 2} cy={sy - 2.6} r="1.1" fill="#FFFFFF" />
        </g>
      );
    }
    case 'aparelho-auditivo': {
      // Aparelho atrás das duas orelhas (o da direita aparece mais).
      if (!head) return null;
      const dev = (s: 1 | -1) => {
        const ax = head.cx + s * head.rx * 0.9;
        const ay = head.cy - head.ry * 0.42;
        return (
          <g key={s}>
            <path d={`M${ax} ${ay - 9} C${ax + s * 9} ${ay - 10} ${ax + s * 10} ${ay + 6} ${ax + s * 3} ${ay + 11} C${ax + s * 1} ${ay + 6} ${ax + s * 3} ${ay - 4} ${ax} ${ay - 4} Z`} fill={c1 ?? '#F2D2B0'} stroke={c2 ?? '#B98A5E'} strokeWidth="1.3" strokeLinejoin="round" />
            <path d={`M${ax} ${ay - 7} Q${ax - s * 5} ${ay - 2} ${ax - s * 4} ${ay + 4}`} stroke={c2 ?? '#B98A5E'} strokeWidth="1.4" fill="none" strokeLinecap="round" />
            <circle cx={ax + s * 4.6} cy={ay - 4} r="1.2" fill="#FFFFFF" opacity="0.8" />
          </g>
        );
      };
      return <g>{[-1, 1].map((s) => dev(s as 1 | -1))}</g>;
    }
    case 'cadeira-rodas': {
      // Cadeira de rodas vista de frente: rodas grandes dos lados, rodinhas e apoio dos pés (o encosto fica atrás).
      const metal = c2 ?? '#3A3440';
      const frame = c1 ?? '#5B8DEF';
      return (
        <g>
          {[-1, 1].map((s) => {
            const wx = 100 + s * (w + 9);
            return (
              <g key={s}>
                <path d={`M${100 + s * (w - 4)} ${y + 38} H${wx}`} stroke={frame} strokeWidth="3.4" strokeLinecap="round" />
                <ellipse cx={wx} cy={y + 40} rx="7.5" ry="27" fill="none" stroke={metal} strokeWidth="4.5" />
                <ellipse cx={wx} cy={y + 40} rx="4.5" ry="22" fill="none" stroke="#C9CED8" strokeWidth="1.6" />
                <ellipse cx={wx} cy={y + 40} rx="2.4" ry="5" fill={frame} />
                <path d={`M${wx - s * 3} ${y + 14} V${y + 66}`} stroke="#FFFFFF" strokeWidth="1" opacity="0.5" />
                <circle cx={100 + s * (w - 8)} cy={y + 70} r="4.2" fill={metal} />
                <circle cx={100 + s * (w - 8)} cy={y + 70} r="1.6" fill="#C9CED8" />
              </g>
            );
          })}
          <rect x={100 - w * 0.62} y={y + 66} width={w * 1.24} height="4.5" rx="2" fill={frame} />
        </g>
      );
    }
    default:
      return null;
  }
}

/** Escurece um pouquinho a cor (contorno de peças pequenas). */
function darkenHex(hex: string, t = 0.22) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const ch = (v: number) => Math.round(v * (1 - t)).toString(16).padStart(2, '0');
  return `#${ch(n >> 16)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
}

/** Asas: ficam atrás do corpo. */
export function AccessoryBack({ id, geo }: { id: string | null | undefined; geo: Geo }) {
  const { top, w, h } = geo;
  const it = id ? itemById(id) : undefined;
  const base = it?.base ?? id;
  const c1 = it?.c1 ?? '#BFE3FF';
  const c2 = it?.c2 ?? '#E6D2FF';
  // asas: nas costas, entre as orelhas e os bracinhos (mais acima elas somem atrás das orelhas)
  const wy = top + h * 0.64;
  const side = (s: number, el: React.ReactNode) => (
    <g key={s} transform={s === 1 ? 'translate(200 0) scale(-1 1)' : undefined}>
      <g className="wing-flutter">{el}</g>
    </g>
  );
  switch (base) {
    case 'cadeira-rodas': {
      // Encosto e assento atrás do corpo, com as manoplas aparecendo dos lados, abaixo das bochechas.
      const frame = it?.c1 ?? '#5B8DEF';
      const metal = it?.c2 ?? '#3A3440';
      const hx = w * 1.18;
      return (
        <g>
          <rect x={100 - hx} y={top + h * 0.56} width={hx * 2} height={h * 0.36} rx="10" fill={frame} />
          <rect x={100 - hx + 6} y={top + h * 0.6} width={hx * 2 - 12} height={h * 0.28} rx="8" fill="#000" opacity="0.12" />
          {[-1, 1].map((s) => (
            <g key={s}>
              <path d={`M${100 + s * hx} ${top + h * 0.95} V${top + h * 0.56} Q${100 + s * hx} ${top + h * 0.52} ${100 + s * (hx + 6)} ${top + h * 0.5}`} stroke={metal} strokeWidth="4.2" fill="none" strokeLinecap="round" />
              <circle cx={100 + s * (hx + 7)} cy={top + h * 0.5} r="3.6" fill={metal} />
            </g>
          ))}
        </g>
      );
    }
    case 'asas-fada':
      return (
        <g>
          {[-1, 1].map((s) =>
            side(
              s,
              <>
                <ellipse cx={100 - w * 1.06 - 14} cy={wy - 10} rx="26" ry="17" transform={`rotate(-28 ${100 - w * 1.06 - 14} ${wy - 10})`} fill={c1} opacity="0.78" stroke="#FFFFFF" strokeWidth="2" />
                <ellipse cx={100 - w * 1.06 - 6} cy={wy + 16} rx="17" ry="12" transform={`rotate(24 ${100 - w * 1.06 - 6} ${wy + 16})`} fill={c2} opacity="0.78" stroke="#FFFFFF" strokeWidth="2" />
              </>,
            ),
          )}
        </g>
      );
    case 'asas-anjo':
      return (
        <g>
          {[-1, 1].map((s) =>
            side(
              s,
              <>
                {[0, 1, 2].map((k) => (
                  <ellipse key={k} cx={100 - w * 1.06 - 6 - k * 9} cy={wy - 6 + k * 9} rx={22 - k * 4} ry={12 - k * 2} transform={`rotate(${-20 + k * 14} ${100 - w * 1.06 - 6 - k * 9} ${wy - 6 + k * 9})`} fill={c1} stroke={c2} strokeWidth="1.8" />
                ))}
              </>,
            ),
          )}
        </g>
      );
    case 'asas-borboleta':
      return (
        <g>
          {[-1, 1].map((s) =>
            side(
              s,
              <>
                <ellipse cx={100 - w * 1.06 - 12} cy={wy - 8} rx="24" ry="19" transform={`rotate(-20 ${100 - w * 1.06 - 12} ${wy - 8})`} fill={c1} stroke={c2} strokeWidth="3" />
                <ellipse cx={100 - w * 1.06 - 4} cy={wy + 18} rx="15" ry="12" transform={`rotate(20 ${100 - w * 1.06 - 4} ${wy + 18})`} fill={c1} stroke={c2} strokeWidth="3" />
                <circle cx={100 - w * 1.06 - 20} cy={wy - 12} r="3.4" fill="#FFFFFF" />
                <circle cx={100 - w * 1.06 - 8} cy={wy + 20} r="2.6" fill="#FFFFFF" />
              </>,
            ),
          )}
        </g>
      );
    default:
      return null;
  }
}

/** Efeitos atrás do Lumbi (aura, arco-íris, raios). */
export function EffectBack({ id, geo, uid }: { id: string | null | undefined; geo: Geo; uid: string }) {
  const { top, h } = geo;
  const it = id ? itemById(id) : undefined;
  const base = it?.base;
  const c1 = it?.c1 ?? '#FFE27A';
  const cy = top + h * 0.55;
  switch (base) {
    case 'aura':
      return (
        <g className="fx-pulse">
          <defs>
            <radialGradient id={`fx${uid}`}>
              <stop offset="40%" stopColor={c1} stopOpacity="0.7" />
              <stop offset="100%" stopColor={c1} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="100" cy={cy} r="96" fill={`url(#fx${uid})`} />
        </g>
      );
    case 'arco-iris':
      return (
        <g fill="none" strokeWidth="7" opacity="0.9">
          {['#FF6F91', '#FF9A4D', '#FFD34D', '#7BD389', '#6FB7FF', '#A57CF0'].map((c, i) => (
            <path key={c} d={`M${14 + i * 7} ${cy + 20} A${86 - i * 7} ${86 - i * 7} 0 0 1 ${186 - i * 7} ${cy + 20}`} stroke={c} />
          ))}
        </g>
      );
    case 'raios':
      return (
        <g className="fx-spin" opacity="0.5">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={`M100 ${cy} L${100 + Math.cos((i * Math.PI) / 6 - 0.12) * 110} ${cy + Math.sin((i * Math.PI) / 6 - 0.12) * 110} L${100 + Math.cos((i * Math.PI) / 6 + 0.12) * 110} ${cy + Math.sin((i * Math.PI) / 6 + 0.12) * 110} Z`} fill={c1} />
          ))}
        </g>
      );
    default:
      return null;
  }
}

/** Efeitos na frente (brilhos, corações, notas…), animados de leve. */
export function EffectFront({ id, geo }: { id: string | null | undefined; geo: Geo }) {
  const { top, w } = geo;
  const it = id ? itemById(id) : undefined;
  const base = it?.base;
  const c1 = it?.c1 ?? '#FFE27A';
  const spots: [number, number][] = [
    [100 - w - 18, top + 30],
    [100 + w + 16, top + 18],
    [100 - w - 4, top - 10],
    [100 + w + 4, top + 70],
    [100 - w - 14, top + 82],
  ];
  const at = (i: number) => ({ style: { animationDelay: `${i * 0.45}s` } });
  switch (base) {
    case 'brilhos':
      return (
        <g fill={c1}>
          {spots.map(([x, y], i) => (
            <path key={i} className="sparkle" {...at(i)} d={sparkle(x, y, 7 - (i % 3))} />
          ))}
        </g>
      );
    case 'coracoes':
      return (
        <g fill={c1}>
          {spots.slice(0, 4).map(([x, y], i) => (
            <path key={i} className="fx-rise" {...at(i)} d={heartPath(x, y, 9)} />
          ))}
        </g>
      );
    case 'notas':
      return (
        <g fill={c1} fontSize="20" fontWeight="900">
          {spots.slice(0, 4).map(([x, y], i) => (
            <text key={i} className="fx-rise" {...at(i)} x={x} y={y}>
              {i % 2 ? '♫' : '♪'}
            </text>
          ))}
        </g>
      );
    case 'bolhas':
      return (
        <g fill="#FFFFFF" fillOpacity="0.35" stroke={c1} strokeWidth="2">
          {spots.map(([x, y], i) => (
            <circle key={i} className="fx-rise" {...at(i)} cx={x} cy={y + 20} r={5 + (i % 3) * 2} />
          ))}
        </g>
      );
    case 'flores':
      return (
        <g fill={c1}>
          {spots.map(([x, y], i) => (
            <ellipse key={i} className="fx-fall" {...at(i)} cx={x} cy={y - 20} rx="5" ry="3" />
          ))}
        </g>
      );
    case 'estrelas':
      return (
        <g className="fx-orbit" fill={c1}>
          {[0, 1, 2, 3, 4].map((i) => {
            const a = (i * Math.PI * 2) / 5;
            return <path key={i} d={star(100 + Math.cos(a) * (w + 26), top + 60 + Math.sin(a) * 62, 6)} />;
          })}
        </g>
      );
    case 'neve':
      return (
        <g fill={c1} stroke="#C9DDF2" strokeWidth="0.8">
          {spots.map(([x, y], i) => (
            <circle key={i} className="fx-fall" {...at(i)} cx={x} cy={y - 20} r={3 + (i % 2)} />
          ))}
        </g>
      );
    case 'morcegos':
      return (
        <g fill={c1}>
          {spots.slice(0, 3).map(([x, y], i) => (
            <path key={i} className="fx-rise" {...at(i)} d={`M${x} ${y} q-6 -6 -12 -2 q4 2 4 6 q4 -3 8 -1 q4 -2 8 1 q0 -4 4 -6 q-6 -4 -12 2 Z`} />
          ))}
        </g>
      );
    default:
      return null;
  }
}

// ---------- Fantasias: orelhas e detalhes do capuz ----------

const COSTUMES = new Set(['fantasia-coelho', 'fantasia-urso', 'fantasia-gato', 'fantasia-sapo', 'fantasia-dino', 'fantasia-unicornio', 'fantasia-pintinho', 'fantasia-pinguim', 'fantasia-raposa', 'fantasia-panda', 'fantasia-leao', 'fantasia-dragao', 'fantasia-tubarao', 'fantasia-vaca', 'fantasia-morango', 'fantasia-abacate', 'fantasia-rena']);

/** A roupa é uma fantasia de corpo inteiro? Então o Lumbi fica de capuz (sem as orelhinhas dele) e com patinhas da cor da fantasia. */
/** Roupas de cima com manga: o bracinho do Lumbi fica da cor da roupa (com a patinha aparecendo). */
const SLEEVED = new Set(['marinheiro', 'pijama-patos', 'camisa-praia', 'blusa-jardim', 'moletom', 'camiseta', 'listrada', 'jaqueta', 'kimono', 'florida', 'futebol', 'dolma', 'casaco-capitao', 'sueter', 'xadrez', 'smoking', 'astronauta', 'pijama', 'jardineira', 'vestido', 'princesa', 'babado', 'estrelado', 'manto-mago', 'pijama-nuvem']);
export function sleeveOf(roupa: string | null | undefined): string | null {
  if (!roupa) return null;
  const it = itemById(roupa);
  const base = it?.base ?? roupa;
  if (!SLEEVED.has(base)) return null;
  if (base === 'jardineira') return '#FFFFFF';
  return it?.c1 ?? GARMENT_DEFAULT[base] ?? '#FFFFFF';
}

/** Cor principal das peças que não têm cor no catálogo (a mesma que o desenho usa). */
const GARMENT_DEFAULT: Record<string, string> = { 'pijama-patos': '#6F9BE8', 'camisa-praia': '#3CC6C9', 'blusa-jardim': '#A8D88A', moletom: '#8FA8E8', smoking: '#2B2224', pijama: '#3E4C8A', regata: '#FF6F91', camiseta: '#FFFFFF', vestido: '#FFB3CF', jaqueta: '#3A3440', kimono: '#F0525F', florida: '#5B8DEF', futebol: '#FFD34D', abelha: '#FFD34D', astronauta: '#F4F6FA', princesa: '#FFB3CF', sueter: '#D7263D', abobora: '#FF9A3D', xadrez: '#F0525F', 'manto-mago': '#5B3FA8', sereia: '#4FC3B8', 'pijama-nuvem': '#A9D4F5', 'arco-iris': '#B9A3F0', babado: '#FF9FC2', estrelado: '#7E57D6', 'colete-obra': '#5E7FB8', dolma: '#FFFFFF', 'casaco-capitao': '#3B4F8C', listrada: '#FFFFFF' };
/** Cor da peça (para a "casca" de tecido que veste por cima do corpo). */
export function garmentColor(roupa: string | null | undefined): string | null {
  if (!roupa) return null;
  const it = itemById(roupa);
  const base = it?.base ?? roupa;
  if (base === 'listrada') return '#FFFFFF';
  if (base === 'arco-iris') return '#B9A3F0';
  return it?.c1 ?? GARMENT_DEFAULT[base] ?? null;
}

const TOPS = new Set(['marinheiro', 'pijama-patos', 'camisa-praia', 'blusa-jardim', 'moletom', 'camiseta', 'listrada', 'jaqueta', 'kimono', 'florida', 'futebol', 'dolma', 'casaco-capitao', 'sueter', 'xadrez', 'smoking', 'astronauta', 'pijama', 'pijama-nuvem', 'regata', 'abelha', 'abobora', 'colete-obra']);
const DRESSES = new Set(['vestido', 'princesa', 'babado', 'estrelado', 'arco-iris', 'sereia', 'manto-mago']);
/**
 * Formato da peça por cima do corpo: 'top' (blusa/moletom, termina acima das perninhas) ou
 * 'dress' (vestido que abre embaixo). null = peça pequena (avental, saia, capa) que fica no corpo.
 */
export function garmentShape(roupa: string | null | undefined): 'top' | 'dress' | null {
  if (!roupa) return null;
  const base = itemById(roupa)?.base ?? roupa;
  return TOPS.has(base) ? 'top' : DRESSES.has(base) ? 'dress' : null;
}

export function costumeOf(roupa: string | null | undefined): { base: string; c1: string; c2: string; paw: string; foot: string } | null {
  const L = look(roupa, '#FFB3CF', '#FFFFFF');
  if (!L.base || !COSTUMES.has(L.base)) return null;
  // Panda e vaquinha: patinhas escuras; abacate: pezinhos verde-escuros.
  const dark = L.base === 'fantasia-panda' || L.base === 'fantasia-vaca' ? '#2B2224' : null;
  return { base: L.base, c1: L.c1, c2: L.c2, paw: dark ?? L.c1, foot: dark ?? (L.base === 'fantasia-abacate' ? '#4E9A47' : L.c2) };
}

/** Orelhas, espinhos e cristas: atrás do capuz. */
export function CostumeBack({ id, geo }: { id: string | null | undefined; geo: Geo }) {
  const c = costumeOf(id);
  if (!c) return null;
  const { top, w } = geo;
  const { base, c1, c2 } = c;
  const inner = base === 'fantasia-urso' ? c2 : '#FF9FC2';
  switch (base) {
    case 'fantasia-coelho':
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s} transform={`rotate(${s * 14} ${100 + s * w * 0.32} ${top + 14})`}>
              <ellipse cx={100 + s * w * 0.32} cy={top - 22} rx="13" ry="36" fill={c1} />
              <ellipse cx={100 + s * w * 0.32} cy={top - 20} rx="6.5" ry="26" fill={inner} />
            </g>
          ))}
        </g>
      );
    case 'fantasia-urso':
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <circle cx={100 + s * w * 0.58} cy={top + 10} r="17" fill={c1} />
              <circle cx={100 + s * w * 0.58} cy={top + 11} r="9" fill={inner} />
            </g>
          ))}
        </g>
      );
    case 'fantasia-gato':
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              {/* orelhinhas redondas (sem ponta) */}
              <ellipse cx={100 + s * w * 0.56} cy={top + 2} rx={w * 0.24} ry={w * 0.22} fill={c1} />
              <ellipse cx={100 + s * w * 0.56} cy={top + 4} rx={w * 0.13} ry={w * 0.12} fill={inner} />
            </g>
          ))}
        </g>
      );
    case 'fantasia-sapo':
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <circle cx={100 + s * w * 0.42} cy={top + 4} r="17" fill={c1} />
              <circle cx={100 + s * w * 0.42} cy={top + 2} r="10" fill="#FFFFFF" />
              <circle cx={100 + s * w * 0.42} cy={top + 4} r="5.5" fill={INK} />
              <circle cx={100 + s * w * 0.42 + 2} cy={top + 1} r="2" fill="#FFFFFF" />
            </g>
          ))}
        </g>
      );
    case 'fantasia-dino':
      // espinhos de dino: pontas arredondadas em fila no alto do capuz, a do meio maior
      return (
        <g>
          {[-0.56, -0.28, 0, 0.28, 0.56].map((t, i) => {
            const cx = 100 + t * w * 1.4;
            const cy = top + 6 + t * t * 34;
            const hh = 15 - Math.abs(t) * 8;
            const ww = 9 - Math.abs(t) * 2;
            const ang = t * 55;
            return (
              <path
                key={i}
                transform={`rotate(${ang} ${cx} ${cy + 6})`}
                d={`M${cx - ww} ${cy + 6} Q${cx - ww * 0.4} ${cy - hh * 0.6} ${cx} ${cy - hh} Q${cx + ww * 0.4} ${cy - hh * 0.6} ${cx + ww} ${cy + 6} Z`}
                fill={c2}
                stroke={c2}
                strokeWidth="3"
                strokeLinejoin="round"
              />
            );
          })}
        </g>
      );
    case 'fantasia-unicornio': {
      // crina de verdade: mechas compridas (pontudas, curvadas para trás) saindo da costura do capuz, do alto da
      // cabeça descendo pelo lado, nas cores do arco-íris em ordem; e orelhinhas de cavalo em pé
      const MANE = ['#FF9FC2', '#FFC27A', '#FFE27A', '#9FE3C8', '#9CC8F5', '#C3A6F2'];
      const locks: [number, number, number, number][] = [
        [0.06, -1, -58, 24],
        [0.22, 1, -34, 25],
        [0.36, 7, -12, 25],
        [0.46, 17, 10, 23],
        [0.51, 30, 32, 21],
        [0.52, 43, 54, 18],
      ];
      const lock = (L: number, h: number) => `M0 ${-h} C${L * 0.45} ${-h * 1.5} ${L * 0.9} ${-h * 0.6} ${L} ${h * 0.5} C${L * 0.72} ${h * 0.2} ${L * 0.42} ${h * 1.1} 0 ${h} Z`;
      return (
        <g>
          {locks.map(([dx, dy, a, L], i) => (
            <g key={i} transform={`translate(${100 + dx * w} ${top + dy}) rotate(${a})`}>
              <path d={lock(L, 8.5)} fill={MANE[i]} />
              <path d={`M${L * 0.2} ${-3} Q${L * 0.55} ${-5} ${L * 0.82} ${-1}`} stroke="#FFFFFF" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.45" />
            </g>
          ))}
          {[-1, 1].map((s) => (
            <g key={s} transform={`rotate(${s * 16} ${100 + s * w * 0.3} ${top + 10})`}>
              <path d={`M${100 + s * w * 0.3 - 9} ${top + 12} Q${100 + s * w * 0.3 - 7} ${top - 12} ${100 + s * w * 0.3} ${top - 22} Q${100 + s * w * 0.3 + 7} ${top - 12} ${100 + s * w * 0.3 + 9} ${top + 12} Z`} fill={c1} />
              <path d={`M${100 + s * w * 0.3 - 4.5} ${top + 8} Q${100 + s * w * 0.3 - 3.5} ${top - 6} ${100 + s * w * 0.3} ${top - 13} Q${100 + s * w * 0.3 + 3.5} ${top - 6} ${100 + s * w * 0.3 + 4.5} ${top + 8} Z`} fill={inner} />
            </g>
          ))}
        </g>
      );
    }
    case 'fantasia-pintinho':
      return (
        <g>
          {[-10, 0, 10].map((dx, i) => (
            <ellipse key={i} cx={100 + dx} cy={top - 6 - (i === 1 ? 6 : 0)} rx="5" ry="12" fill={c1} transform={`rotate(${dx * 2} ${100 + dx} ${top + 4})`} />
          ))}
        </g>
      );
    case 'fantasia-pinguim':
      return <ellipse cx="100" cy={top + 2} rx={w * 0.4} ry="8" fill={c1} />;
    case 'fantasia-raposa':
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <ellipse cx={100 + s * w * 0.56} cy={top + 1} rx={w * 0.25} ry={w * 0.23} fill={c1} />
              <ellipse cx={100 + s * w * 0.56} cy={top + 3} rx={w * 0.13} ry={w * 0.12} fill="#FFFFFF" />
            </g>
          ))}
        </g>
      );
    case 'fantasia-panda':
      return (
        <g>
          {[-1, 1].map((s) => <circle key={s} cx={100 + s * w * 0.6} cy={top + 10} r="16" fill={c2} />)}
        </g>
      );
    case 'fantasia-leao':
      return (
        <g>
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2;
            return <circle key={i} cx={100 + Math.cos(a) * w * 0.98} cy={top + 46 + Math.sin(a) * 44} r="16" fill={i % 2 ? '#E8913A' : '#D9772A'} />;
          })}
          {[-1, 1].map((s) => (
            <g key={s}>
              <circle cx={100 + s * w * 0.5} cy={top + 4} r="11" fill={c1} />
              <circle cx={100 + s * w * 0.5} cy={top + 5} r="5.5" fill={c2} />
            </g>
          ))}
        </g>
      );
    case 'fantasia-dragao':
      return (
        <g>
          {[-1, 1].map((s) => (
            <path key={s} d={`M${100 + s * w * 0.7} ${top + 56} Q${100 + s * (w + 24)} ${top + 6} ${100 + s * (w + 29)} ${top + 26} Q${100 + s * (w + 18)} ${top + 38} ${100 + s * (w + 23)} ${top + 54} Q${100 + s * (w + 12)} ${top + 56} ${100 + s * (w + 14)} ${top + 72} Q${100 + s * w * 0.9} ${top + 70} ${100 + s * w * 0.7} ${top + 70} Z`} fill={c2} opacity="0.95" />
          ))}
          {[-0.36, -0.1, 0.16, 0.42].map((t, i) => (
            <circle key={i} cx={100 + t * w * 1.3} cy={top + 2 + Math.abs(t) * 13} r="7" fill={c2} />
          ))}
        </g>
      );
    case 'fantasia-tubarao':
      return <path d={`M${100 - 14} ${top + 6} Q100 ${top - 34} ${100 + 22} ${top - 30} Q${100 + 10} ${top - 10} ${100 + 16} ${top + 6} Z`} fill={c1} />;
    case 'fantasia-vaca':
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <path d={`M${100 + s * w * 0.32} ${top + 4} q${s * 4} -16 ${s * 12} -18 q${s * -2} 8 ${s * -4} 18 Z`} fill="#F2E3C8" />
              <ellipse cx={100 + s * w * 0.78} cy={top + 18} rx="15" ry="8" fill={c1} transform={`rotate(${s * 20} ${100 + s * w * 0.78} ${top + 18})`} />
              <ellipse cx={100 + s * w * 0.78} cy={top + 18} rx="8" ry="4" fill="#FFB3C7" transform={`rotate(${s * 20} ${100 + s * w * 0.78} ${top + 18})`} />
            </g>
          ))}
        </g>
      );
    case 'fantasia-abacate':
      return <path d={`M100 ${top + 4} q-2 -10 3 -14`} stroke="#6A4229" strokeWidth="4" strokeLinecap="round" fill="none" />;
    case 'fantasia-rena':
      return (
        <g stroke="#8A5A3B" strokeWidth="5" strokeLinecap="round" fill="none">
          {[-1, 1].map((s) => (
            <g key={s}>
              <path d={`M${100 + s * w * 0.3} ${top + 6} Q${100 + s * w * 0.5} ${top - 24} ${100 + s * w * 0.4} ${top - 44}`} />
              <path d={`M${100 + s * w * 0.42} ${top - 16} L${100 + s * w * 0.72} ${top - 30}`} />
              <path d={`M${100 + s * w * 0.44} ${top - 32} L${100 + s * w * 0.62} ${top - 46}`} />
            </g>
          ))}
        </g>
      );
    default:
      return null;
  }
}

/** Detalhes na frente do capuz (chifre do unicórnio, bochechas do sapo, bico do pintinho). */
export function CostumeFront({ id, geo }: { id: string | null | undefined; geo: Geo }) {
  const c = costumeOf(id);
  if (!c) return null;
  const { top } = geo;
  switch (c.base) {
    case 'fantasia-unicornio':
      return (
        <g>
          <path d={`M93 ${top + 8} L100 ${top - 30} L107 ${top + 8} Z`} fill="#FFE27A" stroke="#F2C14E" strokeWidth="1.5" strokeLinejoin="round" />
          <path d={`M95 ${top - 2} L105 ${top - 6} M96 ${top - 12} L104 ${top - 15}`} stroke="#F2C14E" strokeWidth="1.5" />
        </g>
      );
    case 'fantasia-pintinho':
      return <path d={`M92 ${top + 16} L100 ${top + 6} L108 ${top + 16} Z`} fill="#FF9A4D" opacity="0.9" />;
    case 'fantasia-morango':
      return (
        <g>
          {[-2, -1, 0, 1, 2].map((k) => <path key={k} d={`M100 ${top + 6} L${100 + k * 14} ${top - 8 + Math.abs(k) * 4} L${100 + k * 6} ${top + 10} Z`} fill="#5FAE84" />)}
          <path d={`M100 ${top + 2} v-12`} stroke="#3E8C55" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case 'fantasia-dragao':
      return (
        <g fill="#FFF3D6">
          {/* chifrinhos redondos (sem ponta) */}
          <ellipse cx="88" cy={top + 4} rx="5" ry="6" />
          <ellipse cx="112" cy={top + 4} rx="5" ry="6" />
        </g>
      );
    case 'fantasia-rena':
      return <circle cx="100" cy={geo.eyeY + 12} r="6" fill="#F0525F" />;
    case 'fantasia-urso':
    case 'fantasia-gato':
    case 'fantasia-coelho':
      return <path d={heartPath(100, top + 16, 6)} fill={c.c2 === '#FFFFFF' ? '#FF9FC2' : c.c2} opacity="0.9" />;
    default:
      return null;
  }
}
