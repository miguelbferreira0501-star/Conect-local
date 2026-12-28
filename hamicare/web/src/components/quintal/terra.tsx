// Lugares de pé no chão: casinha, jardim, vila, floresta, praia, neve e cidade. Regras do desenho em pecas.tsx.
import type { Lugar } from './tipo';
import { acaso, bola, casa, cerca, dk, hera, lt, moita, montanha, org, pinheiro, pol, ret, risco, varios, type Cena, type P } from '../arenas/kit';
import { chamine, cogumelo, fumaca, samambaia } from '../arenas/terra';
import { arbusto, C, caminhoQ, chaoQ, colina, encosta, escala, florChao, florzona, gomos, janQ, lago, lampiao, lenha, molduraArvore, nuvemQ, pisadas, pisar, portaA, portaR, posteQ, tufoQ } from './pecas';

/** Tufos e florzinhas espalhados na frente, sempre longe do meio (onde os Lumbis andam). */
const canteiros = (tufo: string, folha: string, cores: string[], piso = false) => (
  <g>
    {([[46, 628, 1], [356, 604, 0.9], [318, 742, 0.95], [34, 790, 1], [118, 752, 1.1], [214, 806, 0.9]] as [number, number, number][]).slice(0, piso ? 4 : 6).map(([x, y, s]) => <g key={y}>{tufoQ(x, y, tufo, s)}</g>)}
    {([[28, 552, 0.9], [374, 668, 1], [66, 700, 0.95], [306, 584, 0.8], [368, 796, 1]] as [number, number, number][]).map(([x, y, s], i) => <g key={y}>{florChao(x, y, cores[i % cores.length], folha, s)}</g>)}
  </g>
);
const pato = (x: number, y: number, s: number, c = '#FFFFFF') => (
  <g className="float-bob"><g transform={`translate(${x} ${y}) scale(${s})`} data-tap="bicho">
    <ellipse cy="2" rx="24" ry="4" fill="#FFFFFF" opacity="0.45" /><path d="M-22 -8 C-20 4 14 6 20 -4 C24 -12 26 -16 28 -18 C20 -18 16 -14 8 -14 C2 -14 0 -18 0 -22 C2 -32 -14 -36 -18 -26 C-20 -20 -18 -16 -22 -8Z" fill={c} /><path d="M-4 -8 C2 -12 12 -10 16 -6 C10 0 -2 0 -4 -8Z" fill={dk(c, 0.08)} /><path d="M-18 -25 L-28 -21 L-18 -19Z" fill="#F4A23C" /><circle cx="-11" cy="-25" r="2" fill="#4A3A3A" />
  </g></g>
);
const vitoria = (x: number, y: number, s: number, flor?: string) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-16 0 A16 6.4 0 1 1 10 5 L0 0 L6 6.2 A16 6.4 0 0 1 -16 0Z" fill="#6CB06A" />{flor && <g>{[-34, 0, 34].map((a) => <path key={a} transform={`rotate(${a} -2 -1)`} d="M-2 -1 C-7 -6 -6 -12 -2 -15 C2 -12 3 -6 -2 -1Z" fill={a ? flor : lt(flor, 0.4)} />)}</g>}</g>;

// ---------- 1. Casinha: casa de campo, macieira e laguinho com patos ----------
const casinha: Lugar = {
  nome: 'Quintal da casinha',
  dica: 'Macieira, laguinho e porta aberta',
  ceu: ['#5DB6F8', '#BFE8FD'],
  sol: [196, 206],
  chao: '#A9CF6C',
  clima: 'folhas',
  draw: (t) => (
    <>
      {nuvemQ(214, 150, 0.8)}
      {montanha(60, 352, 210, 118, '#8CC8EC', '#D6F0FC')}{montanha(-50, 352, 190, 92, '#9AD0EF', '#D6F0FC')}
      {colina([[-20, 318], [60, 292], [140, 312], [230, 286], [320, 306], [420, 290]], '#A5D49A')}
      {colina([[-20, 336], [90, 322], [190, 334], [300, 318], [420, 330]], '#84BF7E')}
      {moita(90, 352, 120, 44, '#5FA36B', 4)}
      {escala(t, 74, 352, 1.35, () => cerca(0, 0, 12))}
      {chaoQ('#A9CF6C')}{encosta('#8FBF58')}{caminhoQ('#C6DE86')}
      {fumaca(382, 136)}
      {escala(t, 198, C, 2.2, () => <>{chamine(76, -66, 44, '#C98268')}{casa({ x: 0, y: 0, w: 92, g: 86, h: 54, r: 50, parede: '#FFEFD2', telha: '#E07353', base: [9, '#CFC4B6'], linhas: 6, vira: true })}</>)}
      {janQ(t, 292, 222, 34, 34, { f: 'redonda' })}
      {janQ(t, 230, 330, 32, 42, { v: '#8CCBE4', flor: '#F0768E' })}{janQ(t, 356, 330, 32, 42, { flor: '#F0768E' })}
      {hera(386, C, 118, 24, '#F7A8BC')}
      {portaA('q1', 292, C, 60, 98, '#4F97CE', '#FFFFFF', { olho: '#CDEBF7' })}
      {pisar(292, 399, 44, '#D8CDBE')}
      {pisadas('#E4D9C4')}
      {arbusto(206, 400, 0.52, '#6DB067', '#F7A8BC')}
      {molduraArvore('#4FA35B', '#8A5A3E', { fruta: '#EE5A4F' })}
      <g transform="translate(16 34)">
        {lago('#6CBDF0', '#8A7A4E')}
        {pato(74, 452, 0.86)}{pato(118, 438, 0.56)}
        {vitoria(20, 482, 1, '#F7A8BC')}{vitoria(46, 490, 0.7)}
        {arbusto(158, 474, 0.42, '#86C25F')}
      </g>
      {arbusto(8, 446, 0.72, '#5FA867')}
      {lenha(360, 466, 0.72)}
      {/* regador */}
      <g transform="translate(206 432) scale(1.1)" data-tap="agua">{bola(4, 1, 22, '#7FAE4C', 4)}<path d="M-14 0 V-22 H12 V0Z" fill="#5FA9D6" /><path d="M2 0 V-22 H12 V0Z" fill="#4C90BC" /><path d="M-14 -6 L-28 -22 L-24 -25 L-14 -16Z" fill="#5FA9D6" /><path d="M-31 -21 L-22 -30 L-20 -27 L-28 -19Z" fill="#8CC9EA" /><path d="M10 -20 C24 -22 24 -4 11 -5" stroke="#4C90BC" strokeWidth="4" fill="none" /><ellipse cx="-1" cy="-22" rx="13" ry="3" fill="#8CC9EA" /></g>
      {canteiros('#93BE57', '#7FB34C', ['#FFFFFF', '#FFE28A', '#F9B9C8'])}
    </>
  ),
};

