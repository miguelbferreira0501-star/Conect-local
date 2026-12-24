// Os quartos prontos, desenhados como planta: o que encosta na parede do fundo, o que encosta na parede da
// esquerda, o que vai pendurado e o que fica solto no chão. As contas de lugar (data/planta.ts) garantem que nada
// atravessa a parede, tapa a janela ou fica em cima do Lumbi. Medidas em unidades da casa; "solto" em px de 680×330.
import type { Forma, Spot } from './planta';
import { naParede, noChao, noLado, prender, ROOM_H, ROOM_W } from './planta';

export interface Planta {
  /** Encostados na parede do fundo, da esquerda para a direita. Número = pular para essa distância do canto. */
  fundo?: (string | number)[];
  /** Encostados na parede da esquerda (virados), do canto para a frente. Número = pular para essa distância. */
  lado?: (string | number)[];
  /** Pendurados na parede do fundo: [peça, em cima de qual móvel (ou distância do canto até o meio dela), altura do chão]. */
  parede?: [string, string | number, number?][];
  /** Pendurados na parede da esquerda: [peça, distância do canto até o meio dela, altura do chão]. */
  paredeLado?: [string, number, number][];
  /** Soltos no chão: [peça, px do meio, px do pé, virada]. */
  solto?: [string, number, number, boolean?][];
}
export interface Lugar {
  itemId: string;
  x: number;
  y: number;
  flip?: boolean;
}
/** Altura de parede que aparece (unidades). */
const TETO = 230;

/** Monta a planta: devolve cada peça no lugar. `troca` = mesma planta com outras cores ou peças. */
export function montar(p: Planta, formaDe: (itemId: string) => Forma, troca: Record<string, string> = {}): Lugar[] {
  const id = (i: string) => troca[i] ?? i;
  const out: Lugar[] = [];
  const add = (itemId: string, s: Spot) => out.push({ itemId, x: +s.x.toFixed(2), y: +s.y.toFixed(2), ...(s.flip ? { flip: true } : {}) });
  const meio: Record<string, { X: number; h: number }> = {};
  for (const [i, x, y, flip] of p.solto ?? []) if (formaDe(id(i)).place === 'tapete') add(id(i), prender(formaDe(id(i)), (x / ROOM_W) * 100, (y / ROOM_H) * 100, !!flip));
  let X = 0;
  for (const i of p.fundo ?? []) {
    if (typeof i === 'number') { X = i; continue; }
    const f = formaDe(id(i));
    add(id(i), noChao(f, X, 0));
    // o desenho recua para a direita com o fundo da peça: o quadro fica no meio do que se vê
    meio[i] = { X: X + f.w / 2 + f.d * 0.12, h: f.h };
    X += f.w + 9;
  }
  let q = 0;
  for (const i of p.lado ?? []) {
    if (typeof i === 'number') { q = i; continue; }
    const f = formaDe(id(i));
    add(id(i), noChao(f, 0, q, true));
    q += (f.gira ? f.w : f.d) + 9;
  }
  for (const [i, onde, h] of p.parede ?? []) {
    const f = formaDe(id(i));
    const m = typeof onde === 'number' ? { X: onde, h: 90 } : meio[onde];
    add(id(i), naParede(f, m.X - f.w / 2, Math.min(TETO - f.h, h ?? Math.max(m.h + 14, 112))));
  }
  for (const [i, qm, h] of p.paredeLado ?? []) add(id(i), noLado(formaDe(id(i)), qm - formaDe(id(i)).w / 2, h));
  for (const [i, x, y, flip] of p.solto ?? []) if (formaDe(id(i)).place !== 'tapete') add(id(i), prender(formaDe(id(i)), (x / ROOM_W) * 100, (y / ROOM_H) * 100, !!flip));
  return out;
}

/** Meio do tapete embaixo do Lumbi. */
const T: [number, number] = [340, 306];

