// Chapéus e bonés do Lumbi: lisos, sem contorno, desenhados em cima da cabeça dele.
// Quadro do rosto: o alto da cabeça fica em y≈35, x = 100 é o meio. Toda barra faz a mesma curva da testa
// (mais baixa no meio), então o chapéu veste a cabeça em vez de flutuar em cima dela.
import { mix } from '../room/kit';
import { itemById } from '../../data/items';
import { CHAPEU_PLUS } from './chapeusPlus';

const W = '#FFFFFF';
const CREME = '#FFF6E6';
const OURO = '#EFC15A';
const claridade = (c: string) => (0.21 * parseInt(c.slice(1, 3), 16) + 0.72 * parseInt(c.slice(3, 5), 16) + 0.07 * parseInt(c.slice(5, 7), 16)) / 255;
const esc = (c: string, t = 0.14) => (claridade(c) < 0.24 ? mix(c, W, t) : mix(c, '#3A2350', t));
const cl = (c: string, t = 0.3) => mix(c, W, t);

/** Modelos antigos que hoje usam o mesmo desenho dos novos: na loja aparecem uma vez só. */
const MESMO: Record<string, string> = {
  bone: 'bone', 'n-bone': 'bone', cowboy: 'fedora', 'n-fedora': 'fedora', cartola: 'cartola', boina: 'boina', 'n-boina': 'boina',
  gorro: 'gorro', 'n-gorro': 'gorro', festa: 'festa', 'n-festa': 'festa', 'gorro-natal': 'noel', 'n-noel': 'noel', laco: 'laco', 'n-laco': 'laco',
  palha: 'palha', 'chapeu-sol': 'sol', 'n-balde': 'balde', 'b-virado': 'virado', 'b-jornaleiro': 'jornaleiro',
  'b-bandana': 'bandana', 'b-viseira': 'viseira', 'b-cloche': 'cloche', 'b-palheta': 'palheta', 'b-capitao': 'capitao', 'b-orelheira': 'orelheira', 'b-esportivo': 'esportivo',
};
export const modeloChapeu = (base: string | undefined): string | null => (base ? (MESMO[base] ?? (base in CHAPEU_PLUS ? base : null)) : null);

const Fivela = ({ x, y, r = 0, c = OURO, l = 11, h = 9 }: { x: number; y: number; r?: number; c?: string; l?: number; h?: number }) => (
  <rect x={x - l / 2} y={y - h / 2} width={l} height={h} rx="2.2" fill="none" stroke={c} strokeWidth="2.6" transform={`rotate(${r} ${x} ${y})`} />
);
const coracao = (x: number, y: number, s: number) =>
  `M${x} ${y + 0.8 * s}C${x - 1.5 * s} ${y - 0.2 * s} ${x - 0.9 * s} ${y - 1.2 * s} ${x} ${y - 0.4 * s}C${x + 0.9 * s} ${y - 1.2 * s} ${x + 1.5 * s} ${y - 0.2 * s} ${x} ${y + 0.8 * s}Z`;
const Pesponto = ({ d, c }: { d: string; c: string }) => <path d={d} fill="none" stroke={c} strokeWidth="1.5" strokeDasharray="3.6 2.6" strokeLinecap="round" />;

/** Tamanho no Lumbi: encolhe em volta da testa, para a barra continuar assentada no mesmo lugar. */
const TAMANHO: Record<string, number> = { laco: 0.84, festa: 0.76, noel: 0.76, cartola: 0.64, boina: 0.68, capitao: 0.66, jornaleiro: 0.68, fedora: 0.7, sol: 0.7, palha: 0.7, palheta: 0.72 };
export function ChapeuNoLumbi(p: { modelo: string; c1: string; c2: string }) {
  const k = TAMANHO[p.modelo] ?? CHAPEU_PLUS[p.modelo]?.tamanho ?? 0.73;
  return <g transform={`translate(100 51) scale(${k}) translate(-100 -51)`}><Chapeu {...p} /></g>;
}

