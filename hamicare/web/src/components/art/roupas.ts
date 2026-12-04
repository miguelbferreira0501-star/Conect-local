// Roupas, chapéus, óculos e acessórios pintados (arte nova feita com IA, ajustada no Lumbi): cada arquivo em assets/roupas é a roupa
// recortada e já posicionada no desenho de 200×200 do Lumbi em pé. "full" = a peça já traz bracinhos e
// perninhas (tampa o corpo inteiro); senão, ela veste por cima do corpo dele (que continua com a cor da pelagem).
const files = import.meta.glob('../../assets/roupas/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
const URL_OF: Record<string, string> = {};
for (const [path, url] of Object.entries(files)) URL_OF[path.split('/').pop()!.replace('.webp', '')] = url;

/** Onde a roupa fica no desenho (x, y, largura, altura na caixa 0..200 do Lumbi). */
const PLACE: Record<string, { box: [number, number, number, number]; full: boolean }> = {
  'moletom-urso': { box: [19.73, 92.58, 167.58, 97.85], full: false },
  'jardineira': { box: [47.07, 97.07, 104.49, 84.38], full: false },
  'sueter-trancas': { box: [39.65, 90.62, 118.75, 83.20], full: false },
  'capa-chuva': { box: [37.50, 90.82, 124.41, 101.76], full: false },
  'pijama-lua': { box: [39.26, 90.62, 120.31, 95.51], full: false },
  'vestido-flores': { box: [37.11, 87.50, 128.12, 104.69], full: false },
  'jaqueta-college': { box: [37.30, 88.48, 124.22, 104.10], full: false },
  'camisa-havaiana': { box: [39.65, 91.02, 120.70, 101.76], full: false },
  'colete-explorador': { box: [39.06, 87.30, 122.27, 88.87], full: false },
  'sueter-natal': { box: [37.89, 90.82, 124.41, 101.76], full: false },
  'cardiga-perolas': { box: [41.60, 94.34, 116.60, 75.59], full: false },
  'macacao-dino': { box: [40.30, 105.71, 152.84, 84.69], full: false },
  'capuz-dino': { box: [34.91, -13.86, 127.67, 125.51], full: false },
  'jaleco-chef': { box: [40.23, 87.11, 120.70, 105.86], full: false },
  'chef': { box: [48.24, -35.55, 102.93, 96.09], full: false },
  'marinheiro-roupa': { box: [40.62, 92.77, 117.97, 82.23], full: false },
  'chapeu-marinheiro': { box: [47.85, -9.38, 84.38, 70.12], full: false },
  'jaqueta-rock': { box: [37.70, 88.48, 123.83, 87.11], full: false },
  'gorro-gatinho': { box: [30.27, -40.62, 136.13, 101.37], full: false },
  'chapeu-cogumelo': { box: [2.54, -42.19, 192.77, 102.73], full: false },
  'boina-pintor': { box: [65.23, -16.21, 121.48, 64.65], full: false },
  'chapeu-palha': { box: [7.62, -21.29, 193.95, 82.03], full: false },
  'coroa-flores': { box: [25.00, -10.94, 147.46, 71.48], full: false },
  'oculos-dourados': { box: [43.75, 43.75, 107.42, 43.95], full: false },
  'cachecol-listrado': { box: [53.32, 95.70, 106.64, 76.95], full: false },
};

/** Cor do tecido nos ombros: um forro por baixo da roupa pintada, para o corpo não aparecer entre a gola e a manga. */
const BASE: Record<string, string> = {
  'camisa-havaiana': '#FC9345', 'capa-chuva': '#FED358', 'cardiga-perolas': '#D9B4D7', 'jaleco-chef': '#EDDFDA',
  'jaqueta-college': '#567A51', 'jaqueta-rock': '#392E2F', 'jardineira': '#FBF7F2', 'macacao-dino': '#A0C470',
  'marinheiro-roupa': '#FCFAF8', 'moletom-urso': '#BF6C3F', 'pijama-lua': '#98BDF4', 'sueter-natal': '#CA3322',
  'sueter-trancas': '#FDE9CD', 'vestido-flores': '#FDD0C8',
};

export interface RoupaSprite {
  url: string;
  x: number;
  y: number;
  w: number;
  h: number;
  full: boolean;
  base?: string;
}

export function roupaSprite(id: string | null | undefined): RoupaSprite | null {
  if (!id || !PLACE[id] || !URL_OF[id]) return null;
  const [x, y, w, h] = PLACE[id].box;
  return { url: URL_OF[id], x, y, w, h, full: PLACE[id].full, base: BASE[id] };
}
