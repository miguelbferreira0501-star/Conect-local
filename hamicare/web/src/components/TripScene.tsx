// Cenários da viagem (desenho próprio, estilo ilustração de app de bichinho): céu com nuvens fofas, fundo
// distante, as coisas do caminho (casinhas, barraquinhas, árvores, lanternas…), o chão de pedrinhas e a
// grama da frente. Cada camada passa numa velocidade diferente (a de trás devagar, a da frente rápido), e o
// Lumbi anda no meio. Cada lugar da viagem tem as suas cores e as suas coisas.
import type { ReactNode } from 'react';
import { PlaceScene, isPlace } from './lugares/PlaceScene';

type Kind =
  | 'casa' | 'arvore' | 'moita' | 'cerca' | 'arco' | 'canteiro' | 'lago' | 'barraca' | 'lanternas' | 'poste'
  | 'pinheiro' | 'cogumelos' | 'tenda' | 'palmeira' | 'guarda-sol' | 'castelo-areia' | 'pinheiro-neve' | 'chale'
  | 'boneco' | 'predio' | 'balao' | 'coral' | 'alga' | 'concha' | 'arcoiris' | 'nuvem' | 'estrela' | 'torre'
  | 'bandeira' | 'foguete' | 'planeta' | 'cratera' | 'antena' | 'coluna' | 'ilha' | 'pedra' | 'cerejeira' | 'cristal';

interface Look {
  sky: [string, string];
  clouds: string;
  far: 'arvores' | 'montanhas' | 'mar' | 'predios' | 'nuvens' | 'castelo' | 'crateras' | 'recifes' | 'ilhas';
  farC: [string, string];
  path: string;
  edge: string;
  grass: string;
  mid: Kind[];
  night?: boolean;
  sun?: string;
  fx?: 'estrelas' | 'neve' | 'bolhas' | 'terra' | 'vagalumes';
}

export const TRIP: Record<string, Look> = {
  casinha: { sky: ['#8FD4FF', '#DDF4FF'], clouds: '#FFFFFF', far: 'arvores', farC: ['#9ED48F', '#86C77A'], path: '#EFE3CF', edge: '#7FC06C', grass: '#5DAA58', mid: ['casa', 'arvore', 'moita', 'cerca', 'arvore'], sun: '#FFF3B0' },
  jardim: { sky: ['#9FE0FF', '#F1FFE6'], clouds: '#FFFFFF', far: 'arvores', farC: ['#B6E3A0', '#9BD58B'], path: '#F3E7D2', edge: '#86C98A', grass: '#5FB06A', mid: ['arco', 'canteiro', 'arvore', 'lago', 'canteiro'], sun: '#FFF3B0' },
  vila: { sky: ['#283B7A', '#5B4F94'], clouds: '#3A4C8E', far: 'arvores', farC: ['#2E5A63', '#294E57'], path: '#DADCE6', edge: '#B9BCCB', grass: '#3E7A5E', mid: ['barraca', 'lanternas', 'casa', 'poste', 'barraca'], night: true, fx: 'vagalumes' },
  floresta: { sky: ['#8FCBE8', '#E3F3D6'], clouds: '#FFFFFF', far: 'arvores', farC: ['#6FA56A', '#5C9459'], path: '#E2D1B4', edge: '#7DAE62', grass: '#4E9A52', mid: ['pinheiro', 'cogumelos', 'tenda', 'pinheiro', 'moita'], sun: '#FFF3B0' },
  tropical: { sky: ['#7FD6FF', '#E4FAFF'], clouds: '#FFFFFF', far: 'mar', farC: ['#58C4E0', '#3FB0D3'], path: '#F4DFAE', edge: '#EACD8E', grass: '#E2C17E', mid: ['palmeira', 'guarda-sol', 'castelo-areia', 'palmeira', 'concha'], sun: '#FFF3B0' },
  neve: { sky: ['#A9CBF5', '#F0F6FF'], clouds: '#FFFFFF', far: 'montanhas', farC: ['#DCE7F7', '#C4D4EE'], path: '#F4F7FC', edge: '#D7E2F2', grass: '#C9D7EC', mid: ['pinheiro-neve', 'chale', 'boneco', 'pinheiro-neve', 'pinheiro-neve'], fx: 'neve', sun: '#FFF8D6' },
  cidade: { sky: ['#2B2F6B', '#6A5BA8'], clouds: '#3C3F80', far: 'predios', farC: ['#3B3F7C', '#33366E'], path: '#C9CCD9', edge: '#A6AABD', grass: '#4E8A6A', mid: ['predio', 'poste', 'arvore', 'balao', 'predio'], night: true, fx: 'estrelas' },
  mar: { sky: ['#2C7FB8', '#7FD6EA'], clouds: '#5FB4DA', far: 'recifes', farC: ['#2E77A6', '#286A96'], path: '#EBD7A3', edge: '#D9C089', grass: '#4FA083', mid: ['coral', 'alga', 'concha', 'coral', 'alga'], fx: 'bolhas' },
  sonhos: { sky: ['#C8AAFF', '#FFD9EE'], clouds: '#FFFFFF', far: 'nuvens', farC: ['#F4E4FF', '#EAD3FF'], path: '#FFF1F8', edge: '#F5C9E2', grass: '#E6A9D3', mid: ['arcoiris', 'nuvem', 'estrela', 'nuvem', 'estrela'], sun: '#FFF6D0' },
  castelo: { sky: ['#9C8BE2', '#EDE2FF'], clouds: '#FFFFFF', far: 'castelo', farC: ['#B7A6E8', '#A592DD'], path: '#EAE3F7', edge: '#9AC88D', grass: '#6BAE6A', mid: ['torre', 'arvore', 'bandeira', 'moita', 'torre'], sun: '#FFF3B0' },
  espaco: { sky: ['#10133A', '#3A2E72'], clouds: '#2A2862', far: 'crateras', farC: ['#3A3478', '#2F2A66'], path: '#7B76A8', edge: '#625D93', grass: '#4E4987', mid: ['foguete', 'planeta', 'antena', 'cratera', 'pedra'], night: true, fx: 'estrelas' },
  celeste: { sky: ['#9FD8FF', '#FFF5D2'], clouds: '#FFFFFF', far: 'ilhas', farC: ['#BFE6C4', '#A6D7AE'], path: '#F7EDD4', edge: '#E8D7A8', grass: '#9DD39B', mid: ['coluna', 'nuvem', 'ilha', 'coluna', 'nuvem'], sun: '#FFF6D0' },
  cerejeiras: { sky: ['#FFC6DD', '#FFF3F8'], clouds: '#FFFFFF', far: 'arvores', farC: ['#F6BCD5', '#EEA6C6'], path: '#FBEFF3', edge: '#A9D48E', grass: '#7DBF6E', mid: ['cerejeira', 'moita', 'arco', 'cerejeira', 'lago'], sun: '#FFF3D6' },
  aurora: { sky: ['#122050', '#3FA79A'], clouds: '#24407A', far: 'montanhas', farC: ['#2E4A7C', '#263F6C'], path: '#E6EEF8', edge: '#C9D8EE', grass: '#B4C8E6', mid: ['pinheiro-neve', 'cristal', 'pinheiro-neve', 'pedra', 'pinheiro-neve'], night: true, fx: 'estrelas' },
  cristais: { sky: ['#3E2C86', '#9C80E0'], clouds: '#5A43A8', far: 'montanhas', farC: ['#5C44A4', '#4E3894'], path: '#C9BDEB', edge: '#A796DC', grass: '#8A74CC', mid: ['cristal', 'cogumelos', 'cristal', 'pedra', 'cristal'], night: true, fx: 'vagalumes' },
  lua: { sky: ['#0B0E2C', '#24285A'], clouds: '#1C2050', far: 'crateras', farC: ['#5A6086', '#4C5277'], path: '#B6BBD0', edge: '#9AA0BA', grass: '#8E94AE', mid: ['bandeira', 'cratera', 'foguete', 'pedra', 'cratera'], night: true, fx: 'terra' },
};

