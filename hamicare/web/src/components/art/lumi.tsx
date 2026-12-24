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

/** Saquinho cheio de lumis, amarrado com um laço (tesouro da viagem e achado dos passeios). */
export function LumiBag({ size = 64, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className={className} style={{ overflow: 'visible' }}>
      {/* moedas saindo pela boca do saquinho */}
      <g transform="translate(24 2) scale(0.46)"><LumiShapes /></g>
      <g transform="translate(48 0) scale(0.5)"><LumiShapes /></g>
      {/* boca franzida */}
      <path d="M24 26 C28 20 33 28 38 22 C43 17 47 27 52 21 C57 17 61 27 66 22 C71 18 75 22 78 27 L68 42 H34 Z" fill="#B4693C" />
      {/* corpo gordinho: lado na sombra, frente e luz */}
      <path d="M33 40 H69 C84 50 94 66 91 81 C89 93 78 97 51 97 C24 97 13 93 11 81 C8 66 18 50 33 40 Z" fill="#A85E34" />
      <path d="M33 40 H65 C78 50 86 65 83 79 C81 90 71 93 47 93 C24 93 13 90 11 79 C9 65 19 50 33 40 Z" fill="#C97B47" />
      <path d="M31 46 C22 54 17 64 18 75" stroke="#E39C66" strokeWidth="5" strokeLinecap="round" fill="none" />
      {/* cordinha e laço */}
      <path d="M31 40 C42 45 58 45 70 40" stroke="#FFD166" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M62 43 C70 36 80 40 77 47 C74 52 66 50 62 43 C60 52 64 60 71 60" stroke="#FFD166" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* a moeda estampada na frente */}
      <g transform="translate(29 52) scale(0.6)"><LumiShapes /></g>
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