export function Chapeu({ modelo, c1, c2 }: { modelo: string; c1: string; c2: string }) {
  const novo = CHAPEU_PLUS[modelo];
  if (novo) return <>{novo.arte(c1, c2)}</>;
  const e = esc(c1);
  switch (modelo) {
    case 'fedora': {
      // copa com as duas covinhas em cima, fita com fivela e a aba que sobe nas pontas
      const fita = claridade(c1) < 0.32 ? cl(c1, 0.4) : mix(c1, '#2A1A1E', 0.62);
      return (
        <g>
          <path d="M41 39C44 34.4 52 36.4 61 40.6Q100 55 139 40.6C148 36.4 156 34.4 159 39C162.4 45 157 55.4 146 58Q100 69 54 58C43 55.4 37.6 45 41 39Z" fill={e} />
          <path d="M65 47C66.4 28 70 12 76.6 3C81 -3 90 1.4 100 4.4C110 1.4 119 -3 123.4 3C130 12 133.6 28 135 47Q100 61 65 47Z" fill={c1} />
          <path d="M85 7.4Q100 16 115 7.4Q109 21 100 21Q91 21 85 7.4Z" fill={e} />
          <path d="M66 37.4Q100 50.4 134 37.4L135 47Q100 61 65 47Z" fill={fita} />
          <Fivela x={119} y={48.4} r={-13} />
        </g>
      );
    }
    case 'bone':
      // boné de frente: gomos dos lados, painel claro com coração e a aba arqueada
      return (
        <g>
          <ellipse cx="100" cy="1.6" rx="7" ry="4" fill={esc(c1, 0.24)} />
          <path d="M58.4 50C55.4 20 74 2.4 100 2.4C126 2.4 144.6 20 141.6 50Q100 60 58.4 50Z" fill={c1} />
          <path d="M75.6 55C73.6 30 81 9.4 100 6C119 9.4 126.4 30 124.4 55Q100 59.4 75.6 55Z" fill={claridade(c1) > 0.86 ? c2 : CREME} />
          <path d={coracao(100, 32, 9.6)} fill={claridade(c1) > 0.86 ? W : c1} />
          <path d="M58.6 45.6Q100 57 141.4 45.6C146 52 148.6 58.6 149.4 65.4C149.6 67.6 147.6 68.4 145.6 67.4Q100 52 54.4 67.4C52.4 68.4 50.4 67.6 50.6 65.4C51.4 58.6 54 52 58.6 45.6Z" fill={e} />
        </g>
      );
    case 'virado':
      // boné virado para trás: pespontos, a abertura e a tirinha com fivela
      return (
        <g>
          <ellipse cx="100" cy="2" rx="6" ry="3.4" fill={e} />
          <path fillRule="evenodd" d="M58.4 52C54 21 73 3 100 3C127 3 146 21 141.6 52Q121 58.6 100 58.6Q79 58.6 58.4 52ZM82 51.4Q100 55 118 51.4Q113 39.4 100 39.4Q87 39.4 82 51.4Z" fill={c1} />
          <Pesponto d="M92 6Q74 22 73.4 52" c={cl(c1, 0.5)} />
          <Pesponto d="M108 6Q126 22 126.6 52" c={cl(c1, 0.5)} />
          <path d="M77 50Q100 55.4 123 50L123.6 57.6Q100 61.4 76.4 57.6Z" fill={c2} />
          <Fivela x={104} y={55.6} r={-2} l={12} h={10} />
        </g>
      );
    case 'jornaleiro':
      // boina italiana: copa larga e fofa em gomos, aba curtinha e um friso claro
      return (
        <g>
          <path d="M47 37C45.6 19 70 1.4 100 1.4C130 1.4 154.4 19 153 37C152 48 138 50.6 130 51.6Q100 58 70 51.6C62 50.6 48 48 47 37Z" fill={c1} />
          <path d="M80 54C73 34 79 9 100 1.6C121 9 127 34 120 54Q100 57 80 54Z" fill={cl(c1, 0.2)} />
          <ellipse cx="100" cy="2" rx="6" ry="3" fill={e} />
          <path d="M65 47Q100 57.4 135 47C136.4 57 131 63.4 122 65.6Q100 70 78 65.6C69 63.4 63.6 57 65 47Z" fill={esc(c1, 0.26)} />
          <path d="M65.4 49.4Q100 59.6 134.6 49.4" fill="none" stroke={cl(c1, 0.62)} strokeWidth="1.8" />
        </g>
      );
    case 'cartola':
      // cartola de lado, um tiquinho torta, com fita e dois brilhos lisos
      return (
        <g transform="rotate(7 100 50)">
          <path d="M45.6 42C48.6 37.4 56 39.4 64 43Q100 56 136 43C144 39.4 151.4 37.4 154.4 42C157 48.6 151 56.6 141 59Q100 69 59 59C49 56.6 43 48.6 45.6 42Z" fill={e} />
          <path d="M70.6 49L63.6 -16C63 -20.6 66 -23.4 70 -24.2Q100 -29.6 130 -24.2C134 -23.4 137 -20.6 136.4 -16L129.4 49Q100 60 70.6 49Z" fill={c1} />
          <path d="M113 -17L111.6 27M121.6 -16L119.4 12" stroke={cl(c1, 0.24)} strokeWidth="4.4" strokeLinecap="round" />
          <path d="M69.2 36Q100 47 130.8 36L129.4 49Q100 60 70.6 49Z" fill={c2} />
        </g>
      );
    case 'boina':
      return (
        <g transform="rotate(-9 100 44)">
          <path d="M93 -3.4Q92 -11 97.6 -12.4Q101.4 -11.6 100 -3Z" fill={e} />
          <path d="M42 33C42 14 67 -4.6 98 -4.6C130 -4.6 156 13 155 31C154 43 140 47.6 130 49Q99 57 69 50.6C57 49 42 45 42 33Z" fill={c1} />
          <path d="M66 43.6Q99 53 132 42.6L132.6 50.6Q99 60.4 66.4 52Z" fill={e} />
        </g>
      );
    case 'gorro':
      // gorro de tricô: copa macia, barra dobrada com nervuras e pompom
      return (
        <g>
          <circle cx="100" cy="-9" r="11.6" fill={claridade(c2) > 0.4 ? c2 : W} />
          <path d="M58.6 46C55 16 74 -2.6 100 -2.6C126 -2.6 145 16 141.4 46Q100 56 58.6 46Z" fill={c1} />
          <path d="M84 1Q74 20 76 46M116 1Q126 20 124 46M100 -2V48" stroke={e} strokeWidth="2" fill="none" opacity="0.6" />
          <path d="M56.4 41Q100 53.4 143.6 41C147 40.4 148.6 43 148.4 46.6L147.6 53C147 56 145 57.4 142 58Q100 68 58 58C55 57.4 53 56 52.4 53L51.6 46.6C51.4 43 53 40.4 56.4 41Z" fill={cl(c1, 0.26)} />
          {[-36, -24, -12, 0, 12, 24, 36].map((d) => <path key={d} d={`M${100 + d} ${51 - (d * d) / 190}v7.4`} stroke={c1} strokeWidth="2.2" strokeLinecap="round" />)}
        </g>
      );
    case 'balde':
      return (
        <g>
          <path d="M65 45C64.6 28 67.4 11 73 5.6Q100 -4.4 127 5.6C132.6 11 135.4 28 135 45Q100 55 65 45Z" fill={c1} />
          <path d="M65 36.6Q100 47.4 135 36.6L135 45Q100 55 65 45Z" fill={claridade(c1) > 0.8 && claridade(c2) > 0.8 ? e : c2} />
          <path d="M64 43Q100 54 136 43C143 48 150 54.4 154.6 62C156 64.8 154 66.6 151 66Q100 52.6 49 66C46 66.6 44 64.8 45.4 62C50 54.4 57 48 64 43Z" fill={e} />
          <Pesponto d="M53 60.6Q100 48.4 147 60.6" c={cl(c1, 0.55)} />
        </g>
      );
    case 'palha':
    case 'sol': {
      // chapéu de praia: aba bem larga, copa redonda, fita e uma florzinha do lado
      const palha = modelo === 'palha';
      return (
        <g>
          <path d="M30 45C36 36 54 36.6 66 40.4Q100 50 134 40.4C146 36.6 164 36 170 45C173 53.6 156 62.4 134 65Q100 69 66 65C44 62.4 27 53.6 30 45Z" fill={e} />
          <path d="M66 46C64.6 18 80 0.4 100 0.4C120 0.4 135.4 18 134 46Q100 57 66 46Z" fill={c1} />
          {palha && <path d="M71.6 24Q100 33 128.4 24M78.6 11.6Q100 19 121.4 11.6" stroke={e} strokeWidth="2" fill="none" />}
          <path d="M66 35.4Q100 46.6 134 35.4L134 46Q100 57 66 46Z" fill={c2} />
          {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={127 + Math.cos((a * Math.PI) / 180) * 5.4} cy={43 + Math.sin((a * Math.PI) / 180) * 5.4} r="4.8" fill={W} />)}
          <circle cx="127" cy="43" r="4" fill={OURO} />
        </g>
      );
    }
    case 'noel':
      return (
        <g>
          <path d="M60 46C56 12 84 -10 112 -6C138 -2 156 16 161 40C150 30 142 30 138 34L140 46Q100 58 60 46Z" fill={c1} />
          <path d="M138 34Q132 18 120 10Q144 12 161 40C150 30 142 30 138 34Z" fill={esc(c1, 0.12)} />
          <circle cx="161" cy="45" r="10.4" fill={c2} />
          <path d="M57.4 40Q100 53 142.6 40C147 39.4 149.4 42.6 149.2 47L148.4 52.6C147.8 56.4 145.6 58.4 142 59Q100 69 58 59C54.4 58.4 52.2 56.4 51.6 52.6L50.8 47C50.6 42.6 53 39.4 57.4 40Z" fill={c2} />
        </g>
      );
    case 'festa':
      return (
        <g transform="rotate(8 100 46)">
          <clipPath id="ch-festa"><path d="M76 46L98 -24Q100 -28 102 -24L124 46Q100 54 76 46Z" /></clipPath>
          <path d="M76 46L98 -24Q100 -28 102 -24L124 46Q100 54 76 46Z" fill={c1} />
          <g clipPath="url(#ch-festa)" fill="none" stroke={c2} strokeWidth="7"><path d="M60 2Q100 14 140 2M60 22Q100 36 140 22M60 44Q100 58 140 44" /></g>
          <circle cx="100" cy="-27" r="8" fill={claridade(c2) > 0.5 ? c2 : W} />
        </g>
      );
    case 'laco':
      // laço grandão do lado da cabeça, com as pontas caídas
      return (
        <g transform="translate(127 34) rotate(14)">
          <path d="M-3 4L-12 21L-4.6 19L-0.6 24L1 6ZM3 4L12 21L4.6 19L0.6 24L-1 6Z" fill={esc(c1, 0.16)} />
          <path d="M0 0C-7 -13 -24 -16.4 -27 -11C-29.4 -6 -29.4 7 -27 11.4C-24 16.4 -7 13 0 0C7 13 24 16.4 27 11.4C29.4 7 29.4 -6 27 -11C24 -16.4 7 -13 0 0Z" fill={c1} />
          <path d="M-6 -1Q-15 -6 -21 -5M6 -1Q15 -6 21 -5" stroke={esc(c1, 0.12)} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <rect x="-6.4" y="-7" width="12.8" height="14.4" rx="5" fill={esc(c1, 0.18)} />
        </g>
      );
    case 'bandana':
      // lenço amarrado na cabeça: bolinhas e o nó do lado
      return (
        <g>
          <path d="M137 45C146 40 156 42 160 49C152 53 144 53 138 50ZM136 48C143 52 149 61 148 69C140 66 135 58 134 51Z" fill={e} />
          <path d="M58 47C56 23 76 8 100 8C124 8 144 23 142 47Q100 61 58 47Z" fill={c1} />
          {[[76, 26], [100, 18], [124, 26], [88, 36], [112, 36], [68, 40], [132, 40]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3.2" fill={c2} />)}
          <path d="M58.6 41Q100 54.6 141.4 41L142 47Q100 61 58 47Z" fill={e} />
          <circle cx="138.6" cy="47" r="5" fill={e} />
        </g>
      );
    case 'viseira':
      // viseira de sol: só a faixa e a aba, a cabeça fica de fora
      return (
        <g>
          <path d="M59 47Q100 53 141 47L143 56Q100 62 57 56Z" fill={c2} />
          <path d="M58 53Q100 60 142 53C146.6 58 150 64 151 70C151.2 72.4 149 73 147 72Q100 58 53 72C51 73 48.8 72.4 49 70C50 64 53.4 58 58 53Z" fill={c1} />
          <Pesponto d="M57 67Q100 54.4 143 67" c={cl(c1, 0.55)} />
        </g>
      );
    case 'cloche':
      // chapéu sino de feltro, com fita e um laço do lado
      return (
        <g>
          <path d="M62 47C58 17 77 0 100 0C123 0 142 17 138 47Q100 58 62 47Z" fill={c1} />
          <path d="M61.6 34Q100 46 138.4 34L138 47Q100 58 62 47Z" fill={c2} />
          <path d="M61 43Q100 54.6 139 43C146 48 151 55 153 62C153.6 65.6 151 67 147.6 66Q100 55 52.4 66C49 67 46.4 65.6 47 62C49 55 54 48 61 43Z" fill={e} />
          <path d="M126 40C120 32 110 31 109 35C108 40 110 45 113 46.4C117 47.4 123 44 126 40C130 33 139 30 141 34C142.6 38 142 43 139.6 45C136 46.6 130 44 126 40Z" fill={cl(c2, 0.22)} />
          <circle cx="126" cy="40" r="4" fill={esc(c2, 0.12)} />
        </g>
      );
    case 'palheta': {
      // chapéu palheta: copa reta, aba reta e fita listrada
      return (
        <g>
          <path d="M38 45C38 39.6 52 40.6 66 42.6Q100 52 134 42.6C148 40.6 162 39.6 162 45C162 54 132 61 100 61C68 61 38 54 38 45Z" fill={e} />
          <path d="M67 13Q100 6 133 13L135 45Q100 56 65 45Z" fill={c1} />
          <path d="M67 13Q100 20 133 13Q100 6 67 13Z" fill={cl(c1, 0.35)} />
          <path d="M65.8 29Q100 39.6 134.2 29L135 45Q100 56 65 45Z" fill={c2} />
          <path d="M65.4 36.8Q100 47.4 134.6 36.8" fill="none" stroke={W} strokeWidth="3.6" />
        </g>
      );
    }
    case 'capitao':
      // quepe de capitão: topo claro e fofo, faixa, viseira e um coração dourado
      return (
        <g>
          <path d="M45 27C45 9 70 -1 100 -1C130 -1 155 9 155 27C155 35 143 39 133 41Q100 50 67 41C57 39 45 35 45 27Z" fill={c1} />
          <path d="M67 41Q100 50 133 41C143 39 155 35 155 27C140 36 120 38 100 38C80 38 60 36 45 27C45 35 57 39 67 41Z" fill={mix(c1, '#3A2350', 0.1)} />
          <path d="M65 36Q100 47 135 36L136.4 50Q100 62 63.6 50Z" fill={c2} />
          <path d="M65 49Q100 60.6 135 49C134.6 58.4 122 66.4 100 66.4C78 66.4 65.4 58.4 65 49Z" fill={esc(c2, 0.22)} />
          <path d="M65 48.6Q100 60 135 48.6" fill="none" stroke={OURO} strokeWidth="2.6" />
          <path d={coracao(100, 40, 7.4)} fill={OURO} />
        </g>
      );
    case 'orelheira':
      // gorro de inverno com a aba de pelinho virada para cima
      return (
        <g>
          <path d="M60 46C56 16 76 -1 100 -1C124 -1 144 16 140 46Q100 56 60 46Z" fill={c1} />
          <path d="M100 -1V30M82 3Q74 14 73 30M118 3Q126 14 127 30" stroke={e} strokeWidth="2" fill="none" />
          {[-1, 1].map((s) => <rect key={s} x={s < 0 ? 51 : 131} y="24" width="18" height="34" rx="9" fill={mix(c2, '#8A6A4A', 0.12)} transform={`rotate(${s * -7} ${s < 0 ? 60 : 140} 40)`} />)}
          <path d="M66 25C72 21 78 24 82 26C88 23 94 27 100 27C106 27 112 23 118 26C122 24 128 21 134 25C140 29 141 45 138 51C133 58 126 58 121 58.6C114 63 107 60.6 100 60.6C93 60.6 86 63 79 58.6C74 58 67 58 62 51C59 45 60 29 66 25Z" fill={c2} />
        </g>
      );
    case 'esportivo':
      // boné de corrida: faixa no meio e aba de outra cor
      return (
        <g>
          <ellipse cx="100" cy="1.8" rx="7" ry="4" fill={c2} />
          <path d="M58.4 50C55.4 20 74 2.4 100 2.4C126 2.4 144.6 20 141.6 50Q100 60 58.4 50Z" fill={c1} />
          <path d="M90 3Q86 26 87 56Q100 58 113 56Q114 26 110 3Q100 1.4 90 3Z" fill={c2} />
          <path d="M97 2.6Q95.4 28 96 57H104Q104.6 28 103 2.6Z" fill={c1} />
          <path d="M58.6 45.6Q100 57 141.4 45.6C146 52 148.6 58.6 149.4 65.4C149.6 67.6 147.6 68.4 145.6 67.4Q100 52 54.4 67.4C52.4 68.4 50.4 67.6 50.6 65.4C51.4 58.6 54 52 58.6 45.6Z" fill={c2} />
          <Pesponto d="M57 61.6Q100 47.4 143 61.6" c={cl(c2, 0.5)} />
        </g>
      );
    default:
      return null;
  }
}

/** Cores dos chapéus que não têm cor no catálogo. */
const PADRAO: Record<string, [string, string]> = {
  bone: ['#5E7FB8', '#F6C453'], cartola: ['#33303E', '#D1495B'], laco: ['#FF6F8E', W], palha: ['#EBCB86', '#D1495B'],
  noel: ['#E04A4A', W], gorro: ['#4C9F9F', W], sol: ['#F3D9A4', '#F49BB0'],
};
/** O chapéu (modelo e cores) deste item, se ele é um dos desenhados aqui. */
export function chapeuOf(id: string | null | undefined): { modelo: string; c1: string; c2: string } | null {
  const it = id ? itemById(id) : undefined;
  const modelo = it?.kind === 'chapeu' ? modeloChapeu(it.base ?? it.id) : null;
  if (!modelo) return null;
  const [p1, p2] = PADRAO[modelo] ?? ['#7EC8E3', W];
  return { modelo, c1: it!.c1 ?? p1, c2: it!.c2 ?? p2 };
}

const QUADRO: Record<string, string> = { sol: '26 -14 148 96', palha: '26 -14 148 96', cartola: '36 -36 128 112', noel: '42 -18 136 96', festa: '50 -42 106 106', laco: '92 6 70 58', gorro: '42 -26 116 98' };
/** O chapéu sozinho, na vitrine. */
export function ChapeuThumb({ id }: { id: string }) {
  const c = chapeuOf(id);
  if (!c) return null;
  return (
    <svg viewBox={QUADRO[c.modelo] ?? CHAPEU_PLUS[c.modelo]?.quadro ?? '34 -18 132 96'} className="block h-full w-full overflow-visible" aria-hidden="true">
      <g transform={c.modelo === 'viseira' ? 'translate(0 -28)' : undefined}><Chapeu {...c} /></g>
    </svg>
  );
}
