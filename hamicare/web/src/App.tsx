import { PlanetMap } from './components/Planets';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DuoSync } from './components/Duo';
import { BackButton } from './components/BackButton';
import { RecapScreen } from './components/Recap';
import { recapDue, recapPick } from './lib/recap';
import { MoodCheckinHost } from './components/MoodCheckin';
import { Sheet, Toaster, toast } from './components/ui';
import { CelebrationModal, DailyWelcome, StreakScreen } from './components/Celebrate';
import { LevelUpScreen } from './components/LevelUp';
import { TabIcon, type TabId } from './components/TabIcon';
import { Home } from './screens/Home';
import { GrowthContext, PetMotion } from './components/Hamster';
import { careDays, growthOf } from './logic/growth';
import { Activities } from './screens/Activities';
import { World, type WorldTab } from './screens/World';
import type { FriendsTab } from './screens/Friends';
import { Wellbeing } from './screens/Wellbeing';
import { Grow, GrowHost } from './screens/Grow';
import { StoreTab } from './screens/StoreTab';
import { BagTab } from './screens/BagTab';
import { LumbiTab, type ShareDraft } from './screens/Friends';
import type { LumbiSec } from './screens/social/LumbiTop';
import { Onboarding } from './screens/Onboarding';
import { SettingsSheet } from './screens/Settings';
import { Evolution } from './screens/Evolution';
import { OfertaHost } from './components/OfertaPlus';
import { CUPOM_LIGADO } from './lib/oferta';
import { PedeHost } from './components/PedePorMim';
import { ClareiraHost } from './components/quintal/AreaAmigos';
import { abrirClareira } from './components/quintal/abrir';
import { GuardianHost } from './components/Guardian';
import { Paywall } from './screens/Paywall';
import { AccountSection, SyncChoiceModal } from './screens/Account';
import { AccountGate } from './components/AccountGate';
import { captureRef, useAccount } from './lib/account';
import { ConfirmEmailLink, ResetPassword } from './screens/ResetPassword';
import { LegalHost } from './components/Legal';
import { UpdateNotice } from './components/UpdateNotice';
import { getState, markWelcomed, onCelebrate, tick, todayKey, useApp, type Celebration } from './lib/store';
import { markReminded, pickReminder, reminderDue, showNotification } from './lib/notify';
import { syncProfile } from './lib/social';
import { captureInvite } from './lib/social/invite';
import { onUi } from './lib/bus';
import { AreasPage } from './components/Areas';
import { MenuScreen } from './components/Menu';
import { IdeasSheet } from './components/Ideas';
import { GrowMenu } from './components/GrowMenu';
import { MailScreen } from './components/Mail';
import { SeasonPass } from './components/Season';
import { WalletSheet } from './screens/Collection';
import { play, type SoundId } from './lib/sound';
import { isFresh, isUnlocked, markSeen, type Unlockable } from './lib/unlock';

type Tab = TabId;

const TABS: { id: Tab; label: string }[] = [
  { id: 'inicio', label: 'Início' },
  { id: 'crescer', label: 'Crescer' },
  { id: 'bem-estar', label: 'Bem-estar' },
  { id: 'loja', label: 'Loja' },
  { id: 'bolsa', label: 'Bolsa' },
  { id: 'amigos', label: 'Lumbi' },
];
/** Telas que não ficam na barra (abrem pelo Início, pelo Crescer, pelo menu ou por atalhos). */
const HIDDEN: Tab[] = ['atividades', 'mundo'];
/** Qual aba fica acesa na barra quando a tela é uma das escondidas. */
const LIT: Partial<Record<Tab, Tab>> = { atividades: 'crescer', mundo: 'inicio' };

captureRef();

function initialTab(): Tab {
  // Link de convite (#amigo=HAMI-…): vai para Amigos com o código guardado.
  if (captureInvite()) return 'amigos';
  const h = location.hash.slice(1);
  return TABS.some((t) => t.id === h) || HIDDEN.includes(h as Tab) ? (h as Tab) : 'inicio';
}

