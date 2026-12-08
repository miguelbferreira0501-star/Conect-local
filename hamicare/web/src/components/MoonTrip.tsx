// Viagem para a Lua, contada como uma cena curta (≈6,6 s, um toque pula):
//  1. ignição: o foguete treme na plataforma, a fumaça se espalha e a chama acende;
//  2. decolagem: o chão e as nuvens descem, o céu azul vira espaço;
//  3. espaço: a Terra fica pequenininha lá embaixo e as estrelas passam;
//  4. chegada: a Lua cresce lá em cima, o foguete diminui a chama e some na direção dela, com um brilho.
// O Lumbi vai DENTRO do foguete, olhando pela janelinha, e a carinha muda a cada etapa.
// Tudo é uma linha do tempo só em CSS (var --mt), então as camadas andam juntas e sem custo para o JS.
import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { LUMBI_HEAD_BOX, LumbiHeadArt } from './Hamster';
import { play } from '../lib/sound';
import { useApp } from '../lib/store';
import { prefersReducedMotion } from '../lib/util';
import type { PetMood } from '../types';

const TRIP_MS = 6600;
/** A carinha dele em cada etapa: empolgado, surpreso na decolagem, rindo no espaço e feliz ao chegar. */
const FACES: [number, PetMood][] = [
  [0, 'animado'],
  [1600, 'surpreso'],
  [3100, 'risada'],
  [5000, 'feliz'],
];

