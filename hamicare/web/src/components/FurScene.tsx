// Escolher a cor do Lumbi: um quartinho lilás bem simples, de uma cor só, com janela redonda de lua, uma
// planta grande e um tapete de nuvem. O Lumbi escolhido fica grande sentado no tapete; as outras cores
// flutuam em volta, cada uma numa bolha clara de dois anéis (a escolhida ganha um aro branco).
// Cada peça do quarto mede-se pelo tamanho da cena, então nada se deforma em celular alto ou baixo.
// Usado no começo do app (4 cores, tela cheia) e nos Ajustes (todas as cores, num cartão).
import { useLayoutEffect, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import { Hamster, PetView } from './Hamster';
import type { Fur } from '../data/fur';

const NO_OUTFIT = { chapeu: null, oculos: null, roupa: null, acessorio: null };

/** Centro das bolhas (em % da cena), conforme quantas cores aparecem. O meio fica livre para o Lumbi. */
const SLOTS: Record<number, [number, number][]> = {
  4: [[23, 20], [77, 20], [24, 84], [76, 84]],
  6: [[23, 18], [77, 18], [14, 50], [86, 50], [26, 86], [74, 86]],
  9: [[18, 13], [50, 10], [82, 13], [13, 43], [87, 43], [14, 76], [86, 76], [36, 91], [64, 91]],
};
function slots(n: number): [number, number][] {
  if (SLOTS[n]) return SLOTS[n];
  return Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + ((i + 0.5) / n) * Math.PI * 2;
    return [50 + Math.cos(a) * 38, 50 + Math.sin(a) * 40] as [number, number];
  });
}

