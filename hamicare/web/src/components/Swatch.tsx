// Amostra de parede ou piso no quadradinho: com a estampa de verdade, do mesmo jeito que aparece no quarto.
import type { CSSProperties } from 'react';
import { FLOOR_PATTERN, FLOOR_TONE, WALL_PATTERN, WALLPAPER_CSS } from './Furniture';

/** Desenho do piso visto de cima (a matriz do chão deita ele no ângulo do cômodo): xadrez ou tábuas. */
export function FloorPattern({ kind, c }: { kind: 'xadrez' | 'tabuas'; c: string }) {
  const [W, D] = [900, 450];
  if (kind === 'tabuas') {
    const n = 32;
    return (
      <g data-room-bg="1" stroke={c} strokeWidth={2} fill="none">
        {Array.from({ length: Math.ceil(D / n) }, (_, i) => <path key={i} d={`M0 ${i * n} H${W}`} />)}
        {Array.from({ length: Math.ceil(D / n) }, (_, i) => Array.from({ length: 7 }, (_, j) => { const x = j * 150 + ((i * 67) % 150); return <path key={`${i}-${j}`} d={`M${x} ${i * n} V${(i + 1) * n}`} />; }))}
      </g>
    );
  }
  const s = 46;
  const cells: string[] = [];
  for (let i = 0; i * s < D; i++) for (let j = 0; j * s < W; j++) if ((i + j) % 2 === 0) cells.push(`M${j * s} ${i * s}h${s}v${s}h${-s}Z`);
  return <path data-room-bg="1" d={cells.join('')} fill={c} opacity={0.9} />;
}

export function Swatch({ id, className = '', style }: { id: string; className?: string; style?: CSSProperties }) {
  const wall = WALLPAPER_CSS[id];
  const pattern = WALL_PATTERN[id];
  const floor = FLOOR_PATTERN[id];
  return (
    <span className={`swatch ${className}`} style={{ ...style, background: wall ?? FLOOR_TONE[id] }} aria-hidden="true">
      {/* a estampa usa a largura do cômodo como medida: aqui ele é um cômodo mais largo que o quadradinho */}
      {pattern && <span className="swatch-wall"><span style={{ background: `${pattern}, ${wall}` }} /></span>}
      {!wall && floor && (
        <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
          <g transform="matrix(0.62,0,-0.32,0.3,24,0)"><g transform="translate(-60 0)"><FloorPattern {...floor} /></g></g>
        </svg>
      )}
    </span>
  );
}
