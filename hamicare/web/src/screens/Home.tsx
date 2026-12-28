import { PlusWeeklyCard } from '../components/PlusWeekly';
import { MoonTeaser } from '../components/MoonTeaser';
import { useEffect, useRef, useState, type ReactNode, type PointerEvent as ReactPointerEvent } from 'react';
import { PetView } from '../components/Hamster';
import { ChevronDown, ChevronRight, Flame, Mail, Plus } from 'lucide-react';
import { openPede } from '../components/PedePorMim';
import { StickerChat, StickerGlobe, StickerHouse, StickerLetter, StickerLines, StickerMap, StickerPlanet, StickerTree } from '../components/Stickers';
import { PlusBanner } from '../components/PlusBanner';
import { FriendsBanner } from '../components/FriendsBanner';
import { WidgetTip } from '../components/WidgetTip';
import { ShareDay } from '../components/ShareDay';
import { MOON_N } from '../data/arenas';
import { MoonOutdoors, OUTDOOR_W, Outdoors, outdoorGround, type YardTheme } from '../components/Outdoors';
import { gameCfg } from '../lib/game';
import { Room, useKindOf, HOME_ROOM_H, HOME_ROOM_W } from '../components/Room';
import { itemById } from '../data/items';
import { play } from '../lib/sound';
import { floorPalette, tonePalette } from '../components/Furniture';
import { TREK_THEMES, Suitcase, TrekBar, TrekStart, TrekUnpack, finishTrek, trekThemeOf } from '../components/Trek';
import { TripScene } from '../components/TripScene';
import { WalkLumbi } from '../components/WalkLumbi';
import type { TrekResult } from '../lib/store';
import { introDay, startTrek, trekPlaceOf, trekReady } from '../lib/store';
import { isUnlocked } from '../lib/unlock';
import { TrekGo } from '../components/Destinations';
import { PlanetMap } from '../components/Planets';
import { destById } from '../data/destinations';
import { TrailCard, WeekReportCard } from '../components/Trail';
import { unreadMail } from '../lib/mail';
import { SleepingHami } from '../components/SleepingHami';
import { SitPet } from '../components/SitPet';
import { WALLPAPER_CSS } from '../components/Furniture';
import { openCheckin } from '../components/MoodCheckin';
import { WalletSheet } from './Collection';
import { LigaRailButton } from './social/Liga';
import { JourneyCard, useKcalPop } from '../components/Journey';
import { TaskRow, useDonePop } from '../components/TaskRow';
import { TaskFocus } from '../components/TaskFocus';
import { TaskSheet } from './Activities';
import { MealCard } from '../components/MealPlan';
import { Modal, Sheet, toast } from '../components/ui';
import { MOODS, periodOf } from '../data/lines';
import { placeById } from '../data/world';
import { streakOf } from '../logic/streak';
import { moveTask, homeArenaOf, dayGoalOf, setDayGoal, dayOf, finishAdventure, kcalOf, care as doCare, todayKey, todayTasks, toggleTask, useApp, type AdventureResult } from '../lib/store';
import { prefersReducedMotion } from '../lib/util';
import type { PetMood, Task } from '../types';
import { Glyph } from '../components/art';
import { LumiBag } from '../components/art/lumi';
import { PasseioScene } from '../components/lugares/PasseioScene';
import { WaterCard } from '../components/WaterCard';
import { StreakRepairCard } from '../components/StreakRepair';
import { requestTool } from './Wellbeing';
import { ColoCard } from '../components/Ciclo';
import { LivePet, PetAct } from '../components/LivePet';
import { AddTaskSheet } from '../components/AddTask';
import { useFurniturePlay } from '../components/FurniturePlay';
import { TaskCalendar, byPart } from '../components/TaskCalendar';
import { petMoodOf } from '../lib/petState';
import { ACTIVITIES, askText, currentVisit, markVisitAwake, conditionNeed, conditionOf, CONDITIONS, cryEvery, type Activity } from '../lib/hamiDay';
import { seeMemory, setBattery, toggleCeiling, toggleLamp, deleteTask, skipTask, snoozeTask } from '../lib/store';
import { memoryOf } from '../lib/memory';
import { autoAskDue } from '../lib/chat';
import { LumbiChat } from '../components/LumbiChat';
import { PanRoom } from '../components/PanRoom';
import { ILUSTRA } from '../lib/ilustra';


export function useNow(ms: number) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

/** Altura do cenário do Início: mais baixo, para as tarefas aparecerem sem precisar rolar (como no app do gatinho). */
const ROOM_H = HOME_ROOM_H;
/** Largura do Lumbi sentado (adulto): a cabeça fica do mesmo tamanho de quando ele está em pé (LivePet 140). */
const SIT_W = 152;
/** Dormindo deitado: a cabecinha fica do mesmo tamanho da dele em pé (antes ficava bem maior). */
const SLEEP_W = 98;

