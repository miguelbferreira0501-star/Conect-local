// Configuração do jogo do Lumbi: níveis, XP, limites, arenas, raridades e baús.
// Tudo aqui é editável (o painel de administração grava uma versão nova no servidor).
// O app e o servidor usam as mesmas regras.

export type Rarity = 'comum' | 'incomum' | 'raro' | 'epico' | 'lendario';
export const RARITY_ORDER: Rarity[] = ['comum', 'incomum', 'raro', 'epico', 'lendario'];
export const rarityRank = (r: Rarity) => RARITY_ORDER.indexOf(r);

export type ChestId = 'madeira' | 'prata' | 'ouro' | 'magico' | 'lendario';
export const CHEST_ORDER: ChestId[] = ['madeira', 'prata', 'ouro', 'magico', 'lendario'];

export type TaskCat = 'fitness' | 'autocuidado' | 'habitos' | 'emocional';

export interface ArenaDef {
  n: number;
  /** Nível em que a arena abre. */
  level: number;
  id: string;
  name: string;
  desc: string;
  /** Lugar do Mundo ligado a esta arena (aventuras). */
  place?: string;
  /** Cores do cenário (céu e chão) para mapas e prévias. */
  colors: [string, string];
  reward: { coins: number; chest?: ChestId; items?: string[] };
}

/** Coleção do álbum: juntar todas as peças dá um prêmio (uma vez). */
export interface CollectionDef {
  id: string;
  name: string;
  desc: string;
  /** Desenho do selo da coleção (chave de ilustração ou emoji). */
  art: string;
  items: string[];
  reward: { coins: number; xp: number };
}

/** Degrau da trilha da temporada (grátis): abre com dias ativos no mês. */
export interface SeasonTier {
  days: number;
  coins?: number;
  xp?: number;
  fragments?: number;
  chest?: ChestId;
}

export interface ChestDef {
  name: string;
  price: number;
  /** Chance de cada raridade, em %. Soma 100. */
  odds: Record<Rarity, number>;
}

export interface GameConfig {
  version: number;
  levels: {
    /** XP para passar do nível 1 para o 2, do 2 para o 3… (o resto cresce pelo `growth`). */
    first: number[];
    growth: number;
  };
  /** Prêmio por subir de nível (lumis = base + porNivel × nível). */
  levelUp: { base: number; perLevel: number };
  task: {
    /** XP e lumis por energia da missão (1 leve, 2 normal, 3 puxada). */
    xp: [number, number, number];
    coins: [number, number, number];
    /** XP próprio de algumas missões da biblioteca. */
    xpById: Record<string, number>;
  };
  small: Record<'cuidado' | 'diario' | 'pote' | 'humor' | 'bemestar', { xp: number; coins: number }>;
  quest: Record<'dia' | 'semana' | 'mes', { xp: number; coins: number }>;
  achievementXp: number;
  /** Lumis que aparecem no caminho: viagem do dia, tesouros, passeios e o presente do dia. */
  extra: {
    /** Viagem do dia: sempre um valor entre os dois. */
    trek: [number, number];
    /** Dois dias por semana o Lumbi acha um tesouro na viagem (soma com o de cima). */
    treasure: [number, number];
    /** Presente do dia, na Vendinha. */
    gift: [number, number];
    /** Saquinho que ele acha de vez em quando num passeio (mais ou menos 1 a cada 4). */
    bag: number;
  };
  caps: {
    /** Teto do dia para a rotina (missões, cuidados, diário, humor, bem-estar). */
    day: { xp: number; coins: number };
    /** Quantas missões contam por dia. */
    tasks: number;
    /** Teto de XP por categoria de missão no dia (movimento tem teto para não incentivar exagero). */
    category: Record<TaskCat, number>;
    /** Teto de XP de aventuras no dia. */
    adventureXp: number;
  };
  arenas: ArenaDef[];
  collections: CollectionDef[];
  /** Trilha grátis da temporada do mês. */
  season: { tiers: SeasonTier[] };
  /** Prêmio de cada pessoa quando a turma completa o dia. */
  team: { coins: number; xp: number };
  rarities: Record<Rarity, { label: string; color: string; fragments: number; craft: number }>;
  chests: Record<ChestId, ChestDef>;
  pity: {
    /** Depois de tantos baús seguidos sem item raro ou melhor, o próximo garante raro ou melhor. */
    rareAfter: number;
    /** A partir de quantos baús sem raro a chance de raro começa a subir. */
    softFrom: number;
    /** Quanto a chance de raro sobe a cada baú (em pontos percentuais). */
    softStep: number;
    /** Depois de tantos baús sem lendário, o próximo garante lendário. */
    legendaryAfter: number;
  };
}

