// Ilustrações pintadas do Lumbi (geradas a partir do guia de estilo e comprimidas em WebP).
// O Lumbi das ilustrações tem a pelagem Creme ('caramelo'). Nas telas que mostram o bichinho da
// própria pessoa, a ilustração só entra quando a pelagem é essa; nas outras fica o Lumbi desenhado na cor certa.
import plusHero from '../assets/ilustra/plus-hero.webp';
import missoes from '../assets/ilustra/missoes.webp';
import missoesFeitas from '../assets/ilustra/missoes-feitas.webp';
import boasVindas1 from '../assets/ilustra/boas-vindas-1.webp';
import boasVindas2 from '../assets/ilustra/boas-vindas-2.webp';
import tarefasFeitas from '../assets/ilustra/tarefas-feitas.webp';
import ofensiva from '../assets/ilustra/ofensiva.webp';
import ofensivaApagada from '../assets/ilustra/ofensiva-apagada.webp';
import humor from '../assets/ilustra/humor.webp';
import respiracao from '../assets/ilustra/respiracao.webp';
import notificacoes from '../assets/ilustra/notificacoes.webp';
import turma from '../assets/ilustra/turma.webp';
import bolsaVazia from '../assets/ilustra/bolsa-vazia.webp';
import loja from '../assets/ilustra/loja.webp';
import voltaCasa from '../assets/ilustra/volta-casa.webp';
import evolucao from '../assets/ilustra/evolucao.webp';

export const ILUSTRA = {
  plusHero,
  missoes,
  missoesFeitas,
  boasVindas1,
  boasVindas2,
  tarefasFeitas,
  ofensiva,
  ofensivaApagada,
  humor,
  respiracao,
  notificacoes,
  turma,
  bolsaVazia,
  loja,
  voltaCasa,
  evolucao,
};

/** A pelagem é a mesma das ilustrações? (só então elas podem fazer o papel do bichinho da pessoa) */
export const furLikeArt = (fur: string) => fur === 'caramelo';
