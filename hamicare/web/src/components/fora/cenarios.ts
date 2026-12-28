// Os cenários de "lá fora": um desenho chapado por arena (feito em scripts/cenarios), com o céu transparente.
// Tudo parado: só o Lumbi se mexe. O céu e a luz do horário são desenhados por trás e por cima.
import type { SkyTime } from '../Scene';
import { mix } from '../arenas/kit';
import casinha from '../../assets/cenarios/casinha.svg';
import jardim from '../../assets/cenarios/jardim.webp';
import vila from '../../assets/cenarios/vila.webp';
import floresta from '../../assets/cenarios/floresta.webp';
import tropical from '../../assets/cenarios/tropical.svg';
import neve from '../../assets/cenarios/neve.svg';
import cidade from '../../assets/cenarios/cidade.webp';
import mar from '../../assets/cenarios/mar.webp';
import sonhos from '../../assets/cenarios/sonhos.webp';
import castelo from '../../assets/cenarios/castelo.webp';
import espaco from '../../assets/cenarios/espaco.svg';
import celeste from '../../assets/cenarios/celeste.webp';
import lua from '../../assets/cenarios/lua.webp';
import clareira from '../../assets/cenarios/clareira.webp';

export interface Cenario {
  img: string;
  /** Cor do chão bem embaixo da imagem: a página continua com ela. */
  chao: string;
  /** Céu, de cima até o horizonte. */
  ceu: [string, string];
  /** Lugares com céu próprio (fundo do mar, espaço, nuvens): não mudam com o horário. */
  fixo?: boolean;
  estrelas?: boolean;
  nuvens?: boolean;
  /** Luzes acesas de noite: x%, y% e tamanho (% da largura). */
  luzes?: [number, number, number][];
}

export const CENARIOS: Record<string, Cenario> = {
  casinha: { img: casinha, chao: '#79BC57', ceu: ['#6FCBF8', '#A5E0FB'], luzes: [[33, 44.7, 17], [43, 44.7, 17]] },
  jardim: { img: jardim, chao: '#79AB4E', ceu: ['#69B4EC', '#F2EFF4'], nuvens: true },
  vila: { img: vila, chao: '#E3E0C6', ceu: ['#62B2EC', '#F3F0E8'], nuvens: true, luzes: [[15, 25, 34]] },
  floresta: { img: floresta, chao: '#7DAB36', ceu: ['#8CCB9C', '#E6F6D6'] },
  tropical: { img: tropical, chao: '#DDA764', ceu: ['#6BCBF6', '#A8E3FA'] },
  neve: { img: neve, chao: '#A9C5EC', ceu: ['#86C6F5', '#BDE0FA'], luzes: [[26.7, 57, 20], [49.2, 57, 20]] },
  cidade: { img: cidade, chao: '#76A644', ceu: ['#69B0EA', '#F1EEEA'], nuvens: true },
  mar: { img: mar, chao: '#D4F9DA', ceu: ['#5FD0E6', '#2FA6D0'], fixo: true },
  sonhos: { img: sonhos, chao: '#EEC7F6', ceu: ['#B8A2F6', '#FFDCEB'], fixo: true, estrelas: true },
  castelo: { img: castelo, chao: '#75A545', ceu: ['#66B4F0', '#EEF1F6'], nuvens: true },
  espaco: { img: espaco, chao: '#A287DC', ceu: ['#33296F', '#4B3D96'], fixo: true, estrelas: true },
  celeste: { img: celeste, chao: '#72A243', ceu: ['#5FB2F2', '#FFF3E2'] },
  lua: { img: lua, chao: '#A19E9F', ceu: ['#171B38', '#4A5178'], fixo: true, estrelas: true },
};

/** Clareira dos amigos (em pé). */
export const CLAREIRA: Cenario = { img: clareira, chao: '#8AAE56', ceu: ['#74BDEA', '#EAF4EC'], luzes: [[48.5, 15.5, 40], [84, 17, 34], [65, 21, 22]] };

/** O céu de agora em três cores, de cima para baixo (misturar azul com laranja direto dava cinza no meio). */
export function ceuDe(l: Pick<Cenario, 'ceu' | 'fixo'>, time: SkyTime): [string, string, string] {
  if (l.fixo || time === 'dia') return [l.ceu[0], mix(l.ceu[0], l.ceu[1], 0.55), l.ceu[1]];
  if (time === 'noite') return ['#1B2660', '#35468C', '#6478B8'];
  if (time === 'amanhecer') return ['#8FC1F5', '#F6CBDD', '#FFE8C6'];
  return ['#8C86DE', '#F7A3B4', '#FFD08C'];
}

/** A luz do horário, multiplicada sobre a foto (azul de noite, dourada no fim da tarde). */
export function luzDe(l: Pick<Cenario, 'fixo'>, time: SkyTime): string | null {
  if (l.fixo || time === 'dia') return null;
  return time === 'noite' ? '#6675BE' : time === 'amanhecer' ? '#FFE9DC' : '#FFE0CC';
}

const vezes = (a: string, b: string) => `#${[1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) * parseInt(b.slice(i, i + 2), 16)) / 255).toString(16).padStart(2, '0')).join('')}`;

/** Cor do chão da frente agora: a página do Início usa a mesma, para os dois virarem uma coisa só. */
export function chaoDe(l: Cenario, time: SkyTime): string {
  const luz = luzDe(l, time);
  return luz ? vezes(l.chao, luz) : l.chao;
}
export const chaoDeFora = (arena: string, time: SkyTime): string => chaoDe(CENARIOS[arena] ?? CENARIOS.casinha, time);
