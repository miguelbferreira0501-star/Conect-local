// Os cenários de "lá fora": um desenho chapado por arena (feito em scripts/cenarios), com o céu transparente.
// Tudo parado: só o Lumbi se mexe. O céu e a luz do horário são desenhados por trás e por cima.
import type { SkyTime } from '../Scene';
import { mix } from '../arenas/kit';
import casinha from '../../assets/cenarios/casinha.svg';
import jardim from '../../assets/cenarios/jardim.svg';
import vila from '../../assets/cenarios/vila.svg';
import floresta from '../../assets/cenarios/floresta.svg';
import tropical from '../../assets/cenarios/tropical.svg';
import neve from '../../assets/cenarios/neve.svg';
import cidade from '../../assets/cenarios/cidade.svg';
import mar from '../../assets/cenarios/mar.svg';
import sonhos from '../../assets/cenarios/sonhos.svg';
import castelo from '../../assets/cenarios/castelo.svg';
import espaco from '../../assets/cenarios/espaco.svg';
import celeste from '../../assets/cenarios/celeste.svg';
import lua from '../../assets/cenarios/lua.svg';
import clareira from '../../assets/cenarios/clareira.svg';

export interface Cenario {
  img: string;
  /** Cor do chão bem embaixo da imagem: a página continua com ela. */
  chao: string;
  /** Altura (%) onde o Lumbi fica: com água na frente, ele fica na beirinha, um pouco mais para cima. */
  pe?: number;
  /** Céu, de cima até o horizonte. */
  ceu: [string, string];
  /** Lugares com céu próprio (fundo do mar, espaço, nuvens): não mudam com o horário. */
  fixo?: boolean;
  estrelas?: boolean;
  /** Luzes acesas de noite: x%, y% e tamanho (% da largura). */
  luzes?: [number, number, number][];
}

export const CENARIOS: Record<string, Cenario> = {
  casinha: { img: casinha, chao: '#4DB4D9', pe: 21, ceu: ['#6FCBF8', '#A5E0FB'], luzes: [[33, 44.7, 17], [43, 44.7, 17]] },
  jardim: { img: jardim, chao: '#57BDB8', pe: 21, ceu: ['#6FCBF8', '#A5E0FB'], luzes: [[38, 58, 24]] },
  vila: { img: vila, chao: '#D6B283', ceu: ['#6FCBF8', '#A5E0FB'], luzes: [[31.5, 57, 24], [71, 43.7, 14]] },
  floresta: { img: floresta, chao: '#7CB062', ceu: ['#A9DDB4', '#C5E8C8'], luzes: [[32, 47.5, 16], [16, 77, 26]] },
  tropical: { img: tropical, chao: '#2FA9DB', pe: 23, ceu: ['#6BCBF6', '#A8E3FA'] },
  neve: { img: neve, chao: '#9CCBF0', pe: 21, ceu: ['#86C6F5', '#BDE0FA'], luzes: [[26.7, 57, 20], [49.2, 57, 20]] },
  cidade: { img: cidade, chao: '#A7B2CF', ceu: ['#6FCBF8', '#A5E0FB'], luzes: [[30.8, 61, 18], [34.3, 44, 11], [47, 44, 11], [28.8, 49, 11]] },
  mar: { img: mar, chao: '#7DBBBE', ceu: ['#3FA6D3', '#6CC7E0'], fixo: true },
  sonhos: { img: sonhos, chao: '#D9AEE8', ceu: ['#C6A9F2', '#F5D3EE'], fixo: true },
  castelo: { img: castelo, chao: '#8CC264', ceu: ['#6FCBF8', '#A5E0FB'], luzes: [[38, 61, 16]] },
  espaco: { img: espaco, chao: '#A287DC', ceu: ['#33296F', '#4B3D96'], fixo: true, estrelas: true },
  celeste: { img: celeste, chao: '#BFE0F8', pe: 21, ceu: ['#6FCBF8', '#A5E0FB'], luzes: [[38, 60, 18]] },
  lua: { img: lua, chao: '#A6A9C4', ceu: ['#20254A', '#3D4470'], fixo: true, estrelas: true },
};

/** Nome curto de cada paisagem, para o botão de trocar. */
export const NOME_CURTO: Record<string, string> = { casinha: 'Casinha', jardim: 'Jardim', vila: 'Vila', floresta: 'Floresta', tropical: 'Praia', neve: 'Neve', cidade: 'Cidade', mar: 'Mar', sonhos: 'Sonhos', castelo: 'Castelo', espaco: 'Espaço', celeste: 'Céu', lua: 'Lua' };

/** Clareira dos amigos (em pé). */
export const CLAREIRA: Cenario = { img: clareira, chao: '#8CC461', ceu: ['#7CCFF8', '#B9E7FB'], luzes: [[71, 28, 22], [86, 28, 22], [64, 23, 12], [82.5, 23.5, 12]] };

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
