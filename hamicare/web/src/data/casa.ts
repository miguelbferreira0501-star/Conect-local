// Coleção "Casa" (móveis novos, components/casa): que desenho novo cada móvel antigo usa, os itens que eram
// emoji e agora têm desenho, e a largura de cada tipo na casa (em % do cômodo). Só dados (sem React).

/**
 * Todo móvel antigo ganha o desenho novo do mesmo tipo (com as cores dele). Chaves: o `svg` do item
 * (coleções n- e k-, e os primeiros desenhos) ou, nos itens que eram emoji, o id do item.
 * As peças especiais de temas e aventuras (Lua, inverno, praia…) continuam com o desenho próprio.
 */
export const CASA_ALIAS: Record<string, string> = {
  // coleção n-
  'n-caminha': 'caminha', 'n-cama': 'cama', 'n-criado': 'criado', 'n-comoda': 'comoda', 'n-guarda-roupa': 'guarda-roupa',
  'n-estante': 'estante', 'n-bau': 'bau', 'n-poltrona': 'poltrona', 'n-sofa': 'sofa', 'n-mesa': 'mesa', 'n-cadeira': 'cadeira',
  'n-planta': 'planta', 'n-planta-alta': 'planta-alta', 'n-cacto': 'cacto', 'n-luminaria': 'luminaria', 'n-quadro': 'quadro',
  'n-relogio': 'relogio', 'n-prateleira': 'prateleira', 'n-estrelinhas': 'varal-luzes', 'n-tapete': 'tapete',
  'n-tapete-ret': 'tapete-ret', 'n-tigelas': 'tigelas', 'n-bola': 'bola', 'n-casinha': 'casinha', 'n-banheira': 'banheira',
  // coleção k-
  'k-cama': 'cama', 'k-cama-dossel': 'cama', 'k-banheira': 'banheira', 'k-cadeira': 'cadeira', 'k-banquinho': 'banquinho',
  'k-criado': 'criado', 'k-guarda-roupa': 'guarda-roupa', 'k-comoda': 'comoda', 'k-espelho': 'espelho', 'k-penteadeira': 'penteadeira',
  'k-sofa': 'sofa', 'k-poltrona': 'poltrona', 'k-mesa-centro': 'mesa-centro', 'k-estante': 'estante', 'k-rack-tv': 'rack-tv',
  'k-luminaria': 'luminaria', 'k-luminaria-chao': 'luminaria', 'k-mesa-jantar': 'mesa', 'k-mesa-cha': 'mesa', 'k-geladeira': 'geladeira',
  'k-fogao': 'fogao', 'k-torre': 'torre', 'k-casinha': 'casinha', 'k-almofada': 'caminha', 'k-relogio': 'relogio',
  'k-prateleira': 'prateleira', 'k-quadro': 'quadro', 'k-quadro-coracao': 'quadro-coracao', 'k-planta-pendurada': 'planta-pendurada',
  'k-luminaria-teto': 'pendente', 'k-planta-grande': 'planta-alta', 'k-vaso-flores': 'vaso-flores', 'k-tapete': 'tapete-redondo',
  'k-tapete-retangulo': 'tapete-ret', 'k-ursinho': 'ursinho', 'k-cesto': 'cesto', 'k-bau': 'bau', 'k-piano': 'piano',
  'k-aquario': 'aquario', 'k-mesa-estudo': 'escrivaninha', 'k-cabideiro': 'cabideiro', 'k-pufe': 'pufe', 'k-varal-luzes': 'varal-luzes',
  // primeiros desenhos
  casinha: 'casinha', mesa: 'mesa', luminaria: 'luminaria', tapete: 'tapete-redondo', estante: 'estante',
};