// ---------- 2. Jardim: estufa de vidro, cerejeira e lago de vitórias-régias ----------
const estufa = (t: Cena) => {
  const [x0, x1, xm] = [196, 384, 290];
  const [topo, bico] = [264, 140];
  const b = '#FFFFFF';
  if (t.night) t.luzes.push(<path key={`g${t.luzes.length}`} d={`M${x0} ${C - 26} V${topo} L${xm} ${bico} L${x1} ${topo} V${C - 26}Z`} fill="#FFE9A8" opacity="0.4" />);
  return (
    <g>
      {/* lateral, indo para o fundo */}
      {pol([[x1, C], [430, C], [430, topo], [x1, topo]], '#A9D9D0')}{pol([[xm, bico], [430, bico], [430, topo + 8], [x1 + 12, topo + 8]], '#8FCBC6')}{pol([[xm, bico], [430, bico], [430, bico + 46], [xm + 46, bico + 46]], '#A9DDD6')}
      {risco(`M336 ${bico} L430 ${topo} M382 ${bico} L430 ${bico + 62} M408 ${topo} V${C}`, b, 4)}
      {/* frente */}
      {pol([[x0, C], [x0, topo], [xm, bico], [x1, topo], [x1, C]], '#C9EFE6')}
      {org([[204, 370], [198, 320], [214, 286], [232, 312], [240, 366]], '#7CBF8C')}{org([[222, 372], [214, 336], [236, 306], [252, 334], [250, 372]], '#5FA97A')}
      {org([[334, 372], [330, 326], [352, 288], [374, 318], [378, 368]], '#5FA97A')}{org([[348, 372], [344, 344], [362, 318], [380, 342], [382, 372]], '#7CBF8C')}
      {([[214, 312], [230, 334], [352, 308], [366, 336], [238, 352], [346, 346]] as P[]).map(([a, c], i) => <g key={i}>{florzona(a, c, 7, ['#F0768E', '#FFD45E', '#FFFFFF'][i % 3], i % 3 === 1 ? '#F0768E' : '#FFD45E')}</g>)}
      <path d={`M208 ${topo + 60} L262 ${topo - 60} H284 L214 ${topo + 96}Z`} fill="#FFFFFF" opacity="0.28" />
      {risco(`M242 ${C - 24} V204 M338 ${C - 24} V204 M${x0} 322 H242 M338 322 H${x1}`, b, 4)}
      {risco(`M${x0} ${topo} H${x1} M${xm} ${bico} V${topo}`, b, 5)}{risco(`M242 204 H338`, b, 4)}
      {risco(`M${x0} ${C - 20} V${topo} M${x1} ${C - 20} V${topo}`, b, 7)}
      {ret(x0 - 5, C - 26, 194, 26, '#C9735A')}{ret(x1 + 4, C - 26, 60, 26, '#AE5E49')}{varios(11, (i) => ret(x0 + (i * 17) % 180, C - 21 + (i % 2) * 11, 12, 5, i % 3 ? '#DB9177' : '#B5614B', 1))}{ret(x0 - 8, C - 31, 200, 7, b, 2)}
      <path d={`M${x0 - 12} ${topo + 11} L${xm} ${bico - 4} L${x1 + 12} ${topo + 11}`} stroke="#E3F3EE" strokeWidth="13" fill="none" strokeLinejoin="round" transform="translate(0 5)" />
      <path d={`M${x0 - 12} ${topo + 11} L${xm} ${bico - 4} L${x1 + 12} ${topo + 11}`} stroke={b} strokeWidth="11" fill="none" strokeLinejoin="round" />
      {ret(xm - 3, bico - 32, 6, 28, b, 2)}{bola(xm, bico - 34, 7, '#F9CB5C')}
      {portaA('q2', xm, C, 60, 104, '#5FB0A0', '#FFFFFF', { olho: '#D9F4EC' })}
    </g>
  );
};
const jardim: Lugar = {
  nome: 'Jardim da estufa',
  dica: 'Cerejeira, tulipas e vitórias-régias',
  ceu: ['#77C8F6', '#DDF1F9'],
  chao: '#B4D58A',
  clima: 'petalas',
  draw: (t) => (
    <>
      {nuvemQ(218, 116, 0.8)}{nuvemQ(150, 214, 0.6)}
      {colina([[-20, 300], [70, 268], [150, 294], [240, 262], [330, 290], [420, 270]], '#C4E3BC')}
      {moita(60, 356, 190, 84, '#94C99A', 2)}{moita(-30, 356, 150, 70, '#7DBB8C', 7)}
      {varios(5, (i) => <g>{ret(60 + i * 36, 312, 34, 44, '#4F9468', 9)}{ret(60 + i * 36, 312, 34, 13, '#6DB182', 9)}</g>)}
      {chaoQ('#B4D58A')}{encosta('#98C66F')}{caminhoQ('#EADFC2')}
      {estufa(t)}
      {pisar(290, 400, 42, '#E6DCCB')}
      {/* canteiro de tulipas */}
      <g>{pol([[338, 432], [420, 432], [420, 466], [328, 466]], '#9A6B4C')}{ret(326, 460, 100, 9, '#B98457', 3)}{varios(7, (i) => <g transform={`translate(${344 + (i % 4) * 24 + (i > 3 ? 10 : 0)} ${i > 3 ? 462 : 446}) scale(1.35)`} data-tap="flor"><path d="M0 0 V-16 M0 -2 q-8 -4 -7 -12 M0 -2 q8 -4 7 -12" stroke="#4F8A4A" strokeWidth="2.6" fill="none" strokeLinecap="round" /><path d="M-7 -28 L-3.4 -23 L0 -29 L3.4 -23 L7 -28 V-19 A7 7 0 0 1 -7 -19Z" fill={['#EE5A4F', '#FFD45E', '#F0768E', '#B79CEB'][i % 4]} /></g>)}</g>
      
      {/* banco de ferro */}
      <g transform="translate(150 404) scale(1.35)"><path d="M4 0 V-14 M44 0 V-14" stroke="#E9E1D3" strokeWidth="4" strokeLinecap="round" /><path d="M0 -16 C-2 -40 10 -44 24 -40 C38 -44 50 -40 48 -16" stroke="#FFFFFF" strokeWidth="4" fill="none" /><path d="M10 -18 V-38 M18 -18 V-38 M30 -18 V-38 M38 -18 V-38" stroke="#FFFFFF" strokeWidth="2.4" />{ret(-3, -18, 54, 6, '#FFFFFF', 3)}{ret(-3, -14, 54, 3, '#D9CFC1', 1.5)}</g>
      {molduraArvore('#F29DBB', '#7E5A4C', { flor: '#FFDCE7' })}
      <g transform="translate(16 34)">
        {lago('#7CC9E4', '#7E9A5A')}
        {vitoria(66, 440, 1.3, '#F0768E')}{vitoria(112, 456, 1, '#FFFFFF')}{vitoria(24, 468, 1.1)}{vitoria(72, 480, 0.9, '#F7A8BC')}
      </g>
      {arbusto(6, 446, 0.7, '#5FA877', '#FFFFFF')}
      {arbusto(200, 402, 0.46, '#5FA877', '#F0768E')}
      {canteiros('#9CC874', '#7FB765', ['#F9A8BE', '#FFFFFF', '#FFD45E'], true)}
      {varios(16, (i) => bola(20 + acaso(i + 60) * 190, 520 + acaso(i + 80) * 250, 4, '#F9C2D2', 2.4))}
    </>
  ),
};

