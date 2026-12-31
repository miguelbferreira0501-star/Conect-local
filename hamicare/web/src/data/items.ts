// Catálogo da loja. Roupas são desenhadas no próprio Lumbi (Hamster.tsx); móveis e decoração
// vão para a casa (Room.tsx); comidas são consumíveis.
import { CASA_EMOJI, casaKeyOf } from './casa';
import { formaDe, larguraDaChave } from './forma';
import type { Forma } from './planta';
import { montar, PLANTAS } from './quartos';
export type ItemKind = 'chapeu' | 'oculos' | 'roupa' | 'short' | 'calcado' | 'mao' | 'acessorio' | 'efeito' | 'movel' | 'decor' | 'brinquedo' | 'comida' | 'parede' | 'piso';
export type Season = 'natal' | 'junina' | 'halloween';

export interface Item {
  id: string;
  name: string;
  kind: ItemKind;
  price: number;
  emoji?: string;
  /** Móvel desenhado em SVG (Furniture.tsx) em vez de emoji. */
  svg?: string;
  /** Largura na casa, em % do cômodo. */
  size?: number;
  plus?: boolean;
  season?: Season;
  level?: number;
  /** Só vem de aventura: não está à venda. */
  souvenir?: boolean;
  /** Valor de referência (antes do multiplicador da loja): usado para a raridade nos baús. */
  basePrice?: number;
  /** Peça de uma coleção temática (inverno, praia, jardim). */
  theme?: 'inverno' | 'praia' | 'jardim' | 'assombrado' | 'amor' | 'neon' | 'doce';
  food?: { saciedade: number; felicidade: number };
  /** Desenho próprio (chave do conjunto de ilustrações) quando não há emoji. */
  art?: string;
  /** Exclusivo de arena: vem de presente ao abrir a arena (não está à venda). */
  arena?: number;
  /** Raridade definida à mão (se faltar, é estimada pelo preço). */
  rarity?: 'comum' | 'incomum' | 'raro' | 'epico' | 'lendario';
  /** Só sai do Baú Lendário (não está à venda nem pode ser presenteado). */
  chestOnly?: boolean;
  /** Peça desenhada no Lumbi: o modelo e as cores (as variações de cor usam o mesmo desenho). */
  base?: string;
  c1?: string;
  c2?: string;
  /** Itens de identidade (prateleira "Sou assim" no Armário). */
  tag?: 'identidade';
}

/** Preços da loja: tudo (menos comida) custa 3× o valor de referência, arredondado de 5 em 5. */
export const PRICE_X = 3;
const shopPrice = (kind: ItemKind, price: number) => (kind === 'comida' || price <= 0 ? price : Math.round((price * PRICE_X) / 5) * 5);
const W = (id: string, name: string, kind: ItemKind, price: number, extra: Partial<Item> = {}): Item => ({ id, name, kind, price: shopPrice(kind, price), basePrice: price, ...extra });

type Rar = NonNullable<Item['rarity']>;
/** Itens exclusivos de uma arena: não estão à venda (vêm de presente ao abrir a arena). */
function arenaItems(arena: number, rarity: Rar, list: [string, string, ItemKind, Partial<Item>][]): Item[] {
  return list.map(([id, name, kind, extra]) => W(id, name, kind, 0, { rarity, ...extra, arena, souvenir: true }));
}

/** Cores das variações. [cor principal, cor de detalhe, nome no masculino, nome no feminino] */
const COR: Record<string, [string, string, string, string]> = {
  rosa: ['#FF86AC', '#E2557F', 'rosa', 'rosa'],
  azul: ['#5B8DEF', '#3D6FD8', 'azul', 'azul'],
  verde: ['#5FBF77', '#3E9C55', 'verde', 'verde'],
  amarelo: ['#FFD34D', '#E8B020', 'amarelo', 'amarela'],
  roxo: ['#A57CF0', '#7E57D6', 'roxo', 'roxa'],
  laranja: ['#FF9A4D', '#E07A2E', 'laranja', 'laranja'],
  preto: ['#3A3440', '#24202A', 'preto', 'preta'],
  branco: ['#FFFFFF', '#DADAE2', 'branco', 'branca'],
  vermelho: ['#F0525F', '#C93A47', 'vermelho', 'vermelha'],
  menta: ['#6FD8C0', '#3FB8A0', 'menta', 'menta'],
  lilas: ['#D7C2FF', '#B399F0', 'lilás', 'lilás'],
  dourado: ['#F6C445', '#D99E1E', 'dourado', 'dourada'],
  jeans: ['#5E7FB8', '#3F5E94', 'jeans', 'jeans'],
};

/** Gera uma peça em várias cores. A primeira cor de `cores` pode reaproveitar um id antigo. */
function cores(base: string, nome: string, kind: ItemKind, price: number, lista: string[], opts: { fem?: boolean; extra?: Partial<Item>; plusCores?: string[] } = {}): Item[] {
  return lista.map((c) => {
    const [c1, c2, m, f] = COR[c];
    return W(`${base}-${c}`, `${nome} ${opts.fem ? f : m}`, kind, price, { base, c1, c2, ...(opts.plusCores?.includes(c) ? { plus: true } : {}), ...opts.extra });
  });
}

/** Móveis do kit novo (components/room/kit.tsx): cada cor é um item. [sufixo, nome da cor, cor principal, cor de detalhe] */
type Cor = [string, string, string, string];
function moveis(base: string, nome: string, kind: ItemKind, price: number, size: number, lista: Cor[], extra: Partial<Item> = {}): Item[] {
  return lista.map(([suf, cor, c1, c2]) => W(`k-${base}-${suf}`, cor ? `${nome} ${cor}` : nome, kind, price, { svg: `k-${base}`, size, c1, c2, ...extra }));
}
const BR: Cor = ['branco', 'branco', '#F7F3EE', '#FF9FC2'];
const MAD: Cor = ['madeira', 'de madeira', '#C98A5B', '#F7D9A8'];