/** Itens que eram emoji e agora têm desenho: [chave, cor principal, detalhe]. */
export const CASA_EMOJI: Record<string, [string, string, string]> = {
  sofa: ['sofa', '#F4A7BE', '#F7C65E'],
  cadeira: ['cadeira', '#D9A066', '#F4A7BE'],
  cama: ['cama', '#8FC7E6', '#F4A7BE'],
  planta: ['planta', '#E9A27A', '#FFFFFF'],
  cacto: ['cacto', '#F4A7BE', '#FFFFFF'],
  flores: ['vaso-flores', '#CFE9F5', '#F49BB0'],
  quadro: ['quadro', '#D9A066', '#8ED1E8'],
  relogio: ['relogio', '#D9A066', '#F49BB0'],
  espelho: ['espelho', '#F2C46B', '#FFFFFF'],
  tv: ['rack-tv', '#D9A066', '#F2C46B'],
  piano: ['piano', '#3E3448', '#F49BB0'],
  aquario: ['aquario', '#D9A066', '#F2C46B'],
  ursinho: ['ursinho', '#D9A066', '#F49BB0'],
  bola: ['bola', '#F06E6E', '#FFFFFF'],
};


/** Largura de cada tipo na casa (% do cômodo), para as peças ficarem na proporção certa entre si. */
export const CASA_SIZE: Record<string, number> = {
  cama: 42, caminha: 26, 'guarda-roupa': 24, comoda: 30, criado: 14, estante: 22, prateleira: 26, bau: 19, penteadeira: 22,
  espelho: 12, sofa: 44, poltrona: 26, cadeira: 13, pufe: 13, banquinho: 11, 'mesa-centro': 27, mesa: 20, escrivaninha: 30,
  'rack-tv': 33, piano: 30, lareira: 33, luminaria: 12, pendente: 9, cabideiro: 10, planta: 16, 'planta-alta': 15, cacto: 9,
  'vaso-flores': 10, 'planta-pendurada': 13, quadro: 16, 'quadro-coracao': 11, galeria: 30, relogio: 11, 'varal-luzes': 46,
  porta: 18, tapete: 50, 'tapete-redondo': 44, 'tapete-ret': 58, casinha: 26, torre: 22, tigelas: 16, bola: 6, ursinho: 11,
  cesto: 12, caixa: 18, banheira: 32, geladeira: 18, fogao: 20, aquario: 22, janela: 22, cuco: 9, pia: 34, arandela: 5,
  // quartos temáticos do Lumbi+
  'cama-concha': 44, escotilha: 15, coral: 14, algas: 10, 'bau-tesouro': 18, 'agua-viva': 11, 'tapete-estrela': 50, 'poltrona-concha': 27, 'criado-concha': 14, 'criado-lua': 14,
  'cama-nuvem': 44, 'abajur-lua': 12, 'mobile-estrelas': 22, telescopio: 15, 'pufe-estrela': 15, 'tapete-nuvem': 52, 'janela-lua': 22,
  // quartos temáticos para todos
  'balcao-cafe': 46, 'lousa-cafe': 20, 'vitrine-doces': 30, 'mesa-bistro': 19, 'cadeira-bistro': 13,
  'cama-tronco': 46, 'lareira-pedra': 36, 'cadeira-balanco': 26, lanterna: 9, lenha: 17, 'tapete-trancado': 56, 'prateleira-potes': 26,
  cavalete: 22, 'carrinho-tintas': 19, 'mesa-desenho': 34, 'varal-desenhos': 44, 'tapete-tinta': 50,
  biombo: 30, 'almofada-zen': 18, 'fonte-pedras': 22, bonsai: 21, 'lanterna-papel': 12, velas: 12, tatame: 60,
  rede: 52, prancha: 12, 'cadeira-praia': 26, palmeira: 25, boia: 15, 'tapete-palha': 48, 'quadro-praia': 19,
  'cama-flor': 44, cogumelo: 14, toco: 16, 'arco-flores': 26, 'pote-vagalumes': 9, 'tapete-flor': 50, 'poltrona-flor': 27,
};

/** A chave do desenho novo de um item (pelo svg; "c-<chave>" é a coleção nova). */
export function casaKeyOf(svg: string | undefined): string | null {
  if (!svg) return null;
  if (svg.startsWith('c-')) return svg.slice(2);
  return CASA_ALIAS[svg] ?? null;
}