// ---------- 3. Vila: padaria de esquina, chafariz e bandeirinhas ----------
const toldoQ = (x: number, y: number, w: number, c: string, n: number) => {
  const p = w / n;
  return <g>{ret(x - 4, y - 7, w + 8, 9, dk(c, 0.2), 3)}{varios(n, (i) => <path d={`M${x + i * p + 4 - (i * 8) / n} ${y} H${x + (i + 1) * p + 4 - ((i + 1) * 8) / n} L${x + (i + 1) * p - 6 + ((i + 1) * 12) / n} ${y + 26} a${p / 2 + 0.6} 9 0 0 1 ${-p - 12 / n} 0Z`} fill={i % 2 ? '#FFFFFF' : c} />)}</g>;
};
const bandeirinhas = (a: P, b: P, barriga: number, n: number, cores: string[]) => {
  const q: P = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + barriga];
  const em = (s: number): P => [(1 - s) ** 2 * a[0] + 2 * s * (1 - s) * q[0] + s * s * b[0], (1 - s) ** 2 * a[1] + 2 * s * (1 - s) * q[1] + s * s * b[1]];
  return <g>{risco(`M${a[0]} ${a[1]} Q${q[0]} ${q[1]} ${b[0]} ${b[1]}`, '#A58A6E', 2.2)}{varios(n, (i) => { const [x, y] = em((i + 0.5) / n); const c = cores[i % cores.length]; return <><path d={`M${x - 10} ${y - 1} h20 l-10 22Z`} fill={c} /><path d={`M${x} ${y - 1} h10 l-10 22Z`} fill={dk(c, 0.1)} /></>; })}</g>;
};
const chafariz = (x: number, y: number, s: number) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="agua">
    <ellipse cy="4" rx="74" ry="16" fill="#8A6B45" opacity="0.2" />
    <path d="M-68 -26 C-68 -12 -62 2 -50 4 C-20 12 20 12 50 4 C62 2 68 -12 68 -26Z" fill="#D8CFDF" /><path d="M20 9 C32 8 42 7 50 4 C62 2 68 -12 68 -26 H34 C34 -10 30 2 20 9Z" fill="#BFB4CB" />
    <ellipse cy="-27" rx="72" ry="17" fill="#EFEAF4" /><ellipse cy="-27" rx="62" ry="12.6" fill="#6CBDE6" /><path d="M-62 -27 A62 12.6 0 0 1 62 -27 A62 10 0 0 0 -62 -27Z" fill="#4E9CC6" />
    <path d="M-10 -22 C-6 -40 -6 -60 -9 -74 H9 C6 -60 6 -40 10 -22Z" fill="#E2DAE9" /><path d="M2 -20 C4 -40 4 -60 3 -74 H9 C6 -60 6 -40 10 -22Z" fill="#C6BCD2" />
    <path d="M-36 -78 C-32 -62 32 -62 36 -78Z" fill="#D8CFDF" /><ellipse cy="-78" rx="38" ry="7.6" fill="#EFEAF4" /><ellipse cy="-78" rx="31" ry="5" fill="#6CBDE6" />
    <path d="M-5 -78 V-96 H5 V-78Z" fill="#E2DAE9" />{bola(0, -100, 8, '#F9CB5C')}
    <path className="water-fall" strokeDasharray="10 5" d="M-34 -76 C-46 -66 -48 -50 -48 -32 M34 -76 C46 -66 48 -50 48 -32 M-16 -74 C-22 -60 -24 -46 -24 -26 M16 -74 C22 -60 24 -46 24 -26" stroke="#C4EAF9" strokeWidth="4.6" fill="none" strokeLinecap="round" />
  </g>
);
const pombo = (x: number, y: number, s: number, v = 1) => <g transform={`translate(${x} ${y}) scale(${s * v} ${s})`} data-tap="bicho">{bola(0, 1, 18, '#B99B66', 4, 0.5)}{risco('M-3 -4 V0 M4 -4 V0', '#F0897A', 2.4)}<path d="M-26 -8 L-10 -20 C-2 -26 6 -24 9 -30 C8 -40 22 -42 22 -31 C24 -14 12 -3 0 -3 C-10 -3 -16 -6 -26 -8Z" fill="#A9B4D0" /><path d="M-26 -8 L-8 -18 C2 -20 8 -14 4 -8 C-4 -4 -16 -6 -26 -8Z" fill="#8592B8" /><path d="M10 -28 C14 -24 20 -24 22 -27 C22 -22 20 -18 18 -16 C14 -18 11 -22 10 -28Z" fill="#8CC2B0" /><path d="M21 -34 L28 -31 L21 -29Z" fill="#F6A24E" /><circle cx="17" cy="-34" r="1.8" fill="#3A3146" /></g>;
const vila: Lugar = {
  nome: 'Praça da vila',
  dica: 'Padaria, chafariz e bandeirinhas',
  ceu: ['#6CC3F5', '#DDF2FA'],
  chao: '#E9D6AE',
  clima: 'fumaca',
  draw: (t) => (
    <>
      {nuvemQ(196, 126, 0.86)}{nuvemQ(150, 226, 0.5)}
      {colina([[-20, 296], [80, 266], [170, 290], [260, 260], [420, 284]], '#B4DCA4')}
      {moita(90, 356, 140, 62, '#7FB982', 3)}
      {/* torre do relógio ao longe */}
      <g data-tap="sino" transform="translate(-46 0)">{ret(160, 206, 34, 150, '#F4E1C2')}{ret(184, 206, 12, 150, '#D9C29C')}{pol([[154, 208], [200, 208], [177, 158]], '#8E7BC4')}{pol([[188, 208], [202, 208], [177, 158]], '#7565A8')}{ret(176, 142, 2.6, 18, '#8A6B8E')}{bola(177, 141, 4, '#F9CB5C')}{bola(175, 230, 13, '#FFFFFF')}{bola(175, 230, 10, '#FBF1D8')}{risco('M175 223 V230 L180 234', '#5D4A6E', 2.6)}</g>{janQ(t, 129, 268, 16, 26, { f: 'arco' })}
      {chaoQ('#E9D6AE')}{encosta('#DCC492')}{caminhoQ('#F3E6C8')}
      {/* pedras do calçamento, maiores perto e menores longe */}
      {varios(9, (l) => varios(8, (i) => { const y = 404 + l * l * 5.4; const w = 24 + l * 5; const x = i * w * 1.9 + (l % 2) * w - 20; return acaso(l * 13 + i) > 0.5 && x < 410 ? <rect x={x} y={y} width={w} height={7 + l * 1.5} rx={4 + l * 0.6} fill={(i + l) % 3 ? '#D9C190' : '#F6EBD0'} opacity="0.75" /> : null; }))}
      {/* padaria */}
      {fumaca(396, 96)}
      {escala(t, 196, C, 2.2, () => casa({ x: 0, y: 0, w: 92, g: 90, h: 66, r: 48, parede: '#FFF3DC', telha: '#C76B52', moldura: '#8A5A40', linhas: 6, base: [8, '#CDBCA9'], vira: true }))}
      <path d="M196 252 H394 M238 252 L295 158 L352 252 M295 158 V252" stroke="#8A5A40" strokeWidth="8" fill="none" />
      {janQ(t, 295, 214, 36, 38, { c: '#8A5A40', f: 'arco', flor: '#F0768E' })}
      {/* vitrine */}
      {janQ(t, 351, 338, 66, 62, { c: '#8A5A40', v: '#FBE3AE' })}{varios(3, (i) => <g>{ret(324 + i * 19, 356, 17, 3, '#8A5A40')}<path d={`M${326 + i * 19} 356 c0 -11 13 -11 13 0Z`} fill={i % 2 ? '#D08E4E' : '#E8AE62'} /></g>)}
      {portaA('q3', 254, C, 58, 98, '#4F9C90', '#8A5A40', { placa: false, olho: '#D9F4EC' })}
      {toldoQ(202, 262, 186, '#E8705C', 10)}
      {/* placa da padaria (pão) */}
      <g data-tap="casa">{risco('M196 212 H168', '#5D4A44', 5)}{risco('M174 212 V222', '#5D4A44', 2.4)}{ret(150, 221, 46, 34, '#8A5A40', 9)}{ret(153, 224, 40, 28, '#A8744C', 7)}<path d="M158 244 c0 -15 30 -15 30 0 c0 4 -30 4 -30 0Z" fill="#F4C47C" /><path d="M165 234 l4 7 M173 232 l4 7 M181 234 l3 5" stroke="#C98A50" strokeWidth="2.6" strokeLinecap="round" /></g>
      {pisar(254, 400, 40, '#D8C7AE')}
      <g transform="translate(392 408) scale(1.5)">{ret(-16, -14, 32, 14, '#B97A4E', 3)}{varios(5, (i) => bola(-12 + i * 6, -18 - (i % 2) * 5, 6.6, i % 2 ? '#6FAE62' : '#5E9A54'))}{varios(4, (i) => florzona(-10 + i * 7, -23 - (i % 2) * 3, 4, i % 2 ? '#FFFFFF' : '#F0768E'))}</g>
      {/* casa lilás cortada na borda (moldura) */}
      <g data-tap="casa">
        {ret(-20, 96, 76, 330, '#C9B8EA')}{ret(56, 104, 20, 316, '#A997D0')}
        {pol([[-30, 100], [64, 100], [46, 60], [-30, 60]], '#6F7FB8')}{pol([[64, 100], [84, 106], [62, 60], [46, 60]], '#5C6AA0')}{varios(5, (i) => risco(`M${-20 + i * 19} 62 l4 36`, '#8392C8', 2.6))}{ret(-26, 97, 92, 9, '#FFFFFF', 3)}{pol([[66, 97], [86, 103], [86, 112], [66, 106]], '#E4DDF0')}
        {janQ(t, 18, 168, 40, 58, { f: 'arco', flor: '#F0768E' })}
        {janQ(t, 18, 300, 42, 60, { flor: '#FFD45E' })}
        {ret(-20, 408, 76, 18, '#A08FC4')}{ret(56, 404, 20, 16, '#8C7BB0')}{ret(-20, 236, 96, 7, '#B3A1DB')}
      </g>
      {bandeirinhas([74, 122], [214, 168], 20, 7, ['#EE6A5C', '#FFD45E', '#5FB8E8', '#8CCB7A'])}
      {risco('M74 252 H98', '#4E5570', 5)}{lampiao(t, 96, 264, '#4E5570', 1.2)}
      {chafariz(62, 488, 1)}
      {pombo(338, 586, 1)}{pombo(368, 604, 0.86, -1)}{pombo(60, 640, 0.95)}
    </>
  ),
};

