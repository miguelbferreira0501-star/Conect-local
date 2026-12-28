// Peças dos cenários de pé no chão (quintal, praça, praia, neve, cidade). Regras do desenho em pecas.tsx.
import { acaso, bola, dk, lt, pinheiro, ret, risco, varios, type P } from '../arenas/kit';
import { cogumelo } from '../arenas/terra';
import { florChao, tufoQ } from './pecas';

/** Tufos e florzinhas espalhados na frente, sempre longe do meio (onde os Lumbis andam). */
export const canteiros = (tufo: string, folha: string, cores: string[], piso = false) => (
  <g>
    {([[46, 628, 1], [356, 604, 0.9], [318, 742, 0.95], [34, 790, 1], [118, 752, 1.1], [214, 806, 0.9]] as [number, number, number][]).slice(0, piso ? 4 : 6).map(([x, y, s]) => <g key={y}>{tufoQ(x, y, tufo, s)}</g>)}
    {([[28, 552, 0.9], [374, 668, 1], [66, 700, 0.95], [306, 584, 0.8], [368, 796, 1]] as [number, number, number][]).map(([x, y, s], i) => <g key={y}>{florChao(x, y, cores[i % cores.length], folha, s)}</g>)}
  </g>
);
export const pato = (x: number, y: number, s: number, c = '#FFFFFF') => (
  <g className="float-bob"><g transform={`translate(${x} ${y}) scale(${s})`} data-tap="bicho">
    <ellipse cy="2" rx="24" ry="4" fill="#FFFFFF" opacity="0.45" /><path d="M-22 -8 C-20 4 14 6 20 -4 C24 -12 26 -16 28 -18 C20 -18 16 -14 8 -14 C2 -14 0 -18 0 -22 C2 -32 -14 -36 -18 -26 C-20 -20 -18 -16 -22 -8Z" fill={c} /><path d="M-4 -8 C2 -12 12 -10 16 -6 C10 0 -2 0 -4 -8Z" fill={dk(c, 0.08)} /><path d="M-18 -25 L-28 -21 L-18 -19Z" fill="#F4A23C" /><circle cx="-11" cy="-25" r="2" fill="#4A3A3A" />
  </g></g>
);
export const vitoria = (x: number, y: number, s: number, flor?: string) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-16 0 A16 6.4 0 1 1 10 5 L0 0 L6 6.2 A16 6.4 0 0 1 -16 0Z" fill="#6CB06A" />{flor && <g>{[-34, 0, 34].map((a) => <path key={a} transform={`rotate(${a} -2 -1)`} d="M-2 -1 C-7 -6 -6 -12 -2 -15 C2 -12 3 -6 -2 -1Z" fill={a ? flor : lt(flor, 0.4)} />)}</g>}</g>;

