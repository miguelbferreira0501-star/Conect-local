// O lumi: a moeda do Lumbi. Uma moedinha dourada de borda ondulada (como uma florzinha), com uma estrelinha
// de luz no meio e um brilhinho. Desenho chapado (sem degradê), como o resto do app. Quadro 0–64.
export function LumiShapes() {
  return (
    <g>
      {/* moeda de borda ondulada (como uma florzinha), dourada, com uma estrelinha de luz no meio: o "lumi" */}
      <path d="M25.01 5.92 A7.4 7.4 0 0 1 38.99 5.92 A7.4 7.4 0 0 1 51.09 12.91 A7.4 7.4 0 0 1 58.08 25.01 A7.4 7.4 0 0 1 58.08 38.99 A7.4 7.4 0 0 1 51.09 51.09 A7.4 7.4 0 0 1 38.99 58.08 A7.4 7.4 0 0 1 25.01 58.08 A7.4 7.4 0 0 1 12.91 51.09 A7.4 7.4 0 0 1 5.92 38.99 A7.4 7.4 0 0 1 5.92 25.01 A7.4 7.4 0 0 1 12.91 12.91 A7.4 7.4 0 0 1 25.01 5.92 Z" fill="#E8932A" />
      <path d="M25.68 8.43 A6.6 6.6 0 0 1 38.32 8.43 A6.6 6.6 0 0 1 49.25 14.75 A6.6 6.6 0 0 1 55.57 25.68 A6.6 6.6 0 0 1 55.57 38.32 A6.6 6.6 0 0 1 49.25 49.25 A6.6 6.6 0 0 1 38.32 55.57 A6.6 6.6 0 0 1 25.68 55.57 A6.6 6.6 0 0 1 14.75 49.25 A6.6 6.6 0 0 1 8.43 38.32 A6.6 6.6 0 0 1 8.43 25.68 A6.6 6.6 0 0 1 14.75 14.75 A6.6 6.6 0 0 1 25.68 8.43 Z" fill="#FFC440" />
      <circle cx="32" cy="32" r="17.5" fill="#FFD76A" />
      <circle cx="32" cy="32" r="17.5" fill="none" stroke="#F2A93B" strokeWidth="1.6" />
      {/* estrelinha de quatro pontas, gordinha */}
      <path d="M32 19.5 C33.5 27 37 30.5 44.5 32 C37 33.5 33.5 37 32 44.5 C30.5 37 27 33.5 19.5 32 C27 30.5 30.5 27 32 19.5 Z" fill="#FFFBEA" stroke="#FFFBEA" strokeWidth="2.6" strokeLinejoin="round" />
      <circle cx="41.5" cy="22.5" r="2" fill="#FFFBEA" />
      {/* brilho */}
      <path d="M14.5 22 C16 17.5 19.5 14 24 12.5" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.85" />
    </g>
  );
}

/** O lumi sozinho, num SVG (ícone grande da moeda). */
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
