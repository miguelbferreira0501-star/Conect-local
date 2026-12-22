// A casa de cada arena: parede, piso e os móveis já arrumados (kit novo + os exclusivos da arena).
// x e y em % do cômodo; y é onde a peça toca o chão (ou a parede, para as que ficam penduradas).
import type { House } from '../types';
import { STYLES } from './items';

type Spot = { itemId: string; x: number; y: number };

export const ARENA_HOME: Record<number, { wallpaper: string; floor: string; items: Spot[] }> = {
  // Casinha Inicial: quartinho aconchegante
  1: {
    // quarto cheio de vida e arrumadinho (como os quartos ilustrados dos apps de bichinho): parede rosinha
    // listrada e chão lilás; na parede, a porta azul e a parede de quadrinhos em cima da cômoda; no fundo, a
    // planta alta, o criado-mudo com abajur embaixo da janela, a cômoda, o cabideiro com os casaquinhos e o guarda-roupa; na frente, o
    // sofá com almofadas, o tapete estampado embaixo do Lumbi, a mesinha com vela, o pufe e a caminha
    wallpaper: 'p-rosinha',
    floor: 'f-pervinca',
    items: [
      { itemId: 'n-tapete-ret-rosa', x: 50, y: 93 },
      { itemId: 'c-porta-azul', x: 16, y: 61 },
      { itemId: 'c-galeria-vermelha', x: 58, y: 41 },
      { itemId: 'n-planta-alta-terracota', x: 19, y: 66 },
      { itemId: 'n-criado-rosa', x: 33.5, y: 65 },
      { itemId: 'n-comoda-branco', x: 57, y: 65 },
      { itemId: 'c-cabideiro-rosa', x: 72, y: 66 },
      { itemId: 'n-guarda-roupa-madeira', x: 86, y: 66 },
      { itemId: 'n-sofa-lilas', x: 25, y: 86 },
      { itemId: 'c-mesa-centro-madeira', x: 26, y: 97 },
      { itemId: 'n-mesa-rosa', x: 79, y: 82 },
      { itemId: 'c-pufe-salvia', x: 68, y: 92 },
      { itemId: 'n-caminha-rosa', x: 90, y: 96 },
      { itemId: 'n-bola-amarelo', x: 60, y: 97 },
    ],
  },
  // Jardim: cantinho verde com casinha e flores
  2: {
    wallpaper: 'p-jardim',
    floor: 'f-musgo',
    items: [
      { itemId: 'k-tapete-verde', x: 50, y: 95 },
      { itemId: 'k-casinha-verde', x: 22, y: 72 },
      { itemId: 'k-vaso-flores-rosa', x: 46, y: 69 },
      { itemId: 'k-planta-grande-branca', x: 88, y: 71 },
      { itemId: 'casa-passaro', x: 80, y: 44 },
      { itemId: 'k-planta-pendurada-terracota', x: 9, y: 28 },
      { itemId: 'banco-galho', x: 68, y: 86 },
      { itemId: 'k-cesto-rosa', x: 12, y: 97 },
    ],
  },
  // Vila: cafeteria
  3: {
    wallpaper: 'p-vila',
    floor: 'f-tacos',
    items: [
      { itemId: 'k-tapete-retangulo-vermelho', x: 50, y: 97 },
      { itemId: 'balcao-cafe', x: 22, y: 72 },
      { itemId: 'k-prateleira-madeira', x: 19, y: 38 },
      { itemId: 'k-relogio-madeira', x: 86, y: 40 },
      { itemId: 'k-mesa-jantar-vermelha', x: 70, y: 82 },
      { itemId: 'k-planta-grande-terracota', x: 92, y: 71 },
      { itemId: 'lampiao', x: 8, y: 96 },
    ],
  },
  // Floresta: quarto de toquinha
  4: {
    wallpaper: 'p-floresta',
    floor: 'f-folhas',
    items: [
      { itemId: 'k-tapete-verde', x: 50, y: 95 },
      { itemId: 'cama-tronco', x: 25, y: 73 },
      { itemId: 'k-quadro-madeira', x: 16, y: 40 },
      { itemId: 'k-torre-verde', x: 64, y: 71 },
      { itemId: 'luminaria-cogumelo', x: 86, y: 73 },
      { itemId: 'k-planta-pendurada-terracota', x: 92, y: 28 },
      { itemId: 'k-cesto-rosa', x: 86, y: 97 },
      { itemId: 'k-ursinho-caramelo', x: 11, y: 97 },
    ],
  },
  // Praia tropical
  5: {
    wallpaper: 'p-tropical',
    floor: 'f-areia',
    items: [
      { itemId: 'tapete-tropical', x: 50, y: 96 },
      { itemId: 'k-prateleira-branca', x: 18, y: 38 },
      { itemId: 'k-quadro-dourado', x: 85, y: 38 },
      { itemId: 'guarda-sol', x: 20, y: 80 },
      { itemId: 'k-planta-grande-branca', x: 66, y: 70 },
      { itemId: 'cadeira-praia', x: 82, y: 86 },
      { itemId: 'k-vaso-flores-amarelo', x: 44, y: 69 },
      { itemId: 'k-pufe-rosa', x: 12, y: 97 },
    ],
  },
  // Chalé na neve
  6: {
    wallpaper: 'p-chale',
    floor: 'f-chale',
    items: [
      { itemId: 'tapete-neve', x: 50, y: 96 },
      { itemId: 'lareira', x: 22, y: 72 },
      { itemId: 'k-quadro-madeira', x: 22, y: 30 },
      { itemId: 'k-estante-madeira', x: 86, y: 68 },
      { itemId: 'k-relogio-madeira', x: 66, y: 44 },
      { itemId: 'k-poltrona-vermelha', x: 70, y: 86 },
      { itemId: 'k-cesto-rosa', x: 38, y: 88 },
      { itemId: 'k-ursinho-branco', x: 10, y: 97 },
    ],
  },
  // Cidade: sala moderna
  7: {
    wallpaper: 'p-cidade',
    floor: 'f-concreto',
    items: [
      { itemId: 'k-tapete-retangulo-azul', x: 50, y: 97 },
      { itemId: 'k-sofa-azul', x: 27, y: 71 },
      { itemId: 'k-quadro-rosa', x: 20, y: 40 },
      { itemId: 'k-rack-tv-branco', x: 78, y: 70 },
      { itemId: 'k-mesa-centro-branco', x: 34, y: 88 },
      { itemId: 'poltrona-moderna', x: 66, y: 92 },
      { itemId: 'luminaria-neon', x: 93, y: 94 },
      { itemId: 'k-planta-grande-azul', x: 7, y: 84 },
    ],
  },
  // Fundo do mar
  8: {
    wallpaper: 'p-mar',
    floor: 'f-areia-mar',
    items: [
      { itemId: 'k-tapete-azul', x: 50, y: 95 },
      { itemId: 'cama-concha', x: 25, y: 73 },
      { itemId: 'k-quadro-dourado', x: 17, y: 38 },
      { itemId: 'k-prateleira-branca', x: 84, y: 40 },
      { itemId: 'k-vaso-flores-azul', x: 54, y: 69 },
      { itemId: 'coral', x: 86, y: 75 },
      { itemId: 'k-bau-azul', x: 72, y: 92 },
      { itemId: 'k-cesto-rosa', x: 10, y: 97 },
    ],
  },
  // Mundo dos sonhos
  9: {
    wallpaper: 'p-sonhos',
    floor: 'f-algodao',
    items: [
      { itemId: 'k-tapete-coracao-rosa', x: 50, y: 95 },
      { itemId: 'cama-nuvem', x: 25, y: 73 },
      { itemId: 'k-quadro-coracao-rosa', x: 18, y: 38 },
      { itemId: 'k-penteadeira-lilas', x: 80, y: 69 },
      { itemId: 'luminaria-lua', x: 82, y: 40 },
      { itemId: 'k-pufe-rosa', x: 66, y: 90 },
      { itemId: 'k-ursinho-rosa', x: 11, y: 97 },
    ],
  },
  // Castelo
  10: {
    wallpaper: 'p-castelo',
    floor: 'f-real',
    items: [
      { itemId: 'tapete-vermelho', x: 50, y: 97 },
      { itemId: 'trono', x: 22, y: 73 },
      { itemId: 'k-quadro-dourado', x: 20, y: 34 },
      { itemId: 'k-espelho-dourado', x: 64, y: 69 },
      { itemId: 'k-guarda-roupa-lilas', x: 84, y: 68 },
      { itemId: 'k-bau-madeira', x: 72, y: 92 },
      { itemId: 'k-luminaria-amarela', x: 8, y: 92 },
    ],
  },
  // Espaço
  11: {
    wallpaper: 'p-espaco',
    floor: 'f-metal',
    items: [
      { itemId: 'k-tapete-lilas', x: 50, y: 95 },
      { itemId: 'cama-estrelas', x: 25, y: 73 },
      { itemId: 'mobile-planetas', x: 84, y: 30 },
      { itemId: 'k-rack-tv-azul', x: 76, y: 71 },
      { itemId: 'k-pufe-azul', x: 50, y: 88 },
      { itemId: 'luminaria-estrelas', x: 92, y: 95 },
      { itemId: 'k-ursinho-branco', x: 10, y: 97 },
    ],
  },
  // Céu celeste
  12: {
    wallpaper: 'p-celeste',
    floor: 'f-ouro',
    items: [
      { itemId: 'k-tapete-amarelo', x: 50, y: 95 },
      { itemId: 'portal-celeste', x: 21, y: 73 },
      { itemId: 'k-quadro-coracao-dourado', x: 84, y: 36 },
      { itemId: 'k-planta-grande-branca', x: 62, y: 69 },
      { itemId: 'k-espelho-dourado', x: 92, y: 70 },
      { itemId: 'fonte-celeste', x: 80, y: 88 },
      { itemId: 'k-vaso-flores-amarelo', x: 36, y: 92 },
    ],
  },
};