export const bandeirinhas = (a: P, b: P, barriga: number, n: number, cores: string[]) => {
  const q: P = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + barriga];
  const em = (s: number): P => [(1 - s) ** 2 * a[0] + 2 * s * (1 - s) * q[0] + s * s * b[0], (1 - s) ** 2 * a[1] + 2 * s * (1 - s) * q[1] + s * s * b[1]];
  return <g>{risco(`M${a[0]} ${a[1]} Q${q[0]} ${q[1]} ${b[0]} ${b[1]}`, '#A58A6E', 2.2)}{varios(n, (i) => { const [x, y] = em((i + 0.5) / n); const c = cores[i % cores.length]; return <><path d={`M${x - 10} ${y - 1} h20 l-10 22Z`} fill={c} /><path d={`M${x} ${y - 1} h10 l-10 22Z`} fill={dk(c, 0.1)} /></>; })}</g>;
};
export const chafariz = (x: number, y: number, s: number) => (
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
export const pombo = (x: number, y: number, s: number, v = 1) => <g transform={`translate(${x} ${y}) scale(${s * v} ${s})`} data-tap="bicho">{bola(0, 1, 18, '#B99B66', 4, 0.5)}{risco('M-3 -4 V0 M4 -4 V0', '#F0897A', 2.4)}<path d="M-26 -8 L-10 -20 C-2 -26 6 -24 9 -30 C8 -40 22 -42 22 -31 C24 -14 12 -3 0 -3 C-10 -3 -16 -6 -26 -8Z" fill="#A9B4D0" /><path d="M-26 -8 L-8 -18 C2 -20 8 -14 4 -8 C-4 -4 -16 -6 -26 -8Z" fill="#8592B8" /><path d="M10 -28 C14 -24 20 -24 22 -27 C22 -22 20 -18 18 -16 C14 -18 11 -22 10 -28Z" fill="#8CC2B0" /><path d="M21 -34 L28 -31 L21 -29Z" fill="#F6A24E" /><circle cx="17" cy="-34" r="1.8" fill="#3A3146" /></g>;

export const cogu = (x: number, y: number, s: number, c?: string) => cogumelo(x, y, s, c);

export const coqueirao = (x: number, y: number, s: number, vira = 1) => {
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
export const estrelaMar = (x: number, y: number, s: number, c: string) => <g transform={`translate(${x} ${y}) scale(${s}) rotate(-12)`} data-tap="bicho"><path d="M0 -13 L3.6 -4.6 L13 -4 L6 2 L8.4 11 L0 6 L-8.4 11 L-6 2 L-13 -4 L-3.6 -4.6Z" fill={c} stroke={c} strokeWidth="5" strokeLinejoin="round" /><path d="M0 -7 V-3 M5 -1 L8 -2 M-5 -1 L-8 -2 M3 4 L4.6 7 M-3 4 L-4.6 7" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.7" /></g>;
export const concha = (x: number, y: number, s: number, c: string) => <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="bicho"><path d="M-6 8 L-4 2 H4 L6 8Z" fill={dk(c, 0.12)} /><path d="M0 4 C-10 2 -17 -6 -15 -14 C-10 -20 10 -20 15 -14 C17 -6 10 2 0 4Z" fill={c} /><path d="M0 3 V-17 M-3 2 L-9 -16 M3 2 L9 -16" stroke={dk(c, 0.16)} strokeWidth="2.2" strokeLinecap="round" /></g>;

export const pinheirao = (x: number, y: number, s: number, c: string) => pinheiro(x, y, s, c, true);

export const predio = (x: number, y: number, w: number, h: number, c: string, k: number) => <g>{ret(x, y - h, w, h, c)}{ret(x + w * 0.74, y - h, w * 0.26, h, dk(c, 0.1))}{varios(Math.floor(h / 22), (l) => varios(3, (i) => ret(x + 5 + i * (w * 0.22), y - h + 10 + l * 22, w * 0.13, 11, acaso(l * 3 + i + k) > 0.6 ? '#FFF3C4' : lt(c, 0.4), 1.4)))}</g>;

export const bonecoNeve = (x: number, y: number, s: number) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="boneco">{bola(0, 2, 40, '#C9D9EC', 8)}{bola(0, -24, 32, '#FFFFFF', 28)}<path d="M14 -48 A32 28 0 0 1 4 4 A44 34 0 0 0 14 -48Z" fill="#DCE8F6" />{bola(0, -66, 24, '#FFFFFF')}<path d="M10 -88 A24 24 0 0 1 4 -42 A34 34 0 0 0 10 -88Z" fill="#DCE8F6" />{bola(-9, -70, 2.8, '#4A3F55')}{bola(7, -70, 2.8, '#4A3F55')}<path d="M-2 -65 L-20 -60 L-2 -59Z" fill="#F4953C" />{risco('M-6 -54 q5 4 10 0', '#4A3F55', 2.2)}<path d="M-22 -48 C-10 -40 12 -40 22 -48 L22 -40 C12 -32 -10 -32 -22 -40Z" fill="#EE6A5C" /><path d="M8 -38 L20 -40 L24 -16 L12 -14Z" fill="#D9574C" />{bola(0, -24, 3, '#4A3F55')}{bola(0, -12, 3, '#4A3F55')}{risco('M-28 -30 L-50 -46 M-42 -40 L-48 -34 M28 -30 L46 -50', '#8E5F38', 4)}<path d="M-22 -82 C-20 -108 20 -108 22 -82Z" fill="#5C78C4" />{ret(-25, -87, 50, 9, '#7F9CE0', 4.5)}{bola(0, -106, 7, '#FFFFFF')}</g>
);
export const treno = (x: number, y: number, s: number) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="bola">{bola(4, 8, 48, '#D3E1F0', 6)}{risco('M-38 6 H34 C46 6 48 -8 38 -12', '#C9413E', 5)}{risco('M-24 6 V-8 M20 6 V-8', '#C9413E', 4)}{ret(-34, -16, 64, 7, '#DBA067', 3)}{ret(-34, -11, 64, 4, '#A8744C', 2)}</g>
);
export const hidrante = (x: number, y: number, s: number) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="agua">{ret(-12, -5, 24, 6, '#C9413E', 2)}{ret(-9, -34, 18, 30, '#EE5A4F', 3)}{ret(3, -34, 6, 30, '#C9413E', 2)}<path d="M-11 -33 C-10 -46 10 -46 11 -33Z" fill="#EE5A4F" />{ret(-12, -34, 24, 5, '#F7877C', 2)}{bola(-10, -20, 5, '#F7877C')}{bola(11, -20, 4, '#C9413E')}{ret(-3, -48, 6, 6, '#F9CB5C', 2)}</g>
);
export const bancoPraca = (x: number, y: number, s: number) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M6 0 V-12 M46 0 V-12 M4 -12 L0 -32 M48 -12 L52 -32" stroke="#4E5570" strokeWidth="3.6" strokeLinecap="round" />{ret(-4, -35, 60, 6, '#DBA067', 2)}{ret(-3, -27, 58, 6, '#C98A55', 2)}{ret(-3, -16, 60, 5, '#DBA067', 2)}{ret(-3, -12, 60, 3, '#A8744C', 1)}</g>
);
export const bancoFerro = (x: number, y: number, s: number) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M4 0 V-14 M44 0 V-14" stroke="#E9E1D3" strokeWidth="4" strokeLinecap="round" /><path d="M0 -16 C-2 -40 10 -44 24 -40 C38 -44 50 -40 48 -16" stroke="#FFFFFF" strokeWidth="4" fill="none" /><path d="M10 -18 V-38 M18 -18 V-38 M30 -18 V-38 M38 -18 V-38" stroke="#FFFFFF" strokeWidth="2.4" />{ret(-3, -18, 54, 6, '#FFFFFF', 3)}{ret(-3, -14, 54, 3, '#D9CFC1', 1.5)}</g>
);
export const casteloAreia = (x: number, y: number, s: number) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="bola">{bola(2, 2, 46, '#E3C27C', 9)}<path d="M-34 0 L-30 -30 H-8 L-6 0Z" fill="#EDC97E" /><path d="M6 0 L8 -26 H30 L34 0Z" fill="#E0B868" /><path d="M-16 0 L-12 -44 H16 L20 0Z" fill="#F4D692" /><path d="M6 0 V-44 H16 L20 0Z" fill="#E0B868" />{varios(3, (i) => ret(-12 + i * 10.4, -51, 7, 9, i > 1 ? '#E0B868' : '#F4D692', 1.4))}{varios(2, (i) => <g>{ret(-31 + i * 14, -36, 8, 8, '#EDC97E', 1.4)}{ret(8 + i * 14, -32, 8, 8, '#E0B868', 1.4)}</g>)}<path d="M-5 0 V-12 A7 7 0 0 1 9 -12 V0Z" fill="#C99A4E" />{risco('M2 -50 V-68', '#8A5F44', 2.6)}<path className="flag-wave" d="M3 -68 L20 -62 L3 -56Z" fill="#EE6A5C" /></g>
);
export const guardaSol = (x: number, y: number, s: number) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="bola">{risco('M0 0 L-8 -112', '#FFFFFF', 6)}<path d="M-78 -84 C-70 -134 -12 -156 0 -136 C24 -148 66 -122 66 -74 C46 -92 18 -98 -4 -92 C-30 -100 -58 -98 -78 -84Z" fill="#EE6A5C" /><path d="M-8 -140 C-34 -130 -48 -112 -50 -93 C-36 -98 -18 -97 -4 -92 C-4 -112 -4 -126 -8 -140Z" fill="#FFFFFF" /><path d="M-8 -140 C14 -136 34 -112 38 -88 C26 -94 10 -96 -4 -92 C-4 -112 -4 -126 -8 -140Z" fill="#FFF0E6" /><path d="M4 -138 C28 -144 66 -120 66 -74 C58 -82 48 -86 38 -88 C34 -110 20 -130 4 -138Z" fill="#D0564A" />{bola(-9, -141, 5, '#FFD45E')}</g>
);
export const veleiro = (x: number, y: number, s: number) => (
  <g className="float-bob"><g transform={`translate(${x} ${y}) scale(${s})`} data-tap="bola"><ellipse cy="2" rx="30" ry="3" fill="#FFFFFF" opacity="0.5" /><path d="M-26 -10 H26 L18 2 H-18Z" fill="#EE6A5C" /><path d="M8 -10 H26 L18 2 H4Z" fill="#D0564A" />{ret(-1.6, -54, 3.2, 45, '#8A5F44')}<path d="M4 -52 C20 -38 24 -26 24 -15 H4Z" fill="#FFFFFF" /><path d="M-4 -46 C-16 -34 -20 -24 -20 -15 H-4Z" fill="#FFE28A" /></g></g>
);
export const lagoGelo = (x: number, y: number, s: number) => (
  <g data-tap="brilho" transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-60 404 C-10 390 70 392 118 404 C160 416 180 434 170 452 C160 474 120 472 100 486 C80 502 20 510 -60 506Z" fill="#FFFFFF" /><path d="M-60 414 C-10 402 66 402 110 414 C148 424 164 438 156 450 C146 466 112 464 92 476 C72 490 20 498 -60 494Z" fill="#A9D8F2" />
        <path d="M-60 414 C-10 402 66 402 110 414 C148 424 164 438 156 450 C156 434 124 426 92 421 C48 414 -10 414 -60 426Z" fill="#8AC4E6" />
        <path d="M20 424 L70 424 L20 478 H-20Z M94 430 L110 432 L70 470 L56 472Z" fill="#FFFFFF" opacity="0.4" />{risco('M30 462 C50 446 80 446 96 452 M70 436 C60 446 74 456 88 446 M112 440 l12 6 l-4 8', '#FFFFFF', 2.6, 0.9)}
      </g>
);
