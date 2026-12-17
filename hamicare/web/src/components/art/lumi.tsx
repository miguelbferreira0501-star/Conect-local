// O lumi: a moeda do Lumbi. Uma "pedrinha de luz" redondinha, cor de pôr do sol, com uma patinha marcada
// no meio (a patinha do Lumbi) e um brilhinho. Desenho chapado (sem degradê), como o resto do app. Quadro 0–64.
export function LumiShapes() {
  return (
    <g>
      {/* corpo: pedrinha arredondada, levemente inclinada */}
      <path d="M32 4 C48 4 60 14 60 31 C60 48 48 60 31 60 C15 60 4 48 4 32 C4 15 16 4 32 4 Z" fill="#E8742A" />
      <path d="M32 6.5 C46.5 6.5 57.5 15.5 57.5 30.5 C57.5 45.5 46.5 56 31 56 C16.5 56 6.5 45.5 6.5 31.5 C6.5 16.5 17.5 6.5 32 6.5 Z" fill="#FF9F3F" />
      {/* lado iluminado (luz de cima, à esquerda) */}
      <path d="M32 6.5 C17.5 6.5 6.5 16.5 6.5 31.5 C6.5 38 8.8 43.5 12.6 47.6 C14 30 24 14.5 44 9.6 C40.4 7.6 36.4 6.5 32 6.5 Z" fill="#FFC25C" />
      {/* patinha */}
      <g fill="#FFF1D6">
        <path d="M32 31 C38.6 31 43 36.6 43 41.2 C43 45 40.2 46.6 37.2 46.6 C35.2 46.6 33.8 45.6 32 45.6 C30.2 45.6 28.8 46.6 26.8 46.6 C23.8 46.6 21 45 21 41.2 C21 36.6 25.4 31 32 31 Z" />
        <ellipse cx="20.6" cy="29.4" rx="3.9" ry="4.9" transform="rotate(-24 20.6 29.4)" />
        <ellipse cx="27.6" cy="22.6" rx="4.1" ry="5.2" transform="rotate(-8 27.6 22.6)" />
        <ellipse cx="36.4" cy="22.6" rx="4.1" ry="5.2" transform="rotate(8 36.4 22.6)" />
        <ellipse cx="43.4" cy="29.4" rx="3.9" ry="4.9" transform="rotate(24 43.4 29.4)" />
      </g>
      {/* brilho */}
      <path d="M15.5 19.5 C17.5 15 21.5 12 25.5 11" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" fill="none" opacity="0.9" />
      <path d="M55 3 l1.5 3.6 3.6 1.5 -3.6 1.5 -1.5 3.6 -1.5 -3.6 -3.6 -1.5 3.6 -1.5 Z" fill="#FFFFFF" stroke="#FFC25C" strokeWidth="0.8" strokeLinejoin="round" />
    </g>
  );
}

/** O lumi sozinho, num SVG (para telas que mostravam a imagem pintada dos diamantes). */
export function LumiIcon({ size = 64, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={className} style={{ overflow: 'visible' }}>
      <LumiShapes />
    </svg>
  );
}

/** Vários lumis juntinhos (presente do Lumbi+, prêmios grandes). */
export function LumiPile({ size = 92, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className={className} style={{ overflow: 'visible' }}>
      <g transform="translate(4 34) scale(0.78)"><LumiShapes /></g>
      <g transform="translate(46 38) scale(0.78)"><LumiShapes /></g>
      <g transform="translate(22 6) scale(0.92)"><LumiShapes /></g>
    </svg>
  );
}
