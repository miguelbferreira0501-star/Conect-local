// Lá fora, no Início: cada arena tem a sua paisagem (praia, neve, espaço…). A casinha fica com a clareira de sempre
// (Outdoors) e a Lua com a paisagem lunar (MoonOutdoors).
import { useId, type ReactNode } from 'react';
import type { Period } from '../../data/lines';
import { prefersReducedMotion } from '../../lib/util';
import { Ambient } from '../ArenaScene';
import { mix, type Cena } from '../arenas/kit';
import { MOON_GROUND, Outdoors, outdoorGround } from '../Outdoors';
import type { SkyTime } from '../Scene';
import { ceuDe } from '../quintal/ceu';
import { toque } from '../quintal/ClareiraScene';
import { FA, FW, PAISAGENS } from './cenas';

/** Véu da noite: azul-arroxeado, para a areia e o calçamento não virarem marrom. */
const NOITE = 0.5;
const VEU = '#28307F';
const TARDE = 0.09;

/** Cor do chão da frente agora: a página do Início usa a mesma, para os dois virarem uma coisa só. */
export function chaoDeFora(arena: string, time: SkyTime, period: Period): string {
  if (arena === 'lua') return MOON_GROUND;
  const p = PAISAGENS[arena];
  if (!p) return outdoorGround(period);
  if (time === 'noite') return mix(p.chao, VEU, p.fixo ? 0.16 : NOITE);
  if (time === 'entardecer' && !p.fixo) return mix(p.chao, '#F0784A', TARDE);
  return p.chao;
}

const ESTRELAS = Array.from({ length: 26 }, (_, i) => [(i * 113) % FW, 70 + ((i * 71) % 150), i % 4 ? 1.4 : 2.2]);

export function Fora({ arena, time, period, height, children }: { arena: string; time: SkyTime; period: Period; height?: number; children?: ReactNode }) {
  const id = `fo${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const l = PAISAGENS[arena];
  if (!l) return <Outdoors period={period} height={height}>{children}</Outdoors>;
  const night = time === 'noite';
  const [c1, c2, c3] = ceuDe(l, time);
  const t: Cena = { night, time, id, luzes: [] };
  const arte = l.draw(t);
  return (
    <div className={`outdoors ${night ? 'is-night' : ''} ${prefersReducedMotion() ? 'is-still' : ''}`} style={{ height, background: chaoDeFora(arena, time, period) }}>
      <svg className="od-art lg-scene" viewBox={`0 0 ${FW} ${FA}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true" onClick={toque}>
        <defs>
          <linearGradient id={`${id}c`} x1="0" y1="0.15" x2="0" y2="1">
            <stop offset="0" stopColor={c1} />
            <stop offset="0.5" stopColor={c2} />
            <stop offset="1" stopColor={c3} />
          </linearGradient>
        </defs>
        <rect x="-10" width={FW + 20} height="340" fill={`url(#${id}c)`} />
        {l.sol && !night && !l.fixo && <g><circle cx={l.sol[0]} cy={l.sol[1]} r="34" fill="#FFF3B8" opacity="0.4" /><circle cx={l.sol[0]} cy={l.sol[1]} r="22" fill="#FFDE6E" /></g>}
        {night && !l.fixo && <>
          {ESTRELAS.map(([x, y, r], i) => <circle key={i} className="twinkle" style={{ animationDelay: `${(i % 7) * 0.4}s` }} cx={x} cy={y} r={r} fill="#FFFFFF" />)}
          <path transform="translate(262 146)" d="M8 -20 A21 21 0 1 0 20 9 A17 17 0 0 1 8 -20Z" fill="#FFFBE2" />
        </>}
        {arte}
        {night && <rect x="-10" width={FW + 20} height={FA + 10} fill={VEU} opacity={l.fixo ? 0.16 : NOITE} pointerEvents="none" />}
        {time === 'entardecer' && !l.fixo && <rect x="-10" width={FW + 20} height={FA + 10} fill="#F0784A" opacity={TARDE} pointerEvents="none" />}
        <g pointerEvents="none">{t.luzes}</g>
        <g pointerEvents="none" transform={`translate(0 90) scale(${FW / 400})`}><Ambient kind={l.clima} night={night} /></g>
      </svg>
      {children && <div className="od-pet">{children}</div>}
    </div>
  );
}