/** Coleção nova de móveis (components/novo/moveis.tsx), feita do zero: cada cor é um item. [sufixo, nome da cor, cor principal, detalhe] */
function novos(base: string, nome: string, kind: ItemKind, price: number, size: number, lista: Cor[], extra: Partial<Item> = {}): Item[] {
  return lista.map(([suf, cor, c1, c2]) => W(`n-${base}-${suf}`, cor ? `${nome} ${cor}` : nome, kind, price, { svg: `n-${base}`, size, c1, c2, ...extra }));
}
const N_AZUL: Cor = ['azul', 'azul', '#7EC8E3', '#FFFFFF'];
const N_ROSA: Cor = ['rosa', 'rosa', '#F7A6B8', '#FFFFFF'];
const N_AMAR: Cor = ['amarelo', 'amarelo', '#F6C453', '#FFFFFF'];
const N_LILAS: Cor = ['lilas', 'lilás', '#A996EC', '#FFFFFF'];
const N_MENTA: Cor = ['menta', 'menta', '#8ED9C6', '#FFFFFF'];
const N_VERDE: Cor = ['verde', 'verde', '#7CCB8E', '#FFFFFF'];
const N_BRANCO: Cor = ['branco', 'branco', '#F6F3FA', '#F7A6B8'];
const N_MAD: Cor = ['madeira', 'de madeira', '#D59A63', '#FFE7C2'];
const N_CORAL: Cor = ['coral', 'coral', '#F28C74', '#FFFFFF'];
/** Coleção "Casa" (components/casa), feita do zero no estilo dos quartos ilustrados: cada cor é um item. */
function casa(base: string, nome: string, kind: ItemKind, price: number, lista: Cor[], extra: Partial<Item> = {}): Item[] {
  return lista.map(([suf, cor, c1, c2]) => W(`c-${base}-${suf}`, cor ? `${nome} ${cor}` : nome, kind, price, { svg: `c-${base}`, c1, c2, ...extra }));
}
const C_ROSA: Cor = ['rosa', 'rosa', '#F4A7BE', '#F7D27A'];
const C_AZUL: Cor = ['azul', 'azul', '#8FC7E6', '#FFFFFF'];
const C_SALVIA: Cor = ['salvia', 'verde-sálvia', '#A8D5A2', '#F4A7BE'];
const C_LILAS: Cor = ['lilas', 'lilás', '#C9B5EC', '#F7D27A'];
const C_CREME: Cor = ['creme', 'creme', '#F5E6CC', '#F4A7BE'];
const C_MAD: Cor = ['madeira', 'de madeira', '#D9A066', '#F4A7BE'];
const C_BRANCO: Cor = ['branco', 'branco', '#F7F3EE', '#F4A7BE'];
export const CASA_ITEMS: Item[] = [
  ...casa('penteadeira', 'Penteadeira', 'movel', 120, [C_ROSA, C_BRANCO, C_LILAS]),
  ...casa('janela', 'Janela com cortininha', 'decor', 80, [C_ROSA, C_AZUL, C_SALVIA, C_LILAS]),
  ...casa('cuco', 'Relógio cuco', 'decor', 60, [['madeira', 'de madeira', '#C98B57', '#FFD66B'], ['rosa', 'rosa', '#EE8FAE', '#FFD66B'], ['azul', 'azul', '#6FA8DC', '#F4A7BE']]),
  ...casa('pia', 'Bancada com pia', 'movel', 120, [['menta', 'menta', '#A8DCCB', '#FFFFFF'], C_CREME, C_ROSA, C_AZUL]),
  ...casa('arandela', 'Arandela de vela', 'decor', 30, [C_MAD, C_ROSA, C_LILAS]),
  ...casa('espelho', 'Espelho de pé', 'movel', 60, [['dourado', 'dourado', '#F2C46B', '#FFFFFF'], C_ROSA, C_MAD]),
  ...casa('pufe', 'Pufe', 'movel', 40, [C_ROSA, C_SALVIA, C_LILAS, C_AZUL]),
  ...casa('banquinho', 'Banquinho', 'movel', 25, [C_MAD, C_ROSA]),
  ...casa('mesa-centro', 'Mesinha de centro', 'movel', 60, [C_MAD, C_BRANCO, C_ROSA]),
  ...casa('escrivaninha', 'Escrivaninha', 'movel', 110, [C_BRANCO, C_MAD, C_ROSA]),
  ...casa('rack-tv', 'TV com rack', 'movel', 130, [C_MAD, C_BRANCO, C_SALVIA], { level: 2 }),
  ...casa('piano', 'Piano', 'movel', 180, [['preto', 'preto', '#4A3F55', '#F4A7BE'], C_BRANCO, C_MAD], { level: 3 }),
  ...casa('lareira', 'Lareira', 'movel', 160, [['tijolo', 'de tijolinho', '#E39A86', '#F4A7BE'], ['branca', 'branca', '#EDE6F0', '#8ED1E8'], ['rosa', 'rosa', '#F4B6C6', '#F7D27A']], { level: 2 }),
  ...casa('pendente', 'Luminária pendente', 'decor', 40, [['branca', 'branca', '#FFFFFF', '#FFFFFF'], C_ROSA, C_SALVIA]),
  ...casa('cabideiro', 'Cabideiro com casaquinho', 'movel', 55, [C_ROSA, C_AZUL, C_LILAS]),
  ...casa('vaso-flores', 'Vaso de tulipas', 'decor', 30, [['vidro', 'de vidro', '#CFE9F5', '#F49BB0'], ['branco', 'branco', '#FFFFFF', '#F7C65E'], C_ROSA]),
  ...casa('planta-pendurada', 'Planta pendurada', 'decor', 45, [['terracota', 'em vaso terracota', '#E9A27A', '#FFFFFF'], ['branca', 'em vaso branco', '#FFFFFF', '#FFFFFF'], ['rosa', 'em vaso rosa', '#F4A7BE', '#FFFFFF']]),
  ...casa('quadro-coracao', 'Quadro de coração', 'decor', 35, [['madeira', 'de madeira', '#D9A066', '#F49BB0'], ['rosa', 'rosa', '#F4A7BE', '#E9857A'], ['branco', 'branco', '#FFFFFF', '#F49BB0']]),
  ...casa('galeria', 'Parede de quadrinhos', 'decor', 90, [['madeira', 'de madeira', '#D9A066', '#F49BB0'], ['vermelha', 'vermelha', '#D9645A', '#F7C65E'], ['rosa', 'rosa', '#F4A7BE', '#8ED1E8'], ['branca', 'branca', '#FFFFFF', '#F49BB0']]),
  ...casa('porta', 'Porta', 'decor', 70, [C_MAD, ['azul', 'azul', '#4F79C9', '#F2C46B'], ['rosa', 'rosa', '#F4A7BE', '#FFFFFF'], ['verde', 'verde', '#8CC59A', '#F2C46B']]),
  ...casa('tapete-redondo', 'Tapete redondo', 'movel', 60, [C_ROSA, ['azul', 'azul', '#8FC7E6', '#F7D27A'], C_SALVIA]),
  ...casa('torre', 'Torre de brincar', 'brinquedo', 120, [C_ROSA, C_SALVIA, C_AZUL]),
  ...casa('ursinho', 'Ursinho de pelúcia', 'decor', 40, [['caramelo', 'caramelo', '#D9A066', '#F49BB0'], ['rosa', 'rosa', '#F4B6C6', '#8ED1E8'], ['branco', 'branco', '#F5EDE4', '#F49BB0']]),
  ...casa('cesto', 'Cesto de novelos', 'decor', 35, [['rosa', '', '#F4A7BE', '#8ED1E8']]),
  ...casa('caixa', 'Caixa de papelão com caneca', 'decor', 20, [['papelao', '', '#C9945C', '#FFFFFF']]),
  ...casa('geladeira', 'Geladeira retrô', 'movel', 120, [['menta', 'menta', '#A8DCCB', '#F4A7BE'], C_ROSA, C_CREME], { level: 2 }),
  ...casa('fogao', 'Fogão com panelinha', 'movel', 110, [C_CREME, ['menta', 'menta', '#A8DCCB', '#E9857A'], C_ROSA], { level: 2 }),
  ...casa('aquario', 'Aquário com peixinhos', 'movel', 150, [C_MAD, C_BRANCO, C_ROSA], { level: 3 }),
];
/** Peças dos quartos temáticos do Lumbi+ (components/casa/temas.tsx): uma cor cada, combinando com o quarto. */
const tema = (base: string, nome: string, kind: ItemKind, price: number, c1: string, c2: string, suf: string): Item => W(`c-${base}-${suf}`, nome, kind, price, { svg: `c-${base}`, c1, c2, plus: true });
/** Peças dos quartos temáticos (components/casa/temas2.tsx e temas3.tsx), para todo mundo. */
const peca = (base: string, nome: string, kind: ItemKind, price: number, c1: string, c2: string, suf: string): Item => W(`c-${base}-${suf}`, nome, kind, price, { svg: `c-${base}`, c1, c2 });
/** Coleções temáticas em 3/4 (components/casa/temas3d.tsx): Natal, futebol, arraiá, música, jogos, biblioteca, cozinha da roça, festa e plantas. */
export const COLECOES_ITEMS: Item[] = [
  // Natal
  ...casa('arvore-natal', 'Árvore de Natal', 'decor', 150, [['classica', 'clássica', '#3F8F63', '#D9485A'], ['dourada', 'com enfeites dourados', '#3F8F63', '#F2C14E'], ['rosa', 'rosa', '#F4A7BE', '#FFFFFF'], ['nevada', 'azul-gelo', '#A9D6D0', '#5AB0DE']]),
  ...casa('lareira-natal', 'Lareira de Natal', 'movel', 200, [['tijolo', 'de tijolinho', '#D9826B', '#D9485A'], ['branca', 'branca', '#F0E8EA', '#D9485A']]),
  ...casa('cama-natal', 'Cama bengala doce', 'movel', 220, [['vermelha', 'vermelha', '#D9485A', '#8A5A38'], ['verde', 'verde', '#4F9A74', '#8A5A38']]),
  ...casa('poltrona-natal', 'Poltrona com almofada de rena', 'movel', 120, [['verde', 'verde', '#4F9A74', '#D9485A'], ['vermelha', 'vermelha', '#D9485A', '#4F9A74']]),
  ...casa('presentes', 'Pilha de presentes', 'decor', 50, [['classicos', 'de Natal', '#D9485A', '#F2C14E'], ['rosa', 'cor-de-rosa', '#F48FB0', '#8FCDEB']]),
  ...casa('quebra-nozes', 'Quebra-nozes', 'decor', 70, [['vermelho', 'vermelho', '#D9485A', '#33548A'], ['azul', 'azul', '#4A7FC0', '#8A3A48']]),
  ...casa('trem-natal', 'Trenzinho de Natal', 'brinquedo', 90, [['vermelho', '', '#D9485A', '#5AB0DE']]),
  ...casa('boneco-neve', 'Boneco de neve', 'decor', 60, [['cachecol', 'de cachecol', '#D9485A', '#33294A']]),
  ...casa('mesa-natal', 'Mesa da ceia', 'movel', 130, [['vermelha', 'vermelha', '#D9485A', '#4F9A74'], ['verde', 'verde', '#4F9A74', '#D9485A']]),
  ...casa('guirlanda-natal', 'Guirlanda', 'decor', 40, [['verde', 'de pinheiro', '#4F9A74', '#D9485A']]),
  ...casa('luzes-natal', 'Pisca-pisca de bolinhas', 'decor', 50, [['coloridas', 'colorido', '#3F8F63', '#D9485A']]),
  ...casa('tapete-natal', 'Tapete de flocos de neve', 'decor', 80, [['vermelho', 'vermelho', '#D9485A', '#8FCBA8'], ['verde', 'verde', '#4F9A74', '#F7C6CE']]),
  W('p-natal', 'Pinheirinhos de Natal', 'parede', 80),
  W('f-natal', 'Tábuas de avelã', 'piso', 60),
  // Futebol
  ...casa('cama-futebol', 'Cama gol de placa', 'movel', 210, [['campo', 'com colcha de campo', '#5FB45F', '#4A6FB0']]),
  ...casa('vestiario', 'Armário de vestiário', 'movel', 140, [['azul', 'azul', '#4A7FC0', '#F2C14E'], ['vermelho', 'vermelho', '#D9545F', '#FFFFFF'], ['verde', 'verde', '#4F9A74', '#F2C14E']]),
  ...casa('trofeus', 'Estante de troféus', 'movel', 160, [['madeira', 'de madeira', '#B9835A', '#F2C14E']]),
  ...casa('banco-reservas', 'Banco com chuteira', 'movel', 70, [['madeira', 'de madeira', '#D9A066', '#4A7FC0']]),
  ...casa('mini-gol', 'Golzinho', 'brinquedo', 80, [['branco', 'com bola', '#FFFFFF', '#FFFFFF']]),
  ...casa('pufe-bola', 'Pufe de bola', 'movel', 60, [['classico', 'de futebol', '#FFFFFF', '#33294A']]),
  ...casa('camisa', 'Quadro de camisa', 'decor', 50, [['amarela', 'amarela', '#F2C14E', '#3F8F63'], ['azul', 'azul', '#4A7FC0', '#FFFFFF'], ['vermelha', 'vermelha', '#D9545F', '#FFFFFF']]),
  ...casa('placar', 'Placar do jogo', 'decor', 70, [['verde', 'verde', '#3F8F63', '#F2C14E']]),
  ...casa('flamulas', 'Varal de flâmulas', 'decor', 40, [['azul', 'de futebol', '#4A7FC0', '#F2C14E']]),
  ...casa('tapete-campo', 'Tapete de campo', 'decor', 90, [['verde', 'de futebol', '#5FB45F', '#FFFFFF']]),
  W('p-futebol', 'Listras do time', 'parede', 80),
  W('f-quadra', 'Tábuas da quadra', 'piso', 60),
  // Arraiá
  ...casa('barraca', 'Barraca do arraiá', 'movel', 200, [['vermelha', 'vermelha', '#E4574F', '#FFF6E4'], ['azul', 'azul', '#5AA9DE', '#FFF6E4']]),
  ...casa('fogueira', 'Fogueira de São João', 'decor', 90, [['junina', '', '#A06B42', '#F2C14E']]),
  ...casa('espantalho', 'Espantalho simpático', 'decor', 70, [['xadrez', 'de camisa xadrez', '#E4574F', '#5AB0DE']]),
  ...casa('mesa-junina', 'Mesa de quitutes', 'movel', 120, [['vermelha', 'vermelha', '#E4574F', '#F2C14E'], ['azul', 'azul', '#5E9BD8', '#F2C14E']]),
  ...casa('feno', 'Fardos de feno', 'movel', 60, [['xadrez', 'com manta', '#E4574F', '#FFF6E4']]),
  ...casa('sanfona', 'Sanfona no banquinho', 'decor', 90, [['vermelha', 'vermelha', '#D9485A', '#33294A']]),
  ...casa('bandeirinhas', 'Varal de bandeirinhas', 'decor', 40, [['coloridas', 'coloridas', '#F06E7E', '#F2C14E']]),
  ...casa('balao-junino', 'Balões de papel', 'decor', 45, [['colorido', 'coloridos', '#F06E7E', '#F2C14E']]),
  ...casa('chapeu-palha-parede', 'Chapéu de palha de parede', 'decor', 25, [['palha', '', '#E4574F', '#F2C14E']]),
  ...casa('tapete-chita', 'Tapete de chita', 'decor', 80, [['vermelho', 'vermelho', '#D9485A', '#F2C14E'], ['azul', 'azul', '#4A7FC0', '#F2C14E']]),
  W('p-arraia', 'Bandeirinhas do arraiá', 'parede', 80),
  W('f-arraia', 'Tábuas de sítio', 'piso', 60),
  // Música
  ...casa('violao', 'Violão no suporte', 'decor', 90, [['natural', 'natural', '#E0A05A', '#8A5A38'], ['rosa', 'rosa', '#F4A7BE', '#B9607F']]),
  ...casa('bateria', 'Bateria', 'movel', 220, [['vermelha', 'vermelha', '#E4574F', '#FFFFFF'], ['azul', 'azul', '#5AA9DE', '#FFFFFF']]),
  ...casa('vitrola', 'Vitrola com discos', 'movel', 130, [['rosa', 'rosa', '#B9835A', '#F4A7BE'], ['menta', 'menta', '#B9835A', '#9ED3C2']]),
  ...casa('caixa-som', 'Amplificador', 'decor', 80, [['marrom', 'marrom', '#8A5A38', '#F0DFC0'], ['rosa', 'rosa', '#F4A7BE', '#FFF1E8']]),
  ...casa('microfone', 'Microfone de pedestal', 'decor', 60, [['prata', 'prateado', '#C9CDDA', '#F2C14E']]),
  ...casa('discos', 'Trio de discos na parede', 'decor', 50, [['coloridos', '', '#F06E7E', '#5AB0DE']]),
  ...casa('notas-parede', 'Notas musicais de parede', 'decor', 35, [['roxas', '', '#8A6FD0', '#F06E7E']]),
  ...casa('tapete-piano', 'Tapete de piano', 'decor', 90, [['roxo', 'roxo', '#8A6FD0', '#FFFFFF']]),
  W('p-musica', 'Lilás com notinhas', 'parede', 80),
  W('f-palco', 'Tábuas de palco', 'piso', 60),
  // Jogos
  ...casa('mesa-gamer', 'Mesa de jogos', 'movel', 200, [['rosa', 'rosa', '#F7C4D4', '#B39AF0'], ['azul', 'azul', '#BFDDF7', '#5B8DEF']]),
  ...casa('cadeira-gamer', 'Cadeira gamer de orelhinha', 'movel', 120, [['rosa', 'rosa', '#F4A7BE', '#B39AF0'], ['azul', 'azul', '#8FB8F0', '#5B6FD0']]),
  ...casa('fliperama', 'Fliperama', 'movel', 240, [['roxo', 'roxo', '#8FB8F0', '#B39AF0'], ['rosa', 'rosa', '#B39AF0', '#F48FB0']]),
  ...casa('puff-pera', 'Pufe-pera', 'movel', 70, [['roxo', 'roxo', '#B39AF0', '#FFFFFF'], ['rosa', 'rosa', '#F48FB0', '#FFFFFF'], ['azul', 'azul', '#7FB2EC', '#FFFFFF']]),
  ...casa('estante-jogos', 'Estante de jogos', 'movel', 130, [['branca', 'branca', '#FFFFFF', '#F4A7BE']]),
  ...casa('luz-nuvem', 'Luz de nuvem', 'decor', 45, [['azul', 'com raio', '#7FC8F5', '#FFD34D']]),
  ...casa('quadro-controle', 'Quadro de controle', 'decor', 35, [['roxo', 'roxo', '#B39AF0', '#F06E9E'], ['rosa', 'rosa', '#F7B4C6', '#8A6FD0']]),
  ...casa('tapete-pixel', 'Tapete de coração em pixel', 'decor', 80, [['lilas', 'lilás', '#C9B8F5', '#F27CA2']]),
  W('p-jogos', 'Lilás com botõezinhos', 'parede', 80),
  W('f-jogos', 'Xadrez azul-lavanda', 'piso', 60),
  // Biblioteca
  ...casa('estante-biblioteca', 'Estante de biblioteca com escada', 'movel', 260, [['nogueira', 'de nogueira', '#A86F48', '#F2C14E'], ['branca', 'branca', '#F3EDE4', '#D9A066']]),
  ...casa('bergere', 'Poltrona bergère', 'movel', 150, [['verde', 'verde', '#4F8A72', '#F2C46B'], ['mostarda', 'mostarda', '#E3AC4A', '#FFF1D6'], ['rosa', 'rosa', '#E88FA8', '#FFF1D6']]),
  ...casa('globo', 'Globo terrestre', 'decor', 90, [['antigo', 'de pedestal', '#C98A5B', '#F2C14E']]),
  ...casa('relogio-pe', 'Relógio de pé', 'decor', 140, [['madeira', 'de madeira', '#9A6240', '#F2C14E']]),
  ...casa('mesa-leitura', 'Mesinha de leitura', 'movel', 80, [['nogueira', 'com luminária', '#A86F48', '#4F9A74']]),
  ...casa('quadro-mapa', 'Mapa antigo', 'decor', 50, [['antigo', '', '#8A5A38', '#F2C14E']]),
  ...casa('tapete-persa', 'Tapete persa', 'decor', 120, [['vermelho', 'vermelho', '#B9544A', '#3F5E7C'], ['verde', 'verde', '#4F7A66', '#B9544A']]),
  W('p-biblioteca', 'Verde com lambri de madeira', 'parede', 80),
  W('f-biblioteca', 'Tábuas de nogueira', 'piso', 60),
  // Cozinha da roça
  ...casa('fogao-lenha', 'Fogão a lenha', 'movel', 190, [['tijolo', 'de tijolinho', '#D9826B', '#5E9FC0']]),
  ...casa('armario-louca', 'Armário de louças', 'movel', 170, [['menta', 'menta', '#A9CDBE', '#E9A25A'], ['azul', 'azul', '#9CC3E0', '#F2C46B'], ['branco', 'branco', '#F6F0E6', '#D9826B']]),
  ...casa('ilha-cozinha', 'Bancada com frutas', 'movel', 130, [['branca', 'branca', '#F4EEE0', '#D9A066']]),
  ...casa('panelas-parede', 'Prateleira de panelas', 'decor', 60, [['cobre', 'de cobre', '#B9835A', '#D98A5A']]),
  ...casa('cesta-flores-parede', 'Cestinha de lavanda', 'decor', 35, [['lilas', '', '#D8A765', '#A98AE0']]),
  ...casa('tapete-listrado', 'Passadeira listrada', 'decor', 60, [['menta', 'menta', '#8FC0B0', '#F0B48A'], ['azul', 'azul', '#8FB8DE', '#F2C46B']]),
  W('p-roca', 'Menta de fazenda', 'parede', 80),
  W('f-roca', 'Lajota de barro', 'piso', 60),
  // Festa
  ...casa('mesa-bolo', 'Mesa do bolo', 'movel', 170, [['rosa', 'rosa', '#F7B4C6', '#8FCDEB'], ['azul', 'azul', '#A9D3F2', '#F7B4C6']]),
  ...casa('mesa-doces', 'Mesa de docinhos', 'movel', 130, [['rosa', 'rosa', '#F7B4C6', '#8FCDEB'], ['azul', 'azul', '#A9D3F2', '#F7B4C6']]),
  ...casa('arco-baloes', 'Arco de balões', 'decor', 150, [['rosa', 'rosa e lilás', '#F48FB0', '#B39AF0'], ['azul', 'azul e menta', '#7FB8EC', '#9EDCC6']]),
  ...casa('baloes-chao', 'Buquê de balões', 'decor', 60, [['coloridos', '', '#F48FB0', '#B39AF0']]),
  ...casa('cadeira-festa', 'Cadeira branca', 'movel', 45, [['branca', 'rosa', '#FFFFFF', '#F48FB0']]),
  ...casa('letreiro-festa', 'Letreiro Parabéns', 'decor', 45, [['colorido', '', '#F48FB0', '#B39AF0']]),
  ...casa('leques-festa', 'Leques de papel', 'decor', 40, [['coloridos', '', '#F48FB0', '#8FCDEB']]),
  ...casa('tapete-confete', 'Tapete de confete', 'decor', 80, [['rosa', 'rosa', '#F48FB0', '#B39AF0']]),
  W('p-festa', 'Rosa com confete', 'parede', 80),
  W('f-festa', 'Xadrez algodão-doce', 'piso', 60),
  // Plantas
  ...casa('estante-plantas', 'Estante de plantas', 'movel', 150, [['madeira', 'de madeira', '#D9A066', '#F0B48A']]),
  ...casa('cadeira-suspensa', 'Cadeira suspensa', 'movel', 180, [['palha', 'de palha', '#D9A867', '#FFF6E4']]),
  ...casa('macrame', 'Macramê de parede', 'decor', 45, [['cru', '', '#F4E8D0', '#D98A5A']]),
  ...casa('vaso-pampas', 'Vaso de capim-dos-pampas', 'decor', 60, [['terracota', 'terracota', '#D98A6A', '#EAD3AC'], ['branco', 'branco', '#F3EDE4', '#EAD3AC']]),
  ...casa('pufe-juta', 'Pufe de corda', 'movel', 45, [['natural', 'natural', '#DDB77C', '#FFFFFF'], ['verde', 'verde', '#9CC49A', '#FFFFFF']]),
  ...casa('tapete-juta', 'Tapete de juta', 'decor', 70, [['natural', 'natural', '#DDB980', '#FFF6E4']]),
  W('p-plantas', 'Areia com arcos', 'parede', 80),
  W('f-plantas', 'Tábuas claras', 'piso', 60),
];
export const TEMATICO_ITEMS: Item[] = [
  // Cafeteria
  peca('balcao-cafe', 'Balcão de café', 'movel', 260, '#9ED3C2', '#F07F7A', 'menta'),
  peca('lousa-cafe', 'Lousa do cardápio', 'decor', 90, '#B57E47', '#FFFFFF', 'madeira'),
  peca('vitrine-doces', 'Vitrine de doces', 'movel', 210, '#F7A9C4', '#7EC8E3', 'rosa'),
  peca('mesa-bistro', 'Mesinha de bistrô', 'movel', 120, '#F8F4EE', '#F07F7A', 'marmore'),
  peca('cadeira-bistro', 'Cadeira de bistrô', 'movel', 70, '#8A5A3A', '#F07F7A', 'madeira'),
  W('p-cafe', 'Tijolinho de cafeteria', 'parede', 80),
  W('f-cafe', 'Piso de café', 'piso', 60),
  // Chalé no bosque
  peca('cama-tronco', 'Cama de toras', 'movel', 280, '#D9645A', '#FFF1D6', 'xadrez'),
  peca('lareira-pedra', 'Lareira de pedra', 'movel', 260, '#BDB6C8', '#FFFFFF', 'pedra'),
  peca('cadeira-balanco', 'Cadeira de balanço', 'movel', 160, '#C98A55', '#8CC59A', 'madeira'),
  peca('lanterna', 'Lanterna de chalé', 'decor', 70, '#4F7A5A', '#FFFFFF', 'verde'),
  peca('lenha', 'Cesto de lenha', 'decor', 60, '#D8B27A', '#FFFFFF', 'vime'),
  peca('tapete-trancado', 'Tapete trançado', 'decor', 110, '#D9645A', '#F2C46B', 'vermelho'),
  peca('prateleira-potes', 'Prateleira de potes de mel', 'decor', 90, '#C98A55', '#E86F6F', 'madeira'),
  W('p-toras', 'Parede de toras', 'parede', 80),
  W('f-cabana', 'Assoalho de chalé', 'piso', 60),
  // Ateliê da artista
  peca('cavalete', 'Cavalete com tela', 'movel', 150, '#C98A55', '#8CC59A', 'madeira'),
  peca('carrinho-tintas', 'Carrinho de tintas', 'movel', 120, '#7EC8E3', '#FFFFFF', 'azul'),
  peca('mesa-desenho', 'Prancheta de desenho', 'movel', 180, '#E8D2B0', '#F07F7A', 'clara'),
  peca('varal-desenhos', 'Varal de desenhos', 'decor', 90, '#F2C46B', '#F7A9C4', 'colorido'),
  peca('tapete-tinta', 'Tapete de respingos', 'decor', 100, '#FBF3E4', '#FFFFFF', 'creme'),
  W('p-atelie', 'Parede de ateliê', 'parede', 80),
  W('f-atelie', 'Piso de ateliê', 'piso', 60),
  // Cantinho zen
  peca('biombo', 'Biombo de papel', 'movel', 170, '#B98257', '#F7A9C4', 'madeira'),
  peca('almofada-zen', 'Almofada de meditação', 'movel', 70, '#9CC5A1', '#5E7FA8', 'salvia'),
  peca('fonte-pedras', 'Fontezinha de pedras', 'decor', 140, '#AFAABB', '#FFFFFF', 'pedra'),
  peca('bonsai', 'Bonsai', 'decor', 110, '#5E7FA8', '#FFFFFF', 'azul'),
  peca('lanterna-papel', 'Lanterna de papel', 'decor', 80, '#FFF6E6', '#B98257', 'branca'),
  peca('velas', 'Velinhas na bandeja', 'decor', 50, '#FFF1D6', '#FFFFFF', 'creme'),
  peca('tatame', 'Tatame', 'decor', 120, '#EADFA6', '#6E8F5E', 'palha'),
  W('p-zen', 'Parede de papel de arroz', 'parede', 80),
  W('f-tatame', 'Piso de tatame', 'piso', 60),
  // Casinha de praia
  peca('rede', 'Rede de balanço', 'movel', 220, '#F07F7A', '#FFFFFF', 'listrada'),
  peca('prancha', 'Prancha de surfe', 'decor', 120, '#7EC8E3', '#F2C46B', 'azul'),
  peca('cadeira-praia', 'Cadeira de praia', 'movel', 130, '#5FC0E2', '#FFFFFF', 'listrada'),
  peca('palmeira', 'Palmeirinha', 'decor', 110, '#D8B27A', '#FFFFFF', 'vime'),
  peca('boia', 'Boia salva-vidas', 'decor', 60, '#F07F7A', '#FFFFFF', 'vermelha'),
  peca('tapete-palha', 'Tapete de palha', 'decor', 90, '#E8CC94', '#FFFFFF', 'palha'),
  peca('quadro-praia', 'Quadro do pôr do sol', 'decor', 70, '#F7F3EE', '#FFFFFF', 'branco'),
  W('p-praia-casa', 'Madeira azul de praia', 'parede', 80),
  W('f-praia', 'Areia clarinha', 'piso', 60),
];
export const TEMA_ITEMS: Item[] = [
  // Fundo do mar
  tema('cama-concha', 'Cama de concha', 'movel', 320, '#6FC6E2', '#F7A9C4', 'rosa'),
  tema('escotilha', 'Escotilha de navio', 'decor', 140, '#E8B64F', '#FFFFFF', 'dourada'),
  tema('coral', 'Coral rosa', 'decor', 90, '#FF8FA8', '#FFD9C2', 'rosa'),
  tema('coral', 'Coral laranja', 'decor', 90, '#FF9A6B', '#F7A9C4', 'laranja'),
  tema('algas', 'Algas do mar', 'decor', 70, '#4FB57A', '#FFFFFF', 'verdes'),
  tema('bau-tesouro', 'Baú do tesouro', 'brinquedo', 200, '#B97A4A', '#FFFFFF', 'madeira'),
  tema('agua-viva', 'Luminária de água-viva', 'decor', 120, '#C9A8F5', '#FFB8D6', 'lilas'),
  tema('agua-viva', 'Luminária de água-viva rosa', 'decor', 120, '#FFA9CB', '#B9E4F5', 'rosa'),
  tema('tapete-estrela', 'Tapete de estrela-do-mar', 'decor', 140, '#FFA27A', '#FFE0C9', 'coral'),
  tema('poltrona-concha', 'Poltrona de concha', 'movel', 220, '#F7A9C4', '#8ED1E8', 'rosa'),
  tema('criado-concha', 'Criado-mudo com abajur de concha', 'movel', 150, '#F6F3FA', '#F7A9C4', 'branco'),
  W('p-oceano', 'Azul oceano', 'parede', 90, { plus: true }),
  W('f-areia-dourada', 'Areia dourada', 'piso', 70, { plus: true }),
  // Noite estrelada
  tema('cama-nuvem', 'Cama de nuvem', 'movel', 320, '#5E6FC9', '#B9A6F0', 'azul'),
  tema('abajur-lua', 'Abajur de lua', 'decor', 110, '#FFE27A', '#FFB8D6', 'amarelo'),
  tema('mobile-estrelas', 'Móbile de estrelas', 'decor', 90, '#FFE27A', '#F4A7BE', 'colorido'),
  tema('criado-lua', 'Criado-mudo com abajur de lua', 'movel', 150, '#7E8FD9', '#F4A7BE', 'azul'),
  tema('telescopio', 'Telescópio', 'brinquedo', 160, '#A58BE6', '#FFD66B', 'lilas'),
  tema('pufe-estrela', 'Pufe de estrela', 'movel', 80, '#FFD66B', '#FFFFFF', 'amarelo'),
  tema('tapete-nuvem', 'Tapete de nuvem', 'decor', 140, '#C9BAF5', '#FFE27A', 'lilas'),
  tema('janela-lua', 'Janela de noite', 'decor', 150, '#8C7BE0', '#FFD66B', 'lilas'),
  W('p-noite', 'Azul noite estrelada', 'parede', 90, { plus: true }),
  // Jardim encantado
  tema('cama-flor', 'Cama de flor', 'movel', 320, '#8FD19A', '#F7A9C4', 'rosa'),
  tema('cogumelo', 'Luminária de cogumelo', 'decor', 120, '#F0646E', '#FFFFFF', 'vermelho'),
  tema('toco', 'Mesinha de toco', 'movel', 110, '#B98257', '#F0646E', 'madeira'),
  tema('arco-flores', 'Arco de flores', 'decor', 130, '#F7A9C4', '#FFD66B', 'colorido'),
  tema('pote-vagalumes', 'Pote de vaga-lumes', 'decor', 80, '#F4A7BE', '#E8B64F', 'rosa'),
  tema('tapete-flor', 'Tapete de flor', 'decor', 140, '#F7B5CF', '#FFD66B', 'rosa'),
  tema('poltrona-flor', 'Poltrona de tulipa', 'movel', 220, '#F38FB4', '#FFF1D6', 'rosa'),
  W('p-encantado', 'Verde encantado', 'parede', 90, { plus: true }),
  W('f-relva', 'Relva macia', 'piso', 70, { plus: true }),
  // Roupas novas do Lumbi+ (mesmos moldes, cores só do Plus)
  W('sereia-lilas', 'Roupa de sereia lilás', 'roupa', 130, { base: 'sereia', c1: '#B9A3F0', c2: '#FFE3F7' }),
  W('astronauta-rosa', 'Roupa de astronauta rosa', 'roupa', 120, { base: 'astronauta', c1: '#FFF0F5', c2: '#F38FB4' }),
  W('pijama-nuvem-lilas', 'Pijama de nuvenzinhas lilás', 'roupa', 100, { base: 'pijama-nuvem', c1: '#C9B5EC', c2: '#FFE27A' }),
  W('manto-mago-rosa', 'Manto de maga rosa', 'roupa', 140, { base: 'manto-mago', c1: '#D9649E', c2: '#FFE27A', plus: true }),
  W('chapeu-mago-rosa', 'Chapéu de maga rosa', 'chapeu', 110, { base: 'n-mago', c1: '#D9649E', c2: '#FFE27A', plus: true }),
  W('estrelado-rosa', 'Vestido noite cor-de-rosa', 'roupa', 110, { base: 'estrelado', c1: '#C2558F', c2: '#FFE27A' }),
];
const fem = (c: Cor): Cor => [c[0], c[1].replace(/o$/, 'a'), c[2], c[3]];
export const NOVO_ITEMS: Item[] = [
  ...novos('cama', 'Cama', 'movel', 130, 40, [N_AZUL, N_ROSA, N_VERDE, N_AMAR, N_LILAS]),
  ...novos('criado', 'Criado-mudo', 'movel', 50, 13, [[N_BRANCO[0], N_BRANCO[1], N_BRANCO[2], '#F6C453'], [N_MAD[0], N_MAD[1], N_MAD[2], '#F7A6B8'], [N_ROSA[0], N_ROSA[1], N_ROSA[2], '#F6C453'], [N_AZUL[0], N_AZUL[1], N_AZUL[2], '#F6C453']]),
  ...novos('comoda', 'Cômoda', 'movel', 80, 24, [fem(N_MENTA), fem(N_ROSA), fem(N_AZUL), N_MAD, [N_BRANCO[0], 'branca', N_BRANCO[2], '#7EC8E3']].map((c) => [c[0], c[1], c[2], c[0] === 'branco' ? c[3] : '#FFFFFF'] as Cor)),
  ...novos('guarda-roupa', 'Guarda-roupa', 'movel', 110, 21, [N_ROSA, N_MENTA, N_AZUL, N_MAD]),
  ...novos('estante', 'Estante', 'movel', 90, 21, [[N_MAD[0], N_MAD[1], N_MAD[2], '#F7A6B8'], [N_BRANCO[0], 'branca', N_BRANCO[2], '#7EC8E3'], [N_ROSA[0], N_ROSA[1], N_ROSA[2], '#FFFFFF'], [N_AZUL[0], N_AZUL[1], N_AZUL[2], '#FFFFFF']]),
  ...novos('bau', 'Baú de brinquedos', 'brinquedo', 50, 18, [['amarelo', 'amarelo', N_AMAR[2], '#F28C74'], ['azul', 'azul', N_AZUL[2], '#F6C453'], ['rosa', 'rosa', N_ROSA[2], '#FFFFFF']]),
  ...novos('poltrona', 'Poltrona', 'movel', 90, 22, [[N_AMAR[0], 'amarela', N_AMAR[2], '#FFF2C9'], [N_VERDE[0], N_VERDE[1], N_VERDE[2], '#E3F6E6'], [N_ROSA[0], N_ROSA[1], N_ROSA[2], '#FFE6EC'], [N_LILAS[0], N_LILAS[1], N_LILAS[2], '#EEE8FF']]),
  ...novos('sofa', 'Sofá', 'movel', 140, 36, [[N_AZUL[0], N_AZUL[1], N_AZUL[2], '#F6C453'], [N_CORAL[0], N_CORAL[1], N_CORAL[2], '#FFFFFF'], [N_VERDE[0], N_VERDE[1], N_VERDE[2], '#F6C453'], [N_LILAS[0], N_LILAS[1], N_LILAS[2], '#F7A6B8'], [N_ROSA[0], N_ROSA[1], N_ROSA[2], '#FFF1D6']]),
  ...novos('mesa', 'Mesinha', 'movel', 60, 20, [[N_BRANCO[0], 'branca', N_BRANCO[2], '#7EC8E3'], [N_MAD[0], N_MAD[1], N_MAD[2], '#FFFFFF'], [N_ROSA[0], N_ROSA[1], N_ROSA[2], '#FFFFFF']]),
  ...novos('cadeira', 'Cadeira', 'movel', 35, 12, [[N_AMAR[0], 'amarela', N_AMAR[2], '#F28C74'], [N_AZUL[0], N_AZUL[1], N_AZUL[2], '#FFFFFF'], [N_MAD[0], N_MAD[1], N_MAD[2], '#F7A6B8']]),
  ...novos('planta', 'Planta', 'decor', 30, 13, [['terracota', 'no vaso terracota', '#E9875B', '#FFFFFF'], ['branco', 'no vaso branco', '#F6F3FA', '#7EC8E3'], ['azul', 'no vaso azul', '#7EC8E3', '#FFFFFF'], ['rosa', 'no vaso rosa', '#F7A6B8', '#FFFFFF']]),
  ...novos('planta-alta', 'Planta alta', 'decor', 45, 11, [['branco', 'no vaso branco', '#F6F3FA', '#7EC8E3'], ['terracota', 'no vaso terracota', '#E9875B', '#FFFFFF'], ['amarelo', 'no vaso amarelo', '#F6C453', '#FFFFFF']]),
  ...novos('cacto', 'Cactinho', 'decor', 20, 9, [['rosa', 'no vaso rosa', '#F7A6B8', '#FFFFFF'], ['azul', 'no vaso azul', '#7EC8E3', '#FFFFFF']]),
  ...novos('luminaria', 'Luminária de pé', 'decor', 45, 11, [[N_AMAR[0], 'amarela', N_AMAR[2], '#F6F3FA'], [N_BRANCO[0], 'branca', '#FFFFFF', '#F28C74'], [N_ROSA[0], N_ROSA[1], N_ROSA[2], '#F6F3FA']]),
  ...novos('quadro', 'Quadrinho', 'decor', 35, 14, [N_BRANCO, [N_MAD[0], N_MAD[1], N_MAD[2], '#7CCB8E'], [N_ROSA[0], N_ROSA[1], N_ROSA[2], '#7EC8E3']].map((c) => [c[0], c[1], c[2], c[0] === 'branco' ? '#7CCB8E' : c[3]] as Cor)),
  ...novos('relogio', 'Relógio de parede', 'decor', 30, 10, [[N_AMAR[0], N_AMAR[1], N_AMAR[2], '#4A3B5C'], [N_CORAL[0], N_CORAL[1], N_CORAL[2], '#4A3B5C'], [N_AZUL[0], N_AZUL[1], N_AZUL[2], '#4A3B5C']]),
  ...novos('prateleira', 'Prateleira com plantinha', 'decor', 40, 18, [[N_BRANCO[0], 'branca', '#FFFFFF', '#F28C74'], [N_MAD[0], N_MAD[1], N_MAD[2], '#F7A6B8']]),
  ...novos('estrelinhas', 'Varal de estrelinhas', 'decor', 35, 26, [['amarelo', 'amarelas', '#FFD66B', '#FFFFFF'], ['branco', 'brancas', '#FFFFFF', '#FFFFFF']]),
  ...novos('tapete', 'Tapete oval', 'decor', 40, 46, [[N_AMAR[0], N_AMAR[1], '#F8D46E', '#FFFFFF'], [N_ROSA[0], N_ROSA[1], '#F8B5C4', '#FFFFFF'], [N_LILAS[0], N_LILAS[1], '#B9A9F0', '#FFFFFF'], [N_BRANCO[0], N_BRANCO[1], '#F6F3FA', '#7EC8E3']]),
  ...novos('tapete-ret', 'Tapete estampado', 'decor', 45, 42, [['rosa', 'rosa', '#F4A7BE', '#FFF3E6'], [N_CORAL[0], N_CORAL[1], N_CORAL[2], '#FFFFFF'], [N_AZUL[0], N_AZUL[1], N_AZUL[2], '#FFFFFF'], [N_VERDE[0], N_VERDE[1], N_VERDE[2], '#FFFFFF']]),
  ...novos('tigelas', 'Potinhos de água e ração', 'brinquedo', 25, 15, [['rosa', '', '#F7A6B8', '#FFFFFF'], ['azul', '(azul)', '#7EC8E3', '#F6C453']]),
  ...novos('bola', 'Bolinha', 'brinquedo', 15, 6, [['amarelo', 'amarela', '#F6C453', '#FFFFFF'], ['vermelho', 'vermelha', '#F06E6E', '#FFFFFF'], ['azul', 'azul', '#7EC8E3', '#FFFFFF']]),
  ...novos('casinha', 'Casinha de cachorro', 'movel', 100, 26, [['vermelho', 'vermelha', '#F28C74', '#FFFFFF'], ['azul', 'azul', '#7EC8E3', '#F6C453'], ['madeira', 'de madeira', '#D59A63', '#7CCB8E']]),
  ...novos('banheira', 'Banheira', 'movel', 120, 30, [[N_BRANCO[0], 'branca', '#FFFFFF', '#F6C453'], [N_ROSA[0], N_ROSA[1], N_ROSA[2], '#FFFFFF'], [N_AZUL[0], N_AZUL[1], N_AZUL[2], '#FFFFFF']]),
];

