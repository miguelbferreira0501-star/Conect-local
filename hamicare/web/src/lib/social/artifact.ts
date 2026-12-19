// Parte social usando o armazenamento compartilhado da página publicada no Claude (capacidades
// `db` e `user`). Cada pessoa escreve só nos próprios documentos (regras {self}); a lista de
// amigos, o feed e os comentários são montados juntando os documentos de todo mundo.
// Limite assumido: na página de teste, quem tem acesso ao link consegue ler os dados
// compartilhados. Peso, diário e humor nunca entram aqui.
import { checkKindness, REASON_TEXT, type ReactionId } from '../../shared/moderation';
import { codeKey } from '../../shared/friendCode';
import { addDays, hashStr, uid } from '../util';
import { getState, isPremium, todayKey } from '../store';
import type { Comment, Duo, Feed, FriendState, Gift, Group, GroupChallenge, Post, Profile, RankRow, Reaction, ReportTarget, SocialApi, Team, Visit } from './types';
import { TEAM_MAX, TEAM_MAX_PLUS, TEAM_MISSIONS_MAX, dayComplete, isTeamMission, teamStreak } from '../../shared/team';
import { postKey } from './types';
import { duoBest, duoBoth, duoStreak, duoWeek } from '../../shared/duo';
import { daysLeft, emptyDay, prevWeek, prizesOf, standings, weekDays, weekPoints, weekStart, type CopaDay } from '../../shared/copa';
import type { CopaView, LigaView } from './types';
import { nextTier, sortLiga, LIGA } from '../../shared/liga';

/** Regras de acesso declaradas na publicação (ver scripts/artifact.mjs). */
export const DB_RULES = [
  ...['profiles', 'friends', 'posts', 'social', 'challenges', 'groups'].flatMap((p) => [
    { path: p, read: 'view', write: 'owner' },
    { path: `${p}/{self}`, write: 'interact' },
  ]),
  { path: 'reports', read: 'admin', write: 'self' },
  { path: 'reports/{self}', read: 'view', write: 'interact' },
];

type Db = {
  doc: (p: string) => { get: () => Promise<{ exists: boolean; data: () => any }>; set: (d: object) => Promise<void> };
  collection: (p: string) => { get: () => Promise<{ docs: { id: string; exists: boolean; data: () => any }[] }> };
};

interface FriendsDoc {
  list: string[];
  blocked: string[];
}
interface PostsDoc {
  items: Post[];
  hidden: string[];
}
interface SocialDoc {
  reactions: Record<string, ReactionId>;
  comments: Comment[];
  gifts: Gift[];
  claimed: string[];
  joined: string[];
  checkins: Record<string, string[]>;
  /** Grupos de que a pessoa saiu (id completo dono:grupo). */
  leftGroups?: string[];
  /** Reações deixadas nas casas dos amigos. */
  visits?: { to: string; reaction: ReactionId; at: number; day: string }[];
  /** Turmas de que a pessoa saiu (dono:id). */
  leftTeams?: string[];
  /** Missões da turma feitas: dono:id → dia → missões. */
  teamCheckins?: Record<string, Record<string, string[]>>;
  /** Ofensiva em dupla: com quem a pessoa quer fazer dupla (vira dupla quando os dois escolhem um ao outro). */
  duoWith?: string | null;
  /** Dias em que fez pelo menos 1 tarefa, por amigo da dupla. */
  duoDays?: Record<string, string[]>;
  /** Último dia em que cutucou o amigo. */
  duoNudged?: string;
  /** Copa: dias marcados como descanso. */
  copaRest?: string[];
  /** Ligas: divisão de cada semana em que a pessoa entrou (as últimas 8). */
  liga?: { week: string; tier: number }[];
}
interface TeamDoc {
  id: string;
  name: string;
  missions: string[];
  members: string[];
  createdAt: number;
  /** Quem criou tem Lumbi+: cabem até 8 pessoas. */
  plus?: boolean;
}
interface GroupsDoc {
  items: { id: string; name: string; emoji: string; color: string; members: string[]; createdAt: number }[];
  /** A turma que esta pessoa criou (no máximo uma). */
  team?: TeamDoc | null;
}
interface ChallengesDoc {
  items: Omit<GroupChallenge, 'members' | 'checkins'>[];
}

export const codeFor = (id: string) => `HAMI-${hashStr(id).toString(36).toUpperCase().padStart(6, '0').slice(-6)}`;

