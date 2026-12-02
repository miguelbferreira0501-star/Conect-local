// Roupas, chapéus, óculos e acessórios pintados (arte nova feita com IA, ajustada no Lumbi): cada arquivo em assets/roupas é a roupa
// recortada e já posicionada no desenho de 200×200 do Lumbi em pé. "full" = a peça já traz bracinhos e
// perninhas (tampa o corpo inteiro); senão, ela veste por cima do corpo dele (que continua com a cor da pelagem).
const files = import.meta.glob('../../assets/roupas/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
const URL_OF: Record<string, string> = {};
for (const [path, url] of Object.entries(files)) URL_OF[path.split('/').pop()!.replace('.webp', '')] = url;

/** Onde a roupa fica no desenho (x, y, largura, altura na caixa 0..200 do Lumbi). */
const PLACE: Record<string, { box: [number, number, number, number]; full: boolean }> = {
  'moletom-urso': { box: [35.35, 112.70, 127.34, 80.08], full: false },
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
  'macacao-dino': { box: [42.97, 97.07, 144.73, 86.33], full: false },
  'capuz-dino': { box: [34.77, -14.26, 127.34, 112.89], full: false },
  'jaleco-chef': { box: [40.23, 87.50, 120.70, 105.47], full: false },
  'chef': { box: [49.80, -35.35, 101.76, 61.91], full: false },
  'marinheiro-roupa': { box: [40.62, 92.77, 117.97, 82.23], full: false },
  'chapeu-marinheiro': { box: [55.08, -9.77, 71.29, 40.23], full: false },
  'jaqueta-rock': { box: [37.70, 88.48, 123.83, 87.11], full: false },
  'gorro-gatinho': { box: [30.08, -40.62, 136.52, 80.47], full: false },
  'chapeu-cogumelo': { box: [2.34, -41.99, 193.16, 99.80], full: false },
  'boina-pintor': { box: [69.53, -16.41, 117.58, 65.43], full: false },
  'chapeu-palha': { box: [7.81, -21.29, 193.75, 94.92], full: false },
  'coroa-flores': { box: [25.00, -11.13, 147.66, 49.41], full: false },
  'oculos-dourados': { box: [41.80, 42.38, 112.50, 39.84], full: false },
  'cachecol-listrado': { box: [53.32, 95.70, 106.64, 76.95], full: false },
};

export interface RoupaSprite {
  url: string;
  x: number;
  y: number;
  w: number;
  h: number;
  full: boolean;
}

export function roupaSprite(id: string | null | undefined): RoupaSprite | null {
  if (!id || !PLACE[id] || !URL_OF[id]) return null;
  const [x, y, w, h] = PLACE[id].box;
  return { url: URL_OF[id], x, y, w, h, full: PLACE[id].full };
}
