// Estado do Lumbi: salvo no aparelho (localStorage) e, com conta, no backup privado do servidor.
import { setCiclo } from './ciclo';
import type { CopaPrize } from '../shared/copa';
import { careDays, growthOf } from '../logic/growth';
import { useSyncExternalStore } from 'react';
import { AREA_GOAL, AREA_PLAN, areaOf, isWeightArea, type Area } from '../logic/areas';
import { habitPlan, type BestTime, type Challenge, type RoutineAns, type SleepAns } from '../logic/habitPlan';
import type { AgeGroup, Battery, BodyStart, CareId, Category, DayLog, DayPart, PetGender, Direction, Freq, GoalId, Incentive, Journey, MealEntry, Mood, Outfit, PetMood, Photo, QuestPlan, State, Task, TraitId, WearSlot } from '../types';
import { LIBRARY, LIFE_AREAS, libById, rewardFor, type LifeArea } from '../data/tasks';
import { destById } from '../data/destinations';
import { ITEMS, LOOKS, RECIPES, STYLES, WEARABLE_KINDS, itemById, REMOVED_WEAR, isOldFurniture, stylePrice, styleIds } from '../data/items';
import { PLACES, placeById } from '../data/world';
import { FACTS } from '../data/lines';
import { FURS } from '../data/fur';
import { presetByName } from '../data/foods';
import { checkRef, cleanKcal } from '../logic/meals';
import { addDays, clamp, dayDiff, dayKey, hashStr, uid, weekStart } from './util';
import {
  BAND, JOURNEY_GRAMS, REF_KG, WEIGH_EVERY_DAYS, checkJourneyGoal, conditioning, defaultGoalKg, directionOf, isMinor, journeyGrams, journeyKcal,
  journeyProgress, needKcalFor, phaseFor, PHASES, recentAverageKg, scaleProgress, taskKcal,
} from '../logic/evolution';
import { HAMMER_MAX, repairPlan, streakOf, type RepairPlan } from '../logic/streak';
import { activeQuests, claimKey, levelOf, newAchievements, periodStart, questProgress, QUESTS } from '../logic/progress';
import { START_COINS, START_GIFT, trekCoins, adventureBag, addUsage, arenaItemsOf, arenaOf, baseGrant, canCraft, capGrant, chestPool, collectionProgress, emptyPity, emptyUsage, FRIEND_LADDER, HAMMER_PRICE, JOGO, SPIN_MAX, spinPrice, PLUS_GAMES, PLUS_WEEKLY, gameCoins, type GameId, SEASON_PLUS, TREK, levelUps, migrateXp, openChest, reflectionCoins, xpAt, type ChestId, type DayUsage, type Pity, type QuickId, type Rarity, type Source } from '../shared/game';
import { arenaHouse, isWheel, MOON_ITEMS, MOON_N, MOON_PRICE, upgradeHouse } from '../data/arenas';
import { companionById, eggWarmth, HATCH_DAYS, withEggs } from '../data/companions';
import { casaNaPlantaNova, lugarLivre } from '../data/vaga';
import { gameCfg } from './game';
import type { GameState, ItemOrigin } from '../types';
import { REMINDER_DEFAULTS } from '../shared/reminders';

const KEY = 'hamicare:v2';
const OLD_KEY = 'xodo:v1';
/** Linhas guardadas no histórico da carteira (fica aqui em cima porque abrir o app já pode escrever nele). */
const LEDGER_MAX = 200;

/** Quantas missões o plano monta (e o mínimo que a lista mantém ao atualizar o app). */
export const PLAN_SIZE = 8;
export const PLAN_MIN = 7;

export const todayKey = () => dayKey(new Date());

// ---------- Comemorações (a interface mostra uma de cada vez) ----------

export type Celebration =
  | { type: 'level'; level: number; coins?: number; arena?: { n: number; name: string; chest?: ChestId; items?: string[] } }
  | { type: 'achievement'; title: string; emoji: string; coins: number }
  | { type: 'phase'; phase: number }
  | { type: 'weigh'; grams: number; before: number; kcal: number }
  | { type: 'goal' }
  | { type: 'streak'; count: number; hammer?: boolean }
  | { type: 'grow'; stage: number; name: string }
  | { type: 'plus'; coins: number };

const celebrationListeners = new Set<(c: Celebration) => void>();
export function onCelebrate(fn: (c: Celebration) => void) {
  celebrationListeners.add(fn);
  return () => {
    celebrationListeners.delete(fn);
  };
}
const celebrate = (c: Celebration) => celebrationListeners.forEach((l) => l(c));

// ---------- Estado inicial e migração ----------

export const emptyGame = (): GameState => ({ usage: {}, paid: {}, ledger: [], fragments: 0, pity: emptyPity(), pendingChests: [], maxLevel: 1 });

export function fresh(): State {
  const today = todayKey();
  return {
    v: 2,
    seed: Math.floor(Math.random() * 1e9),
    createdAt: today,
    onboarded: false,
    profile: { name: '', ageGroup: '18mais', goal: 'habitos', focus: [], minutes: 15, likes: [], incentive: 'carinho', feeling: 3 },
    pet: {
      name: '', fur: 'caramelo', trait: 'carinhoso', body: 'equilibrado', grams: BAND.center, startGrams: BAND.center, lastWeighIn: today,
      weighIns: [{ date: today, grams: BAND.center }], phase: 0, stats: { felicidade: 80, energia: 80, saciedade: 70, limpeza: 80 },
      statsAt: Date.now(), sleeping: false, outfit: { chapeu: null, oculos: null, roupa: null, acessorio: null }, facts: [],
    },
    body: { tracking: false, sync: false, consentAt: null, heightCm: null, logs: [], baselineKg: null, goalKg: null, goalWeeks: null, hideNumbers: false },
    coins: START_COINS,
    startV: 1,
    xp: 0,
    xpV: 2,
    game: emptyGame(),
    tasks: [],
    days: {},
    journal: [],
    jar: [],
    // Os móveis do quartinho inicial já são da pessoa (pode guardar e recolocar).
    inventory: { 'p-azulzinho': 1, 'f-creme': 1, 'p-menta': 1, 'f-pistache': 1, 'p-creme': 1, 'f-madeira': 1, cenoura: 3, maca: 2, estrelinha: 3, planta: 1, ...Object.fromEntries(arenaHouse(1).items.map((i) => [i.itemId, 1])) },
    wishlist: [],
    // Casa inicial: um quartinho já decorado (cama, criado-mudo, guarda-roupa, rodinha…).
    house: arenaHouse(1),
    adventure: null,
    finds: [],
    placesDone: {},
    achievements: {},
    claimed: {},
    photos: [],
    settings: { theme: 'claro', accent: 'morango', notif: { enabled: false, time: '19:00', kinds: { ...REMINDER_DEFAULTS }, water: 'normal', bedtime: '22:00' }, sound: true },
    premium: { trialStart: null, until: null },
    privacy: { requests: 'todos', sharePhotos: true },
    journey: { dir: 'manter', startedAt: today, startGrams: BAND.center, goalGrams: BAND.center, needKcal: 0, reachedAt: null },
    welcomed: null,
    bio: '',
    themeV: 1,
    roomV: 2,
    missionsV: 1,
    lastGift: null,
    updatedAt: Date.now(),
  };
}

// ---------- Jornada de peso ----------

/** Último peso que a pessoa registrou (só com consentimento). */
export function latestKg(s: State): number | null {
  const last = [...s.body.logs].sort((a, b) => a.date.localeCompare(b.date)).pop();
  return last?.kg ?? s.body.baselineKg ?? null;
}

/** Peso usado nas contas de calorias: o da pessoa, ou 70 kg como estimativa. */
export const personKg = (s: State) => latestKg(s) ?? REF_KG;

/**
 * Monta uma jornada nova. O Lumbi começa do peso atual dele (ou do corpo inicial da jornada)
 * e a meta dele acompanha a da pessoa.
 */
export function buildJourney(dir: Direction, kg: number | null, goalKg: number | null, today: string, fromGrams?: number): Journey {
  const start = fromGrams ?? JOURNEY_GRAMS[dir].start;
  const goalGrams = dir === 'perder' ? (start > 135 ? 135 : Math.max(BAND.min, start - 15)) : dir === 'ganhar' ? (start < 140 ? 140 : Math.min(160, start + 15)) : start;
  const base = kg ?? REF_KG;
  const goal = goalKg ?? defaultGoalKg(base, dir);
  return { dir, startedAt: today, startGrams: start, goalGrams, needKcal: dir === 'manter' ? 0 : needKcalFor(base, goal), reachedAt: null };
}

const OLD_GOAL: Record<string, GoalId> = { peso: 'emagrecer', equilibrio: 'manter' };
/** Missões de comida da versão anterior (agora a comida fica só no Cardápio). */
const FOOD_TASKS = ['agua-refri', 'fruta', 'sem-acucar', 'salada', 'refeicao', 'lanche', 'vitamina', 'castanhas'];

/** Completa estados antigos (antes da jornada de calorias) e de backups. */
function normalize(raw: State): State {
  const s: State = { ...fresh(), ...raw, v: 2 };
  // Reforma das casas: as que ainda estão do jeito que vieram ganham a decoração nova (as arrumadas pela pessoa ficam como estão),
  // e os móveis novos entram no inventário.
  return upgradeHouses(normalizeRest(s, raw));
}

function upgradeHouses(input: State): State {
  let s = input;
  // Uma vez: a casinha inicial de fábrica (parede azul clarinha e piso creme) ganha o chão turquesa, de cor viva.
  const antes = s.roomV ?? 0;
  if (!antes) {
    if ((s.homeArena ?? 1) === 1 && s.house.wallpaper === 'p-azulzinho' && s.house.floor === 'f-creme') s = { ...s, house: { ...s.house, floor: 'f-azul' } };
  }
  // Só ganha no inventário as peças que a casa não tinha (não duplica o que já estava lá).
  const onlyNew = (before: State['house'], after: State['house']) => ({ ...after, items: after.items.filter((i) => !before.items.some((o) => o.itemId === i.itemId)) });
  const home = upgradeHouse(s.house, s.homeArena ?? 1);
  if (home !== s.house) s = withHouseFurniture({ ...s, house: home }, onlyNew(s.house, home));
  // Parede e piso novos da casinha inicial também entram no inventário.
  const wall = [s.house.wallpaper, s.house.floor].filter((id) => !s.inventory[id]);
  if (wall.length) s = { ...s, inventory: { ...s.inventory, ...Object.fromEntries(wall.map((id) => [id, 1])) } };
  for (const [n, h] of Object.entries(s.houses ?? {})) {
    const up = upgradeHouse(h, Number(n));
    if (up !== h) s = withHouseFurniture({ ...s, houses: { ...s.houses, [n]: up } }, onlyNew(h, up));
  }
  // A rodinha de exercício (coisa de hamster) saiu do jogo: some também da bolsa.
  if (Object.keys(s.inventory).some(isWheel)) s = { ...s, inventory: Object.fromEntries(Object.entries(s.inventory).filter(([id]) => !isWheel(id))) };
  // A caminha rosa antiga (o "disco" rosa) saiu do jogo: some da casa e da bolsa.
  const gone = (id: string) => REMOVED_ITEMS.has(id);
  const clean = (h: State['house']) => (h.items.some((i) => gone(i.itemId)) ? { ...h, items: h.items.filter((i) => !gone(i.itemId)) } : h);
  if (s.house.items.some((i) => gone(i.itemId))) s = { ...s, house: clean(s.house) };
  if (Object.values(s.houses ?? {}).some((h) => h.items.some((i) => gone(i.itemId)))) s = { ...s, houses: Object.fromEntries(Object.entries(s.houses ?? {}).map(([k, h]) => [k, clean(h)])) };
  if (Object.keys(s.inventory).some(gone)) s = { ...s, inventory: Object.fromEntries(Object.entries(s.inventory).filter(([id]) => !gone(id))) };
  return antes < 2 ? casaDeCanto(s) : s;
}

/** Uma vez: o cômodo ganhou um canto de verdade (parede do fundo e do lado). As casas vão para a planta nova, e quem já
 *  tinha um quarto da loja ou a casa de uma arena ganha as peças que entraram nele. */
function casaDeCanto(input: State): State {
  let s: State = { ...input, roomV: 2, house: casaNaPlantaNova(input.house) };
  if (s.houses) s.houses = Object.fromEntries(Object.entries(s.houses).map(([n, h]) => [n, casaNaPlantaNova(h)]));
  const novas = new Set<string>();
  const falta = (ids: string[]) => ids.forEach((id) => { if (!s.inventory[id] && !itemById(id)?.arena) novas.add(id); });
  for (const st of STYLES) {
    if (st.items.some((it) => isOldFurniture(it.itemId)) || !s.inventory[st.wallpaper] || !s.inventory[st.floor]) continue;
    const ids = [...new Set(st.items.map((it) => it.itemId))];
    if (ids.filter((id) => s.inventory[id]).length >= ids.length * 0.5) falta(ids);
  }
  for (const n of [s.homeArena ?? 1, ...Object.keys(s.houses ?? {}).map(Number)]) falta(arenaHouse(n).items.map((i) => i.itemId));
  if (novas.size) s = gainItems(s, [...novas], 'arena');
  return s;
}
/** Itens que saíram do jogo. */
const REMOVED_ITEMS = new Set(['caminha']);

