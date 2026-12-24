// Móveis desenhados em SVG (os que não existem como emoji). Cores de ilustração.
import { Kit, S } from './room/kit';
import { NovoPiece } from './novo/moveis';
import { CasaArt, casaKey } from './casa';

export function Furniture({ id, c1, c2, turn }: { id: string; c1?: string; c2?: string; turn?: boolean }) {
  // coleção nova (Casa): todo móvel comum usa o desenho novo do seu tipo
  const ck = casaKey(id);
  if (ck) return <CasaArt k={ck} c1={c1 ?? '#D9A066'} c2={c2 ?? '#FFFFFF'} turn={turn} />;
  if (id.startsWith('n-')) return <NovoPiece id={id} c1={c1 ?? '#7EC8E3'} c2={c2 ?? '#FFFFFF'} />;
  if (id.startsWith('k-')) return <Kit id={id} c1={c1} c2={c2} />;
  switch (id) {
    case 'rodinha':
      return (
        <S w={100} h={100}>
          <path d="M30 96 L50 52 L70 96" stroke="#9AA6B8" strokeWidth="6" fill="none" strokeLinecap="round" />
          <circle cx="50" cy="48" r="40" fill="none" stroke="#7FB8F0" strokeWidth="8" />
          <circle cx="50" cy="48" r="40" fill="none" stroke="#B9DAF7" strokeWidth="2" strokeDasharray="4 6" />
          {[0, 45, 90, 135].map((a) => (
            <path key={a} d={`M50 48 L${50 + Math.cos((a * Math.PI) / 180) * 38} ${48 + Math.sin((a * Math.PI) / 180) * 38}`} stroke="#7FB8F0" strokeWidth="2.5" />
          ))}
          <circle cx="50" cy="48" r="6" fill="#5B9BD9" />
        </S>
      );
    case 'caminha':
      return (
        <S w={100} h={60}>
          <ellipse cx="50" cy="40" rx="48" ry="18" fill="#E58FAE" />
          <ellipse cx="50" cy="34" rx="38" ry="12" fill="#FFD6E4" />
          <ellipse cx="34" cy="31" rx="12" ry="6" fill="#FFFFFF" />
        </S>
      );
    case 'casinha':
      return (
        <S w={100} h={90}>
          <path d="M10 42 L50 6 L90 42 Z" fill="#C0694A" />
          <rect x="18" y="40" width="64" height="48" rx="4" fill="#E8B07C" />
          <path d="M40 88 L40 64 Q50 52 60 64 L60 88 Z" fill="#7A4A30" />
          <circle cx="68" cy="56" r="7" fill="#FFF3D6" stroke="#7A4A30" strokeWidth="2" />
        </S>
      );
    case 'mesa':
      return (
        <S w={100} h={70}>
          <rect x="6" y="16" width="88" height="10" rx="5" fill="#C98A5B" />
          <rect x="16" y="26" width="8" height="42" rx="3" fill="#A86E44" />
          <rect x="76" y="26" width="8" height="42" rx="3" fill="#A86E44" />
          <circle cx="62" cy="10" r="7" fill="#FF8FB4" />
          <rect x="58" y="10" width="8" height="7" fill="#7FCBA9" />
        </S>
      );
    case 'luminaria':
      return (
        <S w={40} h={120}>
          <ellipse cx="20" cy="22" rx="18" ry="8" fill="#FFE9A8" opacity="0.6" />
          <path d="M6 28 L12 6 L28 6 L34 28 Z" fill="#FFD27A" />
          <rect x="18" y="28" width="4" height="84" fill="#7C6A5A" />
          <ellipse cx="20" cy="114" rx="14" ry="5" fill="#7C6A5A" />
        </S>
      );
    case 'tapete':
      return (
        <S w={100} h={30}>
          <ellipse cx="50" cy="15" rx="49" ry="14" fill="#F7A8B8" />
          <ellipse cx="50" cy="15" rx="38" ry="10" fill="#FFD3DC" />
          <ellipse cx="50" cy="15" rx="24" ry="6" fill="#F7A8B8" />
        </S>
      );
    case 'estante':
      return (
        <S w={70} h={100}>
          <rect x="2" y="2" width="66" height="96" rx="4" fill="#B98258" />
          {[30, 62, 94].map((y) => <rect key={y} x="6" y={y - 4} width="58" height="4" fill="#8E5E3C" />)}
          {[['#FF8FB4', 10], ['#7FB8F0', 18], ['#FFD27A', 26], ['#93D6A9', 42], ['#B39AE6', 50]].map(([c, x], i) => (
            <rect key={i} x={x as number} y={i < 3 ? 8 : 40} width="7" height="18" rx="1.5" fill={c as string} />
          ))}
          <circle cx="40" cy="80" r="8" fill="#7FCBA9" />
        </S>
      );
    default:
      return null;
  }
}

