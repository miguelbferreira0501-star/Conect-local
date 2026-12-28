// O cenário da Clareira dos amigos, em tela em pé.
import { useId, type MouseEvent } from 'react';
import type { SkyTime } from '../Scene';
import type { Cena } from '../arenas/kit';
import { A, W } from './pecas';
import { ceuDe } from './ceu';
import { clareira as l } from './clareira';
import { Ambient, TAP } from '../ArenaScene';
import { play } from '../../lib/sound';

const ESTRELAS: [number, number, number][] = [[212, 60, 2], [196, 112, 1.6], [150, 150, 2.2], [120, 200, 1.5], [178, 206, 1.8], [90, 236, 1.6], [234, 150, 1.4], [220, 24, 1.7], [142, 250, 1.4], [70, 190, 1.8]];

/** Tocou numa coisa do cenário: ela balança e faz o som dela. */
export function toque(e: MouseEvent<SVGSVGElement>) {
  const el = (e.target as Element).closest('[data-tap]');
  if (!el) return;
  const tap = TAP[el.getAttribute('data-tap') ?? ''] ?? TAP[''];
  play(tap.sound);
  el.classList.remove('lg-toque');
  void el.getBoundingClientRect();
  el.classList.add('lg-toque');
  window.setTimeout(() => el.classList.remove('lg-toque'), 500);
}

export function ClareiraScene({ time }: { time: SkyTime }) {
  const id = `lg${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const night = time === 'noite';
  const [c1, c2, c3] = ceuDe(l, time);
  const t: Cena = { night, time, id, luzes: [] };
  const arte = l.draw(t);
  return (
    <svg className="lg-scene" viewBox={`0 0 ${W} ${A}`} preserveAspectRatio="xMidYMin slice" aria-hidden="true" onClick={toque}>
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
      <g pointerEvents="none"><Ambient kind={l.clima} night={night} /></g>
    </svg>
  );
}