export function createArtifactSocial(db: Db, myId: string): SocialApi {
  const read = async <T>(path: string, fallback: T): Promise<T> => {
    const snap = await db.doc(path).get();
    return snap.exists ? { ...fallback, ...(snap.data() as T) } : fallback;
  };
  const all = async <T>(col: string): Promise<Record<string, T>> => {
    const snap = await db.collection(col).get();
    const out: Record<string, T> = {};
    for (const d of snap.docs) if (d.exists) out[d.id] = d.data() as T;
    return out;
  };
  const write = (path: string, data: object) => db.doc(path).set(JSON.parse(JSON.stringify(data)));
  const emptySocial = (): SocialDoc => ({ reactions: {}, comments: [], gifts: [], claimed: [], joined: [], checkins: {} });
  const mySocial = () => read<SocialDoc>(`social/${myId}`, emptySocial());
  const myFriends = () => read<FriendsDoc>(`friends/${myId}`, { list: [], blocked: [] });

  async function state() {
    const [profiles, friendDocs] = await Promise.all([all<Profile>('profiles'), all<FriendsDoc>('friends')]);
    const mine = friendDocs[myId] ?? { list: [], blocked: [] };
    const listsMe = (id: string) => (friendDocs[id]?.list ?? []).includes(myId);
    const blockedMe = (id: string) => (friendDocs[id]?.blocked ?? []).includes(myId);
    const ok = (id: string) => profiles[id] && !mine.blocked?.includes(id) && !blockedMe(id);
    const friends = Object.keys(profiles).filter((id) => id !== myId && ok(id) && mine.list.includes(id) && listsMe(id));
    return { profiles, friendDocs, mine, friends, listsMe, ok };
  }

  /** Grupos visíveis: o dono guarda a lista de convidados; quem sai marca no próprio documento. */
  async function groupState() {
    const [st, groupDocs, socialDocs] = await Promise.all([state(), all<GroupsDoc>('groups'), all<SocialDoc>('social')]);
    const left = (u: string, gid: string) => (socialDocs[u]?.leftGroups ?? []).includes(gid);
    const groups: Group[] = [];
    for (const [owner, doc] of Object.entries(groupDocs)) {
      if (!st.profiles[owner]) continue;
      const ownerFriends = st.friendDocs[owner]?.list ?? [];
      for (const g of doc.items ?? []) {
        const id = `${owner}:${g.id}`;
        // Convidado conta como membro se for amigo de quem criou (pedido nos dois sentidos) e não saiu.
        const members = [owner, ...g.members.filter((m) => m !== owner && st.profiles[m] && ownerFriends.includes(m) && (st.friendDocs[m]?.list ?? []).includes(owner) && !left(m, id))];
        if (!members.includes(myId)) continue;
        groups.push({ id, ownerId: owner, name: g.name, emoji: g.emoji, color: g.color, members, createdAt: g.createdAt });
      }
    }
    return { ...st, groups, socialDocs };
  }

  /** A dupla de hoje: ativa quando os dois se escolheram; convite quando só um escolheu. */
  async function duoView(day: string): Promise<Duo | null> {
    const [st, socialDocs] = await Promise.all([state(), all<SocialDoc>('social')]);
    const mine = socialDocs[myId] ?? emptySocial();
    let other = mine.duoWith ?? null;
    let invitedByMe = true;
    if (!other) {
      // Alguém me chamou (e eu ainda não tenho dupla)?
      other = st.friends.find((f) => socialDocs[f]?.duoWith === myId) ?? null;
      invitedByMe = false;
    }
    if (!other || !st.friends.includes(other) || !st.profiles[other]) return null;
    const theirSide = socialDocs[other]?.duoWith ?? null;
    if (invitedByMe && theirSide && theirSide !== myId) return null;
    const active = mine.duoWith === other && theirSide === myId;
    const me = new Set(mine.duoDays?.[other] ?? []);
    const them = new Set(socialDocs[other]?.duoDays?.[myId] ?? []);
    const both = active ? duoBoth(me, them) : new Set<string>();
    return {
      id: [myId, other].sort().join(':'),
      status: active ? 'ativa' : 'convite',
      invitedByMe,
      partner: { ...st.profiles[other], id: other },
      today: { date: day, me: me.has(day), partner: them.has(day) },
      streak: duoStreak(both, day),
      best: duoBest(both),
      days: both.size,
      week: duoWeek(me, them, day),
    };
  }

  /** Todas as turmas, com quem está nelas de verdade (amigos de quem criou, sem quem saiu). */
  async function teamState() {
    const [st, groupDocs, socialDocs] = await Promise.all([state(), all<GroupsDoc>('groups'), all<SocialDoc>('social')]);
    const teams: (TeamDoc & { key: string; owner: string; memberIds: string[] })[] = [];
    for (const [owner, doc] of Object.entries(groupDocs)) {
      const t = doc.team;
      if (!t || !st.profiles[owner]) continue;
      const key = `${owner}:${t.id}`;
      const ownerFriends = st.friendDocs[owner]?.list ?? [];
      const memberIds = [owner, ...t.members.filter((m) => m !== owner && st.profiles[m] && ownerFriends.includes(m) && (st.friendDocs[m]?.list ?? []).includes(owner) && !(socialDocs[m]?.leftTeams ?? []).includes(key))].slice(0, t.plus ? TEAM_MAX_PLUS : TEAM_MAX);
      teams.push({ ...t, key, owner, memberIds });
    }
    teams.sort((a, b) => a.createdAt - b.createdAt);
    const teamOf = (u: string) => teams.find((t) => t.memberIds.includes(u)) ?? null;
    return { st, groupDocs, socialDocs, teams, teamOf };
  }

  async function teamView(day: string): Promise<Team | null> {
    const { st, socialDocs, teamOf } = await teamState();
    const t = teamOf(myId);
    if (!t) return null;
    const byDay = new Map<string, Record<string, string[]>>();
    for (const m of t.memberIds) {
      for (const [d, list] of Object.entries(socialDocs[m]?.teamCheckins?.[t.key] ?? {})) {
        const c = byDay.get(d) ?? {};
        c[m] = list.filter((x) => t.missions.includes(x));
        byDay.set(d, c);
      }
    }
    const complete = new Set([...byDay.entries()].filter(([, c]) => dayComplete(t.missions, t.memberIds, c)).map(([d]) => d));
    return {
      id: t.key,
      ownerId: t.owner,
      name: t.name,
      missions: t.missions,
      memberIds: t.memberIds,
      max: t.plus ? TEAM_MAX_PLUS : TEAM_MAX,
      members: t.memberIds.map((m) => ({ ...st.profiles[m], id: m })),
      today: { date: day, checkins: byDay.get(day) ?? {}, complete: complete.has(day) },
      streak: teamStreak(complete, day),
      completeDays: complete.size,
    };
  }

  /** Junta posts, reações e comentários de um conjunto de autores. */
  function buildFeed(authors: Set<string>, postDocs: Record<string, PostsDoc>, socialDocs: Record<string, SocialDoc>, profiles: Record<string, Profile>, pick: (p: Post) => boolean): Feed {
    const hidden = new Set<string>();
    const posts: Post[] = [];
    for (const [author, doc] of Object.entries(postDocs)) {
      if (!authors.has(author)) continue;
      (doc.hidden ?? []).forEach((h) => hidden.add(h));
      for (const p of doc.items ?? []) if (pick(p)) posts.push({ ...p, authorId: author });
    }
    posts.sort((a, b) => b.createdAt - a.createdAt);
    const keys = new Set(posts.map(postKey));
    const reactions: Reaction[] = [];
    const comments: Comment[] = [];
    for (const [author, doc] of Object.entries(socialDocs)) {
      if (!authors.has(author)) continue;
      for (const [k, kind] of Object.entries(doc.reactions ?? {})) if (keys.has(k)) reactions.push({ postKey: k, authorId: author, kind });
      for (const c of doc.comments ?? []) if (keys.has(c.postKey) && !hidden.has(c.id) && checkKindness(c.text).ok) comments.push({ ...c, authorId: author });
    }
    comments.sort((a, b) => a.createdAt - b.createdAt);
    const prof: Record<string, Profile> = {};
    for (const id of authors) if (profiles[id]) prof[id] = { ...profiles[id], id };
    return { posts: posts.slice(0, 60), profiles: prof, reactions, comments };
  }

  const api: SocialApi = {
    kind: 'pagina',
    async me() {
      const p = await read<Profile | null>(`profiles/${myId}`, null);
      return p ? { ...p, id: myId } : null;
    },
    async saveProfile(p) {
      const profile: Profile = { ...p, id: myId, code: codeFor(myId), updatedAt: Date.now() };
      await write(`profiles/${myId}`, profile);
      return profile;
    },
    async findByCode(code) {
      // Aceita do jeito que a pessoa digitar (sem "HAMI-", minúsculo, com espaço, O no lugar de 0).
      const key = codeKey(code);
      if (key.length < 6) return null;
      const profiles = await all<Profile>('profiles');
      const hit = Object.entries(profiles).find(([id]) => codeKey(codeFor(id)) === key);
      return hit && hit[0] !== myId ? { ...hit[1], id: hit[0] } : null;
    },
    async request(userId) {
      const [target, theirs, mine] = await Promise.all([read<Profile | null>(`profiles/${userId}`, null), read<FriendsDoc>(`friends/${userId}`, { list: [], blocked: [] }), myFriends()]);
      if (!target || theirs.blocked.includes(myId)) return 'bloqueado';
      if (!target.acceptsRequests && !theirs.list.includes(myId)) return 'fechado';
      if (!mine.list.includes(userId)) await write(`friends/${myId}`, { ...mine, list: [...mine.list, userId], blocked: mine.blocked.filter((b) => b !== userId) });
      return 'ok';
    },
    async accept(userId) {
      await api.request(userId);
    },
    async decline(userId) {
      const mine = await myFriends();
      await write(`friends/${myId}`, { ...mine, list: mine.list.filter((x) => x !== userId), blocked: [...new Set([...mine.blocked, userId])] });
      // "Recusar" bloqueia só o pedido; dá pra desfazer em Bloqueados.
    },
    async remove(userId) {
      const mine = await myFriends();
      await write(`friends/${myId}`, { ...mine, list: mine.list.filter((x) => x !== userId) });
    },
    async block(userId) {
      const mine = await myFriends();
      await write(`friends/${myId}`, { list: mine.list.filter((x) => x !== userId), blocked: [...new Set([...mine.blocked, userId])] });
    },
    async unblock(userId) {
      const mine = await myFriends();
      await write(`friends/${myId}`, { ...mine, blocked: mine.blocked.filter((x) => x !== userId) });
    },
    async friends(): Promise<FriendState> {
      const { profiles, mine, friends, listsMe, ok } = await state();
      const withId = (id: string) => ({ ...profiles[id], id });
      return {
        friends: friends.map(withId),
        incoming: Object.keys(profiles).filter((id) => id !== myId && ok(id) && listsMe(id) && !mine.list.includes(id)).map(withId),
        outgoing: mine.list.filter((id) => profiles[id] && !friends.includes(id)).map(withId),
        blocked: (mine.blocked ?? []).filter((id) => profiles[id]).map(withId),
      };
    },
    async feed(): Promise<Feed> {
      const [{ profiles, friends }, postDocs, socialDocs] = await Promise.all([state(), all<PostsDoc>('posts'), all<SocialDoc>('social')]);
      return buildFeed(new Set([myId, ...friends]), postDocs, socialDocs, profiles, (p) => !p.groupId);
    },
    async profile(userId) {
      const [st, postDocs, groupInfo] = await Promise.all([state(), all<PostsDoc>('posts'), groupState()]);
      const p = st.profiles[userId];
      if (!p || (userId !== myId && !st.ok(userId))) return null;
      const isFriend = userId === myId || st.friends.includes(userId);
      const sharesGroup = groupInfo.groups.some((g) => g.members.includes(userId));
      const connected = isFriend || st.listsMe(userId) || st.mine.list.includes(userId) || sharesGroup;
      if (!connected) return null;
      const mutual = (u: string) => Object.keys(st.profiles).filter((o) => o !== u && (st.friendDocs[u]?.list ?? []).includes(o) && (st.friendDocs[o]?.list ?? []).includes(u)).length;
      const posts = isFriend ? (postDocs[userId]?.items ?? []).filter((x) => !x.groupId).map((x) => ({ ...x, authorId: userId })).sort((a, b) => b.createdAt - a.createdAt) : [];
      return { profile: { ...p, id: userId }, posts, friendsCount: mutual(userId), isFriend };
    },
    async groups() {
      const { groups, profiles } = await groupState();
      const people = new Set(groups.flatMap((g) => g.members));
      return { groups, profiles: Object.fromEntries([...people].filter((id) => profiles[id]).map((id) => [id, { ...profiles[id], id }])) };
    },
    async createGroup(g) {
      const [{ friends }, doc] = await Promise.all([state(), read<GroupsDoc>(`groups/${myId}`, { items: [] })]);
      const check = checkKindness(g.name);
      if (!check.ok) throw new Error(REASON_TEXT[check.reason]);
      const item = { id: uid(), name: check.text.slice(0, 40), emoji: g.emoji, color: g.color, members: g.members.filter((m) => friends.includes(m)).slice(0, 29), createdAt: Date.now() };
      await write(`groups/${myId}`, { items: [...doc.items, item].slice(-20) });
      return { id: `${myId}:${item.id}`, ownerId: myId, name: item.name, emoji: item.emoji, color: item.color, members: [myId, ...item.members], createdAt: item.createdAt };
    },
    async addToGroup(groupId, userId) {
      const [owner, gid] = groupId.split(':');
      if (owner !== myId) throw new Error('Só quem criou o grupo adiciona pessoas.');
      const [{ friends }, doc] = await Promise.all([state(), read<GroupsDoc>(`groups/${myId}`, { items: [] })]);
      if (!friends.includes(userId)) throw new Error('Só amigos podem entrar no grupo.');
      await write(`groups/${myId}`, { items: doc.items.map((g) => (g.id === gid && !g.members.includes(userId) ? { ...g, members: [...g.members, userId].slice(0, 29) } : g)) });
    },
    async leaveGroup(groupId, userId) {
      const [owner, gid] = groupId.split(':');
      if (owner === myId) {
        const doc = await read<GroupsDoc>(`groups/${myId}`, { items: [] });
        const items = userId === myId ? doc.items.filter((g) => g.id !== gid) : doc.items.map((g) => (g.id === gid ? { ...g, members: g.members.filter((m) => m !== userId) } : g));
        await write(`groups/${myId}`, { items });
      } else if (userId === myId) {
        const doc = await mySocial();
        await write(`social/${myId}`, { ...doc, leftGroups: [...new Set([...(doc.leftGroups ?? []), groupId])].slice(-100) });
      }
    },
    async groupFeed(groupId) {
      const [{ groups, profiles, socialDocs, friendDocs, mine }, postDocs] = await Promise.all([groupState(), all<PostsDoc>('posts')]);
      const g = groups.find((x) => x.id === groupId);
      if (!g) throw new Error('Grupo não encontrado.');
      // Quem eu bloqueei (ou quem me bloqueou) some do mural.
      const members = g.members.filter((m) => m === myId || (!(mine.blocked ?? []).includes(m) && !(friendDocs[m]?.blocked ?? []).includes(myId)));
      return buildFeed(new Set(members), postDocs, socialDocs, profiles, (p) => p.groupId === groupId);
    },
    async post(p) {
      const doc = await read<PostsDoc>(`posts/${myId}`, { items: [], hidden: [] });
      const item: Post = { ...p, id: uid(), authorId: myId, createdAt: Date.now() };
      // Mantém o documento abaixo do limite de 256 KB: tira as fotos reais mais antigas primeiro.
      const items = [item, ...doc.items].slice(0, 40);
      for (let i = items.length - 1; i >= 0 && JSON.stringify(items).length > 230_000; i--) {
        if (items[i].image) items[i] = { ...items[i], image: undefined };
      }
      if (JSON.stringify(items).length > 240_000) throw new Error('grande demais');
      await write(`posts/${myId}`, { ...doc, items });
    },
    async deletePost(id) {
      const doc = await read<PostsDoc>(`posts/${myId}`, { items: [], hidden: [] });
      await write(`posts/${myId}`, { ...doc, items: doc.items.filter((p) => p.id !== id) });
    },
    async hideComment(_postId, commentId) {
      const doc = await read<PostsDoc>(`posts/${myId}`, { items: [], hidden: [] });
      await write(`posts/${myId}`, { ...doc, hidden: [...new Set([...(doc.hidden ?? []), commentId])].slice(-300) });
    },
    async react(key, kind) {
      const doc = await mySocial();
      const reactions = { ...doc.reactions };
      if (kind) reactions[key] = kind;
      else delete reactions[key];
      await write(`social/${myId}`, { ...doc, reactions });
    },
    async comment(key, text) {
      const check = checkKindness(text);
      if (!check.ok) return { ok: false, reason: REASON_TEXT[check.reason] };
      const doc = await mySocial();
      const c: Comment = { id: uid(), postKey: key, authorId: myId, text: check.text, createdAt: Date.now() };
      await write(`social/${myId}`, { ...doc, comments: [...doc.comments, c].slice(-200) });
      return { ok: true };
    },
    async deleteComment(id) {
      const doc = await mySocial();
      await write(`social/${myId}`, { ...doc, comments: doc.comments.filter((c) => c.id !== id) });
    },
    async report(target: ReportTarget, reason) {
      const doc = await read<{ items: object[] }>(`reports/${myId}`, { items: [] });
      await write(`reports/${myId}`, { items: [...doc.items, { ...target, reason, at: Date.now() }].slice(-100) });
    },
    async gifts() {
      const [socialDocs, mine] = await Promise.all([all<SocialDoc>('social'), mySocial()]);
      const out: Gift[] = [];
      for (const [from, doc] of Object.entries(socialDocs)) for (const g of doc.gifts ?? []) if (g.to === myId) out.push({ ...g, from, claimed: mine.claimed.includes(g.id) });
      return out.sort((a, b) => b.createdAt - a.createdAt);
    },
    async sendGift(to, itemId, note) {
      const doc = await mySocial();
      const g: Gift = { id: uid(), from: myId, to, itemId, note: note.slice(0, 80), createdAt: Date.now(), claimed: false };
      await write(`social/${myId}`, { ...doc, gifts: [...doc.gifts, g].slice(-100) });
    },
    async claimGift(id) {
      const gift = (await api.gifts()).find((g) => g.id === id && !g.claimed);
      if (!gift) return null;
      const doc = await mySocial();
      await write(`social/${myId}`, { ...doc, claimed: [...doc.claimed, id].slice(-300) });
      return gift;
    },
    async visit(userId, reaction) {
      const { friends } = await state();
      if (!friends.includes(userId)) throw new Error('Só dá para reagir na casa de amigos.');
      const doc = await mySocial();
      const day = todayKey();
      if ((doc.visits ?? []).some((v) => v.to === userId && v.day === day)) return 'limite';
      await write(`social/${myId}`, { ...doc, visits: [...(doc.visits ?? []), { to: userId, reaction, at: Date.now(), day }].slice(-200) });
      return 'ok';
    },
    async visits() {
      const [st, socialDocs] = await Promise.all([state(), all<SocialDoc>('social')]);
      const out: Visit[] = [];
      for (const [from, doc] of Object.entries(socialDocs)) {
        const p = st.profiles[from];
        if (!p || from === myId || !st.ok(from)) continue;
        for (const v of doc.visits ?? []) if (v.to === myId) out.push({ userId: from, name: p.name, pet: p.pet, reaction: v.reaction, at: v.at });
      }
      return out.sort((a, b) => b.at - a.at).slice(0, 30);
    },
    async ranking() {
      const st = await state();
      const me = st.profiles[myId];
      if (me && me.ranked === false) return { rows: [], optedOut: true };
      const rows: RankRow[] = [myId, ...st.friends]
        .map((id) => ({ id, p: st.profiles[id] }))
        .filter(({ p }) => p && p.ranked !== false && p.stats)
        .map(({ id, p }) => ({ userId: id, name: p.name, pet: p.pet, me: id === myId, ...p.stats! }));
      return { rows, optedOut: false };
    },
    async copa(day) {
      const [st, socialDocs] = await Promise.all([state(), all<SocialDoc>('social')]);
      const me = st.profiles[myId];
      if (!me) return { copa: null, optedOut: false };
      if (me.ranked === false) return { copa: null, optedOut: true };
      const ids = [myId, ...st.friends.filter((id) => st.profiles[id]?.ranked !== false)].slice(0, 30);
      const daysOf = (id: string): Record<string, CopaDay> => {
        const out: Record<string, CopaDay> = { ...(st.profiles[id]?.copa ?? {}) };
        const doc = socialDocs[id];
        for (const v of doc?.visits ?? []) out[v.day] = { ...(out[v.day] ?? emptyDay()), carinho: true, presenca: true };
        for (const r of doc?.copaRest ?? []) out[r] = { ...(out[r] ?? emptyDay()), descanso: true, presenca: true };
        return out;
      };
      const board = (start: string, upTo: string) =>
        standings(ids.map((id) => ({ userId: id, name: st.profiles[id].name, pet: st.profiles[id].pet, me: id === myId, days: weekPoints(daysOf(id), start, upTo) })));
      const start = weekStart(day);
      const last = prevWeek(start);
      const lastRows = board(last, weekDays(last)[6]);
      const copa: CopaView = {
        week: start,
        day,
        daysLeft: daysLeft(day),
        rows: board(start, day),
        today: daysOf(myId)[day] ?? emptyDay(),
        last: { week: last, rows: lastRows, prizes: prizesOf(lastRows, myId) },
      };
      return { copa, optedOut: false };
    },
    async liga(day) {
      const [st, docs] = await Promise.all([state(), all<SocialDoc>('social')]);
      const me = st.profiles[myId];
      if (!me) return { liga: null, optedOut: false };
      if (me.ranked === false) return { liga: null, optedOut: true };
      const start = weekStart(day);
      const xpOf = (id: string, week: string) => {
        const l = st.profiles[id]?.liga;
        return l?.week === week ? l.xp : l?.lastWeek === week ? (l.lastXp ?? 0) : 0;
      };
      const tierIn = (id: string, week: string) => docs[id]?.liga?.find((e) => e.week === week)?.tier;
      // mesma faixa de idade (adolescentes só com adolescentes), fora do ranking não entra
      const pool = Object.keys(st.profiles).filter((id) => st.profiles[id].ranked !== false && !!st.profiles[id].teen === !!me.teen);
      const rowOf = (id: string, week: string) => ({ userId: id, name: st.profiles[id].name, pet: st.profiles[id].pet, xp: xpOf(id, week), me: id === myId });
      const hist = [...(docs[myId]?.liga ?? [])].sort((a, b) => (a.week < b.week ? 1 : -1));
      const prev = hist.find((e) => e.week < start) ?? null;
      let tier = tierIn(myId, start);
      if (tier === undefined && xpOf(myId, start) > 0) {
        tier = prev?.tier ?? 0;
        if (prev && prev.week === prevWeek(start)) {
          const board = sortLiga(pool.filter((id) => tierIn(id, prev.week) === prev.tier).map((id) => rowOf(id, prev.week)));
          const rank = board.findIndex((r) => r.me) + 1;
          if (rank > 0) tier = nextTier(rank, board.length, prev.tier);
        }
        const doc = await mySocial();
        await write(`social/${myId}`, { ...doc, liga: [{ week: start, tier }, ...(doc.liga ?? []).filter((e) => e.week !== start)].slice(0, 8) });
        docs[myId] = { ...doc, liga: [{ week: start, tier }] };
      }
      const rows = tier === undefined ? [] : sortLiga(pool.filter((id) => id === myId || tierIn(id, start) === tier).map((id) => rowOf(id, start))).slice(0, LIGA.tamanho);
      const friends = sortLiga([myId, ...st.friends].filter((id) => st.profiles[id] && st.profiles[id].ranked !== false).map((id) => rowOf(id, start)));
      const liga: LigaView = { week: start, day, daysLeft: daysLeft(day), tier: tier ?? null, lastTier: prev?.tier ?? null, myXp: xpOf(myId, start), rows, friends };
      return { liga, optedOut: false };
    },
    async copaDay(day, flags) {
      if (flags.rest === undefined) return; // a página de teste não manda avisos
      const doc = await mySocial();
      const rest = new Set(doc.copaRest ?? []);
      if (flags.rest) rest.add(day);
      else rest.delete(day);
      await write(`social/${myId}`, { ...doc, copaRest: [...rest].sort().slice(-30) });
    },
    team: (day) => teamView(day),
    async createTeam(t, day) {
      const { st, teamOf, groupDocs } = await teamState();
      if (teamOf(myId)) throw new Error('Você já está numa turma.');
      const plus = isPremium(getState());
      const members = [...new Set(t.members)].filter((m) => m !== myId).slice(0, (plus ? TEAM_MAX_PLUS : TEAM_MAX) - 1);
      for (const m of members) {
        if (!st.friends.includes(m)) throw new Error('Só dá para chamar amigos para a turma.');
        if (teamOf(m)) throw new Error('Alguém já está em outra turma.');
      }
      const missions = [...new Set(t.missions)].filter(isTeamMission).slice(0, TEAM_MISSIONS_MAX);
      if (!missions.length) throw new Error('Escolha pelo menos uma missão.');
      const doc = groupDocs[myId] ?? { items: [] };
      const team: TeamDoc = { id: uid(), name: t.name.trim().slice(0, 40) || 'Turma', missions, members, createdAt: Date.now(), plus };
      await write(`groups/${myId}`, { ...doc, items: doc.items ?? [], team });
      const mine = await mySocial();
      await write(`social/${myId}`, { ...mine, leftTeams: (mine.leftTeams ?? []).filter((k) => !k.startsWith(`${myId}:`)) });
      return (await teamView(day))!;
    },
    async updateTeam(t, day) {
      const doc = await read<GroupsDoc>(`groups/${myId}`, { items: [] });
      if (!doc.team) throw new Error('Só quem criou a turma muda as missões.');
      const missions = t.missions ? [...new Set(t.missions)].filter(isTeamMission).slice(0, TEAM_MISSIONS_MAX) : doc.team.missions;
      await write(`groups/${myId}`, { ...doc, team: { ...doc.team, name: t.name?.trim().slice(0, 40) || doc.team.name, missions: missions.length ? missions : doc.team.missions } });
      return teamView(day);
    },
    async addTeamMember(userId, day) {
      const { st, teamOf } = await teamState();
      const doc = await read<GroupsDoc>(`groups/${myId}`, { items: [] });
      const mine = teamOf(myId);
      if (!doc.team || !mine || mine.owner !== myId) throw new Error('Só quem criou a turma chama pessoas.');
      const plus = isPremium(getState());
      const max = plus ? TEAM_MAX_PLUS : TEAM_MAX;
      if (mine.memberIds.length >= max) throw new Error(plus ? `A turma já tem ${max} pessoas.` : `A turma já tem ${max} pessoas. Com Lumbi+, cabem até ${TEAM_MAX_PLUS}.`);
      if (!st.friends.includes(userId)) throw new Error('Só dá para chamar amigos para a turma.');
      if (teamOf(userId)) throw new Error('Essa pessoa já está em outra turma.');
      await write(`groups/${myId}`, { ...doc, team: { ...doc.team, plus, members: [...doc.team.members.filter((m) => m !== userId), userId] } });
      return teamView(day);
    },
    async leaveTeam(userId, day) {
      const { teamOf } = await teamState();
      const t = teamOf(myId);
      if (!t) return null;
      if (t.owner === myId) {
        const doc = await read<GroupsDoc>(`groups/${myId}`, { items: [] });
        if (userId === myId) await write(`groups/${myId}`, { ...doc, team: null });
        else if (doc.team) await write(`groups/${myId}`, { ...doc, team: { ...doc.team, members: doc.team.members.filter((m) => m !== userId) } });
      } else if (userId === myId) {
        const mine = await mySocial();
        await write(`social/${myId}`, { ...mine, leftTeams: [...(mine.leftTeams ?? []), t.key].slice(-50) });
      } else throw new Error('Só quem criou a turma tira pessoas.');
      return teamView(day);
    },
    async teamCheckin(mission, day, done) {
      const { teamOf } = await teamState();
      const t = teamOf(myId);
      if (!t || !t.missions.includes(mission)) throw new Error('Essa missão não é da turma.');
      const mine = await mySocial();
      const all = { ...(mine.teamCheckins ?? {}) };
      const days = { ...(all[t.key] ?? {}) };
      const list = new Set(days[day] ?? []);
      if (done) list.add(mission);
      else list.delete(mission);
      days[day] = [...list];
      // Guarda só os últimos 60 dias.
      all[t.key] = Object.fromEntries(Object.entries(days).sort(([a], [b]) => (a < b ? 1 : -1)).slice(0, 60));
      await write(`social/${myId}`, { ...mine, teamCheckins: all });
      return teamView(day);
    },
    duo: (day) => duoView(day),
    async inviteDuo(userId, day) {
      const [{ friends }, socialDocs] = await Promise.all([state(), all<SocialDoc>('social')]);
      if (!friends.includes(userId)) throw new Error('Só dá para fazer dupla com amigos.');
      if (socialDocs[userId]?.duoWith && socialDocs[userId]?.duoWith !== myId) throw new Error('Você ou seu amigo já está numa dupla.');
      const mine = await mySocial();
      await write(`social/${myId}`, { ...mine, duoWith: userId });
      return duoView(day);
    },
    async acceptDuo(day) {
      const d = await duoView(day);
      if (!d || d.invitedByMe) throw new Error('Convite não encontrado.');
      const mine = await mySocial();
      await write(`social/${myId}`, { ...mine, duoWith: d.partner.id });
      return duoView(day);
    },
    async leaveDuo() {
      const mine = await mySocial();
      await write(`social/${myId}`, { ...mine, duoWith: null });
    },
    async duoCheckin(day, done) {
      const d = await duoView(day);
      if (!d || d.status !== 'ativa') throw new Error('Você não está numa dupla.');
      const mine = await mySocial();
      const list = new Set(mine.duoDays?.[d.partner.id] ?? []);
      if (done) list.add(day);
      else list.delete(day);
      const days = [...list].sort().slice(-400);
      await write(`social/${myId}`, { ...mine, duoDays: { ...(mine.duoDays ?? {}), [d.partner.id]: days } });
      return duoView(day);
    },
    async nudgeDuo(day) {
      const d = await duoView(day);
      if (!d || d.status !== 'ativa') throw new Error('Você não está numa dupla.');
      if (d.today.partner) return 'ja-fez';
      const mine = await mySocial();
      if (mine.duoNudged === day) return 'limite';
      await write(`social/${myId}`, { ...mine, duoNudged: day });
      return 'ok';
    },
    async challenges() {

      const [{ friends }, chDocs, socialDocs] = await Promise.all([state(), all<ChallengesDoc>('challenges'), all<SocialDoc>('social')]);
      const out: GroupChallenge[] = [];
      for (const [owner, doc] of Object.entries(chDocs)) {
        for (const c of doc.items ?? []) {
          const id = `${owner}:${c.id}`;
          const members = Object.entries(socialDocs).filter(([, d]) => (d.joined ?? []).includes(id)).map(([u]) => u);
          // Aparece para quem participa e, como convite, para os amigos de quem criou.
          if (!members.includes(myId) && owner !== myId && !friends.includes(owner)) continue;
          const checkins: Record<string, string[]> = {};
          for (const m of members) checkins[m] = socialDocs[m]?.checkins?.[id] ?? [];
          out.push({ ...c, id, ownerId: owner, members, checkins });
        }
      }
      return out;
    },
    async createChallenge(c) {
      const doc = await read<ChallengesDoc>(`challenges/${myId}`, { items: [] });
      const id = uid();
      await write(`challenges/${myId}`, { items: [...doc.items, { id, ownerId: myId, title: c.title.slice(0, 50), emoji: c.emoji, target: c.target, endsAt: addDays(todayKey(), c.days) }].slice(-20) });
      const s = await mySocial();
      await write(`social/${myId}`, { ...s, joined: [...s.joined, `${myId}:${id}`] });
    },
    async checkin(id) {
      const s = await mySocial();
      const today = todayKey();
      const list = s.checkins[id] ?? [];
      const joined = s.joined.includes(id) ? s.joined : [...s.joined, id];
      if (!list.includes(today)) await write(`social/${myId}`, { ...s, joined, checkins: { ...s.checkins, [id]: [...list, today] } });
    },
    async leaveChallenge(id) {
      const s = await mySocial();
      await write(`social/${myId}`, { ...s, joined: s.joined.filter((j) => j !== id) });
    },
  };
  return api;
}
