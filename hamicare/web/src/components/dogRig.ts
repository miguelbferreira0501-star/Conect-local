// Posição de cada camada (quadro 0–200) e os contornos das partes, agora tirados do desenho vetorial.
import { DOG_VEC } from './dogVec';
export const LAYERS = {
  cabeca: { x: 39.48, y: 11.94, w: 116.34, h: 96.82 },
  rabo: { x: 124.45, y: 127.04, w: 52.36, h: 43.72 },
  orelhaE: { x: 11.33, y: 22.56, w: 55.08, h: 74.1 },
  orelhaD: { x: 137.3, y: 19.35, w: 51.87, h: 76.57 },
  bracoE: { x: 38.25, y: 107.53, w: 27.91, h: 45.7 },
  bracoD: { x: 127.91, y: 106.54, w: 29.64, h: 46.93 },
  corpo: { x: 55.05, y: 91.22, w: 89.17, h: 101.27 },
} as const;
export const PATH_CORPO = DOG_VEC.corpo.fill;
export const PATH_BRACOE = DOG_VEC.bracoE.fill;
export const PATH_BRACOD = DOG_VEC.bracoD.fill;
export const PATH_CABECA = DOG_VEC.cabeca.fill;
