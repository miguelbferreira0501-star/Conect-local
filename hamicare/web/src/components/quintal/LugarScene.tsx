// O cenário de um lugar lá fora, em tela cheia (ou em miniatura, para escolher).
import { useId, type MouseEvent } from 'react';
import type { SkyTime } from '../Scene';
import { mix, type Cena } from '../arenas/kit';
import { A, W } from './pecas';
import { TERRA } from './terra';
import { FANTASIA } from './fantasia';
import type { Lugar } from './tipo';
import { Ambient, TAP } from '../ArenaScene';
import { play } from '../../lib/sound';

export const LUGARES: Record<string, Lugar> = { ...TERRA, ...FANTASIA };
export const lugarDe = (id: string): Lugar => LUGARES[id] ?? LUGARES.casinha;

/** Três cores, de cima para baixo (misturar azul com laranja direto dava cinza no meio). */
function ceuDe(l: Lugar, time: SkyTime): [string, string, string] {
  if (l.fixo || time === 'dia') return [l.ceu[0], mix(l.ceu[0], l.ceu[1], 0.5), l.ceu[1]];
  if (time === 'noite') return ['#2F4090', '#5669B1', '#8193D2'];
  if (time === 'amanhecer') return ['#8FC1F5', '#F6CBDD', '#FFE8C6'];
  return ['#8C86DE', '#F7A3B4', '#FFD08C'];
}

const ESTRELAS: [number, number, number][] = [[212, 60, 2], [196, 112, 1.6], [150, 150, 2.2], [120, 200, 1.5], [178, 206, 1.8], [90, 236, 1.6], [234, 150, 1.4], [220, 24, 1.7], [142, 250, 1.4], [70, 190, 1.8]];

/** Tocou numa coisa do cenário: ela balança e faz o som dela. */
function toque(e: MouseEvent<SVGSVGElement>) {
  const el = (e.target as Element).closest('[data-tap]');
  if (!el) return;
  const tap = TAP[el.getAttribute('data-tap') ?? ''] ?? TAP[''];
  play(tap.sound);
  el.classList.remove('lg-toque');
  void el.getBoundingClientRect();
  el.classList.add('lg-toque');
  window.setTimeout(() => el.classList.remove('lg-toque'), 500);
}

export function LugarScene({ arena, time, mini, className = '' }: { arena: string; time: SkyTime; mini?: boolean; className?: string }) {
  const l = lugarDe(arena);
  const id = `lg${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const night = time === 'noite';
  const [c1, c2, c3] = ceuDe(l, time);
  const t: Cena = { night, time, id, luzes: [] };
  // os recortes (clipPath) das portas têm nome fixo por lugar: em miniatura e em tela cheia o desenho é o mesmo
  const arte = l.draw(t);
  return (
    <svg className={`lg-scene ${className}`} viewBox={`0 0 ${W} ${A}`} preserveAspectRatio="xMidYMin slice" aria-hidden="true" onClick={mini ? undefined : toque}>
      <defs>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c1} />
          <stop offset="0.5" stopColor={c2} />
          <stop offset="1" stopColor={c3} />
        </linearGradient>
      </defs>
      <rect x="-20" width={W + 40} height="380" fill={`url(#${id}c)`} />
      {l.sol && !night && !l.fixo && <g><circle cx={l.sol[0]} cy={l.sol[1]} r="34" fill="#FFF3B8" opacity="0.4" /><circle cx={l.sol[0]} cy={l.sol[1]} r="22" fill="#FFDE6E" /></g>}
      {l.sol && night && !l.fixo && <path transform={`translate(${l.sol[0]} ${l.sol[1]})`} d="M8 -20 A21 21 0 1 0 20 9 A17 17 0 0 1 8 -20Z" fill="#FFFBE2" />}
      {night && !l.fixo && <g>{ESTRELAS.map(([x, y, r], i) => <circle key={i} className="twinkle" style={{ animationDelay: `${i * 0.4}s` }} cx={x} cy={y} r={r + 0.5} fill="#FFFFFF" />)}</g>}
      {arte}
      {night && <rect x="-20" width={W + 40} height={A + 30} fill="#1B2350" opacity={l.fixo ? 0.16 : 0.44} pointerEvents="none" />}
      {time === 'entardecer' && !l.fixo && <rect x="-20" width={W + 40} height={A + 30} fill="#F0784A" opacity="0.09" pointerEvents="none" />}
      <g pointerEvents="none">{t.luzes}</g>
      {!mini && <g pointerEvents="none" className="lg-clima"><Ambient kind={l.clima} night={night} /></g>}
    </svg>
  );
}