function normalizeRest(s: State, raw: State): State {
  // Só a área de hábitos saudáveis por enquanto: quem estava numa área de peso ou calma passa para hábitos (o Lumbi para de mudar de peso).
  if (s.profile.goal !== 'habitos') {
    s.profile = { ...s.profile, goal: 'habitos' };
    s.journey = { ...s.journey, dir: 'manter', startGrams: s.pet.grams, goalGrams: s.pet.grams };
  }
  const goal = OLD_GOAL[s.profile.goal as string] ?? s.profile.goal;
  if (goal !== s.profile.goal) s.profile = { ...s.profile, goal };
  // Identidade colorida: o tema claro passa a ser o padrão (uma vez; depois vale a escolha da pessoa).
  if (!raw.themeV) s.settings = { ...s.settings, theme: s.settings.theme === 'auto' ? 'claro' : s.settings.theme };
  s.themeV = 1;
  // O mascote agora se chama Lumbi: quem ficou com o nome antigo padrão ganha o novo.
  if (s.pet.name === 'Hami') s.pet = { ...s.pet, name: 'Lumbi' };
  // Só 4 pelagens agora: quem tinha outra volta para a primeira.
  if (!FURS.some((f) => f.id === s.pet.fur)) s.pet = { ...s.pet, fur: FURS[0].id };
  // Lembretes novos (água, pausa, hora de dormir): quem já tinha lembretes ganha os padrões.
  const n = s.settings.notif;
  s.settings = { ...s.settings, notif: { ...n, kinds: { ...REMINDER_DEFAULTS, ...n.kinds }, water: n.water ?? 'normal', bedtime: n.bedtime ?? '22:00' } };
  // Missões são só hábitos: as antigas de comida saem da lista (o histórico dos dias fica).
  if (s.tasks.some((t) => FOOD_TASKS.includes(t.id))) s.tasks = s.tasks.filter((t) => !FOOD_TASKS.includes(t.id));
  // A garrafa de água ganhou desenho de garrafa (antes era um copo de refrigerante).
  if (s.tasks.some((t) => t.id === 'garrafa' && t.emoji === '🥤')) s.tasks = s.tasks.map((t) => (t.id === 'garrafa' && t.emoji === '🥤' ? { ...t, emoji: '🚰' } : t));
  // "Dar um sorriso" ficou mais curtinho.
  if (s.tasks.some((t) => t.id === 'sorrir' && t.title === 'Dar um sorriso pra mim no espelho')) s.tasks = s.tasks.map((t) => (t.id === 'sorrir' && t.title === 'Dar um sorriso pra mim no espelho' ? { ...t, title: 'Dar um sorriso' } : t));
  // Uma vez: listas que ficaram curtas ganham hábitos do plano até ter pelo menos 7 missões.
  if (!raw.missionsV && s.onboarded && s.tasks.length < PLAN_MIN) {
    const have = new Set(s.tasks.map((t) => t.id));
    const add = starterPlan(s.profile).filter((id) => !have.has(id)).slice(0, PLAN_MIN - s.tasks.length);
    s.tasks = [...s.tasks, ...(add.map((id) => libTask(id, todayKey())).filter(Boolean) as Task[])];
  }
  s.missionsV = 1;
  // Curva de níveis nova: converte o XP antigo sem ninguém perder nível (uma vez).
  if (raw.xpV !== 2) {
    s.xp = migrateXp(Number(raw.xp) || 0, gameCfg());
    s.xpV = 2;
  }
  s.game = { ...emptyGame(), ...(raw.game ?? {}) };
  s.game.maxLevel = Math.max(s.game.maxLevel || 1, levelOf(s.xp));
  // Agora todo mundo começa com 700 lumis: quem já usava ganha a diferença, uma vez (com conta, o servidor faz o mesmo na carteira dele).
  if (!raw.startV) {
    s.coins = (Number(raw.coins) || 0) + START_GIFT;
    s.game = pushLedger(s.game, { ref: 'boas-vindas:700', label: 'Presente: carteira inicial maior', coins: START_GIFT, xp: 0 });
    if (s.onboarded) s.startGift = todayKey();
  }
  s.startV = 1;
  if (!raw.journey) {
    const dir = directionOf(goal, isMinor(s.profile.ageGroup));
    s.journey = buildJourney(dir, latestKg(s), s.body.goalKg, todayKey(), s.pet.grams);
  }
  // Peças que saíram do app (ex.: capacete espacial): tira do Lumbi, dos looks e do inventário.
  const gone = (id: string | null | undefined) => !!id && REMOVED_WEAR.has(id);
  const clean = (o: Outfit): Outfit => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, gone(v as string) ? null : v])) as unknown as Outfit;
  if (Object.values(s.pet.outfit).some((v) => gone(v as string))) s.pet = { ...s.pet, outfit: clean(s.pet.outfit) };
  if (s.myLooks?.some((l) => Object.values(l.outfit).some((v) => gone(v as string)))) s.myLooks = s.myLooks.map((l) => ({ ...l, outfit: clean(l.outfit) }));
  if (Object.keys(s.inventory).some(gone)) s.inventory = Object.fromEntries(Object.entries(s.inventory).filter(([k]) => !gone(k)));
  // Móveis de antes da coleção nova saíram do jogo: somem das casas e da Bolsa. Casa que ficou quase vazia ganha os
  // móveis novos da sua arena (uma vez só; depois a pessoa arruma como quiser).
  const stripOld = (h: State['house'], n: number): { h: State['house']; refilled: boolean } => {
    if (!h.items.some((i) => isOldFurniture(i.itemId))) return { h, refilled: false };
    const items = h.items.filter((i) => !isOldFurniture(i.itemId));
    if (items.length >= 3 || s.furnV) return { h: { ...h, items }, refilled: false };
    return { h: { ...h, items: arenaHouse(n).items }, refilled: true };
  };
  {
    const r = stripOld(s.house, s.homeArena ?? 1);
    if (r.h !== s.house) s = r.refilled ? withHouseFurniture({ ...s, house: r.h }, r.h) : { ...s, house: r.h };
  }
  for (const [n, h] of Object.entries(s.houses ?? {})) {
    const r = stripOld(h, Number(n));
    if (r.h !== h) s = r.refilled ? withHouseFurniture({ ...s, houses: { ...s.houses, [n]: r.h } }, r.h) : { ...s, houses: { ...s.houses, [n]: r.h } };
  }
  if (Object.keys(s.inventory).some(isOldFurniture)) s.inventory = Object.fromEntries(Object.entries(s.inventory).filter(([k]) => !isOldFurniture(k)));
  if (!s.furnV) s = { ...s, furnV: 1 };
  return s;
}

const OLD_FUR: Record<string, string> = { maracuja: 'caramelo', pitanga: 'pessego', acai: 'lavanda', mate: 'menta', ceu: 'ceu' };
const OLD_ITEM: Record<string, string> = { vaso: 'planta', luzinhas: 'pisca', varal: 'quadro', radinho: 'relogio', violao: 'flores', concha: 'concha-decor' };

/** Converte o progresso do app antigo (Xodó) para o Lumbi. */
export function migrateXodo(old: any): State {
  const s = fresh();
  s.from = 'xodo';
  s.createdAt = typeof old.createdAt === 'string' ? old.createdAt : s.createdAt;
  s.profile.name = old.userName ?? '';
  s.pet.name = old.petName ?? '';
  s.pet.fur = OLD_FUR[old.petColor] ?? 'caramelo';
  s.xp = Number(old.xp) || 0;
  s.coins = (Number(old.seeds) || 0) + START_COINS;
  for (const id of old.inventory ?? []) {
    const mapped = OLD_ITEM[id] ?? id;
    if (itemById(mapped)) s.inventory[mapped] = 1;
    else s.coins += 20;
  }
  s.tasks = (old.goals ?? []).map((g: any) => ({ id: `t${g.id}`, title: g.title, emoji: g.emoji ?? '⭐', cat: 'autocuidado', freq: { kind: 'diaria' }, reward: 5, energy: 2, createdAt: s.createdAt }));
  for (const [key, d] of Object.entries<any>(old.days ?? {})) {
    const done: DayLog['done'] = {};
    for (const id of d.done ?? []) done[id] = libById(id)?.cat ?? 'autocuidado';
    s.days[key] = { done, mood: d.mood, battery: d.battery, care: [] };
    if (d.note) s.journal.push({ id: uid(), date: key, text: d.note });
  }
  s.jar = (old.jar ?? []).map((n: any) => ({ id: n.id ?? uid(), text: n.text, date: n.date }));
  s.settings.theme = old.theme ?? 'auto';
  return s;
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.v === 2) {
        // Se algo der errado ao atualizar o estado, abre com os dados como estão (nunca perde o progresso).
        try {
          return normalize(parsed);
        } catch {
          return { ...fresh(), ...parsed };
        }
      }
    }
    const old = localStorage.getItem(OLD_KEY);
    if (old) {
      const parsed = JSON.parse(old);
      if (parsed?.v === 1) return migrateXodo(parsed);
    }
  } catch {
    // Sem armazenamento (aba anônima, prévia): o app funciona só na memória.
  }
  return fresh();
}

let state: State = load();
const listeners = new Set<() => void>();
let changeHook: ((s: State) => void) | null = null;

/** O módulo de sincronização se registra aqui para mandar o backup ao servidor. */
export function setChangeHook(fn: ((s: State) => void) | null) {
  changeHook = fn;
}

const watchers = new Set<(s: State, prev: State) => void>();
/** Quem precisa saber o que mudou (por exemplo, os efeitos sonoros). */
export function watchState(fn: (s: State, prev: State) => void) {
  watchers.add(fn);
  return () => {
    watchers.delete(fn);
  };
}

function set(next: State, opts: { silent?: boolean } = {}) {
  const prev = state;
  state = { ...next, updatedAt: Date.now() };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Sem armazenamento: o progresso vive só nesta sessão.
  }
  listeners.forEach((l) => l());
  watchers.forEach((w) => w(state, prev));
  if (!opts.silent) changeHook?.(state);
}

export const getState = () => state;
export function useApp(): State {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => state,
  );
}

/** Troca o estado inteiro (recuperação de backup ou sincronização). */
export function replaceState(next: State, opts: { silent?: boolean } = {}) {
  set(normalize(next), opts);
}

export function resetAll() {
  try {
    localStorage.removeItem(OLD_KEY);
    // bilhetes do "Pede por mim" (lib/bilhete)
    localStorage.removeItem('hamicare:bilhetes');
    localStorage.removeItem('hamicare:bilhete-para');
  } catch {
    /* sem armazenamento */
  }
  setCiclo(null); // "Meu ciclo" fica só no aparelho (lib/ciclo)
  set(fresh());
}

// ---------- Ajudantes ----------

export const minor = (s: State) => isMinor(s.profile.ageGroup);
/** A área atual (perder, ganhar, manter, hábitos ou calma). */
export const areaNow = (s: State): Area => areaOf(s.profile.goal, minor(s));
/** Mostra peso, calorias e Cardápio? Só nas áreas de peso (e nunca para menores). */
export const weightOn = (s: State) => isWeightArea(areaNow(s));
export const isPremium = (s: State, today = todayKey()) => !!s.premium.until && s.premium.until >= today;
export const dayOf = (s: State, key = todayKey()): DayLog => s.days[key] ?? { done: {}, care: [] };
const withDay = (s: State, key: string, d: DayLog): State => ({ ...s, days: { ...s.days, [key]: d } });
export const owned = (s: State, id: string) => (s.inventory[id] ?? 0) > 0;
export const level = (s: State) => levelOf(s.xp);

// ---------- Economia: ganhos, devoluções e gastos (todos passam por aqui) ----------

export type GameOp =
  | { op: 'grant'; src: Source }
  | { op: 'revoke'; ref: string }
  | { op: 'spend'; ref: string; label: string; coins: number; itemId?: string };

let gameHook: ((op: GameOp) => void) | null = null;
/** Com conta, cada ganho e gasto também vai para o servidor (que confere e manda o saldo certo). */
export function setGameHook(fn: ((op: GameOp) => void) | null) {
  gameHook = fn;
}


function pushLedger(g: GameState, entry: { ref: string; label: string; coins: number; xp: number }): GameState {
  if (!entry.coins && !entry.xp) return g;
  return { ...g, ledger: [{ at: Date.now(), ...entry }, ...g.ledger].slice(0, LEDGER_MAX) };
}

/** Guarda só os dias recentes de uso e de pagamentos de rotina. */
function prune(g: GameState, today: string): GameState {
  const keepFrom = addDays(today, -3);
  const oldDated = addDays(today, -45);
  const usage = Object.fromEntries(Object.entries(g.usage).filter(([d]) => d >= keepFrom));
  const paid = Object.fromEntries(
    Object.entries(g.paid).filter(([ref]) => {
      const m = ref.match(/^(tarefa|cuidado|diario|pote|humor|bemestar|aventura|presente|rapida):(\d{4}-\d{2}-\d{2})/);
      return !m || m[2] >= oldDated;
    }),
  );
  return { ...g, usage, paid };
}

/**
 * Paga um ganho com os limites do dia, sem pagar a mesma coisa duas vezes.
 * Subir de nível paga o prêmio do nível; arena nova paga lumis e um baú grátis.
 */
function grant(s: State, src: Source): State {
  const cfg = gameCfg();
  const g = baseGrant(src, cfg);
  if (s.game.paid[g.ref]) return s;
  const day = g.date ?? todayKey();
  const usage: DayUsage = s.game.usage[day] ?? emptyUsage();
  const paid = capGrant(g, usage, cfg);
  let game: GameState = { ...s.game, paid: { ...s.game.paid, [g.ref]: { xp: paid.xp, coins: paid.coins } }, usage: { ...s.game.usage, [day]: addUsage(usage, g, paid) } };
  game = pushLedger(game, { ref: g.ref, label: g.label, coins: paid.coins, xp: paid.xp });
  let next: State = { ...s, coins: s.coins + paid.coins, xp: s.xp + paid.xp, game };
  gameHook?.({ op: 'grant', src });
  // Níveis e arenas novos (só os que nunca foram alcançados).
  const ups = levelUps(s.xp, next.xp, cfg);
  const fresh = ups.levels.filter((l) => l > s.game.maxLevel);
  for (const level of fresh) {
    const lg = baseGrant({ kind: 'nivel', level }, cfg);
    let coins = next.game.paid[lg.ref] ? 0 : lg.coins;
    let g2 = coins ? pushLedger({ ...next.game, paid: { ...next.game.paid, [lg.ref]: { xp: 0, coins } } }, { ref: lg.ref, label: lg.label, coins, xp: 0 }) : next.game;
    const arena = ups.arenas.includes(cfg.arenas.find((a) => a.level === level)?.n ?? -1) ? cfg.arenas.find((a) => a.level === level) : undefined;
    if (arena) {
      const ag = baseGrant({ kind: 'arena', arena: arena.n }, cfg);
      if (!g2.paid[ag.ref]) {
        g2 = pushLedger({ ...g2, paid: { ...g2.paid, [ag.ref]: { xp: 0, coins: ag.coins } }, pendingChests: arena.reward.chest ? [...g2.pendingChests, arena.reward.chest] : g2.pendingChests }, { ref: ag.ref, label: ag.label, coins: ag.coins, xp: 0 });
        coins += ag.coins;
      }
    }
    next = { ...next, coins: next.coins + coins, game: { ...g2, maxLevel: Math.max(g2.maxLevel, level) } };
    // Arena nova: os itens exclusivos vão para o inventário e a casa da arena fica pronta.
    let gifts: string[] = [];
    if (arena) {
      gifts = arenaItemsOf(arena.n, arena.reward.items).filter((id) => !next.inventory[id]);
      const houses: Record<string, State['house']> = { ...(next.houses ?? {}) };
      const created = !houses[arena.n] && (next.homeArena ?? 1) !== arena.n;
      if (created) houses[arena.n] = arenaHouse(arena.n);
      next = { ...gainItems(next, gifts, 'arena'), houses };
      if (created) next = withHouseFurniture(next, houses[arena.n]);
    }
    const celebrated = { level, coins, arena: arena ? { n: arena.n, name: arena.name, chest: arena.reward.chest, items: gifts } : undefined };
    setTimeout(() => celebrate({ type: 'level', ...celebrated }), 0);
  }
  return { ...next, game: prune(next.game, todayKey()) };
}

/** Desfaz um ganho (ex.: desmarcou a missão). O nível já alcançado nunca cai. */
function revoke(s: State, ref: string): State {
  const p = s.game.paid[ref];
  if (!p) return s;
  const cfg = gameCfg();
  const paidMap = { ...s.game.paid };
  delete paidMap[ref];
  const m = ref.match(/^[a-z]+:(\d{4}-\d{2}-\d{2})/);
  let usage = s.game.usage;
  if (m && usage[m[1]]) {
    const parts = ref.split(':');
    const kind = parts[0];
    const routine = ['tarefa', 'cuidado', 'diario', 'pote', 'humor', 'bemestar'].includes(kind);
    const task = s.tasks.find((t) => t.id === parts[2]);
    const g = { ref, label: '', xp: p.xp, coins: p.coins, routine, bucket: kind === 'tarefa' && task ? `cat:${task.cat}` : undefined };
    usage = { ...usage, [m[1]]: addUsage(usage[m[1]], g, { xp: p.xp, coins: p.coins }, -1) };
  }
  const floor = xpAt(s.game.maxLevel, cfg);
  const game = pushLedger({ ...s.game, paid: paidMap, usage }, { ref: `estorno:${ref}`, label: 'Desfeito', coins: -p.coins, xp: -p.xp });
  gameHook?.({ op: 'revoke', ref });
  return { ...s, coins: Math.max(0, s.coins - p.coins), xp: Math.max(floor, s.xp - p.xp), game };
}

/** Gasta lumis (loja, presentes) e registra na carteira. */
function spend(s: State, coins: number, label: string, ref: string, itemId?: string): State {
  if (coins <= 0) return s;
  gameHook?.({ op: 'spend', ref, label, coins, itemId });
  return { ...s, coins: s.coins - coins, game: pushLedger(s.game, { ref, label, coins: -coins, xp: 0 }) };
}

/** Com conta: o servidor manda o saldo certo (lumis, XP, fragmentos e proteção contra azar). */
export function applyServerWallet(w: { coins: number; xp: number; fragments: number; pity: Pity; maxLevel: number; pending?: string[] }) {
  const s = getState();
  const pendingChests = w.pending ? (w.pending.filter((c) => c in gameCfg().chests) as ChestId[]) : s.game.pendingChests;
  set({ ...s, coins: w.coins, xp: w.xp, game: { ...s.game, fragments: w.fragments, pity: w.pity, pendingChests, maxLevel: Math.max(s.game.maxLevel, w.maxLevel) } }, { silent: true });
}

