// Peças visuais da Copa dos Lumbis no estilo "conquista": troféu brilhante, confete, blocos de detalhes,
// semana em pílulas e barra até o próximo lugar. Desenhos próprios (SVG), sem arte de outros apps.
import type { ReactNode } from 'react';

/** Troféu dourado com brilho, alças e base escura com plaquinha. */
export function BigTrophy({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" focusable="false" className="copa-trophy">
      <defs>
        <linearGradient id="ct-cup" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f6b51e" />
          <stop offset="0.35" stopColor="#ffe17a" />
          <stop offset="0.6" stopColor="#ffc93d" />
          <stop offset="1" stopColor="#e89a10" />
        </linearGradient>
        <linearGradient id="ct-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b4636" />
          <stop offset="1" stopColor="#3a2c22" />
        </linearGradient>
        <radialGradient id="ct-glow" cx="0.5" cy="0.45" r="0.5">
          <stop offset="0" stopColor="#fff3b0" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff3b0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="52" r="52" fill="url(#ct-glow)" />
      <path d="M33 26H18c0 18 8 30 24 32M87 26h15c0 18-8 30-24 32" fill="none" stroke="#e89a10" strokeWidth="7" strokeLinecap="round" />
      <path d="M33 26H18c0 18 8 30 24 32M87 26h15c0 18-8 30-24 32" fill="none" stroke="#ffd65c" strokeWidth="3" strokeLinecap="round" />
      <path d="M30 16h60v20c0 22-13 38-30 38S30 58 30 36Z" fill="url(#ct-cup)" />
      <path d="M38 20h8v17c0 12 4 22 11 30-12-3-19-15-19-30Z" fill="#fff6c9" opacity="0.75" />
      <ellipse cx="60" cy="16" rx="30" ry="5" fill="#ffe89a" />
      <path d="M53 72h14v12H53z" fill="#e89a10" />
      <path d="M45 84h30l4 8H41Z" fill="#f6b51e" />
      <rect x="34" y="92" width="52" height="18" rx="4" fill="url(#ct-base)" />
      <rect x="46" y="97" width="28" height="8" rx="2" fill="#f6b51e" />
      <path d="M60 30l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2L60 46.4l-6.5 3.5 1.3-7.2-5.3-5.1 7.3-1Z" fill="#fff" opacity="0.95" />
      <path d="M95 10l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6Z" fill="#fff" />
      <path d="M22 50l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2Z" fill="#fff" />
    </svg>
  );
}

const BITS = [
  { l: 6, t: 8, c: '#ff6f91', r: 20, w: 7, h: 12 },
  { l: 18, t: 30, c: '#38aee0', r: -30, w: 6, h: 10 },
  { l: 30, t: 6, c: '#ffc43d', r: 45, w: 8, h: 8 },
  { l: 44, t: 22, c: '#45be76', r: 10, w: 5, h: 12 },
  { l: 62, t: 4, c: '#8c7cf0', r: -20, w: 7, h: 11 },
  { l: 74, t: 26, c: '#ff8a3d', r: 60, w: 6, h: 10 },
  { l: 86, t: 10, c: '#ff6f91', r: -45, w: 8, h: 8 },
  { l: 94, t: 34, c: '#38aee0', r: 15, w: 5, h: 11 },
  { l: 10, t: 52, c: '#45be76', r: 35, w: 6, h: 9 },
  { l: 88, t: 56, c: '#ffc43d', r: -15, w: 7, h: 10 },
];
/** Confete parado (com um balancinho), atrás do troféu. */
export function Confetti() {
  return (
    <span className="copa-confetti" aria-hidden="true">
      {BITS.map((b, i) => (
        <i key={i} style={{ left: `${b.l}%`, top: `${b.t}%`, width: b.w, height: b.h, background: b.c, rotate: `${b.r}deg`, animationDelay: `${(i % 5) * 0.35}s` }} />
      ))}
    </span>
  );
}

/** Bloco de detalhe: bolinha colorida com ícone, rótulo pequeno e valor em destaque. */
export function Stat({ icon, color, label, value, wide }: { icon: ReactNode; color: string; label: string; value: ReactNode; wide?: boolean }) {
  return (
    <div className={`copa-stat ${wide ? 'is-wide' : ''}`} style={{ ['--c' as string]: color }}>
      <span className="copa-stat-ico" aria-hidden="true">
        {icon}
      </span>
      <span className="min-w-0">
        <small>{label}</small>
        <b>{value}</b>
      </span>
    </div>
  );
}

const DOW = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
/** A semana em pílulas: dia com patinhas fica laranja com a patinha; hoje tem contorno. */
export function WeekPills({ days, today }: { days: number[]; today: number }) {
  return (
    <div className="copa-week" role="img" aria-label={`${days.filter((n) => n > 0).length} de 7 dias com patinhas nesta semana`}>
      {days.map((n, i) => (
        <span key={i} className={`copa-day ${i === today ? 'is-today' : ''}`}>
          <small>{DOW[i]}</small>
          <span className={`copa-day-pill ${n > 0 ? 'is-on' : ''} ${i > today ? 'is-future' : ''}`}>{n > 0 ? '🐾' : ''}</span>
        </span>
      ))}
    </div>
  );
}

/** Barra do seu total até o total de quem está logo à frente. */
export function NextBar({ mine, target, targetName }: { mine: number; target: number; targetName: string }) {
  const pct = target > 0 ? Math.max(6, Math.min(100, (mine / target) * 100)) : 100;
  return (
    <div className="copa-next">
      <div className="copa-next-bar">
        <i style={{ width: `${pct}%` }}>
          <span>{mine}</span>
        </i>
        <em>{target}</em>
      </div>
      <p>
        Faltam <b>{target - mine + 1}</b> patinhas para passar {targetName.split(' ')[0]} 🙌
      </p>
    </div>
  );
}