export function FurScene({ value, onPick, furs, locked, label, className = '', children }: {
  value: string;
  onPick: (f: Fur) => void;
  furs: Fur[];
  /** Cor bloqueada (Plus ou ainda não comprada): mostra o cadeado. */
  locked?: (f: Fur) => boolean;
  label?: string;
  className?: string;
  /** Botão que fica por cima do chão, embaixo (só na tela cheia). */
  children?: React.ReactNode;
}) {
  const many = furs.length > 6;
  const pos = slots(furs.length);
  // escala do desenho: o quarto foi pensado em 390 × 540; em telas menores tudo encolhe junto
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const st = el.firstElementChild as HTMLElement | null;
      setK(Math.max(0.55, Math.min(1.25, el.clientWidth / 390, (st?.clientHeight ?? el.clientHeight) / 540)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const px = (n: number) => Math.round(n * k);
  return (
    // no mesmo ângulo em que o Lumbi aparece no jogo
    <PetView.Provider value="3q">
    <div ref={ref} className={`fs ${many ? 'fs-many' : ''} ${className}`} style={{ '--k': k } as React.CSSProperties} role="group" aria-label={label ?? 'Cor do Lumbi'}>
      <div className="fs-stage">
      <div className="fs-floor" />
      <Window />
      <Plant />
      <Rug />
      <div className="fs-hero" aria-hidden="true">
        <Hamster key={value} fur={value} size={px(many ? 160 : 190)} growth={1} mood="feliz" outfit={NO_OUTFIT} idle={false} label="" />
      </div>
      {furs.map((f, i) => {
        const [x, y] = pos[i] ?? [50, 50];
        const lock = locked?.(f) ?? false;
        return (
          <button
            key={f.id}
            type="button"
            className="fs-opt"
            style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 50}ms` }}
            aria-pressed={value === f.id}
            aria-label={lock ? `${f.label} (bloqueado)` : f.label}
            onClick={() => onPick(f)}
          >
            <Hamster fur={f.id} size={px(many ? 80 : 104)} idle={false} outfit={NO_OUTFIT} />
            {lock && (
              <span className="fs-lock">
                <Lock size={11} strokeWidth={2.6} />
              </span>
            )}
          </button>
        );
      })}
      </div>
      {children && <div className="fs-cta">{children}</div>}
    </div>
    </PetView.Provider>
  );
}

/** Janela redonda, cortada pela borda direita, com céu de noite, lua e estrelinhas. */
function Window() {
  return (
    <svg className="fs-win" viewBox="0 0 200 220" aria-hidden="true">
      <defs>
        <linearGradient id="fs-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b5797" />
          <stop offset="1" stopColor="#3e3a6e" />
        </linearGradient>
      </defs>
      <path d="M0 220 V100 a100 100 0 0 1 200 0 V220 Z" fill="#d9c8f1" />
      <path d="M14 220 V102 a86 86 0 0 1 172 0 V220 Z" fill="url(#fs-glass)" />
      <circle cx="132" cy="70" r="20" fill="#fff4cf" />
      <circle cx="142" cy="63" r="17" fill="#57538f" />
      {[[52, 58], [72, 108], [156, 132], [40, 156], [110, 40], [128, 178]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y - 4} L${x + 1.2} ${y - 1.2} L${x + 4} ${y} L${x + 1.2} ${y + 1.2} L${x} ${y + 4} L${x - 1.2} ${y + 1.2} L${x - 4} ${y} L${x - 1.2} ${y - 1.2} Z`} fill="#fff4cf" opacity={0.85} />
      ))}
      {/* reflexo e caixilhos */}
      <path d="M40 200 L120 40 L134 46 L56 206 Z" fill="#fff" opacity="0.07" />
      <rect x="96" y="16" width="8" height="204" fill="#d9c8f1" />
      <rect x="14" y="120" width="172" height="8" fill="#d9c8f1" />
      <rect x="-6" y="206" width="212" height="14" rx="5" fill="#cbb6ea" />
    </svg>
  );
}

/** Planta de folhas grandes num vaso, cortada pela borda esquerda. */
function Plant() {
  const leaf = (d: string, c: string, vein: string) => (
    <g>
      <path d={d} fill={c} />
      <path d={vein} stroke="#ffffff" strokeOpacity="0.22" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <svg className="fs-plant" viewBox="0 0 160 300" aria-hidden="true">
      <path d="M70 210 Q66 140 40 80" stroke="#7aa585" strokeWidth="4" fill="none" />
      <path d="M78 210 Q84 150 112 112" stroke="#7aa585" strokeWidth="4" fill="none" />
      <path d="M74 210 Q72 170 62 140" stroke="#7aa585" strokeWidth="4" fill="none" />
      {leaf('M40 80 Q4 70 2 22 Q40 18 58 52 Q66 70 40 80 Z', '#8fbc98', 'M40 80 Q24 50 10 28')}
      {leaf('M112 112 Q150 110 158 64 Q118 56 102 86 Q96 104 112 112 Z', '#9fc8a6', 'M112 112 Q130 86 150 68')}
      {leaf('M62 140 Q20 150 6 112 Q38 92 60 114 Q70 126 62 140 Z', '#7fb08b', 'M62 140 Q36 124 14 114')}
      {leaf('M74 120 Q60 80 82 40 Q104 74 90 112 Q84 124 74 120 Z', '#a6cfac', 'M76 118 Q78 84 84 52')}
      {/* vaso */}
      <path d="M34 204 H116 L106 290 Q104 298 96 298 H54 Q46 298 44 290 Z" fill="#e7b9a6" />
      <path d="M30 198 H120 Q124 198 124 204 V212 Q124 216 120 216 H30 Q26 216 26 212 V204 Q26 198 30 198 Z" fill="#dba692" />
      <path d="M52 230 Q75 244 98 230" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** Tapete redondo e fofinho deitado no chão (elipse achatada, em perspectiva), com borda ondulada. */
function Rug() {
  const n = 22;
  const wave = (rx: number, ry: number, amp: number) =>
    Array.from({ length: n * 2 + 1 }, (_, i) => {
      const a = (i / (n * 2)) * Math.PI * 2;
      const r = i % 2 ? 1 : 1 + amp;
      return `${i ? 'L' : 'M'}${(150 + Math.cos(a) * rx * r).toFixed(1)} ${(55 + Math.sin(a) * ry * r).toFixed(1)}`;
    }).join(' ') + 'Z';
  return (
    <svg className="fs-rug" viewBox="0 0 300 110" aria-hidden="true">
      <ellipse cx="150" cy="62" rx="146" ry="46" fill="#2b2240" opacity="0.06" />
      <path d={wave(140, 44, 0.035)} fill="#fff3d6" strokeLinejoin="round" />
      <ellipse cx="150" cy="55" rx="112" ry="33" fill="#ffe6ad" />
      <ellipse cx="150" cy="55" rx="84" ry="24" fill="#fff0c9" />
    </svg>
  );
}