/** Móveis das casas das arenas: só a coleção nova, montados a partir dos quartos prontos (com as cores de cada lugar).
 *  A parede e o piso continuam os da arena. */
const fromSet = (id: string, swap: Record<string, string> = {}, extra: Spot[] = []): Spot[] => [
  ...(STYLES.find((st) => st.id === id)?.items ?? []).map((it) => ({ itemId: swap[it.itemId] ?? it.itemId, x: it.x, y: it.y })),
  ...extra,
];
const NEW_ARENA_ITEMS: Record<number, Spot[]> = {
  2: fromSet('sala-menta', {}, [{ itemId: 'c-planta-pendurada-terracota', x: 88, y: 28 }]),
  3: fromSet('cozinha-docinha'),
  4: fromSet('cantinho-leitura', { 'n-tapete-amarelo': 'n-tapete-ret-verde', 'n-caminha-amarelo': 'n-caminha-azul' }),
  5: fromSet('sala-menta', { 'n-sofa-verde': 'n-sofa-coral', 'n-tapete-ret-verde': 'n-tapete-ret-coral', 'c-porta-verde': 'c-porta-azul', 'c-pendente-salvia': 'c-pendente-rosa', 'c-lareira-branca': 'c-aquario-branco' }),
  6: fromSet('sala-menta', { 'n-sofa-verde': 'n-sofa-lilas', 'c-lareira-branca': 'c-lareira-tijolo', 'n-tapete-ret-verde': 'n-tapete-ret-rosa', 'c-porta-verde': 'c-porta-madeira' }),
  7: fromSet('quarto-lavanda', { 'n-tapete-lilas': 'n-tapete-ret-azul', 'c-pufe-lilas': 'c-pufe-azul', 'n-caminha-lilas': 'n-caminha-azul', 'c-arandela-lilas': 'c-arandela-madeira', 'n-poltrona-lilas': 'n-poltrona-verde' }),
  8: fromSet('banheiro-azul'),
  9: fromSet('quarto-lavanda'),
  10: fromSet('quarto-princesa'),
  11: fromSet('quarto-lavanda', { 'n-poltrona-lilas': 'n-poltrona-amarelo', 'n-tapete-lilas': 'n-tapete-amarelo' }, [{ itemId: 'n-estrelinhas-amarelo', x: 46, y: 22 }]),
  12: fromSet('cantinho-leitura'),
};
for (const [n, items] of Object.entries(NEW_ARENA_ITEMS)) ARENA_HOME[+n] = { ...ARENA_HOME[+n], items };