/** Enfeites que atravessam o topo da parede (pisca-pisca, bandeirinhas). */
export function Garland({ id }: { id: string }) {
  if (id === 'bandeirinhas') {
    const colors = ['#E2547A', '#F2C14E', '#3D9BD8', '#4FA36B', '#B39AE6'];
    return (
      <svg className="pointer-events-none absolute inset-x-0 top-0 h-10 w-full" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 6 Q150 26 300 6" stroke="#8A6A4F" strokeWidth="1.5" fill="none" />
        {Array.from({ length: 13 }, (_, i) => {
          const x = 12 + i * 23;
          const y = 6 + 10 * (1 - Math.pow((x - 150) / 150, 2));
          return <path key={i} d={`M${x - 8} ${y} L${x + 8} ${y} L${x} ${y + 14} Z`} fill={colors[i % colors.length]} />;
        })}
      </svg>
    );
  }
  const colors = ['#FF5E7E', '#FFD660', '#6CCB92', '#7FB8F0'];
  return (
    <svg className="pointer-events-none absolute inset-x-0 top-0 h-9 w-full" viewBox="0 0 300 36" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 8 Q75 22 150 8 Q225 22 300 8" stroke="#3E4A43" strokeWidth="1.2" fill="none" />
      {Array.from({ length: 16 }, (_, i) => {
        const x = 10 + i * 18.6;
        const y = 8 + 12.6 * Math.sin(((x % 150) / 150) * Math.PI);
        return <circle key={i} className="bulb" style={{ animationDelay: `${(i % 4) * 0.35}s` }} cx={x} cy={y + 5} r="4" fill={colors[i % colors.length]} />;
      })}
    </svg>
  );
}

/**
 * Paredes: uma cor só, lisa, sem estampa (como os quartos dos apps de bichinho). Cores vivas, um tom mais
 * claro que o chão para o cômodo ter profundidade. Cada tema continua com a sua cor (o nome diz qual é).
 */
export const WALLPAPER_CSS: Record<string, string> = {
  'p-natal': '#F3C9B8',
  'p-futebol': '#AFD6F0',
  'p-arraia': '#FFE3AE',
  'p-musica': '#D3C4F5',
  'p-jogos': '#CBC0F7',
  'p-biblioteca': '#6F9A87',
  'p-roca': '#BFE0D2',
  'p-festa': '#FFDCE7',
  'p-plantas': '#F4E3CB',
  'p-rosinha': '#F9D6DF',
  'p-assombrado': '#B07AB8',
  'p-amor': '#F7B3BD',
  'p-neon': '#35588F',
  'p-doce': '#FFBFDB',
  'p-azulzinho': '#A9DDF0',
  'p-menta': '#AEE8CB',
  'p-creme': '#FBDDB0',
  'p-listras': '#FFC2D2',
  'p-bolinhas': '#B8EBD2',
  'p-ceu': '#9DD3FA',
  'p-folhas': '#AEE0A8',
  'p-lavanda': '#D4C2FA',
  'p-cinza': '#CFD6E4',
  'p-estrelas': '#353C80',
  'p-xadrez': '#FFCAD6',
  'p-coracoes': '#FFB8CC',
  'p-arco-iris': '#FFDD8A',
  'p-tijolo': '#EE9F7C',
  'p-madeira': '#D9A36D',
  'p-praia': '#8ED8F2',
  'p-girassois': '#FFE07A',
  'p-galaxia': '#3A2E82',
  'p-jardim': '#C2EBA2',
  'p-vila': '#FFDDB8',
  'p-floresta': '#9FDDAA',
  'p-tropical': '#8FE3CF',
  'p-chale': '#F7BFA9',
  'p-cidade': '#4B5598',
  'p-mar': '#62C1E2',
  'p-sonhos': '#F2C2F0',
  'p-castelo': '#D3CAF0',
  'p-lua': '#CBCDF0',
  'p-espaco': '#2C2E6E',
  'p-celeste': '#FFE59C',
  'p-oceano': '#5FC0E2',
  'p-noite': '#4D58A8',
  'p-encantado': '#B9E6A8',
  'p-cafe': '#E9A88E',
  'p-toras': '#C98A55',
  'p-atelie': '#F4EEE6',
  'p-zen': '#F4E6C8',
  'p-praia-casa': '#A3DCE0',
  // estampas próprias do Lumbi (ossinhos, margaridas, estrelinhas e coraçõezinhos), com listras largas e meia-parede
  'p-ossinhos': '#F7B6CB',
  'p-margaridas': '#CDBDF6',
  'p-estrelinhas': '#A8D4F7',
  'p-coracoes-mini': '#FFC9AE',
};