/** Coleção nova de roupas (components/novo/roupas.tsx), feita do zero. [sufixo, nome da cor, cor principal, detalhe] */
function vestir(base: string, nome: string, kind: ItemKind, price: number, lista: Cor[], extra: Partial<Item> = {}): Item[] {
  return lista.map(([suf, cor, c1, c2]) => W(`${base}-${suf}`, cor ? `${nome} ${cor}` : nome, kind, price, { base, c1, c2, ...extra }));
}
export const NOVA_ROUPA_ITEMS: Item[] = [
  // ---------- Shorts e saias (vão por baixo de qualquer blusa) ----------
  W('s-bermuda-caqui', 'Bermuda cáqui com cinto', 'short', 60, { base: 's-bermuda', c1: '#CDB07C', c2: '#93654C' }),
  W('s-jeans-claro', 'Short jeans claro', 'short', 60, { base: 's-jeans', c1: '#8FB3DB' }),
  W('s-moletom-rosa', 'Short de moletom', 'short', 45, { base: 's-moletom', c1: '#F49BB6', c2: '#FFFFFF' }),
  W('s-saia-jeans', 'Saia jeans', 'short', 65, { base: 's-saia-jeans', c1: '#5E80B4' }),
  W('s-praia-coral', 'Short de praia florido', 'short', 50, { base: 's-praia', c1: '#FF8C7A', c2: '#FFFFFF' }),
  W('s-listrado-azul', 'Short listrado', 'short', 45, { base: 's-listrado', c1: '#8DAAE0', c2: '#5F7FC2' }),
  W('s-cargo-verde', 'Bermuda cargo', 'short', 70, { base: 's-cargo', c1: '#8B9A62' }),
  W('s-xadrez-vinho', 'Short xadrez', 'short', 70, { base: 's-xadrez', c1: '#A8506A', c2: '#5B2338' }),
  W('s-saia-pregas-lilas', 'Saia de pregas', 'short', 65, { base: 's-saia-pregas', c1: '#B9A3F0', c2: '#FFFFFF' }),
  W('s-social-preto', 'Bermuda social', 'short', 80, { base: 's-social', c1: '#3E3F4E', c2: '#7A3E33' }),
  // ---------- Chapéus novos ----------
  W('b-bandana-vermelha', 'Bandana de bolinhas', 'chapeu', 40, { base: 'b-bandana', c1: '#E8606A', c2: '#FFFFFF' }),
  W('b-viseira-rosa', 'Viseira de sol', 'chapeu', 45, { base: 'b-viseira', c1: '#F49BB6', c2: '#FFF6E6' }),
  W('b-esportivo-azul', 'Boné de corrida', 'chapeu', 55, { base: 'b-esportivo', c1: '#FFF6E6', c2: '#5E8FD6' }),
  W('b-cloche-lilas', 'Chapéu de feltro com laço', 'chapeu', 70, { base: 'b-cloche', c1: '#B9A3F0', c2: '#7D63C9' }),
  W('b-palheta-creme', 'Chapéu palheta', 'chapeu', 65, { base: 'b-palheta', c1: '#F3DCA2', c2: '#4F76B8' }),
  W('b-capitao-branco', 'Quepe de capitão', 'chapeu', 75, { base: 'b-capitao', c1: '#FFFFFF', c2: '#3E568F' }),
  W('b-orelheira-marrom', 'Gorro de pelinho', 'chapeu', 70, { base: 'b-orelheira', c1: '#A9765A', c2: '#FFF1DC' }),
  W('b-virado-mostarda', 'Boné virado para trás', 'chapeu', 60, { base: 'b-virado', c1: '#DDB35C', c2: '#93654C' }),
  W('b-jornaleiro-caramelo', 'Boina italiana', 'chapeu', 60, { base: 'b-jornaleiro', c1: '#C08B68', c2: '#FFFFFF' }),
  ...vestir('n-moletom', 'Moletom', 'roupa', 90, [['azul', 'azul', '#7EB6E8', '#FFFFFF'], ['rosa', 'rosa', '#F7A6B8', '#FFFFFF'], ['verde', 'verde', '#7CCB8E', '#FFFFFF'], ['amarelo', 'amarelo', '#F6C453', '#FFFFFF'], ['lilas', 'lilás', '#B9A6EE', '#FFFFFF'], ['cinza', 'cinza', '#A9ADB8', '#F7A6B8']]),
  ...vestir('n-sueter', 'Suéter do ossinho', 'roupa', 80, [['vermelho', 'vermelho', '#E8606A', '#FFFFFF'], ['marinho', 'azul-marinho', '#4D5FA8', '#F6C453'], ['verde', 'verde', '#5DAE7C', '#FFFFFF']]),
  ...vestir('n-sueter-coracao', 'Suéter de coração', 'roupa', 80, [['lilas', 'lilás', '#B9A3F0', '#FF8FB4'], ['creme', 'creme', '#F4E3C8', '#F06E6E']]),
  ...vestir('n-listrada', 'Listrada e bermuda', 'roupa', 85, [['azul', 'azul', '#FFFFFF', '#4D5FA8'], ['vermelha', 'vermelha', '#FFFFFF', '#E8606A']]),
  ...vestir('n-polo', 'Polo e bermuda', 'roupa', 90, [['verde', 'verde', '#7CCB8E', '#4D5FA8'], ['amarela', 'amarela', '#F6C453', '#4D5FA8'], ['rosa', 'rosa', '#F7A6B8', '#5E7FB8']]),
  ...vestir('n-colete', 'Colete e calça', 'roupa', 110, [['preto', 'preto', '#3E3A4A', '#FFFFFF'], ['azul', 'azul', '#3F5E94', '#FFFFFF'], ['marrom', 'marrom', '#8A5A3B', '#FFF4E0']]),
  ...vestir('n-jardineira', 'Jardineira', 'roupa', 95, [['jeans', 'jeans', '#5E7FB8', '#F6C453'], ['rosa', 'rosa', '#F49BB0', '#FFFFFF']]),
  ...vestir('n-capa-chuva', 'Capa de chuva', 'roupa', 85, [['amarela', 'amarela', '#F6C445', '#FFFFFF'], ['vermelha', 'vermelha', '#E8606A', '#FFFFFF']]),
  ...vestir('n-pijama', 'Pijama de nuvem', 'roupa', 80, [['azul', 'azul', '#8FB8F0', '#FFFFFF'], ['rosa', 'rosa', '#F7B5C8', '#FFFFFF']]),
  ...vestir('n-jaqueta', 'Jaqueta e calça', 'roupa', 110, [['vermelha', 'vermelha', '#E8606A', '#4D5FA8'], ['verde', 'verde', '#5DAE7C', '#3E3A4A']]),
  ...vestir('n-vestido', 'Vestido de estrela', 'roupa', 95, [['rosa', 'rosa', '#F7A6B8', '#FFFFFF'], ['amarelo', 'amarelo', '#F6C453', '#FFFFFF'], ['azul', 'azul', '#7EB6E8', '#FFFFFF']]),
  // Ateliê: conjuntos completos
  ...vestir('a-cardiga-xadrez', 'Cardigã e saia xadrez', 'roupa', 120, [['creme', 'creme', '#F3DDB8', '#C96A6A'], ['rosa', 'rosa', '#F7B5C8', '#8A6FC9'], ['verde', 'verde', '#A9CFA0', '#5E7FB8']]),
  ...vestir('a-uniforme', 'Conjunto de explorador', 'roupa', 120, [['azul', 'azul', '#8FBBEF', '#4D5FA8'], ['rosa', 'rosa', '#F7B5C8', '#C2648C'], ['verde', 'verde', '#9FD1A6', '#4E8463']]),
  ...vestir('a-jaqueta-orelhinha', 'Jaqueta de coração', 'roupa', 130, [['azul', 'azul', '#5B7FD0', '#FFF3DC'], ['vermelha', 'vermelha', '#E0606A', '#FFF3DC'], ['verde', 'verde', '#4F9A72', '#FFE9B8']]),
  ...vestir('a-colete-laco', 'Colete com gravatinha', 'roupa', 125, [['verde', 'verde', '#6FA982', '#8A6A4E'], ['azul', 'azul', '#6E8FD6', '#3F4C86'], ['vinho', 'vinho', '#A8506A', '#4A3B52']]),
  ...vestir('a-camiseta-lumbi', 'Camiseta de margarida', 'roupa', 70, [['azul', 'azul', '#A9D4F5', '#5B8DEF'], ['amarela', 'amarela', '#FFE08A', '#F29A45'], ['rosa', 'rosa', '#FFD0DE', '#EE7FA8']]),
  ...vestir('a-vestido-jardineira', 'Vestidinho xadrez', 'roupa', 120, [['rosa', 'rosa', '#EE8FAA', '#B9577A'], ['azul', 'azul', '#8FB0EA', '#4D5FA8'], ['amarelo', 'amarelo', '#F4CF6E', '#D9893A']]),
  // Natal
  ...vestir('n-sueter-natal', 'Suéter natalino', 'roupa', 85, [['vermelho', 'vermelho', '#D9474F', '#3E9E6A'], ['verde', 'verde', '#3E9E6A', '#FFFFFF']]),
  ...vestir('n-sueter-floco', 'Suéter de floquinho', 'roupa', 85, [['azul', 'azul', '#4D5FA8', '#FFFFFF'], ['vermelho', 'vermelho', '#D9474F', '#FFFFFF']]),
  W('n-noel-roupa', 'Roupinha de Papai Noel', 'roupa', 140, { base: 'n-noel-roupa', c1: '#E04A4A', c2: '#FFFFFF' }),
  W('n-raposa', 'Fantasia de raposa', 'roupa', 150, { base: 'n-raposa', c1: '#F08A4B', c2: '#FFF4E6' }),
  W('n-urso', 'Fantasia de ursinho', 'roupa', 150, { base: 'n-urso', c1: '#A8744F', c2: '#F4DCC0' }),
  W('n-sapo', 'Fantasia de sapinho', 'roupa', 150, { base: 'n-sapo', c1: '#7CCB6E', c2: '#E8F6C8' }),
  W('n-abelha', 'Fantasia de abelhinha', 'roupa', 150, { base: 'n-abelha', c1: '#F6C445', c2: '#3A3440' }),
  W('n-coelho', 'Fantasia de coelhinho', 'roupa', 150, { base: 'n-coelho', c1: '#F4F1F7', c2: '#F7B5C8', plus: true }),
  // babados e fantasias em seis cores ("escolha a cor que você mais gosta")
  ...vestir('n-babado', 'Vestido de babado', 'roupa', 130, [['rosa', 'rosa', '#EE8DBE', '#FBD7EA'], ['lilas', 'lilás', '#8E7DE6', '#D9D2FA'], ['pessego', 'pêssego', '#EDB07A', '#FAE3CC'], ['azul', 'azul', '#7FB2EA', '#D6E8FA'], ['verde', 'verde', '#94CF84', '#DDF2D4'], ['grafite', 'grafite', '#59565F', '#CFCDD5']]),
  ...vestir('n-princesa', 'Vestido de princesa', 'roupa', 180, [['lilas', 'lilás', '#FFFFFF', '#A493EA'], ['rosa', 'rosa', '#FFFFFF', '#EE7FA8'], ['azul', 'azul', '#FFFFFF', '#78B1EC'], ['pessego', 'pêssego', '#FFFFFF', '#F2AE68'], ['verde', 'verde', '#FFFFFF', '#8FCB74'], ['preto', 'preto', '#FFFFFF', '#3A3440']], { plus: true }),
  ...vestir('n-salopete', 'Salopete com lenço', 'roupa', 120, [['azul', 'azul', '#93AEEA', '#A0604A'], ['rosa', 'rosa', '#F2A9C4', '#8A5A9C'], ['amarela', 'amarela', '#F4CF6E', '#5E7FB8'], ['verde', 'verde', '#9FD1A6', '#E8606A'], ['lilas', 'lilás', '#BBA8EE', '#F2A85E'], ['jeans', 'jeans', '#5E7FB8', '#E8606A']]),
  ...vestir('n-elefante', 'Fantasia de elefantinho', 'roupa', 160, [['azul', 'azul', '#AFC0D8', '#9EDCC8'], ['lilas', 'lilás', '#C8B4EC', '#F29B8B'], ['rosa', 'rosa', '#EDC0CF', '#A9A6EC'], ['amarelo', 'amarelo', '#F2D88E', '#EE8C6E'], ['cinza', 'cinza', '#A2A6B2', '#F2B46B'], ['menta', 'menta', '#A9D8C8', '#F6D26B']], { plus: true }),
  // luxo (Plus): silhuetas próprias e muitos detalhes
  // Calçados (components/novo/calcados.tsx)
  W('x-pantufa-coelho', 'Pantufa de coelhinho', 'calcado', 90, { base: 'x-pantufa-coelho', c1: '#FFF4F7', c2: '#FFC3D4', plus: true }),
  W('x-bota-sapo', 'Galocha de sapinho', 'calcado', 100, { base: 'x-bota-sapo', c1: '#7CC56B', c2: '#4E8F47', plus: true }),
  W('x-tenis-asa', 'Tênis com asinhas', 'calcado', 130, { base: 'x-tenis-asa', c1: '#FFFFFF', c2: '#7FA8F2', plus: true }),
  W('x-patins', 'Patins de roda', 'calcado', 130, { base: 'x-patins', c1: '#F58FB6', c2: '#8E7CF0', plus: true }),
  W('x-tenis-raio', 'Tênis de raio', 'calcado', 110, { base: 'x-tenis-raio', c1: '#7B6BE0', c2: '#FFC93D', plus: true }),
  W('x-bota-lunar', 'Bota lunar', 'calcado', 120, { base: 'x-bota-lunar', c1: '#F3F5FB', c2: '#6E8FE0', plus: true }),
  W('x-pantufa-abacate', 'Pantufa de abacate', 'calcado', 90, { base: 'x-pantufa-abacate', c1: '#79A94F', c2: '#E6F0AE', plus: true }),
  W('x-bota-cowboy', 'Bota de cowboy', 'calcado', 120, { base: 'x-bota-cowboy', c1: '#B5713F', c2: '#FFE0A8', plus: true }),
  W('x-sapatilha', 'Sapatilha de balé', 'calcado', 100, { base: 'x-sapatilha', c1: '#F8B6CC', c2: '#EE7FA8', plus: true }),
  W('x-bota-estrelas', 'Bota da noite estrelada', 'calcado', 130, { base: 'x-bota-estrelas', c1: '#3D4796', c2: '#FFD98A', plus: true }),
  W('x-pantufa-nuvem', 'Pantufa de arco-íris', 'calcado', 100, { base: 'x-pantufa-nuvem', c1: '#FFFFFF', c2: '#D6E8FA', plus: true }),
  W('x-tenis-azul', 'Tênis de corrida azul', 'calcado', 60, { base: 'x-tenis', c1: '#5B8DE0', c2: '#FFFFFF' }),
  W('x-tenis-coral', 'Tênis de corrida coral', 'calcado', 60, { base: 'x-tenis', c1: '#F27A6E', c2: '#FFE3B0' }),
  W('x-cano-alto-vermelho', 'Tênis de cano alto', 'calcado', 70, { base: 'x-cano-alto', c1: '#E1545F', c2: '#5E7FB8' }),
  W('x-cano-alto-menta', 'Tênis de cano alto menta', 'calcado', 70, { base: 'x-cano-alto', c1: '#7FCBB4', c2: '#F58FB6' }),
  W('x-chinelo-listrado', 'Chinelo listrado', 'calcado', 35, { base: 'x-chinelo', c1: '#F7E7CE', c2: '#5BA7C9' }),
  W('x-galocha-amarela', 'Galocha amarela', 'calcado', 55, { base: 'x-galocha', c1: '#F8C545', c2: '#FFE79C' }),
  W('x-galocha-vinho', 'Galocha vinho', 'calcado', 55, { base: 'x-galocha', c1: '#8E3F55', c2: '#E7B65A' }),
  W('x-sandalia-flor', 'Sandália de florzinha', 'calcado', 50, { base: 'x-sandalia', c1: '#E8B27A', c2: '#F58FB6' }),
  W('x-meia-listras-rosa', 'Meia listrada', 'calcado', 30, { base: 'x-meia-listras', c1: '#FFF3E4', c2: '#F07F9E' }),
  W('x-meia-bolas-azul', 'Meia de bolinhas', 'calcado', 30, { base: 'x-meia-bolas', c1: '#8DB8EE', c2: '#FFFFFF' }),
  W('x-meia-croche-laranja', 'Meia de crochê', 'calcado', 35, { base: 'x-meia-croche', c1: '#EE9A4D', c2: '#FFE9A8' }),
  // Coisinhas de segurar (components/novo/namao.tsx)
  W('h-varinha', 'Varinha de estrela', 'mao', 110, { base: 'h-varinha', c1: '#FFC94F', c2: '#F78FB3', plus: true }),
  W('h-lampiao', 'Lampião', 'mao', 100, { base: 'h-lampiao', c1: '#6E7894', c2: '#FFB23E', plus: true }),
  W('h-balao-coracao', 'Balão de coração', 'mao', 80, { base: 'h-balao-coracao', c1: '#F2566E', c2: '#FFFFFF', plus: true }),
  W('h-girassois', 'Buquê de girassóis', 'mao', 90, { base: 'h-girassois', c1: '#FFD25A', c2: '#7FB4EE', plus: true }),
  W('h-algodao', 'Algodão-doce', 'mao', 80, { base: 'h-algodao', c1: '#FFB6D3', c2: '#BFE0FB', plus: true }),
  W('h-ukulele', 'Ukulele', 'mao', 120, { base: 'h-ukulele', c1: '#F0A24E', c2: '#F78FB3', plus: true }),
  W('h-espada', 'Espada de madeira', 'mao', 90, { base: 'h-espada', c1: '#5E7FD6', c2: '#F2566E', plus: true }),
  W('h-tridente', 'Tridente do mar', 'mao', 120, { base: 'h-tridente', c1: '#EFBE4A', c2: '#4FC3C9', plus: true }),
  W('h-cesta', 'Cesta de piquenique', 'mao', 90, { base: 'h-cesta', c1: '#D9A066', c2: '#EE6472', plus: true }),
  W('h-catavento-coral', 'Cata-vento', 'mao', 40, { base: 'h-catavento', c1: '#F0705A', c2: '#FFC1A6' }),
  W('h-raquete-laranja', 'Raquete de tênis', 'mao', 50, { base: 'h-raquete', c1: '#F29A45', c2: '#5E7FB8' }),
  W('h-pirulito-rosa', 'Pirulito gigante', 'mao', 40, { base: 'h-pirulito', c1: '#F58FB6', c2: '#FFF3F8' }),
  W('h-sorvete-morango', 'Sorvete de casquinha', 'mao', 40, { base: 'h-sorvete', c1: '#F9A9C1', c2: '#FFF3DC' }),
  W('h-balao-azul', 'Balão azul', 'mao', 35, { base: 'h-balao', c1: '#6FB3EE', c2: '#FFFFFF' }),
  W('h-lupa-ouro', 'Lupa de detetive', 'mao', 45, { base: 'h-lupa', c1: '#EFC15A', c2: '#8A5A3B' }),
  W('h-regador-menta', 'Regador de flor', 'mao', 50, { base: 'h-regador', c1: '#7FCBB4', c2: '#FFFFFF' }),
  // Chapéus de ideia (components/novo/chapeusPlus.tsx)
  W('g-abacaxi', 'Gorro de abacaxi', 'chapeu', 120, { base: 'g-abacaxi', c1: '#FFD869', c2: '#4F9A5B', plus: true }),
  W('g-sapinho', 'Touca de sapinho', 'chapeu', 140, { base: 'g-sapinho', c1: '#86CB72', c2: '#FFFFFF', plus: true }),
  W('g-planeta', 'Chapéu de planeta', 'chapeu', 160, { base: 'g-planeta', c1: '#8E7CF0', c2: '#FFC27A', plus: true }),
  W('g-barquinho', 'Barquinho de papel', 'chapeu', 110, { base: 'g-barquinho', c1: '#E8F1FC', c2: '#F2566E', plus: true }),
  W('g-elmo', 'Elmo de cavaleiro', 'chapeu', 160, { base: 'g-elmo', c1: '#C3CBDC', c2: '#E1545F', plus: true }),
  W('g-ovelha', 'Touca de ovelhinha', 'chapeu', 140, { base: 'g-ovelha', c1: '#F4ECE2', c2: '#E9C4B2', plus: true }),
  W('g-cupcake', 'Chapéu de cupcake', 'chapeu', 130, { base: 'g-cupcake', c1: '#F78FB3', c2: '#8FD3C7', plus: true }),
  W('g-cogumelo', 'Chapéu de cogumelo', 'chapeu', 130, { base: 'g-cogumelo', c1: '#E8584F', c2: '#FFF7EA', plus: true }),
  W('g-aviador', 'Gorro de aviador', 'chapeu', 140, { base: 'g-aviador', c1: '#9A6240', c2: '#F0C35A', plus: true }),
  W('g-melancia', 'Chapéu de melancia', 'chapeu', 110, { base: 'g-melancia', c1: '#FF6B7F', c2: '#4FA35F', plus: true }),
  W('g-vaquinha', 'Touca de vaquinha', 'chapeu', 140, { base: 'g-vaquinha', c1: '#FFFDF8', c2: '#5B4A55', plus: true }),
  W('g-ovo', 'Ovo frito na cabeça', 'chapeu', 110, { base: 'g-ovo', c1: '#FFFFFF', c2: '#FFC23D', plus: true }),
  W('g-pirata', 'Tricórnio de pirata', 'chapeu', 150, { base: 'g-pirata', c1: '#3B3850', c2: '#F0C35A', plus: true }),
  // coleção Plus: roupas comuns com capricho (components/novo/comuns.tsx)
  W('u-colegio', 'Jaqueta de colégio azul', 'roupa', 220, { base: 'u-colegio', c1: '#5B8FCC', c2: '#FFFFFF', plus: true }),
  W('u-cardiga-laco', 'Cardigã marinho com laço', 'roupa', 210, { base: 'u-cardiga-laco', c1: '#46568A', c2: '#E8606A', plus: true }),
  W('u-xadrez-escura', 'Camisa xadrez grafite', 'roupa', 190, { base: 'u-xadrez-escura', c1: '#474D5E', c2: '#8E97AD', plus: true }),
  W('u-trico-marinheiro', 'Tricô com gola e laço', 'roupa', 210, { base: 'u-trico-marinheiro', c1: '#E8BFA2', c2: '#5FA77F', plus: true }),
  W('u-jeans-pelo', 'Jaqueta jeans de pelinho', 'roupa', 230, { base: 'u-jeans-pelo', c1: '#6F9BCB', c2: '#FFF4E2', plus: true }),
  W('u-safari', 'Colete de bolsos', 'roupa', 200, { base: 'u-safari', c1: '#C6A17B', c2: '#FFF3DC', plus: true }),
  W('u-colete-losangos', 'Colete de losangos', 'roupa', 200, { base: 'u-colete-losangos', c1: '#6F9A85', c2: '#E8857A', plus: true }),
  W('u-trench', 'Trench coat', 'roupa', 240, { base: 'u-trench', c1: '#DDBF95', c2: '#A5704A', plus: true }),
  W('u-cardiga-rosa', 'Cardigã rosa de botões', 'roupa', 200, { base: 'u-cardiga-rosa', c1: '#F2AFC0', c2: '#E0567C', plus: true }),
  W('u-corta-vento', 'Corta-vento', 'roupa', 200, { base: 'u-corta-vento', c1: '#4FA8A6', c2: '#F58D6E', plus: true }),
  W('u-tropical', 'Camisa tropical', 'roupa', 190, { base: 'u-tropical', c1: '#9BDDE6', c2: '#F58B94', plus: true }),
  W('u-suspensorio', 'Camisa com suspensório', 'roupa', 200, { base: 'u-suspensorio', c1: '#7C98C6', c2: '#33456F', plus: true }),
  W('u-sherpa', 'Jaqueta forrada marrom', 'roupa', 230, { base: 'u-sherpa', c1: '#85685F', c2: '#FFF1DD', plus: true }),
  W('u-polo-xadrez', 'Polo de gola xadrez', 'roupa', 170, { base: 'u-polo-xadrez', c1: '#3C446B', c2: '#7E97DD', plus: true }),
  W('u-vestido-vichy', 'Vestido vichy azul', 'roupa', 210, { base: 'u-vestido-vichy', c1: '#8FB9EC', c2: '#EE6B7E', plus: true }),
  W('u-tenis', 'Suéter de tênis', 'roupa', 200, { base: 'u-tenis', c1: '#FFF7E6', c2: '#3F558F', plus: true }),
  W('u-colegio-aberta', 'Jaqueta de colégio preta', 'roupa', 230, { base: 'u-colegio-aberta', c1: '#333F52', c2: '#9CCBF2', plus: true }),
  W('u-tweed', 'Conjunto de tweed', 'roupa', 250, { base: 'u-tweed', c1: '#F2BCC9', c2: '#FFFFFF', plus: true }),
  W('u-bomber', 'Jaqueta bomber', 'roupa', 220, { base: 'u-bomber', c1: '#7F9066', c2: '#F0935E', plus: true }),
  W('u-jardineira-veludo', 'Jardineira de veludo', 'roupa', 210, { base: 'u-jardineira-veludo', c1: '#C98552', c2: '#6E94C8', plus: true }),
  W('u-raglan', 'Camiseta raglan', 'roupa', 160, { base: 'u-raglan', c1: '#3E4A78', c2: '#F07F86', plus: true }),
  W('u-rugby', 'Camisa de rúgbi', 'roupa', 180, { base: 'u-rugby', c1: '#4F9A78', c2: '#FFE3A3', plus: true }),
  W('u-poa', 'Blusa de bolinhas', 'roupa', 180, { base: 'u-poa', c1: '#E06476', c2: '#3C4468', plus: true }),
  W('u-vestido-jeans', 'Vestido jeans com cinto', 'roupa', 220, { base: 'u-vestido-jeans', c1: '#84A9D8', c2: '#A5704A', plus: true }),
  W('u-moletom-ziper', 'Moletom de zíper', 'roupa', 190, { base: 'u-moletom-ziper', c1: '#48639F', c2: '#FFC95E', plus: true }),
  W('u-jaqueta-caramelo', 'Jaqueta caramelo', 'roupa', 240, { base: 'u-jaqueta-caramelo', c1: '#B97C4F', c2: '#FFF1DC', plus: true }),
  W('s-barra-dobrada', 'Short jeans de barra dobrada', 'short', 130, { base: 's-barra-dobrada', c1: '#6E97CB', c2: '#A5704A', plus: true }),
  W('s-veludo', 'Short de veludo', 'short', 130, { base: 's-veludo', c1: '#C98552', c2: '#FFFFFF', plus: true }),
  W('s-esportivo', 'Short esportivo', 'short', 120, { base: 's-esportivo', c1: '#3E4F86', c2: '#FFFFFF', plus: true }),
  W('s-alfaiataria', 'Short de alfaiataria', 'short', 140, { base: 's-alfaiataria', c1: '#C9C2B8', c2: '#7A5A48', plus: true }),
  W('s-saia-xadrez', 'Saia xadrez de pregas', 'short', 150, { base: 's-saia-xadrez', c1: '#C4505F', c2: '#4A3350', plus: true }),
  W('s-saia-botoes', 'Saia de botões', 'short', 140, { base: 's-saia-botoes', c1: '#D9A35E', c2: '#FFFFFF', plus: true }),
  W('v-varsity', 'Jaqueta varsity de estrela', 'roupa', 230, { base: 'v-varsity', c1: '#E1545F', c2: '#FFF4E2', plus: true }),
  W('v-xadrez-aberta', 'Camisa xadrez aberta', 'roupa', 190, { base: 'v-xadrez-aberta', c1: '#F2A65A', c2: '#D9534F', plus: true }),
  W('v-colete-trico', 'Colete de tricô', 'roupa', 200, { base: 'v-colete-trico', c1: '#6E97C9', c2: '#FFD98A', plus: true }),
  W('v-blazer', 'Blazer de colégio', 'roupa', 240, { base: 'v-blazer', c1: '#34446B', c2: '#8FA7D6', plus: true }),
  W('v-parka', 'Parka de pelinho', 'roupa', 240, { base: 'v-parka', c1: '#B9C48A', c2: '#FFF4E2', plus: true }),
  W('v-beisebol', 'Camisa de beisebol', 'roupa', 180, { base: 'v-beisebol', c1: '#4E6CB5', c2: '#E1545F', plus: true }),
  W('v-jeans-coracoes', 'Jaqueta jeans de corações', 'roupa', 230, { base: 'v-jeans-coracoes', c1: '#6F9FD3', c2: '#F2566E', plus: true }),
  W('v-nordico', 'Suéter nórdico', 'roupa', 210, { base: 'v-nordico', c1: '#C6414F', c2: '#FFF6E9', plus: true }),
  W('v-comissaria', 'Uniforme de comissária', 'roupa', 250, { base: 'v-comissaria', c1: '#3E5A9E', c2: '#F2566E', plus: true }),
  W('v-tunica-sol', 'Túnica do sol', 'roupa', 260, { base: 'v-tunica-sol', c1: '#EFBE4A', c2: '#4FC3C9', plus: true }),
  W('s-girassol', 'Short jeans de girassol', 'short', 140, { base: 's-girassol', c1: '#4A6EA8', c2: '#FFFFFF', plus: true }),
  W('s-galaxia', 'Short de galáxia', 'short', 150, { base: 's-galaxia', c1: '#4B3F8F', c2: '#FFFFFF', plus: true }),
  W('s-nuvens', 'Short de nuvens', 'short', 130, { base: 's-nuvens', c1: '#8CC4F2', c2: '#FFFFFF', plus: true }),
  W('s-saia-arcoiris', 'Saia arco-íris', 'short', 160, { base: 's-saia-arcoiris', c1: '#FF8FA8', c2: '#FFFFFF', plus: true }),
  W('s-saia-tortinha', 'Saia de tortinha', 'short', 150, { base: 's-saia-tortinha', c1: '#F1C48C', c2: '#FF9DB8', plus: true }),
  W('s-remendos', 'Short de remendos', 'short', 140, { base: 's-remendos', c1: '#6D93C7', c2: '#FFFFFF', plus: true }),
  // coleção Plus: uma ideia por peça (components/novo/luxo.tsx)
  W('v-morango', 'Vestido de morango', 'roupa', 210, { base: 'v-morango', c1: '#F0566A', c2: '#5DB56B', plus: true }),
  W('v-por-do-sol', 'Vestido pôr do sol', 'roupa', 240, { base: 'v-por-do-sol', c1: '#F58CA6', c2: '#FFC27A', plus: true }),
  W('v-cogumelo', 'Vestido de cogumelo', 'roupa', 220, { base: 'v-cogumelo', c1: '#E8584F', c2: '#FFF4E1', plus: true }),
  W('v-galaxia', 'Vestido galáxia', 'roupa', 250, { base: 'v-galaxia', c1: '#362F7E', c2: '#FFE39A', plus: true }),
  W('v-margarida', 'Vestido de margarida', 'roupa', 210, { base: 'v-margarida', c1: '#FFD04F', c2: '#FFFFFF', plus: true }),
  W('v-aquario', 'Vestido aquário', 'roupa', 240, { base: 'v-aquario', c1: '#6CC3EC', c2: '#FF9B57', plus: true }),
  W('v-cupcake', 'Vestido de cupcake', 'roupa', 230, { base: 'v-cupcake', c1: '#F48FB1', c2: '#8FD3C7', plus: true }),
  W('v-carnaval', 'Fantasia de carnaval', 'roupa', 280, { base: 'v-carnaval', c1: '#EE4F8B', c2: '#FFC94F', plus: true }),
  W('v-nuvem', 'Suéter arco-íris na nuvem', 'roupa', 180, { base: 'v-nuvem', c1: '#8EC5F2', c2: '#FFFFFF', plus: true }),
  W('v-joaninha', 'Vestido de joaninha', 'roupa', 200, { base: 'v-joaninha', c1: '#EB4B52', c2: '#3B3445', plus: true }),
  W('v-principe', 'Farda de príncipe', 'roupa', 250, { base: 'v-principe', c1: '#FFFFFF', c2: '#3E4F9E', plus: true }),
  W('v-girassol', 'Vestido de girassóis', 'roupa', 220, { base: 'v-girassol', c1: '#FFD25A', c2: '#6FAE6A', plus: true }),
  W('v-pipoca', 'Balde de pipoca', 'roupa', 200, { base: 'v-pipoca', c1: '#EB4B52', c2: '#FFE09A', plus: true }),
  W('v-heroi', 'Traje de super-herói', 'roupa', 250, { base: 'v-heroi', c1: '#7B5BE0', c2: '#FF7F8E', plus: true }),
  W('v-cisne', 'Tutu de cisne', 'roupa', 260, { base: 'v-cisne', c1: '#FFFFFF', c2: '#8FC8F5', plus: true }),
  W('v-campo', 'Vestido casinha no campo', 'roupa', 240, { base: 'v-campo', c1: '#82C77C', c2: '#BFE4F8', plus: true }),
  W('v-donut', 'Suéter de rosquinha', 'roupa', 180, { base: 'v-donut', c1: '#F58FB6', c2: '#E2A868', plus: true }),
  W('v-circo', 'Casaca do circo', 'roupa', 240, { base: 'v-circo', c1: '#DE4452', c2: '#F6C453', plus: true }),
  W('v-limonada', 'Vestido de limonada', 'roupa', 210, { base: 'v-limonada', c1: '#FFE27A', c2: '#6DBB6E', plus: true }),
  W('v-hanbok', 'Hanbok de festa', 'roupa', 250, { base: 'v-hanbok', c1: '#F0708E', c2: '#F7A6B8', plus: true }),
  W('v-cacto', 'Cacto no vaso', 'roupa', 220, { base: 'v-cacto', c1: '#6DBB7A', c2: '#DE8A62', plus: true }),
  W('v-pirata', 'Casaco de pirata', 'roupa', 240, { base: 'v-pirata', c1: '#A8364A', c2: '#F6C453', plus: true }),
  W('v-melancia', 'Vestido de melancia', 'roupa', 210, { base: 'v-melancia', c1: '#FF7087', c2: '#63B871', plus: true }),
  W('v-patchwork', 'Jardineira de retalhos', 'roupa', 210, { base: 'v-patchwork', c1: '#6E9AD8', c2: '#FF9F7A', plus: true }),
  W('v-cavaleiro', 'Armadura de cavaleiro', 'roupa', 260, { base: 'v-cavaleiro', c1: '#4F7FD6', c2: '#E0596B', plus: true }),
  W('v-ovo', 'Moletom de ovo frito', 'roupa', 180, { base: 'v-ovo', c1: '#8A9CEB', c2: '#FFC23D', plus: true }),
  W('v-detetive', 'Casaco de detetive', 'roupa', 230, { base: 'v-detetive', c1: '#D9A56A', c2: '#7A4A32', plus: true }),
  W('v-piquenique', 'Vestido de piquenique', 'roupa', 210, { base: 'v-piquenique', c1: '#EE6472', c2: '#FFFFFF', plus: true }),
  W('v-gala-estrelas', 'Smoking de estrelas', 'roupa', 240, { base: 'v-gala-estrelas', c1: '#33407F', c2: '#FFE39A', plus: true }),
  ...vestir('n-bailarina', 'Tutu de bailarina', 'roupa', 200, [['rosa', 'rosa', '#F49BC0', '#FFFFFF'], ['lilas', 'lilás', '#B9A3F0', '#FFE27A'], ['azul', 'azul', '#8FC3F0', '#FFFFFF']], { plus: true }),
  ...vestir('n-gala', 'Vestido de gala', 'roupa', 240, [['vinho', 'vinho', '#B23A62', '#F6C453'], ['azul', 'azul-noite', '#3E4A9E', '#F2B8D0'], ['champanhe', 'champanhe', '#F3D9B8', '#E88AA8']], { plus: true }),
  ...vestir('n-kimono', 'Quimono de cerejeira', 'roupa', 220, [['rosa', 'rosa', '#F7C4D4', '#B04A72'], ['azul', 'azul', '#6E8FD6', '#F49BB8'], ['verde', 'verde', '#9ED3B0', '#E8606A']], { plus: true }),
  ...vestir('n-sereia', 'Roupa de sereia', 'roupa', 240, [['turquesa', 'turquesa', '#43BFB4', '#F7A9C4'], ['lilas', 'lilás', '#A58BE8', '#8FE0D8'], ['rosa', 'rosa', '#EE7FA8', '#FFE27A']], { plus: true }),
  ...vestir('n-gorro', 'Gorro de pompom', 'chapeu', 60, [['lilas', 'lilás', '#A996EC', '#FFFFFF'], ['amarelo', 'amarelo', '#F6C453', '#FFFFFF'], ['verde', 'verde', '#5DAE7C', '#FFFFFF'], ['azul', 'azul', '#7EB6E8', '#FFFFFF'], ['rosa', 'rosa', '#F49BB8', '#FFFFFF'], ['creme', 'creme', '#F2E6D2', '#F49BB8']]),
  ...vestir('n-bone', 'Boné', 'chapeu', 55, [['vermelho', 'vermelho', '#E8606A', '#FFFFFF'], ['azul', 'azul', '#5E7FB8', '#F6C453']]),
  ...vestir('n-balde', 'Chapéu de pescador', 'chapeu', 55, [['amarelo', 'amarelo', '#F6C453', '#FFFFFF'], ['verde', 'verde', '#7CCB8E', '#FFFFFF']]),
  ...vestir('n-boina', 'Boina', 'chapeu', 50, [['vermelha', 'vermelha', '#E8606A', '#FFFFFF'], ['preta', 'preta', '#3E3A4A', '#FFFFFF']]),
  ...vestir('n-laco', 'Laço', 'chapeu', 35, [['rosa', 'rosa', '#F49BB0', '#FFFFFF'], ['vermelho', 'vermelho', '#E8606A', '#FFFFFF']]),
  W('n-flores', 'Coroa de florzinhas', 'chapeu', 50, { base: 'n-flores', c1: '#F7A6B8', c2: '#FFFFFF' }),
  ...vestir('n-festa', 'Chapéu de festa', 'chapeu', 40, [['azul', 'azul', '#7EB6E8', '#F6C453'], ['rosa', 'rosa', '#F49BB0', '#FFFFFF']]),
  W('n-coroa', 'Coroa dourada', 'chapeu', 120, { base: 'n-coroa', c1: '#F6C445', c2: '#E8606A', plus: true }),
  W('n-noel', 'Gorro de Papai Noel', 'chapeu', 60, { base: 'n-noel', c1: '#E04A4A', c2: '#FFFFFF' }),
  W('n-rena', 'Tiara de rena', 'chapeu', 50, { base: 'n-rena', c1: '#A8744F', c2: '#E04A4A' }),
  ...vestir('n-fedora', 'Chapéu fedora', 'chapeu', 70, [['grafite', 'grafite', '#5A5862', '#BDBBC4'], ['verde', 'verde', '#7CCB6E', '#C2EBB6'], ['oliva', 'oliva', '#7C7A32', '#CDA94A'], ['lilas', 'lilás', '#B8B1EA', '#E6E2FA'], ['branco', 'branco', '#ECEFF3', '#F29BA8'], ['azul', 'azul', '#6FB2F0', '#F29BA8']]),
  ...vestir('n-tiara', 'Tiara de princesa', 'chapeu', 65, [['lilas', 'lilás', '#BDB1F2', '#8F7EE6'], ['rosa', 'rosa', '#F6B3CB', '#EE6F9C'], ['azul', 'azul', '#B5D6F6', '#6FA8E8'], ['dourada', 'dourada', '#F6CF5A', '#F08A5D'], ['prata', 'prata', '#E3E6EC', '#9FB2CC'], ['verde', 'verde', '#C2E5B3', '#6EBB5C']]),
  ...vestir('n-redondo', 'Óculos redondo', 'oculos', 45, [['preto', 'preto', '#3A3440', '#FFFFFF'], ['dourado', 'dourado', '#D9A53A', '#FFFFFF']]),
  W('n-coracao', 'Óculos de coração', 'oculos', 55, { base: 'n-coracao', c1: '#F06E8E', c2: '#FFB3CF' }),
  W('n-estrela', 'Óculos de estrela', 'oculos', 55, { base: 'n-estrela', c1: '#F6C445', c2: '#FFE9A3' }),
  ...vestir('n-quadrado', 'Óculos quadrado', 'oculos', 55, [['preto', 'preto', '#2E2A30', '#FFFFFF'], ['marrom', 'marrom', '#9A5B3A', '#FFFFFF'], ['vermelho', 'vermelho', '#E8504A', '#FFFFFF'], ['turquesa', 'turquesa', '#5FC8D2', '#FFFFFF'], ['rosa', 'rosa', '#EE7FC0', '#FFFFFF'], ['roxo', 'roxo', '#9E86E0', '#FFFFFF']]),
  ...vestir('n-cachecol', 'Cachecol', 'acessorio', 45, [['vermelho', 'vermelho', '#E8606A', '#FFFFFF'], ['azul', 'azul', '#7EB6E8', '#FFFFFF'], ['natal', 'natalino', '#FFF6E8', '#3E9E6A']]),
  ...vestir('n-bandana', 'Bandana', 'acessorio', 35, [['vermelha', 'vermelha', '#E8606A', '#FFFFFF'], ['azul', 'azul', '#5E7FB8', '#FFFFFF']]),
  ...vestir('n-gravata', 'Gravata-borboleta', 'acessorio', 35, [['vermelha', 'vermelha', '#E8606A', '#FFFFFF'], ['preta', 'preta', '#3E3A4A', '#FFFFFF']]),
  ...vestir('n-sininho', 'Coleira de sininho', 'acessorio', 40, [['vermelha', 'vermelha', '#D9474F', '#F6C445'], ['verde', 'verde', '#3E9E6A', '#F6C445']]),
  ...vestir('n-coleira', 'Coleira com plaquinha', 'acessorio', 30, [['vermelha', 'vermelha', '#E8606A', '#F6C445'], ['azul', 'azul', '#5E7FB8', '#F6C445']]),
];