const sh = (hex: string, t: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(t < 0 ? c * (1 + t) : c + (255 - c) * t);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

/** Uma coisa do caminho, desenhada com o pé no chão (y = 0) e centrada em x. */
function Thing({ k, x, L }: { k: Kind; x: number; L: Look }) {
  const g = (c: ReactNode, s = 1) => <g transform={`translate(${x} 0) scale(${s})`}>{c}</g>;
  const glow = L.night;
  switch (k) {
    case 'casa':
      return g(
        <>
          <rect x="-62" y="-92" width="124" height="92" rx="8" fill={glow ? '#E8C99A' : '#FFE9C7'} />
          <rect x="-62" y="-14" width="124" height="14" fill={glow ? '#C9A77A' : '#F0D0A3'} />
          <path d="M-78 -86 L0 -150 L78 -86 Z" fill={glow ? '#B4564A' : '#E5736A'} />
          <path d="M-78 -86 L0 -150 L0 -136 L-62 -86 Z" fill={glow ? '#9C463D' : '#CF5F57'} />
          <rect x="-18" y="-58" width="36" height="58" rx="18" fill="#8C5A3A" />
          <circle cx="10" cy="-28" r="3" fill="#F6C445" />
          <rect x="-52" y="-74" width="26" height="24" rx="5" fill={glow ? '#FFE07A' : '#BFE6FF'} />
          <rect x="26" y="-74" width="26" height="24" rx="5" fill={glow ? '#FFE07A' : '#BFE6FF'} />
          <rect x="-40" y="-74" width="2" height="24" fill="#FFFFFF" opacity="0.7" />
          <rect x="38" y="-74" width="2" height="24" fill="#FFFFFF" opacity="0.7" />
          <rect x="40" y="-140" width="16" height="30" rx="3" fill="#A9706B" />
          {glow && <ellipse cx="-39" cy="-62" rx="30" ry="20" fill="#FFE07A" opacity="0.18" />}
        </>,
      );
    case 'arvore':
      return g(
        <>
          <path d="M-9 0 Q-6 -40 -10 -70 H10 Q6 -40 9 0 Z" fill={glow ? '#5A3E3A' : '#9A6644'} />
          <circle cx="0" cy="-112" r="46" fill={glow ? '#2F6A54' : '#5DAE5A'} />
          <circle cx="-34" cy="-86" r="30" fill={glow ? '#2A5E4B' : '#4F9E50'} />
          <circle cx="34" cy="-88" r="32" fill={glow ? '#346F5A' : '#68B862'} />
          <circle cx="-14" cy="-130" r="16" fill={glow ? '#3E7C64' : '#7FCB74'} />
          <circle cx="20" cy="-100" r="5" fill={glow ? '#FFB3C7' : '#FF8FA8'} />
          <circle cx="-26" cy="-96" r="4.5" fill={glow ? '#FFB3C7' : '#FF8FA8'} />
        </>,
      );
    case 'moita':
      return g(
        <>
          <circle cx="-22" cy="-16" r="20" fill={glow ? '#2F6A54' : '#55A653'} />
          <circle cx="4" cy="-26" r="26" fill={glow ? '#3B7660' : '#66B65F'} />
          <circle cx="30" cy="-14" r="18" fill={glow ? '#2A5E4B' : '#4C9A4E'} />
          {['#FF8FB1', '#FFFFFF', '#FFD34D'].map((c, i) => (
            <circle key={i} cx={-18 + i * 20} cy={-28 + (i % 2) * 10} r="4.5" fill={c} />
          ))}
        </>,
      );
    case 'cerca':
      return g(
        <>
          {[-60, -30, 0, 30, 60].map((cx) => (
            <path key={cx} d={`M${cx - 8} 0 V-44 L${cx} -54 L${cx + 8} -44 V0 Z`} fill="#FFF6E6" />
          ))}
          <rect x="-70" y="-34" width="140" height="7" rx="3" fill="#EAD9BD" />
          <rect x="-70" y="-16" width="140" height="7" rx="3" fill="#EAD9BD" />
        </>,
      );
    case 'arco':
      return g(
        <>
          <path d="M-52 0 V-90 Q-52 -150 0 -150 Q52 -150 52 -90 V0 H38 V-90 Q38 -136 0 -136 Q-38 -136 -38 -90 V0 Z" fill="#7FBF6E" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = Math.PI * (i / 11);
            return <circle key={i} cx={-45 * Math.cos(a)} cy={-90 - 52 * Math.sin(a)} r="8" fill={['#FF8FB1', '#FFD34D', '#FFFFFF', '#C3A6F2'][i % 4]} />;
          })}
        </>,
      );
    case 'canteiro':
      return g(
        <>
          <rect x="-58" y="-22" width="116" height="22" rx="8" fill="#B07A52" />
          <rect x="-58" y="-22" width="116" height="6" rx="3" fill="#C99368" />
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i} transform={`translate(${-48 + i * 16} -28)`}>
              <rect x="-1" y="0" width="2" height="10" fill="#4C9A4E" />
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-5" rx="3.4" ry="5" fill={['#FF8FB1', '#FFD34D', '#FFFFFF', '#C3A6F2', '#FF9A5C'][i % 5]} transform={`rotate(${a})`} />
              ))}
              <circle r="2.6" fill="#FFD34D" />
            </g>
          ))}
        </>,
      );
    case 'lago':
      return g(
        <>
          <ellipse cx="0" cy="-10" rx="70" ry="16" fill="#8FD3EE" />
          <ellipse cx="-10" cy="-12" rx="40" ry="7" fill="#BFE9F8" />
          <ellipse cx="30" cy="-10" rx="10" ry="4" fill="#5FB46A" />
          <circle cx="32" cy="-14" r="3" fill="#FFB3CF" />
          <ellipse cx="-36" cy="-6" rx="8" ry="3" fill="#5FB46A" />
          {[-80, 80].map((cx) => (
            <path key={cx} d={`M${cx - 8} 0 q-2 -20 6 -30 q4 14 2 30 Z`} fill="#4C9A4E" />
          ))}
        </>,
      );
    case 'barraca':
      return g(
        <>
          <rect x="-66" y="-118" width="8" height="118" fill="#7A4E3A" />
          <rect x="58" y="-118" width="8" height="118" fill="#7A4E3A" />
          <rect x="-72" y="-62" width="144" height="62" rx="4" fill="#FBEBD0" />
          <rect x="-72" y="-62" width="144" height="10" fill="#E7C998" />
          {/* toldo listrado */}
          <path d="M-80 -112 H80 L72 -86 H-72 Z" fill="#F7F1E6" />
          {[-64, -32, 0, 32].map((sx) => (
            <path key={sx} d={`M${sx} -112 H${sx + 16} L${sx + 14} -86 H${sx - 2} Z`} fill="#E25C5C" />
          ))}
          <path d="M-72 -86 Q-64 -76 -56 -86 Q-48 -76 -40 -86 Q-32 -76 -24 -86 Q-16 -76 -8 -86 Q0 -76 8 -86 Q16 -76 24 -86 Q32 -76 40 -86 Q48 -76 56 -86 Q64 -76 72 -86 Z" fill="#E25C5C" />
          {/* placa e coisinhas à venda */}
          <rect x="-50" y="-140" width="100" height="26" rx="6" fill="#FFF4DC" />
          <rect x="-36" y="-132" width="72" height="10" rx="5" fill="#E2A05C" />
          {[-44, -22, 0, 22, 44].map((cx, i) => (
            <circle key={cx} cx={cx} cy="-68" r="7" fill={['#FFB648', '#FF8FA8', '#8BD3A8', '#FFD34D', '#B8A4F2'][i]} />
          ))}
          {glow && <ellipse cx="0" cy="-70" rx="80" ry="30" fill="#FFE07A" opacity="0.14" />}
        </>,
      );
    case 'lanternas':
      return g(
        <>
          <rect x="-80" y="-150" width="6" height="150" fill="#6A4A3A" />
          <rect x="74" y="-150" width="6" height="150" fill="#6A4A3A" />
          <path d="M-77 -140 Q0 -112 77 -140" stroke="#6A4A3A" strokeWidth="3" fill="none" />
          {[-52, -26, 0, 26, 52].map((cx, i) => {
            const cy = -134 + Math.abs(cx) * -0.28 + 22;
            return (
              <g key={cx}>
                <ellipse cx={cx} cy={cy + 12} rx="22" ry="22" fill="#FFE07A" opacity="0.18" />
                <rect x={cx - 9} y={cy} width="18" height="24" rx="8" fill={i % 2 ? '#FF7A6A' : '#FFB648'} />
                <rect x={cx - 6} y={cy - 3} width="12" height="4" rx="2" fill="#6A4A3A" />
                <rect x={cx - 1} y={cy + 24} width="2" height="6" fill="#6A4A3A" />
              </g>
            );
          })}
        </>,
      );
    case 'poste':
      return g(
        <>
          {glow && <circle cx="0" cy="-132" r="44" fill="#FFE07A" opacity="0.2" />}
          <rect x="-4" y="-130" width="8" height="130" rx="4" fill="#4A4E6A" />
          <rect x="-14" y="-8" width="28" height="8" rx="4" fill="#4A4E6A" />
          <path d="M-14 -126 H14 L10 -146 H-10 Z" fill="#4A4E6A" />
          <rect x="-10" y="-146" width="20" height="18" rx="4" fill={glow ? '#FFE9A0' : '#FFF6D6'} />
          <path d="M-12 -150 L0 -160 L12 -150 Z" fill="#4A4E6A" />
        </>,
      );
    case 'pinheiro':
    case 'pinheiro-neve': {
      const snow = k === 'pinheiro-neve';
      return g(
        <>
          <rect x="-8" y="-30" width="16" height="30" rx="4" fill="#8A5A3A" />
          {[0, 1, 2, 3].map((i) => {
            const y = -26 - i * 34;
            const w = 64 - i * 12;
            return (
              <g key={i}>
                <path d={`M0 ${y - 50} Q${w * 0.25} ${y - 26} ${w} ${y} Q0 ${y + 10} ${-w} ${y} Q${-w * 0.25} ${y - 26} 0 ${y - 50} Z`} fill={i % 2 ? '#3F8A5A' : '#4E9A62'} />
                {snow && <path d={`M0 ${y - 50} Q${w * 0.18} ${y - 34} ${w * 0.55} ${y - 22} Q0 ${y - 28} ${-w * 0.55} ${y - 22} Q${-w * 0.18} ${y - 34} 0 ${y - 50} Z`} fill="#FFFFFF" />}
              </g>
            );
          })}
        </>,
      );
    }
    case 'cogumelos':
      return g(
        <>
          {[[-30, 1.2], [10, 0.9], [38, 0.7]].map(([cx, s], i) => (
            <g key={i} transform={`translate(${cx} 0) scale(${s})`}>
              <rect x="-9" y="-36" width="18" height="36" rx="7" fill="#FBEFD9" />
              <path d="M-34 -32 Q-30 -70 0 -72 Q30 -70 34 -32 Z" fill="#E2553C" />
              <circle cx="-14" cy="-50" r="6" fill="#FFFFFF" />
              <circle cx="10" cy="-58" r="7" fill="#FFFFFF" />
              <circle cx="20" cy="-40" r="4" fill="#FFFFFF" />
            </g>
          ))}
        </>,
      );
    case 'tenda':
      return g(
        <>
          <path d="M-70 0 L0 -110 L70 0 Z" fill="#FF9A5C" />
          <path d="M0 -110 L70 0 H30 Z" fill="#E07A3E" />
          <path d="M0 -70 L-22 0 H22 Z" fill="#5A3A2E" />
          {/* fogueira */}
          <g transform="translate(100 0)">
            <ellipse cx="0" cy="-8" rx="30" ry="18" fill="#FFB648" opacity="0.25" />
            <rect x="-18" y="-8" width="36" height="7" rx="3" fill="#8A5A3A" transform="rotate(-12)" />
            <rect x="-18" y="-8" width="36" height="7" rx="3" fill="#7A4E32" transform="rotate(12)" />
            <path d="M-10 -10 Q-14 -28 0 -42 Q4 -28 12 -30 Q14 -18 10 -10 Z" fill="#FF8A3D" />
            <path d="M-4 -10 Q-6 -22 2 -30 Q6 -20 6 -10 Z" fill="#FFE07A" />
          </g>
        </>,
      );
    case 'palmeira':
      return g(
        <>
          <path d="M-8 0 Q-2 -70 18 -150 L28 -148 Q8 -70 8 0 Z" fill="#B07A52" />
          {[-150, -110, -60, -20, 20].map((a, i) => (
            <path key={i} transform={`translate(22 -150) rotate(${a})`} d="M0 0 Q36 -24 84 -4 Q40 -8 0 8 Z" fill={i % 2 ? '#3FA066' : '#5DBB72'} />
          ))}
          <circle cx="16" cy="-142" r="7" fill="#8A5A3B" />
          <circle cx="28" cy="-140" r="7" fill="#7A4E33" />
        </>,
      );
    case 'guarda-sol': {
      // guarda-sol de praia: copa em gomos vermelho e branco com a barra ondulada e o mastro inclinado
      const edge = [-74, -49, -25, 0, 25, 49, 74];
      return g(
        <>
          <path d="M-1 -150 L5 0" stroke="#EDE3D2" strokeWidth="5" strokeLinecap="round" />
          <path d="M-1 -150 L5 0" stroke="#C9B896" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
          {edge.slice(0, -1).map((x, i) => {
            const x2 = edge[i + 1];
            return (
              <path
                key={x}
                d={`M0 -156 ${i === 0 ? `Q${(x * 0.82).toFixed(1)} -146 ${x} -104` : `L${x} -104`} Q${(x + x2) / 2} -94 ${x2} -104 ${i === edge.length - 2 ? `Q${(x2 * 0.82).toFixed(1)} -146 0 -156` : 'Z'}`}
                fill={i % 2 ? '#FFF6EC' : '#F0646F'}
              />
            );
          })}
          <path d="M0 -156 Q-60 -146 -74 -104 M0 -156 Q60 -146 74 -104" stroke="#D9505C" strokeWidth="1.5" fill="none" opacity="0.35" />
          <circle cx="0" cy="-158" r="4.5" fill="#F7D46A" />
        </>,
      );
    }
    case 'castelo-areia':
      return g(
        <>
          <rect x="-40" y="-40" width="80" height="40" rx="4" fill="#E6C383" />
          {[-40, -12, 16].map((cx) => (
            <rect key={cx} x={cx} y="-50" width="24" height="12" fill="#E6C383" />
          ))}
          <rect x="-14" y="-74" width="28" height="36" rx="3" fill="#EFCE8E" />
          <path d="M0 -96 V-74 M0 -96 L14 -90 L0 -84" stroke="#FF6F7A" strokeWidth="3" fill="#FF6F7A" />
          <path d="M-8 0 V-16 Q0 -24 8 -16 V0 Z" fill="#C9A56A" />
        </>,
      );
    case 'chale':
      return g(
        <>
          <rect x="-64" y="-86" width="128" height="86" rx="6" fill="#B07A52" />
          {[-70, -52, -34].map((y) => (
            <rect key={y} x="-64" y={y} width="128" height="3" fill="#9A6644" />
          ))}
          <path d="M-84 -80 L0 -150 L84 -80 Z" fill="#7A4E3A" />
          <path d="M-84 -80 L0 -150 L84 -80 L70 -80 L0 -136 L-70 -80 Z" fill="#FFFFFF" />
          <rect x="-16" y="-54" width="32" height="54" rx="6" fill="#6A4030" />
          <rect x="-50" y="-66" width="24" height="22" rx="4" fill="#FFE07A" />
          <rect x="26" y="-66" width="24" height="22" rx="4" fill="#FFE07A" />
          <rect x="30" y="-144" width="16" height="28" fill="#8A5A4A" />
          <path d="M38 -150 q-6 -10 2 -18 q8 -8 2 -18" stroke="#FFFFFF" strokeWidth="5" fill="none" opacity="0.7" strokeLinecap="round" />
        </>,
      );
    case 'boneco':
      return g(
        <>
          <circle cx="0" cy="-26" r="26" fill="#FFFFFF" />
          <circle cx="0" cy="-70" r="20" fill="#FFFFFF" />
          <path d="M0 -70 l14 4 l-14 4 Z" fill="#FF8A3D" />
          <circle cx="-7" cy="-76" r="2.6" fill="#2B2F55" />
          <circle cx="7" cy="-76" r="2.6" fill="#2B2F55" />
          <path d="M-20 -52 H20" stroke="#E2553C" strokeWidth="7" strokeLinecap="round" />
          <rect x="-14" y="-104" width="28" height="16" rx="4" fill="#3A3A5A" />
          <rect x="-20" y="-90" width="40" height="5" rx="2" fill="#3A3A5A" />
        </>,
      );
    case 'predio':
      return g(
        <>
          <rect x="-46" y="-170" width="92" height="170" rx="8" fill="#5D64A8" />
          <rect x="-46" y="-170" width="92" height="12" rx="6" fill="#6E76BC" />
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={-34 + (i % 3) * 26} y={-150 + Math.floor(i / 3) * 34} width="16" height="20" rx="3" fill={(i * 7) % 5 < 3 ? '#FFE07A' : '#4A5094'} />
          ))}
          <rect x="-14" y="-30" width="28" height="30" rx="4" fill="#3A3F7A" />
        </>,
      );
    case 'balao':
      return g(
        <>
          <path d="M0 0 Q-8 -40 0 -80" stroke="#FFFFFF" strokeWidth="2" fill="none" opacity="0.8" />
          <ellipse cx="0" cy="-104" rx="22" ry="26" fill="#FF8FB1" />
          <ellipse cx="-8" cy="-112" rx="6" ry="9" fill="#FFFFFF" opacity="0.5" />
          <path d="M28 0 Q24 -44 34 -70" stroke="#FFFFFF" strokeWidth="2" fill="none" opacity="0.8" />
          <ellipse cx="36" cy="-92" rx="18" ry="22" fill="#7FD0FF" />
        </>,
      );
    case 'coral':
      return g(
        <>
          {[[-20, -60, -14], [0, -84, 0], [22, -64, 14]].map(([cx, h, a], i) => (
            <path key={i} transform={`rotate(${a} ${cx} 0)`} d={`M${cx - 7} 0 V${h + 20} Q${cx} ${h} ${cx + 7} ${h + 20} V0 Z`} fill={i % 2 ? '#FF8FA8' : '#FF6F91'} />
          ))}
          <circle cx="-30" cy="-50" r="8" fill="#FF8FA8" />
          <circle cx="32" cy="-56" r="7" fill="#FF6F91" />
        </>,
      );
    case 'alga':
      return g(
        <>
          {[-14, 4, 20].map((cx, i) => (
            <path key={cx} d={`M${cx} 0 Q${cx - 14} -40 ${cx} -70 Q${cx + 12} -100 ${cx} -${120 - i * 14}`} stroke={i % 2 ? '#3FA06A' : '#5DBB72'} strokeWidth="10" fill="none" strokeLinecap="round" />
          ))}
        </>,
      );
    case 'concha':
      return g(
        <>
          <path d="M-26 0 Q-30 -34 0 -40 Q30 -34 26 0 Z" fill="#FFC1D3" />
          {[-14, 0, 14].map((cx) => (
            <path key={cx} d={`M${cx} -2 L${cx * 0.4} -36`} stroke="#F29AB4" strokeWidth="3" />
          ))}
          <path d="M40 0 l8 -20 l8 20 l18 2 l-14 10 l6 18 l-18 -10 l-18 10 l6 -18 l-14 -10 Z" transform="translate(0 -24) scale(0.8)" fill="#FFB648" />
        </>,
      );
    case 'arcoiris':
      return g(
        <>
          {['#FF8A8A', '#FFB86B', '#FFE27A', '#9BE38A', '#7CC8F2', '#B79CF2'].map((c, i) => (
            <path key={c} d={`M${-90 + i * 9} 0 A${90 - i * 9} ${90 - i * 9} 0 0 1 ${90 - i * 9} 0`} stroke={c} strokeWidth="9" fill="none" />
          ))}
          <g fill="#FFFFFF">
            <circle cx="-86" cy="-8" r="16" />
            <circle cx="-66" cy="-6" r="12" />
            <circle cx="86" cy="-8" r="16" />
            <circle cx="66" cy="-6" r="12" />
          </g>
        </>,
      );
    case 'nuvem':
      return g(
        <g fill="#FFFFFF">
          <ellipse cx="0" cy="-30" rx="58" ry="22" />
          <circle cx="-24" cy="-46" r="22" />
          <circle cx="10" cy="-58" r="28" />
          <circle cx="36" cy="-42" r="18" />
        </g>,
      );
    case 'estrela':
      return g(
        <>
          <rect x="-2" y="-70" width="4" height="70" fill="#E7C6F5" />
          <path d="M0 -112 L10 -90 L34 -88 L16 -72 L22 -48 L0 -60 L-22 -48 L-16 -72 L-34 -88 L-10 -90 Z" fill="#FFE27A" />
          <circle cx="-7" cy="-82" r="3" fill="#6A4A3A" />
          <circle cx="7" cy="-82" r="3" fill="#6A4A3A" />
        </>,
      );
    case 'torre':
      return g(
        <>
          <rect x="-32" y="-150" width="64" height="150" rx="4" fill="#E9E3F7" />
          {[-24, -8, 8, 24].map((cx) => (
            <rect key={cx} x={cx - 6} y="-162" width="12" height="14" fill="#E9E3F7" />
          ))}
          <path d="M-36 -160 L0 -210 L36 -160 Z" fill="#8F7BE0" />
          <rect x="-10" y="-120" width="20" height="28" rx="10" fill="#6A5BB0" />
          <path d="M-14 0 V-36 Q0 -50 14 -36 V0 Z" fill="#7A5A44" />
          <path d="M0 -210 V-236 L18 -229 L0 -222" stroke="#FFD34D" strokeWidth="2" fill="#FF8FB1" />
        </>,
      );
    case 'bandeira':
      return g(
        <>
          <rect x="-3" y="-130" width="6" height="130" rx="3" fill={L.night ? '#C9CCD9' : '#7A5A44'} />
          <path d="M3 -128 Q34 -138 62 -126 Q36 -114 3 -100 Z" fill={L.night ? '#FF6F7A' : '#FF8FB1'} />
          <circle cx="24" cy="-116" r="6" fill="#FFFFFF" />
        </>,
      );
    case 'foguete':
      return g(
        <>
          <path d="M-22 -30 Q-24 -110 0 -150 Q24 -110 22 -30 Z" fill="#F4F6FA" />
          <path d="M0 -150 Q12 -132 16 -116 H-16 Q-12 -132 0 -150 Z" fill="#FF6F7A" />
          <circle cx="0" cy="-90" r="12" fill="#7FD0FF" />
          <circle cx="0" cy="-90" r="7" fill="#BFE9FF" />
          <path d="M-22 -60 L-40 -20 L-22 -30 Z" fill="#FF6F7A" />
          <path d="M22 -60 L40 -20 L22 -30 Z" fill="#FF6F7A" />
          <rect x="-12" y="-30" width="24" height="10" rx="3" fill="#9AA3B5" />
          <path d="M-10 -20 Q0 4 10 -20 Z" fill="#FFB648" />
        </>,
      );
    case 'planeta':
      return g(
        <>
          <circle cx="0" cy="-90" r="34" fill="#B79CF2" />
          <circle cx="-10" cy="-100" r="8" fill="#A285E6" />
          <circle cx="12" cy="-80" r="6" fill="#A285E6" />
          <ellipse cx="0" cy="-88" rx="58" ry="12" fill="none" stroke="#FFD34D" strokeWidth="6" transform="rotate(-14 0 -88)" />
        </>,
      );
    case 'cratera':
      return g(
        <>
          <ellipse cx="0" cy="-8" rx="58" ry="14" fill={sh(L.path, -0.18)} />
          <ellipse cx="0" cy="-10" rx="42" ry="9" fill={sh(L.path, -0.3)} />
        </>,
      );
    case 'antena':
      return g(
        <>
          <rect x="-4" y="-110" width="8" height="110" fill="#9AA3B5" />
          <path d="M-30 -120 Q0 -96 30 -120 Q0 -150 -30 -120 Z" fill="#E9EEF8" />
          <circle cx="0" cy="-138" r="5" fill="#FF6F7A" />
        </>,
      );
    case 'coluna':
      return g(
        <>
          <rect x="-18" y="-130" width="36" height="130" fill="#FFF6E2" />
          {[-10, 0, 10].map((cx) => (
            <rect key={cx} x={cx - 1.5} y="-122" width="3" height="114" fill="#EADBB8" />
          ))}
          <rect x="-26" y="-140" width="52" height="12" rx="4" fill="#F4E4BE" />
          <rect x="-26" y="-10" width="52" height="10" rx="4" fill="#F4E4BE" />
          <path d="M-20 -150 Q0 -170 20 -150" stroke="#7FCB74" strokeWidth="8" fill="none" strokeLinecap="round" />
        </>,
      );
    case 'ilha':
      return g(
        <>
          <path d="M-60 -70 H60 Q40 -20 0 -10 Q-40 -20 -60 -70 Z" fill="#B58A62" />
          <ellipse cx="0" cy="-72" rx="62" ry="12" fill="#7FCB74" />
          <rect x="18" y="-70" width="8" height="50" fill="#9FD8FF" opacity="0.8" />
          <circle cx="-24" cy="-96" r="20" fill="#5DAE5A" />
          <rect x="-27" y="-80" width="6" height="12" fill="#8A5A3A" />
        </>,
        0.9,
      );
    case 'cerejeira':
      return g(
        <>
          <path d="M-9 0 Q-4 -40 -14 -72 M-2 -44 Q14 -60 30 -74" stroke="#8E5A4C" strokeWidth="16" strokeLinecap="round" fill="none" />
          <circle cx="0" cy="-114" r="46" fill="#F6A6C6" />
          <circle cx="-36" cy="-88" r="30" fill="#FBBDD6" />
          <circle cx="36" cy="-92" r="32" fill="#F193BA" />
          <circle cx="-14" cy="-134" r="18" fill="#FFD2E4" />
          <circle cx="18" cy="-120" r="8" fill="#FFE6EF" />
          {[[-52, -40, 20], [48, -30, -30], [20, -16, 40], [-30, -10, -10]].map(([px, py, r], i) => (
            <ellipse key={i} cx={px} cy={py} rx="6" ry="3.6" fill={i % 2 ? '#FBBDD6' : '#F6A6C6'} transform={`rotate(${r} ${px} ${py})`} />
          ))}
        </>,
      );
    case 'cristal':
      return g(
        <>
          <ellipse cx="0" cy="0" rx="50" ry="8" fill="#FFFFFF" opacity={glow ? 0.12 : 0.2} />
          <path d="M-38 0 L-44 -48 L-30 -70 L-18 -44 L-18 0 Z" fill="#B9A2FF" />
          <path d="M-30 -70 L-18 -44 L-18 0 L-26 0 Z" fill="#8F75E8" />
          <path d="M-14 0 L-17 -86 L3 -126 L20 -84 L17 0 Z" fill="#DCCEFF" />
          <path d="M3 -126 L20 -84 L17 0 L3 0 Z" fill="#A890F5" />
          <path d="M20 0 L23 -40 L40 -60 L48 -32 L43 0 Z" fill="#A5E6F4" />
          <path d="M40 -60 L48 -32 L43 0 L34 0 Z" fill="#6FC6DC" />
          <path d="M-5 -92 L0 -108" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
          {glow && <ellipse cx="0" cy="-60" rx="56" ry="60" fill="#C9B6FF" opacity="0.14" />}
        </>,
      );
    case 'pedra':
      return g(
        <>
          <path d="M-36 0 Q-40 -34 -8 -40 Q30 -44 38 -12 Q40 0 36 0 Z" fill={sh(L.path, -0.25)} />
          <path d="M-22 -26 Q-4 -36 14 -30" stroke="#FFFFFF" strokeWidth="5" opacity="0.25" fill="none" strokeLinecap="round" />
        </>,
      );
  }
}