export function MoonTrip({ open, onDone }: { open: boolean; onDone: () => void }) {
  const s = useApp();
  const [face, setFace] = useState<PetMood>('animado');
  useEffect(() => {
    if (!open) return;
    const calm = prefersReducedMotion();
    setFace('animado');
    const timers = [
      ...FACES.slice(1).map(([ms, m]) => window.setTimeout(() => setFace(m), calm ? 0 : ms)),
      window.setTimeout(() => play('enviar'), calm ? 0 : 1500),
      window.setTimeout(() => play('magia'), calm ? 600 : 5800),
      window.setTimeout(onDone, calm ? 2400 : TRIP_MS),
    ];
    return () => timers.forEach(clearTimeout);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!open) return null;
  return createPortal(
    <div className="mt" role="dialog" aria-modal="true" aria-label={`${s.pet.name} viajando de foguete para a Lua`} onClick={onDone}>
      <div className="mt-stars mt-stars-far" aria-hidden="true" />
      <div className="mt-stars mt-stars-near" aria-hidden="true" />
      <div className="mt-day" aria-hidden="true" />
      <div className="mt-speed" aria-hidden="true">
        {[12, 27, 41, 58, 73, 88].map((x, i) => (
          <i key={x} style={{ left: `${x}%`, animationDelay: `${3.05 + i * 0.17}s` }} />
        ))}
      </div>
      <Earth />
      <Moon />
      <div className="mt-clouds" aria-hidden="true">
        <Cloud className="mt-cloud mt-cloud-1" />
        <Cloud className="mt-cloud mt-cloud-2" />
        <Cloud className="mt-cloud mt-cloud-3" />
        <Cloud className="mt-cloud mt-cloud-4" />
      </div>
      <Ground />
      <div className="mt-rocket" aria-hidden="true">
        <div className="mt-shake">
          <Rocket fur={s.pet.fur} face={face} />
        </div>
      </div>
      <div className="mt-flash" aria-hidden="true" />
      <div className="mt-text">
        <p>Rumo à</p>
        <b>Casa na Lua</b>
        <small>Toque para pular</small>
      </div>
    </div>,
    document.body,
  );
}

/** O foguete, com o Lumbi olhando pela janelinha (a cabeça fica recortada dentro do vidro). */
function Rocket({ fur, face }: { fur: string; face: PetMood }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, '');
  const body = 'M70 8 C104 36 112 98 106 168 L34 168 C28 98 36 36 70 8 Z';
  return (
    <svg className="mt-rocket-svg" viewBox="0 0 140 250" width="132" height="236">
      <defs>
        <linearGradient id={`b${u}`} x1="0" x2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor="#F4F5FA" />
          <stop offset="1" stopColor="#CDD1E0" />
        </linearGradient>
        <linearGradient id={`r${u}`} x1="0" x2="1">
          <stop offset="0" stopColor="#FF7A83" />
          <stop offset="0.6" stopColor="#F0525F" />
          <stop offset="1" stopColor="#C73745" />
        </linearGradient>
        <linearGradient id={`n${u}`} x1="0" x2="1">
          <stop offset="0" stopColor="#A9AEBE" />
          <stop offset="0.5" stopColor="#8A90A0" />
          <stop offset="1" stopColor="#636978" />
        </linearGradient>
        <radialGradient id={`w${u}`} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#E3F5FF" />
          <stop offset="1" stopColor="#8CCBF2" />
        </radialGradient>
        <radialGradient id={`f${u}`} cx="0.5" cy="0.15" r="0.9">
          <stop offset="0" stopColor="#FFFBE0" />
          <stop offset="0.35" stopColor="#FFD45C" />
          <stop offset="0.75" stopColor="#FF8A3D" />
          <stop offset="1" stopColor="#F0525F" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`c${u}`}>
          <path d={body} />
        </clipPath>
        <clipPath id={`p${u}`}>
          <circle cx="70" cy="100" r="20.5" />
        </clipPath>
      </defs>

      {/* chama: o tamanho segue a linha do tempo (.mt-flame) e ela tremula sem parar (.mt-flick) */}
      <g className="mt-flame">
        <g className="mt-flick">
          <path d="M48 186 C48 214 60 236 70 248 C80 236 92 214 92 186 Z" fill={`url(#f${u})`} />
          <path d="M57 186 C57 204 64 220 70 230 C76 220 83 204 83 186 Z" fill="#FFE58A" opacity="0.9" />
          <path d="M63 186 C63 197 67 206 70 212 C73 206 77 197 77 186 Z" fill="#FFFFFF" opacity="0.85" />
        </g>
      </g>

      {/* aletas de trás */}
      <path d="M38 112 C16 128 8 156 10 186 L40 166 Z" fill={`url(#r${u})`} />
      <path d="M102 112 C124 128 132 156 130 186 L100 166 Z" fill={`url(#r${u})`} />
      <path d="M10 186 L40 166 L40 172 Z" fill="#000" opacity="0.12" />

      {/* bocal */}
      <path d="M48 166 H92 L98 188 H42 Z" fill={`url(#n${u})`} />
      <rect x="40" y="185" width="60" height="5" rx="2.5" fill="#5A6070" />

      {/* corpo com o nariz e a faixa vermelhos */}
      <path d={body} fill={`url(#b${u})`} />
      <g clipPath={`url(#c${u})`}>
        <path d="M20 0 H120 V60 Q70 72 20 60 Z" fill={`url(#r${u})`} />
        <path d="M20 58 Q70 70 120 58 V64 Q70 76 20 64 Z" fill="#C73745" opacity="0.55" />
        <rect x="20" y="146" width="100" height="10" fill={`url(#r${u})`} />
        {/* brilho de metal à esquerda e sombra à direita */}
        <path d="M44 40 C40 80 40 120 44 160" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.75" />
        <path d="M100 30 C108 80 108 130 102 168 L120 168 V20 Z" fill="#7C83A6" opacity="0.18" />
      </g>
      {/* rebites */}
      {[54, 62, 70, 78, 86].map((x) => (
        <circle key={x} cx={x} cy="140" r="1.3" fill="#B3B8C9" />
      ))}

      {/* janelinha: aro de metal, vidro, o Lumbi dentro e o reflexo por cima */}
      <circle cx="70" cy="100" r="27" fill={`url(#n${u})`} />
      <circle cx="70" cy="100" r="24" fill="#E7E9F1" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <circle key={a} cx={70 + 25.5 * Math.cos((a * Math.PI) / 180)} cy={100 + 25.5 * Math.sin((a * Math.PI) / 180)} r="1.2" fill="#7A8090" />
      ))}
      <circle cx="70" cy="100" r="20.5" fill={`url(#w${u})`} />
      <g clipPath={`url(#p${u})`}>
        <g className="mt-pilot">
          <svg x="44" y="74.5" width="52" height="52" viewBox={LUMBI_HEAD_BOX} overflow="visible">
            <LumbiHeadArt fur={fur} mood={face} />
          </svg>
        </g>
        <circle cx="70" cy="100" r="20.5" fill="none" stroke="#2D3550" strokeOpacity="0.18" strokeWidth="5" />
        <path d="M56 92 Q60 82 70 80" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" fill="none" opacity="0.7" />
        <circle cx="80" cy="85" r="2" fill="#FFFFFF" opacity="0.65" />
      </g>
    </svg>
  );
}