export const KIT_ITEMS: Item[] = [
  // Quarto
  ...moveis('cama', 'Cama', 'movel', 130, 44, [
    ['rosa', 'rosa', '#FF9FC2', '#FFE3EC'],
    ['azul', 'azul', '#7FB8F0', '#E6F1FB'],
    ['lilas', 'lilás', '#C3A6F2', '#F1E9FF'],
    ['menta', 'menta', '#7FD8BE', '#E9FAF1'],
    ['amarela', 'amarela', '#FFD66B', '#FFF7D6'],
  ]),
  ...moveis('banheira', 'Banheira de madeira', 'movel', 90, 30, [MAD, ['clara', 'clara', '#E2B98C', '#C9CDD6'], ['rosa', 'rosa', '#F0A9B8', '#FFFFFF']]),
  ...moveis('cadeira', 'Cadeira', 'movel', 40, 15, [MAD, ['branca', 'branca', '#F2EEE8', '#C98A5B'], ['menta', 'menta', '#9FE3CF', '#FFFFFF']]),
  ...moveis('banquinho', 'Banquinho', 'movel', 25, 13, [MAD, ['rosa', 'rosa', '#FFB3CC', '#FFFFFF']]),
  ...moveis('criado', 'Criado-mudo com abajur', 'movel', 45, 14, [BR, MAD, ['rosa', 'rosa', '#FFC2D6', '#FFFFFF'], ['azul', 'azul', '#A9D4F5', '#FFF3B0']]),
  ...moveis('guarda-roupa', 'Guarda-roupa', 'movel', 140, 25, [BR, ['rosa', 'rosa', '#FFB3CC', '#FFFFFF'], MAD, ['lilas', 'lilás', '#C9B5F0', '#FFE27A']], { level: 2 }),
  ...moveis('comoda', 'Cômoda', 'movel', 100, 30, [BR, ['rosa', 'rosa', '#FFC2D6', '#7FB8F0'], MAD, ['menta', 'menta', '#9FE3CF', '#FF9FC2']]),
  ...moveis('espelho', 'Espelho de pé', 'movel', 60, 13, [
    ['dourado', 'dourado', '#F2C14E', '#FF9FC2'],
    ['rosa', 'rosa', '#FF9FC2', '#FFFFFF'],
    ['branco', 'branco', '#F7F3EE', '#B399F0'],
  ]),
  ...moveis(
    'penteadeira',
    'Penteadeira',
    'movel',
    120,
    28,
    [
      ['rosa', 'rosa', '#FFC2D6', '#FF9FC2'],
      ['branca', 'branca', '#F7F3EE', '#B399F0'],
      ['lilas', 'lilás', '#D7C2FF', '#FFE27A'],
    ],
    { level: 3 },
  ),
  // Sala
  ...moveis('sofa', 'Sofá', 'movel', 140, 40, [
    ['rosa', 'rosa', '#FF9FC2', '#FFF3B0'],
    ['azul', 'azul', '#7FB8F0', '#FFD66B'],
    ['verde', 'verde', '#7FD8BE', '#FF9FC2'],
    ['amarelo', 'amarelo', '#FFD66B', '#7FB8F0'],
    ['lilas', 'lilás', '#C3A6F2', '#FFFFFF'],
    ['vermelho', 'vermelho', '#E2547A', '#FFE3EA'],
  ]),
  ...moveis('poltrona', 'Poltrona', 'movel', 80, 22, [
    ['rosa', 'rosa', '#FF9FC2', '#FFF3B0'],
    ['azul', 'azul', '#7FB8F0', '#FFFFFF'],
    ['verde', 'verde', '#7FD8BE', '#FFE27A'],
    ['vermelha', 'vermelha', '#E2547A', '#F7E3C8'],
  ]),
  ...moveis('mesa-centro', 'Mesinha de centro', 'movel', 50, 24, [MAD, BR, ['rosa', 'rosa', '#FFC2D6', '#FFFFFF']]),
  ...moveis(
    'estante',
    'Estante de livros',
    'movel',
    110,
    23,
    [
      ['madeira', 'de madeira', '#B98258', '#FF9FC2'],
      ['branca', 'branca', '#E8E2DA', '#7FB8F0'],
      ['rosa', 'rosa', '#F7A8C2', '#FFE27A'],
    ],
    { level: 2 },
  ),
  ...moveis('rack-tv', 'TV com rack', 'movel', 120, 30, [MAD, BR, ['azul', 'azul', '#A9D4F5', '#FF9FC2']], { level: 3 }),
  ...moveis('luminaria', 'Luminária de pé', 'movel', 50, 10, [
    ['amarela', 'amarela', '#FFE27A', '#FFFFFF'],
    ['rosa', 'rosa', '#FF9FC2', '#FFFFFF'],
    ['menta', 'menta', '#9FE3CF', '#FFFFFF'],
    ['branca', 'branca', '#F7F3EE', '#FFFFFF'],
  ]),
  // Cozinha
  ...moveis(
    'mesa-jantar',
    'Mesa com cadeiras',
    'movel',
    110,
    34,
    [
      ['vermelha', 'xadrez vermelho', '#F0525F', '#F7D9A8'],
      ['azul', 'azul', '#7FB8F0', '#FFFFFF'],
      ['rosa', 'rosa', '#FF9FC2', '#FFF3B0'],
    ],
    { level: 2 },
  ),
  ...moveis(
    'geladeira',
    'Geladeira retrô',
    'movel',
    120,
    15,
    [
      ['menta', 'menta', '#9FE3CF', '#FFFFFF'],
      ['rosa', 'rosa', '#FFB3CC', '#FFFFFF'],
      ['azul', 'azul', '#A9D4F5', '#FFFFFF'],
      ['amarela', 'amarela', '#FFE08A', '#FFFFFF'],
    ],
    { level: 3 },
  ),
  ...moveis(
    'fogao',
    'Fogão com panelinha',
    'movel',
    100,
    21,
    [
      ['branco', 'branco', '#F7F3EE', '#E2547A'],
      ['menta', 'menta', '#9FE3CF', '#FF9A4D'],
      ['rosa', 'rosa', '#FFC2D6', '#7FB8F0'],
    ],
    { level: 3 },
  ),
  // Cantinho do hamster
  ...moveis('torre', 'Torre de brincar', 'movel', 120, 23, [
    ['rosa', 'rosa', '#FF9FC2', '#7FB8F0'],
    ['azul', 'azul', '#7FB8F0', '#FFD66B'],
    ['verde', 'verde', '#7FD8BE', '#FF9FC2'],
  ]),
  ...moveis('casinha', 'Casinha de cachorro', 'movel', 80, 22, [
    ['vermelha', 'vermelha', '#E2547A', '#FFD66B'],
    ['azul', 'azul', '#5B8DEF', '#FF9FC2'],
    ['verde', 'verde', '#5FBF77', '#FFD66B'],
  ]),
  // rodinha de exercício é coisa de hamster: fora da loja (fica só no catálogo para não quebrar inventários antigos)
  ...moveis('rodinha', 'Rodinha nova', 'movel', 60, 20, [
    ['rosa', 'rosa', '#FF86AC', '#FFD66B'],
    ['azul', 'azul', '#5B8DEF', '#FFFFFF'],
    ['menta', 'menta', '#3FB8A0', '#FFE27A'],
  ], { souvenir: true }),
  ...moveis('tubo', 'Túnel colorido', 'movel', 70, 28, [
    ['rosa', 'rosa e azul', '#FF9FC2', '#7FB8F0'],
    ['verde', 'verde e amarelo', '#7FD8BE', '#FFD66B'],
    ['roxo', 'roxo e rosa', '#B399F0', '#FF9FC2'],
  ]),
  ...moveis('almofada', 'Caminha almofadada', 'movel', 45, 22, [
    ['rosa', 'rosa', '#FF9FC2', '#FFFFFF'],
    ['azul', 'azul', '#7FB8F0', '#FFE27A'],
    ['lilas', 'lilás', '#C3A6F2', '#FF9FC2'],
  ]),
  // Parede
  ...moveis('relogio', 'Relógio cuco', 'decor', 70, 10, [['madeira', '', '#FF9FC2', '#F2C14E']], { level: 2 }),
  ...moveis('prateleira', 'Prateleira enfeitada', 'decor', 55, 26, [MAD, ['branca', 'branca', '#F7F3EE', '#7FB8F0'], ['rosa', 'rosa', '#FFB3CC', '#FFFFFF']]),
  ...moveis('quadro', 'Quadro de paisagem', 'decor', 40, 16, [
    ['dourado', 'dourado', '#F2C14E', '#BFE3FF'],
    ['madeira', 'de madeira', '#C98A5B', '#FFE7C7'],
    ['rosa', 'rosa', '#FF9FC2', '#DDF0FF'],
  ]),
  ...moveis('quadro-coracao', 'Quadro de coração', 'decor', 35, 11, [
    ['rosa', 'rosa', '#FF86AC', '#FFF0F4'],
    ['dourado', 'dourado', '#F2C14E', '#FFF8EC'],
  ]),
  ...moveis('quadro-hami', 'Retrato do Lumbi', 'decor', 45, 12, [
    ['madeira', 'de madeira', '#C98A5B', '#DDF0FF'],
    ['rosa', 'rosa', '#FF9FC2', '#FFF6E8'],
  ]),
  ...moveis('planta-pendurada', 'Planta pendurada', 'decor', 45, 11, [
    ['rosa', 'em vaso rosa', '#FF9FC2', '#FFFFFF'],
    ['branca', 'em vaso branco', '#F7F3EE', '#FFFFFF'],
    ['terracota', 'em vaso de barro', '#D9825B', '#FFFFFF'],
  ]),
  ...moveis('luminaria-teto', 'Luminária pendente', 'decor', 45, 10, [
    ['amarela', 'amarela', '#FFD66B', '#FFFFFF'],
    ['rosa', 'rosa', '#FF9FC2', '#FFFFFF'],
    ['menta', 'menta', '#9FE3CF', '#FFFFFF'],
  ]),
  ...moveis('varal', 'Varal de fotos', 'decor', 50, 46, [['rosa', '', '#FF9FC2', '#B399F0']], { level: 2 }),
  // Plantas, tapetes e fofuras
  ...moveis('planta-grande', 'Planta grande', 'decor', 55, 15, [
    ['terracota', 'no vaso de barro', '#D9825B', '#FFFFFF'],
    ['branca', 'no vaso branco', '#F7F3EE', '#FFFFFF'],
    ['rosa', 'no vaso rosa', '#FF9FC2', '#FFFFFF'],
    ['azul', 'no vaso azul', '#7FB8F0', '#FFFFFF'],
  ]),
  ...moveis('vaso-flores', 'Vaso de flores', 'decor', 30, 9, [
    ['azul', 'azul', '#7FB8F0', '#B399F0'],
    ['rosa', 'rosa', '#FF9FC2', '#FFFFFF'],
    ['amarelo', 'amarelo', '#FFD66B', '#FF86AC'],
  ]),
  ...moveis('tapete', 'Tapete redondo', 'movel', 60, 52, [
    ['rosa', 'rosa', '#FF9FC2', '#FFE3EC'],
    ['azul', 'azul', '#7FB8F0', '#E6F1FB'],
    ['verde', 'verde', '#7FD8BE', '#E9FAF1'],
    ['lilas', 'lilás', '#C3A6F2', '#F1E9FF'],
    ['amarelo', 'amarelo', '#FFD66B', '#FFF7D6'],
    ['vermelho', 'vermelho', '#E2547A', '#F7E3C8'],
  ]),
  ...moveis('tapete-retangulo', 'Tapete estampado', 'movel', 80, 60, [
    ['vermelho', 'vermelho', '#E2547A', '#F7D9A8'],
    ['azul', 'azul', '#5B8DEF', '#E6F1FB'],
    ['verde', 'verde', '#5FBF77', '#F7F3EE'],
    ['rosa', 'rosa', '#FF86AC', '#FFF0F4'],
  ]),
  ...moveis(
    'tapete-coracao',
    'Tapete de coração',
    'movel',
    60,
    44,
    [
      ['rosa', 'rosa', '#FF86AC', '#FFFFFF'],
      ['vermelho', 'vermelho', '#E2547A', '#FFE3EA'],
    ],
    { plus: true },
  ),
  ...moveis('ursinho', 'Ursinho de pelúcia', 'decor', 40, 11, [
    ['caramelo', 'caramelo', '#C98A5B', '#FF9FC2'],
    ['rosa', 'rosa', '#FFB3CC', '#7FB8F0'],
    ['branco', 'branco', '#F2EDE6', '#E2547A'],
  ]),
  ...moveis('cesto', 'Cesto de novelos', 'decor', 35, 12, [['rosa', '', '#FF9FC2', '#7FB8F0']]),
  ...moveis('bau', 'Baú de brinquedos', 'movel', 70, 19, [
    ['azul', 'azul', '#7FB8F0', '#FFD66B'],
    ['rosa', 'rosa', '#FF9FC2', '#FFFFFF'],
    ['madeira', 'de madeira', '#C98A5B', '#FFD66B'],
  ]),
  // ---------- Coleção Plus: as peças mais especiais ----------
  ...moveis(
    'cama-dossel',
    'Cama com dossel e luzinhas',
    'movel',
    220,
    44,
    [
      ['rosa', 'rosa', '#FF9FC2', '#FFE3EC'],
      ['lilas', 'lilás', '#C3A6F2', '#F1E9FF'],
      ['azul', 'azul', '#7FB8F0', '#E6F1FB'],
    ],
    { plus: true },
  ),
  ...moveis(
    'castelinho',
    'Castelinho do cachorrinho',
    'movel',
    180,
    24,
    [
      ['rosa', 'rosa', '#FF9FC2', '#F7F3EE'],
      ['azul', 'azul', '#7FB8F0', '#F7F3EE'],
    ],
    { plus: true },
  ),
  ...moveis(
    'balanco',
    'Balanço de flores',
    'movel',
    120,
    22,
    [
      ['rosa', 'rosa', '#FF9FC2', '#FFFFFF'],
      ['verde', 'verde', '#7FD8BE', '#FFFFFF'],
    ],
    { plus: true },
  ),
  ...moveis(
    'escorregador',
    'Escorregador',
    'movel',
    120,
    26,
    [
      ['rosa', 'rosa', '#FF9FC2', '#7FB8F0'],
      ['amarelo', 'amarelo', '#FFD66B', '#FF86AC'],
    ],
    { plus: true },
  ),
  ...moveis(
    'poltrona-ovo',
    'Poltrona ovo suspensa',
    'movel',
    160,
    20,
    [
      ['rosa', 'rosa', '#FF9FC2', '#FFFFFF'],
      ['azul', 'azul', '#7FB8F0', '#FFE27A'],
    ],
    { plus: true },
  ),
  ...moveis(
    'tenda',
    'Cabaninha com luzes',
    'movel',
    140,
    24,
    [
      ['rosa', 'rosa', '#FFC2D6', '#FF86AC'],
      ['menta', 'menta', '#BFF2EA', '#3FB8A0'],
    ],
    { plus: true },
  ),
  ...moveis(
    'sofa-nuvem',
    'Sofá nuvem',
    'movel',
    180,
    40,
    [
      ['branco', 'branco', '#F2F4FA', '#FF9FC2'],
      ['rosa', 'rosa', '#FFD6E4', '#FFD34D'],
    ],
    { plus: true },
  ),
  ...moveis(
    'mesa-cha',
    'Mesa do chá da tarde',
    'movel',
    150,
    32,
    [
      ['rosa', 'rosa', '#FF9FC2', '#FFFFFF'],
      ['azul', 'azul', '#7FB8F0', '#FFFFFF'],
    ],
    { plus: true },
  ),
  ...moveis(
    'piano',
    'Piano de cauda',
    'movel',
    200,
    36,
    [
      ['branco', 'branco', '#F7F3EE', '#FF9FC2'],
      ['preto', 'preto', '#2E2A36', '#F0525F'],
    ],
    { plus: true },
  ),
  ...moveis(
    'aquario',
    'Aquário com peixinhos',
    'movel',
    170,
    22,
    [
      ['madeira', 'de madeira', '#C98A5B', '#7FB8F0'],
      ['branco', 'branco', '#F7F3EE', '#FF86AC'],
    ],
    { plus: true },
  ),
  ...moveis('neon-coracao', 'Neon de coração', 'decor', 90, 13, [['rosa', '', '#FF6FB0', '#FFFFFF']], { plus: true }),
  ...moveis('neon-estrela', 'Neon de estrela', 'decor', 90, 13, [['amarela', '', '#FFD34D', '#FFFFFF']], { plus: true }),
  ...moveis('neon-lua', 'Neon de lua', 'decor', 90, 13, [['azul', '', '#7FC4F5', '#FFFFFF']], { plus: true }),
  ...moveis(
    'varal-luzes',
    'Varal de luzinhas e estrelas',
    'decor',
    80,
    46,
    [
      ['rosa', 'rosa', '#FF9FC2', '#FFE27A'],
      ['azul', 'azul', '#7FB8F0', '#FFE27A'],
    ],
    { plus: true },
  ),
  ...moveis(
    'estante-casinha',
    'Estante casinha',
    'movel',
    160,
    22,
    [
      ['rosa', 'rosa', '#FFC2D6', '#FF86AC'],
      ['menta', 'menta', '#9FE3CF', '#FF9FC2'],
    ],
    { plus: true },
  ),
  ...moveis(
    'arco-flores',
    'Arco de flores',
    'movel',
    160,
    30,
    [
      ['rosa', 'rosa', '#FF9FC2', '#B399F0'],
      ['amarelo', 'amarelo', '#FFD66B', '#FF86AC'],
    ],
    { plus: true },
  ),
  ...moveis(
    'tapete-nuvem',
    'Tapete nuvem',
    'movel',
    100,
    50,
    [
      ['branco', 'branco', '#F2F4FA', '#FFD34D'],
      ['azul', 'azul', '#CFE6FB', '#FFFFFF'],
    ],
    { plus: true },
  ),
  ...moveis('tapete-arcoiris', 'Tapete arco-íris', 'movel', 120, 56, [['colorido', '', '#FFFFFF', '#FFFFFF']], { plus: true }),
  ...moveis(
    'pufe-gato',
    'Pufe gatinho',
    'movel',
    90,
    12,
    [
      ['cinza', 'cinza', '#C9CCD8', '#FFFFFF'],
      ['laranja', 'laranja', '#FFB066', '#FFFFFF'],
      ['rosa', 'rosa', '#FFC2D6', '#FFFFFF'],
    ],
    { plus: true },
  ),
  ...moveis('alvo', 'Alvo de dardos', 'decor', 45, 12, [
    ['vermelho', 'vermelho', '#F0525F', '#7FB8F0'],
    ['azul', 'azul', '#5B8DEF', '#FFD34D'],
  ]),
  ...moveis('janela', 'Janela com cortina', 'decor', 60, 24, [
    ['rosa', 'rosa', '#FF9FC2', '#7FC4F5'],
    ['azul', 'azul', '#7FB8F0', '#BFE8FF'],
    ['amarela', 'amarela', '#FFD66B', '#9FD8F0'],
  ]),
  ...moveis('colmeia', 'Nichos de colmeia', 'decor', 55, 24, [
    ['madeira', 'de madeira', '#E2B27A', '#7FB8F0'],
    ['rosa', 'rosa', '#FFC2D6', '#B399F0'],
  ]),
  ...moveis('luminaria-chao', 'Luminária de chão', 'movel', 45, 12, [
    ['amarela', 'amarela', '#FFD66B', '#4B4F5E'],
    ['rosa', 'rosa', '#FF9FC2', '#FFFFFF'],
    ['menta', 'menta', '#9FE3CF', '#4B4F5E'],
  ]),
  ...moveis(
    'mesa-estudo',
    'Escrivaninha com notebook',
    'movel',
    110,
    32,
    [
      ['branca', 'branca', '#F7F3EE', '#B399F0'],
      ['madeira', 'de madeira', '#C98A5B', '#7FC4F5'],
    ],
    { level: 2 },
  ),
  ...moveis('cabideiro', 'Cabideiro com casaquinhos', 'movel', 55, 14, [
    ['rosa', 'rosa', '#FF9FC2', '#FFD34D'],
    ['azul', 'azul', '#7FB8F0', '#F0525F'],
  ]),
  ...moveis('pufe', 'Pufe', 'movel', 40, 11, [
    ['rosa', 'rosa', '#FF9FC2', '#FFFFFF'],
    ['amarelo', 'amarelo', '#FFD66B', '#FF9FC2'],
    ['azul', 'azul', '#7FB8F0', '#FFFFFF'],
    ['verde', 'verde', '#7FD8BE', '#FFFFFF'],
  ]),
];

