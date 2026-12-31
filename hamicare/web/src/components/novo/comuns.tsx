// Roupas comuns com capricho: jaqueta de colégio, cardigã, camisa xadrez, tricô, trench coat… Nada de cenário nem de
// comida estampada: a graça está no corte, na gola, no bolso e na combinação de cores.
import { useId } from 'react';
import { Capuz, Estampa, Flor, GolaBabado, GolaBoneca, GolaCamisa, Laco, Lapela, OURO, W, cl, coracao, tom, type Padrao, type Peca } from './pano';

const CREME = '#FFF6E4';
const ponto = (c: string, l = 1.7) => ({ fill: 'none', stroke: c, strokeWidth: l, strokeDasharray: '3.4 2.8', strokeLinecap: 'round' as const });
/** Fio que acompanha a barra da blusa. */
const Fio = ({ y, c, l = 2.2 }: { y: number; c: string; l?: number }) => <path d={`M40 ${y}Q100 ${y + 16.8} 160 ${y}`} fill="none" stroke={c} strokeWidth={l} />;
/** Punho e barra de jaqueta de colégio: sanfona lisa com um fio claro. */
const BarraColegio = ({ c, f }: { c: string; f: string }) => <><Fio y={157.6} c={c} l={13} /><Fio y={154.6} c={f} /><Fio y={159.6} c={f} /></>;
const Botao = ({ x, y, c, r = 2.6 }: { x: number; y: number; c: string; r?: number }) => <g><circle cx={x} cy={y} r={r} fill={c} /><circle cx={x} cy={y} r={r * 0.36} fill={tom(c, 0.3)} /></g>;
const Botoes = ({ x, ys, c, r }: { x: number; ys: number[]; c: string; r?: number }) => <>{ys.map((y) => <Botao key={y} x={x} y={y} c={c} r={r} />)}</>;
/** Bolso com aba, casinha e botão. */
const BolsoAba = ({ x, y, w = 21, h = 16, c, aba, b }: { x: number; y: number; w?: number; h?: number; c: string; aba: string; b: string }) => (
  <g><path d={`M${x} ${y}h${w}v${h - 3}q0 3 -3 3h${6 - w}q-3 0 -3 -3Z`} fill={c} /><path d={`M${x - 1.2} ${y - 1}h${w + 2.4}v5.4l${-(w / 2 + 1.2)} 3.4l${-(w / 2 + 1.2)} -3.4Z`} fill={aba} stroke={aba} strokeWidth="1.4" strokeLinejoin="round" /><circle cx={x + w / 2} cy={y + 3.8} r="1.7" fill={b} /></g>
);
/** Bolso embutido inclinado (o risquinho grosso das jaquetas), dos dois lados. */
const BolsosFaca = ({ c, y = 145 }: { c: string; y?: number }) => <path d={`M65 ${y + 5}L80 ${y - 3}M135 ${y + 5}L120 ${y - 3}`} stroke={c} strokeWidth="4.6" strokeLinecap="round" />;
/** Frente aberta: o que está por dentro e a sombra fininha das duas beiradas. */
const Dentro = ({ c, borda, x = 10 }: { c: string; borda: string; x?: number }) => <><path d={`M${100 - x} 88L${97 - x} 200H${103 + x}L${100 + x} 88Z`} fill={c} /><path d={`M${100 - x} 88L${97 - x} 200M${100 + x} 88L${103 + x} 200`} stroke={borda} strokeWidth="5" /></>;
/** Gola de camisa de casaco aberto: uma aba de cada lado. */
const ABAS = 'M90 109L74 96.6Q66.6 98.6 65.4 106L77 122.4Q80 125.6 83 122.4ZM110 109L126 96.6Q133.4 98.6 134.6 106L123 122.4Q120 125.6 117 122.4Z';
const Abas = ({ c }: { c: string }) => <path d={ABAS} fill={c} stroke={c} strokeWidth="1.6" strokeLinejoin="round" />;
/** Gola de pelinho, fofa e sem ondinha marcada. */
const Pelinho = ({ c }: { c: string }) => <path d="M88 116C78 124 62 121 59 110C57 101 64 94 74 95Q82 107 100 110Q118 107 126 95C136 94 143 101 141 110C138 121 122 124 112 116Q100 122 88 116Z" fill={c} stroke={c} strokeWidth="3" strokeLinejoin="round" />;
const Sanfona = ({ c, f }: { c: string; f?: string }) => <><path d="M73.4 98.6Q100 124 126.6 98.6" fill="none" stroke={c} strokeWidth="10" strokeLinecap="round" />{f && <path d="M73.4 98.6Q100 124 126.6 98.6" fill="none" stroke={f} strokeWidth="2.4" strokeLinecap="round" />}</>;
const DecoteV = ({ c, l = 7 }: { c: string; l?: number }) => <path d="M74 98L100 131L126 98" fill="none" stroke={c} strokeWidth={l} strokeLinecap="round" strokeLinejoin="round" />;
/** Uma gola (ou aba) com estampa de tecido. */
function GolaPano({ d, c, p }: { d: string; c: string; p: [Padrao, string, string?] }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return <g><clipPath id={`gp${id}`}><path d={d} /></clipPath><path d={d} fill={c} /><g clipPath={`url(#gp${id})`}><Estampa p={p} uid={`gp${id}`} /></g></g>;
}
const CAMISA = 'M100 110.6L74 97Q69.4 98.6 68.6 104L81.6 122.4Q83.4 124 85.4 122.4ZM100 110.6L126 97Q130.6 98.6 131.4 104L118.4 122.4Q116.6 124 114.6 122.4Z';
const Folha = ({ x, y, r, s = 1, c }: { x: number; y: number; r: number; s?: number; c: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke={c} strokeLinecap="round"><path d="M0 9V-9" strokeWidth="1.8" />{[-7, -3, 1, 5].map((k) => <path key={k} d={`M0 ${k + 2}L-6 ${k - 3}M0 ${k + 2}L6 ${k - 3}`} strokeWidth="2.6" />)}</g>
);

/** Ordem de cima para baixo da loja. */
export const COMUNS: Record<string, Peca> = {
  'u-colegio': {
    corpo: 'blusa', cor: (t) => t.a, manga: (t) => ({ c: t.b, punho: tom(t.a, 0.18), fio: t.b, longa: true }),
    arte: (t) => <><path d="M100 104V200" stroke={tom(t.a, 0.14)} strokeWidth="9" /><Botoes x={100} ys={[122, 132.6, 143.2]} c={t.b} r={2.4} /><BolsosFaca c={t.b} /><path d="M119 122V134H128" fill="none" stroke={t.b} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><BarraColegio c={tom(t.a, 0.18)} f={t.b} /></>,
    gola: (t) => <Sanfona c={tom(t.a, 0.18)} f={t.b} />,
  },
  'u-cardiga-laco': {
    corpo: 'blusa', cor: (t) => t.a, barra: (t) => tom(t.a, 0.13), manga: (t) => ({ c: tom(t.a, 0.08), punho: tom(t.a, 0.2), longa: true }),
    arte: (t) => <><path d="M100 108V200" stroke={tom(t.a, 0.16)} strokeWidth="9" /><Botoes x={100} ys={[136, 146.4, 156.8]} c={OURO} r={2.5} />{[63, 119].map((x) => <rect key={x} x={x} y="143" width="18" height="6" rx="2" fill={tom(t.a, 0.2)} />)}</>,
    gola: (t) => <><GolaBoneca c={cl(t.a, 0.2)} /><Laco x={100} y={115} s={0.78} c={t.b} /></>,
  },
  'u-xadrez-escura': {
    corpo: 'blusa', cor: (t) => t.a, padrao: (t) => ['xadrez', cl(t.a, 0.16), cl(t.a, 0.34)], manga: (t) => ({ c: t.a, punho: t.b, longa: true, padrao: ['xadrez', cl(t.a, 0.16), cl(t.a, 0.34)] }),
    arte: (t) => <><Dentro c={W} borda={tom(t.a, 0.12)} x={11} /><Botoes x={86.6} ys={[128, 140, 152]} c={W} r={2.5} /></>,
    gola: (t) => <Abas c={t.b} />,
  },
  'u-trico-marinheiro': {
    corpo: 'blusa', cor: (t) => t.a, manga: (t) => ({ c: tom(t.a, 0.05), punho: CREME, fio: t.b, longa: true }),
    arte: (t) => <>{[58, 69, 80, 91, 109, 120, 131, 142].map((x) => <path key={x} d={`M${x} 104V152`} {...ponto(cl(t.a, 0.62), 2)} />)}<Fio y={157.6} c={CREME} l={14} /><Fio y={157} c={t.b} /></>,
    gola: (t) => <><path d="M72 96L100 116L128 96Q138 99 140.4 108L132 126Q117 129 109 121L100 116L91 121Q83 129 68 126L59.6 108Q62 99 72 96Z" fill={CREME} /><path d="M66 109L72 120Q83 122 90 116M134 109L128 120Q117 122 110 116" fill="none" stroke={t.b} strokeWidth="2.2" strokeLinecap="round" /><Laco x={100} y={121} s={0.8} c={t.b} /></>,
  },
  'u-jeans-pelo': {
    corpo: 'blusa', cor: (t) => t.a, manga: (t) => ({ c: tom(t.a, 0.06), punho: t.b, longa: true }),
    arte: (t) => <><path d="M52 131Q100 141 148 131" fill="none" stroke={tom(t.a, 0.13)} strokeWidth="2.4" /><path d="M100 108V200" stroke={tom(t.a, 0.13)} strokeWidth="10" /><path d="M94 112V200M106 112V200" {...ponto('#F3C58C', 1.5)} /><BolsoAba x={65} y={135} c={tom(t.a, 0.07)} aba={tom(t.a, 0.17)} b="#F3C58C" /><BolsoAba x={114} y={135} c={tom(t.a, 0.07)} aba={tom(t.a, 0.17)} b="#F3C58C" /><Botoes x={100} ys={[126, 138, 150]} c="#F3C58C" r={2.4} /><Fio y={159} c={tom(t.a, 0.15)} l={9} /><path d="M40 153.4Q100 170 160 153.4" {...ponto('#F3C58C', 1.5)} /></>,
    gola: (t) => <Pelinho c={t.b} />,
  },
  'u-safari': {
    corpo: 'blusa', cor: (t) => t.a, manga: () => ({ c: '#FFF3DC', punho: '#F3D9AE', longa: true, padrao: ['xadrez', '#F1C78A', '#E6B06A'] }),
    arte: (t) => <><path d="M100 104V200" stroke={tom(t.a, 0.17)} strokeWidth="4" /><BolsoAba x={68} y={124} w={17} h={12} c={cl(t.a, 0.3)} aba={cl(t.a, 0.16)} b={tom(t.a, 0.3)} /><BolsoAba x={115} y={124} w={17} h={12} c={cl(t.a, 0.3)} aba={cl(t.a, 0.16)} b={tom(t.a, 0.3)} /><BolsoAba x={65} y={143} w={23} h={16} c={cl(t.a, 0.3)} aba={cl(t.a, 0.16)} b={tom(t.a, 0.3)} /><BolsoAba x={112} y={143} w={23} h={16} c={cl(t.a, 0.3)} aba={cl(t.a, 0.16)} b={tom(t.a, 0.3)} /></>,
    gola: () => <GolaPano d={CAMISA} c="#FFF3DC" p={['xadrez', '#F1C78A', '#E6B06A']} />,
  },
  'u-colete-losangos': {
    corpo: 'blusa', cor: (t) => t.a, barra: (t) => tom(t.a, 0.16), manga: () => ({ c: W, punho: '#E4E6F2', longa: true }),
    arte: (t) => <><path d="M74 92L100 130L126 92Z" fill={W} />{[70, 100, 130].map((x, i) => <path key={x} d={`M${x} 130L${x + 11} 145L${x} 160L${x - 11} 145Z`} fill={i % 2 ? t.b : cl(t.a, 0.5)} />)}<path d="M55 125L115 200M85 125L145 200M115 125L175 200M145 125L85 200M115 125L55 200M85 125L25 200" {...ponto(CREME, 1.4)} /></>,
    gola: (t) => <><DecoteV c={tom(t.a, 0.16)} /><GolaCamisa c={W} /><path d="M100 112l5 5l-2.6 5l3.6 13l-6 6l-6 -6l3.6 -13l-2.6 -5z" fill={t.b} stroke={t.b} strokeWidth="1.6" strokeLinejoin="round" /></>,
  },
  'u-trench': {
    corpo: 'longa', cor: (t) => t.a, manga: (t) => ({ c: tom(t.a, 0.05), punho: tom(t.a, 0.18), longa: true }),
    arte: (t) => <><path d="M107 112L111 200" stroke={tom(t.a, 0.15)} strokeWidth="2.4" />{[135, 160].map((y) => <g key={y}><Botao x={90} y={y} c={t.b} r={2.8} /><Botao x={117} y={y} c={t.b} r={2.8} /></g>)}<path d="M36 145Q100 154.6 164 145V152.6Q100 162 36 152.6Z" fill={t.b} /><rect x="95" y="146.6" width="13" height="13" rx="3" fill="none" stroke="#F4D58A" strokeWidth="2.8" /><path d="M62 164L76 167M138 164L124 167" stroke={tom(t.a, 0.18)} strokeWidth="4.4" strokeLinecap="round" /></>,
    gola: (t) => <><Lapela c={tom(t.a, 0.12)} camisa="#F7F2EA" fundo={138} /></>,
  },
  'u-cardiga-rosa': {
    corpo: 'blusa', cor: (t) => t.a, barra: (t) => tom(t.a, 0.11), manga: (t) => ({ c: tom(t.a, 0.04), punho: tom(t.a, 0.13), longa: true }),
    arte: (t) => <><path d="M74 92L100 134L126 92Z" fill={W} />{[60, 70, 80, 90, 110, 120, 130, 140].map((x) => <path key={x} d={`M${x} 108V153`} stroke={tom(t.a, 0.06)} strokeWidth="2.4" />)}<path d="M100 132V200" stroke={cl(t.a, 0.42)} strokeWidth="9" />{[139, 149, 159].map((y) => <path key={y} d={coracao(100, y, 3.4)} fill={t.b} />)}<path d="M64 141h16v10q0 4 -4 4h-8q-4 0 -4 -4z" fill={cl(t.a, 0.42)} /></>,
    gola: (t) => <><path d="M75 100L100 133L125 100" fill="none" stroke={cl(t.a, 0.42)} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /><GolaBoneca c={W} /></>,
  },
  'u-corta-vento': {
    corpo: 'blusa', cor: (t) => t.a, barra: (t) => tom(t.a, 0.14), manga: (t) => ({ c: t.a, punho: tom(t.a, 0.14), longa: true }),
    arte: (t) => <><path d="M40 90H160V131L100 141L40 131Z" fill={CREME} /><path d="M40 131L100 141L160 131V138.6L100 148.6L40 138.6Z" fill={t.b} /><path d="M100 100V200" stroke={tom(t.a, 0.2)} strokeWidth="2.8" /><rect x="97.6" y="122" width="4.8" height="9" rx="2.2" fill={t.b} /><path d="M66 157L78 152M134 157L122 152" stroke={tom(t.a, 0.2)} strokeWidth="3.4" strokeLinecap="round" /></>,
    gola: (t) => <Capuz c={tom(t.a, 0.05)} fio={t.b} />,
  },
  'u-tropical': {
    corpo: 'blusa', cor: (t) => t.a, manga: (t) => ({ c: t.a, punho: cl(t.a, 0.5), padrao: ['flores', t.b, '#FFE08A'] }),
    arte: (t) => <>{([[62, 130, -30, 1.05], [80, 151, 24, 1], [140, 128, 34, 1.05], [120, 152, -26, 1], [57, 158, 50, 0.9], [144, 156, -50, 0.9], [82, 121, 60, 0.7], [118, 121, -60, 0.7]] as const).map(([x, y, r, s]) => <Folha key={`${x}${y}`} x={x} y={y} r={r} s={s} c="#3F9C86" />)}{([[72, 139, 8.4], [130, 142, 8.4], [66, 113, 6], [136, 113, 6], [86, 162, 6], [114, 163, 6]] as const).map(([x, y, r]) => <Flor key={`${x}${y}`} x={x} y={y} r={r} c={t.b} m="#FFE08A" />)}<Dentro c={W} borda={cl(t.a, 0.42)} x={8} /></>,
    gola: (t) => <Abas c={cl(t.a, 0.5)} />,
  },
  'u-suspensorio': {
    corpo: 'blusa', cor: (t) => t.a, barra: (t) => tom(t.a, 0.1), manga: (t) => ({ c: tom(t.a, 0.11), punho: tom(t.a, 0.24), longa: true }),
    arte: (t) => <><path d="M100 108V200" stroke={cl(t.a, 0.16)} strokeWidth="10" /><Botoes x={100} ys={[134, 146, 158]} c={W} r={2.3} />{[-1, 1].map((k) => <g key={k}><path d={`M${100 + k * 25} 98L${100 + k * 31} 200`} stroke={t.b} strokeWidth="7.4" /><rect x={100 + k * 28 - 5.6} y="139" width="11.2" height="8.4" rx="2" fill="none" stroke="#F4D58A" strokeWidth="2.4" /></g>)}</>,
    gola: (t) => <><GolaCamisa c={cl(t.a, 0.34)} /><Laco x={100} y={114} s={0.76} c={t.b} pontas={false} /></>,
  },
  'u-sherpa': {
    corpo: 'blusa', cor: (t) => t.a, barra: (t) => t.b, manga: (t) => ({ c: tom(t.a, 0.06), punho: t.b, longa: true }),
    arte: (t) => <><Dentro c="#FFFDF8" borda={t.b} x={9} /><path d="M78 140L66 146M122 140L134 146" stroke={tom(t.a, 0.22)} strokeWidth="4.4" strokeLinecap="round" /><Botoes x={81} ys={[130, 152]} c={tom(t.b, 0.1)} r={2.7} /></>,
    gola: (t) => <><Pelinho c={t.b} /><path d="M86 120V139M114 120V139" stroke={cl(t.a, 0.55)} strokeWidth="2.6" strokeLinecap="round" /><circle cx="86" cy="141" r="2.8" fill={cl(t.a, 0.55)} /><circle cx="114" cy="141" r="2.8" fill={cl(t.a, 0.55)} /></>,
  },
  'u-polo-xadrez': {
    corpo: 'blusa', cor: (t) => t.a, manga: (t) => ({ c: tom(t.a, 0.07), punho: cl(t.b, 0.3) }),
    arte: (t) => <><path d="M95 104H105V136Q105 139 102 139H98Q95 139 95 136Z" fill={cl(t.a, 0.14)} /><Botoes x={100} ys={[124, 132.6]} c={W} r={2.1} /><path d={coracao(124, 133, 4.6)} fill={t.b} /><Fio y={157} c={t.b} l={2.6} /></>,
    gola: (t) => <GolaPano d={CAMISA} c={cl(t.b, 0.25)} p={['xadrez', t.b, W]} />,
  },
  'u-vestido-vichy': {
    corpo: 'vestido', cor: () => '#FFFDF8', padrao: (t) => ['xadrez', t.a, cl(t.a, 0.3)], manga: (t) => ({ c: '#FFFDF8', punho: W, padrao: ['xadrez', t.a, cl(t.a, 0.3)] }),
    arte: (t) => <><path d="M36 137Q100 146.6 164 137V144.6Q100 154.4 36 144.6Z" fill={W} />{[68, 116].map((x) => <path key={x} d={`M${x} 155h16v9q0 5 -5 5h-6q-5 0 -5 -5z`} fill={W} />)}<path d="M36 173Q100 187 164 173" fill="none" stroke={W} strokeWidth="6" /><path d={coracao(76, 162, 3)} fill={t.b} /><path d={coracao(124, 162, 3)} fill={t.b} /></>,
    gola: (t) => <><GolaBoneca c={W} /><Laco x={100} y={114} s={0.66} c={t.b} /></>,
  },
  'u-tenis': {
    corpo: 'blusa', cor: (t) => t.a, manga: (t) => ({ c: tom(t.a, 0.035), punho: t.b, fio: W, longa: true }),
    arte: (t) => <>{[66, 84, 116, 134].map((x) => <path key={x} d={`M${x - 3.4} 108q7 5 0 11q7 5 0 11q7 5 0 11q7 5 0 11M${x + 3.4} 108q-7 5 0 11q-7 5 0 11q-7 5 0 11q-7 5 0 11`} fill="none" stroke={tom(t.a, 0.13)} strokeWidth="1.9" />)}<path d="M74 92L100 129L126 92Z" fill={W} /><path d="M72 104L100 140L128 104" fill="none" stroke="#E1545F" strokeWidth="3.4" strokeLinejoin="round" /><Fio y={158} c={t.b} l={8} /><Fio y={151} c="#E1545F" l={3} /></>,
    gola: (t) => <DecoteV c={t.b} l={6.4} />,
  },
  'u-colegio-aberta': {
    corpo: 'blusa', cor: (t) => t.a, manga: (t) => ({ c: W, punho: t.a, fio: W, longa: true }),
    arte: (t) => <><BarraColegio c={tom(t.a, 0.12)} f={W} /><Dentro c={t.b} borda={tom(t.a, 0.12)} x={12} /><Botoes x={85} ys={[128, 139, 150]} c={W} r={2.4} /><Botoes x={115} ys={[128, 139, 150]} c={W} r={2.4} /><path d="M64 147L75 141M136 147L125 141" stroke={W} strokeWidth="4" strokeLinecap="round" /></>,
    gola: (t) => <><path d="M88 119C80 125 66 121 63 111C61 103 65 97 73 97Q80 108 90 111ZM112 119C120 125 134 121 137 111C139 103 135 97 127 97Q120 108 110 111Z" fill={t.b} /><path d="M86 115.6C79 119 69 116 66.8 109.6M114 115.6C121 119 131 116 133.2 109.6" fill="none" stroke={W} strokeWidth="2" strokeLinecap="round" /></>,
  },
  'u-tweed': {
    corpo: 'curta', cor: (t) => t.a, padrao: (t) => ['xadrez', cl(t.a, 0.4), tom(t.a, 0.12)], manga: (t) => ({ c: t.a, punho: W, longa: true, padrao: ['xadrez', cl(t.a, 0.4), tom(t.a, 0.12)] }), baixo: 'saia', corBaixo: (t) => t.a,
    arteBaixo: (t) => <><path d="M56 140V200M72 140V200M88 140V200M104 140V200M120 140V200M136 140V200" stroke={cl(t.a, 0.4)} strokeWidth="5" opacity=".6" /><path d="M36 160Q100 172 164 160" fill="none" stroke={tom(t.a, 0.12)} strokeWidth="1.8" /><path d="M36 174Q100 188 164 174" fill="none" stroke={W} strokeWidth="6" /></>,
    arte: () => <><path d="M100 104V200" stroke={W} strokeWidth="8" /><Botoes x={100} ys={[126, 137, 148]} c={OURO} r={2.7} />{[65, 119].map((x) => <g key={x}><rect x={x} y="134" width="16" height="5" rx="2" fill={W} /><circle cx={x + 8} cy="136.6" r="1.7" fill={OURO} /></g>)}</>,
    gola: () => <path d="M73.4 98.6Q100 122 126.6 98.6" fill="none" stroke={W} strokeWidth="8" strokeLinecap="round" />,
  },
  'u-bomber': {
    corpo: 'blusa', cor: (t) => t.a, barra: (t) => tom(t.a, 0.2), manga: (t) => ({ c: tom(t.a, 0.05), punho: tom(t.a, 0.2), longa: true }),
    arte: (t) => <><path d="M90 88L100 146L110 88Z" fill={t.b} /><path d="M89 100L100 146L111 100M100 144V200" fill="none" stroke="#E9ECF2" strokeWidth="2.8" strokeLinejoin="round" /><path d="M70 124H88" stroke={cl(t.a, 0.3)} strokeWidth="4" strokeLinecap="round" /><rect x="118" y="121" width="13" height="10" rx="3" fill={t.b} /><path d="M66 151L78 146M134 151L122 146" stroke={tom(t.a, 0.2)} strokeWidth="4.4" strokeLinecap="round" /></>,
    gola: (t) => <path d="M88 116Q76 110 73.4 98.6M112 116Q124 110 126.6 98.6" fill="none" stroke={tom(t.a, 0.2)} strokeWidth="10" strokeLinecap="round" />,
  },
  'u-jardineira-veludo': {
    corpo: 'curta', cor: () => CREME, padrao: (t) => ['listras', t.b], manga: (t) => ({ c: CREME, punho: t.b, padrao: ['listras', t.b] }), baixo: 'short', corBaixo: (t) => t.a,
    arteBaixo: (t) => <path d={Array.from({ length: 13 }, (_, i) => `M${52 + i * 8} 130V200`).join('')} stroke={tom(t.a, 0.1)} strokeWidth="1.8" />,
    arte: (t) => <><path d="M74 124H126L129 146Q146 148 160 144V200H40V144Q54 148 71 146Z" fill={t.a} /><path d={Array.from({ length: 13 }, (_, i) => `M${52 + i * 8} ${i > 2 && i < 10 ? 124 : 147}V200`).join('')} stroke={tom(t.a, 0.1)} strokeWidth="1.8" /><path d="M89 134h22v9q0 5 -5 5h-12q-5 0 -5 -5z" fill={cl(t.a, 0.2)} /></>,
    gola: (t) => <><path d="M78 98L80 127M122 98L120 127" stroke={tom(t.a, 0.1)} strokeWidth="7.4" strokeLinecap="round" /><Botao x={80} y={128} c="#F4D58A" r={3.6} /><Botao x={120} y={128} c="#F4D58A" r={3.6} /></>,
  },
  'u-raglan': {
    corpo: 'blusa', cor: () => '#F7F8FC', barra: () => '#E2E5F0', manga: (t) => ({ c: t.a, punho: tom(t.a, 0.16) }),
    arte: (t) => <><path d="M74 90L57 132H30V80H74ZM126 90L143 132H170V80H126Z" fill={t.a} /><circle cx="100" cy="138" r="11" fill={t.b} /><path d={coracao(100, 139, 5.6)} fill={W} /></>,
    gola: (t) => <path d="M73.4 98.6Q100 124 126.6 98.6" fill="none" stroke={t.a} strokeWidth="7" strokeLinecap="round" />,
  },
  'u-rugby': {
    corpo: 'blusa', cor: (t) => t.a, manga: (t) => ({ c: t.a, punho: W, longa: true }),
    arte: (t) => <><Fio y={118} c={t.b} l={11} /><Fio y={140} c={t.b} l={11} /><path d="M94.6 104H105.4V138Q105.4 141 102 141H98Q94.6 141 94.6 138Z" fill={W} /><Botoes x={100} ys={[125, 134]} c={t.a} r={2} /><Fio y={161} c={W} l={6} /></>,
    gola: () => <GolaCamisa c={W} />,
  },
  'u-poa': {
    corpo: 'blusa', cor: (t) => t.a, padrao: (t) => ['bolas', cl(t.a, 0.72)], manga: (t) => ({ c: t.a, punho: CREME, padrao: ['bolas', cl(t.a, 0.72)] }),
    arte: () => <Fio y={160} c={CREME} l={7} />,
    gola: (t) => <><GolaBabado c={CREME} /><Laco x={100} y={117} s={0.8} c={t.b} /></>,
  },
  'u-vestido-jeans': {
    corpo: 'vestido', cor: (t) => t.a, manga: (t) => ({ c: tom(t.a, 0.06), punho: tom(t.a, 0.17) }),
    arte: (t) => <><path d="M100 104V200" stroke={tom(t.a, 0.1)} strokeWidth="10" /><path d="M94 106V200M106 106V200" {...ponto('#F3C58C', 1.5)} /><Botoes x={100} ys={[125, 158, 171]} c="#F3C58C" r={2.5} /><path d="M36 136Q100 145.6 164 136V144Q100 153.6 36 144Z" fill={t.b} /><rect x="94" y="137" width="12.6" height="13" rx="3" fill="none" stroke="#F4D58A" strokeWidth="2.6" />{[64, 119].map((x) => <g key={x}><path d={`M${x} 154h17v9q0 5 -5 5h-7q-5 0 -5 -5z`} fill={tom(t.a, 0.09)} /><path d={`M${x} 157.4h17`} {...ponto('#F3C58C', 1.5)} /></g>)}<path d="M38 174Q100 188 162 174" {...ponto('#F3C58C', 1.6)} /></>,
    gola: (t) => <GolaCamisa c={cl(t.a, 0.26)} />,
  },
  'u-moletom-ziper': {
    corpo: 'blusa', cor: (t) => t.a, barra: (t) => tom(t.a, 0.16), manga: (t) => ({ c: cl(t.a, 0.16), punho: tom(t.a, 0.16), longa: true }),
    arte: (t) => <><path d="M40 90H160V122Q100 134 40 122Z" fill={cl(t.a, 0.16)} /><path d="M40 122Q100 134 160 122" fill="none" stroke={t.b} strokeWidth="3.4" /><path d="M100 104V200" stroke={W} strokeWidth="2.8" /><rect x="97.6" y="127" width="4.8" height="9" rx="2.2" fill={t.b} /><path d="M76 160L81 146Q82 143 86 143H95V160ZM124 160L119 146Q118 143 114 143H105V160Z" fill={tom(t.a, 0.13)} /></>,
    gola: (t) => <Capuz c={cl(t.a, 0.3)} fio={W} />,
  },
  'u-jaqueta-caramelo': {
    corpo: 'blusa', cor: (t) => t.a, barra: (t) => tom(t.a, 0.14), manga: (t) => ({ c: tom(t.a, 0.06), punho: tom(t.a, 0.2), longa: true }),
    arte: (t) => <><path d="M76 92L96 150L110 200H122L120 92Z" fill={t.b} />{[84, 92, 100, 108, 116].map((x) => <path key={x} d={`M${x} 104V200`} stroke={tom(t.b, 0.06)} strokeWidth="2" />)}<path d="M76 92L98 150L104 200H30V92ZM124 92L112 150L114 200H170V92Z" fill={t.a} /><path d="M77 100L98 150L103 200M123 100L112 150L114 200" fill="none" stroke="#F4D58A" strokeWidth="2.6" strokeLinejoin="round" /><path d="M64 143L78 149M136 143L122 149" stroke="#F4D58A" strokeWidth="3" strokeLinecap="round" /></>,
    gola: (t) => <><path d="M74 97Q100 113 126 97L128 107Q100 122 72 107Z" fill={t.b} stroke={t.b} strokeWidth="2.6" strokeLinejoin="round" /><path d="M72 100L62 108L70 124L79 121L80 130L88 127ZM128 100L138 108L130 124L121 121L120 130L114 127Z" fill={tom(t.a, 0.14)} stroke={tom(t.a, 0.14)} strokeWidth="1.6" strokeLinejoin="round" /></>,
  },
};