export function Home({ onGo, onSettings, onEvolution, onArenas, onPlus, onCopa, onWorld, onBag, onInvite }: { onGo: (tab: 'atividades' | 'cuidar' | 'bem-estar') => void; onSettings: () => void; onEvolution: () => void; onArenas: () => void; onPlus: () => void; onTeam?: () => void; onCopa?: () => void; onWorld?: (tab?: 'arenas' | 'casa' | 'mapa') => void; onBag?: () => void; onInvite?: () => void }) {
  const [railOpen, setRailOpenRaw] = useState(() => {
    try {
      return localStorage.getItem('hamicare:trilho') === '1';
    } catch {
      return false;
    }
  });
  const setRailOpen = (v: boolean) => {
    setRailOpenRaw(v);
    try {
      localStorage.setItem('hamicare:trilho', v ? '1' : '0');
    } catch {
      /* ok */
    }
  };
  const [areaOpen, setAreaOpen] = useState(false);
  const [wallet, setWallet] = useState(false);
  const [cal, setCal] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  // Dentro de casa ou lá fora, no quintal (fica lembrado neste aparelho).
  const [outside, setOutsideRaw] = useState(() => {
    try {
      return localStorage.getItem('hamicare:fora') === '1';
    } catch {
      return false;
    }
  });
  const setOutside = (v: boolean) => {
    setOutsideRaw(v);
    try {
      localStorage.setItem('hamicare:fora', v ? '1' : '0');
    } catch {
      /* sem armazenamento: só nesta visita */
    }
  };
  const s = useApp();
  const now = useNow(20_000);
  const furniture = useFurniturePlay(!!(s.adventure || s.trek));
  const today = todayKey();
  // O Início continua o chão da casa: o degradê, a página e os cartões seguem a cor do piso.
  const floor = s.house.floor;
  // Casa na Lua: lá fora é a paisagem lunar.
  const onMoon = homeArenaOf(s) === MOON_N;
  const yard = yardThemeOf(s.house, gameCfg().arenas.find((a) => a.n === homeArenaOf(s))?.id ?? 'casinha');
  // Enquanto ele anda, o Início mostra o caminho; quando volta, ele aparece em casa com a mala.
  const trekBack = !!s.trek && now >= s.trek.endsAt;
  const trekTheme = s.trek && !trekBack ? trekThemeOf(s) : null;
  const mailN = unreadMail(s);
  const [trekStart, setTrekStart] = useState(false);
  const [trekResult, setTrekResult] = useState<TrekResult | null>(null);
  // Meta do dia completa: o Lumbi sai em viagem sozinho.
  const goalDone = trekReady(s);
  // Meta cumprida: aparece a tela "Ir para…" com o destino (a pessoa pode trocar antes de sair).
  const [trekGo, setTrekGo] = useState(false);
  const [destOpen, setDestOpen] = useState(false);
  useEffect(() => {
    if (!goalDone) return;
    const t = setTimeout(() => setTrekGo(true), 1000);
    return () => clearTimeout(t);
  }, [goalDone]);
  // Lá fora, a página tem a cor do gramado de agora (de dia, à tarde e à noite, quando escurece).
  const groundPeriod = periodOf(new Date(now));
  useEffect(() => {
    // Na viagem, a página continua o chão do caminho.
    // Lá fora, a página continua o gramado.
    const p = trekTheme ? tonePalette((TREK_THEMES[trekTheme] ?? TREK_THEMES.casinha).ground) : outside ? tonePalette(outdoorGround(groundPeriod, onMoon, yard)) : floorPalette(floor);
    const root = document.documentElement.style;
    root.setProperty('--home-floor', p.tone);
    root.setProperty('--home-page', p.page);
    root.setProperty('--home-card', p.card);
    root.setProperty('--home-deep', p.deep);
    root.setProperty('--home-page-dark', p.dark);
    root.setProperty('--home-ink', p.ink);
    root.setProperty('--home-soft', p.soft);
    root.setProperty('--home-soft2', p.soft2);
    return () => ['--home-floor', '--home-page', '--home-card', '--home-deep', '--home-page-dark', '--home-ink', '--home-soft', '--home-soft2'].forEach((k) => root.removeProperty(k));
  }, [floor, trekTheme, outside, onMoon, yard, groundPeriod]);
  const day = dayOf(s, today);
  const tasks = todayTasks(s, today);
  const done = tasks.filter((t) => t.id in day.done).length;
  const goal = dayGoalOf(s, tasks.length);
  const nodes = Math.max(1, Math.min(5, goal));
  const tripN = Object.values(s.trekCards ?? {}).reduce((a, b) => a + b, 0) + 1;
  const period = periodOf(new Date(now));
  const streak = streakOf(s.days, today, s.createdAt);
  const [result, setResult] = useState<AdventureResult | null>(null);
  const petRef = useRef<HTMLDivElement>(null);
  const mood: PetMood | null = null;
  const [addOpen, setAddOpen] = useState(false);
  /** Arrastar a missão pela alça: o cartão segue o dedo e troca de lugar com o vizinho quando passa da metade dele. */
  const dragTask = (id: string, e: ReactPointerEvent<HTMLElement>) => {
    const li = e.currentTarget.closest('li') as HTMLElement | null;
    const ul = li?.parentElement;
    if (!li || !ul) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    let base = e.clientY;
    let last = e.clientY;
    let wait = false;
    li.classList.add('is-drag');
    play('toque');
    const place = () => (li.style.transform = `translateY(${last - base}px)`);
    const move = (ev: PointerEvent) => {
      last = ev.clientY;
      place();
      if (wait) return;
      const dy = last - base;
      const sibs = [...ul.children] as HTMLElement[];
      const i = sibs.indexOf(li);
      const next = dy > 0 ? sibs[i + 1] : sibs[i - 1];
      if (!next?.dataset.id) return;
      const r = next.getBoundingClientRect();
      const me = li.getBoundingClientRect();
      if (dy > 0 ? me.bottom < r.top + r.height / 2 : me.top > r.top + r.height / 2) return;
      // troca de lugar; quando a lista se reorganiza, desconta o pulo para o cartão continuar embaixo do dedo
      const top = li.offsetTop;
      wait = true;
      moveTask(id, next.dataset.id);
      requestAnimationFrame(() => {
        base += li.offsetTop - top;
        wait = false;
        place();
      });
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      li.classList.remove('is-drag');
      li.style.transform = '';
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };
  // tocar numa missão: cartão com Pular · Concluir · Adiar; e o editor quando a pessoa escolhe Editar
  const [focusTask, setFocusTask] = useState<{ task: Task; rect: DOMRect } | null>(null);
  const [editTask, setEditTask] = useState<Task | null>(null);
  // uma missão adiada volta sozinha para a lista quando chega a hora
  const [, setTick] = useState(0);
  const snoozedNext = Math.min(Infinity, ...Object.values(dayOf(s, todayKey()).snoozed ?? {}).filter((t) => t > Date.now()));
  useEffect(() => {
    if (!Number.isFinite(snoozedNext)) return;
    const id = window.setTimeout(() => setTick((n) => n + 1), Math.min(2 ** 31 - 1, snoozedNext - Date.now() + 500));
    return () => clearTimeout(id);
  }, [snoozedNext]);
  const { layer } = useKcalPop();
  const dir = s.journey.dir;

  const adv = s.adventure;
  const advPlace = adv ? placeById(adv.placeId) : null;
  const advLeft = adv ? Math.max(0, Math.ceil((adv.endsAt - now) / 60_000)) : 0;

  const donePop = useDonePop();
  // Ele comemora (pulinho e risada) por um instante quando uma tarefa é concluída.
  const [cheer, setCheer] = useState(0);
  useEffect(() => {
    if (!cheer) return;
    const t = setTimeout(() => setCheer(0), 1300);
    return () => clearTimeout(t);
  }, [cheer]);
  // Apertou, a tarefa sai da lista na hora; por cima fica um carimbo rápido (+lumis) e ele dá um pulinho.
  function onToggle(t: Task, el: HTMLElement | null) {
    const r = toggleTask(t.id);
    if (!r) return;
    donePop.pop(el, r.reward, 0);
    setCheer(Date.now());
    if (petRef.current && !prefersReducedMotion())
      petRef.current.animate(
        [
          { transform: 'none' },
          { transform: 'scale(1.06, 0.92)', offset: 0.16 },
          { transform: 'translateY(-16px) scale(0.97, 1.05)', offset: 0.45 },
          { transform: 'scale(1.04, 0.96)', offset: 0.78 },
          { transform: 'none' },
        ],
        { duration: 560, easing: 'cubic-bezier(0.33, 1, 0.68, 1)' },
      );
  }
  // O "Hoje está difícil?" saiu do Início: se estava ligado hoje, volta ao normal para nenhuma tarefa ficar escondida.
  useEffect(() => {
    if (day.battery === 1) setBattery(2);
  }, [day.battery]);

  // Situação do dia: ele acorda com frio, calor, gripado… e pede algumas tarefas para melhorar.
  // Na Lua não chove: no dia da chuva ele acorda com frio.
  const cond0 = conditionOf(s.seed, today);
  const cond = onMoon && cond0 === 'chuva' ? 'frio' : cond0;
  const need = conditionNeed(tasks.length);
  // O pedido "faz N tarefas pra mim" saiu (a dona do app não quer mais): ele não pede tarefas no balão.
  const condOn = false as boolean;
  // Quando melhora agora (acabou de fazer a tarefa que faltava), ele comemora e agradece.
  const wasOn = useRef(condOn);
  const [justFixed, setJustFixed] = useState(false);
  useEffect(() => {
    if (wasOn.current && !condOn) {
      setJustFixed(true);
      const t = setTimeout(() => setJustFixed(false), 8000);
      wasOn.current = condOn;
      return () => clearTimeout(t);
    }
    wasOn.current = condOn;
  }, [condOn]);
  // O que ele está fazendo agora: fica igual por 15 a 25 minutos (mesmo trocando de aba) e só então muda sozinho.
  const [visit, setVisit] = useState(() => currentVisit(new Date().getHours()));
  const activity: Activity = visit.a;
  useEffect(() => {
    const t = window.setTimeout(() => {
      setVisit(currentVisit(new Date().getHours()));
      setAwakeRaw(false);
    }, Math.max(1000, visit.until - Date.now() + 500));
    return () => clearTimeout(t);
  }, [visit]);
  const act = ACTIVITIES[activity];
  const busy = condOn || justFixed;
  const hardDay = day.battery === 1;
  // Ao abrir o app ele pode estar dormindo: na caminha (se tiver cama na casa) ou cochilando no chão. Um toque acorda.
  const [awake, setAwakeRaw] = useState(() => !!visit.awake);
  // acordou/levantou: continua assim ao voltar para o Início, até a próxima mudança
  const setAwake = (v: boolean) => (v && markVisitAwake(), setAwakeRaw(v));
  const napping = !awake && !busy && !hardDay && !adv && !s.trek && (activity === 'soneca' || activity === 'cama');
  const bed = s.house.items.find((h) => useKindOf(h.itemId, itemById(h.itemId)?.svg) === 'deitar');
  const inBed = napping && activity === 'cama' && !!bed && !outside;
  // Sentadinho (um toque e ele levanta). Na Lua ele não senta: fica pulando devagarinho, com a gravidade baixa.
  const sittingNow = !awake && !busy && !hardDay && !adv && !s.trek && activity === 'sentado' && !onMoon;
  const moonHop = onMoon && !busy && !hardDay && !mood && !s.trek;
  const cheerFace: PetMood | null = cheer ? 'risada' : null;
  useEffect(() => {
    if (inBed && bed) furniture.useItem(bed.uid, 'deitar', true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const wake = () => {
    setAwake(true);
    play('latido');
    if (furniture.use?.kind === 'deitar') furniture.stop();
  };
  const petMood: PetMood = mood ?? (justFixed ? 'risada' : condOn ? (CONDITIONS[cond].teary ? 'manha' : 'feliz') : hardDay ? petMoodOf(s, { hardDay, done, total: tasks.length, hour: new Date(now).getHours() }) : act.mood);
  const scrollToTasks = () => document.querySelector('.hc-tasks')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });

  // O Lumbi que lembra de você: uma lembrança por dia (o que você contou ontem, no diário, a água, o sono…).
  const [memo] = useState(() => memoryOf(s, today));
  const [memoAnswer, setMemoAnswer] = useState<string | null>(null);
  const [memoGone, setMemoGone] = useState(false);
  // Conversa com o Lumbi: pelo botão de balão ou sozinha à noite ("Como foi o seu dia?"), uma vez.
  const [chat, setChat] = useState(false);
  const [chatMood, setChatMood] = useState<PetMood | null>(null);
  const canChat = !adv && !s.trek && !s.pet.sleeping;
  const showMemo = !!memo && !memoGone && !chat && !adv && !s.trek && !s.pet.sleeping;
  useEffect(() => {
    if (memo || !canChat || !autoAskDue(s, today)) return;
    const t = setTimeout(() => setChat(true), 2500);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const closeMemo = (answer?: string) => {
    if (!memo) return;
    seeMemory(memo.id);
    if (!answer) return setMemoGone(true);
    setMemoAnswer(answer);
    play('latido');
    setTimeout(() => setMemoGone(true), 6000);
  };

  const hami = adv ? (
    <div className="mb-6 grid justify-items-center gap-1 rounded-3xl bg-surface/95 px-4 py-3 text-center shadow-[var(--shadow)]">
      <Glyph e={advPlace?.emoji} size={40} />
      <p className="font-display text-[17px] font-bold leading-tight">
        {s.pet.name} foi para {advPlace?.name}
      </p>
      {advLeft > 0 ? (
        <p className="text-[13px] text-muted">Volta em ~{advLeft} min. Cada missão traz ele 5 min mais cedo.</p>
      ) : (
        <button className="btn btn-primary btn-sm" data-sound="conquista" onClick={() => setResult(finishAdventure())}>
          <Mail size={16} /> Ver o que ele trouxe
        </button>
      )}
    </div>
  ) : s.pet.sleeping ? (
    <button className="sleep-spot" onClick={() => toast(`${s.pet.name} está dormindo. Shhh…`)} aria-label={`${s.pet.name} dormindo`} data-sound="none">
      <SleepingHami fur={s.pet.fur} size={SLEEP_W} place="chao" outfit={s.pet.outfit} />
    </button>
  ) : napping && !inBed ? (
    <button className="sleep-spot" onClick={wake} aria-label={`${s.pet.name} cochilando. Toque para acordar`} data-sound="none">
      <SleepingHami fur={s.pet.fur} size={SLEEP_W} place="chao" outfit={s.pet.outfit} />
    </button>
  ) : sittingNow ? (
    <button className="sleep-spot sit-spot" onClick={() => (setAwake(true), play('latido'))} aria-label={`${s.pet.name} sentadinho. Toque para ele levantar`} data-sound="none">
      <SitPet fur={s.pet.fur} outfit={s.pet.outfit} width={SIT_W} />
    </button>
  ) : (
    <div className="relative">
      <div ref={petRef} style={{ transformOrigin: '50% 100%' }}>
        <MoonFloat on={moonHop}>
        <LivePet
          size={158}
          mood={cheerFace ?? (moonHop ? 'surpreso' : chat && chatMood ? chatMood : showMemo && memo ? (memoAnswer ? 'risada' : memo.mood) : petMood)}
          cond={condOn ? cond : null}
          wear={condOn ? CONDITIONS[cond].wear : undefined}
          prop={undefined}
          pose={moonHop ? 'lua' : undefined}
          simple
          fx=""
          cryEvery={condOn && !mood ? cryEvery(new Date(now).getHours()) : 0}
          onTap={() => {
            if (s.pet.sleeping) {
              toast(`${s.pet.name} está dormindo. Shhh…`);
              return false;
            }
            doCare('carinho');
          }}
        />
        </MoonFloat>
      </div>
    </div>
  );

  const duo = hami;

  return (
    <div className="grid gap-4">
      {layer}
      {donePop.layer}
      {/* só aqui, na tela principal, o Lumbi fica de três-quartos; no resto do app ele aparece de frente */}
      <PetView.Provider value="3q">
      <section className={`home-room ${s.trek && trekTheme ? 'is-trek' : outside ? 'is-out' : 'is-in'}`} style={{ ['--hr-top' as string]: WALLPAPER_CSS[s.house.wallpaper] ?? WALLPAPER_CSS['p-creme'] }} aria-label={`Casa do ${s.pet.name}`}>
        {s.trek && trekTheme ? (
          <TripScene theme={trekTheme} height={ROOM_H}>
            <WalkLumbi fur={s.pet.fur} width={84} />
          </TripScene>
        ) : outside ? (
          <PanRoom key={onMoon ? 'lua' : 'fora'} width={onMoon ? 1.9 : OUTDOOR_W / 390}>
            {onMoon ? (
              <MoonOutdoors height={ROOM_H}>{duo}</MoonOutdoors>
            ) : (
              <Outdoors period={period} height={ROOM_H} theme={yard}>
                {duo}
              </Outdoors>
            )}
          </PanRoom>
        ) : (
          <PanRoom key="casa" px={HOME_ROOM_W}>
            <Room house={s.house} period={period} height={ROOM_H} onUse={(uid, kind) => (napping && furniture.use?.uid === uid && setAwake(true), furniture.useItem(uid, kind))} usage={furniture.usage} onWardrobe={onBag} onLamp={(uid) => { const on = !!s.house.items.find((i) => i.uid === uid)?.off; toggleLamp(uid); play(on ? 'ligar' : 'desligar'); }} onCeiling={() => { play(s.house.lightOff ? 'ligar' : 'desligar'); toggleCeiling(); }}>
              {furniture.use ? null : duo}
            </Room>
          </PanRoom>
        )}
        {/* Botões do cenário, em estilo adesivo: o menu (três tracinhos, com as cartas) e, no trilho
            da direita, conversar com o Lumbi, o Mundo e sair pra fora / voltar pra casa. */}
        <div className="hr-top">
          <div className="hr-left">
            <button className="stk-btn" onClick={onSettings} aria-label={`Menu${mailN ? `: ${mailN} cartas novas` : ''}`}>
              <span className="stk">
                <StickerLines size={30} />
              </span>
              {mailN > 0 && <span className="stk-badge">{mailN}</span>}
            </button>
            {/* mundos e passeios sempre à mostra, logo abaixo do menu */}
            <button className="stk-btn hr-explore" onClick={() => setDestOpen(true)} aria-label={`Planetas: escolher para onde o ${s.pet.name} vai explorar`}>
              <span className="stk">
                <StickerPlanet size={30} />
              </span>
            </button>
            {onWorld && (
              <button className="stk-btn hr-explore" onClick={() => onWorld('mapa')} aria-label="Passeios: lugares para viajar">
                <span className="stk">
                  <StickerMap size={30} />
                </span>
              </button>
            )}
            {/* menores de 13 não mandam bilhetes para fora do app */}
            {s.profile.ageGroup !== 'ate12' && (
              <button className="stk-btn hr-explore" onClick={openPede} aria-label={`Pede por mim: o ${s.pet.name} escreve um pedido de ajuda para alguém`}>
                <span className="stk">
                  <StickerLetter size={30} />
                </span>
              </button>
            )}
          </div>
          <div className={`hr-rail ${railOpen ? 'is-open' : 'is-closed'}`}>
            {/* só o primeiro botão fica à mostra; a setinha embaixo abre (e fecha) os outros */}
            {[
            onCopa && <LigaRailButton key="liga" onOpen={onCopa} />,
            canChat && (
              <button
                key="chat"
                className="stk-btn"
                onClick={() => {
                  if (memo && !memoGone) seeMemory(memo.id), setMemoGone(true);
                  setChat(!chat);
                }}
                aria-label={chat ? `Fechar a conversa com o ${s.pet.name}` : `Conversar com o ${s.pet.name}`}
                aria-pressed={chat}
              >
                <span className="stk">
                  <StickerChat size={30} />
                </span>
              </button>
            ),
            onWorld && isUnlocked(s, 'mundo') && (
              <button key="mundo" className="stk-btn" onClick={() => onWorld()} aria-label="Mundo: arenas, casa e passeios">
                <span className="stk">
                  <StickerGlobe size={30} />
                </span>
              </button>
            ),
            !s.trek && !adv && (
              <button
                key="fora"
                className="stk-btn"
                onClick={() => {
                  if (furniture.use) furniture.stop();
                  setOutside(!outside);
                }}
                aria-label={outside ? `Levar o ${s.pet.name} para dentro de casa` : `Levar o ${s.pet.name} lá para fora`}
              >
                <span className="stk">{outside ? <StickerHouse size={30} /> : <StickerTree size={30} />}</span>
              </button>
            ),
            ]
              .filter(Boolean)
              .concat(
                <button
                  key="setinha"
                  className="hr-rail-toggle"
                  onClick={() => {
                    play(railOpen ? 'fechar' : 'abrir');
                    setRailOpen(!railOpen);
                  }}
                  aria-expanded={railOpen}
                  aria-label={railOpen ? 'Mostrar menos botões' : 'Mostrar todos os botões'}
                >
                  <ChevronDown size={18} strokeWidth={3} />
                </button>,
              )}
          </div>
        </div>
        {trekBack && (
          <>
            <div className="hr-bubble">
              <p>Vamos ver qual é o presente desta vez!</p>
            </div>
            <button className="hr-mala" data-sound="conquista" onClick={() => setTrekResult(finishTrek())} aria-label="Abrir a mala da viagem">
              <Suitcase size={84} />
            </button>
          </>
        )}
        {showMemo && memo && (
          <div className="hr-bubble hr-memo" role="status">
            <button className="hr-memo-x" onClick={() => closeMemo()} aria-label="Fechar a lembrança">
              ×
            </button>
            <p key={memoAnswer ?? 'q'}>{memoAnswer ?? memo.text}</p>
            {!memoAnswer && (
              <div className="hr-memo-replies">
                {memo.replies.map((r) => (
                  <button key={r.label} onClick={() => closeMemo(r.answer)} data-sound="none">
                    {r.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {chat && canChat && <LumbiChat onClose={() => setChat(false)} onMood={setChatMood} />}
        {/* Sem frases em cima do Lumbi: só o lembrete de quantas tarefas faltam quando ele precisa de cuidado. */}
        {!adv && !s.trek && !showMemo && !chat && condOn && !furniture.line && !s.pet.sleeping && (
          <div className="hr-bubble is-need is-pill">
            <button className="hr-need" onClick={scrollToTasks} aria-label={`${askText(cond, need)} ${Math.min(done, need)} de ${need} tarefas feitas. Ver as tarefas`}>
              <span className="hr-need-bar" aria-hidden="true">
                <i style={{ width: `${(Math.min(done, need) / need) * 100}%` }} />
              </span>
              <b>
                {Math.min(done, need)}/{need}
              </b>
              <ChevronRight size={16} />
            </button>
          </div>
        )}
        {!trekTheme && <span className="hr-hint" aria-hidden="true">{outside ? '‹ arraste para ver o quintal ›' : '‹ arraste para ver a casa ›'}</span>}
      </section>
      </PetView.Provider>

      <TrekBar now={now} />

      {/* Aventura do dia (minimalista): bolinhas que acendem a cada tarefa; completa, o Lumbi sai em viagem. */}
      <section className="hc-trip" aria-label="Aventura do dia">
        <button className="hc-trip-top" onClick={() => setAreaOpen(true)} aria-label={`${tripN}ª aventura: ${Math.min(done, goal)} de ${goal} tarefas. Toque para mudar a meta.`}>
          <b>{tripN}ª Aventura</b>
          <span className="hc-trip-nodes" aria-hidden="true">
            {Array.from({ length: nodes }, (_, i) => {
              const on = done >= (goal / nodes) * (i + 1);
              return (
                <span key={i} className="hc-trip-step">
                  {i > 0 && <i className={done >= (goal / nodes) * i ? 'is-on' : ''} />}
                  <span className={`hc-trip-dot ${on ? 'is-on' : ''}`}>{on ? <Glyph e="🌼" size={22} /> : <span className="hc-trip-seed" />}</span>
                </span>
              );
            })}
          </span>
        </button>
        <button className="hc-trip-foot" onClick={() => (goalDone ? setTrekGo(true) : setDestOpen(true))}>
          <span>
            {goalDone ? 'Meta cumprida! Toque para escolher o destino e viajar' : s.trek ? `${s.pet.name} está em ${destById(trekPlaceOf(s))?.name ?? 'viagem'}` : `${goal - done === 1 ? 'Falta 1 tarefa' : `Faltam ${Math.max(0, goal - done)} tarefas`} · Destino: ${destById(trekPlaceOf(s))?.name ?? ''}`}
          </span>
          <span className="hc-trip-streak">
            <Flame size={14} /> {streak.count}
          </span>
        </button>
      </section>
      <PlusBanner onOpen={onPlus} />
      <TrekGo open={trekGo && !s.trek} onClose={() => setTrekGo(false)} onGo={() => (setTrekGo(false), startTrek() && setTrekStart(true))} />
      <PlanetMap open={destOpen} onClose={() => setDestOpen(false)} />
      <DayGoalSheet open={areaOpen} onClose={() => setAreaOpen(false)} total={tasks.length} />
      <WalletSheet open={wallet} onClose={() => setWallet(false)} />
      {focusTask && (
        <TaskFocus
          task={focusTask.task}
          from={focusTask.rect}
          onClose={() => setFocusTask(null)}
          onDone={(el) => onToggle(focusTask.task, el)}
          onSkip={() => (skipTask(focusTask.task.id), toast('Pulada hoje. Tudo bem descansar.'))}
          onSnooze={() => (snoozeTask(focusTask.task.id, 3600e3), toast('Volta para a lista daqui a 1 hora'))}
          onEdit={() => setEditTask(focusTask.task)}
          onDelete={() => (deleteTask(focusTask.task.id), toast('Missão excluída'))}
        />
      )}
      <TaskSheet task={editTask} onClose={() => setEditTask(null)} />

      <ColoCard />
      <section className="grid gap-3 hc-tasks" aria-label="Suas tarefas de hoje">
        <div className="hc-head">
          <button className="hc-head-btn hc-head-cal" onClick={() => setCal(true)} aria-label="Abrir o calendário de tarefas">
            <Glyph e="📅" size={24} />
          </button>
          <h2>
            {tasks.length - done > 0 ? (
              <>
                Faltam hoje <b>{tasks.length - done}</b>
              </>
            ) : (
              <>
                Concluído hoje <b>{done}/{tasks.length}</b>
              </>
            )}
          </h2>
          <button className="hc-head-btn" onClick={() => openCheckin()} aria-label="Como você está agora?">
            <Glyph e={day.mood ? MOODS[day.mood - 1].emoji : '😐'} size={24} />
          </button>
        </div>
        {byPart(tasks.filter((t) => !(t.id in day.done))).map(([id, label, items]) => (
          <div key={id} className="grid gap-2">
            <p className="hc-part">{label}</p>
            <ul className="grid gap-2.5">
              {items.map((t) => (
                <TaskRow key={t.id} task={t} done={t.id in day.done} kcal={kcalOf(s, t)} dir={dir} sub={t.at} onToggle={(el) => onToggle(t, el)} onOpen={(r) => setFocusTask({ task: t, rect: r })} onGrip={(e) => dragTask(t.id, e)} quiet />
              ))}
            </ul>
          </div>
        ))}
        {/* + para adicionar tarefas enquanto ainda tem tarefa para fazer (some quando acaba tudo) */}
        {tasks.length > 0 && done < tasks.length && (
          <div className="hc-add-row">
            <button className="hc-alldone-add is-small" onClick={() => setAddOpen(true)} aria-label="Adicionar tarefa">
              <Plus size={26} strokeWidth={3} />
            </button>
          </div>
        )}
        {tasks.length > 0 && done >= tasks.length && (
          // tudo feito: sem animação, só o "Uhuul!" e o + para adicionar mais
          <div className="hc-alldone is-done">
            <img className="hc-alldone-art" src={ILUSTRA.tarefasFeitas} alt="" draggable={false} />
            <p>
              <b>Uhuul!</b>
            </p>
            <button className="hc-alldone-add" onClick={() => setAddOpen(true)} aria-label="Tarefas de hoje concluídas. Adicionar mais tarefas">
              <Plus size={30} strokeWidth={3} />
            </button>
            <ShareDay done={done} />
          </div>
        )}
        {!tasks.length && (
          <div className="hc-alldone">
            <PetAct t="curioso" size={110} quiet />
            <p>Nenhuma tarefa para hoje ainda.</p>
            <button className="hc-alldone-add" onClick={() => setAddOpen(true)} aria-label="Adicionar tarefa">
              <Plus size={30} strokeWidth={3} />
            </button>
          </div>
        )}
        <AddTaskSheet open={addOpen} onClose={() => setAddOpen(false)} />
      </section>
      <WidgetTip />
      <FriendsBanner onInvite={onInvite} />

      <details className="hc-more" open={moreOpen} onToggle={(e) => setMoreOpen((e.target as HTMLDetailsElement).open)}>
        <summary>
          <span>Mais para hoje</span>
          <small>água, trilha, relatórios e mais</small>
        </summary>
        <div className="grid gap-4 pt-3">
          <PlusWeeklyCard />
          <WaterCard />
          <TrailCard />
          {introDay(s) > 3 && <MoonTeaser onGo={onArenas} />}
          {introDay(s) > 3 && <StreakRepairCard />}
          {introDay(s) > 2 && <WeekReportCard />}
          <MealCard s={s} />
          <JourneyCard s={s} onOpen={onEvolution} onCalm={(a) => (requestTool(a), onGo('bem-estar'))} />
        </div>
      </details>
      <TaskCalendar open={cal} onClose={() => setCal(false)} />

      <AdventureModal result={result} onClose={() => setResult(null)} />
      <TrekStart open={trekStart} onClose={() => setTrekStart(false)} />
      <TrekUnpack result={trekResult} onClose={() => setTrekResult(null)} />
    </div>
  );
}

/** A casa é mais larga que a tela: arrasta para os lados (com o dedo ou o mouse). Começa no meio. */
/**
 * Lá fora combina com a casa: com móveis de inverno o quintal fica nevado, com os de praia vira praia, com os de
 * jardim fica florido. Sem coleção, segue a arena onde ele mora (montanhas nevadas, paraíso tropical, jardim).
 */
function yardThemeOf(house: { items: { itemId: string }[]; wallpaper: string; floor: string }, arena: string): YardTheme {
  const n = { inverno: 0, praia: 0, jardim: 0 };
  for (const it of house.items) {
    const th = itemById(it.itemId)?.theme;
    if (th && th in n) n[th as keyof typeof n]++;
  }
  const best = (Object.keys(n) as (keyof typeof n)[]).sort((a, b) => n[b] - n[a])[0];
  if (n[best] >= 2) return best === 'inverno' ? 'neve' : best;
  return arena === 'neve' ? 'neve' : arena === 'tropical' ? 'praia' : arena === 'jardim' ? 'jardim' : 'prado';
}


/** A pessoa escolhe quantas missões quer fazer por dia. */
function DayGoalSheet({ open, onClose, total }: { open: boolean; onClose: () => void; total: number }) {
  const s = useApp();
  const goal = dayGoalOf(s, total);
  const opts = Array.from(new Set([1, 2, 3, 4, 5, 6, 8, 10, total].filter((n) => n > 0 && n <= Math.max(total, 1)))).sort((a, b) => a - b);
  return (
    <Sheet open={open} onClose={onClose} title="Sua meta do dia">
      <div className="grid gap-3 pb-2">
        <p className="text-[14px] text-muted">Quantas missões você quer fazer por dia? Comece pequeno: bater uma meta leve todo dia vale mais que uma meta enorme.</p>
        <div className="grid grid-cols-4 gap-2">
          {opts.map((n) => (
            <button key={n} className={`goal-opt ${n === goal ? 'is-on' : ''}`} onClick={() => (setDayGoal(n), toast(`Meta: ${n} ${n === 1 ? 'missão' : 'missões'} por dia`))}>
              <b>{n}</b>
              <small>{n === total ? 'todas' : n === 1 ? 'missão' : 'missões'}</small>
            </button>
          ))}
        </div>
        <p className="text-[12px] text-muted">Você tem {total} missões hoje. Dá para adicionar ou tirar missões na aba Missões.</p>
      </div>
    </Sheet>
  );
}

export function AdventureModal({ result, onClose }: { result: AdventureResult | null; onClose: () => void }) {
  const s = useApp();
  const place = result ? placeById(result.placeId) : null;
  const find = place?.finds.find((f) => f.id === result?.find);
  return (
    <Modal open={!!result} onClose={onClose} label="Volta da aventura">
      {result && place && (
        <div>
          <PasseioScene place={place.id} height={190} className="rounded-t-[28px]" />
          <div className="grid gap-3 p-5 pt-4">
            <p className="font-display text-[26px] font-bold leading-tight">{place.name}</p>
            <p className="text-[17px] leading-relaxed">
              {s.profile.name ? `${s.profile.name}, ${result.story[0].toLowerCase()}${result.story.slice(1)}` : result.story}
            </p>
            <p className="font-display text-[18px] font-semibold text-muted">Com carinho, {s.pet.name}</p>
            <div className="flex flex-wrap gap-2">
              <span className="chip chip-gem">+{result.coins} lumis</span>
              {result.bag > 0 && (
                <span className="chip chip-gold">
                  <LumiBag size={20} /> Achou um saquinho: +{result.bag} lumis
                </span>
              )}
              <span className="chip chip-plain">+{result.xp} XP</span>
              {find && (
                <span className="chip chip-leaf">
                  <Glyph e={find.emoji} size={18} /> Achadinho novo: {find.name}
                </span>
              )}
            </div>
            <button className="btn btn-primary" onClick={onClose}>
              Que aventura!
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

/**
 * Na Lua ele não encosta no chão: fica flutuando no ar, indo de um lado pro outro bem devagar, com cara de surpresa.
 * Três movimentos separados para não parecer um vaivém mecânico: a deriva para os lados (10,4 s), um sobe e desce
 * leve num ritmo que não bate com ela (3,8 s), e a inclinação que acompanha a direção, mais forte no meio do
 * caminho, quando ele está mais rápido. A sombra lá no chão segue para os lados e diminui quando ele sobe.
 */
function MoonFloat({ on, children }: { on: boolean; children: ReactNode }) {
  if (!on) return <>{children}</>;
  return (
    <div className="mf-x">
      <span className="mf-shadow" aria-hidden="true" />
      <div className="mf-y">
        <div className="mf-tilt">{children}</div>
      </div>
    </div>
  );
}
