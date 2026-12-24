// Coleção "Casa": plantas, parede (quadros, galeria, relógio, porta, luzinhas), tapetes, cantinho do Lumbi
// (casinha, torre, potinhos, bolinha, ursinho, cesto, caixa), banheiro e cozinha. Ver base.tsx.
import { CREAM, Flower, INK, LEAF, LEAF_DK, LEAF_LT, Monstera, Leaf, Pot, R, Tulip, WHITE, dk, lt, type CasaPiece } from './base';

export const ENFEITES: Record<string, CasaPiece> = {
  // ------------------------------------------------------------------ plantas
  planta: {
    // costela-de-adão num vaso (c1)
    vb: [0, -6, 96, 124],
    art: (c1) => (
      <>
        {/* cada folha tem o seu cabinho saindo da terra do vaso */}
        {(
          [
            [-58, 0.9, LEAF_DK, 10],
            [52, 0.95, LEAF_DK, 10],
            [-24, 1.1, LEAF, 13],
            [18, 1.15, LEAF_LT, 13],
            [-2, 0.8, LEAF, 9],
          ] as [number, number, string, number][]
        ).map(([a, sc, c, st]) => {
          const r = (a * Math.PI) / 180;
          const bx = 48 + Math.sin(r) * st;
          const by = 72 - Math.cos(r) * st;
          return (
            <g key={a}>
              <path d={`M48 73 L${bx} ${by}`} stroke={LEAF_DK} strokeWidth={2.6} strokeLinecap="round" />
              <Monstera x={bx} y={by} a={a} s={sc} c={c} />
            </g>
          );
        })}
        <Pot cx={48} y={74} w={40} h={40} c={c1} />
      </>
    ),
  },
  'planta-alta': {
    // planta alta de folhas compridas (tipo ave-do-paraíso) num vaso alto
    vb: [0, -10, 86, 186],
    art: (c1) => (
      <>
        {[
          [-30, 1.2, LEAF_DK],
          [28, 1.3, LEAF_DK],
          [-14, 1.65, LEAF],
          [12, 1.55, LEAF_LT],
          [-44, 0.95, LEAF],
          [40, 1, LEAF],
          [0, 1.9, LEAF],
        ].map(([a, s, c], i) => (
          <g key={i}>
            <path d={`M43 123 L${43 + Math.sin(((a as number) * Math.PI) / 180) * 38 * (s as number)} ${120 - Math.cos(((a as number) * Math.PI) / 180) * 38 * (s as number)}`} stroke={LEAF_DK} strokeWidth={2.4} />
            <Leaf x={43 + Math.sin(((a as number) * Math.PI) / 180) * 30 * (s as number)} y={120 - Math.cos(((a as number) * Math.PI) / 180) * 30 * (s as number)} a={a as number} s={(s as number) * 1.05} c={c as string} />
          </g>
        ))}
        <Pot cx={43} y={124} w={44} h={54} c={c1} />
        {R(26, 148, 34, 4, 2, dk(c1, 0.1))}
      </>
    ),
  },
  cacto: {
    // cactinho com florzinha num vaso pequeno
    vb: [0, 0, 60, 90],
    art: (c1) => (
      <>
        <path d="M22 58 V30 Q22 16 30 16 Q38 16 38 30 V58 Z" fill="#6DBE7A" />
        <path d="M30 16 Q38 16 38 30 V58 H32 V22 Q32 17 30 16 Z" fill="#58A86A" />
        <path d="M22 44 H16 Q10 44 10 36 V30 Q10 26 14 26 Q18 26 18 30 V36 H22 Z" fill="#6DBE7A" />
        <path d="M38 40 H44 Q50 40 50 32 V26 Q50 22 46 22 Q42 22 42 26 V32 H38 Z" fill="#58A86A" />
        {[[26, 26], [33, 34], [27, 44], [34, 50]].map(([x, y]) => (
          <path key={`${x}${y}`} d={`M${x} ${y} l2 2 M${x + 2} ${y} l-2 2`} stroke={WHITE} strokeWidth={0.9} opacity={0.8} />
        ))}
        <Flower x={30} y={15} r={4.5} c="#F49BB0" />
        <Pot cx={30} y={60} w={34} h={26} c={c1} />
      </>
    ),
  },
  'vaso-flores': {
    // tulipas num vaso de vidro/cerâmica (c1)
    vb: [0, -4, 64, 112],
    art: (c1, c2) => (
      <>
        <Leaf x={32} y={64} a={-28} s={0.7} c={LEAF} vein={false} />
        <Leaf x={32} y={64} a={26} s={0.66} c={LEAF_DK} vein={false} />
        <Tulip x={26} y={66} h={42} c={c2 === '#FFFFFF' ? '#F49BB0' : c2} a={-14} />
        <Tulip x={32} y={66} h={52} c="#F7C65E" />
        <Tulip x={38} y={66} h={44} c={c2 === '#FFFFFF' ? '#F49BB0' : c2} a={14} />
        <Tulip x={30} y={66} h={36} c="#FFFFFF" a={-30} />
        <path d="M18 64 H46 Q52 80 46 100 Q42 108 32 108 Q22 108 18 100 Q12 80 18 64 Z" fill={c1} />
        <path d="M36 64 H46 Q52 80 46 100 Q42 108 34 108 Q42 90 36 64 Z" fill={dk(c1, 0.12)} />
        {R(21, 72, 4, 20, 2, WHITE, 0.35)}
        <ellipse cx={32} cy={64} rx={14} ry={3} fill={dk(c1, 0.3)} />
      </>
    ),
  },
  'planta-pendurada': {
    // vaso pendurado no teto por cordinhas de macramê, com folhas caindo
    vb: [0, 0, 80, 150],
    place: 'parede',
    art: (c1) => (
      <>
        <path d="M40 0 V12 M40 12 L22 64 M40 12 L58 64 M40 12 L40 64" stroke="#D9B27C" strokeWidth={1.8} fill="none" />
        <circle cx={40} cy={12} r={3} fill="#C59A62" />
        {[-60, -30, 0, 30, 60].map((a, i) => (
          <Leaf key={a} x={40} y={62} a={a} s={0.5} c={i % 2 ? LEAF : LEAF_LT} />
        ))}
        <Pot cx={40} y={64} w={36} h={24} c={c1} />
        {/* ramas saindo da terra, passando por cima da borda do vaso e caindo (nunca pela lateral) */}
        {(
          [
            ['M27 62 C19 61 16 70 17 84 C18 100 15 114 19 128', [[17, 90], [17, 106], [18, 122]], 150],
            ['M53 62 C61 61 64 72 62 88 C61 106 64 124 59 140', [[62, 96], [62, 114], [60, 132]], 210],
            ['M41 63 C35 66 33 78 34 92 C35 102 37 108 38 114', [[34, 94], [37, 108]], 160],
          ] as [string, [number, number][], number][]
        ).map(([d, leaves, a], i) => (
          <g key={i}>
            <path d={d} stroke={LEAF_DK} strokeWidth={1.8} fill="none" strokeLinecap="round" />
            {leaves.map(([x, y], j) => (
              <Leaf key={j} x={x} y={y} a={a} s={0.26} c={j % 2 ? LEAF : LEAF_LT} vein={false} />
            ))}
          </g>
        ))}
      </>
    ),
  },
  'varal-luzes': {
    // varal de luzinhas com estrelinhas penduradas
    vb: [0, 0, 200, 50],
    place: 'parede',
    art: (c1) => (
      <>
        <path d="M2 6 Q100 34 198 6" stroke="#8A7A6C" strokeWidth={1.4} fill="none" />
        {Array.from({ length: 11 }, (_, i) => {
          const x = 10 + i * 18;
          const y = 6 + 28 * (1 - ((x - 100) / 98) ** 2) * 0.82;
          return i % 2 ? (
            <path key={i} transform={`translate(${x} ${y + 9})`} d="M0 -7 L2 -2 L7 -2 L3 1.5 L4.5 7 L0 3.5 L-4.5 7 L-3 1.5 L-7 -2 L-2 -2 Z" fill={c1} />
          ) : (
            <g key={i}>
              <circle cx={x} cy={y + 6} r={7} fill="#FFF3C4" opacity={0.5} />
              <circle cx={x} cy={y + 6} r={3.6} fill="#FFE27A" />
            </g>
          );
        })}
      </>
    ),
  },
  tigelas: {
    // dois potinhos (água e ração) num tapetinho
    vb: [0, 0, 110, 40],
    art: (c1, c2) => (
      <>
        <ellipse cx={55} cy={30} rx={54} ry={9} fill={c2 === '#FFFFFF' ? lt(c1, 0.55) : lt(c2, 0.3)} />
        {[30, 80].map((x, i) => (
          <g key={x}>
            <path d={`M${x - 20} 16 H${x + 20} L${x + 15} 32 Q${x} 35 ${x - 15} 32 Z`} fill={c1} />
            <path d={`M${x + 6} 16 H${x + 20} L${x + 15} 32 Q${x + 10} 34 ${x + 5} 34 Z`} fill={dk(c1, 0.14)} />
            <ellipse cx={x} cy={16} rx={20} ry={5} fill={lt(c1, 0.15)} />
            <ellipse cx={x} cy={17} rx={16} ry={3.6} fill={i ? '#9AD6F0' : '#C98A5B'} />
            {!i && [[-6, 16], [0, 15], [6, 17], [-2, 18]].map(([dx, y]) => <circle key={`${dx}${y}`} cx={x + dx} cy={y} r={2.2} fill="#A86E44" />)}
            {i === 1 && <ellipse cx={x - 4} cy={16} rx={6} ry={1.2} fill={WHITE} opacity={0.6} />}
          </g>
        ))}
      </>
    ),
  },
  bola: {
    vb: [0, 0, 40, 40],
    art: (c1) => (
      <>
        <circle cx={20} cy={20} r={18} fill={c1} />
        <path d="M4 14 Q20 24 36 14" stroke={WHITE} strokeWidth={4} fill="none" />
        <path d="M20 2 Q30 20 20 38" stroke={dk(c1, 0.15)} strokeWidth={2} fill="none" opacity={0.5} />
        <circle cx={13} cy={11} r={4} fill={WHITE} opacity={0.45} />
      </>
    ),
  },
  ursinho: {
    // ursinho de pelúcia sentado com lacinho
    vb: [0, 0, 70, 80],
    art: (c1, c2) => (
      <>
        <circle cx={16} cy={14} r={9} fill={c1} />
        <circle cx={54} cy={14} r={9} fill={c1} />
        <circle cx={16} cy={14} r={4.5} fill={lt(c1, 0.35)} />
        <circle cx={54} cy={14} r={4.5} fill={lt(c1, 0.35)} />
        <ellipse cx={35} cy={58} rx={24} ry={20} fill={c1} />
        <ellipse cx={35} cy={62} rx={13} ry={11} fill={lt(c1, 0.35)} />
        <ellipse cx={14} cy={72} rx={9} ry={7} fill={dk(c1, 0.06)} />
        <ellipse cx={56} cy={72} rx={9} ry={7} fill={dk(c1, 0.06)} />
        <circle cx={35} cy={28} r={20} fill={c1} />
        <ellipse cx={35} cy={34} rx={9} ry={7} fill={lt(c1, 0.4)} />
        <ellipse cx={35} cy={31} rx={3.4} ry={2.4} fill={INK} />
        <circle cx={27} cy={24} r={2.4} fill={INK} />
        <circle cx={43} cy={24} r={2.4} fill={INK} />
        <path d="M24 46 L35 50 L24 54 Z M46 46 L35 50 L46 54 Z" fill={c2 === '#FFFFFF' ? '#F49BB0' : c2} />
        <circle cx={35} cy={50} r={3} fill={dk(c2 === '#FFFFFF' ? '#F49BB0' : c2, 0.15)} />
      </>
    ),
  },
  cesto: {
    // cesto de vime com novelos
    vb: [0, -8, 76, 62],
    art: (c1, c2) => (
      <>
        <circle cx={26} cy={12} r={11} fill={c1} />
        <path d="M18 6 Q26 14 22 22 M28 2 Q34 12 30 22" stroke={dk(c1, 0.15)} strokeWidth={1.4} fill="none" />
        <circle cx={48} cy={10} r={10} fill={c2 === '#FFFFFF' ? '#8ED1E8' : c2} />
        <path d="M42 4 Q50 10 46 18" stroke={WHITE} strokeWidth={1.4} fill="none" opacity={0.5} />
        <path d="M6 18 H70 L64 52 Q38 58 12 52 Z" fill="#D9B27C" />
        <path d="M46 18 H70 L64 52 Q56 54 48 55 Z" fill="#C59A62" />
        {[26, 34, 42].map((y) => (
          <path key={y} d={`M${8 + (y - 18) * 0.15} ${y} H${68 - (y - 18) * 0.15}`} stroke="#B88752" strokeWidth={1.4} />
        ))}
        {R(4, 16, 68, 6, 3, '#E2C08F')}
      </>
    ),
  },
  // ------------------------------------------------------------------ peças novas: janela, cuco, pia, arandela
  janela: {
    // janela de arco com o céu e as nuvens, cortininhas presas dos lados e o parapeito com um vasinho
    vb: [0, 0, 132, 128],
    place: 'parede',
    art: (c1, c2) => (
      <>
        <path d="M24 118 V48 Q24 12 66 12 Q108 12 108 48 V118 Z" fill={dk(WHITE, 0.14)} transform="translate(2 2)" opacity={0.5} />
        <path d="M24 118 V48 Q24 12 66 12 Q108 12 108 48 V118 Z" fill={WHITE} />
        <path d="M31 112 V49 Q31 19 66 19 Q101 19 101 49 V112 Z" fill="#BFE3F6" />
        <path d="M31 80 H101 V112 H31 Z" fill="#D7EEFA" />
        <path d="M42 46 q4 -7 11 -4 q4 -6 11 -1 q6 0 6 5 q-1 4 -6 4 h-20 q-5 0 -2 -4 Z" fill={WHITE} opacity={0.9} />
        <path d="M70 70 q3 -5 8 -3 q3 -4 8 0 q4 0 4 4 h-18 Z" fill={WHITE} opacity={0.8} />
        <path d="M66 19 V112 M31 66 H101" stroke={WHITE} strokeWidth={5} />
        <path d="M38 30 L52 22" stroke={WHITE} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
        {/* cortininhas */}
        <path d="M18 8 Q34 10 44 8 Q40 40 30 62 Q36 80 42 120 H18 Z" fill={c1} />
        <path d="M114 8 Q98 10 88 8 Q92 40 102 62 Q96 80 90 120 H114 Z" fill={c1} />
        <path d="M24 10 Q30 40 26 118 M108 10 Q102 40 106 118" stroke={dk(c1, 0.12)} strokeWidth={2} fill="none" opacity={0.6} />
        {R(26, 58, 14, 6, 3, c2 === WHITE ? '#F49BB0' : c2)}
        {R(92, 58, 14, 6, 3, c2 === WHITE ? '#F49BB0' : c2)}
        {R(10, 4, 112, 6, 3, '#C9A27A')}
        <circle cx={10} cy={7} r={4} fill="#B5875C" />
        <circle cx={122} cy={7} r={4} fill="#B5875C" />
        {/* parapeito com vasinho */}
        {R(16, 114, 100, 8, 3, WHITE)}
        {R(16, 120, 100, 3, 1.5, dk(WHITE, 0.12))}
        <Pot cx={86} y={104} w={12} h={10} c="#F4A7BE" rim={false} />
        <Leaf x={84} y={104} a={-24} s={0.32} c={LEAF_LT} vein={false} />
        <Leaf x={88} y={104} a={22} s={0.34} c={LEAF} vein={false} />
      </>
    ),
  },
  cuco: {
    // relógio cuco: casinha de telhado inclinado, mostrador, passarinho na portinha e os pesos de pinha
    vb: [0, 0, 80, 140],
    place: 'parede',
    art: (c1, c2) => (
      <>
        <path d="M40 74 V112 M30 74 V124 M50 74 V104" stroke="#8A6A4E" strokeWidth={1.4} />
        <path d="M26 124 q4 -10 8 0 q-4 8 -8 0 Z" fill="#B5875C" />
        <path d="M46 104 q4 -10 8 0 q-4 8 -8 0 Z" fill="#B5875C" />
        <path d="M40 112 L40 118" stroke="#8A6A4E" strokeWidth={1.4} />
        <circle cx={40} cy={121} r={5} fill={c2 === WHITE ? '#FFD66B' : c2} />
        {R(14, 30, 52, 46, 5, CREAM)}
        {R(56, 30, 10, 46, 4, dk(CREAM, 0.08))}
        <path d="M6 36 L40 6 L74 36 Q74 40 70 40 L40 16 L10 40 Q6 40 6 36 Z" fill={c1} stroke={c1} strokeWidth={3} strokeLinejoin="round" />
        <path d="M40 6 L74 36 Q74 40 70 40 L40 16 Z" fill={dk(c1, 0.12)} />
        {R(34, 20, 12, 12, 2, dk(CREAM, 0.2))}
        <circle cx={40} cy={27} r={3.4} fill="#FFD66B" />
        <circle cx={40} cy={54} r={15} fill={WHITE} />
        <circle cx={40} cy={54} r={15} fill="none" stroke={dk(c1, 0.1)} strokeWidth={2.4} />
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={40 + Math.sin((i * Math.PI) / 6) * 11} cy={54 - Math.cos((i * Math.PI) / 6) * 11} r={i % 3 ? 0.8 : 1.4} fill={INK} />
        ))}
        <path d="M40 54 V45 M40 54 L46 57" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
        <path d="M16 70 q24 6 48 0" stroke={dk(CREAM, 0.15)} strokeWidth={2} fill="none" />
        <Leaf x={16} y={34} a={-60} s={0.22} c={LEAF} vein={false} />
        <Leaf x={64} y={34} a={60} s={0.22} c={LEAF} vein={false} />
      </>
    ),
  },
};