export const ITEMS: Item[] = [
  // Chapéus
  W('laco', 'Laço de fita', 'chapeu', 20),
  W('bone', 'Boné', 'chapeu', 30),
  W('gorro', 'Gorro de lã', 'chapeu', 35),
  W('coroa', 'Coroa de flores', 'chapeu', 40),
  W('chef', 'Chapéu de chef', 'chapeu', 45, { level: 3 }),
  W('cartola', 'Cartola', 'chapeu', 60, { plus: true }),
  // saiu da loja (quem já tem continua com ele)
  W('palha', 'Chapéu de palha', 'chapeu', 30, { season: 'junina' }),
  W('gorro-natal', 'Gorro de Natal', 'chapeu', 30, { season: 'natal' }),
  // Óculos
  W('redondos', 'Óculos redondos', 'oculos', 25),
  W('sol', 'Óculos de sol', 'oculos', 35),
  W('coracao', 'Óculos de coração', 'oculos', 40, { plus: true }),
  // Roupas
  W('moletom', 'Moletom', 'roupa', 45),
  W('regata', 'Regata esportiva', 'roupa', 35, { level: 2 }),
  W('tutu', 'Saia de tule', 'roupa', 40),
  W('capa', 'Capa de herói', 'roupa', 70, { plus: true }),
  W('pijama', 'Pijama de estrelas', 'roupa', 50, { level: 4 }),
  // Acessórios
  // cachecol antigo (com a pontinha branca pendurada) saiu da loja; quem já tem continua usando
  W('cachecol', 'Cachecol', 'acessorio', 30, { souvenir: true }),
  W('gravata', 'Gravata-borboleta', 'acessorio', 20),
  W('mochila', 'Mochilinha', 'acessorio', 40, { level: 2 }),
  W('medalha', 'Medalha de ouro', 'acessorio', 90, { level: 6 }),

  // ---------- Coleção grande: chapéus ----------
  ...cores('laco', 'Laço', 'chapeu', 20, ['azul', 'amarelo', 'roxo', 'preto', 'branco', 'menta']),
  ...cores('bone', 'Boné', 'chapeu', 30, ['vermelho', 'verde', 'rosa', 'preto', 'amarelo']),
  ...cores('gorro', 'Gorro', 'chapeu', 35, ['rosa', 'roxo', 'vermelho', 'amarelo', 'branco']),
  ...cores('boina', 'Boina', 'chapeu', 35, ['vermelho', 'preto', 'rosa', 'verde', 'lilas'], { fem: true }),
  ...cores('fone', 'Fone de ouvido', 'chapeu', 55, ['rosa', 'preto', 'branco', 'azul', 'menta'], { extra: { level: 2 } }),
  ...cores('flor', 'Florzinha', 'chapeu', 15, ['rosa', 'amarelo', 'branco', 'lilas', 'vermelho'], { fem: true }),
  ...cores('faixa', 'Faixa de treino', 'chapeu', 20, ['rosa', 'azul', 'verde', 'preto', 'amarelo'], { fem: true }),
  ...cores('orelhas-coelho', 'Orelhas de coelho', 'chapeu', 40, ['branco', 'rosa', 'lilas', 'preto']),
  ...cores('festa', 'Chapéu de festa', 'chapeu', 25, ['rosa', 'azul', 'amarelo', 'verde']),
  ...cores('touca-urso', 'Touca de ursinho', 'chapeu', 45, ['laranja', 'branco', 'rosa', 'preto'], { fem: true }),
  ...cores('chapeu-sol', 'Chapéu de sol', 'chapeu', 40, ['amarelo', 'rosa', 'branco', 'azul']),
  W('tiara', 'Tiara de princesa', 'chapeu', 60, { base: 'tiara', c1: '#F6C445', c2: '#FF6F91', level: 2 }),
  W('coroa-rei', 'Coroa real', 'chapeu', 120, { base: 'coroa-rei', c1: '#F6C445', c2: '#D7263D', plus: true }),
  W('aureola', 'Auréola', 'chapeu', 90, { base: 'aureola', c1: '#FFE27A', c2: '#F6C445', plus: true }),
  W('cowboy', 'Chapéu de cowboy', 'chapeu', 55, { base: 'cowboy', c1: '#B07A52', c2: '#8A5A3B', level: 3 }),
  W('viking', 'Capacete viking', 'chapeu', 70, { base: 'viking', c1: '#B8C0CC', c2: '#FFF1D6', level: 4 }),
  W('sapo', 'Chapéu de sapinho', 'chapeu', 50, { base: 'sapo', c1: '#7BD389', c2: '#3E9C55' }),
  W('antenas', 'Antenas de abelha', 'chapeu', 30, { base: 'antenas', c1: '#2B2224', c2: '#FFD34D' }),
  W('unicornio', 'Chifre de unicórnio', 'chapeu', 85, { base: 'unicornio', c1: '#FFE27A', c2: '#FF9FC2', plus: true }),
  W('pirata', 'Chapéu de pirata', 'chapeu', 65, { base: 'pirata', c1: '#2B2224', c2: '#F6C445', level: 3 }),
  W('formatura', 'Capelo de formatura', 'chapeu', 70, { base: 'formatura', c1: '#2B2224', c2: '#F6C445', level: 5 }),
  W('bruxa', 'Chapéu de bruxinha', 'chapeu', 45, { base: 'bruxa', c1: '#4B3A78', c2: '#FF9A4D', season: 'halloween' }),

  // ---------- Óculos ----------
  ...cores('redondos', 'Óculos redondos', 'oculos', 25, ['rosa', 'azul', 'dourado']),
  ...cores('sol', 'Óculos de sol', 'oculos', 35, ['rosa', 'azul', 'amarelo']),
  ...cores('quadrado', 'Óculos quadrados', 'oculos', 30, ['preto', 'vermelho', 'azul', 'verde']),
  ...cores('gatinho', 'Óculos gatinho', 'oculos', 40, ['rosa', 'roxo', 'preto']),
  W('estrela-oculos', 'Óculos de estrela', 'oculos', 45, { base: 'estrela', c1: '#FFD34D', c2: '#E8B020', level: 2 }),
  W('aviador', 'Óculos aviador', 'oculos', 55, { base: 'aviador', c1: '#3A3440', c2: '#F6C445', level: 3 }),
  W('monoculo', 'Monóculo', 'oculos', 60, { base: 'monoculo', c1: '#F6C445', c2: '#D99E1E', level: 4 }),
  ...cores('mascara', 'Máscara de herói', 'oculos', 50, ['vermelho', 'preto', 'azul'], { fem: true }),
  W('natacao', 'Óculos de natação', 'oculos', 35, { base: 'natacao', c1: '#5B8DEF', c2: '#3D6FD8' }),

  // ---------- Roupas ----------
  ...cores('moletom', 'Moletom', 'roupa', 45, ['rosa', 'verde', 'amarelo', 'roxo', 'preto']),
  ...cores('regata', 'Regata', 'roupa', 35, ['azul', 'verde', 'amarelo'], { fem: true, extra: { level: 2 } }),
  ...cores('camiseta', 'Camiseta', 'roupa', 30, ['branco', 'rosa', 'azul', 'verde', 'amarelo', 'vermelho'], { fem: true }),
  ...cores('listrada', 'Blusa listrada', 'roupa', 40, ['azul', 'vermelho', 'verde', 'rosa'], { fem: true }),
  ...cores('vestido', 'Vestido', 'roupa', 55, ['rosa', 'azul', 'amarelo', 'lilas', 'vermelho']),
  ...cores('jaqueta', 'Jaqueta', 'roupa', 65, ['preto', 'vermelho', 'jeans', 'verde'], { fem: true, extra: { level: 3 } }),
  ...cores('kimono', 'Quimono', 'roupa', 70, ['vermelho', 'azul', 'rosa'], { extra: { level: 4 } }),
  ...cores('tutu', 'Saia de tule', 'roupa', 40, ['lilas', 'azul', 'amarelo'], { fem: true }),
  ...cores('capa', 'Capa', 'roupa', 70, ['azul', 'roxo', 'preto'], { fem: true, extra: { plus: true } }),
  ...cores('florida', 'Camisa florida', 'roupa', 45, ['azul', 'rosa', 'verde'], { fem: true }),
  W('jardineira', 'Jardineira jeans', 'roupa', 60, { base: 'jardineira', c1: '#5E7FB8', c2: '#3F5E94', level: 2 }),
  W('futebol', 'Camisa de futebol', 'roupa', 50, { base: 'futebol', c1: '#FFD34D', c2: '#2E9D5B' }),
  W('abelha', 'Fantasia de abelhinha', 'roupa', 60, { base: 'abelha', c1: '#FFD34D', c2: '#2B2224' }),
  W('avental', 'Avental de cozinheiro', 'roupa', 35, { base: 'avental', c1: '#FFFFFF', c2: '#FF6F91' }),
  W('smoking', 'Smoking', 'roupa', 90, { base: 'smoking', c1: '#2B2224', c2: '#FFFFFF', level: 5 }),
  W('astronauta', 'Roupa de astronauta', 'roupa', 120, { base: 'astronauta', c1: '#F4F6FA', c2: '#5B8DEF' }),
  W('princesa', 'Vestido de princesa', 'roupa', 110, { base: 'princesa', c1: '#FFB3CF', c2: '#F6C445' }),
  W('sueter-natal', 'Suéter de Natal', 'roupa', 50, { base: 'sueter', c1: '#D7263D', c2: '#FFFFFF', season: 'natal' }),
  W('abobora-roupa', 'Fantasia de abóbora', 'roupa', 55, { base: 'abobora', c1: '#FF9A3D', c2: '#3E9C55', season: 'halloween' }),
  W('caipira', 'Camisa xadrez de festa junina', 'roupa', 40, { base: 'xadrez', c1: '#F0525F', c2: '#FFFFFF', season: 'junina' }),

  // ---------- Fantasias de corpo inteiro (capuz com orelhinhas) ----------
  W('fantasia-coelho-rosa', 'Fantasia de coelhinho rosa', 'roupa', 120, { base: 'fantasia-coelho', c1: '#FFB3CF', c2: '#FFFFFF' }),
  W('fantasia-coelho-branco', 'Fantasia de coelhinho branco', 'roupa', 120, { base: 'fantasia-coelho', c1: '#FFFFFF', c2: '#FFD6E4' }),
  W('fantasia-coelho-lilas', 'Fantasia de coelhinho lilás', 'roupa', 120, { base: 'fantasia-coelho', c1: '#D7C2FF', c2: '#FFFFFF', level: 2 }),
  W('fantasia-urso-marrom', 'Fantasia de ursinho', 'roupa', 110, { base: 'fantasia-urso', c1: '#B07A52', c2: '#F2D2B0' }),
  W('fantasia-urso-rosa', 'Fantasia de ursinho rosa', 'roupa', 110, { base: 'fantasia-urso', c1: '#FF9FC2', c2: '#FFE3EC' }),
  W('fantasia-gato-cinza', 'Fantasia de gatinho cinza', 'roupa', 110, { base: 'fantasia-gato', c1: '#B8BCCB', c2: '#FFFFFF' }),
  W('fantasia-gato-laranja', 'Fantasia de gatinho laranja', 'roupa', 110, { base: 'fantasia-gato', c1: '#FFB066', c2: '#FFF1DE' }),
  W('fantasia-gato-preto', 'Fantasia de gatinho preto', 'roupa', 110, { base: 'fantasia-gato', c1: '#4A4452', c2: '#FFFFFF', level: 3 }),
  W('fantasia-sapo', 'Fantasia de sapinho', 'roupa', 110, { base: 'fantasia-sapo', c1: '#7BD389', c2: '#E8F7C8' }),
  W('fantasia-pintinho', 'Fantasia de pintinho', 'roupa', 100, { base: 'fantasia-pintinho', c1: '#FFE066', c2: '#FFF5C2' }),
  W('fantasia-pinguim', 'Fantasia de pinguim', 'roupa', 120, { base: 'fantasia-pinguim', c1: '#3A3440', c2: '#FFFFFF', level: 3 }),
  W('fantasia-unicornio', 'Fantasia de unicórnio', 'roupa', 160, { base: 'fantasia-unicornio', c1: '#FFFFFF', c2: '#FF9FC2', plus: true }),
  // Coleção Plus: as fantasias mais criativas
  W('fantasia-raposa', 'Fantasia de raposinha', 'roupa', 150, { base: 'fantasia-raposa', c1: '#FF9A4D', c2: '#FFFFFF', plus: true }),
  W('fantasia-panda', 'Fantasia de panda', 'roupa', 150, { base: 'fantasia-panda', c1: '#FFFFFF', c2: '#2B2224', plus: true }),
  W('fantasia-leao', 'Fantasia de leãozinho', 'roupa', 160, { base: 'fantasia-leao', c1: '#FFC857', c2: '#FFF1C9', plus: true }),
  W('fantasia-dragao-roxo', 'Fantasia de dragãozinho', 'roupa', 170, { base: 'fantasia-dragao', c1: '#A57CF0', c2: '#FFD6E4', plus: true, souvenir: true }),
  W('fantasia-dragao-rosa', 'Fantasia de dragãozinho rosa', 'roupa', 170, { base: 'fantasia-dragao', c1: '#FF9FC2', c2: '#FFE27A', plus: true }),
  W('fantasia-dragao-azul', 'Fantasia de dragãozinho azul', 'roupa', 170, { base: 'fantasia-dragao', c1: '#7FB8F0', c2: '#FFE3F7', plus: true }),
  W('fantasia-tubarao', 'Fantasia de tubarão', 'roupa', 160, { base: 'fantasia-tubarao', c1: '#8FA8C8', c2: '#FFFFFF', plus: true }),
  W('fantasia-vaca', 'Fantasia de vaquinha', 'roupa', 140, { base: 'fantasia-vaca', c1: '#FFFFFF', c2: '#2B2224', plus: true }),
  W('fantasia-morango', 'Fantasia de moranguinho', 'roupa', 150, { base: 'fantasia-morango', c1: '#F0525F', c2: '#FFE3E3', plus: true }),
  W('fantasia-abacate', 'Fantasia de abacate', 'roupa', 150, { base: 'fantasia-abacate', c1: '#7BC86C', c2: '#E9F5B8', plus: true }),
  W('fantasia-rena', 'Fantasia de renazinha', 'roupa', 140, { base: 'fantasia-rena', c1: '#B07A52', c2: '#F2D2B0', plus: true }),
  // Só no Baú Lendário: as fantasias mais especiais do Lumbi (não estão à venda)
  W('fantasia-dragao-dourado', 'Fantasia de dragão dourado', 'roupa', 300, { base: 'fantasia-dragao', c1: '#F6C445', c2: '#FFF1C9', rarity: 'lendario', chestOnly: true }),
  W('fantasia-dragao-galaxia', 'Fantasia de dragão galáxia', 'roupa', 300, { base: 'fantasia-dragao', c1: '#3E3A8C', c2: '#C9B6FF', rarity: 'lendario', chestOnly: true }),
  W('fantasia-unicornio-arco', 'Fantasia de unicórnio arco-íris', 'roupa', 300, { base: 'fantasia-unicornio', c1: '#FFF4FA', c2: '#8FD3FF', rarity: 'lendario', chestOnly: true }),
  W('fantasia-unicornio-noite', 'Fantasia de unicórnio da noite', 'roupa', 300, { base: 'fantasia-unicornio', c1: '#4B3F8F', c2: '#FFD86B', rarity: 'lendario', chestOnly: true }),
  W('fantasia-leao-real', 'Fantasia de leão real', 'roupa', 300, { base: 'fantasia-leao', c1: '#F2A516', c2: '#FFE7A3', rarity: 'lendario', chestOnly: true }),
  W('fantasia-tubarao-rosa', 'Fantasia de tubarão rosa', 'roupa', 300, { base: 'fantasia-tubarao', c1: '#FF9FC2', c2: '#FFFFFF', rarity: 'lendario', chestOnly: true }),
  W('fantasia-raposa-neve', 'Fantasia de raposa da neve', 'roupa', 300, { base: 'fantasia-raposa', c1: '#F4F5F8', c2: '#BFE6FF', rarity: 'lendario', chestOnly: true }),
  W('fantasia-panda-vermelho', 'Fantasia de panda-vermelho', 'roupa', 300, { base: 'fantasia-raposa', c1: '#C8502A', c2: '#2B2224', rarity: 'lendario', chestOnly: true }),
  // Coleção Plus: roupas especiais
  W('manto-mago-roxo', 'Manto de mago', 'roupa', 140, { base: 'manto-mago', c1: '#5B3FA8', c2: '#FFE27A', plus: true }),
  W('manto-mago-azul', 'Manto de mago azul', 'roupa', 140, { base: 'manto-mago', c1: '#3D5BA8', c2: '#FFE27A', plus: true }),
  W('sereia-turquesa', 'Roupa de sereia', 'roupa', 130, { base: 'sereia', c1: '#4FC3B8', c2: '#BFF2EA' }),
  W('sereia-rosa', 'Roupa de sereia rosa', 'roupa', 130, { base: 'sereia', c1: '#FF9FC2', c2: '#FFE3EC' }),
  W('pijama-nuvem-azul', 'Pijama de nuvenzinhas', 'roupa', 100, { base: 'pijama-nuvem', c1: '#A9D4F5', c2: '#FFE27A' }),
  W('pijama-nuvem-rosa', 'Pijama de nuvenzinhas rosa', 'roupa', 100, { base: 'pijama-nuvem', c1: '#FFC2D6', c2: '#FFFFFF' }),
  W('vestido-arco-iris', 'Vestido arco-íris', 'roupa', 130, { base: 'arco-iris', c1: '#FF8FA8', c2: '#B9A3F0' }),
  // Coleção Plus: chapéus
  W('chapeu-mago-roxo', 'Chapéu de mago', 'chapeu', 110, { base: 'n-mago', c1: '#5B3FA8', c2: '#FFE27A', plus: true }),
  W('chapeu-mago-azul', 'Chapéu de mago azul', 'chapeu', 110, { base: 'n-mago', c1: '#3D5BA8', c2: '#FFE27A', plus: true }),
  W('coroa-estrelas', 'Coroa de flores e estrelas', 'chapeu', 120, { base: 'coroa-estrelas', c1: '#FF9FC2', c2: '#B399F0', plus: true }),
  W('chapeu-cogumelo', 'Chapéu de cogumelo', 'chapeu', 90, { base: 'cogumelo', c1: '#F0525F', c2: '#FFFFFF', plus: true }),
  W('touca-morango', 'Touca de morango', 'chapeu', 80, { base: 'touca-morango', c1: '#F0525F', c2: '#FFFFFF', plus: true }),
  W('tiara-borboleta-azul', 'Tiara de borboleta', 'chapeu', 90, { base: 'tiara-borboleta', c1: '#7FB8F0', c2: '#FFE27A', plus: true }),
  W('tiara-borboleta-rosa', 'Tiara de borboleta rosa', 'chapeu', 90, { base: 'tiara-borboleta', c1: '#FF9FC2', c2: '#FFFFFF', plus: true }),
  // ---------- Vestidos de festa ----------
  W('babado-rosa', 'Vestido de babados rosa', 'roupa', 80, { base: 'babado', c1: '#FF9FC2', c2: '#FFFFFF' }),
  W('babado-lilas', 'Vestido de babados lilás', 'roupa', 80, { base: 'babado', c1: '#C3A6F2', c2: '#FFFFFF' }),
  W('babado-azul', 'Vestido de babados azul', 'roupa', 80, { base: 'babado', c1: '#9FC8F2', c2: '#FFFFFF' }),
  W('babado-amarelo', 'Vestido de babados amarelo', 'roupa', 80, { base: 'babado', c1: '#FFD66B', c2: '#FFFFFF' }),
  W('estrelado-roxo', 'Vestido de estrelinhas', 'roupa', 110, { base: 'estrelado', c1: '#7E57D6', c2: '#FFE27A', level: 3 }),
  W('estrelado-noite', 'Vestido noite estrelada', 'roupa', 110, { base: 'estrelado', c1: '#3D4F9E', c2: '#FFE27A' }),

  // ---------- Acessórios ----------
  ...cores('cachecol', 'Cachecol', 'acessorio', 30, ['azul', 'verde', 'amarelo', 'rosa'], { extra: { souvenir: true } }),
  ...cores('gravata', 'Gravata-borboleta', 'acessorio', 20, ['vermelho', 'rosa', 'preto', 'amarelo'], { fem: true }),
  ...cores('mochila', 'Mochilinha', 'acessorio', 40, ['rosa', 'azul', 'verde'], { fem: true, extra: { level: 2 } }),
  ...cores('lenco', 'Lenço no pescoço', 'acessorio', 25, ['vermelho', 'azul', 'rosa', 'amarelo']),
  ...cores('gravata-longa', 'Gravata', 'acessorio', 30, ['vermelho', 'azul', 'preto'], { fem: true }),
  ...cores('bolsa', 'Bolsinha', 'acessorio', 45, ['rosa', 'amarelo', 'preto'], { fem: true, extra: { level: 2 } }),
  ...cores('pochete', 'Pochete', 'acessorio', 35, ['preto', 'rosa', 'verde'], { fem: true }),
  W('colar-perolas', 'Colar de pérolas', 'acessorio', 60, { base: 'colar-perolas', c1: '#FFFFFF', c2: '#E8E2F0', level: 3 }),
  W('colar-flores', 'Colar de flores', 'acessorio', 40, { base: 'colar-flores', c1: '#FF86AC', c2: '#FFD34D' }),
  W('broche', 'Broche de coração', 'acessorio', 25, { base: 'broche', c1: '#FF5E7E', c2: '#E2416A' }),
  W('asas-borboleta', 'Asas de borboleta', 'acessorio', 80, { base: 'asas-borboleta', c1: '#FF9A4D', c2: '#2B2224', level: 4 }),

  // Colares com pingente
  W('colar-coracao-ouro', 'Colar de coração', 'acessorio', 55, { base: 'colar-pingente', c1: '#FF5E7E', c2: '#F6C445' }),
  W('colar-coracao-prata', 'Colar de coração prateado', 'acessorio', 55, { base: 'colar-pingente', c1: '#FF9FC2', c2: '#C9CED8' }),
  W('colar-estrela-ouro', 'Colar de estrela', 'acessorio', 60, { base: 'colar-pingente', c1: '#FFD34D', c2: '#F6C445', level: 2 }),
  W('colar-ouro', 'Corrente dourada com estrela', 'acessorio', 90, { base: 'colar-ouro', c1: '#F6C445', c2: '#7FB8F0', level: 4 }),
  // Coisinhas de segurar (na patinha)
  // Sou assim: itens para a pessoa se ver no Lumbi (preço baixo de propósito)
  W('m-bandeira-orgulho', 'Bandeira do orgulho LGBTQIA+', 'acessorio', 15, { base: 'segurar', c1: '#E8455A', c2: '#7E57D6', tag: 'identidade' }),
  W('m-bandeira-trans', 'Bandeira trans', 'acessorio', 15, { base: 'segurar', c1: '#5BCEFA', c2: '#F5A9B8', tag: 'identidade' }),
  W('m-bandeira-bi', 'Bandeira bissexual', 'acessorio', 15, { base: 'segurar', c1: '#D60270', c2: '#0038A8', tag: 'identidade' }),
  W('m-bandeira-brasil', 'Bandeira do Brasil', 'acessorio', 15, { base: 'segurar', c1: '#3E9C55', c2: '#FFD34D', tag: 'identidade' }),
  W('cordao-girassol', 'Cordão de girassol (deficiência oculta)', 'acessorio', 15, { base: 'cordao-girassol', c1: '#3E9C55', c2: '#FFD34D', tag: 'identidade' }),
  W('cordao-autismo', 'Cordão do autismo', 'acessorio', 15, { base: 'cordao-autismo', c1: '#5B8DEF', c2: '#FFD34D', tag: 'identidade' }),
  W('bomba-insulina', 'Bomba de insulina', 'acessorio', 15, { base: 'bomba-insulina', c1: '#5B8DEF', c2: '#DDE6F5', tag: 'identidade' }),
  W('bomba-insulina-rosa', 'Bomba de insulina rosa', 'acessorio', 15, { base: 'bomba-insulina', c1: '#FF86AC', c2: '#FFE3EC', tag: 'identidade' }),
  W('sensor-glicose', 'Sensor de glicose no braço', 'acessorio', 15, { base: 'sensor-glicose', c1: '#FFFFFF', c2: '#8A90A0', tag: 'identidade' }),
  W('aparelho-auditivo', 'Aparelho auditivo', 'acessorio', 15, { base: 'aparelho-auditivo', c1: '#F2D2B0', c2: '#B98A5E', tag: 'identidade' }),
  W('aparelho-auditivo-azul', 'Aparelho auditivo azul', 'acessorio', 15, { base: 'aparelho-auditivo', c1: '#7FB8F0', c2: '#3D6FD8', tag: 'identidade' }),
  W('cadeira-rodas', 'Cadeira de rodas', 'acessorio', 15, { base: 'cadeira-rodas', c1: '#5B8DEF', c2: '#3A3440', tag: 'identidade' }),
  W('cadeira-rodas-rosa', 'Cadeira de rodas rosa', 'acessorio', 15, { base: 'cadeira-rodas', c1: '#FF86AC', c2: '#3A3440', tag: 'identidade' }),
  // Coleção Plus: coisinhas de segurar

  // ---------- Roupas de trabalho (o Lumbi vendedor usa nas lojinhas; dá para comprar também) ----------
  W('capacete-obra', 'Capacete de obra', 'chapeu', 45, { base: 'capacete-obra', c1: '#FFC93C', c2: '#E8A317' }),
  W('capacete-obra-rosa', 'Capacete de obra rosa', 'chapeu', 45, { base: 'capacete-obra', c1: '#FF9FC2', c2: '#E87FA5' }),
  W('colete-obra', 'Colete de construtor', 'roupa', 55, { base: 'colete-obra', c1: '#FF8A3D', c2: '#5E7FB8' }),
  W('dolma', 'Dólmã de chef', 'roupa', 60, { base: 'dolma', c1: '#FFFFFF', c2: '#F0525F', level: 2 }),
  W('avental-costura', 'Avental de costureira com fita métrica', 'roupa', 55, { base: 'avental-costura', c1: '#C3A6F2', c2: '#FFD34D' }),
  W('casaco-capitao', 'Casaco de capitão', 'roupa', 80, { base: 'casaco-capitao', c1: '#3B4F8C', c2: '#F6C445', level: 3 }),
  W('avental-vendinha', 'Avental listrado de vendedor', 'roupa', 40, { base: 'avental-vendinha', c1: '#FF86AC', c2: '#FFFFFF' }),

  // ---------- Efeitos (brilhos ao redor do Lumbi) ----------
  W('fx-brilhos', 'Brilhinhos', 'efeito', 60, { base: 'brilhos', c1: '#FFE27A' }),
  W('fx-coracoes', 'Chuva de coraçõezinhos', 'efeito', 80, { base: 'coracoes', c1: '#FF6F91' }),
  W('fx-notas', 'Notas musicais', 'efeito', 70, { base: 'notas', c1: '#7E57D6', level: 2 }),
  W('fx-bolhas', 'Bolhinhas de sabão', 'efeito', 60, { base: 'bolhas', c1: '#BFE3FF' }),
  W('fx-flores', 'Pétalas no ar', 'efeito', 75, { base: 'flores', c1: '#FF9FC2', level: 3 }),
  W('fx-estrelas', 'Estrelinhas em volta', 'efeito', 90, { base: 'estrelas', c1: '#FFD34D', level: 4 }),
  W('fx-aura-dourada', 'Aura dourada', 'efeito', 150, { base: 'aura', c1: '#FFE27A', plus: true }),
  W('fx-aura-rosa', 'Aura rosa', 'efeito', 130, { base: 'aura', c1: '#FF9FC2', plus: true }),
  W('fx-arco-iris', 'Arco-íris nas costas', 'efeito', 140, { base: 'arco-iris', c1: '#FF6F91', plus: true }),
  W('fx-raios', 'Raios de sol', 'efeito', 110, { base: 'raios', c1: '#FFE27A', level: 5 }),
  W('fx-neve', 'Neve caindo', 'efeito', 70, { base: 'neve', c1: '#FFFFFF', season: 'natal' }),
  W('fx-morcegos', 'Morceguinhos', 'efeito', 70, { base: 'morcegos', c1: '#4B3A78', season: 'halloween' }),
  // Roupas e móveis da coleção nova (feita do zero)
  ...NOVA_ROUPA_ITEMS,
  ...CASA_ITEMS,
  ...TEMA_ITEMS,
  ...TEMATICO_ITEMS,
  ...COLECOES_ITEMS,
  ...NOVO_ITEMS,
  // Móveis do kit antigo (fora da loja; quem já tem continua usando)
  ...KIT_ITEMS,
  // Móveis
  W('rodinha', 'Rodinha de exercício', 'movel', 30, { svg: 'rodinha', size: 26, souvenir: true }),
  W('casinha', 'Casinha de madeira', 'movel', 50, { svg: 'casinha', size: 28 }),
  W('mesa', 'Mesinha', 'movel', 30, { svg: 'mesa', size: 22 }),
  W('luminaria', 'Luminária de pé', 'movel', 35, { svg: 'luminaria', size: 12 }),
  W('tapete', 'Tapete redondo', 'movel', 25, { svg: 'tapete', size: 40 }),
  W('estante', 'Estante com livros', 'movel', 55, { svg: 'estante', size: 20, level: 3 }),
  W('sofa', 'Sofá', 'movel', 60, { emoji: '🛋️', size: 26, level: 2 }),
  W('cadeira', 'Cadeira', 'movel', 25, { emoji: '🪑', size: 14 }),
  W('cama', 'Cama grande', 'movel', 70, { emoji: '🛏️', size: 28, level: 4 }),
  // Decoração
  W('planta', 'Costela-de-adão', 'decor', 15, { emoji: '🪴', size: 14 }),
  W('cacto', 'Cacto', 'decor', 15, { emoji: '🌵', size: 11 }),
  W('flores', 'Vaso de flores', 'decor', 20, { emoji: '🌷', size: 11 }),
  W('quadro', 'Quadrinho', 'decor', 20, { emoji: '🖼️', size: 14 }),
  W('relogio', 'Relógio da vó', 'decor', 35, { emoji: '🕰️', size: 12 }),
  W('vela', 'Velinha cheirosa', 'decor', 15, { emoji: '🕯️', size: 9 }),
  W('livros', 'Pilha de livros', 'decor', 15, { emoji: '📚', size: 12 }),
  W('palmeira', 'Palmeirinha', 'decor', 35, { emoji: '🌴', size: 16, level: 3 }),
  W('arco-iris', 'Arco-íris', 'decor', 45, { emoji: '🌈', size: 18, plus: true }),
  W('nuvem', 'Nuvem fofinha', 'decor', 25, { emoji: '☁️', size: 14 }),
  W('estrela', 'Estrela', 'decor', 20, { emoji: '⭐', size: 10 }),
  W('aquario', 'Aquário', 'decor', 50, { emoji: '🐠', size: 12, level: 5 }),
  W('pisca', 'Pisca-pisca', 'decor', 30, { svg: 'pisca', size: 60, season: 'natal' }),
  W('arvore-natal', 'Arvorezinha de Natal', 'decor', 40, { emoji: '🎄', size: 16, season: 'natal' }),
  W('bandeirinhas', 'Bandeirinhas', 'decor', 25, { svg: 'bandeirinhas', size: 60, season: 'junina' }),
  W('girassol-vaso', 'Vaso de girassol', 'decor', 25, { emoji: '🌻', size: 12 }),
  W('broto', 'Brotinho', 'decor', 10, { emoji: '🌱', size: 9 }),
  W('cogumelo', 'Cogumelo', 'decor', 15, { emoji: '🍄', size: 10 }),
  W('hibisco', 'Hibisco', 'decor', 20, { emoji: '🌺', size: 11 }),
  W('buque', 'Buquê', 'decor', 30, { emoji: '💐', size: 12 }),
  W('espelho', 'Espelho', 'decor', 35, { emoji: '🪞', size: 13, level: 2 }),
  W('tv', 'TV retrô', 'decor', 60, { emoji: '📺', size: 14, level: 3 }),
  W('piano', 'Piano', 'decor', 90, { emoji: '🎹', size: 18, level: 5 }),
  W('violao', 'Violão', 'decor', 50, { emoji: '🎸', size: 13, level: 3 }),
  W('radio', 'Radinho', 'decor', 30, { emoji: '📻', size: 11 }),
  W('lanterna', 'Lanterna de papel', 'decor', 25, { emoji: '🏮', size: 10 }),
  W('sininho', 'Sininho dos ventos', 'decor', 20, { emoji: '🎐', size: 9 }),
  W('cavalete', 'Cavalete de pintura', 'decor', 45, { emoji: '🎨', size: 13, level: 2 }),
  W('trofeu', 'Troféu', 'decor', 70, { emoji: '🏆', size: 11, level: 4 }),
  W('laco-gigante', 'Laço gigante', 'decor', 30, { emoji: '🎀', size: 12 }),
  W('bolo', 'Bolo de aniversário', 'decor', 35, { emoji: '🎂', size: 12 }),
  W('cupcake', 'Cupcake', 'decor', 15, { emoji: '🧁', size: 9 }),
  W('lua', 'Lua de pendurar', 'decor', 30, { emoji: '🌙', size: 11 }),
  W('sol-decor', 'Sol sorridente', 'decor', 30, { emoji: '🌞', size: 12 }),
  W('borboletas', 'Borboletas', 'decor', 25, { emoji: '🦋', size: 10 }),
  W('concha', 'Concha', 'decor', 15, { emoji: '🐚', size: 9 }),
  W('mapa', 'Mapa do tesouro', 'decor', 35, { emoji: '🗺️', size: 13, level: 2 }),
  W('camera', 'Câmera', 'decor', 40, { emoji: '📷', size: 10 }),
  W('presente', 'Caixa de presente', 'decor', 20, { emoji: '🎁', size: 10 }),
  W('globo', 'Globo terrestre', 'decor', 40, { emoji: '🌍', size: 11, level: 2 }),
  W('barraca', 'Barraquinha', 'decor', 70, { emoji: '⛺', size: 18, level: 4 }),
  W('castelinho', 'Castelinho', 'decor', 120, { emoji: '🏰', size: 20, plus: true }),
  W('foguete', 'Foguete', 'decor', 110, { emoji: '🚀', size: 14, plus: true }),
  W('ovni', 'Disco voador', 'decor', 100, { emoji: '🛸', size: 14, plus: true }),
  W('planeta', 'Planetinha', 'decor', 90, { emoji: '🪐', size: 13, plus: true }),
  W('globo-luz', 'Globo de luz', 'decor', 95, { emoji: '🪩', size: 11, plus: true }),
  W('carrossel', 'Carrossel', 'decor', 130, { emoji: '🎠', size: 18, plus: true }),
  W('boneco-neve', 'Boneco de neve', 'decor', 35, { emoji: '⛄', size: 14, season: 'natal' }),
  W('presente-natal', 'Meia de Natal', 'decor', 20, { emoji: '🧦', size: 9, season: 'natal' }),
  W('abobora-decor', 'Abóbora de Halloween', 'decor', 30, { emoji: '🎃', size: 12, season: 'halloween' }),
  W('fantasminha', 'Fantasminha', 'decor', 30, { emoji: '👻', size: 11, season: 'halloween' }),
  W('fogueira', 'Fogueirinha', 'decor', 35, { emoji: '🔥', size: 11, season: 'junina' }),
  // Brinquedos
  W('bola', 'Bolinha', 'brinquedo', 10, { emoji: '⚽', size: 9 }),
  W('novelo', 'Novelo', 'brinquedo', 10, { emoji: '🧶', size: 9 }),
  W('ursinho', 'Ursinho', 'brinquedo', 25, { emoji: '🧸', size: 12 }),
  W('ioio', 'Ioiô', 'brinquedo', 15, { emoji: '🪀', size: 9 }),
  W('balao', 'Balão', 'brinquedo', 15, { emoji: '🎈', size: 10 }),
  W('videogame', 'Videogame', 'brinquedo', 60, { emoji: '🎮', size: 12, level: 4 }),
  W('pipa', 'Pipa', 'brinquedo', 20, { emoji: '🪁', size: 11 }),
  W('skate', 'Skate', 'brinquedo', 45, { emoji: '🛹', size: 13, level: 2 }),
  W('quebra-cabeca', 'Quebra-cabeça', 'brinquedo', 20, { emoji: '🧩', size: 9 }),
  W('fliperama', 'Fliperama', 'brinquedo', 90, { emoji: '🕹️', size: 12, level: 5 }),
  W('matrioska', 'Matrioska', 'brinquedo', 30, { emoji: '🪆', size: 9 }),
  W('dado', 'Dadão', 'brinquedo', 15, { emoji: '🎲', size: 9 }),
  W('bolinha-praia', 'Bola de praia', 'brinquedo', 20, { emoji: '🏐', size: 10 }),
  W('alvo', 'Alvo de dardos', 'brinquedo', 20, { emoji: '🎯', size: 10 }),
  // Coleção de roupas da loja: desenhadas em vetor no próprio corpo do Lumbi (vestem igual em pé, de lado, sentado,
  // dormindo e andando). `base` é o molde e c1/c2 as cores.
  W('moletom-urso', 'Moletom de coração', 'roupa', 70, { base: 'moletom', c1: '#B8693F', c2: '#8E4E2C' }),
  W('sueter-trancas', 'Suéter de tricô', 'roupa', 60, { base: 'sueter', c1: '#F3DDB8', c2: '#D9B07C' }),
  W('capa-chuva', 'Capa de chuva', 'roupa', 55, { base: 'jaqueta', c1: '#FFD54F', c2: '#E8A91C' }),
  W('pijama-lua', 'Pijama de lua e estrelas', 'roupa', 50, { base: 'pijama', c1: '#6F93E0', c2: '#FFE27A' }),
  W('vestido-flores', 'Vestido de florzinhas', 'roupa', 60, { base: 'vestido', c1: '#F7A8C0', c2: '#FFFFFF' }),
  W('jaqueta-college', 'Jaqueta college', 'roupa', 70, { base: 'jaqueta', c1: '#4F8A57', c2: '#F6EBD8' }),
  W('camisa-havaiana', 'Camisa havaiana', 'roupa', 50, { base: 'camisa-praia', c1: '#F29A45', c2: '#FFE27A' }),
  W('colete-explorador', 'Colete de explorador', 'roupa', 55, { base: 'colete-obra', c1: '#C9A56B', c2: '#6E8F55' }),
  W('cardiga-perolas', 'Cardigã de pérolas', 'roupa', 60, { base: 'sueter', c1: '#D7B6E6', c2: '#FFFFFF' }),
  W('jaleco-chef', 'Dólmã de chef com lenço', 'roupa', 55, { base: 'dolma', c1: '#FAF7F2', c2: '#F0525F' }),
  W('marinheiro-roupa', 'Roupa de marinheiro', 'roupa', 60, { base: 'marinheiro', c1: '#F7F8FC', c2: '#3B5BA8' }),
  W('jaqueta-rock', 'Jaqueta rockeira', 'roupa', 80, { base: 'jaqueta', c1: '#2E2A30', c2: '#C9CED8', level: 2 }),
  W('chapeu-marinheiro', 'Chapéu de marinheiro', 'chapeu', 30, { base: 'marinheiro', c1: '#FFFFFF', c2: '#3B5BA8' }),
  W('gorro-gatinho', 'Gorro de gatinho', 'chapeu', 40, { base: 'gorro-gato', c1: '#B9A3F0', c2: '#9479DB' }),
  W('boina-pintor', 'Boina de pintor', 'chapeu', 30, { base: 'boina', c1: '#B9A3F0', c2: '#9479DB' }),
  W('chapeu-palha', 'Chapéu de palha com flor', 'chapeu', 40, { base: 'palha', c1: '#F2CD7A', c2: '#F0525F' }),
  W('coroa-flores', 'Coroa de flores', 'chapeu', 35, { base: 'coroa-flores', c1: '#FF8FB4', c2: '#FFD34D' }),
  W('oculos-dourados', 'Óculos redondos dourados', 'oculos', 35, { base: 'redondos', c1: '#D9A93A', c2: '#B8862A' }),
  // Exclusivos das arenas (vêm de presente ao abrir cada arena; não estão à venda)
  ...arenaItems(2, 'raro', [
    ['flor-encantada', 'Laço encantado', 'chapeu', { base: 'laco', c1: '#FF8FC7', c2: '#FFD34D' }],
    ['banco-galho', 'Banco de galhos', 'movel', { art: 'art:banco-galho', size: 32 }],
    ['casa-passaro', 'Casinha de passarinho', 'decor', { art: 'art:casa-passaro', size: 12 }],
    ['p-jardim', 'Parede do jardim', 'parede', {}],
    ['f-musgo', 'Piso de musgo', 'piso', {}],
  ]),
  ...arenaItems(3, 'raro', [
    ['boina-vila', 'Boina da vila', 'chapeu', { base: 'boina', c1: '#B07A52', c2: '#7A4E32' }],
    ['balcao-cafe', 'Balcão de café', 'movel', { art: 'art:balcao-cafe', size: 34 }],
    ['lampiao', 'Lampião da vila', 'decor', { art: 'art:lampiao', size: 11 }],
    ['p-vila', 'Parede de casa de vila', 'parede', {}],
    ['f-tacos', 'Piso de tacos', 'piso', {}],
  ]),
  ...arenaItems(4, 'raro', [
    ['chapeu-folhas', 'Chapéu de folhas', 'chapeu', { base: 'chapeu-sol', c1: '#5FBF77', c2: '#3E9C55' }],
    ['luminaria-cogumelo', 'Luminária de cogumelo', 'decor', { art: 'art:luminaria-cogumelo', size: 14, rarity: 'epico' }],
    ['cama-tronco', 'Cama de tronco', 'movel', { art: 'art:cama-tronco', size: 42 }],
    ['p-floresta', 'Parede da floresta', 'parede', {}],
    ['f-folhas', 'Piso de folhas secas', 'piso', {}],
  ]),
  ...arenaItems(5, 'raro', [
    ['oculos-tropical', 'Óculos de sol tropical', 'oculos', { base: 'sol', c1: '#FF6F91', c2: '#FFD34D' }],
    ['camisa-tropical', 'Camisa tropical', 'roupa', { base: 'florida', c1: '#FF9A4D', c2: '#5FBF77', rarity: 'epico' }],
    ['guarda-sol', 'Guarda-sol', 'decor', { art: 'art:guarda-sol', size: 30 }],
    ['cadeira-praia', 'Cadeira de praia', 'movel', { art: 'art:cadeira-praia', size: 24 }],
    ['tapete-tropical', 'Tapete tropical', 'decor', { art: 'art:tapete-tropical', size: 52 }],
    ['p-tropical', 'Parede tropical', 'parede', {}],
  ]),
  ...arenaItems(6, 'epico', [
    ['gorro-neve', 'Gorro de neve', 'chapeu', { base: 'gorro', c1: '#FFFFFF', c2: '#5B8DEF', rarity: 'raro' }],
    ['casaco-neve', 'Casaco de inverno', 'roupa', { base: 'jaqueta', c1: '#5B8DEF', c2: '#FFFFFF' }],
    ['lareira', 'Lareira', 'movel', { art: 'art:lareira', size: 34 }],
    ['tapete-neve', 'Tapete de neve', 'decor', { art: 'art:tapete-neve', size: 52, rarity: 'raro' }],
    ['p-chale', 'Parede de chalé', 'parede', { rarity: 'raro' }],
    ['f-chale', 'Piso de chalé', 'piso', { rarity: 'raro' }],
  ]),
  ...arenaItems(7, 'epico', [
    ['fone-neon', 'Boné neon', 'chapeu', { base: 'b-virado', c1: '#A57CF0', c2: '#3AC9BC' }],
    ['luminaria-neon', 'Luminária neon', 'decor', { art: 'art:luminaria-neon', size: 12 }],
    ['poltrona-moderna', 'Poltrona moderna', 'movel', { art: 'art:poltrona-moderna', size: 24 }],
    ['p-cidade', 'Parede da cidade', 'parede', { rarity: 'raro' }],
    ['f-concreto', 'Piso de concreto', 'piso', { rarity: 'raro' }],
  ]),
  ...arenaItems(8, 'epico', [
    ['oculos-mergulho', 'Óculos de mergulho', 'oculos', { base: 'natacao', c1: '#3FC6C0', c2: '#2F7FB8' }],
    ['cama-concha', 'Cama de concha', 'movel', { art: 'art:cama-concha', size: 42 }],
    ['coral', 'Coral', 'decor', { art: 'art:coral', size: 14, rarity: 'raro' }],
    ['p-mar', 'Parede do fundo do mar', 'parede', { rarity: 'raro' }],
    ['f-areia-mar', 'Areia do fundo do mar', 'piso', { rarity: 'raro' }],
  ]),
  ...arenaItems(9, 'epico', [
    ['tiara-sonhos', 'Boina dos sonhos', 'chapeu', { base: 'boina', c1: '#D7C2FF', c2: '#FF9FC2' }],
    ['cama-nuvem', 'Cama de nuvem', 'movel', { art: 'art:cama-nuvem', size: 42 }],
    ['luminaria-lua', 'Luminária de lua', 'decor', { art: 'art:luminaria-lua', size: 13 }],
    ['p-sonhos', 'Parede dos sonhos', 'parede', { rarity: 'raro' }],
    ['f-algodao', 'Piso de algodão-doce', 'piso', { rarity: 'raro' }],
  ]),
  ...arenaItems(10, 'epico', [
    ['coroa-castelo', 'Cartola do castelo', 'chapeu', { base: 'cartola', c1: '#5B6FC4', c2: '#F6C445', rarity: 'lendario' }],
    ['manto-real', 'Manto real', 'roupa', { base: 'capa', c1: '#D7263D', c2: '#F6C445' }],
    ['trono', 'Trono', 'movel', { art: 'art:trono', size: 28, rarity: 'lendario' }],
    ['tapete-vermelho', 'Tapete vermelho', 'decor', { art: 'art:tapete-vermelho', size: 56 }],
    ['p-castelo', 'Parede de castelo', 'parede', {}],
    ['f-real', 'Piso real', 'piso', {}],
  ]),
  ...arenaItems(11, 'epico', [
    ['traje-estelar', 'Traje espacial estelar', 'roupa', { base: 'astronauta', c1: '#F4F6FA', c2: '#A57CF0', rarity: 'lendario' }],
    ['cama-estrelas', 'Cama de estrelas', 'movel', { art: 'art:cama-estrelas', size: 42, rarity: 'lendario' }],
    ['luminaria-estrelas', 'Luminária de estrelas', 'decor', { art: 'art:luminaria-estrelas', size: 13 }],
    ['mobile-planetas', 'Planetas de pendurar', 'decor', { art: 'art:mobile-planetas', size: 18 }],
    ['p-espaco', 'Parede espacial', 'parede', {}],
    ['f-metal', 'Piso de nave', 'piso', {}],
  ]),
  ...arenaItems(12, 'lendario', [
    ['aureola-celeste', 'Chapéu celeste', 'chapeu', { base: 'b-cloche', c1: '#9CC4F2', c2: '#F6C445' }],
    ['asas-celestes', 'Asas celestes', 'acessorio', { base: 'asas-anjo', c1: '#FFF7DA', c2: '#F2C94C' }],
    ['fonte-celeste', 'Fonte celeste', 'decor', { art: 'art:fonte-celeste', size: 24 }],
    ['portal-celeste', 'Portal celeste', 'decor', { art: 'art:portal-celeste', size: 30 }],
    ['p-celeste', 'Parede celeste', 'parede', { rarity: 'epico' }],
    ['f-ouro', 'Piso de ouro', 'piso', { rarity: 'epico' }],
  ]),
  // Casa na Lua: vem junto com a viagem (5.000 lumis), não está à venda.
  W('p-lua', 'Parede lunar', 'parede', 0, { souvenir: true, rarity: 'lendario' }),
  W('f-lua', 'Chão da Lua', 'piso', 0, { souvenir: true, rarity: 'lendario' }),
  W('foguete-hami', 'Foguete do Lumbi', 'decor', 0, { souvenir: true, rarity: 'lendario', art: 'art:foguete', size: 22 }),
  W('bandeira-lua', 'Bandeirinha na Lua', 'decor', 0, { souvenir: true, rarity: 'lendario', art: 'art:bandeira-lua', size: 12 }),
  W('cama-cratera', 'Cama de cratera', 'movel', 0, { souvenir: true, rarity: 'lendario', art: 'art:cama-cratera', size: 36 }),
  // Móveis lunares (base na Lua): também vêm junto com a viagem.
  ...(
    [
      ['lua-cama', 'Cama de lua crescente', 'movel', { svg: 'c-lua-cama', size: 44, c1: '#5B5FC7', c2: '#FFD45C' }],
      ['lua-poltrona', 'Poltrona-ovo da nave', 'movel', { svg: 'c-lua-poltrona', size: 19, c1: '#B79CF2', c2: '#FFE27A' }],
      ['lua-mesa', 'Mesinha de meteorito', 'movel', { svg: 'c-lua-mesa', size: 21, c1: '#A9A5C6' }],
      ['lua-luminaria', 'Luminária de planeta', 'movel', { svg: 'c-lua-luminaria', size: 11, c1: '#FF9FC2', c2: '#FFD45C' }],
      ['lua-estante', 'Estante-foguete', 'movel', { svg: 'c-lua-estante', size: 17, c1: '#E2547A', c2: '#A9AECB' }],
      ['lua-tapete', 'Tapete de cratera', 'movel', { svg: 'c-lua-tapete', size: 56, c1: '#B9B5D8', c2: '#FFE27A' }],
      ['lua-banheira', 'Banheira-cápsula', 'movel', { svg: 'c-lua-banheira', size: 28, c1: '#7FE3FF', c2: '#FF9FC2' }],
      ['lua-rodinha', 'Rodinha de órbita', 'movel', { svg: 'c-lua-rodinha', size: 19, c1: '#B79CF2', c2: '#FFD45C' }],
      ['lua-planta', 'Plantinha espacial', 'decor', { svg: 'c-lua-planta', size: 11, c1: '#C27CF0' }],
      ['lua-telescopio', 'Telescópio', 'decor', { svg: 'c-lua-telescopio', size: 15, c1: '#B79CF2', c2: '#FFE27A' }],
      ['lua-quadro', 'Quadro da Terra', 'decor', { svg: 'c-lua-quadro', size: 13, c1: '#C9CDE3' }],
    ] as [string, string, ItemKind, Partial<Item>][]
  ).map(([id, name, kind, extra]) => W(id, name, kind, 0, { souvenir: true, rarity: 'lendario', ...extra })),
  // Coleções temáticas: móveis desenhados para combinar entre si e com uma roupinha do mesmo tema.
  // Inverno
  W('k-inv-cama-pinguim', 'Cama de pinguim', 'movel', 160, { svg: 'k-inv-cama-pinguim', size: 38, c1: '#3E5B9A', c2: '#8EC9F2', theme: 'inverno' }),
  W('k-inv-boneco-neve', 'Boneco de neve', 'decor', 70, { svg: 'k-inv-boneco-neve', size: 16, c1: '#E85A5A', c2: '#3E5B9A', theme: 'inverno' }),
  W('k-inv-tapete-urso', 'Tapete de ursinho polar', 'movel', 90, { svg: 'k-inv-tapete-urso', size: 44, c1: '#A9D4F5', c2: '#FFFFFF', theme: 'inverno' }),
  W('k-inv-banheira', 'Ofurô de gelo', 'movel', 120, { svg: 'k-inv-banheira', size: 28, c1: '#A9DDF7', c2: '#7FD3F0', theme: 'inverno' }),
  W('k-inv-flocos', 'Varal de flocos de neve', 'decor', 50, { svg: 'k-inv-flocos', size: 24, c1: '#8EC9F2', c2: '#FFE27A', theme: 'inverno' }),
  W('pijama-patos', 'Pijama de patinhos', 'roupa', 90, { base: 'pijama-patos', c1: '#6F9BE8', c2: '#FFFFFF', theme: 'inverno' }),
  W('touca-inverno', 'Touca de inverno', 'chapeu', 45, { base: 'gorro', c1: '#6F9BE8', c2: '#FFFFFF', theme: 'inverno' }),
  // Praia
  W('k-praia-espreguicadeira', 'Guarda-sol e espreguiçadeira', 'movel', 140, { svg: 'k-praia-espreguicadeira', size: 36, c1: '#FF8A7A', c2: '#3CC6C9', theme: 'praia' }),
  W('k-praia-castelo', 'Castelinho de areia', 'decor', 70, { svg: 'k-praia-castelo', size: 16, c1: '#FF5C7A', c2: '#FFB3CF', theme: 'praia' }),
  W('k-praia-coqueiro', 'Coqueiro', 'decor', 80, { svg: 'k-praia-coqueiro', size: 20, c1: '#5FBF77', c2: '#FF9A6B', theme: 'praia' }),
  W('k-praia-prancha', 'Prancha de surfe', 'decor', 60, { svg: 'k-praia-prancha', size: 9, c1: '#3CC6C9', c2: '#FFD34D', theme: 'praia' }),
  W('k-praia-toalha', 'Toalha de praia', 'movel', 60, { svg: 'k-praia-toalha', size: 40, c1: '#FF8A7A', c2: '#3CC6C9', theme: 'praia' }),
  W('camisa-praia', 'Camisa de praia', 'roupa', 80, { base: 'camisa-praia', c1: '#3CC6C9', c2: '#FF7A8A', theme: 'praia' }),
  W('chapeu-praia', 'Chapéu de praia', 'chapeu', 45, { base: 'palha', theme: 'praia' }),
  // Jardim
  W('k-jar-cama-cogumelo', 'Cama de cogumelo', 'movel', 160, { svg: 'k-jar-cama-cogumelo', size: 38, c1: '#F0525F', c2: '#7CC765', theme: 'jardim' }),
  W('k-jar-abajur-flor', 'Abajur de tulipa', 'decor', 45, { svg: 'k-jar-abajur-flor', size: 9, c1: '#FF9FC2', c2: '#D9895E', theme: 'jardim' }),
  W('k-jar-mesa-tronco', 'Mesinha de toco', 'movel', 70, { svg: 'k-jar-mesa-tronco', size: 20, c1: '#F0525F', c2: '#FFFFFF', theme: 'jardim' }),
  W('k-jar-pufe-sapo', 'Pufe de sapinho', 'movel', 60, { svg: 'k-jar-pufe-sapo', size: 15, c1: '#7CC765', c2: '#FFC2D6', theme: 'jardim' }),
  W('k-jar-tapete-folha', 'Tapete de folha', 'movel', 70, { svg: 'k-jar-tapete-folha', size: 44, c1: '#8BCF6E', c2: '#FFC2D6', theme: 'jardim' }),
  W('k-jar-guirlanda', 'Trepadeira florida', 'decor', 45, { svg: 'k-jar-guirlanda', size: 24, c1: '#FF9FC2', c2: '#FFD34D', theme: 'jardim' }),
  W('blusa-jardim', 'Blusinha de jardim', 'roupa', 80, { base: 'blusa-jardim', c1: '#A8D88A', c2: '#FF9FC2', theme: 'jardim' }),
  W('tiara-jardim', 'Florzinha no cabelo', 'chapeu', 40, { base: 'flor', c1: '#FF9FC2', theme: 'jardim' }),
  // Assombrado fofo
  W('k-ass-cama', 'Cama de teia e estrelas', 'movel', 170, { svg: 'k-ass-cama', size: 38, c1: '#C9779F', c2: '#F48DB4', theme: 'assombrado' }),
  W('k-ass-lareira', 'Lareira com abóbora', 'movel', 150, { svg: 'k-ass-lareira', size: 30, c1: '#B85C7A', c2: '#F48DB4', theme: 'assombrado' }),
  W('k-ass-caldeirao', 'Caldeirão de poção', 'decor', 70, { svg: 'k-ass-caldeirao', size: 14, c1: '#2E2A36', c2: '#F06BB0', theme: 'assombrado' }),
  W('k-ass-lustre', 'Lustre de velinhas', 'decor', 80, { svg: 'k-ass-lustre', size: 24, c1: '#B85C7A', theme: 'assombrado' }),
  W('k-ass-relogio', 'Relógio morceguinho', 'decor', 50, { svg: 'k-ass-relogio', size: 17, c1: '#C9779F', theme: 'assombrado' }),
  W('k-ass-tapete', 'Tapete de caveirinha', 'movel', 80, { svg: 'k-ass-tapete', size: 36, c1: '#F48DB4', theme: 'assombrado' }),
  W('k-ass-quadro', 'Retrato do fantasminha', 'decor', 40, { svg: 'k-ass-quadro', size: 10, c1: '#C9779F', theme: 'assombrado' }),
  W('moletom-assombrado', 'Moletom assombrado', 'roupa', 80, { base: 'moletom', c1: '#3B2F4A', c2: '#F48DB4', theme: 'assombrado' }),
  W('bruxinha-rosa', 'Chapéu de bruxinha rosa', 'chapeu', 45, { base: 'bruxa', c1: '#2B2340', c2: '#F06BB0', theme: 'assombrado' }),
  // Amor
  W('k-amor-cama', 'Cama capitonê', 'movel', 160, { svg: 'k-amor-cama', size: 38, c1: '#D9A7B0', c2: '#B5656E', theme: 'amor' }),
  W('k-amor-lareira', 'Lareira rosa com aquário', 'movel', 150, { svg: 'k-amor-lareira', size: 30, c1: '#F0A3AE', theme: 'amor' }),
  W('k-amor-estante', 'Estante escadinha', 'movel', 70, { svg: 'k-amor-estante', size: 13, c1: '#B5484E', theme: 'amor' }),
  W('k-amor-lustre', 'Pendente de franjas', 'decor', 60, { svg: 'k-amor-lustre', size: 20, c1: '#E06A74', theme: 'amor' }),
  W('k-amor-tapete', 'Tapete oval de corações', 'movel', 70, { svg: 'k-amor-tapete', size: 36, c1: '#D9484E', c2: '#F28C8C', theme: 'amor' }),
  W('k-amor-almofadas', 'Almofadas de estrela', 'decor', 45, { svg: 'k-amor-almofadas', size: 16, c1: '#D9484E', c2: '#F28C6A', theme: 'amor' }),
  W('k-amor-prateleira', 'Prateleira com luzinhas', 'decor', 55, { svg: 'k-amor-prateleira', size: 24, c1: '#E06A74', theme: 'amor' }),
  W('vestido-amor', 'Vestidinho de corações', 'roupa', 80, { base: 'vestido', c1: '#FF8FA8', c2: '#FFFFFF', theme: 'amor' }),
  W('laco-amor', 'Laço de coração', 'chapeu', 35, { base: 'laco', c1: '#FF5C7A', theme: 'amor' }),
  // Festa neon
  W('k-neon-cama', 'Cama neon', 'movel', 170, { svg: 'k-neon-cama', size: 38, c1: '#4B3FC4', c2: '#7CFFB2', theme: 'neon' }),
  W('k-neon-som', 'Aparelho de som', 'movel', 150, { svg: 'k-neon-som', size: 30, c1: '#3D5BD9', c2: '#7CFFB2', theme: 'neon' }),
  W('k-neon-jukebox', 'Jukebox', 'movel', 110, { svg: 'k-neon-jukebox', size: 16, c1: '#4B3FC4', c2: '#7CE7FF', theme: 'neon' }),
  W('k-neon-globo', 'Globo de luz', 'decor', 70, { svg: 'k-neon-globo', size: 15, c2: '#9FFFC8', theme: 'neon' }),
  W('k-neon-letreiro', 'Letreiro neon de fone', 'decor', 60, { svg: 'k-neon-letreiro', size: 20, c1: '#7CE7FF', c2: '#B5FF7C', theme: 'neon' }),
  W('k-neon-disco', 'Tapete de vinil', 'movel', 70, { svg: 'k-neon-disco', size: 36, c1: '#3A3F9A', c2: '#7CFFB2', theme: 'neon' }),
  W('k-neon-microfone', 'Microfone de palco', 'decor', 50, { svg: 'k-neon-microfone', size: 8, c1: '#7CE7FF', theme: 'neon' }),
  W('jaqueta-neon', 'Jaqueta neon', 'roupa', 85, { base: 'jaqueta', c1: '#3D5BD9', c2: '#7CFFB2', theme: 'neon' }),
  // Doceria
  W('k-doce-cama', 'Cama de cupcake', 'movel', 170, { svg: 'k-doce-cama', size: 38, c1: '#FF9FC2', c2: '#FFF1DC', theme: 'doce' }),
  W('k-doce-pirulito', 'Abajur de pirulito', 'decor', 50, { svg: 'k-doce-pirulito', size: 9, c1: '#FF8FB8', c2: '#FFFFFF', theme: 'doce' }),
  W('k-doce-estante', 'Estante de potes de bala', 'movel', 110, { svg: 'k-doce-estante', size: 20, c1: '#FFC2D6', c2: '#7FD3F0', theme: 'doce' }),
  W('k-doce-tapete', 'Tapete de donut', 'movel', 70, { svg: 'k-doce-tapete', size: 36, c1: '#FF8FB8', theme: 'doce' }),
  W('k-doce-relogio', 'Relógio de biscoito', 'decor', 45, { svg: 'k-doce-relogio', size: 11, c1: '#FF5C8A', theme: 'doce' }),
  W('k-doce-guirlanda', 'Varal de balinhas', 'decor', 45, { svg: 'k-doce-guirlanda', size: 24, c1: '#FF8FB8', c2: '#7FD3F0', theme: 'doce' }),
  W('avental-doce', 'Aventalzinho de confeiteiro', 'roupa', 70, { base: 'avental', c1: '#FF9FC2', c2: '#FFFFFF', theme: 'doce' }),
  W('chef-doce', 'Touca de confeiteiro', 'chapeu', 40, { base: 'chef', theme: 'doce' }),
  // Paredes das coleções novas
  W('p-assombrado', 'Ameixa assombrada', 'parede', 45),
  W('p-amor', 'Rosa amor', 'parede', 45),
  W('p-neon', 'Azul noite neon', 'parede', 45),
  W('p-doce', 'Rosa confeito', 'parede', 45),
  // Comidas (consumíveis)
  W('semente', 'Semente de girassol extra', 'comida', 3, { emoji: '🌻', food: { saciedade: 8, felicidade: 6 } }),
  W('cenoura', 'Cenourinha', 'comida', 4, { emoji: '🥕', food: { saciedade: 15, felicidade: 4 } }),
  W('brocolis', 'Brócolis', 'comida', 4, { emoji: '🥦', food: { saciedade: 15, felicidade: 3 } }),
  W('maca', 'Maçã', 'comida', 5, { emoji: '🍎', food: { saciedade: 18, felicidade: 5 } }),
  W('milho', 'Milho', 'comida', 5, { emoji: '🌽', food: { saciedade: 20, felicidade: 5 } }),
  W('morango', 'Morango', 'comida', 6, { emoji: '🍓', food: { saciedade: 12, felicidade: 9 }, level: 2 }),
  W('banana', 'Banana', 'comida', 5, { emoji: '🍌', food: { saciedade: 18, felicidade: 6 }, level: 2 }),
  W('mirtilo', 'Mirtilos', 'comida', 7, { emoji: '🫐', food: { saciedade: 10, felicidade: 10 }, level: 3 }),
  W('queijo', 'Queijinho', 'comida', 8, { emoji: '🧀', food: { saciedade: 15, felicidade: 12 }, level: 4 }),
  W('abobora', 'Abóbora', 'comida', 6, { emoji: '🎃', food: { saciedade: 22, felicidade: 6 }, level: 5 }),
  // Pratos preparados (só na cozinha)
  W('salada', 'Saladinha colorida', 'comida', 0, { emoji: '🥗', food: { saciedade: 45, felicidade: 15 }, souvenir: true }),
  W('espetinho', 'Espetinho de frutas', 'comida', 0, { emoji: '🍢', food: { saciedade: 35, felicidade: 25 }, souvenir: true }),
  W('bolinho', 'Bolinho de aniversário', 'comida', 0, { emoji: '🧁', food: { saciedade: 20, felicidade: 40 }, souvenir: true }),
  // Papéis de parede
  W('p-rosinha', 'Rosinha listrada', 'parede', 0),
  W('p-azulzinho', 'Azul clarinho', 'parede', 0),
  W('p-menta', 'Menta', 'parede', 0),
  W('p-creme', 'Parede creme', 'parede', 0),
  W('p-listras', 'Rosa morango', 'parede', 30),
  W('p-bolinhas', 'Verde hortelã', 'parede', 30),
  W('p-ceu', 'Azul céu', 'parede', 40),
  W('p-folhas', 'Verde folha', 'parede', 45, { level: 3 }),
  W('p-lavanda', 'Lavanda pastel', 'parede', 30),
  W('p-cinza', 'Cinza moderno', 'parede', 30),
  W('p-estrelas', 'Azul noite', 'parede', 60, { plus: true }),
  W('p-xadrez', 'Rosa piquenique', 'parede', 35),
  W('p-coracoes', 'Rosa chiclete', 'parede', 40),
  W('p-arco-iris', 'Amarelo sol', 'parede', 50, { level: 2 }),
  W('p-tijolo', 'Terracota', 'parede', 40, { level: 2 }),
  W('p-madeira', 'Caramelo', 'parede', 45, { level: 3 }),
  W('p-praia', 'Azul praia', 'parede', 55, { level: 4 }),
  W('p-girassois', 'Amarelo girassol', 'parede', 45),
  W('p-galaxia', 'Roxo galáxia', 'parede', 80, { plus: true }),
  W('p-ossinhos', 'Rosa ossinhos', 'parede', 45),
  W('p-margaridas', 'Lilás margaridas', 'parede', 45),
  W('p-estrelinhas', 'Azul estrelinhas', 'parede', 45),
  W('p-coracoes-mini', 'Pêssego coraçõezinhos', 'parede', 45),
  // Pisos
  W('f-pervinca', 'Lilás pervinca', 'piso', 0),
  W('f-creme', 'Piso creme', 'piso', 0),
  W('f-pistache', 'Verde pistache', 'piso', 0),
  W('f-madeira', 'Madeira', 'piso', 0),
  W('f-clara', 'Madeira clara', 'piso', 25),
  W('f-carpete', 'Rosinha', 'piso', 30),
  W('f-azulejo', 'Azul piscina', 'piso', 35),
  W('f-grama', 'Verde grama', 'piso', 35, { level: 3 }),
  W('f-marmore', 'Lilás acinzentado', 'piso', 50, { plus: true }),
  W('f-areia', 'Cor de areia', 'piso', 35, { level: 2 }),
  W('f-tabuleiro', 'Lavanda', 'piso', 40),
  W('f-hexagono', 'Amarelo mel', 'piso', 45, { level: 3 }),
  W('f-azul', 'Azul-turquesa', 'piso', 30),
  W('f-nuvem', 'Azul nuvem', 'piso', 70, { plus: true }),
  W('f-ladrilho', 'Coral', 'piso', 50, { level: 4 }),
  W('f-xadrez-rosa', 'Xadrez rosa', 'piso', 50),
  W('f-xadrez-lilas', 'Xadrez lilás', 'piso', 50),
  W('f-xadrez-menta', 'Xadrez menta', 'piso', 50),
  W('f-tabuas-mel', 'Tábuas cor de mel', 'piso', 45),
];