/** Chão de partida: morrinhos, a plataforma, a torre e a fumaça da ignição. Desce quando o foguete sobe. */
function Ground() {
  return (
    <div className="mt-ground" aria-hidden="true">
      <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" className="mt-ground-svg">
        <path d="M0 90 Q70 52 150 78 T300 70 T400 80 V220 H0 Z" fill="#9AD58B" />
        <path d="M0 120 Q90 88 200 112 T400 104 V220 H0 Z" fill="#7CC47A" />
        <circle cx="46" cy="96" r="16" fill="#5FAE68" />
        <circle cx="62" cy="102" r="12" fill="#6DBB72" />
        <rect x="52" y="104" width="5" height="16" rx="2" fill="#9A6B4A" />
        <circle cx="352" cy="92" r="14" fill="#5FAE68" />
        <rect x="350" y="100" width="5" height="14" rx="2" fill="#9A6B4A" />
        {/* torre de lançamento */}
        <g transform="translate(256 -6)">
          <rect x="0" y="40" width="8" height="96" fill="#E9E3F2" />
          <rect x="22" y="40" width="8" height="96" fill="#D9D2E6" />
          {[48, 64, 80, 96, 112].map((y) => (
            <path key={y} d={`M4 ${y} L26 ${y + 14} M26 ${y} L4 ${y + 14}`} stroke="#F0525F" strokeWidth="2.4" />
          ))}
          <rect x="-4" y="34" width="38" height="8" rx="3" fill="#F0525F" />
          <rect x="-34" y="70" width="34" height="5" rx="2" fill="#CFC8DD" />
        </g>
        {/* plataforma */}
        <path d="M130 128 H270 L282 146 H118 Z" fill="#B8B4C8" />
        <rect x="116" y="144" width="168" height="10" rx="4" fill="#8F8AA4" />
        <path d="M130 128 H270 V132 H130 Z" fill="#FFFFFF" opacity="0.5" />
      </svg>
      <div className="mt-smoke">
        {[-1, 1, -1, 1, -1, 1, -1, 1].map((dir, i) => (
          <i key={i} style={{ ['--dx' as string]: `${dir * (40 + i * 16)}px`, ['--sz' as string]: `${46 + (i % 3) * 14}px`, animationDelay: `${0.55 + i * 0.09}s` }} />
        ))}
      </div>
    </div>
  );
}

function Cloud({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 120 56" aria-hidden="true">
      <path d="M14 50 Q0 50 2 38 Q4 26 18 28 Q20 10 40 12 Q52 0 68 8 Q86 2 92 20 Q112 18 116 34 Q120 50 102 50 Z" fill="#FFFFFF" />
      <path d="M14 50 Q4 50 4 42 Q40 48 116 40 Q116 50 102 50 Z" fill="#DCE6F5" />
    </svg>
  );
}

/** A Terra, que aparece lá embaixo e vai ficando pequenininha. */
function Earth() {
  return (
    <div className="mt-earth" aria-hidden="true">
      <svg viewBox="0 0 200 200">
        <defs>
          <radialGradient id="mtEarthSea" cx="0.38" cy="0.32" r="0.8">
            <stop offset="0" stopColor="#7CC0FF" />
            <stop offset="0.7" stopColor="#3D7FDB" />
            <stop offset="1" stopColor="#2A5DB0" />
          </radialGradient>
          <radialGradient id="mtEarthNight" cx="0.3" cy="0.25" r="0.95">
            <stop offset="0.55" stopColor="#0B0E2B" stopOpacity="0" />
            <stop offset="1" stopColor="#0B0E2B" stopOpacity="0.45" />
          </radialGradient>
          <clipPath id="mtEarthClip">
            <circle cx="100" cy="100" r="92" />
          </clipPath>
        </defs>
        <circle cx="100" cy="100" r="99" fill="#9CD3FF" opacity="0.35" />
        <circle cx="100" cy="100" r="92" fill="url(#mtEarthSea)" />
        <g clipPath="url(#mtEarthClip)">
          <path d="M30 60 Q50 34 80 44 Q96 52 88 72 Q74 90 52 84 Q30 80 30 60 Z" fill="#6CCB7E" />
          <path d="M110 30 Q140 26 156 44 Q150 64 128 60 Q110 54 110 30 Z" fill="#7ED38E" />
          <path d="M96 104 Q126 92 150 110 Q164 136 140 158 Q116 170 104 148 Q92 126 96 104 Z" fill="#6CCB7E" />
          <path d="M20 124 Q40 116 56 130 Q50 150 32 148 Z" fill="#7ED38E" />
          <path d="M40 40 Q80 30 120 40" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.55" />
          <path d="M60 120 Q100 112 150 124" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.5" />
          <circle cx="100" cy="100" r="92" fill="url(#mtEarthNight)" />
        </g>
      </svg>
    </div>
  );
}

/** A Lua, com crateras, que cresce lá em cima na chegada. */
function Moon() {
  return (
    <div className="mt-moon" aria-hidden="true">
      <svg viewBox="0 0 200 200">
        <defs>
          <radialGradient id="mtMoonFace" cx="0.4" cy="0.35" r="0.75">
            <stop offset="0" stopColor="#FBFBFF" />
            <stop offset="0.7" stopColor="#DADDE9" />
            <stop offset="1" stopColor="#B9BDCF" />
          </radialGradient>
        </defs>
        <circle cx="100" cy="100" r="98" fill="#FFFFFF" opacity="0.12" />
        <circle cx="100" cy="100" r="90" fill="url(#mtMoonFace)" />
        {[
          [64, 70, 16],
          [126, 58, 10],
          [118, 118, 20],
          [70, 134, 11],
          [150, 100, 7],
          [94, 96, 6],
        ].map(([x, y, r]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r={r} fill="#C3C7D6" />
            <circle cx={x + r * 0.18} cy={y + r * 0.18} r={r * 0.78} fill="#B2B6C8" />
          </g>
        ))}
      </svg>
    </div>
  );
}