export default function App() {
  const s = useApp();
  // Ao abrir o app já logado, confere a conta e liga o backup e a carteira do servidor
  // (antes isso só acontecia ao abrir Missões, Amigos ou Ajustes).
  const acc = useAccount();
  const account = <AccountSection />;
  // Conta obrigatória: quem usa o app instalado sem conta vê a tela de criar conta (só some com a conta
  // criada; se o servidor cair na hora, dá para continuar e ela volta na próxima vez que abrir o app).
  const [skipAccount, setSkipAccount] = useState(false);
  const needAccount = acc.ready && acc.online && !acc.user && !skipAccount;
  const [tab, setTab] = useState<Tab>(initialTab);
  /** Menu do Crescer: abre ao tocar em Crescer na barra (como uma gaveta de opções). */
  const [growMenu, setGrowMenu] = useState(false);
  /** De onde a pessoa abriu as Missões pelo menu do Crescer: o voltar leva de volta para lá. */
  const [missionsFrom, setMissionsFrom] = useState<Tab | null>(null);
  const [settings, setSettings] = useState(false);
  const [planets, setPlanets] = useState(false);
  const [menu, setMenu] = useState(false);
  // Mural de ideias (pelo menu ou pelo link #ideias dos e-mails).
  const [ideas, setIdeas] = useState(() => location.hash === '#ideias');
  const [mail, setMail] = useState(false);
  const [areasOpen, setAreasOpen] = useState(false);
  const [season, setSeason] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const [plus, setPlus] = useState(false);
  /** Veio do cupom: os planos abrem direto na escolha. */
  const [planos, setPlanos] = useState(false);
  const fechaPlus = () => (setPlus(false), setPlanos(false));
  const [evolution, setEvolution] = useState(false);
  const [share, setShare] = useState<ShareDraft>(null);
  const [gift, setGift] = useState<string | null>(null);
  const [worldTab, setWorldTab] = useState<WorldTab | undefined>();
  const goRef = useRef<(t: Tab, w?: WorldTab, f?: FriendsTab, sec?: LumbiSec) => void>(() => {});
  const [friendsTab, setFriendsTab] = useState<FriendsTab | undefined>();
  /** Que lado da aba do Lumbi abrir (a contagem refaz a tela quando o pedido chega com ela já aberta). */
  const [lumbiSec, setLumbiSec] = useState<{ sec: LumbiSec; n: number }>({ sec: 'lumbi', n: 0 });
  const [queue, setQueue] = useState<Celebration[]>([]);
  const themeSet = useRef(false);

  // Tema e cor de destaque
  useEffect(() => {
    const root = document.documentElement;
    if (s.settings.theme === 'claro' || s.settings.theme === 'escuro') {
      root.setAttribute('data-theme', s.settings.theme === 'claro' ? 'light' : 'dark');
      themeSet.current = true;
    } else if (themeSet.current) {
      root.removeAttribute('data-theme');
      themeSet.current = false;
    }
    root.setAttribute('data-accent', s.settings.accent);
  }, [s.settings.theme, s.settings.accent]);

  // Cada aba tem a sua cor de fundo (o começo também).
  useEffect(() => {
    document.documentElement.setAttribute('data-screen', s.onboarded ? tab : 'onboarding');
  }, [tab, s.onboarded]);

  // Ao terminar o começo, o Início abre do topo.
  useEffect(() => {
    if (s.onboarded) window.scrollTo({ top: 0 });
  }, [s.onboarded]);

  // O tempo passa para o Lumbi (fome, sono, pesagem semanal) e os lembretes chegam no horário.
  useEffect(() => {
    tick();
    const id = setInterval(() => {
      tick();
      const st = getState();
      if (reminderDue(st)) {
        const r = pickReminder(st);
        markReminded();
        if (r) showNotification(r.text, toast);
      }
    }, 60_000);
    const onVisible = () => document.visibilityState === 'visible' && tick();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  useEffect(() => onCelebrate((c) => setQueue((q) => [...q, c])), []);

  // Retrospectiva do mês: nos primeiros dias do mês, depois do check-in de humor, abre sozinha uma vez.
  const [recap, setRecap] = useState<string | null>(null);
  const moodToday = s.days[todayKey()]?.mood;
  useEffect(() => {
    if (!moodToday || recap) return;
    const due = recapDue(s, todayKey());
    if (!due) return;
    const t = setTimeout(() => setRecap(due), 1200);
    return () => clearTimeout(t);
  }, [moodToday]); // eslint-disable-line react-hooks/exhaustive-deps

  // Atalhos pedidos por outras telas (menu, correio, trilha…).
  useEffect(
    () =>
      onUi((t) => {
        if (t === 'plus') setPlus(true);
        else if (t === 'menu') setMenu(true);
        else if (t === 'ajustes') setSettings(true);
        else if (t === 'correio') setMail(true);
        else if (t === 'temporada') setSeason(true);
        else if (t === 'evolucao') setEvolution(true);
        else if (t === 'carteira') setWalletOpen(true);
        else if (t === 'amigos') goRef.current('amigos', undefined, undefined, 'amigos');
        else if (t === 'planetas') setPlanets(true);
        else if (t === 'missoes') setTab('atividades');
        else if (t === 'bemestar') setTab('bem-estar');
        else if (t === 'mundo') setTab('mundo');
        else if (t === 'hami') goRef.current('amigos', undefined, undefined, 'lumbi');
        else if (t === 'areas') setAreasOpen(true);
        else if (t === 'loja') setTab('loja');
        else if (t === 'retrospectiva') setRecap(recapPick(getState(), todayKey()));
        else if (t === 'ideias') setIdeas(true);
      }),
    [],
  );

  // Perfil público (nome, roupa, casa, nível) acompanha as mudanças.
  useEffect(() => {
    const t = setTimeout(() => syncProfile(s), 1500);
    return () => clearTimeout(t);
  }, [s.profile.name, s.pet.name, s.pet.fur, s.pet.phase, s.pet.outfit, s.house, s.xp, s.privacy.requests, s.privacy.ranking, s.homeArena, s.game.maxLevel, s.bio, s.days, s.achievements]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onHash = () => {
      if (location.hash === '#ideias') setIdeas(true);
      setTab(initialTab());
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  function go(next: Tab, sub?: WorldTab, friendsSub?: FriendsTab, sec: LumbiSec = 'lumbi') {
    // Loja e armário saíram do Mundo: agora são abas próprias.
    if (next === 'mundo' && sub === 'loja') (next = 'loja'), (sub = undefined);
    // Arrumar a casa também: fica na Bolsa.
    if (next === 'mundo' && sub === 'casa') next = 'bolsa';
    if (next === 'mundo' && sub === 'armario') (next = 'bolsa'), (sub = undefined);
    if (next === 'loja' || next === 'bolsa' || next === 'mundo') markSeen(next);
    if (next !== 'atividades') setMissionsFrom(null);
    setTab(next);
    setWorldTab(sub);
    setFriendsTab(friendsSub);
    setLumbiSec((v) => ({ sec, n: v.n + 1 }));
    try {
      history.replaceState(null, '', `#${next}`);
    } catch {
      /* alguns visualizadores bloqueiam: a aba muda do mesmo jeito */
    }
    window.scrollTo({ top: 0 });
  }
  goRef.current = go;

  // Tamanho do Lumbi: cresce com os dias de cuidado.
  const growth = useMemo(() => growthOf(careDays(s.days)), [s.days]);

  // Som de cada comemoração quando ela aparece na tela.
  const head = queue[0];
  useEffect(() => {
    if (!head || !s.onboarded) return;
    const ids: Record<Celebration['type'], SoundId> = { level: 'nivel', achievement: 'conquista', phase: 'magia', weigh: 'aviso', goal: 'conquista', streak: 'ofensiva', grow: 'magia', plus: 'conquista' };
    play(ids[head.type]);
  }, [head]); // eslint-disable-line react-hooks/exhaustive-deps
  const welcomeNow = s.onboarded && s.welcomed !== todayKey() && !head;
  useEffect(() => {
    if (welcomeNow) play('bomdia');
  }, [welcomeNow]);

  if (!s.onboarded) {
    return (
      <GrowthContext.Provider value={growth.scale}>
        <Onboarding />
        <ResetPassword />
        <ConfirmEmailLink />
        <div className="relative z-[64]">
          <SyncChoiceModal />
        </div>
        <LegalHost />
        <Toaster />
      </GrowthContext.Provider>
    );
  }

  const shareTo = (draft: ShareDraft) => {
    setShare(draft);
    setEvolution(false);
    go('amigos');
  };
  // Primeiro dia simples: Loja e Bolsa aparecem na barra a partir do 2º dia (ver lib/unlock).
  const tabs = TABS.filter(({ id }) => !(id === 'loja' || id === 'bolsa') || isUnlocked(s, id));
  const current = queue[0];
  const showWelcome = s.welcomed !== todayKey() && !current;

  return (
    <GrowthContext.Provider value={growth.scale}>
      <main className="shell">
        {tab === 'inicio' && <PetMotion.Provider value={true}><Home onGo={go} onSettings={() => setMenu(true)} onEvolution={() => setEvolution(true)} onPlus={() => setPlus(true)} onWorld={(sub) => go('mundo', sub)} onBag={() => go('bolsa')} onInvite={abrirClareira} /></PetMotion.Provider>}
        {tab === 'atividades' && <Activities onShareTask={(task) => shareTo({ kind: 'atividade', task })} onPlus={() => setPlus(true)} onHome={() => go('inicio')} onBack={missionsFrom ? () => go(missionsFrom) : undefined} />}
        {tab === 'crescer' && <Grow onGo={(t) => go(t)} onPlus={() => setPlus(true)} />}
        {tab === 'loja' && <StoreTab onPlus={() => setPlus(true)} onGift={(id) => (setGift(id), go('amigos'))} />}
        {tab === 'bolsa' && <BagTab key={worldTab ?? 'bolsa'} inicio={worldTab === 'casa' ? 'arrumar' : 'roupas'} onStore={() => go('loja')} />}
        {tab === 'mundo' && <World onBack={() => go('inicio')} onPlus={() => setPlus(true)} />}
        {tab === 'bem-estar' && <PetMotion.Provider value={true}><Wellbeing onPlus={() => setPlus(true)} /></PetMotion.Provider>}
        {tab === 'amigos' && <LumbiTab key={lumbiSec.n} sec={lumbiSec.sec} initialTab={friendsTab} share={share} onShareDone={() => setShare(null)} giftItem={gift} onGiftDone={() => setGift(null)} account={account} />}
      </main>
      <nav className="tabbar" aria-label="Seções do app">
        <div className="tabbar-inner" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              className="tab"
              aria-current={(growMenu ? 'crescer' : (LIT[tab] ?? tab)) === id ? 'page' : undefined}
              aria-expanded={id === 'crescer' ? growMenu : undefined}
              onClick={() => (id === 'crescer' ? setGrowMenu((v) => !v) : (setGrowMenu(false), go(id)))}
            >
              <TabIcon id={id} />
              {(id === 'loja' || id === 'bolsa') && tab !== id && isFresh(s, id as Unlockable) && <span className="tab-dot" aria-label="Novidade" />}
              <span className="tab-label">{label}</span>
            </button>
          ))}
        </div>
      </nav>
      {evolution && <Evolution onClose={() => setEvolution(false)} onShare={(photo) => shareTo({ kind: 'foto', photo })} onPlus={() => setPlus(true)} />}
      <GrowMenu open={growMenu} onClose={() => setGrowMenu(false)} onGo={(t) => (setMissionsFrom(t === 'atividades' && tab !== 'atividades' ? tab : null), go(t))} />
      <GrowHost onPlus={() => setPlus(true)} />
      <MenuScreen open={menu} onClose={() => setMenu(false)} />
      <PlanetMap open={planets} onClose={() => setPlanets(false)} />
      <IdeasSheet open={ideas} onClose={() => (setIdeas(false), location.hash === '#ideias' && history.replaceState(null, '', location.pathname + location.search))} />
      <MailScreen open={mail} onClose={() => setMail(false)} />
      <AreasPage open={areasOpen ? 'todas' : null} onClose={() => setAreasOpen(false)} />
      <SeasonPass open={season} onClose={() => setSeason(false)} />
      <WalletSheet open={walletOpen} onClose={() => setWalletOpen(false)} />
      <SettingsSheet open={settings} onClose={() => setSettings(false)} onPlus={() => (setSettings(false), setPlus(true))} account={account} />
      <Sheet open={plus} onClose={fechaPlus} title="Lumbi+" top>
        <Paywall key={planos ? 'planos' : 'intro'} planos={planos} onClose={fechaPlus} />
      </Sheet>
      {current?.type === 'level' ? <LevelUpScreen c={current} onClose={() => setQueue((q) => q.slice(1))} /> : <CelebrationModal c={current} onClose={() => setQueue((q) => q.slice(1))} />}
      {current?.type === 'streak' && <StreakScreen count={current.count} hammer={current.hammer} onClose={() => setQueue((q) => q.slice(1))} onShare={(photo) => (setQueue((q) => q.slice(1)), shareTo({ kind: 'foto', photo }))} />}
      {showWelcome && !needAccount && <DailyWelcome onClose={markWelcomed} />}
      {needAccount && <AccountGate onSkip={() => setSkipAccount(true)} />}
      <ResetPassword />
      <ConfirmEmailLink />
      <div className="relative z-[64]">
        <SyncChoiceModal />
      </div>
      <LegalHost />
      {!showWelcome && !needAccount && <MoodCheckinHost />}
      <GuardianHost />
      <ClareiraHost onAmigos={() => go('amigos', undefined, 'amigos')} />
      <PedeHost quiet={showWelcome || needAccount || !!current} />
      <DuoSync />
      <BackButton atHome={tab === 'inicio'} goHome={() => go(tab === 'atividades' && missionsFrom ? missionsFrom : 'inicio')} />
      {recap && <RecapScreen month={recap} onClose={() => setRecap(null)} />}
      {CUPOM_LIGADO && <OfertaHost planos={plus && !planos} noInicio={tab === 'inicio' && !plus} quieto={showWelcome || needAccount || !!current || !!recap} onVer={() => (setPlanos(true), setPlus(true))} />}
      <UpdateNotice blocked={showWelcome || needAccount || !!current || !!recap} />
      <Toaster />
    </GrowthContext.Provider>
  );
}