/** Itens novos: entram no inventário com a origem e o selo "Novo". */
function gainItems(s: State, ids0: string[], from: ItemOrigin, opts: { stack?: boolean } = {}): State {
  // móveis antigos saíram do jogo: nenhum presente, baú ou casa devolve eles para a Bolsa
  const ids = ids0.filter((id) => !isOldFurniture(id));
  if (!ids.length) return s;
  const inventory = { ...s.inventory };
  const itemMeta = { ...(s.itemMeta ?? {}) };
  for (const id of ids) {
    const had = (inventory[id] ?? 0) > 0;
    inventory[id] = opts.stack ? (inventory[id] ?? 0) + 1 : Math.max(1, inventory[id] ?? 0);
    if (!had) itemMeta[id] = { at: Date.now(), from };
  }
  return { ...s, inventory, itemMeta };
}

/** Móveis da loja que vêm junto com uma casa pronta: entram no inventário (um por peça arrumada),
 *  assim a pessoa pode guardar e recolocar sem perder. Os exclusivos da arena já chegam como presente. */
function withHouseFurniture(s: State, h: State['house']): State {
  const ids = h.items.map((i) => i.itemId).filter((id) => !itemById(id)?.arena);
  return ids.length ? gainItems(s, ids, 'arena', { stack: true }) : s;
}

/** Tira o selo "Novo" dos itens vistos. */
export function markSeen(ids: string[]) {
  const meta = state.itemMeta ?? {};
  if (!ids.some((id) => meta[id] && !meta[id].seen)) return;
  const itemMeta = { ...meta };
  for (const id of ids) if (itemMeta[id]) itemMeta[id] = { ...itemMeta[id], seen: true };
  commit({ ...state, itemMeta });
}

// ---------- Baús, Oficina e coleções ----------

export interface ChestOutcome {
  chest: ChestId;
  rarity: Rarity;
  itemId: string;
  duplicate: boolean;
  fragments: number;
  revealed: boolean;
}

const POOL = chestPool();
const cryptoRng = () => {
  try {
    return crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
  } catch {
    return Math.random();
  }
};
const ownedSet = (s: State) => new Set(Object.keys(s.inventory).filter((id) => s.inventory[id] > 0));

/** Baú revelado (menores, sem conta): o item que este baú vai dar, sorteado antes e mostrado. */
export function chestOffer(chest: ChestId): { itemId: string; rarity: Rarity; pity: Pity } {
  const have = state.game.offers?.[chest];
  if (have) return have;
  const r = openChest({ chest, pity: state.game.pity, owned: ownedSet(state), pool: POOL, rng: cryptoRng, cfg: gameCfg() });
  const offer = { itemId: r.itemId, rarity: r.rarity, pity: r.pity };
  set({ ...state, game: { ...state.game, offers: { ...(state.game.offers ?? {}), [chest]: offer } } }, { silent: true });
  return offer;
}

/** Abre um baú no aparelho (sem conta). Com conta quem abre é o servidor. */
export function openChestLocal(chest: ChestId, free = false): ChestOutcome | 'sem-sementes' | 'sem-bau' {
  const cfg = gameCfg();
  const def = cfg.chests[chest];
  let s = state;
  let pending = s.game.pendingChests;
  if (free) {
    const i = pending.indexOf(chest);
    if (i < 0) return 'sem-bau';
    pending = [...pending.slice(0, i), ...pending.slice(i + 1)];
  } else if (s.coins < def.price) return 'sem-sementes';
  const owned = ownedSet(s);
  const revealed = minor(s);
  let r: { rarity: Rarity; itemId: string; pity: Pity };
  if (revealed) {
    r = chestOffer(chest);
    s = state;
  } else {
    r = openChest({ chest, pity: s.game.pity, owned, pool: POOL, rng: cryptoRng, cfg });
  }
  const duplicate = owned.has(r.itemId);
  const fragments = duplicate ? cfg.rarities[r.rarity].fragments : 0;
  if (!free) s = spend(s, def.price, def.name, `bau:${uid()}`);
  if (!duplicate) s = gainItems(s, [r.itemId], 'bau');
  const offers = { ...(s.game.offers ?? {}) };
  delete offers[chest];
  commit({ ...s, game: { ...s.game, pity: r.pity, fragments: s.game.fragments + fragments, pendingChests: pending, offers } });
  return { chest, rarity: r.rarity, itemId: r.itemId, duplicate, fragments, revealed };
}

/** Com conta: o servidor abriu o baú; o item entra no inventário do aparelho. */
export function applyChestResult(r: ChestOutcome) {
  if (!r.duplicate) commit(gainItems(state, [r.itemId], 'bau'));
}

/** Oficina: troca fragmentos por um item que falta (sem conta). */
export function craftLocal(itemId: string): 'ok' | 'invalido' | 'ja-tem' | 'sem-fragmentos' {
  const c = canCraft(itemId, { pool: POOL, owned: ownedSet(state), fragments: state.game.fragments, cfg: gameCfg() });
  if (!c.ok) return c.error;
  const s = gainItems(state, [itemId], 'oficina');
  commit({ ...s, game: { ...s.game, fragments: s.game.fragments - c.cost } });
  return 'ok';
}

/** Com conta: o servidor fabricou; o item entra no inventário do aparelho. */
export function applyCraftResult(itemId: string) {
  commit(gainItems(state, [itemId], 'oficina'));
}

export const collectionDone = (s: State, id: string) => {
  const c = gameCfg().collections.find((x) => x.id === id);
  return !!c && collectionProgress(c.items, ownedSet(s)).done;
};
export const collectionClaimed = (s: State, id: string) => !!s.game.paid[`colecao:${id}`];

/** Coleção completa: paga o prêmio uma vez (com conta, o servidor confere as peças). */
export function claimCollection(id: string): boolean {
  if (!collectionDone(state, id) || collectionClaimed(state, id)) return false;
  commit(grant(state, { kind: 'colecao', id }));
  return true;
}

function logEventIn(s: State, name: string, key = todayKey()): State {
  const d = dayOf(s, key);
  return withDay(s, key, { ...d, events: [...(d.events ?? []), name] });
}

/** Ferramentas de bem-estar que valem XP (uma vez por dia cada). */
const TOOL_EVENTS = ['respirar', 'aterrar', 'meditar', 'relaxar', 'dormir', 'foco', 'sos', 'movimento'];

export function logEvent(name: string) {
  const next = logEventIn(state, name);
  commit(TOOL_EVENTS.includes(name) ? grant(next, { kind: 'bemestar', tool: name, date: todayKey() }) : next);
}

/** Aplica efeitos de tempo, pesagens, fases e conquistas, depois salva. */
function commit(next: State) {
  set(maintain(next));
}

// ---------- Manutenção (tempo passando) ----------

const DECAY_PER_HOUR = { felicidade: 1.5, saciedade: 2.5, limpeza: 1, energia: 0.5 };

export function decayStats(s: State, now = Date.now()): State {
  const hours = (now - s.pet.statsAt) / 3_600_000;
  if (hours < 0.05) return s;
  const st = s.pet.stats;
  const stats = {
    felicidade: clamp(st.felicidade - DECAY_PER_HOUR.felicidade * hours, 5, 100),
    saciedade: clamp(st.saciedade - DECAY_PER_HOUR.saciedade * hours, 5, 100),
    limpeza: clamp(st.limpeza - DECAY_PER_HOUR.limpeza * hours, 5, 100),
    // Acordado, o cansaço do tempo parado nunca passa de "um pouco cansado" (só brincar e viajar cansam mais).
    energia: s.pet.sleeping ? clamp(st.energia + 12 * hours, 5, 100) : Math.max(Math.min(st.energia, 35), st.energia - DECAY_PER_HOUR.energia * hours),
  };
  // Ele acorda sozinho: descansou tudo, ou já é dia e ele está bem disposto.
  const h = new Date(now).getHours();
  const wake = s.pet.sleeping && (stats.energia >= 100 || (h >= 7 && h < 21 && stats.energia >= 60));
  return { ...s, pet: { ...s.pet, stats, statsAt: now, sleeping: wake ? false : s.pet.sleeping } };
}

export function maintain(input: State): State {
  if (!input.onboarded) return input;
  let s = decayStats(input);
  const today = todayKey();
  // Jornada: o peso do Lumbi acompanha as calorias das missões (ou a balança, se a pessoa quiser).
  s = applyJourney(s, today);
  // Crescimento: o Lumbi cresce com os dias de cuidado (a primeira vez só anota, sem festa).
  const grown = growthOf(careDays(s.days));
  if (s.pet.growStage == null) s = { ...s, pet: { ...s.pet, growStage: grown.stage } };
  else if (grown.stage > s.pet.growStage) {
    s = { ...s, pet: { ...s.pet, growStage: grown.stage } };
    setTimeout(() => celebrate({ type: 'grow', stage: grown.stage, name: grown.name }), 0);
  }
  // Pets companheiros: cada arena aberta traz um ovo misterioso.
  const comp = withEggs(s.companions, currentArena(s), today);
  if (comp !== s.companions) s = { ...s, companions: comp };
  // Fase (nunca regride)
  const phase = phaseFor(conditioning(s.days, today));
  if (phase > s.pet.phase) {
    s = { ...s, pet: { ...s.pet, phase } };
    setTimeout(() => celebrate({ type: 'phase', phase }), 0);
  }
  // Conquistas
  const won = newAchievements(s, today);
  if (won.length) {
    const achievements = { ...s.achievements };
    for (const a of won) achievements[a.id] = today;
    s = { ...s, achievements };
    for (const a of won) {
      s = grant(s, { kind: 'conquista', id: a.id, coins: a.coins });
      setTimeout(() => celebrate({ type: 'achievement', title: a.title, emoji: a.emoji, coins: a.coins }), 0);
    }
  }
  return s;
}

/** Progresso atual da jornada (0 a 1) e calorias somadas. */
export function journeyNow(s: State, today = todayKey()): { kcal: number; progress: number; byScale: boolean } {
  const j = s.journey;
  const kcal = journeyKcal(s.days, j.startedAt, j.dir, undefined, s.mealRef ?? null);
  if (j.dir !== 'manter' && s.body.sync && s.body.baselineKg && !minor(s)) {
    const recent = recentAverageKg(s.body.logs, today);
    if (recent) return { kcal, progress: scaleProgress(j.dir, s.body.baselineKg, s.body.goalKg ?? defaultGoalKg(s.body.baselineKg, j.dir), recent), byScale: true };
  }
  return { kcal, progress: journeyProgress(j, kcal), byScale: false };
}

function applyJourney(input: State, today: string): State {
  let s = input;
  const j = s.journey;
  const { progress } = journeyNow(s, today);
  const grams = journeyGrams(j, progress);
  if (grams !== s.pet.grams || s.pet.weighIns[s.pet.weighIns.length - 1]?.date !== today) {
    const hist = s.pet.weighIns.filter((w) => w.date !== today);
    s = { ...s, pet: { ...s.pet, grams, weighIns: [...hist, { date: today, grams }].slice(-200) } };
  }
  if (progress >= 1 && !j.reachedAt && j.dir !== 'manter') {
    s = { ...s, journey: { ...j, reachedAt: today } };
    setTimeout(() => celebrate({ type: 'goal' }), 0);
  }
  // Resumo da semana: a cada 7 dias, mostra quanto vocês avançaram.
  const weeks = Math.floor(dayDiff(s.pet.lastWeighIn, today) / WEIGH_EVERY_DAYS);
  if (weeks >= 1) {
    const date = addDays(s.pet.lastWeighIn, weeks * WEIGH_EVERY_DAYS);
    const from = addDays(date, -WEIGH_EVERY_DAYS);
    const before = [...s.pet.weighIns].reverse().find((w) => w.date <= from)?.grams ?? s.journey.startGrams;
    const kcal = journeyKcal(s.days, from > j.startedAt ? from : j.startedAt, j.dir, addDays(date, -1), s.mealRef ?? null);
    s = { ...s, pet: { ...s.pet, lastWeighIn: date } };
    if (!minor(s) && j.dir !== 'manter') setTimeout(() => celebrate({ type: 'weigh', grams: s.pet.grams, before, kcal }), 0);
  }
  return s;
}

/** Troca a missão principal (emagrecer, ganhar, manter ou outra) e começa uma jornada nova. */
export function setMission(goal: GoalId, goalKg: number | null = null) {
  const today = todayKey();
  const dir = directionOf(goal, minor(state));
  const kg = latestKg(state);
  const journey = buildJourney(dir, kg, goalKg ?? (dir === state.journey.dir ? state.body.goalKg : null), today, state.pet.grams);
  commit({ ...state, profile: { ...state.profile, goal }, journey, body: { ...state.body, goalKg: goalKg ?? (dir === state.journey.dir ? state.body.goalKg : null), baselineKg: kg ?? state.body.baselineKg }, pet: { ...state.pet, lastWeighIn: today } });
}

/**
 * Troca de área (ex.: de hábitos para perder peso). Com `trocarMissoes`, as missões da biblioteca
 * viram as da nova área; as missões criadas pela pessoa ficam.
 */
export function changeArea(area: Area, trocarMissoes: boolean) {
  if (minor(state) && isWeightArea(area)) return;
  const goal = AREA_GOAL[area];
  setMission(goal);
  if (!trocarMissoes) return;
  const today = todayKey();
  const p = state.profile;
  const plan = starterPlan({ goal, focus: p.focus, minutes: p.minutes, likes: p.likes, ageGroup: p.ageGroup });
  const custom = state.tasks.filter((t) => !libById(t.id));
  const tasks = [...(plan.map((id) => libTask(id, today)).filter(Boolean) as Task[]), ...custom];
  commit({ ...state, tasks });
}

/** Chamado pelo app a cada minuto e ao voltar para a tela. */
export function tick() {
  if (!state.onboarded) return;
  const next = maintain(state);
  if (next !== state) set(next, { silent: true });
}

// ---------- Onboarding ----------

export interface OnboardingAnswers {
  goal: GoalId;
  focus: Category[];
  minutes: number;
  likes: string[];
  incentive: Incentive;
  feeling: Mood;
  ageGroup: AgeGroup;
  tracking: boolean;
  weightKg: number | null;
  heightCm: number | null;
  /** Meta de peso da jornada (kg). null = 5% do peso. */
  goalKg: number | null;
  fur: string;
  trait: TraitId;
  petName: string;
  userName: string;
  body: BodyStart;
  /** Áreas escolhidas nos cartões do começo (Saúde, Trabalho e estudo, Casa, Calma). */
  lifeAreas?: LifeArea[];
  petGender?: PetGender;
  /** Perguntas do plano de hábitos: o que mais pesa, sono, rotina e melhor hora do dia. */
  challenges?: Challenge[];
  sleep?: SleepAns;
  routine?: RoutineAns;
  bestTime?: BestTime;
}

/** Plano inicial: 4 a 6 atividades escolhidas pelas respostas. */
/** Plano inicial: 7 a 8 hábitos escolhidos pelas respostas (missões nunca têm comida). */
/** O plano do começo é pequenininho de propósito (para quem está num momento difícil): cada missão puxada vira
 *  a versão bem leve dela, e sempre entra um sorriso no espelho. As versões maiores continuam na lista de ideias. */
