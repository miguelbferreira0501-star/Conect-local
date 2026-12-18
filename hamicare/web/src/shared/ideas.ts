// Mural de ideias ("Ideias para o Lumbi"): regras que o app e o servidor dividem.
export const IDEA_MAX = 200;
/** Quantas ideias cada pessoa pode mandar por dia (evita enxurrada; a equipe lê todas). */
export const IDEAS_PER_DAY = 3;

export type IdeaStatus = 'nova' | 'publicada' | 'planejada' | 'feita' | 'recusada';

/** Como cada situação aparece para quem mandou a ideia. */
export const IDEA_STATUS_LABEL: Record<IdeaStatus, string> = {
  nova: 'A equipe vai ler',
  publicada: 'No mural, recebendo votos',
  planejada: 'Vai entrar no Lumbi',
  feita: 'Já está no Lumbi',
  recusada: 'Não entrou no mural agora',
};

export interface BoardIdea {
  id: string;
  text: string;
  status: 'publicada' | 'planejada' | 'feita';
  votes: number;
  voted: boolean;
  mine: boolean;
}
export interface MyIdea {
  id: string;
  text: string;
  status: IdeaStatus;
  createdAt: string;
}