/** Casa na Lua (fora das arenas: comprada com 5.000 lumis). */
export const MOON_N = 13;
export const MOON_PRICE = 5000;
export const MOON_ITEMS = [
  'p-lua',
  'f-lua',
  'foguete-hami',
  'bandeira-lua',
  'cama-cratera',
  'mobile-planetas',
  'luminaria-lua',
  'lua-cama',
  'lua-poltrona',
  'lua-mesa',
  'lua-luminaria',
  'lua-estante',
  'lua-tapete',
  'lua-banheira',
  'lua-planta',
  'lua-telescopio',
  'lua-quadro',
];
// Base lunar: paredes de painéis com rebites, janela redonda para a Terra e móveis lunares juntinhos em volta do Lumbi.
ARENA_HOME[MOON_N] = {
  wallpaper: 'p-lua',
  floor: 'f-lua',
  items: [
    { itemId: 'lua-tapete', x: 50, y: 94 },
    { itemId: 'lua-cama', x: 35, y: 71 },
    { itemId: 'lua-luminaria', x: 49.5, y: 66 },
    { itemId: 'lua-estante', x: 59, y: 66 },
    { itemId: 'lua-poltrona', x: 68.5, y: 70 },
    { itemId: 'lua-quadro', x: 30, y: 34 },
    { itemId: 'lua-telescopio', x: 77, y: 74 },
    { itemId: 'lua-banheira', x: 31, y: 92 },
    { itemId: 'lua-planta', x: 41.5, y: 97 },
    { itemId: 'lua-mesa', x: 22, y: 80 },
  ],
};