/** Roupas da coleção da loja (as antigas saíram da loja; quem já tem continua usando). */
export const PAINTED_ROUPAS = new Set(['moletom-urso', 'jardineira', 'sueter-trancas', 'capa-chuva', 'pijama-lua', 'vestido-flores', 'jaqueta-college', 'camisa-havaiana', 'colete-explorador', 'sueter-natal', 'cardiga-perolas', 'jaleco-chef', 'marinheiro-roupa', 'jaqueta-rock']);
/** Móveis desenhados: só a coleção nova está à venda (os antigos saíram da loja; quem já tem continua usando).
 *  Os objetinhos (bolo, violão, balão…) continuam. As roupas antigas continuam à venda junto com as novas. */
for (const i of ITEMS) if ((i.kind === 'movel' || i.kind === 'decor' || i.kind === 'brinquedo') && i.svg && !/^[nc]-/.test(i.svg) && !i.souvenir && !i.chestOnly) i.souvenir = true;
// Roupas que saíram da loja (cenários, galáxias, comidas e fantasias que não agradaram): quem já tem continua usando.
export const APOSENTADAS = new Set(['morango', 'por-do-sol', 'cogumelo', 'galaxia', 'margarida', 'aquario', 'cupcake', 'carnaval', 'nuvem', 'joaninha', 'principe', 'girassol', 'pipoca', 'heroi', 'cisne', 'campo', 'donut', 'circo', 'limonada', 'cacto', 'pirata', 'melancia', 'patchwork', 'cavaleiro', 'ovo', 'piquenique', 'gala-estrelas', 'tunica-sol'].map((k) => `v-${k}`)
  .concat(['s-girassol', 's-galaxia', 's-nuvens', 's-saia-arcoiris', 's-saia-tortinha', 's-remendos', 'fantasia-morango', 'fantasia-abacate', 'manto-mago', 'estrelado', 'blusa-jardim', 'g-melancia', 'g-planeta', 'x-pantufa-abacate', 'x-bota-estrelas']));
