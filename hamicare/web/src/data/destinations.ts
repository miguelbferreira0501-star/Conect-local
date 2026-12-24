// Destinos das viagens do Lumbi (cada um com o seu cenário). Os das arenas já liberadas são da pessoa;
// os outros podem ser comprados com lumis (os "Premium" só para quem tem o Lumbi+).
// Cada destino tem uma lembrança para colecionar (7 peças) e cartões de lembrança (24).
export interface Destination {
  id: string;
  name: string;
  /** O que o Lumbi diz antes de ir. */
  line: string;
  price: number;
  plus?: boolean;
  souvenir: { name: string; emoji: string };
}

export const DESTINATIONS: Destination[] = [
  { id: 'casinha', name: 'Bosque da Casinha', line: 'Vou dar uma volta no bosque aqui pertinho. Quem sabe acho uma pinha bonita?', price: 0, souvenir: { name: 'Pinha', emoji: '🌰' } },
  { id: 'jardim', name: 'Parque de Diversões', line: 'Roda-gigante, carrossel e pipoca quentinha. Vamos brincar?', price: 400, souvenir: { name: 'Bilhetinho', emoji: '🎟️' } },
  { id: 'vila', name: 'Feirinha da Vila', line: 'Tem feirinha na vila hoje! Vou passear entre as barraquinhas.', price: 600, souvenir: { name: 'Lanterninha', emoji: '🏮' } },
  { id: 'floresta', name: 'Velho Oeste', line: 'Vou dar uma volta na cidadezinha do Velho Oeste. Iiiiha!', price: 1000, souvenir: { name: 'Cactozinho', emoji: '🌵' } },
  { id: 'tropical', name: 'Praia Ensolarada', line: 'Sol, areia e água fresquinha. Partiu praia!', price: 1000, souvenir: { name: 'Conchinha', emoji: '🐚' } },
  { id: 'neve', name: 'Vila Nevada', line: 'Chocolate quente, patinação no lago e um bonequinho de neve!', price: 1500, souvenir: { name: 'Floco de neve', emoji: '❄️' } },
  { id: 'cidade', name: 'Cidade das Luzes', line: 'A cidade fica tão bonita com as luzes acesas. Vamos?', price: 1500, souvenir: { name: 'Balãozinho', emoji: '🎈' } },
  { id: 'pracinha', name: 'Pracinha dos Brinquedos', line: 'Escorregador, balanço e sorvete na pracinha. Que delícia!', price: 1200, souvenir: { name: 'Pirulito', emoji: '🍭' } },
  { id: 'centro', name: 'Centro da Cidade', line: 'Vou passear na praça do centro: padaria, cafezinho e a fonte!', price: 1200, souvenir: { name: 'Cafezinho', emoji: '☕' } },
  { id: 'shopping', name: 'Shopping', line: 'Dia de passear no shopping e olhar as vitrines!', price: 1500, souvenir: { name: 'Sacolinha', emoji: '🛍️' } },
  { id: 'predios', name: 'Avenida dos Arranha-céus', line: 'Vou ver os prédios gigantes lá do centro. Que altura!', price: 1800, souvenir: { name: 'Predinho', emoji: '🏙️' } },
  { id: 'mar', name: 'Fundo do Mar', line: 'Vou mergulhar e conhecer os peixinhos coloridos!', price: 2000, souvenir: { name: 'Flor do mar', emoji: '🌺' } },
  { id: 'sonhos', name: 'Terra dos Sonhos', line: 'Uma terra de nuvens macias… parece um sonho!', price: 2000, souvenir: { name: 'Nuvenzinha', emoji: '☁️' } },
  { id: 'castelo', name: 'Reino Encantado', line: 'Fui convidado para um chá no castelo. Que chique!', price: 2500, plus: true, souvenir: { name: 'Coroinha', emoji: '👑' } },
  { id: 'espaco', name: 'Estação Espacial', line: 'Contagem regressiva: 3, 2, 1… rumo às estrelas!', price: 3000, plus: true, souvenir: { name: 'Planetinha', emoji: '🪐' } },
  { id: 'celeste', name: 'Ilha Celeste', line: 'Uma ilha flutuando no céu. Vou de pena em pena!', price: 3000, plus: true, souvenir: { name: 'Pena dourada', emoji: '🪶' } },
  { id: 'cerejeiras', name: 'Vale das Cerejeiras', line: 'As cerejeiras floriram! Vou ver a chuva de pétalas cor-de-rosa.', price: 3000, plus: true, souvenir: { name: 'Pétala', emoji: '🌸' } },
  { id: 'aurora', name: 'Lago da Aurora', line: 'Dizem que o céu dança em cores lá no lago. Vou olhar bem quietinho.', price: 3500, plus: true, souvenir: { name: 'Gota de aurora', emoji: '💧' } },
  { id: 'cristais', name: 'Caverna de Cristal', line: 'Uma caverna que brilha sozinha… vou levar minha lanterninha!', price: 3500, plus: true, souvenir: { name: 'Cristal', emoji: '💎' } },
  { id: 'lua', name: 'Lua', line: 'Vou visitar a Lua de novo. Será que tem queijo?', price: 0, souvenir: { name: 'Estrelinha', emoji: '⭐' } },
];

export const destById = (id: string | null | undefined) => DESTINATIONS.find((d) => d.id === id);
export const SOUVENIR_GOAL = 7;
export const CARDS_GOAL = 24;
/** Peças da lembrança: uma a cada três viagens para o destino. */
export const souvenirPieces = (cards: number) => Math.min(SOUVENIR_GOAL, Math.floor(cards / 3));