// ---------- 4. Floresta: casa dentro da árvore gigante, riacho e ponte ----------
const cogu = (x: number, y: number, s: number, c?: string) => cogumelo(x, y, s, c);
const floresta: Lugar = {
  nome: 'Clareira da floresta',
  dica: 'A casa mora dentro da árvore',
  ceu: ['#6CC6F0', '#CFF0E6'],
  chao: '#9CC765',
  clima: 'folhas',
  draw: (t) => (
    <>
      {nuvemQ(206, 196, 0.6)}
      {montanha(86, 340, 170, 120, '#8ECBE0')}
      {moita(40, 350, 200, 118, '#9AD3BE', 5)}
      {varios(4, (i) => pinheiro(70 + i * 40, 350, 1.25 + (i % 2) * 0.35, i % 2 ? '#4F9C86' : '#5FAE92'))}
      {colina([[-20, 336], [80, 320], [170, 334], [240, 322], [420, 330]], '#79B764')}
      {chaoQ('#9CC765')}{encosta('#82B44E')}{caminhoQ('#C0D97F')}
      {/* árvore-casa */}
      <g data-tap="casa">
        <path d="M150 408 C182 398 198 372 206 330 C216 270 214 190 200 120 L182 60 L212 48 C222 74 230 90 238 104 L236 -20 H440 V408 C420 402 404 398 392 404 C372 394 350 394 330 402 H232 C214 396 196 400 180 404 C168 400 158 402 150 408Z" fill="#9A6242" />
        <path d="M372 -20 H440 V408 C420 402 404 398 392 404 C388 330 404 240 392 150 C388 90 380 40 372 -20Z" fill="#7E4D33" />
        <path d="M150 408 C182 398 198 372 206 330 C212 300 214 262 212 226 C224 280 222 350 200 384 C190 398 172 404 150 408Z" fill="#B57850" />
        {risco('M250 40 C246 90 252 130 248 168 M348 30 C344 70 352 110 346 140 M366 180 C360 220 368 260 362 300 M232 190 C230 220 236 250 230 276', '#7E4D33', 6)}
        {risco('M206 118 C200 98 194 82 188 66', '#B57850', 6)}
      </g>
      {/* janelas e varandinha */}
      {janQ(t, 330, 156, 54, 54, { f: 'redonda', c: '#E9B878', v: '#8CCBE4' })}
      {janQ(t, 250, 214, 34, 34, { f: 'redonda', c: '#E9B878' })}
      <g>{pol([[288, 200], [420, 200], [420, 212], [282, 212]], '#C98A55')}{pol([[282, 212], [420, 212], [420, 220], [288, 220]], '#A56B3F')}{varios(9, (i) => ret(292 + i * 15, 178, 5, 24, '#DBA067', 2))}{ret(286, 173, 134, 7, '#E9B878', 3)}{risco('M300 220 L316 246 M392 220 L378 246', '#A56B3F', 6)}</g>
      {portaR('q4', 300, C + 4, 50, '#F4C98A', '#C9814E', { placa: '#E79A4E' })}
      {lampiao(t, 222, 300, '#5D4A38', 1.1)}
      {/* musgo e cogumelos na casca */}
      {org([[356, 398], [360, 372], [386, 362], [410, 372], [424, 398]], '#6DB05A')}{org([[384, 400], [392, 384], [416, 380], [430, 400]], '#86C46A')}
      <g data-tap="cogumelo"><path d="M212 262 C196 260 190 250 194 246 C202 240 214 244 218 252Z" fill="#F08A5C" /><path d="M214 282 C200 282 194 272 197 268 C204 263 214 266 219 273Z" fill="#F6A676" /></g>
      {gomos([[196, 44, 34], [232, 20, 40], [286, 30, 44], [346, 22, 50], [404, 40, 46], [204, -8, 36]], '#3F8E58')}{gomos([[200, 18, 34], [240, 0, 40], [300, 4, 46], [364, -4, 52], [418, 14, 40]], '#5BB06C')}
      <path d="M262 30 q9 9 18 0 M318 36 q9 9 18 0 M372 30 q9 9 18 0" stroke="#3F8E58" strokeWidth="4" fill="none" strokeLinecap="round" />
      {pisadas('#D8A878')}
      {cogu(186, 420, 1.5)}{cogu(168, 424, 1, '#F6A24E')}
      {lenha(368, 474, 0.8, '#B97A4E')}
      {/* riacho e pontezinha */}
      <g transform="translate(16 34)">{lago('#62B8E6', '#6E8A42')}
      <g><path d="M34 512 C44 470 96 440 142 430 L166 446 C120 458 76 486 66 524Z" fill="#7E5236" transform="translate(0 7)" /><path d="M34 508 C44 466 96 436 142 426 L166 442 C120 454 76 482 66 520Z" fill="#D09A62" />{risco('M44 486 L74 504 M56 470 L84 488 M72 457 L98 474 M92 446 L116 463 M114 437 L138 453', '#A8744C', 3)}{risco('M36 508 V478 M64 462 V434 M104 440 V414 M142 428 V402', '#B97A4E', 6)}{risco('M36 482 C48 456 72 436 104 418 C118 411 130 407 142 406', '#E0AE78', 5)}</g></g>
      {/* pinheiros da moldura */}
      {pinheiro(16, 428, 4.3, '#3F8E72')}{pinheiro(-40, 452, 4.6, '#2F7D66')}{samambaia(10, 452, 1.5, '#5FA54E')}
            {samambaia(392, 566, 1.4, '#5FA54E')}
      {cogu(364, 646, 1.1, '#F6A24E')}
      {canteiros('#84B650', '#74AA48', ['#FFFFFF', '#FFE28A', '#D9C4F6'])}
    </>
  ),
};

