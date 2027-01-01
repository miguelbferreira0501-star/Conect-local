import { Alive } from '../components/LivePet';
import { useMemo, useState, type ReactNode } from 'react';
import { BatteryLow, BedDouble, Briefcase, Check, ChevronLeft, Clock, CloudRain, HeartHandshake, Home as HomeIcon, type LucideIcon, Moon, MoonStar, Plus as PlusIcon, Shuffle, Sparkles, Sun, Sunrise, Timer, Users, Waves, Wind, Zap } from 'lucide-react';
import { Carta } from '../components/marca/Carta';
import { CenaPergunta, CORES_RELOGIO, Ico, Relogio, Resposta, SimboloGenero, TONS } from '../components/marca/Pergunta';
import { TesteGratis, testeDaLoja } from '../components/marca/TesteGratis';
import { useLoja } from '../lib/iap';
import { Hamster } from '../components/Hamster';
import { FURS } from '../data/fur';
import { FurScene } from '../components/FurScene';
import { INCENTIVES, LIKES, MOODS, PET_NAME_IDEAS, TRAITS } from '../data/lines';
import { libById } from '../data/tasks';
import { JOURNEY_GRAMS, KCAL_PER_KG, REF_KG, checkJourneyGoal, defaultGoalKg, directionOf, isMinor, taskKcal } from '../logic/evolution';
import { completeOnboarding, getState, isPremium, starterPlan, useApp, type OnboardingAnswers } from '../lib/store';
import { CHALLENGES, habitPlan, type BestTime, type Challenge, type RoutineAns, type SleepAns } from '../logic/habitPlan';
import type { AgeGroup, Category, Incentive, Mood, PetGender, TraitId } from '../types';
import { fmtNum } from '../lib/util';
import { Paywall } from './Paywall';
import { StoryIntro } from '../components/StoryIntro';
import { Welcome } from '../components/Welcome';
import { PedeAvisos } from '../components/PedeAvisos';
import { LIFE_AREAS, LIFE_ORDER } from '../data/tasks';
import { AreaArt } from '../components/Areas';
import { Glyph } from '../components/art';
import { AREA_GOAL, AREAS, areaOf, areasFor } from '../logic/areas';
import { AccountGate } from '../components/AccountGate';
import antesChuva from '../assets/onboarding/antes-chuva.webp';
import depoisSol from '../assets/onboarding/depois-sol.webp';
import { isPreview, useAccount } from '../lib/account';
import { ILUSTRA, furLikeArt } from '../lib/ilustra';

type StepId = 'intro' | 'gender' | 'j1' | 'j2' | 'j3' | 'age' | 'goal' | 'body-data' | 'journey' | 'focus' | 'minutes' | 'likes' | 'incentive' | 'feeling' | 'challenges' | 'sleep' | 'routine' | 'when' | 'pet' | 'jeito' | 'name' | 'you' | 'plan' | 'avisos' | 'conta' | 'plus' | 'carta';

/** As telas de pergunta (cena, pergunta curta e cartões). */
const PERGUNTAS: StepId[] = ['gender', 'name', 'jeito', 'you', 'age', 'minutes', 'feeling', 'challenges', 'sleep', 'routine', 'when'];