export function arenaHouse(n: number): House {
  const h = ARENA_HOME[n] ?? ARENA_HOME[1];
  return { wallpaper: h.wallpaper, floor: h.floor, items: h.items.map((it, i) => ({ uid: `arena${n}-${i}`, itemId: it.itemId, x: it.x, y: it.y, z: i + 1 })) };
}

/** Como as casas vinham antes da reforma (para atualizar só as que ninguém mexeu). */
const OLD_ARENA_ITEMS: Record<number, string[]> = {
  1: [],
  2: ['banco-galho', 'casa-passaro'],
  3: ['balcao-cafe', 'lampiao'],
  4: ['cama-tronco', 'luminaria-cogumelo'],
  5: ['tapete-tropical', 'cadeira-praia', 'guarda-sol'],
  6: ['tapete-neve', 'lareira'],
  7: ['poltrona-moderna', 'luminaria-neon'],
  8: ['cama-concha', 'coral'],
  9: ['cama-nuvem', 'luminaria-lua'],
  10: ['tapete-vermelho', 'trono'],
  11: ['cama-estrelas', 'luminaria-estrelas', 'mobile-planetas'],
  12: ['portal-celeste', 'fonte-celeste'],
  // a casa lunar de antes (céu estrelado e poucos enfeites) vira a base lunar com móveis
  13: ['cama-cratera', 'foguete-hami', 'bandeira-lua', 'mobile-planetas', 'luminaria-lua'],
};
/** Onde os móveis da casa inicial ficavam antes (espalhados pelas pontas). */
const OLD_STARTER_POS: Record<string, [number, number]> = {
  'k-tapete-rosa': [50, 95],
  'k-cama-rosa': [25, 71],
  'k-criado-branco': [50.5, 68],
  'k-planta-grande-terracota': [63, 72],
  'k-guarda-roupa-rosa': [82, 68],
  'k-relogio-madeira': [17, 40],
  'k-rodinha-azul': [85, 93],
  'k-banheira-madeira': [68, 90],
  'k-ursinho-caramelo': [10, 97],
};
/** Onde os móveis da casa inicial ficavam até agora (juntinhos, mas um entrando no outro, e com a rodinha). */
const PREV_STARTER_POS: Record<string, [number, number]> = {
  'k-tapete-rosa': [50, 94],
  'k-cama-rosa': [35, 71],
  'k-criado-branco': [49, 64],
  'k-planta-grande-terracota': [58.5, 66],
  'k-guarda-roupa-rosa': [68, 66],
  'k-relogio-madeira': [30, 36],
  'k-banheira-madeira': [31, 92],
  'k-ursinho-caramelo': [41, 97],
};
/** Onde os móveis da casa inicial ficavam até a reforma de 17/12 (no fundo, mas apertados, e a banheira na frente). */
const PREV2_STARTER_POS: Record<string, [number, number]> = {
  'k-tapete-rosa': [50, 94],
  'k-cama-rosa': [30, 70],
  'k-criado-branco': [46.5, 66],
  'k-planta-grande-terracota': [58, 66],
  'k-guarda-roupa-rosa': [74, 66],
  'k-relogio-madeira': [25, 36],
  'k-banheira-madeira': [26.5, 93],
  'k-ursinho-caramelo': [74, 96],
};
/** Rodinha de exercício é coisa de hamster: saiu do jogo (das casas, da loja e das coleções). */
export const isWheel = (itemId: string) => itemId === 'rodinha' || itemId === 'lua-rodinha' || itemId.startsWith('k-rodinha-');
/** A casa inicial antes de ganhar a banheira. */
const STARTER_BEFORE_TUB = ['k-tapete-rosa', 'k-cama-rosa', 'k-criado-branco', 'k-planta-grande-terracota', 'k-guarda-roupa-rosa', 'k-relogio-madeira', 'k-ursinho-caramelo'];
/** A casinha inicial de antes (caminha e plantinha; a rodinha que vinha junto já saiu). */
const OLD_STARTER = ['caminha', 'planta'];