export const DEFAULT_GAME: GameConfig = {
  version: 1,
  levels: { first: [100, 150, 220, 300, 450, 700, 1000, 1450, 2000, 2700, 3500], growth: 1.1 },
  levelUp: { base: 40, perLevel: 10 },
  // Subir de nível é difícil de propósito (cerca de 4 vezes mais lento que a primeira versão):
  // pouco XP por ação e um teto baixo por dia, para ninguém correr fazendo coisa demais.
  // Já os lumis são generosos: quem faz 3 missões num dia compra uma roupinha em poucos dias.
  task: {
    xp: [1, 2, 3],
    coins: [5, 8, 12],
    xpById: { alongar: 2, caminhada: 3, mobilidade: 2, yoga: 2, meditar: 2, aterrar: 2 },
  },
  small: {
    cuidado: { xp: 1, coins: 2 },
    diario: { xp: 2, coins: 5 },
    pote: { xp: 1, coins: 4 },
    humor: { xp: 1, coins: 3 },
    bemestar: { xp: 1, coins: 4 },
  },
  quest: { dia: { xp: 5, coins: 10 }, semana: { xp: 12, coins: 50 }, mes: { xp: 25, coins: 200 } },
  achievementXp: 10,
  extra: { trek: [25, 45], treasure: [80, 150], gift: [10, 25], bag: 50 },
  caps: {
    day: { xp: 25, coins: 90 },
    tasks: 12,
    category: { fitness: 12, autocuidado: 10, habitos: 10, emocional: 10 },
    adventureXp: 15,
  },
  arenas: [
    { n: 1, level: 1, id: 'casinha', name: 'Casinha Inicial', desc: 'Uma casinha com jardim, macieira e cerquinha branca. Onde tudo começa.', place: 'parque', colors: ['#CFEFFF', '#9BD88A'], reward: { coins: 0 } },
    { n: 2, level: 2, id: 'jardim', name: 'Jardim Encantado', desc: 'Uma estufa de vidro cheia de plantas, com balanço e arco de rosas.', place: 'jardim', colors: ['#D9F5C9', '#7FCB8E'], reward: { coins: 40, chest: 'madeira' } },
    { n: 3, level: 3, id: 'vila', name: 'Vila Aconchegante', desc: 'A padaria da esquina, a torre do relógio e a praça de pedra.', place: 'cafeteria', colors: ['#FCE8D2', '#C9A27A'], reward: { coins: 50, chest: 'madeira' } },
    { n: 4, level: 4, id: 'floresta', name: 'Refúgio na Floresta', desc: 'Uma casa na árvore, com ponte de corda e um riacho calmo.', place: 'floresta', colors: ['#CFEBD2', '#4F9A63'], reward: { coins: 60, chest: 'prata' } },
    { n: 5, level: 5, id: 'tropical', name: 'Paraíso Tropical', desc: 'Um bangalô de palha na beira do mar, com quiosque e pranchas.', place: 'praia', colors: ['#BFEAFF', '#FFE2A3'], reward: { coins: 80, chest: 'prata' } },
    { n: 6, level: 6, id: 'neve', name: 'Montanhas Nevadas', desc: 'Um chalé de madeira na montanha, com teleférico e boneco de neve.', place: 'vila-inverno', colors: ['#E3EEFF', '#FFFFFF'], reward: { coins: 90, chest: 'prata' } },
    { n: 7, level: 7, id: 'cidade', name: 'Cidade Moderna', desc: 'Um prédio com café embaixo e o bonde passando na porta.', place: 'cidade', colors: ['#C9D6F2', '#8E9BB8'], reward: { coins: 100, chest: 'ouro' } },
    { n: 8, level: 8, id: 'mar', name: 'Fundo do Mar', desc: 'Um submarino que virou casa, entre corais e ruínas antigas.', colors: ['#7FD3E8', '#2F7FB8'], reward: { coins: 120, chest: 'ouro' } },
    { n: 9, level: 9, id: 'sonhos', name: 'Reino dos Sonhos', desc: 'Um carrossel nas nuvens, com balões e arco-íris.', colors: ['#F2D9FF', '#FFC9E8'], reward: { coins: 140, chest: 'ouro' } },
    { n: 10, level: 10, id: 'castelo', name: 'Castelo Encantado', desc: 'Um castelo só seu, com ponte levadiça e tenda de festa.', place: 'castelo', colors: ['#E9DDFF', '#A98DDF'], reward: { coins: 160, chest: 'magico' } },
    { n: 11, level: 11, id: 'espaco', name: 'Estação Espacial', desc: 'Uma base entre planetas, com estufa de vidro e foguete na torre.', place: 'espaco', colors: ['#2A2F6B', '#6B4FA8'], reward: { coins: 180, chest: 'magico' } },
    { n: 12, level: 12, id: 'celeste', name: 'Ilha Celestial', desc: 'Um templo dourado acima das nuvens, com ilhas flutuantes. O topo da jornada.', colors: ['#FFF3C9', '#BFE6FF'], reward: { coins: 250, chest: 'lendario' } },
  ],
  collections: [
    { id: 'praia', name: 'Verão na praia', desc: 'Sol, areia e água fresquinha.', art: '🏖️', items: ['n-balde-amarelo', 'n-listrada-azul', 'n-bola-azul', 'n-planta-alta-amarelo', 'c-aquario-branco', 'p-praia', 'f-areia'], reward: { coins: 120, xp: 10 } },
    { id: 'inverno', name: 'Inverno quentinho', desc: 'Tudo para um dia frio debaixo da coberta.', art: '❄️', items: ['n-gorro-azul', 'n-cachecol-vermelho', 'n-moletom-azul', 'n-pijama-azul', 'c-lareira-tijolo', 'f-carpete'], reward: { coins: 100, xp: 10 } },
    { id: 'estrelas', name: 'Céu estrelado', desc: 'Para quem gosta de olhar para o alto.', art: '⭐', items: ['n-estrela', 'fx-estrelas', 'n-estrelinhas-amarelo', 'n-estrelinhas-branco', 'n-luminaria-branco', 'p-ceu', 'n-cama-azul'], reward: { coins: 160, xp: 12 } },
    { id: 'realeza', name: 'Realeza', desc: 'Laço no pescoço, brilho e muita pose.', art: '👑', items: ['n-colete-azul', 'n-boina-vermelha', 'n-redondo-dourado', 'n-gravata-preta', 'n-colete-preto', 'c-espelho-dourado', 'espelho'], reward: { coins: 250, xp: 15 } },
    { id: 'jardim', name: 'Jardim florido', desc: 'Flores por todo lado.', art: '🌷', items: ['chapeu-palha', 'n-vestido-amarelo', 'n-jardineira-rosa', 'fx-flores', 'flores', 'c-vaso-flores-vidro', 'n-planta-rosa', 'p-girassois', 'f-grama'], reward: { coins: 140, xp: 12 } },
    { id: 'arte', name: 'Música e arte', desc: 'Um cantinho para criar e tocar.', art: '🎸', items: ['n-boina-preta', 'fx-notas', 'c-piano-branco', 'piano', 'n-relogio-coral', 'c-galeria-madeira', 'n-quadro-rosa'], reward: { coins: 220, xp: 15 } },
    { id: 'fofura', name: 'Fofura total', desc: 'Orelhinhas, laços e corações.', art: '💗', items: ['n-laco-rosa', 'n-urso', 'n-sueter-coracao-lilas', 'ursinho', 'c-ursinho-rosa', 'p-coracoes', 'fx-coracoes'], reward: { coins: 150, xp: 12 } },
    { id: 'aventura', name: 'Aventureiro', desc: 'Mochila nas costas e mapa na mão.', art: '🗺️', items: ['n-bandana-vermelha', 'n-luminaria-amarelo', 'n-quadro-madeira', 'n-casinha-madeira', 'c-planta-pendurada-terracota', 'n-bau-azul', 'n-bone-vermelho'], reward: { coins: 160, xp: 12 } },
    { id: 'festa', name: 'Dia de festa', desc: 'Balões, bolo e muita alegria.', art: '🎈', items: ['n-festa-rosa', 'c-pendente-rosa', 'c-fogao-rosa', 'n-tigelas-rosa', 'c-caixa-papelao', 'n-relogio-amarelo', 'fx-brilhos'], reward: { coins: 100, xp: 10 } },
    { id: 'brincadeiras', name: 'Hora de brincar', desc: 'Do novelo ao fliperama.', art: '🎮', items: ['bola', 'c-cesto-rosa', 'n-bola-vermelho', 'n-bola-amarelo', 'c-torre-rosa', 'c-rack-tv-branco', 'c-torre-azul'], reward: { coins: 180, xp: 12 } },
  ],
  team: { coins: 10, xp: 3 },
  season: {
    tiers: [
      { days: 1, coins: 10 },
      { days: 2, fragments: 15 },
      { days: 4, coins: 20 },
      { days: 6, chest: 'madeira' },
      { days: 8, coins: 30 },
      { days: 10, fragments: 30 },
      { days: 13, coins: 40 },
      { days: 16, chest: 'madeira' },
      { days: 18, fragments: 50 },
      { days: 20, coins: 120, xp: 30, chest: 'prata' },
    ],
  },
  rarities: {
    comum: { label: 'Comum', color: '#9AA6B5', fragments: 5, craft: 25 },
    incomum: { label: 'Incomum', color: '#4CB86A', fragments: 12, craft: 60 },
    raro: { label: 'Raro', color: '#3D8BEB', fragments: 30, craft: 150 },
    epico: { label: 'Épico', color: '#9A5BE8', fragments: 75, craft: 375 },
    lendario: { label: 'Lendário', color: '#F2A516', fragments: 200, craft: 1000 },
  },
  chests: {
    madeira: { name: 'Baú de Madeira', price: 100, odds: { comum: 72, incomum: 23, raro: 5, epico: 0, lendario: 0 } },
    prata: { name: 'Baú de Prata', price: 300, odds: { comum: 40, incomum: 42, raro: 15, epico: 3, lendario: 0 } },
    ouro: { name: 'Baú de Ouro', price: 700, odds: { comum: 0, incomum: 50, raro: 38, epico: 10, lendario: 2 } },
    magico: { name: 'Baú Mágico', price: 1500, odds: { comum: 0, incomum: 0, raro: 60, epico: 33, lendario: 7 } },
    lendario: { name: 'Baú Lendário', price: 3000, odds: { comum: 0, incomum: 0, raro: 0, epico: 50, lendario: 50 } },
  },
  pity: { rareAfter: 8, softFrom: 5, softStep: 6, legendaryAfter: 40 },
};
