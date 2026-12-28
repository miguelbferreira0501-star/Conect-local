// Peças dos cenários de faz de conta (mar, sonhos, castelo, espaço, céu, Lua). Regras do desenho em pecas.tsx.
import { bola, dk, lt, ret, risco } from '../arenas/kit';

export const estrela = (x: number, y: number, s: number, c: string, g = -8) => <path transform={`translate(${x} ${y}) scale(${s}) rotate(${g})`} data-tap="brilho" d="M0 -11 L3.2 -3.6 L11 -3.2 L5 1.8 L7 9.4 L0 5.2 L-7 9.4 L-5 1.8 L-11 -3.2 L-3.2 -3.6Z" fill={c} stroke={c} strokeWidth="4" strokeLinejoin="round" />;

export const cisne = (x: number, y: number, s: number) => <g className="float-bob"><g transform={`translate(${x} ${y}) scale(${s})`} data-tap="bicho"><ellipse cy="3" rx="32" ry="5" fill="#FFFFFF" opacity="0.45" /><path d="M-28 -6 C-24 8 22 8 30 -14 C32 -20 30 -24 27 -25 C22 -16 12 -14 2 -14 C-8 -14 -16 -12 -18 -10 C-24 -20 -14 -30 -16 -42 C-18 -54 -34 -54 -36 -42 C-32 -46 -26 -44 -26 -38 C-26 -30 -34 -20 -28 -6Z" fill="#FFFFFF" /><path d="M-6 -8 C2 -14 18 -12 24 -16 C20 0 0 2 -6 -8Z" fill="#E3E6F2" /><path d="M-35 -45 L-44 -39 L-34 -39Z" fill="#F4953C" /><circle cx="-28" cy="-46" r="1.9" fill="#3A3146" /></g></g>;

export const poca = (c: string, borda: string, x = 14, y = 34) => (
  <g transform={`translate(${x} ${y})`} data-tap="agua">
    <ellipse cx="66" cy="446" rx="104" ry="46" fill={borda} /><ellipse cx="66" cy="440" rx="104" ry="44" fill={lt(borda, 0.22)} /><ellipse cx="66" cy="445" rx="84" ry="32" fill={dk(borda, 0.2)} />
    <ellipse cx="66" cy="450" rx="78" ry="26" fill={c} /><ellipse cx="60" cy="455" rx="56" ry="16" fill={lt(c, 0.3)} />{risco('M20 446 H50 M96 452 H118 M56 462 H84', '#FFFFFF', 3.4, 0.8)}
  </g>
);
export const cristalao = (x: number, y: number, s: number, c: string, g = 0) => <g transform={`translate(${x} ${y}) rotate(${g}) scale(${s})`} data-tap="brilho"><path d="M-16 0 L-20 -70 L-4 -104 L16 -74 L14 0Z" fill={c} /><path d="M-4 -104 L16 -74 L14 0 H0 L2 -72Z" fill={dk(c, 0.17)} /><path d="M-20 -70 L-4 -104 L2 -72Z" fill={lt(c, 0.4)} /><path d="M-13 -62 L-11 -20" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.55" /></g>;

export const ostra = (x: number, y: number, s: number) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="bau"><path d="M-36 -8 C-46 -44 -20 -56 0 -56 C20 -56 46 -44 36 -8Z" fill="#C99AE6" /><path d="M0 -55 V-10 M-14 -53 L-10 -10 M14 -53 L10 -10 M-27 -46 L-20 -10 M27 -46 L20 -10" stroke="#A97ACB" strokeWidth="3.4" /><path d="M-36 -10 C-30 -22 30 -22 36 -10 C30 0 -30 0 -36 -10Z" fill="#F9D3E6" />{bola(0, -16, 9.4, '#FFFFFF')}{bola(2.4, -14, 6.6, '#EDE4F6')}{bola(-3, -19, 2.8, '#FFFFFF')}<path d="M-38 -9 C-28 0 28 0 38 -9 C38 6 20 12 0 12 C-20 12 -38 6 -38 -9Z" fill="#D9AEF0" /><path d="M12 10.6 C28 8 38 2 38 -9 C33 -4 26 -2 18 -1Z" fill="#B88BE0" /></g>
);
export const baleia = (x: number, y: number, s: number) => (
  <g className="float-bob"><g transform={`translate(${x} ${y}) scale(${s})`} data-tap="bicho"><path d="M236 74 C250 50 316 48 334 70 C342 66 350 56 350 48 C360 54 364 62 360 70 C370 68 376 72 378 78 C366 84 352 84 344 82 C328 100 252 104 236 74Z" fill="#57AFD4" /><path d="M238 78 C258 88 300 90 330 84 C312 102 254 102 238 78Z" fill="#86CBE4" /><circle cx="254" cy="72" r="2.6" fill="#2F2A44" /></g></g>
);
export const planetaAnel = (x: number, y: number, s: number) => (
  <g className="float-bob"><g transform={`translate(${x} ${y}) scale(${s})`}><circle r="46" fill="#F6A97A" /><path d="M-43 -16 Q0 0 43 -18 L46 2 Q0 20 -46 4Z" fill="#FBC79C" /><path d="M8 -45.4 A46 46 0 0 1 8 45.4 A64 64 0 0 0 8 -45.4Z" fill="#DD8A64" /><path d="M-43 14 C-84 38 -90 50 -70 49 C-34 46 54 8 84 -22 C98 -40 80 -40 44 -22" stroke="#FFE3B0" strokeWidth="8.6" fill="none" strokeLinecap="round" /></g></g>
);
export const sinoDourado = (x: number, y: number, s: number) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} data-tap="sino">{ret(-26, -66, 8, 66, '#FFFAEF', 2)}{ret(-21, -66, 3, 66, '#E6DCCB')}{ret(18, -66, 8, 66, '#FFFAEF', 2)}{ret(23, -66, 3, 66, '#E6DCCB')}<path d="M-36 -62 C-20 -69 20 -69 36 -62 L30 -75 C16 -79 -16 -79 -30 -75Z" fill="#F0B64E" />{risco('M0 -66 V-56', '#B9814F', 2.6)}<path d="M-14 -28 C-10 -34 -12 -54 0 -54 C12 -54 10 -34 14 -28Z" fill="#F9CF62" /><path d="M4 -28 C6 -36 5 -50 0 -54 C12 -54 10 -34 14 -28Z" fill="#DDAC43" />{bola(0, -26, 3.6, '#B9814F')}</g>
);