/** Faixa do fundo distante (repete sem costura a cada 800). */
function Far({ L }: { L: Look }) {
  const [a, b] = L.farC;
  switch (L.far) {
    case 'arvores':
      return (
        <>
          <path d="M0 120 V64 Q60 20 120 48 Q180 10 250 44 Q320 18 400 50 Q470 14 540 42 Q610 20 680 46 Q740 22 800 64 V120 Z" fill={b} />
          {Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx={i * 60 + 20} cy={58 - (i % 3) * 10} r={30 + (i % 2) * 8} fill={a} />
          ))}
          <rect x="0" y="70" width="800" height="50" fill={a} />
        </>
      );
    case 'montanhas':
      return (
        <>
          <path d="M0 120 L90 30 L170 90 L260 10 L360 96 L450 26 L540 92 L640 18 L730 84 L800 40 V120 Z" fill={b} />
          {[[90, 30], [260, 10], [450, 26], [640, 18]].map(([x, y]) => (
            <path key={x} d={`M${x} ${y} L${x - 24} ${y + 24} L${x - 10} ${y + 18} L${x} ${y + 28} L${x + 12} ${y + 18} L${x + 24} ${y + 24} Z`} fill="#FFFFFF" />
          ))}
          <path d="M0 120 L120 70 L240 104 L380 60 L520 100 L660 64 L800 96 V120 Z" fill={a} />
        </>
      );
    case 'mar':
      return (
        <>
          <rect x="0" y="40" width="800" height="80" fill={a} />
          <rect x="0" y="40" width="800" height="6" fill="#FFFFFF" opacity="0.5" />
          {Array.from({ length: 10 }, (_, i) => (
            <path key={i} d={`M${i * 80 + 20} 70 q10 -6 20 0 q10 6 20 0`} stroke="#FFFFFF" strokeWidth="3" fill="none" opacity="0.6" strokeLinecap="round" />
          ))}
          <path d="M560 40 q30 -30 70 -20 q30 8 50 20 Z" fill={b} />
        </>
      );
    case 'predios':
      return (
        <>
          {Array.from({ length: 16 }, (_, i) => {
            const h = 40 + ((i * 37) % 60);
            return (
              <g key={i}>
                <rect x={i * 50} y={120 - h} width="46" height={h} fill={i % 2 ? a : b} />
                {Array.from({ length: Math.floor(h / 18) }, (_, j) => (
                  <rect key={j} x={i * 50 + 8 + (j % 2) * 18} y={120 - h + 8 + j * 16} width="8" height="8" fill={(i + j) % 3 ? '#FFE07A' : sh(a, 0.15)} opacity="0.85" />
                ))}
              </g>
            );
          })}
        </>
      );
    case 'nuvens':
      return (
        <g fill={a}>
          {Array.from({ length: 12 }, (_, i) => (
            <circle key={i} cx={i * 70 + 30} cy={70 - (i % 3) * 12} r={36 + (i % 2) * 10} />
          ))}
          <rect x="0" y="70" width="800" height="50" />
        </g>
      );
    case 'castelo':
      return (
        <>
          <path d="M0 120 V80 Q200 50 400 76 Q600 50 800 80 V120 Z" fill={a} />
          <g transform="translate(470 0)" fill={b}>
            <rect x="0" y="40" width="120" height="50" />
            <rect x="-10" y="16" width="30" height="74" />
            <rect x="100" y="16" width="30" height="74" />
            <path d="M-14 18 L5 -10 L24 18 Z M96 18 L115 -10 L134 18 Z" />
            <rect x="44" y="0" width="32" height="50" />
            <path d="M40 2 L60 -30 L80 2 Z" />
          </g>
        </>
      );
    case 'crateras':
      return (
        <>
          <path d="M0 120 V70 Q80 50 160 66 Q260 40 360 64 Q460 44 560 66 Q680 46 800 70 V120 Z" fill={a} />
          {[120, 330, 560, 720].map((x) => (
            <ellipse key={x} cx={x} cy="86" rx="40" ry="8" fill={b} />
          ))}
        </>
      );
    case 'recifes':
      return (
        <>
          <path d="M0 120 V76 Q60 40 120 70 Q200 30 280 66 Q360 36 440 70 Q520 34 600 66 Q700 40 800 76 V120 Z" fill={a} />
          {Array.from({ length: 10 }, (_, i) => (
            <path key={i} d={`M${i * 80 + 40} 80 q-10 -30 0 -50 q10 20 0 50`} fill={b} />
          ))}
        </>
      );
    case 'ilhas':
      return (
        <>
          {[[120, 50], [420, 30], [680, 56]].map(([x, y]) => (
            <g key={x}>
              <path d={`M${x - 70} ${y} H${x + 70} Q${x + 40} ${y + 40} ${x} ${y + 50} Q${x - 40} ${y + 40} ${x - 70} ${y} Z`} fill={b} />
              <ellipse cx={x} cy={y} rx="72" ry="10" fill={a} />
            </g>
          ))}
          <g fill="#FFFFFF" opacity="0.9">
            <ellipse cx="200" cy="104" rx="120" ry="18" />
            <ellipse cx="600" cy="108" rx="140" ry="16" />
          </g>
        </>
      );
  }
}