const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
const BONE = (x: number, y: number, a: number) => `<g transform='translate(${x} ${y}) rotate(${a})' fill='rgba(255,255,255,0.7)'><rect x='-5' y='-1.5' width='10' height='3' rx='1.5'/><circle cx='-5' cy='-1.4' r='1.9'/><circle cx='-5' cy='1.4' r='1.9'/><circle cx='5' cy='-1.4' r='1.9'/><circle cx='5' cy='1.4' r='1.9'/></g>`;
const DAISY = (x: number, y: number) => `<g transform='translate(${x} ${y})'>${[0, 72, 144, 216, 288].map((d) => `<circle cx='${(Math.cos((d * Math.PI) / 180) * 2.6).toFixed(2)}' cy='${(Math.sin((d * Math.PI) / 180) * 2.6).toFixed(2)}' r='2' fill='rgba(255,255,255,0.8)'/>`).join('')}<circle r='1.5' fill='#FFD66B'/></g>`;
const STAR = (x: number, y: number, r: number) => `<path transform='translate(${x} ${y})' d='${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? r * 0.45 : r; return `${i ? 'L' : 'M'}${(Math.cos(a) * rr).toFixed(2)} ${(Math.sin(a) * rr).toFixed(2)}`; }).join(' ')}Z' fill='rgba(255,255,255,0.75)'/>`;
const HEART = (x: number, y: number, c: string) => `<path transform='translate(${x} ${y}) scale(0.62)' d='M0 3.6 C-5 0 -5.6 -4 -2.8 -4.8 C-1.2 -5.2 0 -4 0 -2.8 C0 -4 1.2 -5.2 2.8 -4.8 C5.6 -4 5 0 0 3.6Z' fill='${c}'/>`;
/** listras largas verticais + motivinho, em ladrilho de 40×40 */
const tile = (inner: string) => svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><rect width='20' height='40' fill='rgba(255,255,255,0.16)'/>${inner}</svg>`);
/** meia-parede (lambri) clarinha com o friso, na parte de baixo da parede */
const DADO = (c: string) => `linear-gradient(180deg, transparent 74%, rgba(255,255,255,0.75) 74%, rgba(255,255,255,0.75) 75.6%, ${c} 75.6%)`;

const G = (x: number, y: number, inner: string, a = 0, k = 1) => `<g transform='translate(${x} ${y}) rotate(${a}) scale(${k})'>${inner}</g>`;
const PINE = "<path d='M0 -6 L3.4 -1.4 H1.8 L4.6 2.6 H-4.6 L-1.8 -1.4 H-3.4Z' fill='rgba(255,255,255,0.72)'/><rect x='-0.8' y='2.6' width='1.6' height='2' fill='rgba(255,255,255,0.72)'/>";
const NOTE = "<path d='M1.4 -5 V2.4' stroke='rgba(255,255,255,0.75)' stroke-width='1.2'/><ellipse cx='-0.4' cy='2.8' rx='2' ry='1.5' fill='rgba(255,255,255,0.75)'/><path d='M1.4 -5 Q4.6 -4 3.8 -0.8' stroke='rgba(255,255,255,0.75)' stroke-width='1.2' fill='none'/>";
const flat = (inner: string) => svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'>${inner}</svg>`);
/** Paredes com textura do tema (tijolinho, toras, papel de arroz…), por cima da cor. Medidas em cqw. */
export const WALL_PATTERN: Record<string, string> = {
  'p-cafe': `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='40' height='20'><path d='M0 9.5H40M0 19.5H40M10 0V9.5M30 9.5V19.5' stroke='rgba(255,255,255,0.45)' stroke-width='1.4'/><rect x='12' y='1.5' width='16' height='6' rx='1' fill='rgba(160,70,50,0.10)'/><rect x='32' y='11.5' width='7' height='6' rx='1' fill='rgba(160,70,50,0.10)'/></svg>")}") 0 0 / 8cqw 4cqw`,
  'p-toras': 'repeating-linear-gradient(180deg, rgba(255,255,255,0.22) 0 0.7cqw, transparent 0.7cqw 4.2cqw, rgba(90,45,15,0.28) 4.2cqw 5cqw)',
  'p-atelie': 'linear-gradient(180deg, transparent 66%, #A9CFC1 66%, #A9CFC1 67.5%, #9BC5B6 67.5%), repeating-linear-gradient(90deg, transparent 0 6.6cqw, rgba(120,150,140,0.16) 6.6cqw 7cqw)',
  'p-zen': 'linear-gradient(180deg, transparent 80%, #B98257 80%), repeating-linear-gradient(90deg, rgba(160,110,60,0.55) 0 0.45cqw, transparent 0.45cqw 8cqw), repeating-linear-gradient(180deg, rgba(160,110,60,0.55) 0 0.45cqw, transparent 0.45cqw 8cqw)',
  'p-praia-casa': 'repeating-linear-gradient(180deg, rgba(255,255,255,0.35) 0 0.4cqw, transparent 0.4cqw 3.6cqw, rgba(40,110,120,0.18) 3.6cqw 4cqw)',
  'p-ossinhos': `${DADO('#EE9DB8')}, ${tile(BONE(10, 10, -20) + BONE(30, 30, 20))} 0 0 / 8cqw 8cqw`,
  'p-margaridas': `${DADO('#B9A5EE')}, ${tile(DAISY(10, 11) + DAISY(30, 31))} 0 0 / 8cqw 8cqw`,
  'p-estrelinhas': `${DADO('#8FC3EE')}, ${tile(STAR(10, 10, 3.6) + STAR(30, 30, 2.6))} 0 0 / 8cqw 8cqw`,
  'p-coracoes-mini': `${DADO('#F7AE8E')}, ${tile(HEART(10, 10, 'rgba(255,255,255,0.78)') + HEART(30, 30, 'rgba(240,100,130,0.35)'))} 0 0 / 8cqw 8cqw`,
  'p-natal': `${DADO('#6FA98A')}, ${tile(G(10, 11, PINE) + G(30, 31, PINE, 0, 0.8) + STAR(30, 10, 2.2) + STAR(10, 30, 1.8))} 0 0 / 8cqw 8cqw`,
  'p-futebol': `${DADO('#6C9FD6')}, repeating-linear-gradient(90deg, rgba(255,255,255,0.34) 0 4cqw, transparent 4cqw 8cqw)`,
  'p-arraia': `${DADO('#D9985A')}, ${flat("<path d='M0 7 H40' stroke='rgba(160,90,40,0.35)' stroke-width='1'/><path d='M3 7 H13 V19 L8 15.5 L3 19Z' fill='rgba(240,110,126,0.42)'/><path d='M16 7 H26 V19 L21 15.5 L16 19Z' fill='rgba(90,176,222,0.4)'/><path d='M29 7 H39 V19 L34 15.5 L29 19Z' fill='rgba(110,196,140,0.42)'/>")} 0 0 / 8cqw 8cqw`,
  'p-musica': `${DADO('#A98FE0')}, ${tile(G(10, 11, NOTE, -8) + G(30, 31, NOTE, 10))} 0 0 / 8cqw 8cqw`,
  'p-jogos': `${DADO('#A493EA')}, ${tile("<path d='M10 6.4 V13.6 M6.4 10 H13.6' stroke='rgba(255,255,255,0.75)' stroke-width='2.6' stroke-linecap='round'/><circle cx='28' cy='31' r='2' fill='rgba(255,255,255,0.75)'/><circle cx='33' cy='28' r='2' fill='rgba(255,255,255,0.75)'/>")} 0 0 / 8cqw 8cqw`,
  'p-biblioteca': 'linear-gradient(180deg, transparent 62%, #C08A5C 62%, #C08A5C 64%, transparent 64%), linear-gradient(180deg, transparent 64%, rgba(140,90,54,0.96) 64%), repeating-linear-gradient(90deg, rgba(255,255,255,0.07) 0 4cqw, transparent 4cqw 8cqw)',
  'p-roca': `linear-gradient(180deg, transparent 70%, #FFFFFF 70%, #FFFFFF 71.6%, transparent 71.6%), repeating-linear-gradient(90deg, transparent 0 3.7cqw, rgba(70,120,100,0.14) 3.7cqw 4cqw) 0 100% / 100% 29% no-repeat, linear-gradient(180deg, transparent 71%, #F6F1E6 71%), ${tile(DAISY(10, 11) + DAISY(30, 31))} 0 0 / 8cqw 8cqw`,
  'p-festa': `${DADO('#F7A9C4')}, ${flat("<circle cx='7' cy='9' r='2' fill='rgba(143,205,235,0.75)'/><circle cx='25' cy='5' r='1.6' fill='rgba(242,193,78,0.75)'/><circle cx='34' cy='19' r='2' fill='rgba(179,154,240,0.7)'/><circle cx='16' cy='23' r='1.7' fill='rgba(244,143,176,0.75)'/><circle cx='6' cy='33' r='1.6' fill='rgba(140,210,170,0.75)'/><circle cx='28' cy='34' r='2' fill='rgba(143,205,235,0.75)'/>")} 0 0 / 8cqw 8cqw`,
  'p-plantas': `${flat("<g fill='none' stroke='rgba(217,138,90,0.26)' stroke-width='1.5'><path d='M4 40 V24 A16 16 0 0 1 36 24 V40 M10 40 V25 A10 10 0 0 1 30 25 V40 M16 40 V26 A4 4 0 0 1 24 26 V40'/></g>")} 0 0 / 8cqw 8cqw`,
};