for (const i of ITEMS) if (APOSENTADAS.has(i.base ?? i.id) || APOSENTADAS.has(i.id)) i.souvenir = true;
/** Coleção "Casa": os itens que eram emoji ganham o desenho novo, e todo móvel com desenho novo fica na
 *  largura do seu tipo (as peças ficam na proporção certa entre si). */
for (const i of ITEMS) {
  if (!i.svg && CASA_EMOJI[i.id] && (i.kind === 'movel' || i.kind === 'decor' || i.kind === 'brinquedo')) {
    const [k, c1, c2] = CASA_EMOJI[i.id];
    i.svg = `c-${k}`;
    i.c1 = c1;
    i.c2 = c2;
  }
  const k = casaKeyOf(i.svg);
  const w = k && larguraDaChave(k);
  if (w) i.size = w;
}
/** Móveis de antes da coleção nova (casinhas de galho, emojis, kits antigos…) saíram do jogo: só ficam os da coleção
 *  nova (n-/c-) e os da base lunar. Somem da loja, dos baús, das casas e da Bolsa. */
const FURN_KINDS = new Set<ItemKind>(['movel', 'decor', 'brinquedo']);
const MOON_KEEP = new Set(['foguete-hami', 'bandeira-lua', 'cama-cratera', 'mobile-planetas', 'luminaria-lua']);
const isNewFurn = (i: Item) => /^[nc]-/.test(i.id) || /^[nc]-/.test(i.svg ?? '') || i.id.startsWith('lua-') || MOON_KEEP.has(i.id);
export const OLD_FURNITURE = new Set(ITEMS.filter((i) => FURN_KINDS.has(i.kind) && !isNewFurn(i)).map((i) => i.id));
for (const i of ITEMS) if (OLD_FURNITURE.has(i.id)) i.souvenir = true;
// a caminha redonda saiu do jogo: some da loja e das casas de quem tinha
export const isOldFurniture = (id: string) => OLD_FURNITURE.has(id) || id.startsWith('n-caminha-');

/** Chapéus de antes da coleção lisa (coroas, tiaras, orelhas, fones…): saíram da loja, dos baús, dos presentes e dos
 *  looks. Quem já tinha continua com o seu. */
const CHAPEUS_ANTIGOS = /^(coroa|coroa-(rei|estrelas|flores)|chef(-doce)?|fone-(rosa|preto|branco|azul|menta)|flor-(rosa|amarelo|branco|lilas|vermelho)|faixa-\w+|orelhas-coelho-\w+|touca-(urso-\w+|morango)|n?-?tiara(-(jardim|borboleta-\w+|lilas|rosa|azul|dourada|prata|verde))?|aureola|viking|sapo|antenas|unicornio|pirata|formatura|bruxa|bruxinha-rosa|chapeu-(mago-\w+|cogumelo|marinheiro)|capacete-obra(-rosa)?|n-flores|n-coroa|n-rena|gorro-gatinho)$/;
for (const i of ITEMS) if (i.kind === 'chapeu' && CHAPEUS_ANTIGOS.test(i.id)) i.souvenir = true;

/** Peça que saiu da loja (ainda vale para quem já tem). As roupas antigas voltaram: nenhuma peça de vestir está fora. */
export const retired = (id: string) => REMOVED_WEAR.has(id);

/** Peças tiradas do app: somem do guarda-roupa e dos looks de quem tinha. */
export const REMOVED_WEAR = new Set(['capacete', 'capacete-estelar', 'chapeu-cogumelo-rosa', 'asas-anjo', 'm-guarda-chuva', 'asas-fada', 'fantasia-dino-verde', 'fantasia-dino-roxo', 'macacao-dino', 'capuz-dino', 'cachecol-listrado',
  // coisinhas de segurar na patinha (só as bandeiras ficaram)
  'm-suco', 'm-microfone', 'm-cestinha', 'm-pirulito', 'm-balao', 'm-varinha', 'm-girassol', 'm-chaveiro', 'm-pelucia', 'm-cha', 'm-sorvete', 'm-livro', 'm-martelo', 'm-frigideira', 'm-tesoura', 'm-mapa', 'm-sacola',
]);