export function Onboarding() {
  const s = useApp();
  const migrated = s.from === 'xodo';
  const [a, setA] = useState<OnboardingAnswers>(() => ({
    goal: 'habitos', focus: ['autocuidado', 'habitos'], minutes: 15, likes: [], incentive: 'carinho', feeling: 3, ageGroup: '18mais', tracking: false,
    weightKg: null, heightCm: null, goalKg: null, fur: getState().pet.fur, trait: 'carinhoso', petName: getState().pet.name, userName: getState().profile.name, body: 'equilibrado',
  }));
  const [ageSet, setAgeSet] = useState(false);
  const [guardianOk, setGuardianOk] = useState(false);
  const [consent, setConsent] = useState(false);
  const [i, setI] = useState(0);
  // Conta: obrigatória no app instalado (backup, amigos e o Plus ficam nela). Pula se já entrou, se é a
  // página de teste (sem servidor) ou se o servidor está fora do ar.
  const acc = useAccount();
  const [skipAccount, setSkipAccount] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  // Primeira tela (bolha + confete). Depois dela a história começa atrás das nuvens.
  const [welcome, setWelcome] = useState(!migrated);
  const askAccount = !isPreview() && !acc.user && !skipAccount && (!acc.ready || acc.online);
  const up = (patch: Partial<OnboardingAnswers>) => setA((x) => ({ ...x, ...patch }));
  const minor = isMinor(a.ageGroup);
  const dir = directionOf(a.goal, minor);
  const weightJourney = dir !== 'manter';

  // Depois da carta, o teste grátis: só quando a loja oferece mesmo (na página de prévia, sempre, para conferir a tela).
  const loja = useLoja();
  const [teste, setTeste] = useState(false);
  const temTeste = a.ageGroup === '18mais' && !isPremium(s) && (isPreview() || (!!acc.user && !!testeDaLoja(loja)));

  const steps: StepId[] = useMemo(() => {
    // Por enquanto só há a área de hábitos saudáveis: sem a pergunta de objetivo nem jornada de peso.
    // Primeiro o Lumbi (menino ou menina, nome, jeitinho), depois você, as áreas e a nossa jornada.
    const list: StepId[] = ['intro', 'gender', 'name', 'pet', 'jeito', 'you', 'age'];
    if (weightJourney) list.push('body-data', 'journey');
    list.push('focus', 'minutes', 'feeling', 'challenges', 'sleep', 'routine', 'when', 'j1', 'j2', 'j3', 'plan', 'avisos');
    if (askAccount) list.push('conta');
    // Criança não vê oferta.
    if (a.ageGroup !== 'ate12') list.push('plus');
    list.push('carta');
    return list;
  }, [weightJourney, askAccount, a.ageGroup]);
  const step = steps[Math.min(i, steps.length - 1)];
  const next = () => setI((n) => Math.min(n + 1, steps.length - 1));
  const back = () => setI((n) => Math.max(0, n - 1));
  const petName = a.petName.trim() || 'Lumbi';
  const kg = a.tracking && consent && a.weightKg ? a.weightKg : null;
  const goalKg = kg ? a.goalKg ?? defaultGoalKg(kg, dir) : null;
  const goalCheck = kg && goalKg ? checkJourneyGoal(kg, goalKg, dir, a.heightCm, minor) : { ok: true as const };
  const plan = useMemo(() => habitPlan(a, starterPlan(a)), [a]);
  const areas = areasFor(a.ageGroup, 'comeco');
  const chosenArea = areaOf(a.goal, minor);

  function finish() {
    completeOnboarding({ ...a, goalKg, tracking: a.tracking && consent && !minor });
  }

  const say = (text: ReactNode) => <h2 className="obx-q">{text}</h2>;
  const pergunta = PERGUNTAS.indexOf(step);
  const section = ['gender', 'name', 'pet', 'jeito'].includes(step) ? 'Sobre mim' : ['j1', 'j2', 'j3', 'plan'].includes(step) ? 'A nossa jornada' : 'Sobre você';
  const showPet = pergunta < 0 && !['plus', 'carta', 'focus', 'j1', 'j2', 'j3', 'pet', 'plan', 'avisos'].includes(step);

  if (teste) return <TesteGratis loja={loja} userId={acc.user?.id ?? null} fur={a.fur} onClose={finish} />;
  // "Já tenho conta" (celular novo): entra e traz o Lumbi da nuvem; se a conta ainda não tem Lumbi salvo,
  // continua o começo normalmente (já logado).
  if (loginOpen) return <AccountGate initialMode="entrar" fur={a.fur} petName={petName} gender={a.petGender} name={a.userName} ageGroup={a.ageGroup} onBack={() => setLoginOpen(false)} onDone={() => setLoginOpen(false)} />;
  // Quem chega pela primeira vez conhece o Lumbi numa pequena história antes das perguntas.
  if (step === 'intro' && !migrated && welcome)
    return <Welcome onStart={() => setWelcome(false)} onLogin={!isPreview() && !acc.user && (!acc.ready || acc.online) ? () => setLoginOpen(true) : undefined} />;
  if (step === 'intro' && !migrated) return <StoryIntro onDone={next} entrance />;
  if (step === 'conta')
    return (
      <AccountGate
        fur={a.fur}
        petName={petName} gender={a.petGender}
        name={a.userName}
        ageGroup={a.ageGroup}
        onBack={back}
        onDone={(r) => r !== 'nuvem' && next()}
        onSkip={() => setSkipAccount(true)}
      />
    );

  return (
    <div className={`shell obx ${pergunta < 0 ? 'grid content-start gap-4 !pb-10' : `pq is-${TONS[pergunta % TONS.length]}`}`}>
      <div className="obx-top">
        <button className="obx-back" onClick={back} disabled={i <= 1} aria-label="Voltar" style={{ visibility: i <= 1 ? 'hidden' : 'visible' }}>
          <ChevronLeft size={20} />
        </button>
        <div className="obx-bar" role="progressbar" aria-label="Progresso do começo" aria-valuemin={0} aria-valuemax={steps.length - 1} aria-valuenow={i}>
          <span style={{ width: `${(i / (steps.length - 1)) * 100}%` }} />
        </div>
      </div>
      {pergunta < 0 ? <p className="obx-section">{section}</p> : <CenaPergunta key={`cena-${step}`} fur={a.fur} label={petName} />}

      {/* Na tela do Plus o Lumbi aparece lá dentro, de cartola: aqui em cima ficaria repetido. */}
      {showPet && (
        <div className="obx-pet-hop flex justify-center" key={`pet-${step}`}>
          <Alive><Hamster fur={a.fur} grams={JOURNEY_GRAMS[dir].start} phase={0} mood="feliz" outfit={{ chapeu: null, oculos: null, roupa: null, acessorio: null }} size={104} gesto="tchau" label={petName} /></Alive>
        </div>
      )}

      <div className={pergunta < 0 ? 'obx-step grid gap-3' : 'pq-corpo'} key={step}>
        {step === 'intro' && (
          <>
            {say(migrated ? <>Oi de novo! O {s.pet.name || 'Xodó'} virou um cachorrinho: o <b>Lumbi</b>. Seus pontos, itens e diário vieram junto. Me responde umas perguntinhas?</> : <>Zzz… Oi! Eu sou o <b>Lumbi</b>. A gente cuida um do outro: posso <b>emagrecer ou ganhar peso junto com você</b>, te ajudar com <b>hábitos saudáveis</b> ou com a <b>ansiedade</b>. Você escolhe.</>)}
            <p className="text-center text-[14px] text-muted">São perguntas rápidas. Dá pra mudar tudo depois.</p>
            <button className="btn btn-primary" onClick={next}>
              {migrated ? 'Vamos lá' : 'Acordar o Lumbi'}
            </button>
          </>
        )}

        {step === 'gender' && (
          <>
            {say('Eu sou menino ou menina?')}
            <div className="pq-ops" role="radiogroup" aria-label="Menino ou menina">
              {(
                [
                  ['menino', 'Menino'],
                  ['menina', 'Menina'],
                  ['outro', 'Tanto faz'],
                ] as [PetGender, string][]
              ).map(([g, t]) => (
                <Resposta key={g} on={a.petGender === g} onClick={() => up({ petGender: g })} icone={<SimboloGenero de={g} />} titulo={t} />
              ))}
            </div>
            <Continuar onClick={next} disabled={!a.petGender} />
          </>
        )}

        {step === 'j1' && (
          <>
            {say(<>Vou montar com você uma lista de autocuidado de <b>passos pequenos</b></>)}
            {furLikeArt(a.fur) ? (
              <img className="obx-pic" src={ILUSTRA.boasVindas2} alt="" draggable={false} />
            ) : (
              <div className="obx-art obx-board">
                <svg viewBox="0 0 300 170" aria-hidden="true">
                  <rect x="6" y="6" width="288" height="158" rx="14" fill="#C98A5A" />
                  <rect x="16" y="16" width="268" height="138" rx="8" fill="#2F4A3E" />
                  {[0, 1, 2].map((k) => (
                    <g key={k} transform={`translate(34 ${38 + k * 38})`}>
                      <rect width="22" height="22" rx="5" fill="none" stroke="#F4F1E8" strokeWidth="3" />
                      {k < 2 && <path d="M5 11 l5 5 l9 -11" stroke="#9FE3B1" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
                      <rect x="36" y="7" width={k === 1 ? 120 : 150} height="8" rx="4" fill="#F4F1E8" opacity="0.85" />
                    </g>
                  ))}
                </svg>
                <span className="obx-board-pet">
                  <Hamster fur={a.fur} size={118} idle={false} growth={1} mood="feliz" outfit={{ chapeu: null, oculos: 'redondos', roupa: null, acessorio: null }} label="" />
                </span>
              </div>
            )}
            <p className="obx-note">Hábitos curtinhos, feitos quase todo dia, são mais fáceis de manter do que mudanças grandes de uma vez. A gente vai no seu ritmo.</p>
            <button className="btn btn-primary" onClick={next}>
              Continuar
            </button>
          </>
        )}

        {step === 'j2' && (
          <div className={`obx-full ${furLikeArt(a.fur) ? 'is-pic' : ''}`} role="group" aria-label="Vamos juntos">
            {furLikeArt(a.fur) && <img className="obx-full-pic" src={ILUSTRA.boasVindas1} alt="" draggable={false} />}
            <h2>Vamos agir juntos e trazer de volta o seu brilho!</h2>
            {!furLikeArt(a.fur) && (
              <span className="obx-full-pet">
                <Alive><Hamster fur={a.fur} size={190} growth={1} mood="feliz" outfit={{ chapeu: null, oculos: null, roupa: null, acessorio: 'medalha' }} label="" /></Alive>
              </span>
            )}
            <button className="obx-full-btn" onClick={next}>
              Continuar
            </button>
          </div>
        )}

        {step === 'j3' && (
          <>
            {say('Vou te ajudar a ter mais calma, aos pouquinhos')}
            <div className="obx-cmp">
              <figure className="obx-cmp-card is-before">
                <img src={antesChuva} alt="O Lumbi triste num banco de praça, num dia de chuva" draggable={false} />
                <figcaption>Hoje</figcaption>
              </figure>
              <figure className="obx-cmp-card is-after">
                <img src={depoisSol} alt="O Lumbi sorrindo no mesmo banco, com sol e arco-íris" draggable={false} />
                <figcaption>Juntinhos</figcaption>
              </figure>
            </div>
            <p className="obx-note">Deixar para trás o estresse e a correria do dia, com respirações, pausas e um amigo do lado.</p>
            <button className="btn btn-primary" onClick={next}>
              Sim, posso
            </button>
          </>
        )}

        {step === 'age' && (
          <>
            {say('Quantos anos você tem?')}
            <p className="pq-dica">Assim o app fica mais seguro pra você.</p>
            <div className="pq-ops" role="radiogroup" aria-label="Sua idade">
              {([
                ['ate12', 'Até 12 anos', '👶'],
                ['13a17', '13 a 17 anos', '🧒'],
                ['18mais', '18 anos ou mais', '🧑'],
              ] as [AgeGroup, string, string][]).map(([g, t, e]) => (
                <Resposta key={g} on={ageSet && a.ageGroup === g} onClick={() => (up({ ageGroup: g, goal: 'habitos' }), setAgeSet(true), setGuardianOk(false))} icone={<Glyph e={e} size={34} />} titulo={t} />
              ))}
            </div>
            {ageSet && a.ageGroup === 'ate12' && (
              <label className="pq-aceite" htmlFor="guardian">
                <input id="guardian" type="checkbox" className="mt-1 h-5 w-5 accent-[var(--accent)]" checked={guardianOk} onChange={(e) => setGuardianOk(e.target.checked)} />
                <span>Sou o adulto responsável, li como o app funciona e autorizo o uso. (Para menores de 13, amigos e grupos ficam desligados.)</span>
              </label>
            )}
            {ageSet && minor && a.ageGroup !== 'ate12' && <p className="pq-dica">Para quem tem menos de 18, a jornada é só de hábitos e movimento, sem peso nem calorias.</p>}
            <Continuar onClick={next} disabled={!ageSet || (a.ageGroup === 'ate12' && !guardianOk)} />
          </>
        )}

        {step === 'goal' && (
          <>
            {say(<>Em que área você quer que eu te ajude? <b>Dá pra trocar depois</b>, quando quiser.</>)}
            {areas.map((ar) => (
              <Opt
                key={ar}
                on={chosenArea === ar}
                onClick={() => (up({ goal: AREA_GOAL[ar], goalKg: null, focus: ar === 'calma' ? ['emocional'] : ar === 'habitos' ? ['autocuidado', 'habitos'] : a.focus }), next())}
                emoji={AREAS[ar].emoji}
                title={AREAS[ar].label}
                sub={AREAS[ar].desc}
                big
              />
            ))}
          </>
        )}

        {step === 'body-data' && (
          <>
            {say(<>Pra eu {dir === 'perder' ? 'emagrecer' : 'ganhar peso'} <b>na medida certa</b> com você, me conta seu peso e sua meta? Fica só com você.</>)}
            <Opt on={a.tracking} onClick={() => up({ tracking: true })} emoji="⚖️" title="Informar meu peso e minha meta" sub="As calorias ficam sob medida pra você" />
            {a.tracking && (
              <div className="card grid gap-3 p-4">
                <div className="grid grid-cols-2 gap-2">
                  <label className="grid gap-1" htmlFor="ob-kg">
                    <span className="text-[13px] font-extrabold">Peso hoje (kg)</span>
                    <input id="ob-kg" className="field" inputMode="decimal" placeholder="Ex.: 82" onChange={(e) => up({ weightKg: Number(e.target.value.replace(',', '.')) || null })} />
                  </label>
                  <label className="grid gap-1" htmlFor="ob-goal">
                    <span className="text-[13px] font-extrabold">Meta (kg)</span>
                    <input id="ob-goal" className="field" inputMode="decimal" placeholder={a.weightKg ? fmtNum(defaultGoalKg(a.weightKg, dir)) : 'Ex.: 78'} onChange={(e) => up({ goalKg: Number(e.target.value.replace(',', '.')) || null })} />
                  </label>
                  <label className="col-span-2 grid gap-1" htmlFor="ob-cm">
                    <span className="text-[13px] font-extrabold">Altura (cm), opcional</span>
                    <input id="ob-cm" className="field" inputMode="numeric" placeholder="Ex.: 168" onChange={(e) => up({ heightCm: Number(e.target.value) || null })} />
                  </label>
                </div>
                {!a.goalKg && a.weightKg && <p className="text-[13px] text-muted">Sem meta? Eu sugiro {fmtNum(defaultGoalKg(a.weightKg, dir))} kg (5% do seu peso), um primeiro passo que já faz diferença.</p>}
                {!goalCheck.ok && <p className="rounded-2xl bg-gold-soft p-3 text-[14px] font-bold">{goalCheck.reason}</p>}
                <label className="flex items-start gap-3 text-[14px]" htmlFor="ob-consent">
                  <input id="ob-consent" type="checkbox" className="mt-1 h-5 w-5 accent-[var(--accent)]" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                  <span>Autorizo o Lumbi a guardar esses dados só para mim. Eles nunca aparecem para amigos, e eu posso apagar tudo nos Ajustes.</span>
                </label>
                <button className="btn btn-primary" onClick={next} disabled={!consent || !(a.weightKg && a.weightKg > 25 && a.weightKg < 400) || !goalCheck.ok}>
                  Salvar e continuar
                </button>
              </div>
            )}
            <Opt on={!a.tracking} onClick={() => (up({ tracking: false }), next())} emoji="🙈" title="Prefiro não informar" sub={`Eu uso uma estimativa (${REF_KG} kg e meta de 5%)`} />
          </>
        )}

        {step === 'journey' && (
          <>
            {say(<>Fechado! A gente vai {dir === 'perder' ? 'emagrecer' : 'ganhar peso'} <b>juntos</b>. Olha como vai ser:</>)}
            <div className="card grid gap-3 p-4">
              <div className="flex items-end justify-around">
                <div className="grid justify-items-center">
                  <Hamster fur={a.fur} grams={JOURNEY_GRAMS[dir].start} size={92} idle={false} />
                  <span className="text-[13px] font-extrabold">Hoje · {JOURNEY_GRAMS[dir].start} g</span>
                </div>
                <span className="pb-10 text-[28px]" aria-hidden="true">➜</span>
                <div className="grid justify-items-center">
                  <Alive><Hamster fur={a.fur} grams={JOURNEY_GRAMS[dir].goal} mood="feliz" size={92} /></Alive>
                  <span className="text-[13px] font-extrabold">Na meta · {JOURNEY_GRAMS[dir].goal} g</span>
                </div>
              </div>
              <p className="text-[15px] leading-snug">
                {dir === 'perder' ? (
                  <>Cada missão de hábito saudável tira calorias de nós dois, do mesmo tanto.</>
                ) : (
                  <>Eu cresço com o que você come acima da sua referência no <b>Cardápio de hoje</b>. As missões são hábitos que ajudam o corpo a ganhar massa.</>
                )}{' '}
                Quando você chegar {goalKg ? <>aos <b>{fmtNum(goalKg)} kg</b></> : 'na sua meta'}, eu chego aos <b>{JOURNEY_GRAMS[dir].goal} g</b>.
              </p>
              <div className="grid gap-1.5">
                {(dir === 'perder' ? ['caminhada', 'passos', 'escada'] : ['forca', 'sono', 'agua']).map((id) => {
                  const t = libById(id)!;
                  return (
                    <p key={id} className="flex items-center gap-2 rounded-2xl bg-surface2 px-3 py-2 text-[14px] font-bold">
                      <Glyph e={t.emoji} size={28} />
                      <span className="min-w-0 flex-1">{t.title}</span>
                      {dir === 'perder' ? (
                        <span className="kcal-chip">−{taskKcal(t, dir, kg ?? REF_KG)} kcal</span>
                      ) : (
                        <span className="kcal-chip kcal-gain">hábito</span>
                      )}
                    </p>
                  );
                })}
              </div>
              <p className="text-[12px] text-muted">A comida fica no Cardápio de hoje, no Início. São estimativas ({fmtNum(KCAL_PER_KG)} kcal ≈ 1 kg). Até {dir === 'perder' ? 800 : 700} kcal contam por dia: exagerar não acelera, e descanso não tira nada.</p>
            </div>
            <button className="btn btn-primary" onClick={next}>
              Bora juntos!
            </button>
          </>
        )}

        {step === 'focus' && (
          <>
            <h2 className="ob-areas-title">
              Em quais <span>áreas</span> você quer começar?
            </h2>
            <p className="text-center text-[14px] text-muted">Escolha uma ou mais. Cada área traz missões prontas, e você muda quando quiser.</p>
            <div className="ob-areas">
              {LIFE_ORDER.map((ar) => {
                const on = (a.lifeAreas ?? []).includes(ar);
                const L = LIFE_AREAS[ar];
                return (
                  <button
                    key={ar}
                    className={`ob-area ob-area-img ${on ? 'is-on' : ''}`}
                    aria-label={L.label}
                    style={{ ['--tone' as string]: L.tone }}
                    aria-pressed={on}
                    onClick={() => {
                      const cur = a.lifeAreas ?? [];
                      const list = on ? cur.filter((x) => x !== ar) : [...cur, ar];
                      up({ lifeAreas: list, focus: [...new Set(list.flatMap((x) => LIFE_AREAS[x].focus))] as Category[] });
                    }}
                  >
                    <AreaArt area={ar} />
                    <span className="ob-area-check" aria-hidden="true">
                      {on ? <Check size={16} strokeWidth={3.5} /> : <PlusIcon size={16} strokeWidth={3.5} />}
                    </span>
                  </button>
                );
              })}
            </div>
            <button className="btn btn-primary" onClick={next} disabled={!(a.lifeAreas ?? []).length}>
              Continuar
            </button>
            <button className="btn btn-ghost" onClick={() => (up({ lifeAreas: ['saude'], focus: ['fitness', 'habitos'] }), next())}>
              Escolher depois
            </button>
          </>
        )}

        {step === 'minutes' && (
          <>
            {say('Quanto tempo por dia?')}
            <p className="pq-dica">É o seu tempinho de cuidado. Dá pra mudar depois.</p>
            <div className="pq-ops" role="radiogroup" aria-label="Tempo por dia">
              {(
                [
                  [5, '5 minutinhos', 'O básico já conta muito'],
                  [15, '15 minutos', 'Dá pra fazer bastante coisa'],
                  [30, '30 minutos', 'Um bom tempo pra você'],
                  [60, '1 hora ou mais', 'No seu ritmo'],
                ] as [number, string, string][]
              ).map(([m, t, sub], k) => (
                <Resposta key={m} on={a.minutes === m} onClick={() => up({ minutes: m })} icone={<Relogio min={m} c={CORES_RELOGIO[k]} />} titulo={t} sub={sub} />
              ))}
            </div>
            <Continuar onClick={next} />
          </>
        )}

        {step === 'likes' && (
          <>
            {say('Que tipo de movimento você curte? (Se nenhum, tudo bem: pula!)')}
            <div className="grid grid-cols-2 gap-2">
              {LIKES.map((l) => (
                <button key={l.id} className="opt !min-h-[52px] !px-3" aria-pressed={a.likes.includes(l.id)} onClick={() => up({ likes: a.likes.includes(l.id) ? a.likes.filter((x) => x !== l.id) : [...a.likes, l.id] })}>
                  <Glyph e={l.emoji} size={30} /> {l.label}
                </button>
              ))}
            </div>
            <button className="btn btn-primary" onClick={next}>
              {a.likes.length ? 'Continuar' : 'Pular'}
            </button>
          </>
        )}

        {step === 'incentive' && (
          <>
            {say('Que tipo de incentivo funciona melhor pra você?')}
            {(Object.keys(INCENTIVES) as Incentive[]).map((k) => (
              <Opt key={k} on={a.incentive === k} onClick={() => (up({ incentive: k }), next())} emoji={INCENTIVES[k].emoji} title={INCENTIVES[k].label} />
            ))}
          </>
        )}

        {step === 'feeling' && (
          <>
            {say('Como você está hoje?')}
            <div className="pq-ops is-juntas" role="radiogroup" aria-label="Como você está hoje">
              {[...MOODS].reverse().map((m) => (
                <Resposta key={m.value} on={a.feeling === m.value} onClick={() => up({ feeling: m.value as Mood })} icone={<Glyph e={m.emoji} size={32} />} titulo={m.label} />
              ))}
            </div>
            <Continuar onClick={next}>{a.feeling <= 2 && <p className="pq-dica">Obrigado por contar. A gente vai devagarinho.</p>}</Continuar>
          </>
        )}

        {step === 'challenges' && (
          <>
            {say('O que mais pesa hoje?')}
            <p className="pq-dica">Escolha até 3. É com isso que eu monto o seu plano.</p>
            <div className="pq-ops is-duas">
              {CHALLENGES.map((c) => {
                const on = (a.challenges ?? []).includes(c.id);
                return (
                  <Resposta
                    key={c.id}
                    varias
                    on={on}
                    disabled={!on && (a.challenges ?? []).length >= 3}
                    onClick={() => up({ challenges: on ? (a.challenges ?? []).filter((x) => x !== c.id) : [...(a.challenges ?? []), c.id] })}
                    icone={<Ico de={CH_ICON[c.id][0]} c={CH_ICON[c.id][1]} size={24} />}
                    titulo={c.label}
                  />
                );
              })}
            </div>
            <Continuar onClick={next} texto={(a.challenges ?? []).length ? 'Continuar' : 'Nada disso, pular'} />
          </>
        )}

        {step === 'sleep' && (
          <>
            {say('Como anda o seu sono?')}
            <div className="pq-ops" role="radiogroup" aria-label="Seu sono">
              {(
                [
                  ['bem', Moon, '#8F63D2', 'Durmo bem', 'Acordo com energia'],
                  ['demora', MoonStar, '#4A8FE0', 'Demoro pra pegar no sono', 'A cabeça não desliga'],
                  ['acorda', Clock, '#EE8A3C', 'Acordo no meio da noite', 'E às vezes fico pensando nas coisas'],
                  ['cansada', BedDouble, '#E8608A', 'Acordo sem energia', 'Mesmo dormindo bastante'],
                ] as [SleepAns, LucideIcon, string, string, string][]
              ).map(([v, I, c, t, sub]) => (
                <Resposta key={v} on={a.sleep === v} onClick={() => up({ sleep: v })} icone={<Ico de={I} c={c} />} titulo={t} sub={sub} />
              ))}
            </div>
            <Continuar onClick={next} disabled={!a.sleep} />
          </>
        )}

        {step === 'routine' && (
          <>
            {say('Como é a sua rotina?')}
            <div className="pq-ops" role="radiogroup" aria-label="Sua rotina">
              {(
                [
                  ['fora', Briefcase, '#B0713F', 'Trabalho ou estudo fora', 'Passo boa parte do dia na rua'],
                  ['casa', HomeIcon, '#EE8A3C', 'Fico mais em casa', 'Trabalho de casa ou estou em casa'],
                  ['cuidando', HeartHandshake, '#E8608A', 'Cuido de alguém', 'Filhos, família ou outra pessoa'],
                  ['varia', Shuffle, '#4A8FE0', 'Cada dia é de um jeito', 'Não tenho uma rotina fixa'],
                ] as [RoutineAns, LucideIcon, string, string, string][]
              ).map(([v, I, c, t, sub]) => (
                <Resposta key={v} on={a.routine === v} onClick={() => up({ routine: v })} icone={<Ico de={I} c={c} />} titulo={t} sub={sub} />
              ))}
            </div>
            <Continuar onClick={next} disabled={!a.routine} />
          </>
        )}

        {step === 'when' && (
          <>
            {say('Seu melhor horário?')}
            <div className="pq-ops" role="radiogroup" aria-label="Melhor momento">
              {(
                [
                  ['manha', Sunrise, '#EE8A3C', 'De manhã', 'Começar o dia com calma'],
                  ['tarde', Sun, '#E0A21B', 'À tarde', 'Uma pausa no meio do dia'],
                  ['noite', Moon, '#8F63D2', 'À noite', 'Desacelerar antes de dormir'],
                  ['varia', Timer, '#3FA66B', 'Quando der', 'Eu encaixo no meu tempo'],
                ] as [BestTime, LucideIcon, string, string, string][]
              ).map(([v, I, c, t, sub]) => (
                <Resposta key={v} on={a.bestTime === v} onClick={() => up({ bestTime: v })} icone={<Ico de={I} c={c} />} titulo={t} sub={sub} />
              ))}
            </div>
            <Continuar onClick={next} disabled={!a.bestTime} />
          </>
        )}

        {step === 'pet' && (
          <>
            {say('Qual é a cor do meu pelinho?')}
            <FurScene className="fs-full" value={a.fur} furs={FURS.filter((f) => !f.price && !f.plus && !f.partner)} onPick={(f) => up({ fur: f.id })}>
              <button className="btn btn-primary" onClick={next}>
                Continuar
              </button>
            </FurScene>
          </>
        )}

        {step === 'jeito' && (
          <>
            {say('Como é o meu jeitinho?')}
            <div className="pq-ops is-juntas" role="radiogroup" aria-label="Jeitinho">
              {(Object.keys(TRAITS) as TraitId[]).map((t) => (
                <Resposta key={t} on={a.trait === t} onClick={() => up({ trait: t })} icone={<Glyph e={TRAITS[t].emoji} size={30} />} titulo={TRAITS[t].label} />
              ))}
            </div>
            <Continuar onClick={next} />
          </>
        )}

        {step === 'name' && (
          <form className="pq-form" onSubmit={(e) => (e.preventDefault(), a.petName.trim() && next())}>
            {say('Qual vai ser o meu nome?')}
            <p className="pq-dica">Você pode mudar quando quiser.</p>
            <label className="sr-only" htmlFor="ob-pet">
              Nome do cachorro
            </label>
            <input id="ob-pet" className="pq-campo" value={a.petName} maxLength={18} autoComplete="off" placeholder="Escreva um nome" onChange={(e) => up({ petName: e.target.value })} />
            <button type="button" className="pq-sorteio" onClick={() => up({ petName: PET_NAME_IDEAS.filter((n) => n !== a.petName)[Math.floor(Math.random() * (PET_NAME_IDEAS.length - 1))] })}>
              <Shuffle size={18} strokeWidth={2.6} /> Escolha por mim
            </button>
            <Continuar submit disabled={!a.petName.trim()} />
          </form>
        )}

        {step === 'you' && (
          <form className="pq-form" onSubmit={(e) => (e.preventDefault(), a.userName.trim() && next())}>
            {say('E você, como se chama?')}
            <label className="sr-only" htmlFor="ob-user">
              Seu nome ou apelido
            </label>
            <input id="ob-user" className="pq-campo" value={a.userName} maxLength={24} autoComplete="given-name" placeholder="Seu nome ou apelido" onChange={(e) => up({ userName: e.target.value })} />
            <Continuar submit texto={`Prazer, ${petName}!`} disabled={!a.userName.trim()} />
          </form>
        )}

        {step === 'plan' && (
          <>
            {say(<>Prontinho, {a.userName.trim()}! Este é o <b>seu plano de hábitos</b>.</>)}
            {!!(a.challenges ?? []).length && (
              <div className="obp-for">
                <span>Pensado para</span>
                {(a.challenges ?? []).map((c) => (
                  <b key={c}>{CHALLENGES.find((x) => x.id === c)?.label}</b>
                ))}
              </div>
            )}
            {migrated && s.tasks.length ? (
              <div className="card grid gap-2 p-4">
                {s.tasks.map((t) => (
                  <p key={t.id} className="flex items-center gap-3 font-bold">
                    <Glyph e={t.emoji} size={32} /> {t.title}
                  </p>
                ))}
              </div>
            ) : (
              <div className="obp-plan">
                {PLAN_PARTS.map(([part, label, Ico]) => {
                  const list = plan.filter((p) => (p.part ?? 'qualquer') === part);
                  if (!list.length) return null;
                  return (
                    <section key={part} className="obp-part">
                      <h3><Ico size={16} strokeWidth={2.4} /> {label}</h3>
                      {list.map((p) => {
                        const t = libById(p.id)!;
                        return (
                          <div key={p.id} className="obp-row">
                            <Glyph e={t.emoji} size={30} />
                            <span className="min-w-0">
                              <b>{t.title}</b>
                              <small>{p.why}</small>
                            </span>
                          </div>
                        );
                      })}
                    </section>
                  );
                })}
              </div>
            )}
            <p className="obp-note">
              <Sparkles size={15} strokeWidth={2.4} /> Começa pequeno de propósito: constância vale mais que intensidade. Dá pra editar tudo depois.
            </p>
            <p className="obp-care">O Lumbi ajuda na rotina, mas não substitui acompanhamento profissional. Se estiver muito difícil, o CVV atende de graça, 24h, no 188.</p>
            <button className="btn btn-primary" onClick={next}>
              Começar a jornada
            </button>
          </>
        )}

        {step === 'avisos' && <PedeAvisos pet={petName} onDone={next} />}
        {step === 'plus' && <Paywall fromOnboarding fur={a.fur} name={petName} onClose={next} />}
        {step === 'carta' && <Carta nome={a.userName.trim().split(' ')[0]} pet={petName} fur={a.fur} onClose={temTeste ? () => setTeste(true) : finish} />}
      </div>
    </div>
  );
}

function Opt({ on, onClick, emoji, title, sub, big }: { on: boolean; onClick: () => void; emoji: string; title: string; sub?: string; big?: boolean }) {
  return (
    <button className={`opt ${big ? 'opt-big' : ''}`} aria-pressed={on} onClick={onClick}>
      {emoji && <Glyph e={emoji} size={big ? 44 : 34} />}
      <span className="min-w-0">
        <span className="block leading-tight">{title}</span>
        {sub && <span className="block text-[13px] font-semibold text-muted">{sub}</span>}
      </span>
    </button>
  );
}

const CH_ICON: Record<Challenge, [LucideIcon, string]> = {
  ansiedade: [Wind, '#2FA7AE'],
  desanimo: [CloudRain, '#4A8FE0'],
  sono: [MoonStar, '#8F63D2'],
  energia: [BatteryLow, '#E25C55'],
  foco: [Zap, '#E0A21B'],
  autoestima: [Sparkles, '#E8608A'],
  solidao: [Users, '#3FA66B'],
  estresse: [Waves, '#EE8A3C'],
};

const PLAN_PARTS: [string, string, LucideIcon][] = [
  ['manha', 'Manhã', Sunrise],
  ['tarde', 'Tarde', Sun],
  ['noite', 'Noite', Moon],
  ['qualquer', 'Qualquer hora', Clock],
];

/** O botão azul, sempre embaixo. `children`: um recadinho logo acima dele. */
function Continuar({ onClick, disabled, texto = 'Continuar', submit, children }: { onClick?: () => void; disabled?: boolean; texto?: string; submit?: boolean; children?: ReactNode }) {
  return (
    <div className="pq-pe">
      {children}
      <button type={submit ? 'submit' : 'button'} className="pq-btn" onClick={onClick} disabled={disabled}>
        {texto}
      </button>
    </div>
  );
}
