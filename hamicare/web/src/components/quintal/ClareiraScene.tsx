// O cenário da Clareira dos amigos, em tela em pé (a foto tem a mesma proporção do desenho: 400×866).
import type { SkyTime } from '../Scene';
import { CLAREIRA } from '../fora/cenarios';
import { Foto } from '../fora/Foto';

/** Medidas do cenário: as posições dos Lumbis são nestas unidades. */
export const W = 400;
export const A = 866;

export const ClareiraScene = ({ time }: { time: SkyTime }) => <Foto c={CLAREIRA} time={time} alto />;