// ---------- 5. Praia: bangalô de palha, mar entrando pela esquerda ----------
const coqueirao = (x: number, y: number, s: number, vira = 1) => {
  const folha = (a: number, l: number, c: string, k: number) => <path key={k} transform={`rotate(${a})`} d={`M0 0 C${l * 0.3} ${-l * 0.24} ${l * 0.75} ${-l * 0.2} ${l} ${l * 0.16} L${l * 0.86} ${l * 0.09} L${l * 0.84} ${l * 0.2} L${l * 0.68} ${l * 0.06} L${l * 0.64} ${l * 0.18} L${l * 0.48} ${l * 0.05} L${l * 0.42} ${l * 0.16} L${l * 0.26} ${l * 0.05} Z`} fill={c} />;
  return (
    <g className="lg-balanca" data-tap="arvore"><g transform={`translate(${x} ${y}) scale(${s * vira} ${s})`}>
      <path d="M-20 4 C-16 -80 0 -200 62 -300 L82 -290 C34 -196 22 -90 20 4Z" fill="#C08A58" /><path d="M6 4 C10 -90 30 -200 74 -294 L82 -290 C34 -196 22 -90 20 4Z" fill="#A26F43" />
      {varios(9, (i) => risco([`M-17 -28 q18 9 38 1`, `M-14 -58 q17 9 36 1`, `M-10 -90 q16 9 34 1`, `M-4 -122 q15 9 32 2`, `M4 -154 q14 9 30 3`, `M13 -186 q12 9 27 4`, `M24 -216 q11 9 25 5`, `M37 -244 q10 8 22 6`, `M50 -270 q9 8 20 7`][i], '#8E5F38', 4))}
      <g transform="translate(74 -298)">
        {folha(168, 128, '#3E9468', 1)}{folha(20, 128, '#3E9468', 2)}{folha(-62, 104, '#3E9468', 3)}{folha(-118, 108, '#3E9468', 8)}
        {folha(196, 134, '#56B07C', 4)}{folha(-8, 138, '#56B07C', 5)}{folha(-36, 122, '#6EC48E', 6)}{folha(222, 118, '#6EC48E', 7)}
        {bola(-9, 10, 11, '#8E5F38')}{bola(12, 13, 11, '#7A4F2E')}{bola(1, 19, 11, '#A26F43')}{bola(-2, 15, 3, '#C08A58')}
      </g>
    </g></g>
  );
};
const estrelaMar = (x: number, y: number, s: number, c: string) => <g transform={`translate(${x} ${y}) scale(${s}) rotate(-12)`} data-tap="bicho"><path d="M0 -13 L3.6 -4.6 L13 -4 L6 2 L8.4 11 L0 6 L-8.4 11 L-6 2 L-13 -4 L-3.6 -4.6Z" fill={c} stroke={c} strokeWidth="5" strokeLinejoin="round" /><path d="M0 -7 V-3 M5 -1 L8 -2 M-5 -1 L-8 -2 M3 4 L4.6 7 M-3 4 L-4.6 7" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.7" /></g>;
const concha = (x: number, y: number, s: number, c: string) => <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="bicho"><path d="M-6 8 L-4 2 H4 L6 8Z" fill={dk(c, 0.12)} /><path d="M0 4 C-10 2 -17 -6 -15 -14 C-10 -20 10 -20 15 -14 C17 -6 10 2 0 4Z" fill={c} /><path d="M0 3 V-17 M-3 2 L-9 -16 M3 2 L9 -16" stroke={dk(c, 0.16)} strokeWidth="2.2" strokeLinecap="round" /></g>;
const tropical: Lugar = {
  nome: 'Praia do bangalô',
  dica: 'Mar calmo, coqueiro e pé na areia',
  ceu: ['#4FBDF5', '#C9F0FB'],
  sol: [236, 76],
  chao: '#F6DFA6',
  clima: 'ondas',
  draw: (t) => (
    <>
      {nuvemQ(150, 236, 0.66)}{nuvemQ(240, 128, 0.72)}
      {ret(-20, 290, 440, 250, '#4BB4DE')}{ret(-20, 290, 440, 14, '#7CCBEA')}
      {org([[96, 294], [112, 276], [134, 268], [156, 280], [172, 294]], '#6FBF9A')}{org([[134, 294], [150, 282], [172, 284], [188, 294]], '#5AAA88')}
      {/* veleiro */}
      <g className="float-bob"><g transform="translate(118 334) scale(1.25)" data-tap="bola"><ellipse cy="2" rx="30" ry="3" fill="#FFFFFF" opacity="0.5" /><path d="M-26 -10 H26 L18 2 H-18Z" fill="#EE6A5C" /><path d="M8 -10 H26 L18 2 H4Z" fill="#D0564A" />{ret(-1.6, -54, 3.2, 45, '#8A5F44')}<path d="M4 -52 C20 -38 24 -26 24 -15 H4Z" fill="#FFFFFF" /><path d="M-4 -46 C-16 -34 -20 -24 -20 -15 H-4Z" fill="#FFE28A" /></g></g>
      {risco('M14 330 H52 M150 352 H196 M30 372 H76 M96 392 H140 M172 326 H204 M8 408 H48', '#A9E3F5', 4, 0.8)}
      {/* água rasa, espuma e areia */}
      <path d="M-20 510 C30 500 84 474 124 440 C160 408 186 370 246 350 C300 336 360 342 420 340 V560 H-20Z" fill="#8FDCEB" />
      <path d="M-20 524 C34 514 92 486 132 452 C168 420 196 380 254 358 C306 344 362 348 420 346 V570 H-20Z" fill="#FFFFFF" />
      <path d="M-20 536 C38 526 98 496 140 462 C176 430 204 388 260 364 C310 350 364 354 420 350 V890 H-20Z" fill="#E9CB88" />
      <path d="M-20 554 C46 542 106 510 150 476 C186 442 214 396 268 370 C316 354 366 358 420 354 V890 H-20Z" fill="#F6DFA6" />
      <path d="M266 372 C316 354 366 358 420 354 V640 C396 610 372 566 334 524 C300 486 280 440 266 372Z" fill="#EFD190" />
      {caminhoQ('#FCEBC0')}
      {/* bangalô sobre a varanda de madeira */}
      {ret(214, 366, 8, 40, '#A26F43')}{ret(262, 366, 8, 40, '#A26F43')}{ret(324, 366, 8, 40, '#A26F43')}{ret(384, 366, 8, 40, '#A26F43')}{ret(204, 382, 230, 20, '#7E5236', 0, 0.35)}
      {escala(t, 206, 366, 2.1, () => casa({ x: 0, y: 0, w: 92, g: 84, h: 52, r: 50, parede: '#F7E3B4', telha: '#D9A860', moldura: '#A26F43', tipo: 'palha', linhas: 7, tex: 'tabua', vira: true, beiral: 9 }))}
      {janQ(t, 294, 206, 32, 32, { f: 'redonda', c: '#A26F43' })}
      {janQ(t, 232, 306, 32, 42, { c: '#A26F43', flor: '#F0768E' })}{janQ(t, 356, 306, 32, 42, { c: '#A26F43', flor: '#F0768E' })}
      {portaA('q5', 294, 366, 56, 92, '#3FB0B8', '#FFF3DC', { olho: '#D4F3F5', placa: '#F6CE8A' })}
      {ret(196, 362, 240, 10, '#DBA067', 3)}{ret(196, 370, 240, 7, '#A8744C', 2)}
      {varios(3, (i) => <g>{ret(262 - i * 5, 376 + i * 10, 66 + i * 10, 8, '#DBA067', 2)}{ret(262 - i * 5, 382 + i * 10, 66 + i * 10, 4, '#A8744C', 1)}</g>)}
      {/* pranchas */}
      <g transform="translate(396 420) rotate(9)" data-tap="bola"><path d="M-14 4 C-26 -50 -16 -110 0 -128 C16 -110 26 -50 14 4 C6 8 -6 8 -14 4Z" fill="#F0768E" /><path d="M4 7 C10 -40 8 -100 0 -128 C16 -110 26 -50 14 4Z" fill="#D9607A" /><path d="M-20 -66 C-10 -58 10 -58 20 -66 L19 -46 C8 -38 -8 -38 -20 -46Z" fill="#FFFFFF" /><path d="M0 -122 V4" stroke="#FFFFFF" strokeWidth="2.4" /></g>
      <g transform="translate(364 424) rotate(-5)" data-tap="bola"><path d="M-13 4 C-24 -44 -15 -96 0 -112 C15 -96 24 -44 13 4 C5 8 -5 8 -13 4Z" fill="#FFD45E" /><path d="M4 7 C9 -36 7 -88 0 -112 C15 -96 24 -44 13 4Z" fill="#EDBB3C" /><path d="M-18 -30 C-8 -24 8 -24 18 -30 M-20 -44 C-8 -38 8 -38 20 -44" stroke="#3FB0B8" strokeWidth="6" fill="none" /></g>
      {/* guarda-sol e toalha */}
      <g transform="translate(330 610)" data-tap="bola">{pol([[-2, 6], [78, -6], [92, 20], [8, 34]], '#5FC3CC')}{pol([[14, 3.6], [30, 1.2], [44, 27.6], [28, 30.4]], '#FFFFFF')}{pol([[46, -1.2], [62, -3.6], [77, 22.4], [61, 25]], '#FFFFFF')}</g>
      <g transform="translate(372 606)" data-tap="bola">{risco('M0 0 L-8 -112', '#FFFFFF', 6)}<path d="M-78 -84 C-70 -134 -12 -156 0 -136 C24 -148 66 -122 66 -74 C46 -92 18 -98 -4 -92 C-30 -100 -58 -98 -78 -84Z" fill="#EE6A5C" /><path d="M-8 -140 C-34 -130 -48 -112 -50 -93 C-36 -98 -18 -97 -4 -92 C-4 -112 -4 -126 -8 -140Z" fill="#FFFFFF" /><path d="M-8 -140 C14 -136 34 -112 38 -88 C26 -94 10 -96 -4 -92 C-4 -112 -4 -126 -8 -140Z" fill="#FFF0E6" /><path d="M4 -138 C28 -144 66 -120 66 -74 C58 -82 48 -86 38 -88 C34 -110 20 -130 4 -138Z" fill="#D0564A" />{bola(-9, -141, 5, '#FFD45E')}</g>
      <path d="M-20 516 C10 506 48 514 66 540 C50 570 10 574 -20 572Z" fill="#F6DFA6" />{coqueirao(8, 548, 1.18)}{tufoQ(-2, 556, '#7DBB6A', 1)}{tufoQ(32, 560, '#94CB78', 0.8)}
      {/* castelo de areia */}
      <g transform="translate(64 640)" data-tap="bola">{bola(2, 2, 46, '#E3C27C', 9)}<path d="M-34 0 L-30 -30 H-8 L-6 0Z" fill="#EDC97E" /><path d="M6 0 L8 -26 H30 L34 0Z" fill="#E0B868" /><path d="M-16 0 L-12 -44 H16 L20 0Z" fill="#F4D692" /><path d="M6 0 V-44 H16 L20 0Z" fill="#E0B868" />{varios(3, (i) => ret(-12 + i * 10.4, -51, 7, 9, i > 1 ? '#E0B868' : '#F4D692', 1.4))}{varios(2, (i) => <g>{ret(-31 + i * 14, -36, 8, 8, '#EDC97E', 1.4)}{ret(8 + i * 14, -32, 8, 8, '#E0B868', 1.4)}</g>)}<path d="M-5 0 V-12 A7 7 0 0 1 9 -12 V0Z" fill="#C99A4E" />{risco('M2 -50 V-68', '#8A5F44', 2.6)}<path className="flag-wave" d="M3 -68 L20 -62 L3 -56Z" fill="#EE6A5C" /></g>
      {estrelaMar(262, 650, 1.05, '#F58A6A')}{concha(118, 566, 1, '#F9C2D2')}{concha(200, 748, 1.1, '#FFFFFF')}{estrelaMar(66, 764, 0.9, '#F0768E')}{concha(352, 730, 0.9, '#F9C2D2')}
      {varios(18, (i) => bola(20 + acaso(i + 7) * 360, 520 + acaso(i + 31) * 320, 2.6, '#E3C27C', 1.8))}
    </>
  ),
};

