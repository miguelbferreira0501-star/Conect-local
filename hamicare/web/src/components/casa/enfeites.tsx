// Coleção "Casa": plantas, parede (quadros, galeria, relógio, porta, luzinhas), tapetes, cantinho do Lumbi
// (casinha, torre, potinhos, bolinha, ursinho, cesto, caixa), banheiro e cozinha. Ver base.tsx.
import { Box, CREAM, Flower, Frame, INK, Knob, LEAF, LEAF_DK, LEAF_LT, METAL, Monstera, Leaf, Pot, R, Shine, Tulip, WHITE, dk, lt, poly, type CasaPiece } from './base';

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

  // ------------------------------------------------------------------ parede
  quadro: {
    vb: [0, 0, 82, 64],
    place: 'parede',
    art: (c1, c2) => <Frame x={2} y={2} w={76} h={58} frame={c1} art="paisagem" c2={c2 === '#FFFFFF' ? '#8ED1E8' : c2} />,
  },
  'quadro-coracao': {
    vb: [0, 0, 56, 66],
    place: 'parede',
    art: (c1, c2) => <Frame x={2} y={2} w={50} h={60} frame={c1} art="coracao" c2={c2 === '#FFFFFF' ? '#F49BB0' : c2} />,
  },
  galeria: {
    // parede de quadros: cinco molduras de tamanhos diferentes, bem alinhadas
    vb: [0, 0, 150, 120],
    place: 'parede',
    art: (c1, c2) => (
      <>
        <Frame x={2} y={14} w={44} h={56} frame={c1} art="paisagem" />
        <Frame x={54} y={2} w={36} h={36} frame={c1} art="flor" c2={c2} />
        <Frame x={98} y={14} w={46} h={34} frame={c1} art="abstrato" c2="#8ED1E8" />
        <Frame x={54} y={46} w={36} h={28} frame={c1} art="coracao" c2="#F49BB0" />
        <Frame x={98} y={56} w={30} h={40} frame={c1} art="flor" c2="#F7C65E" />
        <Frame x={14} y={78} w={32} h={28} frame={c1} art="abstrato" c2={c2} />
        <Frame x={54} y={82} w={36} h={30} frame={c1} art="paisagem" />
      </>
    ),
  },
  relogio: {
    // relógio de parede redondo
    vb: [0, 0, 64, 64],
    place: 'parede',
    art: (c1, c2) => (
      <>
        <circle cx={33.5} cy={34} r={29} fill={dk(c1, 0.3)} opacity={0.35} />
        <circle cx={32} cy={32} r={29} fill={c1} />
        <circle cx={32} cy={32} r={23} fill={CREAM} />
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={32 + Math.sin((i * Math.PI) / 6) * 19} cy={32 - Math.cos((i * Math.PI) / 6) * 19} r={i % 3 ? 1.2 : 2} fill={INK} />
        ))}
        <path d="M32 32 L32 18" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
        <path d="M32 32 L42 37" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
        <circle cx={32} cy={32} r={2.6} fill={c2 === '#FFFFFF' ? '#F49BB0' : c2} />
        <path d="M14 20 Q20 10 30 8" stroke={WHITE} strokeWidth={2.4} fill="none" opacity={0.5} strokeLinecap="round" />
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
  porta: {
    // porta de madeira com arco, janelinha redonda e maçaneta (fica encostada na parede, até o chão)
    vb: [0, 0, 84, 150],
    place: 'parede',
    art: (c1, c2) => (
      <>
        <path d="M2 150 V40 Q2 2 42 2 Q82 2 82 40 V150 Z" fill={dk(c1, 0.18)} />
        <path d="M6 150 V42 Q6 8 42 8 Q78 8 78 42 V150 Z" fill={c1} />
        <path d="M60 14 Q78 22 78 42 V150 H66 V44 Q66 26 60 14 Z" fill={dk(c1, 0.08)} />
        <circle cx={42} cy={42} r={14} fill={dk(c1, 0.2)} />
        <circle cx={42} cy={42} r={10.5} fill="#FFE59C" />
        <path d="M36 38 Q40 33 46 35" stroke={WHITE} strokeWidth={2} fill="none" opacity={0.7} strokeLinecap="round" />
        {R(16, 72, 52, 30, 6, dk(c1, 0.06))}
        {R(16, 110, 52, 30, 6, dk(c1, 0.06))}
        <Knob x={66} y={94} c={c2 === '#FFFFFF' ? '#F2C46B' : c2} r={4} />
        <Shine x={12} y={46} h={40} o={0.25} />
      </>
    ),
  },

  // ------------------------------------------------------------------ tapetes (deitados no chão)
  tapete: {
    // tapete oval com borda e florzinhas
    vb: [0, 0, 200, 64],
    place: 'tapete',
    art: (c1, c2) => (
      <>
        <ellipse cx={100} cy={34} rx={98} ry={29} fill={dk(c1, 0.12)} />
        <ellipse cx={100} cy={31} rx={98} ry={29} fill={c1} />
        <ellipse cx={100} cy={31} rx={84} ry={23} fill="none" stroke={c2} strokeWidth={3} strokeDasharray="2 6" strokeLinecap="round" />
        <ellipse cx={100} cy={31} rx={70} ry={18} fill={lt(c1, 0.25)} />
        {[[70, 28], [100, 34], [130, 28], [86, 22], [116, 22]].map(([x, y]) => (
          <Flower key={`${x}${y}`} x={x} y={y} r={3.4} c={c2 === '#FFFFFF' ? lt(c1, 0.6) : c2} mid={c1} />
        ))}
      </>
    ),
  },
  'tapete-redondo': {
    vb: [0, 0, 160, 64],
    place: 'tapete',
    art: (c1, c2) => (
      <>
        <ellipse cx={80} cy={34} rx={78} ry={29} fill={dk(c1, 0.12)} />
        {[0, 1, 2, 3, 4].map((i) => (
          <ellipse key={i} cx={80} cy={31} rx={78 - i * 15} ry={29 - i * 5.6} fill={i % 2 ? (c2 === '#FFFFFF' ? lt(c1, 0.45) : c2) : c1} />
        ))}
      </>
    ),
  },
  'tapete-ret': {
    // tapete retangular estampado em perspectiva (mais estreito no fundo), com franjas
    vb: [0, -4, 220, 76],
    place: 'tapete',
    art: (c1, c2) => {
      const c3 = c2 === '#FFFFFF' ? CREAM : c2;
      return (
        <>
          {Array.from({ length: 18 }, (_, i) => (
            <path key={i} d={`M${16 + i * 11.2} 66 V72`} stroke={CREAM} strokeWidth={2} strokeLinecap="round" />
          ))}
          {poly(
            [
              [14, 66],
              [206, 66],
              [184, 4],
              [36, 4],
            ],
            dk(c1, 0.1),
          )}
          {poly(
            [
              [14, 64],
              [206, 64],
              [184, 2],
              [36, 2],
            ],
            c1,
          )}
          {poly(
            [
              [30, 58],
              [190, 58],
              [174, 9],
              [46, 9],
            ],
            c3,
          )}
          {poly(
            [
              [42, 52],
              [178, 52],
              [166, 14],
              [54, 14],
            ],
            lt(c1, 0.2),
          )}
          {poly(
            [
              [110, 18],
              [140, 33],
              [110, 48],
              [80, 33],
            ],
            c1,
          )}
          {poly(
            [
              [110, 25],
              [126, 33],
              [110, 41],
              [94, 33],
            ],
            c3,
          )}
          {[60, 160].map((x) => poly([[x, 26], [x + 10, 33], [x, 40], [x - 10, 33]], c3))}
        </>
      );
    },
  },

  // ------------------------------------------------------------------ cantinho do Lumbi
  casinha: {
    // casinha de cachorro em 3/4 com telhado, porta em arco e plaquinha de coração
    vb: [0, -6, 140, 124],
    art: (c1, c2) => (
      <>
        <Box x={10} y={46} w={88} h={66} d={40} c={c1} />
        {/* telhado: frontão na cor da casinha, a água lateral por cima da parede do lado e a beirada */}
        {poly(
          [
            [54, 4],
            [104, 50],
            [124, 34],
            [74, -12],
          ],
          dk((c2 === '#FFFFFF' ? '#E9857A' : c2), 0.12),
        )}
        {poly(
          [
            [4, 52],
            [54, 6],
            [104, 52],
          ],
          lt(c1, 0.08),
        )}
        <path d="M0 55 L54 4 L108 55" stroke={(c2 === '#FFFFFF' ? '#E9857A' : c2)} strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M54 4 L74 -12" stroke={lt((c2 === '#FFFFFF' ? '#E9857A' : c2), 0.2)} strokeWidth={6} strokeLinecap="round" />
        <path d="M34 112 V84 Q34 66 54 66 Q74 66 74 84 V112 Z" fill="#5E4A5A" />
        <path d="M46 44 C38 38 40 28 46 32 C52 28 54 38 46 44 Z" transform="translate(8 0)" fill={c2 === '#FFFFFF' ? '#F49BB0' : c2} />
        {[60, 76, 92].map((y) => R(12, y, 18, 1.6, 0.8, dk(c1, 0.12)))}
        {[60, 76, 92].map((y) => R(80, y, 16, 1.6, 0.8, dk(c1, 0.12)))}
        <ellipse cx={54} cy={112} rx={22} ry={4} fill={lt(c2 === '#FFFFFF' ? '#E9857A' : c2, 0.3)} />
      </>
    ),
  },
  torre: {
    // torre de brincar: postes de sisal, plataformas fofinhas, casinha e bolinha pendurada
    vb: [0, -4, 120, 176],
    art: (c1, c2) => (
      <>
        {[30, 84].map((x) => (
          <g key={x}>
            {R(x - 5, 20, 10, 140, 3, '#E2C08F')}
            {Array.from({ length: 13 }, (_, i) => R(x - 5, 24 + i * 10.5, 10, 2, 1, '#C9A36E'))}
          </g>
        ))}
        <Box x={4} y={160} w={104} h={10} d={30} c={c1} />
        <Box x={8} y={92} w={58} h={8} d={26} c={c1} />
        <Box x={52} y={50} w={58} h={30} d={28} c={c1} />
        <circle cx={81} cy={65} r={10} fill={dk(c1, 0.4)} />
        <Box x={14} y={18} w={48} h={8} d={26} c={c1} />
        <ellipse cx={44} cy={12} rx={20} ry={6} fill={c2 === '#FFFFFF' ? lt(c1, 0.5) : c2} />
        <path d="M60 100 V122" stroke={INK} strokeWidth={1.2} />
        <circle cx={60} cy={126} r={5} fill="#F7C65E" />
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
  caixa: {
    // caixa de papelão aberta com uma caneca em cima (cantinho de mudança, bem fofo)
    vb: [0, -14, 100, 76],
    art: () => (
      <>
        <Box x={6} y={22} w={66} h={38} d={34} c="#C9945C" top="#B9844E" />
        {poly(
          [
            [6, 22],
            [72, 22],
            [64, 10],
            [0, 12],
          ],
          '#D9A86E',
        )}
        {poly(
          [
            [72, 22],
            [89, 8],
            [96, 16],
            [80, 30],
          ],
          '#B07A44',
        )}
        {R(32, 26, 16, 34, 1, '#E8C99A')}
        <path d="M44 -2 H56 V8 Q56 12 50 12 Q44 12 44 8 Z" fill={WHITE} />
        <path d="M56 0 Q61 0 60 4 Q59 7 55 6" stroke={WHITE} strokeWidth={2} fill="none" />
        <path d="M48 -6 Q50 -10 48 -14 M52 -6 Q54 -10 52 -14" stroke={WHITE} strokeWidth={1.4} fill="none" opacity={0.7} />
      </>
    ),
  },

  // ------------------------------------------------------------------ banheiro e cozinha
  banheira: {
    // banheira de pezinho com espuma e chuveirinho
    vb: [0, -20, 176, 118],
    art: (c1, c2) => (
      <>
        {R(150, -12, 6, 54, 3, METAL)}
        <path d="M153 -12 Q153 -18 146 -18 H134" stroke={METAL} strokeWidth={5} fill="none" strokeLinecap="round" />
        <ellipse cx={132} cy={-16} rx={7} ry={4} fill={METAL} />
        {[
          [36, 30, 13],
          [56, 24, 16],
          [78, 28, 12],
          [98, 22, 14],
          [118, 28, 12],
          [66, 16, 9],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? WHITE : '#EEF6FB'} />
        ))}
        <ellipse cx={88} cy={36} rx={78} ry={9} fill={dk(c1, 0.18)} />
        <path d="M10 36 H166 Q166 82 124 86 H52 Q10 82 10 36 Z" fill={c1} />
        <path d="M120 36 H166 Q166 82 124 86 H112 Q140 70 120 36 Z" fill={dk(c1, 0.1)} />
        <path d="M6 34 Q88 26 170 34 Q170 40 88 42 Q6 40 6 34 Z" fill={lt(c1, 0.3)} />
        {R(24, 46, 5, 24, 2.5, WHITE, 0.35)}
        {[30, 136].map((x) => (
          <path key={x} d={`M${x} 82 Q${x - 4} 92 ${x - 8} 96 H${x + 10} Q${x + 8} 90 ${x + 6} 82 Z`} fill={c2 === '#FFFFFF' ? '#F2C46B' : c2} />
        ))}
      </>
    ),
  },
  geladeira: {
    // geladeira retrô com ímãs
    vb: [0, -4, 96, 166],
    art: (c1, c2) => (
      <>
        <Box x={6} y={14} w={70} h={144} d={28} c={c1} r={10} />
        {R(6, 58, 70, 3, 1, dk(c1, 0.18))}
        {R(62, 26, 5, 24, 2.5, METAL)}
        {R(62, 70, 5, 34, 2.5, METAL)}
        {R(14, 158, 8, 6, 2, INK)}
        {R(60, 158, 8, 6, 2, INK)}
        <circle cx={22} cy={78} r={4} fill={c2 === '#FFFFFF' ? '#F49BB0' : c2} />
        {R(30, 86, 14, 18, 1, CREAM)}
        <circle cx={37} cy={84} r={2.6} fill="#E9857A" />
        <path d="M22 114 C18 110 19 104 22 106 C25 104 26 110 22 114 Z" fill="#F49BB0" />
        <Shine x={12} y={22} h={26} />
        <Shine x={12} y={68} h={40} />
      </>
    ),
  },
  fogao: {
    // fogão com forno, bocas no tampo e uma panelinha em cima de uma das bocas
    vb: [0, -30, 110, 132],
    art: (c1, c2) => {
      const pan = c2 === '#FFFFFF' ? '#E9857A' : c2;
      return (
        <>
          <Box x={6} y={28} w={84} h={70} d={30} c={c1} />
          {poly(
            [
              [10, 27],
              [88, 27],
              [99, 18],
              [21, 18],
            ],
            '#5E5468',
          )}
          {/* bocas */}
          {[[34, 24], [70, 24], [44, 20.5], [80, 20.5]].map(([x, y]) => (
            <ellipse key={`${x}${y}`} cx={x} cy={y} rx={8} ry={2.4} fill="#3F384B" />
          ))}
          {/* panelinha sentada na boca da frente */}
          <ellipse cx={34} cy={25} rx={14} ry={3} fill="#2E2838" opacity={0.5} />
          <path d={`M21 6 H47 V19 Q47 25 34 25 Q21 25 21 19 Z`} fill={pan} />
          <path d={`M38 6 H47 V19 Q47 24 38 25 Z`} fill={dk(pan, 0.14)} />
          <ellipse cx={34} cy={6} rx={13} ry={3.4} fill={lt(pan, 0.2)} />
          <ellipse cx={34} cy={6} rx={10} ry={2.2} fill={dk(pan, 0.35)} />
          {R(46, 9, 14, 3.6, 1.8, INK)}
          {R(24, 11, 3, 9, 1.5, WHITE, 0.35)}
          <path d="M30 -2 Q34 -8 30 -14 M38 -2 Q42 -8 38 -14" stroke="#E6E9F0" strokeWidth={2} fill="none" strokeLinecap="round" />
          {R(6, 30, 84, 12, 2, dk(c1, 0.06))}
          {[20, 34, 48, 62, 76].map((x) => (
            <circle key={x} cx={x} cy={36} r={3} fill={INK} />
          ))}
          {R(14, 48, 68, 42, 5, dk(c1, 0.12))}
          {R(20, 54, 56, 26, 4, '#4E4560')}
          {R(24, 57, 20, 4, 2, WHITE, 0.2)}
          {R(30, 84, 36, 3, 1.5, METAL)}
        </>
      );
    },
  },
  aquario: {
    // aquário com peixinhos num móvel baixo
    vb: [0, -60, 120, 146],
    art: (c1, c2) => (
      <>
        <Box x={8} y={12} w={92} h={70} d={26} c={c1} />
        {R(14, 20, 80, 54, 4, lt(c1, 0.06))}
        <Knob x={54} y={47} c={c2 === '#FFFFFF' ? '#F2C46B' : c2} />
        {/* tanque */}
        {poly(
          [
            [100, -54],
            [112, -64],
            [112, -4],
            [100, 6],
          ],
          '#9ED4EA',
          0.85,
        )}
        {R(12, -54, 88, 60, 3, '#BFE6F5', 0.9)}
        {R(12, -36, 88, 42, 2, '#8ECCE6', 0.9)}
        <path d="M18 6 Q26 -14 22 -30 M24 6 Q34 -10 30 -24" stroke={LEAF} strokeWidth={3} fill="none" strokeLinecap="round" />
        <path d="M80 6 Q86 -10 82 -22" stroke={LEAF_DK} strokeWidth={3} fill="none" strokeLinecap="round" />
        {R(12, 0, 88, 6, 2, '#F2D9A8')}
        {[[46, -20, '#FF9A4A'], [66, -30, '#F49BB0']].map(([x, y, c], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <ellipse cx={0} cy={0} rx={7} ry={4.4} fill={c as string} />
            <path d="M6 0 L12 -4 V4 Z" fill={c as string} />
            <circle cx={-3} cy={-1} r={1} fill={INK} />
          </g>
        ))}
        {[[40, -40, 2], [44, -46, 1.4], [70, -44, 1.6]].map(([x, y, r]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill={WHITE} opacity={0.7} />
        ))}
        {R(10, -58, 92, 6, 2, METAL)}
        <Shine x={16} y={-48} h={30} />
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
  pia: {
    // bancada de cozinha com pia, torneira, armarinhos e um vasinho de ervas
    vb: [0, -46, 176, 158],
    art: (c1, c2) => (
      <>
        {/* torneira e ervinhas */}
        <path d="M70 8 V-14 Q70 -22 78 -22 H86 Q90 -22 90 -18 V-12" stroke={METAL} strokeWidth={4.4} fill="none" strokeLinecap="round" />
        {R(66, 4, 10, 8, 2, dk(METAL, 0.12))}
        <Pot cx={128} y={-6} w={14} h={12} c={c2 === WHITE ? '#E9875B' : c2} rim={false} />
        <Leaf x={124} y={-6} a={-30} s={0.34} c={LEAF} vein={false} />
        <Leaf x={128} y={-7} a={0} s={0.4} c={LEAF_LT} vein={false} />
        <Leaf x={132} y={-6} a={30} s={0.34} c={LEAF_DK} vein={false} />
        {R(100, -8, 9, 14, 3, WHITE)}
        {R(102, -12, 5, 6, 2, '#F49BB0')}
        {/* armário */}
        <Box x={6} y={14} w={140} h={84} d={30} c={c1} top="#EFE6DA" side={dk(c1, 0.2)} />
        {R(4, 10, 144, 8, 3, '#F6EFE6')}
        {poly([[148, 10], [163, -2], [163, 6], [148, 18]], '#DCD2C4')}
        {/* pia embutida no tampo */}
        <path d="M54 6 H100 L106 1 H60 Z" fill={dk(METAL, 0.22)} />
        {R(14, 22, 38, 66, 4, lt(c1, 0.06))}
        {R(56, 22, 40, 66, 4, lt(c1, 0.06))}
        {R(100, 22, 40, 30, 4, lt(c1, 0.06))}
        {R(100, 58, 40, 30, 4, lt(c1, 0.06))}
        <Knob x={46} y={56} c={c2 === WHITE ? '#E9C46A' : WHITE} r={3} />
        <Knob x={62} y={56} c={c2 === WHITE ? '#E9C46A' : WHITE} r={3} />
        <Knob x={120} y={34} c={c2 === WHITE ? '#E9C46A' : WHITE} r={3} />
        <Knob x={120} y={70} c={c2 === WHITE ? '#E9C46A' : WHITE} r={3} />
        {R(10, 98, 136, 6, 2, dk(c1, 0.3))}
        <Shine x={18} y={28} h={24} />
      </>
    ),
  },
  arandela: {
    // arandela de parede: plaquinha de madeira com a vela acesa e o brilhinho
    vb: [0, 0, 50, 96],
    place: 'parede',
    art: (c1) => (
      <>
        <circle className="lamp-glow" cx={25} cy={24} r={20} fill="#FFE9A8" opacity={0.45} />
        <path d="M14 30 Q14 14 25 12 Q36 14 36 30 V78 Q36 86 25 88 Q14 86 14 78 Z" fill={c1} />
        <path d="M30 14 Q36 16 36 30 V78 Q36 86 25 88 Q32 82 32 74 V30 Q32 20 30 14 Z" fill={dk(c1, 0.14)} />
        <ellipse cx={25} cy={62} rx={8} ry={9} fill={WHITE} opacity={0.85} />
        {R(8, 70, 34, 6, 3, '#8A6A4E')}
        {R(19, 40, 12, 32, 3, CREAM)}
        {R(28, 40, 3, 32, 1.5, dk(CREAM, 0.1))}
        <path d="M25 40 V36" stroke={INK} strokeWidth={1.4} />
        <g className="lamp-glow"><path d="M25 36 Q19 30 25 20 Q31 30 25 36 Z" fill="#FFB347" />
        <path d="M25 34 Q22 30 25 25 Q28 30 25 34 Z" fill="#FFE27A" /></g>
      </>
    ),
  },
};