function gentleOf(id: string): string {
  const GENTLE: Record<string, string> = {
  caminhada: 'caminhar-5', corrida: 'caminhar-5', bike: 'caminhar-5', academia: 'caminhar-5', esporte: 'caminhar-5', passos: 'caminhar-5', escada: 'caminhar-5',
  danca: 'dancar-1', corda: 'dancar-1', yoga: 'alongar-leve', alongar: 'alongar-leve', casa: 'alongar-leve', forca: 'espreguicar', mobilidade: 'espreguicar',
  levantar: 'espreguicar', quarto: 'cama-arrumar', garrafa: 'agua', 'tarefa-chave': 'planejar', estudar: 'planejar', meditar: 'respirar', diario: 'sentir',
  sol: 'janela', natureza: 'janela', descansar: 'pausa', sono: 'agua-acordar', 'sem-tela-noite': 'pausa', 'acordar-hora': 'agua-acordar', conversar: 'elogio', louca: 'lixo',
  };
  return GENTLE[id] ?? id;
}
export function starterPlan(a: Pick<OnboardingAnswers, 'goal' | 'focus' | 'minutes' | 'likes' | 'ageGroup' | 'lifeAreas'>): string[] {
  const raw = starterPlanRaw(a);
  const soft = [...new Set(raw.map(gentleOf))].filter((id) => libById(id));
  // o sorriso entra logo depois da água (ou no começo)
  const at = soft[0] === 'agua' ? 1 : 0;
  const out = soft.includes('sorrir') ? soft : [...soft.slice(0, at), 'sorrir', ...soft.slice(at)];
  // juntar as versões leves pode repetir: completa com outras bem pequenas até o tamanho de antes
  const size = Math.max(raw.length, 4);
  for (const id of ['agua', 'respirar', 'janela', 'espreguicar', 'alongar-leve', 'gratidao', 'dentes', 'cama-arrumar', 'pausa', 'musica', 'agua-acordar', 'caminhar-5']) {
    if (out.length >= size) break;
    if (!out.includes(id)) out.push(id);
  }
  return out.slice(0, size);
}
function starterPlanRaw(a: Pick<OnboardingAnswers, 'goal' | 'focus' | 'minutes' | 'likes' | 'ageGroup' | 'lifeAreas'>): string[] {
  const easy = a.minutes <= 10;
  // Com áreas escolhidas: as missões de cada área se revezam (uma de cada, depois a segunda…), mais água.
  if (a.lifeAreas?.length) {
    const lists = a.lifeAreas.map((ar) => LIFE_AREAS[ar].tasks.filter((id) => !easy || (libById(id)?.energy ?? 1) <= 2));
    const mixed: string[] = [];
    for (let i = 0; i < 5; i++) for (const l of lists) if (l[i]) mixed.push(l[i]);
    const size = a.minutes <= 5 ? 4 : a.minutes <= 15 ? 6 : PLAN_SIZE;
    return [...new Set(['agua', ...mixed])].filter((id) => libById(id)).slice(0, size);
  }
  const dir = directionOf(a.goal, isMinor(a.ageGroup));
  const likedMoves = a.likes.map((id) => libById(id)).filter((t) => t && t.cat === 'fitness' && (!easy || t.energy <= 2));
  const move = (fallback: string) => (likedMoves.length ? likedMoves[0]!.id : fallback);
  const pick = (list: string[]) => [...new Set(list)].filter((id) => libById(id)).slice(0, PLAN_SIZE);
  // Completa com hábitos gerais até o tamanho do plano.
  const fill = ['alongar', 'sono', 'garrafa', 'agua-acordar', 'pausa', 'caminhada', 'levantar', 'gratidao', 'dentes', 'respirar'];
  if (a.goal === 'habitos') return pick([...(easy ? AREA_PLAN.habitos.map((id) => (id === 'caminhada' ? 'levantar' : id)) : AREA_PLAN.habitos), ...fill]);
  if (a.goal === 'calma') return pick([...AREA_PLAN.calma, 'musica', 'natureza', ...fill]);
  if (dir === 'perder') return pick([move(easy ? 'escada' : 'caminhada'), 'passos', easy ? 'alongar' : 'escada', 'agua', 'garrafa', 'sono', 'levantar', 'respirar', ...fill]);
  if (dir === 'ganhar') return pick([easy ? 'alongar' : 'forca', easy ? 'mobilidade' : 'casa', 'agua', 'garrafa', 'sono', 'descansar', 'alongar', 'respirar', ...fill]);
  const ids = new Set<string>(['agua', 'respirar']);
  const moving = ['condicionamento', 'ativo', 'manter'].includes(a.goal) || a.focus.includes('fitness');
  if (moving) (likedMoves.length ? likedMoves.slice(0, 2).map((t) => t!.id) : [easy ? 'alongar' : 'caminhada']).forEach((id) => ids.add(id));
  else ids.add('alongar');
  if (a.goal === 'cuidar' || a.focus.includes('autocuidado')) ['dentes', 'pausa'].forEach((i) => ids.add(i));
  if (a.goal === 'manter' || a.focus.includes('habitos')) ['sono', 'garrafa'].forEach((i) => ids.add(i));
  if (a.focus.includes('emocional')) ids.add('gratidao');
  return pick([...ids, ...fill]);
}

function libTask(id: string, today: string): Task | null {
  const t = libById(id);
  return t
    ? { id: t.id, title: t.title, emoji: t.emoji, cat: t.cat, freq: { kind: 'diaria' }, reward: rewardFor(t.energy), energy: t.energy, createdAt: today, met: t.met, min: t.min, swap: t.swap, gain: t.gain }
    : null;
}

export function completeOnboarding(a: OnboardingAnswers) {
  const today = todayKey();
  const base = state.from ? state : fresh();
  const isMinorAge = isMinor(a.ageGroup);
  const goal: GoalId = isMinorAge && (a.goal === 'emagrecer' || a.goal === 'ganhar' || a.goal === 'manter') ? 'habitos' : a.goal;
  const dir = directionOf(goal, isMinorAge);
  const bodyStart: BodyStart = dir === 'perder' ? 'fofinho' : dir === 'ganhar' ? 'mignon' : 'equilibrado';
  const tasks =
    state.from && state.tasks.length
      ? state.tasks
      : (habitPlan(a, starterPlan(a))
          .map((p) => { const t = libTask(p.id, today); return t && (p.part ? { ...t, part: p.part } : t); })
          .filter(Boolean) as Task[]);
  const tracking = !isMinorAge && a.tracking;
  const kg = tracking && a.weightKg ? a.weightKg : null;
  const goalKg = tracking && kg && a.goalKg && checkJourneyGoal(kg, a.goalKg, dir, a.heightCm, false).ok ? a.goalKg : null;
  const journey = buildJourney(dir, kg, goalKg, today);
  const grams = journey.startGrams;
  set({
    ...base,
    onboarded: true,
    journey,
    profile: { name: a.userName.trim(), ageGroup: a.ageGroup, goal, focus: a.focus, minutes: a.minutes, likes: a.likes, incentive: a.incentive, feeling: a.feeling, lifeAreas: a.lifeAreas, challenges: a.challenges, sleep: a.sleep, routine: a.routine, bestTime: a.bestTime },
    pet: { ...base.pet, name: a.petName.trim() || 'Lumbi', fur: a.fur, trait: a.trait, gender: a.petGender, body: bodyStart, grams, startGrams: grams, lastWeighIn: today, weighIns: [{ date: today, grams }] },
    body: {
      ...base.body,
      tracking,
      consentAt: tracking ? new Date().toISOString() : null,
      heightCm: tracking ? a.heightCm : null,
      logs: tracking && a.weightKg ? [{ date: today, kg: a.weightKg }] : [],
      baselineKg: kg,
      goalKg,
    },
    tasks,
    days: { ...base.days, [today]: { ...dayOf(base, today), mood: a.feeling } },
    premium: state.premium,
    welcomed: today,
  });
}

// ---------- Tarefas ----------

export function isDue(t: Task, key: string): boolean {
  if (t.start && key < t.start) return false;
  if (t.end && key > t.end) return false;
  if (t.freq.kind === 'diaria') return true;
  if (t.freq.kind === 'hoje') return t.freq.date === key;
  return t.freq.days.includes(new Date(`${key}T12:00:00`).getDay());
}

/** Tarefas de hoje. No modo dia difícil, só ficam as leves (e as já feitas). */
export function todayTasks(s: State, key = todayKey()): Task[] {
  const d = dayOf(s, key);
  const now = Date.now();
  return s.tasks.filter(
    (t) => isDue(t, key) && (d.battery !== 1 || t.energy === 1 || t.id in d.done) && (t.id in d.done || (!d.skipped?.includes(t.id) && !((d.snoozed?.[t.id] ?? 0) > now))),
  );
}

/** Pular a missão hoje: sai da lista do dia, sem prêmio e sem quebrar nada. */
export function skipTask(id: string) {
  const key = todayKey();
  const d = dayOf(state, key);
  if (id in d.done || d.skipped?.includes(id)) return;
  commit(withDay(state, key, { ...d, skipped: [...(d.skipped ?? []), id] }));
}

/** Dia leve: guarda por hoje as missões que não são leves (sem prêmio e sem quebrar nada). Devolve quais guardou. */
export function lightDay(): string[] {
  const ids = todayTasks(state).filter((t) => t.energy > 1 && !(t.id in dayOf(state).done)).map((t) => t.id);
  ids.forEach(skipTask);
  return ids;
}
export function undoLightDay(ids: string[]) {
  const key = todayKey();
  const d = dayOf(state, key);
  commit(withDay(state, key, { ...d, skipped: (d.skipped ?? []).filter((id) => !ids.includes(id)) }));
}

/** Adiar a missão: some da lista e volta depois de `ms` (no mesmo dia). */
export function snoozeTask(id: string, ms: number) {
  const key = todayKey();
  const d = dayOf(state, key);
  commit(withDay(state, key, { ...d, snoozed: { ...(d.snoozed ?? {}), [id]: Date.now() + ms } }));
}

/** Calorias que esta tarefa conta na jornada (0 para menores: sem contagem de calorias). */
export function kcalOf(s: State, task: Task): number {
  if (!weightOn(s)) return 0;
  return taskKcal({ ...libById(task.id), ...stripUndefined(task) }, s.journey.dir, personKg(s));
}

const stripUndefined = <T extends object>(o: T): Partial<T> => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;

export interface ToggleResult {
  reward: number;
  kcal: number;
  /** Primeira atividade do dia: a ofensiva subiu. */
  streak: number | null;
}

export function toggleTask(id: string): ToggleResult | null {
  const key = todayKey();
  const d = dayOf(state, key);
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return null;
  if (id in d.done) {
    const done = { ...d.done };
    delete done[id];
    const kcal = { ...(d.kcal ?? {}) };
    delete kcal[id];
    commit(revoke(withDay(state, key, { ...d, done, kcal }), `tarefa:${key}:${id}`));
    return null;
  }
  const kcal = kcalOf(state, task);
  let next = withDay(state, key, { ...d, done: { ...d.done, [id]: task.cat }, kcal: kcal > 0 ? { ...(d.kcal ?? {}), [id]: kcal } : d.kcal });
  next = grant(next, { kind: 'tarefa', id, energy: task.energy, cat: task.cat, date: key });
  const got = next.game.paid[`tarefa:${key}:${id}`]?.coins ?? 0;
  // Durante uma aventura, cada atividade traz o Lumbi 5 minutos mais cedo.
  if (next.adventure) next = { ...next, adventure: { ...next.adventure, endsAt: next.adventure.endsAt - 5 * 60_000 } };
  // Na viagem do dia, cada missão traz ele 15 minutos mais cedo.
  if (next.trek) next = { ...next, trek: { ...next.trek, endsAt: next.trek.endsAt - TREK.perTaskMin * 60_000 } };
  const firstToday = Object.keys(d.done).length === 0;
  // Um dia de cuidado revela uma curiosidade nova sobre o Lumbi.
  if (firstToday && next.pet.facts.length < FACTS.length) {
    const fact = FACTS.find((_, i) => !next.pet.facts.includes(String(i)));
    if (fact) next = { ...next, pet: { ...next.pet, facts: [...next.pet.facts, String(FACTS.indexOf(fact))] } };
  }
  next = { ...next, pet: { ...next.pet, stats: { ...next.pet.stats, felicidade: clamp(next.pet.stats.felicidade + 4, 0, 100) } } };
  // Missão rápida "complete uma meta": fica pronta para pegar neste turno (o prêmio é à parte da missão).
  next = { ...next, quickMetaAt: `${key}:${quickSlot()}` };
  const streak = firstToday ? streakOf(next.days, key, next.createdAt).count : null;
  // A cada 7 dias seguidos, ganha um martelinho (guarda até 3).
  let hammer = false;
  if (streak && streak % 7 === 0 && hammersOf(next) < HAMMER_MAX) {
    next = { ...next, hammers: hammersOf(next) + 1 };
    hammer = true;
  }
  commit(next);
  if (streak) setTimeout(() => celebrate({ type: 'streak', count: streak, hammer }), 0);
  return { reward: got, kcal, streak };
}

export interface TaskInput {
  title: string;
  emoji: string;
  cat: Category;
  freq: Freq;
  energy: 1 | 2 | 3;
  start?: string;
  end?: string;
  at?: string;
  remind?: boolean;
  part?: DayPart;
}

/** Tira os campos vazios do calendário (para não guardar chaves sem valor). */
function calFields(input: Partial<TaskInput>) {
  const out: Partial<Pick<Task, 'start' | 'end' | 'at' | 'remind' | 'part'>> = {};
  if (input.start) out.start = input.start;
  if (input.end && (!input.start || input.end >= input.start)) out.end = input.end;
  if (input.at && /^\d{2}:\d{2}$/.test(input.at)) out.at = input.at;
  if (input.remind && out.at) out.remind = true;
  if (input.part) out.part = input.part;
  else if (out.at) out.part = partOfTime(out.at);
  return out;
}
export const partOfTime = (at: string): DayPart => (at < '12:00' ? 'manha' : at < '18:00' ? 'tarde' : 'noite');

export function addTask(input: TaskInput): string | undefined {
  const title = input.title.trim();
  if (!title) return;
  const task: Task = { id: `t${uid()}`, title, emoji: input.emoji, cat: input.cat, freq: input.freq, energy: input.energy, reward: rewardFor(input.energy), createdAt: todayKey(), ...calFields(input) };
  commit({ ...state, tasks: [...state.tasks, task] });
  return task.id;
}

/** Adiciona várias tarefas da biblioteca de uma vez (as que já existem ficam como estão). Devolve quantas entraram. */
export function addRoutine(libIds: string[]): number {
  let n = 0;
  for (const id of libIds) {
    if (state.tasks.some((t) => t.id === id)) continue;
    const t = libTask(id, todayKey());
    if (!t) continue;
    commit({ ...state, tasks: [...state.tasks, t] });
    n++;
  }
  return n;
}

/** Cria uma missão planejada: as tarefas (da biblioteca ou escritas pela pessoa) entram na lista e ficam agrupadas. */
export function createPlan(name: string, area: string, entries: { lib?: string; title?: string; emoji?: string }[]): QuestPlan | null {
  const clean = name.trim().slice(0, 40);
  if (!clean || !entries.length) return null;
  const ids: string[] = [];
  for (const e of entries.slice(0, PLAN_MAX)) {
    if (e.lib) {
      addLibraryTask(e.lib);
      if (state.tasks.some((t) => t.id === e.lib)) ids.push(e.lib);
    } else if (e.title?.trim()) {
      const id = addTask({ title: e.title.trim().slice(0, 60), emoji: e.emoji ?? '⭐', cat: 'autocuidado', freq: { kind: 'diaria' }, energy: 2 });
      if (id) ids.push(id);
    }
  }
  if (!ids.length) return null;
  const plan: QuestPlan = { id: `pl${uid()}`, name: clean, area, tasks: [...new Set(ids)], createdAt: todayKey() };
  commit({ ...state, plans: [plan, ...(state.plans ?? [])].slice(0, 20) });
  return plan;
}

export function removePlan(id: string) {
  commit({ ...state, plans: (state.plans ?? []).filter((p) => p.id !== id) });
}

export const PLAN_MAX = 50;

/** Guarda as áreas escolhidas (sem mexer nas missões). */
export function setLifeAreas(list: LifeArea[]) {
  commit({ ...state, profile: { ...state.profile, lifeAreas: [...new Set(list)] } });
}

/** Adiciona uma área inteira (as missões dela que ainda não existem) e guarda a escolha no perfil. */
export function addLifeArea(area: LifeArea): number {
  const today = todayKey();
  const fresh = LIFE_AREAS[area].tasks.filter((id) => !state.tasks.some((t) => t.id === id)).map((id) => libTask(id, today)).filter(Boolean) as Task[];
  const areas = [...new Set([...(state.profile.lifeAreas ?? []), area])];
  commit({ ...state, tasks: [...state.tasks, ...fresh], profile: { ...state.profile, lifeAreas: areas } });
  return fresh.length;
}

