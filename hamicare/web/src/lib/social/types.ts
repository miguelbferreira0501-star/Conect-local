// Contrato da parte social. Duas implementações: servidor do Lumbi (produção) e
// armazenamento compartilhado da página publicada no Claude (link de teste).
import type { House, Outfit, PetMood } from '../../types';
import type { ReactionId } from '../../shared/moderation';
import type { CopaDay, CopaPlayer, CopaPrize } from '../../shared/copa';
import type { LigaRow } from '../../shared/liga';

/** O que os amigos veem do Lumbi: nunca o peso. */
export interface PublicPet {
  name: string;
  fur: string;
  phase: number;
  outfit: Outfit;
}

export interface Profile {
  id: string;
  name: string;
  code: string;
  pet: PublicPet;
  house: House;
  level: number;
  /** 13 a 17: só elogios prontos, sem foto real. */
  teen: boolean;
  acceptsRequests: boolean;
  /** Bio curta (passa pelo filtro de gentileza). */
  bio?: string;
  /** Contadores públicos: só coisas boas. */
  streak?: number;
  badges?: number;
  /** Arena onde o Lumbi mora (para a visita mostrar o cenário). */
  arena?: number;
  /** Aparece no ranking dos amigos (dá para sair). */
  ranked?: boolean;
  /** Números do ranking (só na página de teste; no servidor quem calcula é ele). Nunca peso. */
  stats?: RankStats;
  /** Copa dos Lumbis: o que fez em cada dia (só na página de teste; no servidor quem calcula é ele). */
  copa?: Record<string, CopaDay>;
  /** Ligas: XP da semana e divisão (só na página de teste; no servidor quem calcula é ele). */
  liga?: { week: string; xp: number; lastWeek?: string; lastXp?: number };
  updatedAt: number;
}

export interface RankStats {
  /** Dias com missão nos últimos 30. */
  dias: number;
  /** Missões feitas nos últimos 7 dias. */
  missoes: number;
  conquistas: number;
  colecoes: number;
  arenas: number;
}
export interface RankRow extends RankStats {
  userId: string;
  name: string;
  pet: PublicPet;
  me: boolean;
}
/** Turma: você e até 3 amigos com missões em comum (só conta quando todos fazem). */
export interface Team {
  id: string;
  ownerId: string;
  name: string;
  missions: string[];
  memberIds: string[];
  members: Profile[];
  /** Quantas pessoas cabem (4, ou 8 se quem criou tem Lumbi+). */
  max?: number;
  today: { date: string; checkins: Record<string, string[]>; complete: boolean };
  /** Dias completos seguidos. */
  streak: number;
  completeDays: number;
}

/** Ofensiva em dupla: você e um amigo; o dia conta quando os dois fazem pelo menos 1 tarefa. */
export interface Duo {
  id: string;
  /** 'convite' enquanto o amigo não aceitou. */
  status: 'convite' | 'ativa';
  invitedByMe: boolean;
  partner: Profile;
  today: { date: string; me: boolean; partner: boolean };
  streak: number;
  best: number;
  /** Dias que os dois fizeram, no total. */
  days: number;
  /** Os últimos 7 dias, do mais antigo para hoje. */
  week: { date: string; me: boolean; partner: boolean }[];
}

export interface Visit {
  userId: string;
  name: string;
  pet: PublicPet;
  reaction: ReactionId;
  at: number;
}

/** Perfil aberto de alguém, no estilo rede social. */
export interface UserPage {
  profile: Profile;
  /** Posts do feed geral (só aparecem para amigos). */
  posts: Post[];
  friendsCount: number;
  isFriend: boolean;
}

export interface Group {
  id: string;
  ownerId: string;
  name: string;
  emoji: string;
  color: string;
  members: string[];
  createdAt: number;
}

export type PostKind = 'foto' | 'atividade' | 'conquista' | 'decoracao' | 'momento';

export interface Post {
  id: string;
  authorId: string;
  kind: PostKind;
  text: string;
  pet?: PublicPet & { mood: PetMood };
  house?: House;
  /** Foto real (JPEG em data URL), só para 18+. */
  image?: string;
  /** Post do mural de um grupo (não aparece no feed geral). */
  groupId?: string;
  createdAt: number;
}

export interface Comment {
  id: string;
  postKey: string;
  authorId: string;
  text: string;
  createdAt: number;
}

export interface Reaction {
  postKey: string;
  authorId: string;
  kind: ReactionId;
}

export interface Gift {
  id: string;
  from: string;
  to: string;
  itemId: string;
  note: string;
  createdAt: number;
  claimed: boolean;
}

export interface GroupChallenge {
  id: string;
  ownerId: string;
  title: string;
  emoji: string;
  /** Meta em dias, dentro do prazo. */
  target: number;
  endsAt: string;
  members: string[];
  checkins: Record<string, string[]>;
}

export interface FriendState {
  friends: Profile[];
  incoming: Profile[];
  outgoing: Profile[];
  blocked: Profile[];
}

export interface Feed {
  posts: Post[];
  profiles: Record<string, Profile>;
  reactions: Reaction[];
  comments: Comment[];
}

export type ReportTarget = { type: 'post' | 'comment' | 'user'; id: string; userId: string };
export type CommentResult = { ok: true } | { ok: false; reason: string };

/** Copa dos Lumbis vista por você: placar da semana, o seu dia e o resultado da semana passada. */
export interface CopaView {
  /** Segunda-feira da semana. */
  week: string;
  day: string;
  /** Dias até domingo (0 = hoje é a final). */
  daysLeft: number;
  rows: CopaPlayer<PublicPet>[];
  /** O que você já fez hoje (para mostrar o que ainda vale patinhas). */
  today: CopaDay;
  last: { week: string; rows: CopaPlayer<PublicPet>[]; prizes: CopaPrize[] };
}