/** Pisos com desenho (xadrez em perspectiva ou tábuas), por cima da cor do chão. */
export const FLOOR_PATTERN: Record<string, { kind: 'xadrez' | 'tabuas'; c: string }> = {
  'f-xadrez-rosa': { kind: 'xadrez', c: '#FFE1EB' },
  'f-xadrez-lilas': { kind: 'xadrez', c: '#E6DEFF' },
  'f-xadrez-menta': { kind: 'xadrez', c: '#E0F6EA' },
  'f-tabuas-mel': { kind: 'tabuas', c: 'rgba(120,64,24,0.22)' },
  'f-natal': { kind: 'tabuas', c: 'rgba(80,36,20,0.22)' },
  'f-quadra': { kind: 'tabuas', c: 'rgba(120,64,24,0.2)' },
  'f-arraia': { kind: 'tabuas', c: 'rgba(90,44,14,0.22)' },
  'f-palco': { kind: 'tabuas', c: 'rgba(60,24,50,0.22)' },
  'f-jogos': { kind: 'xadrez', c: '#BFCBF7' },
  'f-biblioteca': { kind: 'tabuas', c: 'rgba(40,16,6,0.26)' },
  'f-roca': { kind: 'xadrez', c: '#E3A07C' },
  'f-festa': { kind: 'xadrez', c: '#FFF1F5' },
  'f-plantas': { kind: 'tabuas', c: 'rgba(130,84,40,0.18)' },
};