/** Tarefas de um dia qualquer do calendário (sem o filtro do dia difícil). */
export function tasksOn(s: State, key: string): Task[] {
  return s.tasks.filter((t) => isDue(t, key));
}

export function addLibraryTask(libId: string) {
  if (state.tasks.some((t) => t.id === libId)) return;
  const t = libTask(libId, todayKey());
  if (t) commit({ ...state, tasks: [...state.tasks, t] });
}

export function updateTask(id: string, patch: Partial<TaskInput>) {
  commit({
    ...state,
    tasks: state.tasks.map((t) => {
      if (t.id !== id) return t;
      const { start, end, at, remind, part, ...rest } = t;
      const cal = calFields({ start, end, at, remind, part, ...patch });
      const { start: _s, end: _e, at: _a, remind: _r, part: _p, ...plain } = patch;
      void _s, void _e, void _a, void _r, void _p, void start, void end, void at, void remind, void part;
      return { ...rest, ...plain, ...cal, title: (patch.title ?? t.title).trim() || t.title, reward: rewardFor(patch.energy ?? t.energy) };
    }),
  });
}

/** Muda a missão de lugar na lista: vai para antes (subindo) ou depois (descendo) da missão `toId`. */
export function moveTask(id: string, toId: string) {
  const from = state.tasks.findIndex((t) => t.id === id);
  const to = state.tasks.findIndex((t) => t.id === toId);
  if (from < 0 || to < 0 || from === to) return;
  const list = [...state.tasks];
  const [t] = list.splice(from, 1);
  list.splice(list.findIndex((x) => x.id === toId) + (from < to ? 1 : 0), 0, t);
  commit({ ...state, tasks: list });
}

export function deleteTask(id: string) {
  commit({ ...state, tasks: state.tasks.filter((t) => t.id !== id) });
}

export function setBattery(b: Battery) {
  const key = todayKey();
  commit(withDay(state, key, { ...dayOf(state, key), battery: b }));
}

/** Marca hoje como dia de descanso (protege a ofensiva; não tira nada). */
export function setRest(rest: boolean) {
  const key = todayKey();
  commit(withDay(state, key, { ...dayOf(state, key), rest }));
}

// ---------- Humor, diário e pote ----------

export function setMood(m: Mood, key = todayKey()) {
  const next = withDay(state, key, { ...dayOf(state, key), mood: m });
  commit(key === todayKey() ? grant(next, { kind: 'humor', date: key }) : next);
}

export function setEmotions(emotions: string[], key = todayKey()) {
  commit(withDay(state, key, { ...dayOf(state, key), emotions }));
}

/** O Lumbi já falou a lembrança de hoje (não repete no dia). */
export function seeMemory(id: string, day = todayKey()) {
  commit({ ...state, memo: { day, id } });
}

/** O Lumbi fez uma pergunta da conversa hoje (não repete a mesma no dia). */
export function talkAsked(id: string, day = todayKey()) {
  const t = state.talk ?? {};
  const asked = t.day === day ? t.asked ?? [] : [];
  if (asked.includes(id)) return;
  commit({ ...state, talk: { ...t, day, asked: [...asked, id] } });
}

/** O Lumbi guarda algo que a pessoa contou de si (comida favorita, música…) para lembrar nos outros dias. */
export function rememberFact(key: string, text: string, day = todayKey()) {
  const clean = text.replace(/\s+/g, ' ').trim().slice(0, 80);
  if (!clean) return;
  const t = state.talk ?? {};
  commit({ ...state, talk: { ...t, facts: { ...(t.facts ?? {}), [key]: { text: clean, date: day } } } });
}

/** A retrospectiva de um mês (AAAA-MM) já foi vista. */
export function seeRecap(month: string) {
  if (state.recapSeen && state.recapSeen >= month) return;
  commit({ ...state, recapSeen: month });
}

export function addJournal(text: string, prompt?: string) {
  const clean = text.trim();
  if (!clean) return;
  const next = logEventIn({ ...state, journal: [...state.journal, { id: uid(), date: todayKey(), text: clean, prompt }] }, 'diario');
  commit(grant(next, { kind: 'diario', date: todayKey() }));
}

// ---------- Missões rápidas (renovam a cada 8 horas) ----------

/** Turno de agora: 0 (madrugada até 8h), 1 (8h às 16h) ou 2 (16h à meia-noite). */
export const quickSlot = (d = new Date()) => Math.floor(d.getHours() / 8);
/** Quanto falta para as missões rápidas renovarem (ms). */
export function quickResetIn(d = new Date()): number {
  const next = new Date(d);
  next.setHours((quickSlot(d) + 1) * 8, 0, 0, 0);
  return next.getTime() - d.getTime();
}
export const quickDone = (s: State, id: QuickId, key = todayKey(), slot = quickSlot()) => !!s.game.paid[`rapida:${key}:${slot}:${id}`];

/** Nomeie sua emoção: guarda as emoções de hoje e paga a missão rápida do turno. */
export function quickEmotion(emotions: string[]): number {
  if (!emotions.length) return 0;
  const key = todayKey();
  const ref = `rapida:${key}:${quickSlot()}:emocao`;
  const already = !!state.game.paid[ref];
  const day = dayOf(state, key);
  const merged = [...new Set([...(day.emotions ?? []), ...emotions])];
  const next = grant(withDay(state, key, { ...day, emotions: merged }), { kind: 'rapida', id: 'emocao', slot: quickSlot(), coins: 4, date: key });
  commit(next);
  return already ? 0 : next.game.paid[ref]?.coins ?? 0;
}

/** "Complete uma meta" pronta para pegar (fez uma missão neste turno e ainda não pegou). */
export const quickMetaReady = (s: State, key = todayKey(), slot = quickSlot()) => s.quickMetaAt === `${key}:${slot}` && !quickDone(s, 'meta', key, slot);
export function claimQuickMeta(): number {
  const key = todayKey();
  if (!quickMetaReady(state, key)) return 0;
  const next = grant(state, { kind: 'rapida', id: 'meta', slot: quickSlot(), coins: 4, date: key });
  commit(next);
  return next.game.paid[`rapida:${key}:${quickSlot()}:meta`]?.coins ?? 0;
}

/** Escreva uma reflexão: vai para o diário; reflexão mais longa vale mais lumis. */
export function quickReflection(text: string, prompt?: string): number {
  const clean = text.trim();
  if (clean.length < 10) return 0;
  const key = todayKey();
  const ref = `rapida:${key}:${quickSlot()}:reflexao`;
  const already = !!state.game.paid[ref];
  let next = logEventIn({ ...state, journal: [...state.journal, { id: uid(), date: key, text: clean, prompt }] }, 'diario');
  next = grant(next, { kind: 'diario', date: key });
  next = grant(next, { kind: 'rapida', id: 'reflexao', slot: quickSlot(), coins: reflectionCoins(clean.length), date: key });
  commit(next);
  return already ? 0 : next.game.paid[ref]?.coins ?? 0;
}

// ---------- Martelinho (conserta a ofensiva) ----------

/** Todo mundo começa com 1 martelinho. */
export const hammersOf = (s: State) => s.hammers ?? 1;
export const streakRepair = (s: State, today = todayKey()): RepairPlan | null => repairPlan(s.days, today, s.createdAt);

/** Quantas vezes a Vendinha já girou hoje. */
export function spinsToday(s: State = state): number {
  return s.shopSpin?.day === todayKey() ? s.shopSpin.n : 0;
}

/** Gira a Vendinha: aparece outra coleção (roupas, móveis e um quarto). O 1º giro do dia é grátis. */
export function spinShop(): 'ok' | 'sem-sementes' | 'max' {
  const day = todayKey();
  const n = spinsToday();
  if (n >= SPIN_MAX) return 'max';
  const price = spinPrice(n);
  if (state.coins < price) return 'sem-sementes';
  const base = price ? spend(state, price, `Girou a Vendinha (${n + 1}º giro)`, `giro:${day}:${n}`) : state;
  commit({ ...base, shopSpin: { day, n: n + 1 } });
  return 'ok';
}

export function buyHammer(): 'ok' | 'sem-sementes' | 'cheio' {
  if (hammersOf(state) >= HAMMER_MAX) return 'cheio';
  if (state.coins < HAMMER_PRICE) return 'sem-sementes';
  const next = spend(state, HAMMER_PRICE, 'Martelinho', `martelinho:${Date.now()}`);
  commit({ ...next, hammers: hammersOf(state) + 1 });
  return 'ok';
}

/** Usa os martelinhos para consertar os dias que quebraram a ofensiva. */
export function applyHammers(): RepairPlan | 'sem-martelinho' | null {
  const plan = streakRepair(state);
  if (!plan) return null;
  if (hammersOf(state) < plan.fix.length) return 'sem-martelinho';
  let next: State = { ...state, hammers: hammersOf(state) - plan.fix.length };
  for (const k of plan.fix) next = withDay(next, k, { ...dayOf(next, k), repaired: true });
  commit(next);
  return plan;
}

// ---------- Lumbi+: mesada semanal e martelinho do mês ----------

export { PLUS_WEEKLY };
/** Semana de agora (segunda-feira), chave da mesada. */
export const plusWeek = (today = todayKey()) => weekStart(today);
export const plusWeeklyClaimed = (s: State, today = todayKey()) => !!s.game.paid[`plus:${plusWeek(today)}`];

/**
 * Pega a mesada da semana (500 lumis) e, uma vez por mês, um martelinho grátis.
 * O servidor confere se o Plus está ativo e se a semana ainda não foi paga.
 */
export function claimPlusWeekly(): { coins: number; hammer: boolean } | null {
  if (!isPremium(state) || plusWeeklyClaimed(state)) return null;
  let next = grant(state, { kind: 'plus', week: plusWeek() });
  const month = todayKey().slice(0, 7);
  const hammer = next.plusHammerMonth !== month && hammersOf(next) < HAMMER_MAX;
  if (hammer) next = { ...next, hammers: hammersOf(next) + 1, plusHammerMonth: month };
  commit(next);
  return { coins: next.game.paid[`plus:${plusWeek()}`]?.coins ?? PLUS_WEEKLY, hammer };
}

// ---------- Prêmio por amigo (cada amigo novo vale mais) ----------

export const friendRewardClaimed = (s: State, n: number) => !!s.game.paid[`amigo:${n}`];
/** Pega o prêmio do n-ésimo amigo (o servidor confere quantas amizades a pessoa tem). */
export function claimFriendReward(n: number, friends: number): number {
  if (n < 1 || n > FRIEND_LADDER.length || friends < n || friendRewardClaimed(state, n)) return 0;
  const next = grant(state, { kind: 'amigo', n });
  commit(next);
  return next.game.paid[`amigo:${n}`]?.coins ?? 0;
}

export function deleteJournal(id: string) {
  commit({ ...state, journal: state.journal.filter((j) => j.id !== id) });
}

export function addJar(text: string) {
  const clean = text.trim();
  if (!clean) return;
  commit(grant(logEventIn({ ...state, jar: [...state.jar, { id: uid(), text: clean, date: todayKey() }] }, 'pote'), { kind: 'pote', date: todayKey() }));
}

export function deleteJar(id: string) {
  commit({ ...state, jar: state.jar.filter((j) => j.id !== id) });
}

// ---------- Cuidados com o Lumbi ----------

const CARE_EFFECT: Partial<Record<CareId, Partial<Record<keyof State['pet']['stats'], number>>>> = {
  carinho: { felicidade: 10 },
  brincar: { felicidade: 15, energia: -10 },
  escovar: { limpeza: 15, felicidade: 4 },
  banho: { limpeza: 100, felicidade: 6 },
  conversar: { felicidade: 8 },
  foto: { felicidade: 3 },
};

function applyCare(s: State, kind: CareId, effect: Partial<Record<keyof State['pet']['stats'], number>>): State {
  const st = { ...s.pet.stats };
  for (const [k, v] of Object.entries(effect) as [keyof typeof st, number][]) st[k] = clamp(st[k] + v, 0, 100);
  const key = todayKey();
  const d = dayOf(s, key);
  const first = !d.care.includes(kind);
  let next = withDay({ ...s, pet: { ...s.pet, stats: st } }, key, { ...d, care: first ? [...d.care, kind] : d.care });
  if (first) next = grant(next, { kind: 'cuidado', care: kind, date: key });
  return next;
}

export function care(kind: Exclude<CareId, 'comida' | 'dormir'>) {
  if (state.pet.sleeping && kind !== 'conversar') return;
  commit(applyCare(decayStats(state), kind, CARE_EFFECT[kind] ?? {}));
}

export function feed(foodId: string): boolean {
  const item = itemById(foodId);
  if (!item?.food || !owned(state, foodId) || state.pet.sleeping) return false;
  const s = { ...decayStats(state), inventory: { ...state.inventory, [foodId]: state.inventory[foodId] - 1 } };
  commit(applyCare(s, 'comida', item.food));
  return true;
}

/** Carinho na área de Interações: cada toque rende 1 coração, até este tanto por dia. */
export const HEART_TAP_CAP = 40;
/** Corações que um petisco rende (os mais gostosos valem mais). */
export const heartsOf = (foodId: string) => Math.max(1, Math.round((itemById(foodId)?.food?.felicidade ?? 4) / 5));

/** Soma corações do carinho (toque, com limite diário) ou do petisco. Devolve quantos entraram. */
export function addHearts(n: number, from: 'toque' | 'petisco'): number {
  const key = todayKey();
  const today = state.pet.heartsDay?.date === key ? state.pet.heartsDay.n : 0;
  const add = from === 'toque' ? Math.max(0, Math.min(n, HEART_TAP_CAP - today)) : Math.max(0, n);
  if (!add) return 0;
  commit({ ...state, pet: { ...state.pet, hearts: (state.pet.hearts ?? 0) + add, heartsDay: from === 'toque' ? { date: key, n: today + add } : state.pet.heartsDay } });
  return add;
}

export function toggleSleep() {
  const s = decayStats(state);
  const sleeping = !s.pet.sleeping;
  commit(sleeping ? applyCare({ ...s, pet: { ...s.pet, sleeping } }, 'dormir', {}) : { ...s, pet: { ...s.pet, sleeping } });
}

export function cook(result: string): boolean {
  const recipe = RECIPES.find((r) => r.result === result);
  if (!recipe || !recipe.needs.every((id) => owned(state, id))) return false;
  const inventory = { ...state.inventory };
  for (const id of recipe.needs) inventory[id] -= 1;
  inventory[result] = (inventory[result] ?? 0) + 1;
  commit({ ...state, inventory });
  return true;
}

export function takePhoto(caption: string, scene: string, mood: PetMood = 'animado'): Photo {
  const photo: Photo = { id: uid(), date: todayKey(), caption: caption.trim(), scene, snap: { fur: state.pet.fur, grams: state.pet.grams, phase: state.pet.phase, outfit: state.pet.outfit, mood } };
  commit(applyCare({ ...state, photos: [photo, ...state.photos].slice(0, 60) }, 'foto', CARE_EFFECT.foto ?? {}));
  return photo;
}

export function deletePhoto(id: string) {
  commit({ ...state, photos: state.photos.filter((p) => p.id !== id) });
}

// ---------- Loja, guarda-roupa e casa ----------

export type BuyResult = 'ok' | 'sem-sementes' | 'plus' | 'nivel' | 'ja-tem';

export function canBuy(s: State, itemId: string): BuyResult {
  const item = itemById(itemId);
  if (!item || item.souvenir) return 'ja-tem';
  if (item.kind !== 'comida' && owned(s, itemId)) return 'ja-tem';
  if (item.plus && !isPremium(s)) return 'plus';
  if ((item.level ?? 1) > levelOf(s.xp)) return 'nivel';
  if (s.coins < item.price) return 'sem-sementes';
  return 'ok';
}

export function buy(itemId: string): BuyResult {
  const res = canBuy(state, itemId);
  if (res !== 'ok') return res;
  const item = itemById(itemId)!;
  let next: State = { ...gainItems(spend(state, item.price, `Comprou: ${item.name}`, `loja:${itemId}:${Date.now()}`, itemId), [itemId], 'loja', { stack: true }), wishlist: state.wishlist.filter((w) => w !== itemId) };
  if (WEARABLE_KINDS.includes(item.kind)) next = { ...next, pet: { ...next.pet, outfit: { ...next.pet.outfit, [item.kind]: itemId } } };
  if (item.kind === 'parede') next = { ...next, house: { ...next.house, wallpaper: itemId } };
  if (item.kind === 'piso') next = { ...next, house: { ...next.house, floor: itemId } };
  commit(next);
  return 'ok';
}

