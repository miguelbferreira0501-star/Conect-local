// O lumi: a moeda do Lumbi. Uma moeda dourada e gordinha, com a borda grossa, o fundo rebaixado e um ossinho
// de creme no meio, meio de lado. Desenho chapado (sem degradê), como o resto do app. Quadro 0–64.
const OSSO = 'M-9.6 -4.4 C-10.2 -8.6 -16.6 -9.6 -17.6 -5.2 C-18.1 -3 -17.2 -1.2 -15.8 0 C-17.2 1.2 -18.1 3 -17.6 5.2 C-16.6 9.6 -10.2 8.6 -9.6 4.4 H9.6 C10.2 8.6 16.6 9.6 17.6 5.2 C18.1 3 17.2 1.2 15.8 0 C17.2 -1.2 18.1 -3 17.6 -5.2 C16.6 -9.6 10.2 -8.6 9.6 -4.4 Z';
export function LumiShapes() {
  return (
    <g>
      {/* lateral da moeda (a grossura) e a face */}
      <circle cx="32" cy="34" r="28" fill="#D67F1C" />
      <circle cx="32" cy="30.5" r="28" fill="#FFC53D" />
      {/* fundo rebaixado: sombra em cima, claro embaixo */}
      <circle cx="32" cy="30.5" r="23.4" fill="#E99A26" />
      <circle cx="32" cy="32" r="21.9" fill="#F9B233" />
      {/* o ossinho, com a sombra dele */}
      <g transform="translate(32 33.4) rotate(-38) scale(1.26)"><path d={OSSO} fill="#D67F1C" stroke="#D67F1C" strokeWidth="1.4" strokeLinejoin="round" /></g>
      <g transform="translate(32 31) rotate(-38) scale(1.26)"><path d={OSSO} fill="#FFF8E6" stroke="#FFF8E6" strokeWidth="1.4" strokeLinejoin="round" /></g>
      {/* brilho na borda */}
      <path d="M8.6 24 C10.6 16.6 15.8 11 22.6 8.2" stroke="#FFF1C2" strokeWidth="3.4" strokeLinecap="round" fill="none" />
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
