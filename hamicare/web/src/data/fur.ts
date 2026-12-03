// Pelagens do Lumbi. Cores de ilustração (valem nos dois temas).
export interface Fur {
  id: string;
  label: string;
  /** Pelo do corpo e da cabeça. */
  body: string;
  /** Sombra do pelo (o volume nas bordas do corpo). */
  shade: string;
  /** Peito e focinho mais clarinhos (na pelagem 'peito'). */
  belly: string;
  /** Orelhas e rabo. */
  ear: string;
  /** Desenho extra na pelagem: malhado (manchas grandes), dálmata (pintinhas) ou peito branco. */
  pattern?: 'malhado' | 'dalmata' | 'peito';
  patch?: string;
  plus?: boolean;
  /** Pelagem especial: comprada com estrelinhas no Armário. */
  price?: number;
  /** Só para a namorada (ou namorado) do Lumbi. */
  partner?: boolean;
}

/** Só cores que cachorro tem de verdade. 4 liberadas desde o começo, as raras do Lumbi+ e a especial da namorada.
 *  (Os ids ficam os mesmos de antes para ninguém perder a pelagem escolhida.) */
export const FURS: Fur[] = [
  { id: 'caramelo', label: 'Creme', body: '#FCE7CB', shade: '#F0BE92', belly: '#FFF6EA', ear: '#BF7745' },
  { id: 'creme', label: 'Caramelo', body: '#EDB27A', shade: '#D48A50', belly: '#FBE3C8', ear: '#B5672E' },
  { id: 'chocolate', label: 'Chocolate', body: '#9C6A4A', shade: '#7A4B30', belly: '#C99E7E', ear: '#603A24' },
  { id: 'panda', label: 'Branco e preto', body: '#FBF8F3', shade: '#E2D8CC', belly: '#FFFFFF', ear: '#3D3738', pattern: 'malhado', patch: '#3D3738' },
  // Pelagens raras do Lumbi+ (as 4 de cima continuam liberadas para todo mundo)
  { id: 'algodao', label: 'Branquinho', body: '#FFFDF9', shade: '#E9DFD3', belly: '#FFFFFF', ear: '#F0D8BC', plus: true },
  { id: 'lavanda', label: 'Pretinho', body: '#4B4547', shade: '#2F2A2C', belly: '#5F585A', ear: '#2C2729', plus: true },
  { id: 'menta', label: 'Cinza', body: '#ABA9AD', shade: '#86848A', belly: '#F8F5F1', ear: '#77757B', pattern: 'peito', patch: '#F8F5F1', plus: true },
  { id: 'ceu', label: 'Dálmata', body: '#FDFBF7', shade: '#E3DBD1', belly: '#FFFFFF', ear: '#302B2C', pattern: 'dalmata', patch: '#302B2C', plus: true },
  { id: 'dourado', label: 'Dourado', body: '#F7C66E', shade: '#DE9D40', belly: '#FDE8BE', ear: '#CF892C', plus: true },
  // Pelagem especial da namorada do Lumbi: damasco (o pêssego clarinho dos poodles) com orelhinhas mais escuras
  { id: 'rosinha', label: 'Damasco', body: '#F8D4B6', shade: '#E2A47B', belly: '#FDEBDC', ear: '#D2875A', plus: true, partner: true },
];

export const furById = (id: string) => FURS.find((f) => f.id === id) ?? FURS[0];

/** Cores do app (cor de destaque). A cor de cada tema claro/escuro fica no CSS. */
export const ACCENTS = [
  { id: 'morango', label: 'Morango' },
  { id: 'lavanda', label: 'Lavanda' },
  { id: 'menta', label: 'Menta' },
  { id: 'ceu', label: 'Céu' },
  { id: 'pessego', label: 'Pêssego' },
  { id: 'girassol', label: 'Girassol' },
] as const;