/** Nuvens fofas do céu (2 tons). */
function Clouds({ c }: { c: string }) {
  const cloud = (x: number, y: number, s: number) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="70" ry="18" fill={c} />
      <circle cx="-28" cy="-12" r="24" fill={c} />
      <circle cx="10" cy="-22" r="30" fill={c} />
      <circle cx="40" cy="-8" r="20" fill={c} />
    </g>
  );
  return <>{[cloud(90, 60, 1), cloud(330, 34, 0.7), cloud(560, 70, 1.1), cloud(760, 40, 0.6)]}</>;
}

/** Pedrinhas do caminho (passam junto com os pés do Lumbi). */
function Path({ L }: { L: Look }) {
  const d = sh(L.path, -0.07);
  return (
    <>
      <rect x="0" y="0" width="800" height="100" fill={L.path} />
      {Array.from({ length: 22 }, (_, i) => (
        <rect key={i} x={(i * 97) % 800} y={14 + ((i * 41) % 70)} width={34 + (i % 3) * 10} height="12" rx="6" fill={d} />
      ))}
      <path d="M0 0 Q200 10 400 4 Q600 -2 800 0 V-8 H0 Z" fill={L.edge} />
    </>
  );
}

export function TripScene({ theme, height = 430, children, still = false }: { theme: string; height?: number; children?: ReactNode; still?: boolean }) {
  if (isPlace(theme)) return <PlaceScene place={theme} height={height} stroll={!still}>{children}</PlaceScene>;
  const L = TRIP[theme] ?? TRIP.casinha;
  const mid = (
    <>
      {L.mid.map((k, i) => (
        <Thing key={i} k={k} x={80 + i * 160} L={L} />
      ))}
    </>
  );
  const near = (
    <>
      {Array.from({ length: 6 }, (_, i) => {
        const x = 40 + i * 136;
        return (
          <g key={i} transform={`translate(${x} 0)`}>
            {L.fx === 'bolhas' ? (
              <path d="M-14 0 q-4 -24 4 -40 q4 18 2 40 Z M6 0 q8 -20 2 -32 q-4 14 -6 32 Z" fill={L.grass} />
            ) : (
              <>
                <path d="M-26 0 Q-24 -20 -12 -12 Q-8 -28 2 -14 Q10 -30 16 -12 Q26 -22 28 0 Z" fill={L.grass} />
                {i % 2 === 0 && !L.night && <circle cx="-4" cy="-20" r="4" fill={['#FF8FB1', '#FFFFFF', '#FFD34D'][i % 3]} />}
              </>
            )}
          </g>
        );
      })}
    </>
  );
  return (
    <div className={`trip ${still ? 'is-still' : ''} ${L.night ? 'is-night' : ''}`} style={{ height, background: `linear-gradient(180deg, ${L.sky[0]} 0%, ${L.sky[1]} 70%)` }}>
      {L.fx === 'estrelas' || L.fx === 'terra' || L.night ? <div className="trip-stars" aria-hidden="true" /> : null}
      {L.sun && <div className="trip-sun" style={{ background: L.sun }} aria-hidden="true" />}
      {L.night && L.fx !== 'terra' && <div className="trip-moon" aria-hidden="true" />}
      {L.fx === 'terra' && <div className="trip-earth" aria-hidden="true" />}
      <div className="trip-layer trip-clouds" aria-hidden="true">
        <svg viewBox="0 0 1600 120" preserveAspectRatio="none">
          <Clouds c={L.clouds} />
          <g transform="translate(800 0)">
            <Clouds c={L.clouds} />
          </g>
        </svg>
      </div>
      <div className="trip-layer trip-far" aria-hidden="true">
        <svg viewBox="0 0 1600 120" preserveAspectRatio="none">
          <Far L={L} />
          <g transform="translate(800 0)">
            <Far L={L} />
          </g>
        </svg>
      </div>
      <div className="trip-layer trip-mid" aria-hidden="true">
        <svg viewBox="0 -250 1600 250" preserveAspectRatio="xMidYMax meet">
          {mid}
          <g transform="translate(800 0)">{mid}</g>
        </svg>
      </div>
      <div className="trip-layer trip-path" aria-hidden="true">
        <svg viewBox="0 -8 1600 108" preserveAspectRatio="none">
          <Path L={L} />
          <g transform="translate(800 0)">
            <Path L={L} />
          </g>
        </svg>
      </div>
      {L.fx === 'neve' && <div className="trip-snow" aria-hidden="true" />}
      {L.fx === 'bolhas' && <div className="trip-bubbles" aria-hidden="true" />}
      {L.fx === 'vagalumes' && <div className="trip-fireflies" aria-hidden="true" />}
      <div className="trip-pet">{children}</div>
      <div className="trip-layer trip-near" aria-hidden="true">
        <svg viewBox="0 -34 1600 34" preserveAspectRatio="xMidYMax meet">
          {near}
          <g transform="translate(800 0)">{near}</g>
        </svg>
      </div>
    </div>
  );
}
