import { mix } from '../arenas/kit';
import type { SkyTime } from '../Scene';

/** O céu de agora em três cores, de cima para baixo (misturar azul com laranja direto dava cinza no meio). */
export function ceuDe(l: { ceu: [string, string]; fixo?: boolean }, time: SkyTime): [string, string, string] {
  if (l.fixo || time === 'dia') return [l.ceu[0], mix(l.ceu[0], l.ceu[1], 0.5), l.ceu[1]];
  if (time === 'noite') return ['#2F4090', '#5669B1', '#8193D2'];
  if (time === 'amanhecer') return ['#8FC1F5', '#F6CBDD', '#FFE8C6'];
  return ['#8C86DE', '#F7A3B4', '#FFD08C'];
}