/** A casinha inicial da coleção nova de antes da casa decorada (8 peças, parede azul e chão turquesa). */
const N_STARTER = ['n-tapete-amarelo', 'n-comoda-menta', 'n-planta-alta-branco', 'n-guarda-roupa-rosa', 'n-relogio-amarelo', 'n-caminha-rosa', 'n-banheira-branco', 'n-bola-vermelho'];

/** A casinha inicial da coleção antiga (móveis de antes da coleção nova). */
const KIT_STARTER = ['k-tapete-rosa', 'k-cama-rosa', 'k-criado-branco', 'k-planta-grande-terracota', 'k-guarda-roupa-rosa', 'k-relogio-madeira', 'k-banheira-madeira', 'k-ursinho-caramelo'];

const same = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join() === [...b].sort().join();

/** Onde os móveis das coleções temáticas ficavam antes (alguns saíam da tela ou cobriam a janela). */
const OLD_THEME_POS: Record<string, [number, number]> = {
  'k-inv-tapete-urso': [50, 94],
  'k-inv-cama-pinguim': [25, 72],
  'k-inv-banheira': [75, 72],
  'k-inv-boneco-neve': [92, 90],
  'k-inv-flocos': [26, 26],
  'k-praia-toalha': [50, 94],
  'k-praia-espreguicadeira': [27, 74],
  'k-praia-coqueiro': [86, 74],
  'k-praia-castelo': [66, 80],
  'k-praia-prancha': [8, 80],
  'k-jar-tapete-folha': [50, 94],
  'k-jar-cama-cogumelo': [25, 72],
  'k-jar-mesa-tronco': [70, 76],
  'k-jar-pufe-sapo': [88, 90],
  'k-jar-abajur-flor': [50, 70],
  'k-jar-guirlanda': [74, 24],
};
/** Peças de coleção ainda no lugar antigo de fábrica vão para o lugar novo (alinhado e dentro da tela). */
function realignThemes(h: House): House {
  if (!h.items.some((i) => OLD_THEME_POS[i.itemId]?.[0] === i.x && OLD_THEME_POS[i.itemId]?.[1] === i.y)) return h;
  const spots = new Map(STYLES.flatMap((st) => st.items.map((it) => [it.itemId, it] as const)));
  return {
    ...h,
    items: h.items.map((i) => {
      const o = OLD_THEME_POS[i.itemId];
      const n = spots.get(i.itemId);
      return o && n && o[0] === i.x && o[1] === i.y ? { ...i, x: n.x, y: n.y } : i;
    }),
  };
}