// ---------- 6. Neve: chalé de toras, lago congelado e boneco de neve ----------
const pinheirao = (x: number, y: number, s: number, c: string) => pinheiro(x, y, s, c, true);
const neve: Lugar = {
  nome: 'Vale nevado',
  dica: 'Chalé quentinho e lago de gelo',
  ceu: ['#6FB6F0', '#DDF0FC'],
  sol: [206, 170],
  chao: '#EDF4FC',
  clima: 'neve',
  draw: (t) => (
    <>
      {nuvemQ(120, 176, 0.6)}
      {montanha(20, 352, 190, 170, '#93B8DE', '#FFFFFF')}{montanha(130, 352, 200, 130, '#A6C6E6', '#FFFFFF')}
      {colina([[-20, 326], [70, 306], [160, 322], [250, 304], [420, 320]], '#CFE2F4')}
      {varios(4, (i) => pinheirao(94 + i * 32, 352 - (i % 2) * 6, 0.9 + (i % 2) * 0.3, '#5E9C94'))}
      {chaoQ('#EDF4FC')}{encosta('#DCE9F7')}{caminhoQ('#FBFDFF')}
      {fumaca(392, 118)}
      {escala(t, 198, C, 2.2, () => <>{chamine(78, -64, 48, '#A9857A')}{casa({ x: 0, y: 0, w: 92, g: 86, h: 52, r: 54, parede: '#B97A52', telha: '#8A5A40', moldura: '#7A4B35', tex: 'tronco', tipo: 'neve', base: [8, '#B9BDC9'], linhas: 5, vira: true })}</>)}
      {janQ(t, 292, 214, 34, 34, { f: 'redonda', c: '#F6E3C4', v: '#FFD98A' })}
      {janQ(t, 230, 332, 34, 42, { c: '#F6E3C4', v: '#FFD98A' })}{janQ(t, 356, 332, 34, 42, { c: '#F6E3C4', v: '#FFD98A' })}
      {ret(208, 353, 44, 8, '#FFFFFF', 4)}{ret(334, 353, 44, 8, '#FFFFFF', 4)}
      {portaA('q6', 292, C, 60, 98, '#D9574C', '#F6E3C4', { placa: false, olho: '#FFD98A' })}
      {/* guirlanda de folhas */}
      <g data-tap="flor">{varios(12, (i) => bola(294 + Math.cos(i * 0.5236) * 15, 324 + Math.sin(i * 0.5236) * 15, 6.4, i % 2 ? '#4F9C72' : '#3E8A62'))}{varios(4, (i) => bola(294 + Math.cos(i * 1.57 + 0.6) * 15, 324 + Math.sin(i * 1.57 + 0.6) * 15, 3, '#FFD45E'))}</g>
      {pisar(292, 400, 42, '#D5DCE8')}
      {([[284, 426], [268, 448], [276, 470], [250, 490], [258, 514]] as P[]).map(([x, y], i) => <g key={i}>{bola(x, y, 8 + i, '#D3E1F0', 4 + i * 0.4)}</g>)}
      {/* lago de gelo */}
      <g data-tap="brilho" transform="translate(16 36)">
        <path d="M-60 404 C-10 390 70 392 118 404 C160 416 180 434 170 452 C160 474 120 472 100 486 C80 502 20 510 -60 506Z" fill="#FFFFFF" /><path d="M-60 414 C-10 402 66 402 110 414 C148 424 164 438 156 450 C146 466 112 464 92 476 C72 490 20 498 -60 494Z" fill="#A9D8F2" />
        <path d="M-60 414 C-10 402 66 402 110 414 C148 424 164 438 156 450 C156 434 124 426 92 421 C48 414 -10 414 -60 426Z" fill="#8AC4E6" />
        <path d="M20 424 L70 424 L20 478 H-20Z M94 430 L110 432 L70 470 L56 472Z" fill="#FFFFFF" opacity="0.4" />{risco('M30 462 C50 446 80 446 96 452 M70 436 C60 446 74 456 88 446 M112 440 l12 6 l-4 8', '#FFFFFF', 2.6, 0.9)}
      </g>
      {/* placa de madeira com neve */}
      <g transform="translate(182 430)">{ret(-3, -44, 7, 46, '#9A6A48', 2)}<path d="M-24 -48 H18 L30 -37 L18 -26 H-24Z" fill="#C98A55" /><path d="M-26 -48 C-20 -56 -8 -50 -2 -54 C8 -58 14 -50 20 -49 L18 -45 H-24Z" fill="#FFFFFF" />{risco('M-14 -37 H12', '#8E5F38', 3)}</g>
      {/* boneco de neve */}
      <g transform="translate(368 494)" data-tap="boneco">{bola(0, 2, 40, '#C9D9EC', 8)}{bola(0, -24, 32, '#FFFFFF', 28)}<path d="M14 -48 A32 28 0 0 1 4 4 A44 34 0 0 0 14 -48Z" fill="#DCE8F6" />{bola(0, -66, 24, '#FFFFFF')}<path d="M10 -88 A24 24 0 0 1 4 -42 A34 34 0 0 0 10 -88Z" fill="#DCE8F6" />{bola(-9, -70, 2.8, '#4A3F55')}{bola(7, -70, 2.8, '#4A3F55')}<path d="M-2 -65 L-20 -60 L-2 -59Z" fill="#F4953C" />{risco('M-6 -54 q5 4 10 0', '#4A3F55', 2.2)}<path d="M-22 -48 C-10 -40 12 -40 22 -48 L22 -40 C12 -32 -10 -32 -22 -40Z" fill="#EE6A5C" /><path d="M8 -38 L20 -40 L24 -16 L12 -14Z" fill="#D9574C" />{bola(0, -24, 3, '#4A3F55')}{bola(0, -12, 3, '#4A3F55')}{risco('M-28 -30 L-50 -46 M-42 -40 L-48 -34 M28 -30 L46 -50', '#8E5F38', 4)}<path d="M-22 -82 C-20 -108 20 -108 22 -82Z" fill="#5C78C4" />{ret(-25, -87, 50, 9, '#7F9CE0', 4.5)}{bola(0, -106, 7, '#FFFFFF')}</g>
      {/* trenó */}
      <g transform="translate(58 648) scale(1.15)" data-tap="bola">{bola(4, 8, 48, '#D3E1F0', 6)}{risco('M-38 6 H34 C46 6 48 -8 38 -12', '#C9413E', 5)}{risco('M-24 6 V-8 M20 6 V-8', '#C9413E', 4)}{ret(-34, -16, 64, 7, '#DBA067', 3)}{ret(-34, -11, 64, 4, '#A8744C', 2)}</g>
      {pinheirao(22, 430, 4.4, '#3F8A7C')}{pinheirao(-42, 452, 4.7, '#2F7A6E')}
      {([[96, 566, 1.1], [330, 640, 1], [210, 716, 1.2], [70, 770, 1], [352, 780, 1.1]] as [number, number, number][]).map(([x, y, s]) => <g key={y}><path transform={`translate(${x} ${y}) scale(${s})`} d="M-34 0 C-26 -10 -8 -13 4 -9 C16 -14 30 -8 34 0Z" fill="#DCE8F6" /><path transform={`translate(${x} ${y}) scale(${s})`} d="M-34 0 C-26 -10 -8 -13 4 -9 C-6 -8 -16 -5 -22 0Z" fill="#FFFFFF" /></g>)}
      {varios(12, (i) => <path d={`M${24 + acaso(i + 3) * 350} ${540 + acaso(i + 22) * 270} v-7 m-3.5 3.5 h7`} stroke="#B9D3EC" strokeWidth="2.4" strokeLinecap="round" />)}
    </>
  ),
};