/** Preço de um look: só as peças que faltam, com 20% de desconto. */
export function lookPrice(s: State, lookId: string): { price: number; missing: string[]; plus: boolean; level: number } {
  const look = LOOKS.find((l) => l.id === lookId);
  const items = (look?.items ?? []).map((id) => itemById(id)!).filter(Boolean);
  const missing = items.filter((i) => !owned(s, i.id));
  return {
    price: Math.round(missing.reduce((n, i) => n + i.price, 0) * 0.8),
    missing: missing.map((i) => i.id),
    plus: items.some((i) => i.plus),
    level: Math.max(1, ...items.map((i) => i.level ?? 1)),
  };
}

/** Compra o look inteiro (só o que falta) e já veste tudo. */
export function buyLook(lookId: string): BuyResult {
  const look = LOOKS.find((l) => l.id === lookId);
  if (!look) return 'ja-tem';
  const lp = lookPrice(state, lookId);
  if (lp.plus && !isPremium(state)) return 'plus';
  if (lp.level > levelOf(state.xp)) return 'nivel';
  if (state.coins < lp.price) return 'sem-sementes';
  const { inventory, itemMeta } = gainItems(state, lp.missing, 'loja');
  const outfit = { ...state.pet.outfit };
  for (const id of look.items) {
    const it = itemById(id);
    if (it) outfit[it.kind as WearSlot] = id;
  }
  commit({ ...spend(state, lp.price, `Comprou o look ${look.name}`, `look:${lookId}:${Date.now()}`), inventory, itemMeta, pet: { ...state.pet, outfit }, wishlist: state.wishlist.filter((w) => !look.items.includes(w)) });
  return 'ok';
}

export function buyStyle(styleId: string): BuyResult {
  const style = STYLES.find((st) => st.id === styleId);
  if (!style) return 'ja-tem';
  if (style.plus && !isPremium(state)) return 'plus';
  const price = stylePrice(style, (id) => owned(state, id));
  if (state.coins < price) return 'sem-sementes';
  const { inventory, itemMeta } = gainItems(state, styleIds(style), 'loja');
  const items = style.items.map((it, i) => ({ uid: uid(), itemId: it.itemId, x: it.x, y: it.y, z: i + 1, flip: it.flip }));
  const next = { ...spend(state, price, `Comprou o estilo ${style.name}`, `estilo:${styleId}:${Date.now()}`), inventory, itemMeta, house: { wallpaper: style.wallpaper, floor: style.floor, items } };
  // coleção temática: ele já veste a roupinha do tema
  if (style.outfit) next.pet = { ...next.pet, outfit: { ...next.pet.outfit, roupa: style.outfit.roupa, ...(style.outfit.chapeu ? { chapeu: style.outfit.chapeu } : {}) } };
  commit(next);
  return 'ok';
}

export function toggleWish(itemId: string) {
  const has = state.wishlist.includes(itemId);
  commit({ ...state, wishlist: has ? state.wishlist.filter((w) => w !== itemId) : [...state.wishlist, itemId] });
}

/** Presente do dia: lumis sempre e, em alguns dias, uma comidinha junto. Uma vez por dia. */
export function claimDailyGift(): { coins: number; food?: string } | null {
  const today = todayKey();
  if (state.lastGift === today) return null;
  const h = hashStr(`${state.seed}:${today}`);
  const foods = ['morango', 'milho', 'cenoura', 'maca', 'banana'];
  const food = h % 10 < 4 ? foods[h % foods.length] : undefined;
  const [min, max] = gameCfg().extra.gift;
  const coins = min + (Math.floor(h / 10) % (max - min + 1));
  const next = grant({ ...state, lastGift: today }, { kind: 'presente', coins, date: today });
  commit(food ? { ...next, inventory: { ...next.inventory, [food]: (next.inventory[food] ?? 0) + 1 } } : next);
  return { coins, food };
}

// ---------- Pets companheiros ----------

/** Choca o ovo (só depois dos dias de cuidado). O primeiro pet já vem andar junto com o Lumbi. */
export function hatchCompanion(id: string): boolean {
  const c = state.companions;
  const g = c?.got[id];
  if (!c || !g || g.hatched || !companionById(id) || eggWarmth(state.days, g.at) < HATCH_DAYS) return false;
  commit({ ...state, companions: { got: { ...c.got, [id]: { ...g, hatched: todayKey() } }, active: c.active ?? id } });
  return true;
}

/** Escolhe quem anda junto com o Lumbi (ou ninguém). */
export function setCompanion(id: string | null) {
  const c = state.companions;
  if (!c || (id && !c.got[id]?.hatched)) return;
  commit({ ...state, companions: { ...c, active: id } });
}

/** Recebe um presente de um amigo (item já validado pelo servidor ou pela página). */
export function receiveGift(itemId: string) {
  if (!itemById(itemId)) return;
  commit(gainItems(state, [itemId], 'presente', { stack: true }));
}

/** Recompensa de evento (validada pelo servidor). */
export function addCoins(n: number, eventId = `evento-${Date.now()}`) {
  if (n > 0) commit(grant(state, { kind: 'evento', id: eventId, coins: n }));
}

/** Paga um presente para um amigo (desconta os lumis). */
export function payGift(itemId: string): boolean {
  const item = itemById(itemId);
  if (!item || item.souvenir || state.coins < item.price) return false;
  commit(spend(state, item.price, `Presente: ${item.name}`, `presente-amigo:${itemId}:${Date.now()}`, itemId));
  return true;
}

export function wear(itemId: string) {
  const item = itemById(itemId);
  if (!item || !owned(state, itemId) || !WEARABLE_KINDS.includes(item.kind)) return;
  commit({ ...state, pet: { ...state.pet, outfit: { ...state.pet.outfit, [item.kind]: itemId } } });
}

/** Veste um look inteiro de uma vez (Provador). Só entram as peças que já são da pessoa. */
export function setOutfit(o: Outfit) {
  const next = { ...state.pet.outfit };
  for (const slot of WEARABLE_KINDS as WearSlot[]) {
    const id = o[slot] ?? null;
    if (id === null || (owned(state, id) && itemById(id)?.kind === slot)) next[slot] = id;
  }
  commit({ ...state, pet: { ...state.pet, outfit: next } });
}

/** Guarda o look de agora em "Meus looks" (até 8; o mais novo primeiro). */
export function saveMyLook(name: string, o: Outfit) {
  const list = [{ id: uid(), name: name.trim() || 'Meu look', outfit: o }, ...(state.myLooks ?? [])].slice(0, 8);
  commit({ ...state, myLooks: list });
}

export function deleteMyLook(id: string) {
  commit({ ...state, myLooks: (state.myLooks ?? []).filter((l) => l.id !== id) });
}

export function unwear(slot: WearSlot) {
  commit({ ...state, pet: { ...state.pet, outfit: { ...state.pet.outfit, [slot]: null } as Outfit } });
}

// ---------- Conjuntos de casa (Bolsa → Casa → Conjuntos) ----------

export interface HouseSet {
  id: string;
  name: string;
  house: State['house'];
  /** De onde veio: casa de uma arena ou coleção comprada na loja. */
  from: 'arena' | 'colecao';
}

/** Conjuntos que a pessoa pode usar: as casas das arenas já abertas e as coleções que ela comprou inteiras. */
export function houseSets(s: State): HouseSet[] {
  const out: HouseSet[] = [];
  const top = currentArena(s);
  for (const a of gameCfg().arenas) if (a.n <= top) out.push({ id: `arena-${a.n}`, name: a.name, house: arenaHouse(a.n), from: 'arena' });
  for (const st of STYLES) {
    if (st.items.some((it) => isOldFurniture(it.itemId)) || !styleIds(st).every((id) => owned(s, id))) continue;
    out.push({ id: st.id, name: st.name, house: { wallpaper: st.wallpaper, floor: st.floor, items: st.items.map((it, i) => ({ uid: `${st.id}-${i}`, itemId: it.itemId, x: it.x, y: it.y, z: i + 1, flip: it.flip })) }, from: 'colecao' });
  }
  return out;
}

/** O conjunto que está montado agora na casa (mesma parede, piso e móveis), se houver. */
export function currentSet(s: State): string | null {
  const key = (h: State['house']) => `${h.wallpaper}|${h.floor}|${h.items.map((i) => i.itemId).sort().join(',')}`;
  const now = key(s.house);
  return houseSets(s).find((st) => key(st.house) === now)?.id ?? null;
}

/** Monta um conjunto na casa de agora (os móveis de antes voltam para a Bolsa). Só entra o que é da pessoa. */
export function applySet(id: string): boolean {
  const set = houseSets(state).find((st) => st.id === id);
  if (!set) return false;
  const left: Record<string, number> = { ...state.inventory };
  const items = set.house.items
    .filter((it) => (left[it.itemId] ?? 0) > 0 && (left[it.itemId] = (left[it.itemId] ?? 0) - 1) >= 0)
    .map((it, i) => ({ ...it, uid: uid(), z: i + 1 }));
  const wallpaper = owned(state, set.house.wallpaper) ? set.house.wallpaper : state.house.wallpaper;
  const floor = owned(state, set.house.floor) ? set.house.floor : state.house.floor;
  commit({ ...state, house: { ...state.house, wallpaper, floor, items } });
  return true;
}

/** Tira o conjunto: a casa fica vazia, com parede e piso simples (tudo volta para a Bolsa). */
export function clearSet() {
  const base = arenaHouse(1);
  commit({ ...state, house: { ...state.house, wallpaper: owned(state, base.wallpaper) ? base.wallpaper : state.house.wallpaper, floor: owned(state, base.floor) ? base.floor : state.house.floor, items: [] } });
}

export function setWallpaper(id: string) {
  if (owned(state, id)) commit({ ...state, house: { ...state.house, wallpaper: id } });
}

/** Marca ou desmarca um item como favorito na Bolsa. */
export function toggleFavorite(id: string): boolean {
  const list = state.favorites ?? [];
  const on = !list.includes(id);
  commit({ ...state, favorites: on ? [...list, id] : list.filter((x) => x !== id) });
  return on;
}

export function setFloor(id: string) {
  if (owned(state, id)) commit({ ...state, house: { ...state.house, floor: id } });
}

/**
 * Coloca um móvel na casa onde o Lumbi mora. Se todas as unidades já estão em outra casa (de outra arena),
 * o móvel se muda de lá para cá, em vez de não acontecer nada.
 */
export function placeItem(itemId: string): 'ok' | 'movido' | 'ja-esta' | 'sem-item' {
  const owned = state.inventory[itemId] ?? 0;
  if (owned <= 0) return 'sem-item';
  const here = state.house.items.filter((i) => i.itemId === itemId).length;
  const others = Object.entries(state.houses ?? {});
  const away = others.reduce((n, [, h]) => n + h.items.filter((i) => i.itemId === itemId).length, 0);
  let houses = state.houses;
  let res: 'ok' | 'movido' = 'ok';
  if (here + away >= owned) {
    if (!away) return 'ja-esta';
    // tira uma unidade da outra casa
    const [key, h] = others.find(([, h]) => h.items.some((i) => i.itemId === itemId))!;
    const idx = h.items.findIndex((i) => i.itemId === itemId);
    houses = { ...(state.houses ?? {}), [key]: { ...h, items: h.items.filter((_, j) => j !== idx) } };
    res = 'movido';
  }
  const z = Math.max(0, ...state.house.items.map((i) => i.z)) + 1;
  // Vai para o primeiro lugar livre perto do Lumbi, sem tapar a janela nem encostar em outro móvel.
  const { x, y, flip } = lugarLivre(state.house, itemById(itemId) ?? { id: itemId });
  commit({ ...state, houses, house: { ...state.house, items: [...state.house.items, { uid: uid(), itemId, x, y, z, ...(flip ? { flip } : {}) }] } });
  return res;
}

/** Compra (se ainda não tiver) e põe o móvel no lugar escolhido na prévia da Loja. Se todas as unidades já
 *  estão na casa, a primeira vai para o lugar novo. */
export function placeAt(itemId: string, x: number, y: number, flip = false): BuyResult {
  if (!owned(state, itemId)) {
    const r = buy(itemId);
    if (r !== 'ok') return r;
  }
  const spot = { x: clamp(x, 0, 100), y: clamp(y, 0, 100), ...(flip ? { flip: true } : { flip: undefined }) };
  const here = state.house.items.filter((i) => i.itemId === itemId);
  const n = state.inventory[itemId] ?? 0;
  if (here.length >= n && here.length) {
    commit({ ...state, house: { ...state.house, items: state.house.items.map((i) => (i.uid === here[0].uid ? { ...i, ...spot } : i)) } });
    return 'ok';
  }
  const z = Math.max(0, ...state.house.items.map((i) => i.z)) + 1;
  commit({ ...state, house: { ...state.house, items: [...state.house.items, { uid: uid(), itemId, z, ...spot }] } });
  return 'ok';
}

/** Viagem para a Lua: compra a casa lunar (5.000 lumis) e o Lumbi se muda para lá. */
export function buyMoon(): 'ok' | 'sem-sementes' | 'ja-tem' {
  if (state.moon) return 'ja-tem';
  if (state.coins < MOON_PRICE) return 'sem-sementes';
  let next = spend(state, MOON_PRICE, 'Viagem para a Lua', `lua:casa`);
  next = gainItems({ ...next, moon: true }, MOON_ITEMS.filter((id) => !next.inventory[id]), 'loja');
  commit(next);
  moveHome(MOON_N);
  return 'ok';
}

/** Volta da Lua para a casa da Terra onde ele morava (ou a arena mais alta). */
export function backToEarth(): boolean {
  if (homeArenaOf(state) !== MOON_N) return false;
  return moveHome(Math.min(state.earthHome ?? currentArena(state), currentArena(state)) || 1);
}

/** Arena atual (a mais alta já aberta). */
export const currentArena = (s: State) => arenaOf(Math.max(levelOf(s.xp), s.game.maxLevel), gameCfg()).n;
/** Arena onde o Lumbi mora. */
export const homeArenaOf = (s: State) => (s.homeArena === MOON_N && s.moon ? MOON_N : Math.min(s.homeArena ?? 1, currentArena(s)));
/** Casa de uma arena (a de agora ou uma guardada). */
export function houseOf(s: State, n: number) {
  return n === homeArenaOf(s) ? s.house : s.houses?.[n] ?? arenaHouse(n);
}

/** Muda a casa principal do Lumbi para outra arena já aberta (as casas antigas ficam guardadas). */
export function moveHome(n: number): boolean {
  if (n === MOON_N ? !state.moon : n < 1 || n > currentArena(state)) return false;
  const from = homeArenaOf(state);
  if (n === from) return true;
  const houses: Record<string, State['house']> = { ...(state.houses ?? {}), [from]: state.house };
  const house = houses[n] ?? arenaHouse(n);
  delete houses[n];
  commit({ ...state, homeArena: n, house, houses, earthHome: n === MOON_N && from !== MOON_N ? from : state.earthHome });
  return true;
}

/** Põe o móvel na casa (ou traz da outra casa) e devolve qual peça foi colocada, para a pessoa já arrastar para o lugar. */
export function placeForEdit(itemId: string): { res: ReturnType<typeof placeItem>; uid: string | null } {
  const before = new Set(state.house.items.map((i) => i.uid));
  const res = placeItem(itemId);
  const added = state.house.items.find((i) => i.itemId === itemId && !before.has(i.uid));
  return { res, uid: added?.uid ?? null };
}

/** Lugar escolhido para uma peça que já está na casa (e para que lado ela fica virada). */
export function setItemSpot(itemUid: string, x: number, y: number, flip = false) {
  commit({ ...state, house: { ...state.house, items: state.house.items.map((i) => (i.uid === itemUid ? { ...i, x: clamp(x, 0, 100), y: clamp(y, 0, 100), flip: flip || undefined } : i)) } });
}