/** Casa ainda do jeito que veio (antes da reforma)? Então ganha a decoração nova da arena, com a parede e o piso de quem já escolheu. */
export function upgradeHouse(raw: House, n: number): House {
  const wheel = raw.items.some((i) => isWheel(i.itemId));
  const input = realignThemes(wheel ? { ...raw, items: raw.items.filter((i) => !isWheel(i.itemId)) } : raw);
  // A casinha inicial deixou de ser marrom: quem ainda está com a parede creme e o piso de madeira de fábrica ganha a casa verdinha.
  // A casinha inicial de fábrica (a marrom antiga e a verdinha) ganha a parede azul clarinha e o piso creme;
  // quem escolheu outra parede ou piso fica como está.
  const factory = (input.wallpaper === 'p-creme' && input.floor === 'f-madeira') || (input.wallpaper === 'p-menta' && input.floor === 'f-pistache');
  // A casa de fábrica (a marrom, a verdinha e a azul com chão turquesa) ganha o quarto rosinha com chão lilás.
  const blue = input.wallpaper === 'p-azulzinho' && (input.floor === 'f-azul' || input.floor === 'f-creme');
  const h = n === 1 && (factory || blue) ? { ...input, wallpaper: ARENA_HOME[1].wallpaper, floor: ARENA_HOME[1].floor } : input;
  const ids = h.items.map((i) => i.itemId);
  const old = OLD_ARENA_ITEMS[n] ?? [];
  // Casinha inicial ainda com os móveis da coleção antiga (sem nada a mais): ganha a coleção nova inteira.
  // As peças antigas continuam na Bolsa de quem tinha.
  if (n === 1 && (same(ids, KIT_STARTER) || same(ids, STARTER_BEFORE_TUB) || same(ids, N_STARTER))) return { ...h, items: arenaHouse(1).items };
  // Casa inicial com os móveis ainda no lugar de fábrica antigo: chegam mais perto do Lumbi.
  const at = (pos: Record<string, [number, number]>) => h.items.every((i) => pos[i.itemId]?.[0] === i.x && pos[i.itemId]?.[1] === i.y);
  if (n === 1 && h.items.length && (at(OLD_STARTER_POS) || at(PREV_STARTER_POS) || at(PREV2_STARTER_POS))) {
    const fresh = arenaHouse(1).items;
    return {
      ...h,
      items: h.items.map((i) => {
        const f = fresh.find((x) => x.itemId === i.itemId);
        return f ? { ...i, x: f.x, y: f.y } : i;
      }),
    };
  }
  // Casa inicial de antes da banheira (sem ninguém ter mexido): ganha a banheira de madeira.
  if (n === 1 && same(ids, STARTER_BEFORE_TUB) && !ids.includes('k-banheira-madeira')) {
    const tub = arenaHouse(1).items.find((i) => i.itemId === 'k-banheira-madeira')!;
    return { ...h, items: [...h.items, { ...tub, uid: 'arena1-banheira', z: h.items.length + 1 }] };
  }
  if (!(same(ids, old) || (n === 1 && same(ids, OLD_STARTER)))) return h;
  const fresh = arenaHouse(n);
  return { ...h, items: fresh.items };
}
