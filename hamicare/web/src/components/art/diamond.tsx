// O diamante: a moeda do Lumbi. Uma pedra lapidada azulzinha, com as faces em tons diferentes (dá o brilho de
// pedra de verdade) e um brilhinho no canto. Desenho no quadro 0–64.
export function DiamondShapes() {
  return (
    <g strokeLinejoin="round">
      <path d="M18 10 H46 L40 24 H24 Z" fill="#DDF8FF" />
      <path d="M6 24 L18 10 L24 24 Z" fill="#96E2FC" />
      <path d="M58 24 L46 10 L40 24 Z" fill="#5EC4F3" />
      <path d="M6 24 H24 L32 58 Z" fill="#52B6EF" />
      <path d="M24 24 H40 L32 58 Z" fill="#83D4F8" />
      <path d="M40 24 H58 L32 58 Z" fill="#3A8EE0" />
      <path d="M18 10 H46 L58 24 L32 58 L6 24 Z" fill="none" stroke="#2A68C8" strokeWidth="2.6" />
      <path d="M6 24 H58" stroke="#2A68C8" strokeWidth="1.4" opacity="0.55" />
      <path d="M22 15 L27 15" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.95" />
      <path d="M12 26 L20 37" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
      <path d="M54 4 l1.6 3.8 3.8 1.6 -3.8 1.6 -1.6 3.8 -1.6 -3.8 -3.8 -1.6 3.8 -1.6 Z" fill="#FFFFFF" stroke="#8FD8FF" strokeWidth="0.8" />
    </g>
  );
}