/** Ligas vistas por você: o seu grupo da semana e o XP dos amigos. */
export interface LigaView {
  /** Segunda-feira da semana. */
  week: string;
  day: string;
  /** Dias até domingo (0 = hoje é o último dia). */
  daysLeft: number;
  /** Sua divisão nesta semana (null = ainda não entrou: falta ganhar XP). */
  tier: number | null;
  /** Divisão da semana anterior (para mostrar que subiu ou desceu). */
  lastTier: number | null;
  myXp: number;
  /** Seu grupo, já em ordem. */
  rows: LigaRow<PublicPet>[];
  /** Você e seus amigos, já em ordem. */
  friends: LigaRow<PublicPet>[];
}

export const postKey = (p: Pick<Post, 'authorId' | 'id'>) => `${p.authorId}:${p.id}`;

export interface SocialApi {
  kind: 'pagina' | 'servidor';
  /** Seu perfil público (null se não houver identidade aqui). */
  me(): Promise<Profile | null>;
  saveProfile(p: Omit<Profile, 'id' | 'code' | 'updatedAt'>): Promise<Profile>;
  findByCode(code: string): Promise<Profile | null>;
  request(userId: string): Promise<'ok' | 'fechado' | 'bloqueado'>;
  accept(userId: string): Promise<void>;
  decline(userId: string): Promise<void>;
  remove(userId: string): Promise<void>;
  block(userId: string): Promise<void>;
  unblock(userId: string): Promise<void>;
  friends(): Promise<FriendState>;
  feed(): Promise<Feed>;
  post(p: Omit<Post, 'id' | 'authorId' | 'createdAt'>): Promise<void>;
  deletePost(id: string): Promise<void>;
  /** Esconde um comentário de um post seu (moderação de quem postou). */
  hideComment(postId: string, commentId: string): Promise<void>;
  react(postKey: string, kind: ReactionId | null): Promise<void>;
  comment(postKey: string, text: string): Promise<CommentResult>;
  deleteComment(id: string): Promise<void>;
  report(target: ReportTarget, reason: string): Promise<void>;
  gifts(): Promise<Gift[]>;
  sendGift(to: string, itemId: string, note: string): Promise<void>;
  claimGift(id: string): Promise<Gift | null>;
  /** Perfil de alguém (null se não der para ver). */
  profile(userId: string): Promise<UserPage | null>;
  groups(): Promise<{ groups: Group[]; profiles: Record<string, Profile> }>;
  createGroup(g: { name: string; emoji: string; color: string; members: string[] }): Promise<Group>;
  addToGroup(groupId: string, userId: string): Promise<void>;
  /** Sair (ou, para quem criou, tirar alguém). Quem criou e sai apaga o grupo. */
  leaveGroup(groupId: string, userId: string): Promise<void>;
  groupFeed(groupId: string): Promise<Feed>;
  challenges(): Promise<GroupChallenge[]>;
  createChallenge(c: { title: string; emoji: string; target: number; days: number }): Promise<void>;
  checkin(id: string): Promise<void>;
  leaveChallenge(id: string): Promise<void>;
  /** Deixa uma reação na casa de um amigo (uma por dia por amigo). */
  visit(userId: string, reaction: ReactionId): Promise<'ok' | 'limite'>;
  /** Quem visitou a sua casa. */
  visits(): Promise<Visit[]>;
  /** Ranking só entre amigos (vazio se você saiu do ranking). */
  ranking(): Promise<{ rows: RankRow[]; optedOut: boolean }>;
  /** A sua turma (ou null). `day` é o dia de hoje no aparelho. */
  team(day: string): Promise<Team | null>;
  createTeam(t: { name: string; missions: string[]; members: string[] }, day: string): Promise<Team>;
  updateTeam(t: { name?: string; missions?: string[] }, day: string): Promise<Team | null>;
  addTeamMember(userId: string, day: string): Promise<Team | null>;
  /** Sair (você) ou tirar alguém (quem criou). Se quem criou sai, a turma acaba. */
  leaveTeam(userId: string, day: string): Promise<Team | null>;
  teamCheckin(mission: string, day: string, done: boolean): Promise<Team | null>;
  /** Ofensiva em dupla (ou null). */
  duo(day: string): Promise<Duo | null>;
  inviteDuo(userId: string, day: string): Promise<Duo | null>;
  acceptDuo(day: string): Promise<Duo | null>;
  /** Recusar, cancelar o convite ou desfazer a dupla. */
  leaveDuo(): Promise<void>;
  /** Marca (ou desmarca) que você fez pelo menos 1 tarefa hoje. */
  duoCheckin(day: string, done: boolean): Promise<Duo | null>;
  /** Cutucar o amigo (uma vez por dia). */
  nudgeDuo(day: string): Promise<'ok' | 'limite' | 'ja-fez'>;
  /** Copa dos Lumbis (null se você saiu do ranking). */
  copa(day: string): Promise<{ copa: CopaView | null; optedOut: boolean }>;
  /** Ligas por XP (null se você saiu do ranking). */
  liga(day: string): Promise<{ liga: LigaView | null; optedOut: boolean }>;
  /** Marca hoje como descanso (vale patinhas) ou "hoje não" (sem avisos de competição). */
  copaDay(day: string, flags: { rest?: boolean; quiet?: boolean }): Promise<void>;
}
