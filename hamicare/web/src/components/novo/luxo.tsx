// Coleção Plus: as roupas mais bonitas e criativas da loja. Cada uma tem uma ideia só dela (a saia é o chapéu do
// cogumelo, o vestido é um pôr do sol, a barra é o fundo do aquário…), no mesmo molde liso e coladinho do ateliê.
import { type ReactNode } from 'react';
import { Botoes, Capuz, Estrela, Flor, GolaAlta, GolaBabado, GolaBoneca, GolaCamisa, GolaRedonda, GolaV, Laco, Lapela, OURO, W, cl, coracao, faixa, mg, ondas, tom, type Peca } from './pano';

type P2 = readonly [number, number];
/** Folhinhas em volta do pescoço (morango, melancia…). */
const Folhas = ({ c }: { c: string }) => <path d="M71 98Q100 113 129 98L139 109L124 111.5L119 123L108.6 114.6L100 127L91.4 114.6L81 123L76 111.5L61 109Z" fill={c} stroke={c} strokeWidth="4" strokeLinejoin="round" />;
const semente = ([x, y]: P2, c: string) => <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="1.9" ry="3.1" fill={c} />;
const Nuvem = ({ x, y, s = 1, c = W }: { x: number; y: number; s?: number; c?: string }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M-13 6Q-20 6 -19 0Q-18 -5 -12 -4.6Q-10 -12 -2 -11Q3 -15 8.6 -9.6Q17 -10 17 -2Q21 0 19 4Q18 6 14 6Z" fill={c} />;
/** Granulado colorido: pontos fixos, sem sorteio, para a peça ser sempre igual. */
const Granulado = ({ pts, cores }: { pts: [number, number, number][]; cores: string[] }) => <>{pts.map(([x, y, r], i) => <rect key={i} x={x - 3.4} y={y - 1.3} width="6.8" height="2.6" rx="1.3" transform={`rotate(${r} ${x} ${y})`} fill={cores[i % cores.length]} />)}</>;
const petala = 'M0 0C-12 7 -13 27 0 36C13 27 12 7 0 0Z';
/** Saia de pétalas: duas fileiras que abrem em leque a partir da cintura. */
const Petalas = ({ a, b, y = 143 }: { a: string; b: string; y?: number }) => (
  <g>
    {[-0.86, -0.5, -0.17, 0.17, 0.5, 0.86].map((k) => <path key={k} d={petala} fill={b} transform={`translate(${100 + k * 46} ${y + 3 - Math.abs(k) * 5}) rotate(${-k * 34}) scale(1.12 1.08)`} />)}
    {[-1, -0.68, -0.34, 0, 0.34, 0.68, 1].map((k) => <path key={k} d={petala} fill={a} transform={`translate(${100 + k * 41} ${y - Math.abs(k) * 4}) rotate(${-k * 38}) scale(1.02 .98)`} />)}
  </g>
);
const Girassol = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g transform={`translate(${x} ${y})`}>{Array.from({ length: 11 }, (_, i) => <ellipse key={i} rx={r * 0.24} ry={r * 0.46} cy={-r * 0.72} transform={`rotate(${(i * 360) / 11})`} fill={i % 2 ? '#F9B933' : '#FFD25A'} />)}<circle r={r * 0.5} fill="#8A5530" /><circle r={r * 0.3} fill="#A66B3E" /></g>
);
const Peixe = ({ x, y, s = 1, c, v }: { x: number; y: number; s?: number; c: string; v?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${v ? -s : s} ${s})`}><path d="M7 0L15 -6.4Q17 0 15 6.4Z" fill={tom(c, 0.12)} stroke={tom(c, 0.12)} strokeWidth="1.6" strokeLinejoin="round" /><ellipse rx="10" ry="6.6" fill={c} /><path d="M1 -6.4Q4.6 0 1 6.4" fill="none" stroke={W} strokeWidth="2.6" /><circle cx="-5" cy="-1.2" r="1.4" fill="#33283F" /></g>
);
/** Uma rodela de limão. */
const Rodela = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g transform={`translate(${x} ${y})`}><circle r={r} fill="#F9C130" /><circle r={r * 0.82} fill="#FFF7D6" />{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} transform={`rotate(${a})`} d={`M0 ${-r * 0.1}L${r * 0.32} ${-r * 0.64}Q0 ${-r * 0.82} ${-r * 0.32} ${-r * 0.64}Z`} fill="#FFDF5E" stroke="#FFDF5E" strokeWidth={r * 0.07} strokeLinejoin="round" />)}</g>
);
const pontos = (pts: P2[], r: number, c: string) => <g fill={c}>{pts.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}</g>;
const Capa = ({ c, forro }: { c: string; forro?: string }) => <g><path d="M70 100C52 118 38 152 31 178Q30 183 35 184Q100 197 165 184Q170 183 169 178C162 152 148 118 130 100Z" fill={c} />{forro && <path d="M44 146L31 178Q30 183 35 184Q100 197 165 184Q170 183 169 178L156 146Q158 164 152 172Q100 184 48 172Q42 164 44 146Z" fill={forro} />}</g>;
/** Dragona de farda. */
const Dragona = ({ c }: { c: string }) => <g>{[-1, 1].map((k) => <g key={k} transform={`translate(${100 + k * 31} 108) rotate(${k * 24})`}><rect x="-10" y="-5" width="20" height="8" rx="4" fill={c} />{[-7, -2.4, 2.4, 7].map((x) => <rect key={x} x={x - 1.5} y="1" width="3" height="7" rx="1.5" fill={tom(c, 0.12)} />)}</g>)}</g>;
const pluma = 'M0 0C-13 -14 -15 -44 0 -58C15 -44 13 -14 0 0Z';
const vest = (o: Partial<Peca>): Peca => ({ corpo: 'vestido', cor: (t) => t.a, manga: (t) => mg(tom(t.a, 0.06)), ...o });
const zigue = (y: number, h: number, passo: number, x0 = 36, x1 = 164) => { let d = `M${x0} ${y}`; for (let x = x0, i = 0; x < x1; x += passo, i++) d += `L${x + passo} ${y + (i % 2 ? 0 : h)}`; return d; };
const Cereja = ({ x, y }: { x: number; y: number }): ReactNode => <g><path d={`M${x} ${y - 5}q2 -8 8 -9`} fill="none" stroke="#7A9E4E" strokeWidth="2.2" strokeLinecap="round" /><circle cx={x} cy={y} r="6.4" fill="#E2445A" /><circle cx={x - 2} cy={y - 2.2} r="1.6" fill="#FF97A5" /></g>;

/** Ordem de cima para baixo da loja: as primeiras são a vitrine. */
export const LUXO: Record<string, Peca> = {
  'v-morango': vest({
    manga: (t) => ({ c: tom(t.a, 0.05), punho: '#5DB56B' }),
    arte: (t) => <>{([[82, 126], [118, 126], [100, 134], [78, 150], [100, 153], [122, 150], [64, 162], [87, 166], [113, 166], [136, 162]] as P2[]).map((p) => semente(p, '#FFE29A'))}{ondas(W, 180, 6.6, 11, 54)}{ondas(tom(t.a, 0.04), 173, 6.6, 11, 53)}</>,
    gola: () => <><Folhas c="#5DB56B" /><Flor x={100} y={109} r={7} c={W} /></>,
  }),
  'v-por-do-sol': vest({
    cor: () => '#7B6BD0', manga: () => ({ c: '#6F5FC6', punho: '#F58CA6' }),
    arte: () => <><path d="M20 128Q100 138 180 128V200H20Z" fill="#B679CE" /><path d="M20 138Q100 148 180 138V200H20Z" fill="#F07FA6" /><path d="M20 148Q100 158 180 148V200H20Z" fill="#FF9E8A" /><path d="M20 158Q100 168 180 158V200H20Z" fill="#FFC27A" /><circle cx="100" cy="166" r="14" fill="#FFF0B8" /><path d="M20 169Q100 178 180 169V200H20Z" fill="#4F63B8" /><path d="M84 176H116M90 181H110" stroke="#FFD99A" strokeWidth="2.6" strokeLinecap="round" /><Nuvem x={67} y={156} s={0.62} c="#FFE6E0" /><Nuvem x={136} y={150} s={0.54} c="#FFE6E0" />{([[84, 121], [116, 120]] as P2[]).map(([x, y]) => <Estrela key={x} x={x} y={y} r={3} c="#FFF0B8" />)}</>,
    gola: () => <><path d="M72 99Q100 123 128 99" fill="none" stroke="#FFD99A" strokeWidth="5" strokeLinecap="round" /><circle cx="100" cy="112" r="4.4" fill="#FFF0B8" /></>,
  }),
  'v-cogumelo': {
    corpo: 'curta', cor: () => '#FFF4E1', manga: (t) => ({ c: '#F7E8CF', punho: t.a, longa: true }), baixo: 'saia', corBaixo: () => '#F3DFC0',
    arte: (t) => <><Botoes y={126} n={2} d={9} c={t.a} r={2.2} /></>,
    gola: (t) => <><path d="M41 172C38 150 60 137 100 137C140 137 162 150 159 172Q158 178 150 178Q100 186 50 178Q42 178 41 172Z" fill={t.a} />{([[72, 154, 7], [101, 160, 9], [130, 153, 7], [52, 168, 5], [82, 173, 4.6], [120, 174, 4.6], [149, 168, 5], [99, 143, 4]] as const).map(([x, y, r]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx={r} ry={r * 0.86} fill="#FFF7EA" />)}<GolaBoneca c={W} /><Laco x={100} y={113} s={0.56} c={t.a} /></>,
  },
  'v-galaxia': vest({
    manga: (t) => ({ c: tom(t.a, 0.09), punho: '#C9B4FF' }),
    arte: () => <><path d="M20 150Q60 138 100 152T180 146V200H20Z" fill="#4A3FA0" /><path d="M20 166Q64 154 104 167T180 162V200H20Z" fill="#6C56C4" /><circle cx="74" cy="161" r="9" fill="#FF9DB8" /><path d="M58 166Q74 170 91 154" fill="none" stroke="#FFE39A" strokeWidth="3.4" strokeLinecap="round" /><circle cx="126" cy="168" r="6" fill="#8FE0D8" /><circle cx="124" cy="166.6" r="1.8" fill="#6CC7BF" />{([[84, 126, 3.4], [118, 130, 4.2], [104, 146, 3], [140, 153, 3.4], [102, 173, 3.2], [56, 174, 2.8], [148, 172, 2.8]] as const).map(([x, y, r]) => <Estrela key={`${x}${y}`} x={x} y={y} r={r} c="#FFE39A" />)}{pontos([[95, 132], [68, 142], [128, 146], [90, 178], [116, 156]], 1.3, W)}</>,
    gola: () => <><path d="M72 99Q100 122 128 99" fill="none" stroke="#C9B4FF" strokeWidth="5" strokeLinecap="round" /><path d="M107 119a8.4 8.4 0 1 1 -9.4 -10a6.8 6.8 0 0 0 9.4 10z" fill="#FFE39A" /></>,
  }),
  'v-margarida': {
    corpo: 'curta', cor: (t) => t.a, manga: () => ({ c: '#F4F0FB', punho: '#E2DAF3' }), baixo: 'saia', corBaixo: () => '#E8E0F7', padrao: (t) => ['bolas', tom(t.a, 0.09)],
    gola: () => <><Petalas a={W} b="#E8E0F7" /><path d="M56 141Q100 151 144 141L145 148Q100 158 55 148Z" fill="#7BC47A" /><path d="M126 148q10 2 13 11q-10 0 -13 -11z" fill="#7BC47A" /><GolaBabado c={W} /></>,
  },
  'v-aquario': vest({
    manga: (t) => ({ c: cl(t.a, 0.22), punho: W }),
    arte: (t) => <><path d="M20 126q8 -6 16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0V200H20Z" fill={tom(t.a, 0.1)} /><path d="M20 176Q60 168 100 175T180 173V200H20Z" fill="#FFE1A6" /><path d="M60 177q-6 -9 0 -16q5 -7 0 -14M69 178q6 -8 1 -15M141 176q6 -9 0 -16q-4 -6 1 -12" fill="none" stroke="#4FB58B" strokeWidth="4.4" strokeLinecap="round" /><Peixe x={89} y={150} s={0.95} c="#FF9B57" /><Peixe x={121} y={163} s={0.78} c="#FF7FA0" v />{pontos([[78, 137], [104, 139], [109, 133], [133, 147]], 2.4, cl(t.a, 0.75))}<Estrela x={100} y={179} r={4.4} c="#FF8F7C" /></>,
    gola: () => <><GolaBoneca c={W} /><circle cx="100" cy="115" r="4.4" fill="#FFF3D2" /></>,
  }),
  'v-cupcake': {
    corpo: 'curta', cor: (t) => t.a, manga: (t) => ({ c: cl(t.a, 0.28), punho: W }), baixo: 'saia', corBaixo: () => '#B9E4DC',
    gola: (t) => <><path d="M45 150Q100 160 155 150L145 179Q144 182.4 140 183Q100 190 60 183Q56 182.4 55 179Z" fill="#8FD3C7" /><path d="M60 154L67 184M76 156L80 187M92 157L93.4 188M108 157L106.6 188M124 156L120 187M140 154L133 184" stroke="#A9E1D7" strokeWidth="6.4" strokeLinecap="round" /><g fill={cl(t.a, 0.35)}>{[-1, -0.72, -0.43, -0.14, 0.14, 0.43, 0.72, 1].map((k) => <circle key={k} cx={100 + k * 47} cy={152.6 - k * k * 5} r="8.6" />)}<path d="M52 136Q100 146 148 136L150 152Q100 160 50 152Z" /></g><g fill={cl(t.a, 0.6)}>{[-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((k) => <circle key={k} cx={100 + k * 40} cy={140 - k * k * 5} r="7.4" />)}</g><Granulado pts={[[66, 146, 30], [80, 151, -40], [95, 147, 15], [110, 152, 70], [124, 147, -25], [137, 146, 40], [78, 137, 60], [101, 137, -30], [122, 136, 20]]} cores={['#FF6F91', '#FFD25A', '#7FB8F5', '#B493F0']} /><GolaBabado c={W} /><Cereja x={100} y={118} /></>,
  },
  'v-carnaval': {
    corpo: 'regata', cor: (t) => t.a, baixo: 'tule', corBaixo: (t) => t.b, foto: [116, 196],
    atras: (t) => <g>{([-98, -77, -56, -34, -12, 12, 34, 56, 77, 98] as const).map((a, i) => <g key={a} transform={`translate(100 124) rotate(${a})`}><path d={pluma} transform="translate(0 -8) scale(1.2 1.48)" fill={['#FF7FA6', '#FFC44F', '#5CCBB8', '#8E7CF0', '#FF7FA6', '#FF7FA6', '#8E7CF0', '#5CCBB8', '#FFC44F', '#FF7FA6'][i]} /><path d="M0 -24V-66" stroke="#FFFFFF" strokeOpacity=".45" strokeWidth="2.6" strokeLinecap="round" /><circle cx="0" cy="-79" r="5" fill={t.b} /></g>)}</g>,
    arte: () => <>{pontos([[76, 124], [88, 128], [112, 128], [124, 124], [82, 138], [100, 136], [118, 138], [70, 148], [92, 150], [108, 150], [130, 148]], 2.2, '#FFE8A8')}</>,
    gola: (t) => <><path d="M54 146Q100 157 146 146L147 154Q100 165 53 154Z" fill={OURO} />{pontos([[68, 153], [84, 156], [100, 157.4], [116, 156], [132, 153]], 2.6, '#FF7FA6')}<path d="M71 99Q100 127 129 99" fill="none" stroke={OURO} strokeWidth="8" strokeLinecap="round" /><path d={coracao(100, 119, 7)} fill={t.b} /></>,
  },
  'v-nuvem': {
    corpo: 'blusa', cor: (t) => t.a, manga: (t) => ({ c: tom(t.a, 0.05), punho: W, longa: true }),
    arte: () => <><g fill="none" strokeWidth="5.4">{['#FF8FA8', '#FFC27A', '#FFE48A', '#9BDCA8', '#A99BF0'].map((c, i) => <path key={c} d={`M${74 + i * 5} 152A${26 - i * 5} ${26 - i * 5} 0 0 1 ${126 - i * 5} 152`} stroke={c} />)}</g>{ondas(W, 163, 9, 9, 50)}<Nuvem x={74} y={153} s={0.72} /><Nuvem x={127} y={153} s={0.72} /></>,
    gola: () => <GolaBabado c={W} />,
  },
  'v-joaninha': vest({
    manga: () => mg('#3B3445', '#5A5068'),
    arte: (t) => <><path d="M100 104V200" stroke="#3B3445" strokeWidth="4" />{([[80, 131, 5.6], [120, 131, 5.6], [73, 152, 7], [127, 152, 7], [90, 165, 5.4], [110, 165, 5.4], [58, 170, 5.4], [142, 170, 5.4]] as const).map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill="#3B3445" />)}{ondas('#3B3445', 182, 5.4, 13, 56)}<path d="M36 141Q100 150 164 141" fill="none" stroke={tom(t.a, 0.16)} strokeWidth="3" /></>,
    gola: () => <><GolaBoneca c="#3B3445" /><Laco x={100} y={114} s={0.56} c="#FFF3EC" /></>,
  }),
  'v-principe': {
    corpo: 'curta', cor: (t) => t.a, manga: (t) => ({ c: tom(t.a, 0.04), punho: OURO, longa: true }), barra: () => OURO, baixo: 'calca', corBaixo: (t) => t.b, arteBaixo: () => <path d="M58 150L62 190M142 150L138 190" stroke={OURO} strokeWidth="4" />,
    arte: (t) => <><path d="M66 100L84 98L146 150L134 160Z" fill="#6FA8F0" /><path d="M70 99L142 157" stroke="#93C0F8" strokeWidth="3" />{[124, 135, 146].map((y) => <g key={y}><circle cx="91" cy={y} r="2.6" fill={OURO} /><circle cx="109" cy={y} r="2.6" fill={OURO} /></g>)}<path d="M124 121l-6 3l6 3l6 -3z" fill={t.b} /><Estrela x={124} y={125} r={5.4} c={OURO} /></>,
    gola: () => <><Dragona c={OURO} /><GolaAlta c={W} /><path d="M72 105Q100 118 128 105" fill="none" stroke={OURO} strokeWidth="3" strokeLinecap="round" /></>,
  },
  'v-girassol': vest({
    cor: () => '#FFF6E2', manga: () => ({ c: '#FBEBCB', punho: '#6FAE6A' }),
    arte: () => <><path d="M66 186Q62 172 68 162M100 188V160M134 186Q138 172 132 162" stroke="#6FAE6A" strokeWidth="4" fill="none" /><path d="M100 176q8 -8 14 -5q-3 8 -14 5zM68 176q-9 -7 -14 -3q4 7 14 3zM133 177q8 -8 13 -4q-4 7 -13 4z" fill="#6FAE6A" /><Girassol x={68} y={160} r={12.4} /><Girassol x={100} y={157} r={14.4} /><Girassol x={132} y={160} r={12.4} />{faixa('#6FAE6A', 139, 5)}</>,
    gola: () => <g>{Array.from({ length: 11 }, (_, i) => { const a = -78 + i * 15.6; return <path key={i} d="M0 0C-7.4 5 -7.4 15 0 20.6C7.4 15 7.4 5 0 0Z" transform={`translate(${100 + Math.sin((a * Math.PI) / 180) * 27} ${99 + Math.cos((a * Math.PI) / 180) * 9.6}) rotate(${-a})`} fill={i % 2 ? '#F9B933' : '#FFD25A'} />; })}<path d="M73 98Q100 114 127 98" fill="none" stroke="#8A5530" strokeWidth="6" strokeLinecap="round" /></g>,
  }),
  'v-pipoca': {
    corpo: 'longa', cor: () => W, manga: () => ({ c: '#FFF3D0', punho: '#FFE09A' }),
    arte: (t) => <><path d="M70 90L58 200H72L80 90ZM94 90L92 200H108L106 90ZM120 90L128 200H142L130 90Z" fill={t.a} /><path d="M50 90L30 200H44L62 90ZM138 90L156 200H170L150 90Z" fill={t.a} /><ellipse cx="100" cy="149" rx="21" ry="13" fill="#FFD25A" /><ellipse cx="100" cy="149" rx="17.4" ry="9.8" fill={W} /><path d={coracao(100, 149, 6.6)} fill={t.a} /></>,
    gola: () => <g>{([[70, 106, 8], [81, 112, 9], [93, 116, 9], [107, 116, 9], [119, 112, 9], [130, 106, 8], [76, 102, 7], [88, 107, 8], [100, 109, 8], [112, 107, 8], [124, 102, 7]] as const).map(([x, y, r], i) => <g key={i}><circle cx={x} cy={y} r={r} fill={i > 5 ? '#FFFDF4' : '#FFDF94'} />{i > 5 && <path d={`M${x - 3} ${y + 1}q3 3 6 0`} fill="none" stroke="#F2BE58" strokeWidth="2.4" strokeLinecap="round" />}</g>)}</g>,
  },
  'v-heroi': {
    corpo: 'curta', cor: (t) => t.a, manga: (t) => ({ c: tom(t.a, 0.06), punho: t.b, longa: true }), baixo: 'calca', corBaixo: (t) => t.a,
    atras: (t) => <Capa c={t.b} forro={tom(t.b, 0.12)} />,
    arteBaixo: (t) => <path d="M40 176H160V190H40Z" fill={t.b} />,
    arte: () => <><path d="M100 118L117 124Q117 139 100 147Q83 139 83 124Z" fill="#FFE08A" stroke="#FFE08A" strokeWidth="4" strokeLinejoin="round" /></>,
    gola: (t) => <><Estrela x={100} y={130.6} r={9} c={t.b} /><path d="M53 152Q100 162 147 152V160Q100 170 53 160Z" fill="#FFC94F" /><rect x="90" y="153" width="20" height="13" rx="5" fill="#FFE9A8" /><path d="M71 99Q100 119 129 99L132 107Q100 128 68 107Z" fill={t.b} stroke={t.b} strokeWidth="3" strokeLinejoin="round" /></>,
  },
  'v-cisne': {
    corpo: 'regata', cor: () => '#E9ECFB', baixo: 'tule', corBaixo: () => '#D9DEF6',
    arte: () => <><path d={zigue(139, 6, 8)} fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinejoin="round" /><path d={zigue(128, 6, 8, 40, 160)} fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinejoin="round" /></>,
    gola: () => <><g>{[-1, 1].map((k) => [0, 1, 2, 3].map((i) => <path key={`${k}${i}`} transform={`translate(${100 + k * (24 + i * 2.6)} ${99 + i * 4.8}) scale(${k} 1) rotate(${-34 + i * 16})`} d="M0 -5C7 -5 18 -3 21 1C15 6 6 6 0 5Z" fill={i % 2 ? '#DDE1F7' : W} />))}</g><path d="M54 146Q100 157 146 146L147 153Q100 164 53 153Z" fill="#B9C2EC" /><path d="M72 99Q100 124 128 99" fill="none" stroke="#B9C2EC" strokeWidth="5" strokeLinecap="round" /><path d="M100 109l6 7l-6 8l-6 -8z" fill="#7FA8F2" stroke="#7FA8F2" strokeWidth="2" strokeLinejoin="round" /><path d="M100 146l5 6l-5 7l-5 -7z" fill="#7FA8F2" stroke="#7FA8F2" strokeWidth="2" strokeLinejoin="round" /></>,
  },
  'v-campo': vest({
    cor: () => '#BFE4F8', manga: () => ({ c: '#A9D8F3', punho: W }),
    arte: () => <><circle cx="124" cy="131" r="8" fill="#FFD766" /><Nuvem x={82} y={131} s={0.62} /><path d="M20 152Q62 138 104 152T180 148V200H20Z" fill="#A9DC93" /><path d="M20 166Q70 150 120 166T180 164V200H20Z" fill="#82C77C" /><path d="M112 148h15v11h-15z" fill="#FFF6E8" /><path d="M109 149l10.5 -9l10.5 9z" fill="#E8735F" stroke="#E8735F" strokeWidth="2" strokeLinejoin="round" /><path d="M117 153h5v6h-5z" fill="#A66B3E" /><path d="M119 159Q112 170 126 190" stroke="#F6E7B8" strokeWidth="5" fill="none" />{([[60, 170, '#FF8FB0'], [76, 176, W], [92, 170, '#FFD766'], [104, 179, '#FF8FB0'], [138, 174, W], [148, 170, '#FF8FB0'], [66, 180, '#FFD766']] as const).map(([x, y, c]) => <Flor key={x} x={x} y={y} r={4.2} c={c} m={c === '#FFD766' ? '#E8735F' : OURO} />)}</>,
    gola: () => <GolaBoneca c={W} />,
  }),
  'v-donut': {
    corpo: 'blusa', cor: () => '#E2A868', manga: (t) => ({ c: tom(t.a, 0.05), punho: '#E2A868', longa: true }), barra: () => '#CF9252',
    arte: (t) => <><path d="M30 80H170V134Q164 146 157 137Q151 129 144 137Q138 152 130 140Q123 131 116 140Q108 156 99 142Q92 133 84 141Q75 153 68 140Q61 130 54 137Q46 146 30 134Z" fill={t.a} /><path d="M70 122q3 -7 10 -9" stroke={cl(t.a, 0.6)} strokeWidth="4" strokeLinecap="round" fill="none" /><Granulado pts={[[78, 131, 30], [92, 126, -45], [106, 133, 10], [120, 125, 60], [131, 134, -20], [66, 131, 70], [88, 135, 5], [112, 136, -50], [100, 119, 35], [117, 116, 45]]} cores={['#FFF6E4', '#FFE07A', '#8FD0F5', '#8E6BE0']} /></>,
    gola: (t) => <GolaRedonda c={cl(t.a, 0.5)} l={8} />,
  },
  'v-circo': {
    corpo: 'curta', cor: (t) => t.a, manga: (t) => ({ c: tom(t.a, 0.06), punho: OURO, longa: true }), baixo: 'calca', corBaixo: () => W, arteBaixo: () => <path d="M50 140V190M64 140V190M78 140V190M92 140V190M108 140V190M122 140V190M136 140V190M150 140V190" stroke="#3B3445" strokeWidth="6" />,
    arte: () => <><path d="M84 96H116L108 160H92Z" fill="#3B3445" />{[126, 137, 148].map((y) => <path key={y} d={`M78 ${y}H122`} stroke={OURO} strokeWidth="3.4" strokeLinecap="round" />)}{[126, 137, 148].map((y) => <g key={y} fill={OURO}><circle cx="78" cy={y} r="3.2" /><circle cx="122" cy={y} r="3.2" /></g>)}</>,
    gola: () => <><Dragona c={OURO} /><GolaCamisa c={W} /><Laco x={100} y={114} s={0.7} c="#8E6BE0" pontas={false} /></>,
  },
  'v-limonada': vest({
    cor: () => '#A9DAF2', manga: () => ({ c: '#98D0EC', punho: W }),
    arte: () => <><Rodela x={70} y={163} r={10} /><Rodela x={102} y={157} r={11} /><Rodela x={133} y={164} r={10} /><Rodela x={86} y={126} r={6} /><path d="M81 171q8 -5 14 1q-8 5 -14 -1zM114 171q8 -5 13 1q-8 4 -13 -1z" fill="#6DBB6E" />{ondas(W, 181, 5.6, 13, 55)}{faixa(W, 140, 5)}</>,
    gola: () => <><GolaBabado c={W} /><Laco x={100} y={141} s={0.66} c="#6DBB6E" /></>,
  }),
  'v-hanbok': {
    corpo: 'vestido', cor: (t) => t.b, manga: () => ({ c: '#FFF1DE', punho: '#8E6BE0', longa: true }),
    arte: (t) => <><path d="M30 86H170V131Q100 143 30 131Z" fill="#FFF7EA" /><path d="M70 140L56 200M85 143L78 200M100 144V200M115 143L122 200M130 140L144 200" stroke={tom(t.b, 0.09)} strokeWidth="3" /><path d="M30 171Q100 186 170 171V177Q100 192 30 177Z" fill="#FFE2A0" />{([[72, 160], [128, 160]] as P2[]).map(([x, y]) => <Flor key={x} x={x} y={y} r={6.4} c="#FFE6EE" />)}</>,
    gola: (t) => <><path d="M74 99L108 130" stroke={t.a} strokeWidth="8" strokeLinecap="round" /><path d="M126 99L94 130" stroke={t.a} strokeWidth="8" strokeLinecap="round" /><path d="M75 97.4L100 121L125 97.4" fill="none" stroke={W} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><path d="M103 130L99 176L106.6 178L110 131ZM109 130L118 166L125 163.6L115 128Z" fill={t.a} /><path d="M107 129C100 119 90 120 89 126C88.6 131 98 133 107 129Z" fill={tom(t.a, 0.08)} /><circle cx="107.6" cy="129" r="4.6" fill={tom(t.a, 0.15)} /></>,
  },
  'v-cacto': {
    corpo: 'curta', cor: (t) => t.a, manga: (t) => mg(tom(t.a, 0.05), undefined, true), baixo: 'saia', corBaixo: () => '#C9744F',
    arte: (t) => <><path d="M74 104Q66 126 72 160M91 108V160M109 108V160M126 104Q134 126 128 160" stroke={tom(t.a, 0.12)} strokeWidth="3" fill="none" /><path d="M82 120v5M100 124v5M118 120v5M82 135v5M100 139v5M118 135v5M68 134v5M132 134v5" stroke="#F6FBE4" strokeWidth="2.4" strokeLinecap="round" /></>,
    gola: () => <><path d="M50 152H150L144 179Q143 182.6 139 183.2Q100 190 61 183.2Q57 182.6 56 179Z" fill="#DE8A62" /><path d="M46 146Q45 142 49 142Q100 152 151 142Q155 142 154 146L152 157Q100 167 48 157Z" fill="#EA9C74" /><path d="M66 169q8 -7 16 0t16 0t16 0t16 0" fill="none" stroke="#F7D4B4" strokeWidth="3.4" strokeLinecap="round" />{([[76, 105, 8, '#FF86AE'], [90, 111.6, 7, '#FFC2D6'], [104, 112.6, 8, '#FF86AE'], [118, 108.6, 7, '#FFC2D6'], [128, 102, 6.4, '#FF86AE']] as const).map(([x, y, r, c]) => <Flor key={x} x={x} y={y} r={r} c={c} />)}</>,
  },
  'v-pirata': {
    corpo: 'longa', cor: (t) => t.a, manga: (t) => ({ c: tom(t.a, 0.07), punho: OURO, longa: true }), barra: () => OURO,
    arte: () => <><path d="M86 96L80 200H120L114 96Z" fill={W} />{[122, 133, 144].map((y) => <path key={y} d={`M80 ${y}H120`} stroke="#4A6BB5" strokeWidth="5" />)}<path d="M84 98L78 200M116 98L122 200" stroke={OURO} strokeWidth="3.4" />{[128, 144].map((y) => <g key={y} fill={OURO}><circle cx="70" cy={y} r="3" /><circle cx="130" cy={y} r="3" /></g>)}<path d="M40 150Q100 160 160 150V160Q100 170 40 160Z" fill="#5B3B2C" /><rect x="90" y="151" width="20" height="14" rx="3.4" fill={OURO} /><rect x="95" y="155" width="10" height="6" rx="1.6" fill="#5B3B2C" /></>,
    gola: (t) => <><path d="M74 96L62 104L70 120L80 122L88 134L90 108ZM126 96L138 104L130 120L120 122L112 134L110 108Z" fill={tom(t.a, 0.14)} stroke={tom(t.a, 0.14)} strokeWidth="3" strokeLinejoin="round" /><path d="M88 104Q100 112 112 104L110 113Q113 119 107 121Q100 128 93 121Q87 119 90 113Z" fill="#F7F1FA" /></>,
  },
  'v-melancia': vest({
    manga: () => ({ c: '#63B871', punho: '#E9F7D8' }),
    arte: () => <>{([[82, 126], [118, 126], [100, 133], [74, 151], [92, 155], [109, 155], [127, 151], [64, 162], [137, 162], [100, 166]] as P2[]).map((p) => semente(p, '#5B3340'))}<path d="M20 167Q100 183 180 167V200H20Z" fill="#EDF9DC" /><path d="M20 172Q100 188 180 172V200H20Z" fill="#63B871" /></>,
    gola: () => <><path d="M73 98Q100 122 127 98" fill="none" stroke="#63B871" strokeWidth="9" strokeLinecap="round" /><Laco x={100} y={141} s={0.6} c="#63B871" /></>,
  }),
  'v-patchwork': {
    corpo: 'curta', cor: () => '#FFF3DC', manga: () => ({ c: '#F9E7C6', punho: '#F0A15E', longa: true }), padrao: () => ['bolas', '#F8D99E'], baixo: 'calca', corBaixo: (t) => t.a,
    arteBaixo: () => <><path d="M46 158h24v16h-24z" fill="#FF9DB4" /><path d="M126 164h24v18h-24z" fill="#FFD25A" /><path d="M80 170h18v18h-18z" fill="#8FD3A6" /><path d="M48 160h20v12h-20zM128 166h20v14h-20zM82 172h14v14h-14z" fill="none" stroke={W} strokeWidth="1.8" strokeDasharray="3 2.6" /></>,
    gola: (t) => <g><path d="M79 126H121L124 151H76Z" fill="#FF9F7A" stroke="#FF9F7A" strokeWidth="4" strokeLinejoin="round" /><path d="M100 124H121L124 153H100Z" fill="#B9A3F0" stroke="#B9A3F0" strokeWidth="3" strokeLinejoin="round" /><path d="M82 126L73 102" stroke="#FF9F7A" strokeWidth="7" strokeLinecap="round" /><path d="M118 126L127 102" stroke="#B9A3F0" strokeWidth="7" strokeLinecap="round" /><path d="M54.6 150Q100 158 145.4 150V161Q100 168 54.6 161Z" fill={t.a} /><path d={coracao(100, 138, 9.6)} fill="#FFF3DC" /><path d={coracao(100, 138, 7)} fill="none" stroke="#FF7F9C" strokeWidth="1.8" strokeDasharray="3 2.4" /><circle cx="82" cy="128" r="3" fill={W} /><circle cx="118" cy="128" r="3" fill={W} /></g>,
  },
  'v-cavaleiro': {
    corpo: 'curta', cor: () => '#D5DBE8', manga: () => ({ c: '#C3CBDC', punho: '#A9B3C8', longa: true }), baixo: 'calca', corBaixo: () => '#C3CBDC',
    atras: (t) => <Capa c={t.b} />,
    arteBaixo: () => <path d="M40 172H160" stroke="#A9B3C8" strokeWidth="5" />,
    gola: (t) => <><path d="M79 112H121V160Q121 164 118 165L103 176Q100 178 97 176L82 165Q79 164 79 160Z" fill={t.a} /><path d="M83 112V160L100 172L117 160V112" fill="none" stroke={OURO} strokeWidth="2.6" /><path d="M54 149Q100 158 146 149V156Q100 165 54 156Z" fill="#8A5A3B" /><circle cx="100" cy="157" r="5.6" fill={OURO} /><path d={coracao(100, 135, 9)} fill={W} /><path d="M69 98Q100 118 131 98L134 109Q100 131 66 109Z" fill="#E6EAF3" stroke="#E6EAF3" strokeWidth="3" strokeLinejoin="round" />{pontos([[76, 110], [124, 110]], 2.4, '#A9B3C8')}</>,
  },
  'v-ovo': {
    corpo: 'blusa', cor: (t) => t.a, barra: (t) => t.ae, manga: (t) => mg(tom(t.a, 0.06), t.ae, true),
    arte: (t) => <><path d="M78 126C88 118 108 119 117 125C127 131 127 142 120 148C112 157 92 156 82 150C71 144 69 133 78 126Z" fill={W} /><circle cx="101" cy="137" r="9.6" fill="#FFC23D" /><circle cx="97.6" cy="133.6" r="2.6" fill="#FFE59C" /><path d="M64 147q5 -4 9 0M127 124q5 -4 9 0" stroke={cl(t.a, 0.5)} strokeWidth="3" strokeLinecap="round" fill="none" /></>,
    gola: (t) => <Capuz c={cl(t.a, 0.24)} fio="#FFC23D" />,
  },
  'v-detetive': {
    corpo: 'longa', cor: (t) => t.a, padrao: (t) => ['xadrez', cl(t.a, 0.35), '#A8683E'], manga: (t) => ({ c: tom(t.a, 0.06), punho: t.b, longa: true, padrao: ['xadrez', cl(t.a, 0.3), '#A8683E'] }),
    arte: (t) => <><path d="M100 104V200" stroke={t.b} strokeWidth="2.6" /><path d="M40 146Q100 155 160 146V154Q100 163 40 154Z" fill={t.b} /><rect x="92" y="148" width="16" height="11" rx="3" fill={OURO} /></>,
    gola: (t) => <><path d="M72 97Q60 100 54 124Q53 129 58 130Q100 141 142 130Q147 129 146 124Q140 100 128 97Q100 118 72 97Z" fill={tom(t.a, 0.1)} /><path d="M57 128Q100 139 143 128" fill="none" stroke={t.b} strokeWidth="3.4" /><GolaCamisa c={t.b} /><Botoes y={126} n={1} c={OURO} r={3} /></>,
  },
  'v-piquenique': vest({
    padrao: (t) => ['xadrez', cl(t.a, 0.62), cl(t.a, 0.62)], manga: (t) => ({ c: t.a, punho: W, padrao: ['xadrez', cl(t.a, 0.62), cl(t.a, 0.62)] }),
    arte: () => <><path d="M78 140Q100 145 122 140L130 172Q100 181 70 172Z" fill={W} /><g fill={W}>{[70, 80, 90, 100, 110, 120, 130].map((x, i) => <circle key={x} cx={x} cy={[171, 174, 176, 176.6, 176, 174, 171][i]} r="5.4" />)}</g><path d="M86 160h28l-3 12q-11 3 -22 0z" fill="#D9A25F" /><path d="M88 164h24M89.4 168h21" stroke="#B97F42" strokeWidth="1.8" /><Flor x={92} y={157} r={5} c="#FF8FB0" /><Flor x={101} y={155} r={5.4} c="#FFD25A" m="#E8735F" /><Flor x={110} y={157} r={5} c="#B493F0" />{faixa(W, 139, 6)}</>,
    gola: (t) => <><GolaBoneca c={W} /><Laco x={100} y={114} s={0.56} c={t.ae} /></>,
  }),
  'v-gala-estrelas': {
    corpo: 'curta', cor: () => W, manga: (t) => mg(tom(t.a, 0.05), W, true), baixo: 'calca', corBaixo: (t) => t.a,
    arte: (t) => <><path d="M40 80H86L99 146L99 200H40ZM160 80H114L101 146L101 200H160Z" fill={t.a} />{([[70, 126], [80, 142], [62, 144], [130, 126], [120, 142], [138, 144], [74, 112], [126, 112]] as P2[]).map(([x, y]) => <Estrela key={`${x}${y}`} x={x} y={y} r={2.6} c="#FFE39A" />)}<Botoes y={150} n={1} c="#FFE39A" r={2.4} /></>,
    gola: () => <><Lapela c="#FFE39A" camisa={W} /><Laco x={100} y={114} s={0.7} c="#FFE39A" pontas={false} /></>,
  },
  // ------------------------------------------------ roupa do dia a dia, no capricho
  'v-varsity': {
    corpo: 'blusa', cor: (t) => t.a, barra: (t) => tom(t.a, 0.16), manga: (t) => ({ c: t.b, punho: tom(t.a, 0.16), longa: true }),
    arte: (t) => <><path d="M58 163Q100 174 142 163" fill="none" stroke={t.b} strokeWidth="2.6" /><path d="M100 106V200" stroke={tom(t.a, 0.2)} strokeWidth="2.4" /><Botoes y={124} n={4} d={11.6} c={t.b} r={2.2} /><Estrela x={123} y={129} r={8.4} c={t.b} /><Estrela x={123} y={129} r={4.4} c={t.a} /><path d="M66 146L80 141M120 141L134 146" stroke={t.b} strokeWidth="4" strokeLinecap="round" /></>,
    gola: (t) => <><path d="M73.4 98.6Q100 124 126.6 98.6" fill="none" stroke={tom(t.a, 0.16)} strokeWidth="10" strokeLinecap="round" /><path d="M73.4 98.6Q100 124 126.6 98.6" fill="none" stroke={t.b} strokeWidth="2.4" strokeLinecap="round" /></>,
  },
  'v-xadrez-aberta': {
    corpo: 'blusa', cor: (t) => t.a, padrao: (t) => ['xadrez', t.b, W], manga: (t) => ({ c: t.a, punho: tom(t.a, 0.18), longa: true, padrao: ['xadrez', t.b, W] }),
    arte: (t) => <><path d="M88 90L82 200H118L112 90Z" fill="#FFF8EC" /><path d={coracao(100, 134, 8)} fill={t.b} /><path d="M86.6 104L81.4 200M113.4 104L118.6 200" stroke={tom(t.a, 0.2)} strokeWidth="3" /></>,
    gola: (t) => <path d="M88 105L74 97Q69.4 98.6 68.6 104L79 121.6Q81 123.4 83 121.6ZM112 105L126 97Q130.6 98.6 131.4 104L121 121.6Q119 123.4 117 121.6Z" fill={tom(t.a, 0.14)} />,
  },
  'v-colete-trico': {
    corpo: 'blusa', cor: (t) => t.a, barra: (t) => tom(t.a, 0.14), manga: () => ({ c: '#FFF6E6', punho: '#EFDDBF', longa: true }),
    arte: (t) => <><path d="M40 122L52 114L64 122L76 114L88 122L100 114L112 122L124 114L136 122L148 114L160 122M40 146L52 138L64 146L76 138L88 146L100 138L112 146L124 138L136 146L148 138L160 146" fill="none" stroke={t.b} strokeWidth="3" strokeLinejoin="round" />{[64, 82, 100, 118, 136].map((x) => <path key={x} d={coracao(x, 131, 4)} fill={W} />)}</>,
    gola: () => <><GolaCamisa c={W} /><Laco x={100} y={114} s={0.62} c="#E1545F" /></>,
  },
  'v-blazer': {
    corpo: 'curta', cor: (t) => t.a, manga: (t) => ({ c: tom(t.a, 0.06), punho: OURO, longa: true }), baixo: 'saia', corBaixo: (t) => t.b,
    arteBaixo: (t) => <path d="M66 146L58 200M83 148L79 200M100 149V200M117 148L121 200M134 146L142 200" stroke={tom(t.b, 0.16)} strokeWidth="2.4" />,
    arte: (t) => <><Botoes x={94} y={148} n={1} c={OURO} /><path d="M117 125h14v9q0 6 -7 9q-7 -3 -7 -9z" fill={OURO} /><path d={coracao(124, 132, 4)} fill={t.a} /></>,
    gola: (t) => <><Lapela c={tom(t.a, 0.14)} camisa={W} fundo={142} /><Laco x={100} y={113} s={0.78} c="#E1545F" /></>,
  },
  'v-parka': {
    corpo: 'longa', cor: (t) => t.a, manga: (t) => ({ c: tom(t.a, 0.06), punho: t.b, longa: true }),
    arte: (t) => <><path d="M100 106V200" stroke={tom(t.a, 0.2)} strokeWidth="3" />{[132, 148, 164].map((y) => <g key={y}><rect x="90" y={y - 2.4} width="20" height="5" rx="2.5" fill="#FFF1D6" /><circle cx="92" cy={y} r="2.6" fill="#B5713F" /></g>)}<rect x="60" y="154" width="22" height="17" rx="4" fill={tom(t.a, 0.09)} /><rect x="118" y="154" width="22" height="17" rx="4" fill={tom(t.a, 0.09)} /></>,
    gola: (t) => <g fill={t.b}>{[[66, 103], [73, 110], [82, 115.4], [92, 118.6], [103, 119], [113, 116.6], [122, 111.6], [130, 105], [135, 98], [62, 96]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="7.6" />)}</g>,
  },
  'v-beisebol': {
    corpo: 'blusa', cor: () => '#FFFBF2', manga: (t) => ({ c: t.a, punho: t.b }),
    arte: (t) => <>{[60, 70, 80, 90, 110, 120, 130, 140].map((x) => <path key={x} d={`M${x} 90V200`} stroke={t.a} strokeWidth="1.8" opacity=".55" />)}<path d="M94 100V200M106 100V200" stroke={t.b} strokeWidth="2.6" /><Botoes y={126} n={3} d={13} c={t.b} /><circle cx="123" cy="130" r="8.4" fill={W} /><path d="M117.6 124.4Q121.6 130 117.6 135.6M128.4 124.4Q124.4 130 128.4 135.6" stroke="#E1545F" strokeWidth="1.8" fill="none" /></>,
    gola: (t) => <GolaV c={t.b} l={5} />,
  },
  'v-jeans-coracoes': {
    corpo: 'blusa', cor: (t) => t.a, barra: (t) => tom(t.a, 0.14), manga: (t) => ({ c: tom(t.a, 0.05), punho: '#FFF4E2', longa: true }),
    arte: (t) => <><path d="M89 90L85 200H115L111 90Z" fill="#FFF4E2" /><path d="M64 122H84M116 122H136" stroke={cl(t.a, 0.45)} strokeWidth="1.8" strokeDasharray="3.4 2.6" /><path d={coracao(71, 138, 8.4)} fill={t.b} /><path d={coracao(131, 150, 6.6)} fill={t.b} /><path d={coracao(127, 130, 4.6)} fill={W} /><path d={coracao(76, 154, 4)} fill={W} /></>,
    gola: () => <g fill="#FFF4E2"><path d="M89 106L73 96Q66 99 65 107L78 124Q81 126.4 83.4 123.4ZM111 106L127 96Q134 99 135 107L122 124Q119 126.4 116.6 123.4Z" /></g>,
  },
  'v-nordico': {
    corpo: 'blusa', cor: (t) => t.a, barra: (t) => tom(t.a, 0.18), manga: (t) => ({ c: tom(t.a, 0.06), punho: t.b, longa: true }),
    arte: (t) => <><path d="M54 122Q100 150 146 122L146 108H54Z" fill={t.b} /><path d="M58 124L66 117L74 128L82 121L90 133L100 124L110 133L118 121L126 128L134 117L142 124" fill="none" stroke={t.a} strokeWidth="3" strokeLinejoin="round" />{[[70, 144], [90, 149], [110, 149], [130, 144]].map(([x, y]) => <g key={x} stroke={t.b} strokeWidth="2.2" strokeLinecap="round"><path d={`M${x - 5} ${y}h10M${x} ${y - 5}v10M${x - 3.4} ${y - 3.4}l6.8 6.8M${x + 3.4} ${y - 3.4}l-6.8 6.8`} /></g>)}</>,
    gola: (t) => <GolaAlta c={t.b} />,
  },
  'v-comissaria': {
    corpo: 'curta', cor: (t) => t.a, manga: (t) => ({ c: tom(t.a, 0.05), punho: OURO, longa: true }), baixo: 'saia', corBaixo: (t) => t.a,
    arteBaixo: () => <path d="M36 172Q100 185 164 172" fill="none" stroke={OURO} strokeWidth="3" />,
    arte: () => <><Botoes x={91} y={128} n={2} d={13} c={OURO} /><Botoes x={109} y={128} n={2} d={13} c={OURO} /><path d="M118 124Q126 118 134 124Q130 128 126 126Q122 128 118 124Z" fill={OURO} /></>,
    gola: (t) => <><path d="M72 98Q100 118 128 98L132 108Q118 122 104 121L112 134L100 138L94 121Q78 120 68 108Z" fill={t.b} /><path d="M72 106Q84 115 94 116" fill="none" stroke={cl(t.b, 0.5)} strokeWidth="2.4" strokeLinecap="round" /><circle cx="98" cy="118" r="4" fill={tom(t.b, 0.16)} /></>,
  },
  'v-tunica-sol': vest({
    cor: () => '#FFF6DF', manga: (t) => ({ c: '#F7E8C4', punho: t.a }),
    arte: (t) => <><path d="M36 162Q100 176 164 162V200H36Z" fill={t.a} />{[52, 68, 84, 100, 116, 132, 148].map((x) => <path key={x} d={`M${x} ${171 + (1 - Math.abs(x - 100) / 50) * 4}l5 5l-5 5l-5 -5z`} fill={t.b} />)}{[-60, -36, -12, 12, 36, 60].map((r) => <path key={r} d="M-2.6 -13L0 -21L2.6 -13Z" fill={t.a} stroke={t.a} strokeWidth="1.6" strokeLinejoin="round" transform={`translate(100 156) rotate(${r})`} />)}<path d="M89 156A11 11 0 0 1 111 156Z" fill={t.a} /></>,
    gola: (t) => <><path d="M71 97Q100 118 129 97L137 109Q100 138 63 109Z" fill={t.a} />{[[72, 109], [83, 116], [100, 119.6], [117, 116], [128, 109]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r="3.4" fill={i % 2 ? W : t.b} />)}<path d="M57 135Q100 146 143 135" fill="none" stroke={t.b} strokeWidth="5" /></>,
  }),
};