/** Cor de cada chão: lisa, viva, uma só (no quarto e na página do Início, que continua o chão). */
export const FLOOR_TONE: Record<string, string> = {
  'f-natal': '#A8694A',
  'f-quadra': '#D9A266',
  'f-arraia': '#C98A52',
  'f-palco': '#A9789E',
  'f-jogos': '#9FB0EE',
  'f-biblioteca': '#8A5A3C',
  'f-roca': '#D68C66',
  'f-festa': '#FBC3D3',
  'f-plantas': '#DDB88C',
  'f-pervinca': '#8E9BE8',
  'f-creme': '#F3DDB8',
  'f-pistache': '#93D17E',
  'f-madeira': '#C98F5E',
  'f-clara': '#E5BE8E',
  'f-carpete': '#F4A3BA',
  'f-azulejo': '#7DBCEB',
  'f-grama': '#6CC067',
  'f-marmore': '#BFC4DD',
  'f-areia': '#E9C47E',
  'f-tabuleiro': '#B5A6E6',
  'f-hexagono': '#F0BE45',
  'f-azul': '#57BEC8',
  'f-nuvem': '#9ACCF7',
  'f-ladrilho': '#F59F8C',
  'f-musgo': '#6DBE5F',
  'f-tacos': '#E0824F',
  'f-folhas': '#79C064',
  'f-chale': '#CF675A',
  'f-concreto': '#98A1B6',
  'f-areia-mar': '#CDB06C',
  'f-algodao': '#EFB4D6',
  'f-real': '#E2C584',
  'f-metal': '#98A2BD',
  'f-ouro': '#E8B735',
  'f-lua': '#BEC1DB',
  'f-areia-dourada': '#EAC98A',
  'f-relva': '#7CC66C',
  'f-cafe': '#C4895E',
  'f-cabana': '#A96F45',
  'f-atelie': '#D9C29E',
  'f-xadrez-rosa': '#F4A2BD',
  'f-xadrez-lilas': '#B3A2EE',
  'f-xadrez-menta': '#86D2B0',
  'f-tabuas-mel': '#E3A56A',
  'f-tatame': '#D6C98C',
  'f-praia': '#F0D7A4',
};