// ---------- 7. Cidade: predinho de tijolo com escada, praça e prédios ao fundo ----------
const predio = (x: number, y: number, w: number, h: number, c: string, k: number) => <g>{ret(x, y - h, w, h, c)}{ret(x + w * 0.74, y - h, w * 0.26, h, dk(c, 0.1))}{varios(Math.floor(h / 22), (l) => varios(3, (i) => ret(x + 5 + i * (w * 0.22), y - h + 10 + l * 22, w * 0.13, 11, acaso(l * 3 + i + k) > 0.6 ? '#FFF3C4' : lt(c, 0.4), 1.4)))}</g>;
const cidade: Lugar = {
  nome: 'Pracinha da cidade',
  dica: 'Um parque verde no meio dos prédios',
  ceu: ['#69BFF4', '#E3F2F8'],
  chao: '#B2D07A',
  clima: 'cidade',
  draw: (t) => (
    <>
      {nuvemQ(200, 120, 0.7)}
      {predio(60, 350, 44, 120, '#B9CFE8', 1)}{predio(108, 350, 38, 168, '#A9C2E2', 2)}{predio(150, 350, 50, 132, '#C6D3EC', 3)}
      {predio(82, 350, 44, 84, '#F2B8A2', 4)}{predio(140, 350, 40, 104, '#F6D29A', 5)}{predio(176, 350, 40, 72, '#C9B8EA', 6)}
      {moita(-20, 356, 240, 40, '#6DB072', 2)}
      {chaoQ('#B2D07A')}{encosta('#97BE5C')}{caminhoQ('#E6DCC8')}
      {/* calçada em frente ao predinho */}
      <path d="M176 392 H420 V424 C340 414 250 420 168 412Z" fill="#D5D0D6" /><path d="M168 412 C250 420 340 414 420 424 V431 C340 421 250 427 167 419Z" fill="#B3ACB8" />{risco('M214 394 L206 415 M356 394 L362 415 M400 394 L410 419', '#B9B3BE', 2.4)}
      {/* predinho */}
      <g data-tap="casa">
        {ret(204, 40, 176, 352, '#D8785C')}{ret(380, 40, 50, 352, '#A9543F')}
        {varios(30, (i) => ret(208 + (acaso(i) * 156), 60 + Math.round(acaso(i + 50) * 26) * 11, 16, 6, i % 2 ? '#C5664C' : '#E58F74', 1.4))}
        {ret(192, 24, 200, 20, '#F4E3C8', 3)}{ret(392, 24, 40, 20, '#CDB797', 0)}{ret(198, 42, 188, 9, '#D9C4A2', 2)}{varios(9, (i) => ret(204 + i * 21, 46, 9, 12, '#F4E3C8', 2))}
        {ret(204, 238, 176, 10, '#F4E3C8')}{ret(380, 238, 50, 10, '#CDB797')}
        {ret(204, 372, 176, 20, '#B9A48E')}{ret(380, 372, 50, 20, '#95826E')}
      </g>
      {([[242, 104], [342, 104], [242, 190], [342, 190]] as P[]).map(([x, y], i) => <g key={i}>{janQ(t, x, y, 42, 56, { c: '#FFF3DC', f: i < 2 ? 'arco' : undefined, flor: i > 1 ? '#F0768E' : undefined })}</g>)}
      {janQ(t, 350, 312, 40, 66, { c: '#FFF3DC' })}{janQ(t, 406, 190, 26, 56, { c: '#E3CFAE' })}
      {/* porta no alto da escadinha */}
      {portaA('q7', 272, 362, 60, 98, '#3F6FA8', '#FFF3DC', { placa: false, olho: '#CDEBF7' })}
      {toldoQ(228, 252, 90, '#4F9C90', 6)}
      {varios(4, (i) => <g>{ret(232 - i * 5, 362 + i * 10, 82 + i * 10, 10.5, i % 2 ? '#D9CBB6' : '#EADFCB', 1.4)}{ret(232 - i * 5, 369 + i * 10, 82 + i * 10, 3.5, '#B9A48E')}</g>)}
      {risco('M228 366 V330 M208 402 V364 M228 332 L208 366 M318 366 V330 M338 402 V364 M318 332 L338 366', '#4E5570', 5)}
      {/* hidrante */}
      <g transform="translate(380 420) scale(1.25)" data-tap="agua">{ret(-12, -5, 24, 6, '#C9413E', 2)}{ret(-9, -34, 18, 30, '#EE5A4F', 3)}{ret(3, -34, 6, 30, '#C9413E', 2)}<path d="M-11 -33 C-10 -46 10 -46 11 -33Z" fill="#EE5A4F" />{ret(-12, -34, 24, 5, '#F7877C', 2)}{bola(-10, -20, 5, '#F7877C')}{bola(11, -20, 4, '#C9413E')}{ret(-3, -48, 6, 6, '#F9CB5C', 2)}</g>
      
      {/* banco de praça */}
      <g transform="translate(98 406) scale(1.3)"><path d="M6 0 V-12 M46 0 V-12 M4 -12 L0 -32 M48 -12 L52 -32" stroke="#4E5570" strokeWidth="3.6" strokeLinecap="round" />{ret(-4, -35, 60, 6, '#DBA067', 2)}{ret(-3, -27, 58, 6, '#C98A55', 2)}{ret(-3, -16, 60, 5, '#DBA067', 2)}{ret(-3, -12, 60, 3, '#A8744C', 1)}</g>
      {posteQ(t, 184, 416, 128, '#4E5570')}
      {molduraArvore('#5BAF63', '#8A5A3E')}
      <g transform="translate(16 34)">{lago('#6CBDF0', '#7F9A4E')}{pato(82, 450, 0.8)}{pato(44, 474, 0.6, '#FFE9B8')}</g>{arbusto(6, 446, 0.66, '#5FA867')}
      {canteiros('#9AC062', '#86B252', ['#FFFFFF', '#FFD45E', '#F9A8BE'], true)}
    </>
  ),
};

export const TERRA: Record<string, Lugar> = { casinha, jardim, vila, floresta, tropical, neve, cidade };