/** Acende ou apaga uma luminária da casa. */
export function toggleLamp(itemUid: string) {
  commit({ ...state, house: { ...state.house, items: state.house.items.map((i) => (i.uid === itemUid ? { ...i, off: i.off ? undefined : true } : i)) } });
}

/** Acende ou apaga a luz do teto do cômodo. */
export function toggleCeiling() {
  commit({ ...state, house: { ...state.house, lightOff: state.house.lightOff ? undefined : true } });
}

export function bringFront(itemUid: string) {
  const z = Math.max(0, ...state.house.items.map((i) => i.z)) + 1;
  commit({ ...state, house: { ...state.house, items: state.house.items.map((i) => (i.uid === itemUid ? { ...i, z } : i)) } });
}

export function storeItem(itemUid: string) {
  commit({ ...state, house: { ...state.house, items: state.house.items.filter((i) => i.uid !== itemUid) } });
}

// ---------- Mundo e aventuras ----------

export function placeLocked(s: State, placeId: string): 'nivel' | 'plus' | null {
  const p = placeById(placeId);
  if (!p) return 'nivel';
  if (p.level > levelOf(s.xp)) return 'nivel';
  if (p.plus && !isPremium(s)) return 'plus';
  return null;
}

export function startAdventure(placeId: string, missionId: string): 'ok' | 'bloqueado' | 'cansado' | 'ocupado' | 'dormindo' {
  const s = decayStats(state);
  if (s.adventure) return 'ocupado';
  if (s.pet.sleeping) return 'dormindo';
  if (placeLocked(s, placeId)) return 'bloqueado';
  const mission = placeById(placeId)?.missions.find((m) => m.id === missionId);
  if (!mission) return 'bloqueado';
  if (s.pet.stats.energia < mission.energy) return 'cansado';
  const now = Date.now();
  commit({ ...s, adventure: { placeId, missionId, startedAt: now, endsAt: now + mission.minutes * 60_000 }, pet: { ...s.pet, stats: { ...s.pet.stats, energia: s.pet.stats.energia - mission.energy } } });
  return 'ok';
}

export interface AdventureResult {
  placeId: string;
  story: string;
  coins: number;
  /** Lumis do saquinho achado no caminho (0 = desta vez não). */
  bag: number;
  xp: number;
  find: string | null;
}

export function finishAdventure(now = Date.now()): AdventureResult | null {
  const adv = state.adventure;
  if (!adv || now < adv.endsAt) return null;
  const place = placeById(adv.placeId);
  const mission = place?.missions.find((m) => m.id === adv.missionId);
  if (!place || !mission) {
    commit({ ...state, adventure: null });
    return null;
  }
  // Achadinho: o primeiro que falta neste lugar; garantido na missão longa, 50% nas outras.
  const missing = place.finds.filter((f) => !state.finds.includes(f.id));
  const lucky = mission.minutes >= 120 || hashStr(`${state.seed}:${adv.startedAt}`) % 2 === 0;
  const find = missing.length && lucky ? missing[0].id : null;
  let next: State = {
    ...state,
    adventure: null,
    finds: find ? [...state.finds, find] : state.finds,
    placesDone: { ...state.placesDone, [place.id]: (state.placesDone[place.id] ?? 0) + 1 },
  };
  const advN = (dayOf(next, todayKey()).events ?? []).filter((e) => e === 'aventura').length + 1;
  next = logEventIn(grant(next, { kind: 'aventura', place: place.id, xp: mission.xp, coins: mission.coins, date: todayKey(), n: advN }), 'aventura');
  commit(next);
  return { placeId: place.id, story: mission.story, coins: mission.coins, bag: adventureBag(todayKey(), place.id, advN, gameCfg()), xp: mission.xp, find };
}

// ---------- Viagem do dia (o Lumbi sai andando e volta com um presente) ----------

export { TREK, SEASON_PLUS };
const doneToday = (s: State, today = todayKey()) => Object.keys(dayOf(s, today).done).length;
/** Pronto para viajar? Algumas missões feitas hoje, sem viagem hoje, acordado e em casa. */
/** A viagem sai quando a Meta do dia fica completa. */
export const trekNeeds = (s: State, today = todayKey()) => dayGoalOf(s, todayTasks(s, today).length);
export const trekReady = (s: State, today = todayKey()) => !s.trek && s.trekDay !== today && !s.adventure && !s.pet.sleeping && doneToday(s, today) >= trekNeeds(s, today);
/** Quantas missões faltam para a viagem de hoje (0 = pronto ou já foi). */
export const trekMissing = (s: State, today = todayKey()) => (s.trek || s.trekDay === today ? 0 : Math.max(0, trekNeeds(s, today) - doneToday(s, today)));

export function startTrek(now = Date.now()): boolean {
  if (!trekReady(state)) return false;
  const today = todayKey();
  commit({ ...state, trek: { startedAt: now, endsAt: now + TREK.hours * 3600_000, day: today }, trekDay: today });
  return true;
}

export interface TrekResult {
  /** Lumis da viagem e, nos dias de tesouro, os do tesouro (separados). */
  coins: number;
  treasure: number;
  xp: number;
  food: string;
  story: string;
  /** Lugar do cartão de lembrança (arena onde mora, ou "lua") e quantos a pessoa já tem dele. */
  place: string;
  cards: number;
  /** Qual historinha de escolha vem no cartão. */
  tale: number;
}

const TREK_FOODS = ['morango', 'milho', 'cenoura', 'maca', 'banana'];
const TREK_STORIES = [
  'achou uma trilha nova e voltou cheio de história pra contar',
  'fez um amigo no caminho e dividiu o lanche com ele',
  'subiu num lugar bem alto só para ver a vista',
  'aprendeu que ir devagar também é chegar',
  'encontrou uma flor diferente e ficou um tempão olhando',
  'descansou na sombra e ouviu os passarinhos',
  'seguiu uma borboleta e descobriu um cantinho secreto',
];
/** Historinhas de escolha do cartão de lembrança (as duas respostas são boas). */
export const TREK_TALES: { s: string; q: string; a: [string, string]; r: [string, string] }[] = [
  { s: 'Uma ponte de corda balança devagar. Do outro lado, um campo cheio de flores.', q: 'quer atravessar. Como?', a: ['Primeiro espiar com calma.', 'Ir de um pulinho!'], r: ['Espiar primeiro é se cuidar com carinho.', 'Pular é confiar no próprio instinto.'] },
  { s: 'No meio do caminho, uma poça enorme reflete o céu inteiro.', q: 'parou na frente dela. E agora?', a: ['Dar a volta devagar.', 'Pular dentro e rir!'], r: ['Dar a volta também é um jeito de chegar.', 'Às vezes brincar é o melhor descanso.'] },
  { s: 'Um bichinho pequeno parece perdido e olha em volta sem saber para onde ir.', q: 'quer ajudar. Como?', a: ['Ficar do lado em silêncio.', 'Perguntar se ele quer companhia.'], r: ['Estar perto já é uma ajuda enorme.', 'Perguntar é um jeito bonito de cuidar.'] },
  { s: 'A subida ficou longa e as perninhas começaram a cansar.', q: 'pensa no que fazer.', a: ['Sentar e descansar um pouco.', 'Ir mais devagar, sem parar.'], r: ['Descansar faz parte do caminho.', 'Devagar também é seguir em frente.'] },
  { s: 'Começou a chover fininho e apareceu uma folha grande do tamanho de um guarda-chuva.', q: 'olha para a chuva.', a: ['Se abrigar embaixo da folha.', 'Sentir a chuva no rosto.'], r: ['Se proteger é um carinho com você.', 'Sentir o momento também é viver.'] },
  { s: 'Duas trilhas se abrem: uma conhecida e uma que ninguém sabe onde vai dar.', q: 'precisa escolher.', a: ['A trilha conhecida.', 'A trilha nova.'], r: ['O que é familiar também acolhe.', 'Coragem é dar um passo no desconhecido.'] },
];

/** Lugar onde o Lumbi mora (arena ou Lua). */
export function homePlaceOf(s: State): string {
  const n = homeArenaOf(s);
  return n === MOON_N ? 'lua' : gameCfg().arenas.find((a) => a.n === n)?.id ?? 'casinha';
}

/** Destinos que a pessoa já tem: os das arenas liberadas, a Lua (se tem a casa lunar) e os comprados. */
export function destinationOwned(s: State, id: string): boolean {
  if (id === 'lua') return !!s.moon;
  if (owned(s, `destino:${id}`)) return true;
  const arena = gameCfg().arenas.find((a) => a.id === id);
  return !!arena && arena.n <= currentArena(s);
}

/** Lugar da viagem: o destino escolhido (se a pessoa tem), senão onde o Lumbi mora. */
export function trekPlaceOf(s: State): string {
  return s.trekDest && destById(s.trekDest) && destinationOwned(s, s.trekDest) ? s.trekDest : homePlaceOf(s);
}

export function chooseDestination(id: string): boolean {
  if (!destinationOwned(state, id)) return false;
  commit({ ...state, trekDest: id });
  return true;
}

/** Compra um destino com lumis (o servidor confere o preço e o Plus). */
export function buyDestination(id: string): BuyResult | 'plus' {
  const d = destById(id);
  if (!d || !d.price || id === 'lua') return 'ja-tem';
  if (destinationOwned(state, id)) return 'ja-tem';
  if (d.plus && !isPremium(state)) return 'plus';
  if (state.coins < d.price) return 'sem-sementes';
  commit({ ...spend(state, d.price, `Destino ${d.name}`, `destino:${id}`), inventory: { ...state.inventory, [`destino:${id}`]: 1 }, trekDest: id });
  return 'ok';
}

/** O Lumbi voltou: lumis, XP, uma comidinha, um cartão de lembrança e uma história. */
export function finishTrek(now = Date.now()): TrekResult | null {
  const t = state.trek;
  if (!t || now < t.endsAt) return null;
  const today = todayKey();
  const date = dayDiff(t.day, today) <= 1 ? t.day : today;
  const h = hashStr(`${state.seed}:viagem:${t.startedAt}`);
  const food = TREK_FOODS[Math.abs(h) % TREK_FOODS.length];
  const place = trekPlaceOf(state);
  const cards = (state.trekCards?.[place] ?? 0) + 1;
  let next: State = { ...state, trek: null, trekCards: { ...(state.trekCards ?? {}), [place]: cards }, inventory: { ...state.inventory, [food]: (state.inventory[food] ?? 0) + 1 } };
  next = logEventIn(logEventIn(grant(next, { kind: 'viagem', date }), 'aventura'), `viagem:${place}`);
  commit(next);
  const { base, treasure } = trekCoins(date, gameCfg());
  return { coins: base, treasure, xp: next.game.paid[`viagem:${date}`]?.xp ?? TREK.xp, food, story: TREK_STORIES[Math.abs(h) % TREK_STORIES.length], place, cards, tale: Math.floor(Math.abs(h) / 8) % TREK_TALES.length };
}

// ---------- Trilha "Hábito que fica" (21 dias) ----------

export { TRAIL, TRAIL_FREE } from '../data/trail';
import { TRAIL as _TRAIL, TRAIL_FREE as _TRAIL_FREE } from '../data/trail';
/** Próximo passo da trilha: um por dia. 'amanha' = já fez o de hoje; 'plus' = acabou a parte grátis; 'fim' = completou. */
export function trailNext(s: State, today = todayKey()): { i: number; state: 'pronto' | 'amanha' | 'plus' | 'fim' } {
  const done = s.trail?.done ?? {};
  const i = Object.keys(done).length;
  if (i >= _TRAIL.length) return { i: _TRAIL.length - 1, state: 'fim' };
  if (Object.values(done).includes(today)) return { i, state: 'amanha' };
  if (i >= _TRAIL_FREE && !isPremium(s, today)) return { i, state: 'plus' };
  return { i, state: 'pronto' };
}
export function trailDo(): boolean {
  const today = todayKey();
  const n = trailNext(state, today);
  if (n.state !== 'pronto') return false;
  const t = state.trail ?? { start: today, done: {} };
  commit({ ...state, trail: { ...t, done: { ...t.done, [n.i]: today } } });
  return true;
}

// ---------- Relatório da semana (Lumbi+) ----------

export interface WeekReport {
  from: string;
  to: string;
  active: number;
  activePrev: number;
  missions: number;
  missionsPrev: number;
  waterL: number;
  mood: number | null;
  moodPrev: number | null;
  best: string | null;
  streak: number;
}
/** Os últimos 7 dias comparados com os 7 anteriores. */
export function weekReport(s: State, today = todayKey()): WeekReport {
  const span = (from: number, to: number) => {
    let active = 0, missions = 0, water = 0;
    const moods: number[] = [];
    const count: Record<string, number> = {};
    for (let i = from; i < to; i++) {
      const d = s.days[addDays(today, -i)];
      if (!d) continue;
      const n = Object.keys(d.done).length;
      if (n) active++;
      missions += n;
      water += d.water ?? 0;
      if (d.mood) moods.push(d.mood);
      for (const id of Object.keys(d.done)) count[id] = (count[id] ?? 0) + 1;
    }
    const top = Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
    return { active, missions, water, mood: moods.length ? moods.reduce((a, b) => a + b, 0) / moods.length : null, top };
  };
  const now = span(0, 7);
  const prev = span(7, 14);
  const task = now.top ? s.tasks.find((t) => t.id === now.top) : null;
  return {
    from: addDays(today, -6), to: today,
    active: now.active, activePrev: prev.active, missions: now.missions, missionsPrev: prev.missions,
    waterL: Math.round((now.water * 0.25) * 10) / 10, mood: now.mood, moodPrev: prev.mood,
    best: task?.title ?? null, streak: streakOf(s.days, today, s.createdAt).count,
  };
}
/** Dias desde que a pessoa começou (1 = primeiro dia). Nos primeiros dias o Início fica mais simples. */
export const introDay = (s: State, today = todayKey()) => dayDiff(s.createdAt, today) + 1;

// ---------- Trilha Plus da temporada ----------

export const seasonPlusClaimed = (s: State, tier: number, month = todayKey().slice(0, 7)) => !!s.game.paid[`temporada:${month}:p${tier}`];
/** Pega o prêmio de um degrau da trilha Plus. Devolve os lumis ganhos (pode ser 0 quando o prêmio é baú ou roupa); -1 se não deu. */
export function claimSeasonPlus(tier: number, days = seasonDays(state)): number {
  const t = gameCfg().season.tiers[tier];
  const month = todayKey().slice(0, 7);
  if (!t || tier >= SEASON_PLUS.length || !isPremium(state) || days < t.days || seasonPlusClaimed(state, tier, month)) return -1;
  let next = grant(state, { kind: 'temporada-plus', month, tier });
  const prize = SEASON_PLUS[tier];
  if (prize.chest) next = { ...next, game: { ...next.game, pendingChests: [...next.game.pendingChests, prize.chest] } };
  if (prize.item && !(next.inventory[prize.item] > 0)) next = gainItems(next, [prize.item], 'presente');
  commit(next);
  return next.game.paid[`temporada:${month}:p${tier}`]?.coins ?? 0;
}

// ---------- Parque de jogos ----------

export { JOGO, PLUS_GAMES, gameCoins };
export type { GameId };
/** Quantas partidas premiadas ainda restam hoje. */
export function gamePrizesLeft(s: State, today = todayKey()): number {
  let used = 0;
  for (let n = 1; n <= JOGO.perDay; n++) if (s.game.paid[`jogo:${today}:${n}`]) used = n;
  return JOGO.perDay - used;
}
export const gameLocked = (s: State, game: GameId) => PLUS_GAMES.includes(game) && !isPremium(s);
/**
 * Fim de partida: o Lumbi fica feliz (cuidado de brincar) e, enquanto houver partidas premiadas no dia,
 * ganha lumis conforme as estrelas. Devolve os lumis ganhos (0 se acabaram as do dia).
 */