/**
 * Deixa a cor mais viva (estilo dos apps de pet): mais saturação e um pouco mais funda quando é
 * muito clarinha. Cinzas e cremes quase neutros ficam como estão.
 */
/** Mesma cor em HSL, só mais funda (dl em 0..1), sem perder a saturação. */
export function deepen(hex: string, dl: number) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let l = (mx + mn) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  l = Math.max(0, l - dl);
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [R, G, B] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  const f = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return `#${f(R)}${f(G)}${f(B)}`;
}

export function vivid(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let l = (mx + mn) / 2;
  const d = mx - mn;
  let s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (s < 0.16 || d < 0.08) return hex;
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  s = Math.min(0.6, s * 1.08 + 0.03);
  if (l > 0.58) l = 0.58 + (l - 0.58) * 0.35;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [R, G, B] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  const f = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return `#${f(R)}${f(G)}${f(B)}`.toUpperCase();
}


/** Escurece (t > 0) ou clareia (t < 0) uma cor #RRGGBB. */
export function shade(hex: string, t: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(t >= 0 ? v * (1 - t) : v + (255 - v) * -t).toString(16).padStart(2, '0');
  return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`;
}

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * c(n >> 16) + 0.7152 * c((n >> 8) & 255) + 0.0722 * c(n & 255);
};
/**
 * Cores do Início a partir do chão da casa: a página continua o piso (um tom mais fundo, com texto
 * branco legível) e os cartões ficam num tom ainda mais escuro da mesma cor.
 */
export function floorPalette(floor: string) {
  return tonePalette(FLOOR_TONE[floor] ?? FLOOR_TONE['f-madeira']);
}
/**
 * A página do Início é a própria cor do chão, lisa (sem degradê). Os cartões ficam num tom mais
 * fundo da mesma cor (com texto branco legível) e o texto solto na página escolhe claro ou escuro.
 */
export function tonePalette(tone: string) {
  let t = 0.12;
  while (t < 0.6 && 1.05 / (lum(shade(tone, t)) + 0.05) < 3.1) t += 0.04;
  // texto solto na página: o que contrastar mais com o chão (branco ou um tom bem escuro da mesma cor)
  const darkInk = shade(tone, 0.8);
  const ink = 1.05 / (lum(tone) + 0.05) >= (lum(tone) + 0.05) / (lum(darkInk) + 0.05) ? '#FFFFFF' : darkInk;
  return { tone, page: tone, card: shade(tone, t + 0.06), deep: shade(tone, t + 0.16), dark: shade(tone, 0.72), ink, soft: deepen(tone, 0.06), soft2: deepen(tone, 0.11) };
}

/** Ícone do piso na loja: o mesmo tom liso do chão da casa (sem estampa). */
export const FLOOR_CSS: Record<string, string> = FLOOR_TONE;
