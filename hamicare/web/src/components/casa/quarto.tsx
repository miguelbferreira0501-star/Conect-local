// Coleção "Casa": quarto e guardar (cama, caminha, guarda-roupa, cômoda, criado-mudo, estante, prateleira,
// baú, penteadeira, espelho). Ver base.tsx para o estilo.
import { WHITE, dk, lt, type CasaPiece } from './base';


export const QUARTO: Record<string, CasaPiece> = {

  caminha: {
    // caminha redonda de almofada (rosquinha), vista um pouco de cima
    vb: [0, 0, 164, 88],
    art: (c1, c2) => (
      <>
        <ellipse cx={82} cy={52} rx={78} ry={33} fill={dk(c1, 0.22)} />
        <ellipse cx={82} cy={46} rx={78} ry={33} fill={lt(c1, 0.12)} />
        <ellipse cx={82} cy={42} rx={56} ry={20} fill={dk(c1, 0.3)} />
        <ellipse cx={82} cy={47} rx={52} ry={16} fill={c2} />
        <ellipse cx={68} cy={43} rx={22} ry={6} fill={WHITE} opacity={0.4} />
        <path d="M4 46 A78 33 0 0 0 160 46 L138 50 A56 20 0 0 1 26 50 Z" fill={c1} />
        <path d="M4 46 A78 33 0 0 0 160 46 L160 52 A78 33 0 0 1 4 52 Z" fill={dk(c1, 0.12)} />
        <path d="M24 62 Q50 76 82 77" stroke={WHITE} strokeOpacity={0.4} strokeWidth={4} strokeLinecap="round" fill="none" />
        <path d="M20 54 Q82 82 144 54" stroke={dk(c1, 0.18)} strokeWidth={1.4} strokeDasharray="3 4" fill="none" />
      </>
    ),
  },
};