export function finishGame(game: GameId, stars: number): number {
  if (gameLocked(state, game)) return 0;
  if (!state.pet.sleeping) care('brincar');
  const today = todayKey();
  const left = gamePrizesLeft(state, today);
  if (left <= 0 || stars < 1) return 0;
  const n = JOGO.perDay - left + 1;
  const next = grant(state, { kind: 'jogo', game, n, stars: Math.min(3, Math.floor(stars)), date: today });
  if (next === state) return 0;
  commit(next);
  return next.game.paid[`jogo:${today}:${n}`]?.coins ?? 0;
}

// ---------- Correio do Lumbi ----------

export function mailRead(id: string) {
  const m = state.mail ?? { read: [], gone: [] };
  if (m.read.includes(id)) return;
  commit({ ...state, mail: { ...m, read: [...m.read, id].slice(-80) } });
}
export function mailClear(ids: string[]) {
  const m = state.mail ?? { read: [], gone: [] };
  commit({ ...state, mail: { read: m.read, gone: [...new Set([...m.gone, ...ids])].slice(-80) } });
}

export function unlockedPlaces(s: State) {
  return PLACES.filter((p) => !placeLocked(s, p.id));
}

// ---------- Desafios ----------

export function claimQuest(questId: string): boolean {
  const today = todayKey();
  const q = QUESTS.find((x) => x.id === questId);
  if (!q || !activeQuests(state.seed, today).some((a) => a.id === q.id)) return false;
  const k = claimKey(q, today);
  if (state.claimed[k] || questProgress(q, state.days, today) < q.target) return false;
  commit(grant({ ...state, claimed: { ...state.claimed, [k]: true } }, { kind: 'desafio', period: q.period, id: q.id, key: periodStart(q.period, todayKey()) }));
  return true;
}

// ---------- Cardápio do dia (privado) ----------

export function addMeal(entry: Omit<MealEntry, 'id' | 'eaten'>, key = todayKey()) {
  if (minor(state) || !entry.name.trim()) return;
  const d = dayOf(state, key);
  const item: MealEntry = { ...entry, id: uid(), name: entry.name.trim().slice(0, 40), qty: entry.qty.trim().slice(0, 30), kcal: cleanKcal(entry.kcal), eaten: false };
  // Alimento novo (fora da lista pronta) fica salvo em "Meus alimentos".
  let myFoods = state.myFoods ?? [];
  if (!presetByName(item.name) && !myFoods.some((f) => f.name.toLowerCase() === item.name.toLowerCase())) myFoods = [{ name: item.name, qty: item.qty, kcal: item.kcal }, ...myFoods].slice(0, 40);
  commit({ ...withDay(state, key, { ...d, meals: [...(d.meals ?? []), item] }), myFoods });
}

export function updateMeal(id: string, patch: Partial<Pick<MealEntry, 'name' | 'qty' | 'kcal' | 'meal' | 'eaten'>>, key = todayKey()) {
  const d = dayOf(state, key);
  const meals = (d.meals ?? []).map((m) => (m.id === id ? { ...m, ...patch, kcal: patch.kcal === undefined ? m.kcal : cleanKcal(patch.kcal), name: patch.name === undefined ? m.name : patch.name.slice(0, 40), qty: patch.qty === undefined ? m.qty : patch.qty.slice(0, 30) } : m));
  commit(withDay(state, key, { ...d, meals }));
}

export function removeMeal(id: string, key = todayKey()) {
  const d = dayOf(state, key);
  commit(withDay(state, key, { ...d, meals: (d.meals ?? []).filter((m) => m.id !== id) }));
}

/** Repete o cardápio de ontem (tudo como "ainda não comi"). */
export function copyYesterdayMeals(): number {
  const today = todayKey();
  const y = dayOf(state, addDays(today, -1)).meals ?? [];
  if (!y.length) return 0;
  const d = dayOf(state, today);
  commit(withDay(state, today, { ...d, meals: [...(d.meals ?? []), ...y.map((m) => ({ ...m, id: uid(), eaten: false }))] }));
  return y.length;
}

export function setMealRef(kcal: number | null): { ok: true } | { ok: false; reason: string } {
  const r = checkRef(kcal);
  if (!r.ok) return r;
  commit({ ...state, mealRef: kcal === null ? null : Math.round(kcal) });
  return { ok: true };
}

export function removeMyFood(name: string) {
  commit({ ...state, myFoods: (state.myFoods ?? []).filter((f) => f.name !== name) });
}

// ---------- Temporada do mês ----------

export const SEASON_GOAL = 20;

export function seasonProgress(s: State, today = todayKey()): { days: number; claimed: boolean } {
  const from = `${today.slice(0, 7)}-01`;
  const days = Object.entries(s.days).filter(([k, d]) => k >= from && k <= today && Object.keys(d.done).length > 0).length;
  return { days, claimed: !!s.claimed[`temporada:${today.slice(0, 7)}`] };
}

/** Dias ativos no mês (com pelo menos uma missão feita). Com conta, o app usa o número do servidor. */
export function seasonDays(s: State, today = todayKey()): number {
  return seasonProgress(s, today).days;
}
export const seasonTierClaimed = (s: State, tier: number, month = todayKey().slice(0, 7)) => !!s.game.paid[`temporada:${month}:d${tier}`];

/** Prêmio da turma no dia completo (com conta, o servidor confere que todos fizeram tudo). */
export const teamRewardClaimed = (s: State, teamId: string, date: string) => !!s.game.paid[`turma:${teamId}:${date}`];
export function claimTeamReward(teamId: string, date: string): boolean {
  if (teamRewardClaimed(state, teamId, date)) return false;
  commit(grant(state, { kind: 'turma', id: teamId, date }));
  return true;
}

/** Copa dos Lumbis: prêmio da semana que acabou (o servidor confere o lugar e a presença). */
export const copaPrizeClaimed = (s: State, week: string, prize: CopaPrize) => !!s.game.paid[`copa:${week}:${prize}`];
export function claimCopaPrize(week: string, prize: CopaPrize): boolean {
  if (copaPrizeClaimed(state, week, prize)) return false;
  commit(grant(state, { kind: 'copa', week, prize }));
  return true;
}

/** Pega o prêmio de um degrau da trilha da temporada (grátis). */
export function claimSeasonTier(tier: number, days = seasonDays(state)): boolean {
  const t = gameCfg().season.tiers[tier];
  const month = todayKey().slice(0, 7);
  if (!t || days < t.days || seasonTierClaimed(state, tier, month)) return false;
  let next = grant(state, { kind: 'temporada-degrau', month, tier });
  next = { ...next, game: { ...next.game, fragments: next.game.fragments + (t.fragments ?? 0), pendingChests: t.chest ? [...next.game.pendingChests, t.chest] : next.game.pendingChests } };
  commit(next);
  return true;
}

export function claimSeason(): boolean {
  const today = todayKey();
  const p = seasonProgress(state, today);
  if (p.claimed || p.days < SEASON_GOAL) return false;
  commit(grant({ ...state, claimed: { ...state.claimed, [`temporada:${today.slice(0, 7)}`]: true } }, { kind: 'temporada', month: today.slice(0, 7), xp: 30, coins: 120 }));
  return true;
}

// ---------- Dados físicos (opcionais, privados) ----------

export function enableTracking(on: boolean) {
  if (minor(state)) return;
  commit({ ...state, body: { ...state.body, tracking: on, consentAt: on ? new Date().toISOString() : state.body.consentAt, sync: on ? state.body.sync : false } });
}

export function setSync(on: boolean) {
  if (minor(state) || !state.body.tracking) return;
  const latest = [...state.body.logs].sort((a, b) => b.date.localeCompare(a.date))[0];
  commit({ ...state, body: { ...state.body, sync: on, baselineKg: state.body.baselineKg ?? latest?.kg ?? null } });
}

export function logWeight(kg: number): boolean {
  if (minor(state) || !state.body.tracking || !(kg > 25 && kg < 400)) return false;
  const today = todayKey();
  const logs = [...state.body.logs.filter((l) => l.date !== today), { date: today, kg: Math.round(kg * 10) / 10 }].sort((a, b) => a.date.localeCompare(b.date));
  commit({ ...state, body: { ...state.body, logs, baselineKg: state.body.baselineKg ?? kg } });
  return true;
}

export function deleteWeightData() {
  commit({ ...state, body: { ...state.body, logs: [], baselineKg: null, goalKg: null, goalWeeks: null, sync: false } });
  // Sem os dados, a jornada volta para as estimativas (70 kg e meta de 5%).
  const j = state.journey;
  if (j.dir !== 'manter') commit({ ...state, journey: { ...j, needKcal: needKcalFor(REF_KG, defaultGoalKg(REF_KG, j.dir)) } });
}

export function setHeight(cm: number | null) {
  commit({ ...state, body: { ...state.body, heightCm: cm && cm > 80 && cm < 250 ? cm : null } });
}

/** Meta de peso da jornada (precisa do peso registrado). */
export function setGoal(goalKg: number | null): { ok: true } | { ok: false; reason: string } {
  const dir = state.journey.dir;
  const base = state.body.baselineKg ?? latestKg(state);
  if (goalKg === null) {
    commit({ ...state, body: { ...state.body, goalKg: null }, journey: { ...state.journey, needKcal: dir === 'manter' ? 0 : needKcalFor(base ?? REF_KG, defaultGoalKg(base ?? REF_KG, dir)) } });
    return { ok: true };
  }
  if (!base) return { ok: false, reason: 'Registre seu peso atual primeiro.' };
  const check = checkJourneyGoal(base, goalKg, dir, state.body.heightCm, minor(state));
  if (!check.ok) return check;
  commit({ ...state, body: { ...state.body, goalKg, baselineKg: base }, journey: { ...state.journey, needKcal: needKcalFor(base, goalKg), reachedAt: null } });
  return { ok: true };
}

export function setHideNumbers(hide: boolean) {
  commit({ ...state, body: { ...state.body, hideNumbers: hide } });
}

// ---------- Perfil, ajustes, plano ----------

export function updateProfile(patch: Partial<State['profile']>) {
  let next: State = { ...state, profile: { ...state.profile, ...patch } };
  // Ficou menor de idade: desliga tudo que é número de peso.
  if (patch.ageGroup && isMinor(patch.ageGroup)) {
    next = { ...next, body: { ...next.body, tracking: false, sync: false, goalKg: null, goalWeeks: null } };
    if (next.journey.dir !== 'manter') next = { ...next, journey: buildJourney('manter', null, null, todayKey(), BAND.center), profile: { ...next.profile, goal: 'ativo' } };
  }
  commit(next);
}

/** A pelagem pode ser usada agora? (as especiais são compradas; as do Plus pedem o Plus) */
export function furAvailable(s: State, furId: string): boolean {
  const f = FURS.find((x) => x.id === furId);
  if (!f || f.partner) return false;
  if (f.plus && !isPremium(s)) return false;
  return !f.price || owned(s, `fur:${furId}`);
}

export function buyFur(furId: string): BuyResult {
  const f = FURS.find((x) => x.id === furId);
  if (!f || !f.price) return 'ja-tem';
  if (owned(state, `fur:${furId}`)) return 'ja-tem';
  if (state.coins < f.price) return 'sem-sementes';
  commit({ ...spend(state, f.price, `Pelagem ${f.label}`, `pelagem:${furId}`), inventory: { ...state.inventory, [`fur:${furId}`]: 1 }, pet: { ...state.pet, fur: furId } });
  return 'ok';
}

export function updatePet(patch: Partial<Pick<State['pet'], 'name' | 'fur' | 'trait' | 'gender'>>) {
  if (patch.fur && !furAvailable(state, patch.fur)) return;
  commit({ ...state, pet: { ...state.pet, ...patch } });
}

// ---------- Ovinho que choca com as tarefas ----------
/** Tarefas para chocar cada ovo. */
export const EGG_GOAL = 5;
/** Filhotes que podem nascer (em ordem; depois do último, recomeça). */
export const EGG_PETS = ['passarinho', 'ovelha', 'tartaruga', 'ourico', 'joaninha', 'pinguim', 'gatinho', 'polvo'] as const;

/**
 * Conta uma tarefa concluída no ovinho (cada tarefa só conta uma vez por dia). Devolve quantas já contaram
 * no ovo e o filhote que nasceu agora (ou null). Sem tarefa nova para contar, devolve null.
 */
export function eggCount(taskId: string, day = todayKey()): { n: number; hatched: string | null; pets: number } | null {
  const e = state.egg ?? { n: 0, pets: [] };
  const counted = e.counted?.day === day ? e.counted.ids : [];
  if (counted.includes(taskId)) return null;
  let n = e.n + 1;
  let hatched: string | null = null;
  let pets = e.pets;
  if (n >= EGG_GOAL) {
    hatched = EGG_PETS[pets.length % EGG_PETS.length];
    pets = [...pets, hatched];
    n = 0;
  }
  commit({ ...state, egg: { n, pets, counted: { day, ids: [...counted, taskId].slice(-60) } } });
  return { n: hatched ? EGG_GOAL : n, hatched, pets: pets.length };
}



export function updateSettings(patch: Partial<State['settings']>) {
  commit({ ...state, settings: { ...state.settings, ...patch } });
}

// ---------- Água e meta do dia ----------

export const waterGoalOf = (s: State) => s.settings.waterGoal ?? 8;
/** Meta do dia: a que a pessoa escolheu ou metade da lista (pelo menos 3). Completar a meta também solta a viagem do dia. */
export const dayGoalOf = (s: State, total: number) => Math.min(total || 1, s.settings.dayGoal ?? Math.max(3, Math.ceil(total * 0.5)));

/** Água de hoje em copinhos de 250 ml (4 = 1 litro). Bater a meta dá uma comemoração. */
export function addWater(delta: number): { cups: number; hitGoal: boolean } {
  const today = todayKey();
  const day = dayOf(state, today);
  const before = day.water ?? 0;
  const cups = Math.max(0, Math.min(40, before + Math.round(delta)));
  const goal = waterGoalOf(state);
  const hitGoal = delta > 0 && before < goal && cups >= goal;
  commit(withDay(state, today, { ...day, water: cups }));
  return { cups, hitGoal };
}

/** Litros a partir dos copinhos de 250 ml, no jeito brasileiro ("1,25 L"). */
export const litersText = (cups: number) => `${(cups / 4).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} L`;

export function setWaterGoal(n: number) {
  updateSettings({ waterGoal: Math.max(4, Math.min(16, Math.round(n))) });
}

export function setDayGoal(n: number) {
  updateSettings({ dayGoal: Math.max(1, Math.min(20, Math.round(n))) });
}

/** O cartão de boas-vindas aparece uma vez por dia. */
export function markWelcomed() {
  commit({ ...state, welcomed: todayKey() });
}

export function setBio(bio: string) {
  commit({ ...state, bio: bio.trim().slice(0, 120) });
}

export function updatePrivacy(patch: Partial<State['privacy']>) {
  commit({ ...state, privacy: { ...state.privacy, ...patch } });
}


export function grantPremium(until: string | null) {
  set({ ...state, premium: { ...state.premium, until } }, { silent: true });
}

/** Presente de lumis por assinar o Lumbi+ (o servidor já pôs na carteira; aqui só comemora). */
export function celebratePlusBonus(coins: number) {
  if (coins > 0) setTimeout(() => celebrate({ type: 'plus', coins }), 0);
}

// ---------- Backup por código ----------

export function exportCode(): string {
  const bytes = new TextEncoder().encode(JSON.stringify(state));
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return `HAMI2.${btoa(bin)}`;
}

export function importCode(code: string): boolean {
  try {
    const clean = code.trim().replace(/^(HAMI2|XODO1)\./, '').replace(/\s+/g, '');
    const bin = atob(clean);
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (parsed?.v === 2 && typeof parsed.pet?.name === 'string') replaceState(parsed);
    else if (parsed?.v === 1 && typeof parsed.petName === 'string') replaceState(migrateXodo(parsed));
    else return false;
    return true;
  } catch {
    return false;
  }
}

// ---------- Números para telas ----------

export const PHASE_NAMES = PHASES;
export const ALL_TASK_LIBRARY = LIBRARY;
export const sinceStart = (s: State) => Math.max(0, dayDiff(s.createdAt, todayKey()));
export const ALL_ITEMS = ITEMS;