export const itemById = (id: string | null | undefined) => ITEMS.find((i) => i.id === id);

export const KIND_LABEL: Record<ItemKind, string> = {
  chapeu: 'Chapéus',
  oculos: 'Óculos',
  roupa: 'Roupas',
  short: 'Shorts',
  calcado: 'Calçados',
  mao: 'Na patinha',
  acessorio: 'Acessórios',
  efeito: 'Efeitos',
  movel: 'Móveis',
  decor: 'Decoração',
  brinquedo: 'Brinquedos',
  comida: 'Comidas',
  parede: 'Papéis de parede',
  piso: 'Pisos',
};

export const WEARABLE_KINDS: ItemKind[] = ['chapeu', 'oculos', 'roupa', 'short', 'calcado', 'mao', 'acessorio', 'efeito'];

/** Looks completos: comprar o look sai 20% mais barato (só as peças que faltam). */
export interface Look {
  id: string;
  name: string;
  emoji: string;
  items: string[];
}
export const LOOKS: Look[] = [
  // coleção nova (feita do zero)
  { id: 'n-friozinho', name: 'Friozinho', emoji: '🧣', items: ['n-gorro-azul', 'n-sueter-vermelho', 'n-cachecol-azul'] },
  { id: 'n-parque', name: 'Passeio no parque', emoji: '🌳', items: ['n-bone-azul', 'n-polo-verde', 'n-bandana-azul'] },
  { id: 'n-arrumado', name: 'Todo arrumado', emoji: '🎀', items: ['n-colete-preto', 'n-gravata-vermelha', 'n-redondo-preto'] },
  { id: 'n-chuva', name: 'Dia de chuva', emoji: '💧', items: ['n-balde-amarelo', 'n-capa-chuva-amarela'] },
  { id: 'n-festa', name: 'Dia de festa', emoji: '🎉', items: ['n-festa-rosa', 'n-vestido-rosa', 'n-coracao'] },
  { id: 'n-praia', name: 'Dia de praia', emoji: '🏖️', items: ['n-balde-verde', 'n-listrada-azul'] },
  { id: 'n-natal', name: 'Natal', emoji: '🎄', items: ['n-noel', 'n-noel-roupa', 'n-sininho-vermelha'] },
  { id: 'n-natal-rena', name: 'Renazinha', emoji: '🎄', items: ['n-noel', 'n-sueter-natal-vermelho', 'n-cachecol-natal'] },
  { id: 'n-jardim', name: 'Jardineiro', emoji: '🌼', items: ['chapeu-palha', 'n-jardineira-jeans'] },
  { id: 'n-raposinha', name: 'Raposinha', emoji: '🐶', items: ['n-raposa', 'n-coleira-vermelha'] },
  { id: 'n-ursinho', name: 'Ursinho', emoji: '🧸', items: ['n-urso', 'n-gravata-vermelha'] },
  { id: 'n-realeza', name: 'Realeza', emoji: '👑', items: ['cartola', 'n-colete-azul', 'n-gravata-preta'] },
  { id: 'chef-novo', name: 'Chef de cozinha', emoji: '👩‍🍳', items: ['b-bandana-vermelha', 'jaleco-chef'] },
  { id: 'marujo', name: 'Marinheiro', emoji: '🌊', items: ['b-capitao-branco', 'marinheiro-roupa'] },
  { id: 'rockstar', name: 'Rockstar', emoji: '🎸', items: ['jaqueta-rock', 'oculos-dourados'] },
  { id: 'piquenique', name: 'Piquenique', emoji: '🌼', items: ['chapeu-palha', 'vestido-flores'] },
  { id: 'artista', name: 'Artista', emoji: '🎨', items: ['boina-pintor', 'cardiga-perolas', 'oculos-dourados'] },
  { id: 'inverno-novo', name: 'Friozinho', emoji: '🧣', items: ['b-orelheira-marrom', 'sueter-trancas'] },
  { id: 'praia', name: 'Dia de praia', emoji: '🏖️', items: ['chapeu-sol-amarelo', 'sol', 'florida-azul', 'colar-flores'] },
  { id: 'inverno', name: 'Inverno quentinho', emoji: '❄️', items: ['gorro-branco', 'moletom-roxo'] },
  { id: 'atleta', name: 'Atleta', emoji: '🏃', items: ['b-viseira-rosa', 'regata', 'pochete-preto'] },
  { id: 'abelhinha', name: 'Abelhinha', emoji: '🐝', items: ['abelha', 'fx-flores'] },
  { id: 'estudante', name: 'Estudante', emoji: '📚', items: ['quadrado-preto', 'listrada-azul', 'mochila'] },
  { id: 'rock', name: 'Rockstar', emoji: '🎸', items: ['b-virado-mostarda', 'sol', 'jaqueta-preto', 'fx-notas'] },
  { id: 'chef-look', name: 'Chef', emoji: '👩‍🍳', items: ['b-bandana-vermelha', 'avental', 'lenco-vermelho'] },
  { id: 'gala', name: 'Noite de gala', emoji: '🎩', items: ['cartola', 'monoculo', 'smoking', 'gravata'] },
  { id: 'fada', name: 'Fadinha', emoji: '🧚', items: ['laco-roxo', 'tutu-lilas', 'fx-brilhos'] },
  { id: 'realeza', name: 'Realeza', emoji: '👑', items: ['cartola', 'capa-roxo', 'colar-perolas', 'fx-aura-dourada'] },
  { id: 'espaco', name: 'Astronauta', emoji: '🚀', items: ['astronauta', 'fx-estrelas'] },
  { id: 'formando', name: 'Formatura', emoji: '🎓', items: ['b-palheta-creme', 'smoking', 'medalha'] },
  { id: 'construtor', name: 'Construtor', emoji: '🪜', items: ['bone-amarelo', 'colete-obra'] },
  { id: 'cozinheiro', name: 'Mestre-cuca', emoji: '🍳', items: ['b-bandana-vermelha', 'dolma'] },
  { id: 'estilista', name: 'Estilista', emoji: '🧶', items: ['boina-lilas', 'avental-costura'] },
  { id: 'capitao', name: 'Capitão', emoji: '🗺️', items: ['b-capitao-branco', 'casaco-capitao'] },
];
export const HOUSE_KINDS: ItemKind[] = ['movel', 'decor', 'brinquedo'];

export const SEASONS: Record<Season, { label: string; months: number[]; until: string }> = {
  natal: { label: 'Temporada de Natal', months: [10, 11], until: 'até 31 de dezembro' },
  junina: { label: 'Arraiá do Lumbi', months: [5, 6], until: 'até 31 de julho' },
  halloween: { label: 'Dia das Bruxinhas', months: [9], until: 'até 31 de outubro' },
};

export function inSeason(item: Item, date = new Date()) {
  return !item.season || SEASONS[item.season].months.includes(date.getMonth());
}

export function currentSeason(date = new Date()): Season | null {
  const m = date.getMonth();
  return (Object.keys(SEASONS) as Season[]).find((s) => SEASONS[s].months.includes(m)) ?? null;
}

/** Coleções temáticas: compra o estilo inteiro com desconto e já arruma a casa. */
export interface StyleSet {
  id: string;
  name: string;
  wallpaper: string;
  floor: string;
  items: { itemId: string; x: number; y: number; flip?: boolean }[];
  plus?: boolean;
  /** Quarto só de cores (base das casas das arenas): não aparece mais na loja de quartos. */
  base?: boolean;
  /** Coleção temática: vem com uma roupinha do mesmo tema (já vestida ao comprar). */
  outfit?: { roupa: string; chapeu?: string };
  /** Cor do cartão da coleção na loja. */
  tone?: string;
}

/** Forma (medidas e lugar) de um item da casa. */
export const formaDoItem = (id: string): Forma => formaDe(itemById(id) ?? { id });
/** Um quarto montado pela planta (data/quartos.ts). */
export const planta = (id: string, troca?: Record<string, string>) => montar(PLANTAS[id], formaDoItem, troca);

export const STYLES: StyleSet[] = [
  // Coleções: cada quarto com móveis, parede e piso do tema
  { id: 'quarto-natal', name: 'Natal em casa', tone: '#F7DCD2', wallpaper: 'p-natal', floor: 'f-natal', items: planta('natal') },
  { id: 'quarto-futebol', name: 'Quarto do time', tone: '#D3E8F7', wallpaper: 'p-futebol', floor: 'f-quadra', items: planta('futebol') },
  { id: 'quarto-arraia', name: 'Arraiá do Lumbi', tone: '#FFE9C2', wallpaper: 'p-arraia', floor: 'f-arraia', items: planta('arraia') },
  { id: 'quarto-musica', name: 'Estúdio de música', tone: '#E4DAF8', wallpaper: 'p-musica', floor: 'f-palco', items: planta('musica') },
  { id: 'quarto-jogos', name: 'Quarto dos jogos', tone: '#DDD8FA', wallpaper: 'p-jogos', floor: 'f-jogos', items: planta('gamer') },
  { id: 'quarto-biblioteca', name: 'Biblioteca', tone: '#DCE8DF', wallpaper: 'p-biblioteca', floor: 'f-biblioteca', items: planta('biblioteca') },
  { id: 'quarto-roca', name: 'Cozinha da roça', tone: '#DDF0E6', wallpaper: 'p-roca', floor: 'f-roca', items: planta('roca') },
  { id: 'quarto-festa', name: 'Festa de aniversário', tone: '#FFE3EC', wallpaper: 'p-festa', floor: 'f-festa', items: planta('aniversario') },
  { id: 'quarto-plantas', name: 'Cantinho das plantas', tone: '#F3E8D6', wallpaper: 'p-plantas', floor: 'f-plantas', items: planta('plantas') },
  // Quartos prontos da coleção nova (Marcenaria → Quartos): parede, piso e móveis já arrumados.
  // Quartos temáticos para todos: cada um com móveis desenhados para o tema, parede e piso próprios.
  { id: 'tema-cafeteria', name: 'Cafeteria aconchegante', tone: '#FCE1D6', wallpaper: 'p-cafe', floor: 'f-cafe', items: planta('tema-cafeteria') },
  { id: 'tema-chale', name: 'Chalé no bosque', tone: '#F3DCC4', wallpaper: 'p-toras', floor: 'f-cabana', items: planta('tema-chale') },
  { id: 'tema-atelie', name: 'Ateliê da artista', tone: '#E6F2EC', wallpaper: 'p-atelie', floor: 'f-atelie', items: planta('tema-atelie') },
  { id: 'tema-zen', name: 'Cantinho zen', tone: '#F6EEDB', wallpaper: 'p-zen', floor: 'f-tatame', items: planta('tema-zen') },
  { id: 'tema-praia', name: 'Casinha de praia', tone: '#DDF3F5', wallpaper: 'p-praia-casa', floor: 'f-praia', items: planta('tema-praia') },
  { id: 'quarto-princesa', base: true, name: 'Quarto de princesa', tone: '#FBD7E3', wallpaper: 'p-rosinha', floor: 'f-creme', items: planta('quarto-princesa') },
  { id: 'quarto-lavanda', base: true, name: 'Quarto lavanda', tone: '#E6DDF8', wallpaper: 'p-lavanda', floor: 'f-clara', items: planta('quarto-lavanda') },
  { id: 'sala-menta', base: true, name: 'Sala menta', tone: '#D8F0E4', wallpaper: 'p-menta', floor: 'f-madeira', items: planta('sala-menta') },
  { id: 'cozinha-docinha', base: true, name: 'Cozinha docinha', tone: '#FFF1D6', wallpaper: 'p-creme', floor: 'f-ladrilho', items: planta('cozinha-docinha') },
  { id: 'banheiro-azul', base: true, name: 'Banheiro azulzinho', tone: '#DCEFFA', wallpaper: 'p-azulzinho', floor: 'f-azulejo', items: planta('banheiro-azul') },
  // Quartos bem decorados e coloridos (parede estampada, piso xadrez ou de tábuas e muitos móveis arrumados)
  // Quartos arrumados como um quarto de verdade: a cama encostada embaixo da janela, um móvel alto em cada
  // canto, quadros só por cima dos móveis (nunca na janela) e o meio do chão livre para o Lumbi.
  { id: 'deco-morango', name: 'Quarto morango', tone: '#FCD3E0', wallpaper: 'p-ossinhos', floor: 'f-xadrez-rosa', items: planta('deco-morango') },
  { id: 'deco-margarida', name: 'Quarto margarida', tone: '#E4DCFA', wallpaper: 'p-margaridas', floor: 'f-xadrez-lilas', items: planta('deco-margarida') },
  { id: 'deco-estrelinha', name: 'Sala estrelinha', tone: '#D6EAFB', wallpaper: 'p-estrelinhas', floor: 'f-tabuas-mel', items: planta('deco-estrelinha') },
  { id: 'deco-pessego', name: 'Quarto pêssego', tone: '#FFE2D4', wallpaper: 'p-coracoes-mini', floor: 'f-xadrez-menta', items: planta('deco-pessego') },
  // Quartos temáticos do Lumbi+: móveis desenhados para o tema e a roupinha que combina (já vestida ao comprar).
  { id: 'plus-fundo-mar', name: 'Mundo do fundo do mar', plus: true, tone: '#CDEFFA', wallpaper: 'p-oceano', floor: 'f-areia-dourada', outfit: { roupa: 'n-sereia-turquesa' }, items: planta('plus-fundo-mar') },
  { id: 'plus-noite', name: 'Noite estrelada', plus: true, tone: '#DCDDF8', wallpaper: 'p-noite', floor: 'f-nuvem', outfit: { roupa: 'n-gala-azul', chapeu: 'cartola' }, items: planta('plus-noite') },
  { id: 'plus-jardim', name: 'Jardim encantado', plus: true, tone: '#E2F5D6', wallpaper: 'p-encantado', floor: 'f-relva', outfit: { roupa: 'n-kimono-verde', chapeu: 'b-cloche-lilas' }, items: planta('plus-jardim') },
  { id: 'cantinho-leitura', base: true, name: 'Cantinho de leitura', tone: '#FFF0C2', wallpaper: 'p-girassois', floor: 'f-clara', items: planta('cantinho-leitura') },

  {
    id: 'tema-inverno',
    name: 'Inverno fofinho',
    tone: '#DCEBFA',
    wallpaper: 'p-azulzinho',
    floor: 'f-azul',
    outfit: { roupa: 'pijama-patos', chapeu: 'touca-inverno' },
    items: [
      { itemId: 'k-inv-tapete-urso', x: 50, y: 93 },
      { itemId: 'k-inv-cama-pinguim', x: 30, y: 70 },
      { itemId: 'k-inv-banheira', x: 71, y: 70 },
      { itemId: 'k-inv-boneco-neve', x: 77, y: 90 },
      { itemId: 'k-inv-flocos', x: 25, y: 30 },
    ],
  },
  {
    id: 'tema-praia',
    name: 'Dia de praia',
    tone: '#FFEFD2',
    wallpaper: 'p-praia',
    floor: 'f-areia',
    outfit: { roupa: 'camisa-praia', chapeu: 'chapeu-praia' },
    items: [
      { itemId: 'k-praia-toalha', x: 48, y: 93 },
      { itemId: 'k-praia-espreguicadeira', x: 30, y: 70 },
      { itemId: 'k-praia-prancha', x: 58, y: 70 },
      { itemId: 'k-praia-coqueiro', x: 75, y: 70 },
      { itemId: 'k-praia-castelo', x: 70, y: 90 },
    ],
  },
  {
    id: 'tema-jardim',
    name: 'Jardim encantado',
    tone: '#E3F4D6',
    wallpaper: 'p-menta',
    floor: 'f-grama',
    outfit: { roupa: 'blusa-jardim', chapeu: 'chapeu-palha' },
    items: [
      { itemId: 'k-jar-tapete-folha', x: 50, y: 93 },
      { itemId: 'k-jar-cama-cogumelo', x: 30, y: 70 },
      { itemId: 'k-jar-abajur-flor', x: 58, y: 70 },
      { itemId: 'k-jar-mesa-tronco', x: 72, y: 70 },
      { itemId: 'k-jar-pufe-sapo', x: 77, y: 90 },
      { itemId: 'k-jar-guirlanda', x: 75, y: 30 },
    ],
  },
  {
    id: 'tema-assombrado',
    name: 'Assombrado fofo',
    tone: '#F6D9E8',
    wallpaper: 'p-assombrado',
    floor: 'f-concreto',
    outfit: { roupa: 'moletom-assombrado', chapeu: 'n-boina-preta' },
    items: [
      { itemId: 'k-ass-tapete', x: 50, y: 93 },
      { itemId: 'k-ass-cama', x: 24, y: 72 },
      { itemId: 'k-ass-lareira', x: 50, y: 66 },
      { itemId: 'k-ass-caldeirao', x: 72, y: 70 },
      { itemId: 'k-ass-lustre', x: 50, y: 19 },
      { itemId: 'k-ass-relogio', x: 80, y: 28 },
      { itemId: 'k-ass-quadro', x: 14, y: 30 },
    ],
  },
  {
    id: 'tema-amor',
    name: 'Cantinho do amor',
    tone: '#FBE0E2',
    wallpaper: 'p-amor',
    floor: 'f-concreto',
    outfit: { roupa: 'vestido-amor', chapeu: 'laco-amor' },
    items: [
      { itemId: 'k-amor-tapete', x: 50, y: 93 },
      { itemId: 'k-amor-cama', x: 24, y: 72 },
      { itemId: 'k-amor-lareira', x: 50, y: 66 },
      { itemId: 'k-amor-estante', x: 70, y: 68 },
      { itemId: 'k-amor-almofadas', x: 78, y: 86 },
      { itemId: 'k-amor-lustre', x: 50, y: 17 },
      { itemId: 'k-amor-prateleira', x: 16, y: 30 },
    ],
  },
  {
    id: 'tema-neon',
    name: 'Festa neon',
    tone: '#D9E2FF',
    wallpaper: 'p-neon',
    floor: 'f-metal',
    outfit: { roupa: 'jaqueta-neon', chapeu: 'fone-neon' },
    items: [
      { itemId: 'k-neon-disco', x: 50, y: 93 },
      { itemId: 'k-neon-cama', x: 22, y: 72 },
      { itemId: 'k-neon-som', x: 54, y: 68 },
      { itemId: 'k-neon-jukebox', x: 73, y: 68 },
      { itemId: 'k-neon-microfone', x: 86, y: 76 },
      { itemId: 'k-neon-globo', x: 50, y: 17 },
      { itemId: 'k-neon-letreiro', x: 16, y: 30 },
    ],
  },
  {
    id: 'tema-doce',
    name: 'Doceria',
    tone: '#FFE4EF',
    wallpaper: 'p-doce',
    floor: 'f-creme',
    outfit: { roupa: 'avental-doce', chapeu: 'b-bandana-vermelha' },
    items: [
      { itemId: 'k-doce-tapete', x: 50, y: 93 },
      { itemId: 'k-doce-cama', x: 26, y: 72 },
      { itemId: 'k-doce-estante', x: 60, y: 68 },
      { itemId: 'k-doce-pirulito', x: 76, y: 70 },
      { itemId: 'k-doce-relogio', x: 78, y: 28 },
      { itemId: 'k-doce-guirlanda', x: 20, y: 26 },
    ],
  },
  {
    id: 'princesa-plus',
    name: 'Quarto de princesa',
    plus: true,
    wallpaper: 'p-coracoes',
    floor: 'f-clara',
    items: [
      { itemId: 'k-tapete-coracao-rosa', x: 50, y: 95 },
      { itemId: 'k-cama-dossel-rosa', x: 26, y: 72 },
      { itemId: 'k-neon-coracao-rosa', x: 18, y: 26 },
      { itemId: 'k-penteadeira-rosa', x: 80, y: 70 },
      { itemId: 'k-varal-luzes-rosa', x: 76, y: 22 },
      { itemId: 'k-pufe-gato-rosa', x: 88, y: 95 },
      { itemId: 'k-ursinho-rosa', x: 10, y: 97 },
    ],
  },
  {
    id: 'parquinho-plus',
    name: 'Parquinho do Lumbi',
    plus: true,
    wallpaper: 'p-ceu',
    floor: 'f-grama',
    items: [
      { itemId: 'k-tapete-arcoiris-colorido', x: 50, y: 97 },
      { itemId: 'k-castelinho-rosa', x: 20, y: 72 },
      { itemId: 'k-escorregador-amarelo', x: 50, y: 74 },
      { itemId: 'k-balanco-rosa', x: 80, y: 74 },
      { itemId: 'k-tenda-menta', x: 88, y: 95 },
      { itemId: 'k-varal-luzes-azul', x: 50, y: 22 },
    ],
  },
  {
    id: 'quarto-rosa',
    name: 'Quartinho rosa',
    wallpaper: 'p-coracoes',
    floor: 'f-clara',
    items: [
      { itemId: 'k-tapete-coracao-rosa', x: 50, y: 95 },
      { itemId: 'k-cama-rosa', x: 25, y: 71 },
      { itemId: 'k-criado-rosa', x: 50.5, y: 68 },
      { itemId: 'k-penteadeira-rosa', x: 80, y: 70 },
      { itemId: 'k-quadro-coracao-rosa', x: 17, y: 38 },
      { itemId: 'k-ursinho-rosa', x: 12, y: 97 },
      { itemId: 'k-pufe-rosa', x: 86, y: 94 },
    ],
  },
  {
    id: 'sala-azul',
    name: 'Salinha azul',
    wallpaper: 'p-cinza',
    floor: 'f-madeira',
    items: [
      { itemId: 'k-tapete-retangulo-azul', x: 50, y: 97 },
      { itemId: 'k-sofa-azul', x: 27, y: 71 },
      { itemId: 'k-quadro-dourado', x: 20, y: 38 },
      { itemId: 'k-rack-tv-branco', x: 78, y: 70 },
      { itemId: 'k-mesa-centro-madeira', x: 34, y: 87 },
      { itemId: 'k-luminaria-amarela', x: 94, y: 88 },
      { itemId: 'k-planta-grande-branca', x: 7, y: 84 },
    ],
  },
  {
    id: 'cantinho-hamster',
    name: 'Cantinho do cachorrinho',
    wallpaper: 'p-bolinhas',
    floor: 'f-grama',
    items: [
      { itemId: 'k-tapete-verde', x: 50, y: 95 },
      { itemId: 'k-torre-rosa', x: 22, y: 71 },
      { itemId: 'k-casinha-azul', x: 78, y: 71 },
      { itemId: 'k-tubo-rosa', x: 50, y: 74 },
      { itemId: 'k-almofada-rosa', x: 16, y: 95 },
      { itemId: 'k-planta-pendurada-rosa', x: 92, y: 28 },
    ],
  },
  {
    id: 'minimalista',
    name: 'Minimalista',
    wallpaper: 'p-creme',
    floor: 'f-clara',
    items: [
      { itemId: 'luminaria', x: 82, y: 58 },
      { itemId: 'planta', x: 12, y: 74 },
      { itemId: 'mesa', x: 30, y: 72 },
    ],
  },
  {
    id: 'aconchegante',
    name: 'Aconchegante',
    wallpaper: 'p-listras',
    floor: 'f-carpete',
    items: [
      { itemId: 'sofa', x: 22, y: 66 },
      { itemId: 'tapete', x: 50, y: 88 },
      { itemId: 'vela', x: 84, y: 70 },
      { itemId: 'livros', x: 72, y: 76 },
    ],
  },
  {
    id: 'natureza',
    name: 'Natureza',
    wallpaper: 'p-bolinhas',
    floor: 'f-grama',
    items: [
      { itemId: 'planta', x: 10, y: 70 },
      { itemId: 'cacto', x: 86, y: 74 },
      { itemId: 'flores', x: 74, y: 78 },
      { itemId: 'casinha', x: 24, y: 70 },
    ],
  },
  {
    id: 'moderno',
    name: 'Moderno',
    wallpaper: 'p-cinza',
    floor: 'f-azulejo',
    items: [
      { itemId: 'luminaria', x: 86, y: 58 },
      { itemId: 'quadro', x: 24, y: 30 },
      { itemId: 'cadeira', x: 18, y: 72 },
      { itemId: 'estante', x: 72, y: 62 },
    ],
  },
  {
    id: 'tropical',
    name: 'Tropical',
    wallpaper: 'p-folhas',
    floor: 'f-madeira',
    items: [
      { itemId: 'palmeira', x: 12, y: 66 },
      { itemId: 'flores', x: 84, y: 76 },
    ],
  },
  {
    id: 'colorido',
    name: 'Colorido',
    wallpaper: 'p-bolinhas',
    floor: 'f-azulejo',
    items: [
      { itemId: 'balao', x: 84, y: 40 },
      { itemId: 'bola', x: 72, y: 84 },
      { itemId: 'tapete', x: 50, y: 88 },
      { itemId: 'arco-iris', x: 22, y: 30 },
    ],
    plus: true,
  },
  {
    id: 'pastel',
    name: 'Pastel',
    wallpaper: 'p-lavanda',
    floor: 'f-carpete',
    items: [
      { itemId: 'nuvem', x: 20, y: 28 },
      { itemId: 'estrela', x: 80, y: 26 },
      { itemId: 'ursinho', x: 82, y: 76 },
    ],
  },
];

/** Tudo o que vem na coleção (casa e, nas temáticas, a roupinha). */
export const styleIds = (style: StyleSet) => [style.wallpaper, style.floor, ...style.items.map((i) => i.itemId), ...(style.outfit ? [style.outfit.roupa, style.outfit.chapeu].filter((x): x is string => !!x) : [])];

/** Preço do quarto inteiro: soma do que falta, com 25% de desconto. */
export function stylePrice(style: StyleSet, owned: (id: string) => boolean): number {
  const ids = styleIds(style);
  const missing = [...new Set(ids)].filter((id) => !owned(id));
  return Math.round((missing.reduce((s, id) => s + (itemById(id)?.price ?? 0), 0) * 0.75) / 5) * 5;
}

/** Receitas da cozinha: 3 ingredientes viram um prato que alimenta mais. */
export const RECIPES = [
  { result: 'salada', name: 'Saladinha colorida', needs: ['brocolis', 'cenoura', 'milho'] },
  { result: 'espetinho', name: 'Espetinho de frutas', needs: ['morango', 'banana', 'maca'] },
  { result: 'bolinho', name: 'Bolinho de aniversário', needs: ['banana', 'semente', 'mirtilo'] },
];