export const PLANTAS: Record<string, Planta> = {
  /* ---------- quartos temáticos novos ---------- */
  natal: {
    // a árvore e a lareira no pedaço da sala que aparece na tela do Início
    fundo: [16, 'c-poltrona-natal-verde', 114, 'c-quebra-nozes-vermelho', 166, 'c-lareira-natal-tijolo', 312, 'c-arvore-natal-classica', 440, 'c-cama-natal-vermelha'],
    lado: [96, 'c-mesa-natal-verde'],
    parede: [['c-guirlanda-natal-verde', 526, 110], ['c-luzes-natal-coloridas', 492, 188]],
    paredeLado: [['c-guirlanda-natal-verde', 56, 116], ['c-luzes-natal-coloridas', 208, 156]],
    solto: [['c-tapete-natal-vermelho', ...T], ['c-trem-natal-vermelho', 206, 320], ['c-presentes-classicos', 470, 302], ['c-boneco-neve-cachecol', 556, 318], ['c-presentes-rosa', 640, 322]],
  },
  futebol: {
    fundo: [14, 'c-cama-futebol-campo', 'n-criado-azul', 240, 'c-vestiario-azul', 362, 'c-trofeus-madeira', 474, 'c-escrivaninha-madeira'],
    lado: [130, 'c-banco-reservas-madeira'],
    parede: [['c-placar-verde', 'c-escrivaninha-madeira', 124], ['c-flamulas-azul', 380, 184]],
    paredeLado: [['c-camisa-azul', 60, 120], ['c-camisa-amarela', 146, 112], ['c-camisa-vermelha', 232, 112]],
    solto: [['c-tapete-campo-verde', ...T], ['c-pufe-bola-classico', 214, 322], ['c-mini-gol-branco', 498, 314], ['c-pufe-bola-classico', 612, 322]],
  },
  arraia: {
    fundo: [16, 'c-mesa-junina-vermelha', 216, 'c-barraca-vermelha', 390, 'c-espantalho-xadrez', 490, 'n-comoda-madeira'],
    lado: [96, 'c-feno-xadrez', 'c-feno-xadrez'],
    parede: [['c-bandeirinhas-coloridas', 366, 168], ['c-balao-junino-colorido', 'n-comoda-madeira', 130]],
    paredeLado: [['c-bandeirinhas-coloridas', 152, 150], ['c-chapeu-palha-parede-palha', 60, 96]],
    solto: [['c-tapete-chita-vermelho', ...T], ['c-sanfona-vermelha', 214, 322], ['c-fogueira-junina', 496, 316], ['c-violao-natural', 602, 316], ['n-planta-terracota', 60, 324]],
  },
  musica: {
    fundo: [16, 'c-piano-branco', 150, 'c-violao-natural', 232, 'c-bateria-vermelha', 384, 'c-vitrola-rosa', 492, 'c-caixa-som-marrom'],
    lado: [90, 'n-sofa-lilas'],
    parede: [['c-discos-coloridos', 322, 142], ['c-notas-parede-roxas', 444, 118], ['c-notas-parede-roxas', 552, 118]],
    paredeLado: [['c-galeria-rosa', 130, 112], ['c-quadro-coracao-rosa', 226, 118]],
    solto: [['c-tapete-piano-roxo', ...T], ['c-microfone-prata', 230, 322], ['c-pufe-lilas', 482, 320], ['n-planta-alta-branco', 646, 320], ['c-caixa-som-rosa', 566, 322]],
  },
  gamer: {
    fundo: [14, 'n-cama-lilas', 'n-criado-branco', 238, 'c-mesa-gamer-rosa', 390, 'c-estante-jogos-branca', 522, 'c-fliperama-roxo'],
    lado: [130, 'n-comoda-azul'],
    parede: [['c-luz-nuvem-azul', 'c-mesa-gamer-rosa', 136], ['c-quadro-controle-rosa', 'c-estante-jogos-branca', 122]],
    paredeLado: [['c-quadro-controle-roxo', 66, 124], ['c-galeria-rosa', 178, 122]],
    solto: [['c-tapete-pixel-lilas', ...T], ['c-puff-pera-roxo', 208, 322], ['c-cadeira-gamer-rosa', 478, 304], ['c-puff-pera-rosa', 610, 322]],
  },
  biblioteca: {
    fundo: [14, 'c-piano-madeira', 146, 'n-planta-alta-terracota', 238, 'c-estante-biblioteca-nogueira', 378, 'c-estante-biblioteca-nogueira', 532, 'c-relogio-pe-madeira'],
    lado: [96, 'n-sofa-verde'],
    paredeLado: [['c-quadro-mapa-antigo', 60, 124], ['c-galeria-madeira', 170, 112], ['n-quadro-madeira', 272, 116]],
    solto: [['c-tapete-persa-vermelho', ...T], ['c-globo-antigo', 222, 322], ['c-bergere-verde', 484, 318], ['c-mesa-leitura-nogueira', 566, 320], ['c-bergere-mostarda', 638, 320]],
  },
  roca: {
    fundo: [16, 'c-pia-creme', 224, 'c-fogao-lenha-tijolo', 352, 'c-armario-louca-menta', 466, 'c-geladeira-menta', 546, 'n-planta-alta-terracota'],
    lado: [84, 'n-comoda-madeira'],
    parede: [['c-panelas-parede-cobre', 512, 160]],
    paredeLado: [['c-cesta-flores-parede-lilas', 44, 112], ['c-galeria-madeira', 144, 122], ['c-cesta-flores-parede-lilas', 236, 112]],
    solto: [['c-tapete-listrado-menta', ...T], ['c-ilha-cozinha-branca', 524, 312], ['c-banquinho-madeira', 440, 326], ['c-banquinho-madeira', 636, 324], ['n-cadeira-amarelo', 216, 318], ['c-cesto-rosa', 74, 324]],
  },
  aniversario: {
    fundo: [18, 'c-mesa-junina-rosa', 170, 'c-baloes-chao-coloridos', 240, 'c-arco-baloes-rosa', 412, 'c-presentes-rosa', 500, 'c-baloes-chao-coloridos', 566, 'n-planta-alta-branco'],
    lado: [84, 'n-sofa-rosa'],
    parede: [['c-letreiro-festa-colorido', 498, 184], ['c-leques-festa-coloridos', 456, 108]],
    paredeLado: [['c-letreiro-festa-colorido', 160, 134]],
    solto: [['c-tapete-confete-rosa', ...T], ['c-mesa-bolo-rosa', 478, 268], ['c-cadeira-festa-branca', 446, 326], ['c-cadeira-festa-branca', 560, 326, true], ['c-pufe-rosa', 216, 322], ['c-presentes-classicos', 74, 324], ['c-presentes-rosa', 642, 322]],
  },
  plantas: {
    fundo: [14, 'n-cama-verde', 180, 'c-vaso-pampas-terracota', 238, 'c-estante-plantas-madeira', 356, 'n-comoda-madeira', 484, 'c-cadeira-suspensa-palha'],
    lado: [130, 'n-comoda-madeira'],
    parede: [['c-galeria-madeira', 'n-comoda-madeira', 120]],
    paredeLado: [['c-macrame-cru', 74, 108], ['n-prateleira-madeira', 190, 140]],
    solto: [['c-tapete-juta-natural', ...T], ['c-pufe-juta-natural', 222, 322], ['n-planta-alta-terracota', 72, 326], ['c-pufe-juta-verde', 486, 320], ['n-planta-terracota', 584, 324], ['n-cacto-rosa', 640, 326]],
  },

  /* ---------- quartos temáticos de antes, na planta nova ---------- */
  'tema-cafeteria': {
    fundo: [16, 'c-vitrine-doces-rosa', 238, 'c-balcao-cafe-menta', 450, 'n-planta-terracota', 520, 'c-geladeira-rosa'],
    lado: [66, 'n-sofa-coral'],
    parede: [['c-lousa-cafe-madeira', 'c-balcao-cafe-menta', 132], ['n-prateleira-branco', 462, 124]],
    paredeLado: [['c-galeria-madeira', 130, 112]],
    solto: [['c-mesa-bistro-marmore', 162, 316], ['c-cadeira-bistro-madeira', 236, 324], ['c-mesa-bistro-marmore', 520, 306], ['c-cadeira-bistro-madeira', 446, 324], ['c-cadeira-bistro-madeira', 600, 320]],
  },
  'tema-chale': {
    fundo: [16, 'c-cama-tronco-xadrez', 234, 'c-lareira-pedra-pedra', 392, 'n-estante-madeira', 494, 'c-lenha-vime'],
    lado: [130, 'n-comoda-madeira'],
    parede: [['c-prateleira-potes-madeira', 540, 112]],
    paredeLado: [['n-quadro-madeira', 72, 118], ['c-galeria-madeira', 188, 122]],
    solto: [['c-tapete-trancado-vermelho', ...T], ['c-lanterna-verde', 226, 322], ['c-cadeira-balanco-madeira', 500, 316], ['n-planta-alta-terracota', 630, 320]],
  },
  'tema-atelie': {
    fundo: [20, 'n-comoda-branco', 150, 'n-planta-alta-amarelo', 246, 'c-mesa-desenho-clara', 398, 'c-carrinho-tintas-azul', 480, 'n-estante-branco'],
    lado: [96, 'n-sofa-azul'],
    parede: [['c-varal-desenhos-colorido', 366, 134]],
    paredeLado: [['c-galeria-rosa', 66, 116], ['c-galeria-branca', 186, 112]],
    solto: [['c-tapete-tinta-creme', ...T], ['c-cavalete-madeira', 500, 306], ['c-banquinho-madeira', 580, 322], ['c-pufe-salvia', 214, 322]],
  },
  'tema-zen': {
    fundo: [16, 'c-bonsai-azul', 246, 'c-biombo-madeira', 392, 'n-planta-alta-terracota', 466, 'c-fonte-pedras-pedra'],
    lado: [96, 'n-comoda-madeira'],
    parede: [['c-lanterna-papel-branca', 470, 116], ['c-lanterna-papel-branca', 560, 116]],
    paredeLado: [['n-quadro-madeira', 150, 128], ['n-quadro-madeira', 50, 128]],
    solto: [['c-tatame-palha', ...T], ['c-almofada-zen-salvia', 210, 318], ['c-almofada-zen-salvia', 478, 318], ['c-velas-creme', 560, 322]],
  },
  'tema-praia': {
    fundo: [24, 'n-comoda-azul', 240, 'c-rede-listrada', 462, 'c-prancha-azul', 516, 'c-palmeira-vime'],
    lado: [96, 'n-sofa-azul'],
    parede: [['c-quadro-praia-branco', 350, 156]],
    paredeLado: [['c-boia-vermelha', 60, 108], ['c-quadro-praia-branco', 180, 112]],
    solto: [['c-tapete-palha-palha', ...T], ['c-cadeira-praia-listrada', 500, 318], ['n-bola-amarelo', 226, 322], ['n-planta-alta-terracota', 636, 320]],
  },

  /* ---------- quartos de cor (casas das arenas) ---------- */
  'quarto-princesa': {
    fundo: [14, 'n-cama-rosa', 'n-criado-branco', 238, 'c-penteadeira-rosa', 352, 'c-porta-rosa', 450, 'n-luminaria-rosa'],
    parede: [['n-estrelinhas-amarelo', 420, 178], ['c-planta-pendurada-rosa', 578, 100]],
    paredeLado: [['c-quadro-coracao-rosa', 66, 118], ['c-galeria-rosa', 170, 112]],
    solto: [['n-tapete-rosa', ...T], ['n-planta-alta-branco', 64, 318], ['c-pufe-rosa', 218, 322], ['c-ursinho-rosa', 474, 318]],
  },
  'quarto-lavanda': {
    fundo: [14, 'n-cama-azul', 184, 'n-luminaria-branco', 240, 'c-escrivaninha-branco', 368, 'n-guarda-roupa-azul', 482, 'n-estante-branco'],
    parede: [['c-galeria-branca', 'c-escrivaninha-branco', 128], ['c-planta-pendurada-branca', 580, 116]],
    paredeLado: [['n-estrelinhas-branco', 130, 144]],
    solto: [['n-tapete-lilas', ...T], ['n-poltrona-lilas', 118, 310, true], ['c-pufe-lilas', 226, 324], ['n-planta-azul', 500, 318]],
  },
  'sala-menta': {
    fundo: [18, 'c-rack-tv-salvia', 176, 'n-luminaria-amarelo', 240, 'c-lareira-branca', 382, 'n-estante-madeira', 482, 'c-porta-verde'],
    lado: [58, 'n-sofa-verde'],
    parede: [['n-quadro-madeira', 'c-lareira-branca', 146], ['c-pendente-salvia', 424, 176], ['c-planta-pendurada-terracota', 586, 114]],
    paredeLado: [['c-galeria-madeira', 134, 112], ['n-relogio-amarelo', 236, 122]],
    solto: [['n-tapete-ret-verde', ...T], ['c-mesa-centro-madeira', 208, 312], ['n-poltrona-amarelo', 510, 318], ['n-planta-alta-terracota', 640, 318], ['c-vaso-flores-branco', 40, 326]],
  },
  'cozinha-docinha': {
    fundo: [18, 'c-pia-menta', 158, 'c-fogao-creme', 240, 'c-geladeira-menta', 320, 'c-ilha-cozinha-branca', 458, 'n-planta-alta-terracota'],
    lado: [92, 'n-comoda-menta'],
    parede: [['n-prateleira-branco', 372, 120], ['c-cuco-madeira', 456, 150], ['c-janela-salvia', 552, 104]],
    paredeLado: [['c-galeria-madeira', 74, 112], ['n-relogio-coral', 176, 124], ['c-arandela-madeira', 246, 116]],
    solto: [['c-tapete-redondo-salvia', ...T], ['n-mesa-branco', 520, 306], ['n-cadeira-amarelo', 440, 322], ['n-cadeira-azul', 616, 322], ['n-tigelas-rosa', 212, 322]],
  },
  'banheiro-azul': {
    fundo: [14, 'n-banheira-branco', 156, 'n-planta-alta-branco', 238, 'n-comoda-branco', 366, 'c-espelho-madeira', 432, 'c-porta-azul'],
    parede: [['n-prateleira-branco', 'n-comoda-branco', 128], ['c-arandela-rosa', 414, 160], ['c-planta-pendurada-branca', 566, 112]],
    paredeLado: [['n-quadro-branco', 60, 120], ['c-quadro-coracao-branco', 146, 116], ['n-prateleira-branco', 240, 124]],
    solto: [['c-tapete-redondo-azul', ...T], ['c-cesto-rosa', 128, 304], ['c-pufe-azul', 222, 322], ['c-ursinho-branco', 470, 318], ['n-bola-azul', 540, 322]],
  },
  'cantinho-leitura': {
    fundo: [20, 'c-piano-madeira', 176, 'n-planta-alta-terracota', 240, 'n-estante-madeira', 334, 'n-estante-branco'],
    parede: [['n-quadro-branco', 474, 126], ['c-planta-pendurada-terracota', 566, 108]],
    paredeLado: [['c-galeria-madeira', 80, 112], ['n-relogio-amarelo', 172, 122], ['n-quadro-madeira', 250, 114]],
    solto: [['n-tapete-amarelo', ...T], ['n-poltrona-amarelo', 506, 306], ['n-luminaria-amarelo', 594, 306], ['c-banquinho-madeira', 134, 312], ['c-vaso-flores-vidro', 226, 322]],
  },
  'deco-morango': {
    fundo: [14, 'n-cama-rosa', 'n-criado-branco', 238, 'c-penteadeira-branco', 350, 'n-guarda-roupa-rosa', 464, 'n-estante-branco'],
    parede: [['c-planta-pendurada-rosa', 572, 112]],
    paredeLado: [['c-galeria-rosa', 94, 112], ['n-relogio-coral', 190, 118], ['c-quadro-coracao-rosa', 254, 112]],
    solto: [['c-tapete-redondo-rosa', ...T], ['n-planta-alta-branco', 640, 322], ['c-pufe-lilas', 206, 322], ['c-ursinho-rosa', 470, 320], ['c-cesto-rosa', 540, 322]],
  },
  'deco-margarida': {
    fundo: [14, 'n-cama-amarelo', 'n-criado-branco', 238, 'c-escrivaninha-branco', 366, 'n-guarda-roupa-azul', 480, 'n-estante-rosa'],
    parede: [['n-prateleira-branco', 'c-escrivaninha-branco', 130], ['c-planta-pendurada-branca', 584, 112]],
    paredeLado: [['c-galeria-branca', 86, 112], ['c-cuco-rosa', 184, 104], ['c-quadro-coracao-branco', 256, 112]],
    solto: [['n-tapete-lilas', ...T], ['n-poltrona-lilas', 516, 318], ['c-pufe-azul', 206, 322], ['n-planta-azul', 72, 322], ['c-ursinho-branco', 618, 322]],
  },
  'deco-estrelinha': {
    fundo: [20, 'c-piano-branco', 236, 'c-lareira-branca', 378, 'n-estante-madeira'],
    lado: [84, 'n-sofa-azul'],
    parede: [['n-quadro-madeira', 'c-lareira-branca', 146], ['c-planta-pendurada-branca', 506, 112]],
    paredeLado: [['c-galeria-branca', 150, 112], ['c-quadro-coracao-branco', 60, 118]],
    solto: [['n-tapete-ret-azul', ...T], ['n-poltrona-amarelo', 516, 316], ['n-planta-alta-terracota', 628, 312], ['c-vaso-flores-vidro', 220, 322]],
  },
  'deco-pessego': {
    fundo: [14, 'n-cama-verde', 'n-criado-rosa', 238, 'n-comoda-rosa', 364, 'c-espelho-dourado', 430, 'n-guarda-roupa-menta'],
    parede: [['n-quadro-rosa', 'n-comoda-rosa', 128], ['c-planta-pendurada-terracota', 570, 112]],
    paredeLado: [['c-galeria-rosa', 84, 112], ['c-arandela-rosa', 166, 118], ['n-relogio-coral', 230, 118]],
    solto: [['c-tapete-redondo-salvia', ...T], ['n-planta-rosa', 72, 322], ['c-pufe-rosa', 206, 322], ['c-banquinho-madeira', 480, 318], ['c-ursinho-caramelo', 556, 322]],
  },
  'plus-fundo-mar': {
    fundo: [14, 'c-cama-concha-rosa', 'c-criado-concha-branco', 240, 'c-aquario-branco', 348, 'c-bau-tesouro-madeira', 430, 'c-coral-rosa', 500, 'c-algas-verdes'],
    parede: [['c-escotilha-dourada', 382, 116], ['c-agua-viva-lilas', 462, 128], ['c-agua-viva-rosa', 556, 124]],
    paredeLado: [['c-escotilha-dourada', 66, 108], ['c-agua-viva-rosa', 150, 104], ['c-escotilha-dourada', 236, 108]],
    solto: [['c-tapete-estrela-coral', ...T], ['c-poltrona-concha-rosa', 520, 314], ['c-pufe-azul', 210, 322], ['c-coral-laranja', 628, 322]],
  },
  'plus-noite': {
    fundo: [14, 'c-cama-nuvem-azul', 'c-criado-lua-azul', 240, 'c-escrivaninha-branco', 368, 'n-estante-branco', 466, 'c-telescopio-lilas'],
    parede: [['c-mobile-estrelas-colorido', 'c-escrivaninha-branco', 130], ['n-estrelinhas-amarelo', 530, 154]],
    paredeLado: [['n-estrelinhas-branco', 120, 144], ['c-quadro-coracao-branco', 270, 112]],
    solto: [['c-tapete-nuvem-lilas', ...T], ['n-poltrona-lilas', 516, 316], ['c-pufe-estrela-amarelo', 206, 322], ['c-ursinho-branco', 616, 322]],
  },
  'plus-jardim': {
    fundo: [14, 'c-cama-flor-rosa', 178, 'n-criado-branco', 240, 'n-comoda-menta', 372, 'c-toco-madeira', 446, 'n-planta-alta-terracota'],
    parede: [['c-arco-flores-colorido', 'n-comoda-menta', 126], ['c-quadro-coracao-madeira', 402, 116], ['c-planta-pendurada-terracota', 560, 112]],
    paredeLado: [['c-galeria-madeira', 84, 112], ['c-cesta-flores-parede-lilas', 176, 108], ['c-quadro-coracao-madeira', 248, 112]],
    solto: [['c-tapete-flor-rosa', ...T], ['c-poltrona-flor-rosa', 520, 314], ['c-cogumelo-vermelho', 214, 322], ['c-pote-vagalumes-rosa', 446, 324], ['c-ursinho-rosa', 618, 322]],
  },

  /* ---------- casa inicial e casa na Lua ---------- */
  inicial: {
    // começo clean, só o essencial, dentro do pedaço da sala que aparece na tela
    fundo: [22, 'n-sofa-lilas', 224, 'n-criado-rosa', 292, 'c-porta-azul', 386, 'n-planta-alta-terracota'],
    solto: [['c-mesa-centro-madeira', 204, 308]],
  },
  lua: {
    fundo: [14, 'lua-cama', 186, 'lua-luminaria', 240, 'lua-estante', 318, 'lua-poltrona', 404, 'lua-telescopio'],
    parede: [['lua-quadro', 420, 122]],
    solto: [['lua-tapete', ...T], ['lua-banheira', 508, 308], ['lua-planta', 604, 316], ['lua-mesa', 202, 318]],
  },
};
