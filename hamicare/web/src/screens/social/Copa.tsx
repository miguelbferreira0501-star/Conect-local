// Copa dos Lumbis: liga semanal só entre amigos (segunda a domingo). Cada dia vale até 100 patinhas, então
// ganha quem aparece mais vezes. Só presença e cuidado: nunca peso, calorias, humor ou diário.
// Aqui ficam o card do Início, a aba da Copa (em Lumbi) e o resultado da semana com os prêmios.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronRight, Share2, X } from 'lucide-react';
import { StickerTrophy } from '../../components/Stickers';
import { Glyph } from '../../components/art';
import { Hamster } from '../../components/Hamster';
import { Empty, Modal, Seed, toast } from '../../components/ui';
import { useSocial, socialBlocked } from '../../lib/social';
import { claimCopaPrize, copaPrizeClaimed, dayOf, todayKey, useApp } from '../../lib/store';
import { inviteLink } from '../../lib/social/invite';
import { refLink, shareOut } from '../../lib/shareOut';
import { COPA, PRIZE_LABEL, gapAhead, weekDays, type CopaPlayer } from '../../shared/copa';
import type { CopaView, PublicPet, SocialApi } from '../../lib/social/types';
import { Avatar } from './Post';
import { BigTrophy, Confetti, NextBar, Stat, WeekPills } from './CopaArt';
import { RankingTab } from './Ranking';

type Row = CopaPlayer<PublicPet>;
const ddmm = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
const patinhas = (n: number) => `${n} ${n === 1 ? 'patinha' : 'patinhas'}`;
const DOW = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
const MEDAL = ['🥇', '🥈', '🥉'];

/** Placar da Copa, recarregado quando a pessoa faz alguma coisa hoje. */
export function useCopa(api: SocialApi | null) {
  const s = useApp();
  const today = todayKey();
  const d = dayOf(s, today);
  const sig = `${Object.keys(d.done).length}:${d.care.length}:${(d.events ?? []).length}:${!!d.mood}:${!!d.rest}`;
  const [data, setData] = useState<{ copa: CopaView | null; optedOut: boolean } | undefined>();
  const load = useCallback(async () => {
    if (!api) return;
    try {
      setData(await api.copa(today));
    } catch {
      setData((old) => old ?? { copa: null, optedOut: false });
    }
  }, [api, today]);
  useEffect(() => {
    void load();
  }, [load, sig, s.privacy.ranking]);
  return { data, reload: load };
}

/** Mini pódio: 2º, 1º e 3º lado a lado, com os Lumbis em cima dos degraus. */
function Podium({ rows, big }: { rows: Row[]; big?: boolean }) {
  const top = rows.filter((r) => r.total > 0).slice(0, 3);
  if (!top.length) return null;
  const order = [top[1], top[0], top[2]];
  const size = big ? 78 : 58;
  return (
    <div className={`copa-podium ${big ? 'is-big' : ''}`} aria-hidden="true">
      {order.map((r, i) =>
        r ? (
          <div key={r.userId} className={`copa-step place-${r.place > 3 ? 3 : r.place} ${r.me ? 'is-me' : ''}`}>
            <span className="copa-pet">
              <Hamster fur={r.pet.fur} phase={r.pet.phase} outfit={r.pet.outfit} size={size} idle={false} neutral label="" />
            </span>
            <span className="copa-block">
              <b>{MEDAL[Math.min(r.place, 3) - 1]}</b>
              <small>{r.me ? 'Você' : r.name.split(' ')[0]}</small>
              <em>{r.total}</em>
            </span>
          </div>
        ) : (
          <div key={`vazio-${i}`} className="copa-step is-empty" />
        ),
      )}
    </div>
  );
}

function headline(c: CopaView): string {
  const me = c.rows.find((r) => r.me);
  if (!me) return '';
  const gap = gapAhead(c.rows, me.userId);
  if (me.total === 0) return 'Faça uma missão para entrar no placar desta semana!';
  if (!gap) return c.daysLeft === 0 ? 'Você está em 1º! Hoje é a final: segure a liderança.' : 'Você está em 1º lugar! Continue aparecendo todo dia.';
  return `Faltam ${patinhas(gap.gap)} para passar ${gap.name.split(' ')[0]}.`;
}
const endsText = (n: number) => (n === 0 ? 'Final hoje, domingo!' : n === 1 ? 'Termina amanhã' : `Faltam ${n} dias`);

/** Card do Início: pódio da semana e quanto falta para passar o amigo da frente. Sem amigos, vira convite. */
export function CopaHomeCard({ onOpen, onInvite, noResult, view }: { onOpen: () => void; onInvite?: () => void; noResult?: boolean; view?: CopaView }) {
  const s = useApp();
  const { api } = useSocial();
  const blocked = socialBlocked(s) || !s.onboarded || s.privacy.ranking === false;
  const fetched = useCopa(blocked || view ? null : api).data;
  const data = view ? { copa: view, optedOut: false } : fetched;
  if (blocked || !api || !data || data.optedOut || !data.copa) return null;
  const c = data.copa;
  const me = c.rows.find((r) => r.me);
  if (c.rows.length < 2) {
    return (
      <section className="copa-card is-invite" aria-label="Copa dos Lumbis">
        <div className="copa-card-top">
          <Glyph e="🏆" size={40} />
          <div className="min-w-0 flex-1">
            <p className="copa-eyebrow">Copa dos Lumbis</p>
            <h2>Quem se cuida mais ganha!</h2>
            <p className="copa-sub">Desafie seus amigos: toda semana tem pódio, troféu e diamantes.</p>
          </div>
        </div>
        <button className="copa-go" onClick={onInvite ?? onOpen}>
          Desafiar amigos
        </button>
        {!noResult && <CopaResult copa={c} />}
      </section>
    );
  }
  return (
    <section className="copa-card" aria-label="Copa dos Lumbis">
      <button className="copa-card-btn" onClick={onOpen} aria-label={`Copa dos Lumbis: você está em ${me?.place}º com ${patinhas(me?.total ?? 0)}. ${headline(c)} Ver o placar`}>
        <div className="copa-card-head">
          <span className="copa-eyebrow">
            <Glyph e="🏆" size={18} /> Copa dos Lumbis
          </span>
          <span className="copa-ends">{endsText(c.daysLeft)}</span>
        </div>
        <Podium rows={c.rows} />
        <div className="copa-card-foot">
          <span className="copa-me">
            {me?.place}º <small>de {c.rows.length}</small>
          </span>
          <span className="min-w-0 flex-1">
            <b className="block">{patinhas(me?.total ?? 0)}</b>
            <small className="block">{headline(c)}</small>
          </span>
          <ChevronRight size={20} className="shrink-0" />
        </div>
      </button>
      {!noResult && <CopaResult copa={c} />}
    </section>
  );
}

/** O que vale patinhas hoje, com o que a pessoa já fez marcado. */
function TodayList({ c }: { c: CopaView }) {
  const t = c.today;
  const items = [
    { on: t.presenca || t.tarefas > 0, label: 'Aparecer (check-in, cuidar do Lumbi…)', n: COPA.presenca },
    { on: t.tarefas >= 1, label: '1ª missão do dia', n: COPA.tarefas[0] },
    { on: t.tarefas >= 2, label: '2ª missão', n: COPA.tarefas[1] },
    { on: t.tarefas >= 3, label: '3ª missão', n: COPA.tarefas[2] },
    { on: t.mente, label: 'Cuidar da mente (respirar, diário, pote…)', n: COPA.mente },
    { on: t.carinho, label: 'Deixar um carinho na casa de um amigo', n: COPA.carinho },
  ];
  const me = c.rows.find((r) => r.me);
  const todayIdx = weekDays(c.week).indexOf(c.day);
  const got = me && todayIdx >= 0 ? me.days[todayIdx] : 0;
  return (
    <section className="card grid gap-2 p-4" aria-label="Suas patinhas de hoje">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-display text-[18px] font-bold">Suas patinhas hoje</h2>
        <span className="font-black tabular-nums">
          {got}/{COPA.maxDia} <Glyph e="🐾" size={16} />
        </span>
      </div>
      <ul className="copa-today">
        {items.map((x) => (
          <li key={x.label} className={x.on ? 'is-on' : ''}>
            <span className="copa-check" aria-hidden="true">
              {x.on ? '✓' : ''}
            </span>
            <span className="min-w-0 flex-1">{x.label}</span>
            <b>+{x.n}</b>
          </li>
        ))}
      </ul>
      <p className="text-[12.5px] text-muted">
        Dia de descanso marcado vale pelo menos {COPA.descanso} patinhas (até {COPA.descansosPorSemana} por semana). Descansar nunca tira nada.
      </p>
    </section>
  );
}

/** Aba Copa (em Lumbi): placar completo, o seu dia, como funciona e os recordes de sempre. */
export function CopaTab({ api, onOpenProfile, onInvite }: { api: SocialApi; onOpenProfile: (id: string) => void; onInvite: () => void }) {
  const s = useApp();
  const { data } = useCopa(api);
  const [showLast, setShowLast] = useState(false);
  if (!data) return <p className="text-center text-muted">Carregando…</p>;
  if (data.optedOut || !data.copa || s.privacy.ranking === false) {
    return <Empty>Você saiu da Copa e do ranking. Para voltar, ligue "Aparecer no ranking dos amigos" em Ajustes › Privacidade.</Empty>;
  }
  const c = data.copa;
  const days = weekDays(c.week);
  const todayIdx = days.indexOf(c.day);
  return (
    <div className="grid gap-3">
      <section className="copa-hero" aria-label="Placar da semana">
        <p className="copa-eyebrow">
          <Glyph e="🏆" size={18} /> Copa dos Lumbis
        </p>
        <h2>Quem se cuida mais ganha</h2>
        <p className="copa-sub">
          Semana de {ddmm(days[0])} a {ddmm(days[6])} · {endsText(c.daysLeft)}
        </p>
        <Podium rows={c.rows} big />
        {c.rows.length > 1 && <p className="copa-headline">{headline(c)}</p>}
      </section>

      {c.rows.length < 2 ? (
        <section className="card grid gap-2 p-4 text-center">
          <p className="font-bold">A Copa fica mais divertida com amigos!</p>
          <p className="text-[14px] text-muted">Chame quem você gosta: cada um cuida do seu Lumbi e o placar mostra quem apareceu mais na semana.</p>
          <button className="btn btn-primary" onClick={onInvite}>
            Desafiar amigos
          </button>
        </section>
      ) : (
        <ol className="grid gap-2" aria-label="Placar">
          {c.rows.map((r) => (
            <li key={r.userId}>
              <button className={`card rank-row copa-row flex w-full items-center gap-3 p-3 text-left ${r.me ? 'is-me' : ''}`} onClick={() => !r.me && onOpenProfile(r.userId)}>
                <span className={`rank-place place-${Math.min(r.place, 4)}`}>{r.place}</span>
                <Avatar pet={r.pet} id={r.userId} size={40} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold">{r.me ? 'Você' : r.name}</span>
                  <span className="copa-dots" aria-label={`${r.days.filter((n) => n > 0).length} dias com patinhas`}>
                    {r.days.map((n, i) => (
                      <i key={i} className={`${n > 0 ? 'is-on' : ''} ${i === todayIdx ? 'is-today' : ''} ${i > todayIdx ? 'is-future' : ''}`} title={`${DOW[i]}: ${n}`}>
                        {DOW[i]}
                      </i>
                    ))}
                  </span>
                </span>
                <span className="copa-total">
                  {r.total} <Glyph e="🐾" size={15} />
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}

      <TodayList c={c} />

      <section className="card grid gap-2 p-4" aria-label="Como funciona a Copa">
        <h2 className="font-display text-[18px] font-bold">Como funciona</h2>
        <ul className="grid gap-1.5 text-[14px]">
          <li>🗓️ Vai de segunda a domingo. Toda segunda começa do zero, com todo mundo empatado.</li>
          <li>🐾 Cada dia vale até {COPA.maxDia} patinhas: quem aparece todos os dias sai na frente.</li>
          <li>
            🏆 1º, 2º e 3º ganham troféu e {COPA.premios.ouro}, {COPA.premios.prata} e {COPA.premios.bronze} diamantes.
          </li>
          <li>
            💛 Quem fez {COPA.diasPresenca} dias ou mais ganha o prêmio de presença ({COPA.premios.presenca} diamantes). Ninguém sai de mãos vazias.
          </li>
          <li>🔒 Só entre amigos. Nunca entra peso, calorias, humor ou o que você escreve.</li>
        </ul>
      </section>

      {c.last.rows.some((r) => r.total > 0) && (
        <button className="card flex items-center gap-3 p-4 text-left" onClick={() => setShowLast(true)}>
          <Glyph e="🥇" size={30} />
          <span className="min-w-0 flex-1">
            <b className="block">Resultado da semana passada</b>
            <small className="text-muted">
              {ddmm(c.last.week)} a {ddmm(weekDays(c.last.week)[6])}
            </small>
          </span>
          <ChevronRight size={18} className="text-muted" />
        </button>
      )}

      <details className="card p-4">
        <summary className="cursor-pointer font-bold">Recordes entre amigos</summary>
        <div className="pt-3">
          <RankingTab api={api} onOpenProfile={onOpenProfile} />
        </div>
      </details>
      <CopaResult copa={c} open={showLast} onClose={() => setShowLast(false)} />
    </div>
  );
}

const seenKey = (week: string) => `hamicare:copa-visto:${week}`;
function seen(week: string) {
  try {
    return localStorage.getItem(seenKey(week)) === '1';
  } catch {
    return true;
  }
}
function markSeen(week: string) {
  try {
    localStorage.setItem(seenKey(week), '1');
  } catch {
    /* sem armazenamento: só não lembra */
  }
}

/** Resultado da semana que acabou: pódio, prêmios para pegar e cartão para compartilhar.
 *  Abre sozinho uma vez por semana (na segunda) para quem jogou; também abre pela aba da Copa. */
export function CopaResult({ copa, open, onClose }: { copa: CopaView; open?: boolean; onClose?: () => void }) {
  const s = useApp();
  const { api } = useSocial();
  const { last } = copa;
  const me = last.rows.find((r) => r.me);
  const played = !!me && me.total > 0;
  const [auto, setAuto] = useState(() => open === undefined && played && !seen(last.week));
  const isOpen = open ?? auto;
  const close = () => {
    markSeen(last.week);
    setAuto(false);
    onClose?.();
  };
  const pending = last.prizes.filter((p) => !copaPrizeClaimed(s, last.week, p));
  const claim = () => {
    let total = 0;
    for (const p of pending) if (claimCopaPrize(last.week, p)) total += COPA.premios[p];
    if (total) toast(`Você ganhou ${total} diamantes na Copa! 💎`);
  };
  const share = async () => {
    const place = me?.place ?? 0;
    const text =
      place === 1 && last.rows.length > 1
        ? `Ganhei a Copa dos Lumbis desta semana! 🏆 Quem se cuida mais ganha. Vem competir comigo:`
        : place > 0 && place <= 3 && last.rows.length > 1
          ? `Fiquei em ${place}º lugar na Copa dos Lumbis! 🐾 Quem se cuida mais ganha. Vem competir comigo:`
          : `Fiz ${me?.days.filter((n) => n > 0).length ?? 0} dias de autocuidado na Copa dos Lumbis 🐾 Vem competir comigo:`;
    const code = await api?.me().then((p) => p?.code).catch(() => undefined);
    const msg = await shareOut({ title: 'Copa dos Lumbis', text, url: code ? inviteLink(code) : refLink('copa') });
    if (msg) toast(msg);
  };
  if (!isOpen || !me) return null;
  return (
    <Modal open={isOpen} onClose={close} label="Resultado da Copa dos Lumbis">
      <div className="copa-sheet copa-result">
        <button className="copa-x" onClick={close} aria-label="Fechar">
          <X size={18} strokeWidth={3} />
        </button>
        <div className="copa-hero2 is-gray">
          <Confetti />
          <BigTrophy size={128} />
        </div>
        <div className="copa-body">
          <h2 className="copa-title">
            {last.rows.length < 2 ? 'Sua semana de cuidado' : me.place === 1 ? 'Você ganhou a Copa! 🎉' : me.place <= 3 ? `Você ficou em ${me.place}º lugar! 🎉` : 'A Copa da semana acabou!'}
          </h2>
          <p className="copa-lead">
            {last.rows.length > 1 && me.place > 3
              ? 'Toda segunda começa do zero. Esta semana o pódio pode ser seu!'
              : `Você se cuidou em ${me.days.filter((n) => n > 0).length} dias da semana de ${ddmm(last.week)} a ${ddmm(weekDays(last.week)[6])}. Cada patinha contou!`}
          </p>
          <p className="copa-label">Detalhes da semana</p>
          <Stat wide icon="🐾" color="#ff8a3d" label="Patinhas" value={me.total} />
          <div className="copa-stats-2">
            <Stat icon="📅" color="#38aee0" label="Dias" value={`${me.days.filter((n) => n > 0).length} de 7`} />
            <Stat icon="🏆" color="#d94bd0" label="Posição" value={last.rows.length > 1 ? `${me.place}º de ${last.rows.length}` : '—'} />
          </div>
          {last.prizes.length > 0 && (
            <>
              <p className="copa-label">Seus prêmios</p>
              {last.prizes.map((p) => (
                <Stat
                  key={p}
                  wide
                  icon={p === 'ouro' ? '🥇' : p === 'prata' ? '🥈' : p === 'bronze' ? '🥉' : '💛'}
                  color={p === 'presenca' ? '#45be76' : '#f2b705'}
                  label={PRIZE_LABEL[p]}
                  value={
                    <span className="inline-flex items-center gap-1">
                      <Seed size={14} /> {COPA.premios[p]}
                    </span>
                  }
                />
              ))}
            </>
          )}
          <div className="copa-actions">
            {pending.length > 0 ? (
              <button className="copa-btn-dark" onClick={claim}>
                Pegar prêmios
              </button>
            ) : (
              <button className="copa-btn-dark" onClick={share}>
                Compartilhar <Share2 size={16} />
              </button>
            )}
            {pending.length > 0 ? (
              <button className="copa-btn-line" onClick={share}>
                Compartilhar
              </button>
            ) : (
              <button className="copa-btn-line" onClick={close}>
                Fechar
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

const TIP_KEY = 'hamicare:copa-dica-v1';
const tipSeen = () => {
  try {
    return localStorage.getItem(TIP_KEY) === '1';
  } catch {
    return true;
  }
};
const markTip = () => {
  try {
    localStorage.setItem(TIP_KEY, '1');
  } catch {
    /* sem armazenamento: só não lembra */
  }
};
/** Alguma janela aberta (boas-vindas do dia, humor, comemoração)? A dica espera ela fechar. */
const dialogOpen = () => !!document.querySelector('[aria-modal="true"]');

/** Botão do troféu no trilho do Início. O pódio só aparece quando a pessoa toca. Na primeira vez depois da
 *  atualização, uma dica aponta para o troféu e explica a Copa. O resultado da semana abre sozinho na segunda. */
export function CopaRailButton({ onOpen, onInvite }: { onOpen: () => void; onInvite?: () => void }) {
  const s = useApp();
  const { api } = useSocial();
  const blocked = socialBlocked(s) || !s.onboarded || s.privacy.ranking === false;
  const { data } = useCopa(blocked ? null : api);
  const btn = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [tip, setTip] = useState(false);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const ready = !blocked && !!api && !!data?.copa;

  // Espera um pouco (e as outras janelas fecharem) antes de mostrar a dica.
  useEffect(() => {
    if (!ready || tipSeen()) return;
    let n = 0;
    const id = setInterval(() => {
      n++;
      if (n >= 2 && !dialogOpen()) {
        clearInterval(id);
        setTip(true);
      }
    }, 900);
    return () => clearInterval(id);
  }, [ready]);

  useLayoutEffect(() => {
    if (!open && !tip) return;
    const upd = () => btn.current && setRect(btn.current.getBoundingClientRect());
    upd();
    window.addEventListener('resize', upd);
    window.addEventListener('scroll', upd, true);
    return () => {
      window.removeEventListener('resize', upd);
      window.removeEventListener('scroll', upd, true);
    };
  }, [open, tip]);

  if (!ready) return null;
  const me = data!.copa!.rows.find((r) => r.me);
  const top = me && data!.copa!.rows.length > 1 && me.total > 0 && me.place <= 3;
  const closeTip = () => (markTip(), setTip(false));

  return (
    <>
      <button
        ref={btn}
        className={`stk-btn copa-rail ${open ? 'is-open' : ''}`}
        onClick={() => {
          if (tip) closeTip();
          setOpen(!open);
        }}
        aria-label={`Copa dos Lumbis${me ? `: você está em ${me.place}º` : ''}`}
        aria-expanded={open}
      >
        <span className="stk">
          <StickerTrophy size={30} />
        </span>
        {top && <span className="copa-rail-badge">{me!.place}º</span>}
      </button>
      {open &&
        rect &&
        createPortal(
          <div className="copa-pop-wrap">
            <div className="copa-pop-bg" onClick={() => setOpen(false)} />
            <div className="copa-pop" role="dialog" aria-label="Copa dos Lumbis" style={{ top: rect.top, right: Math.max(8, window.innerWidth - rect.left + 10) }}>
              <button className="copa-x" onClick={() => setOpen(false)} aria-label="Fechar">
                <X size={18} strokeWidth={3} />
              </button>
              <CopaPanel copa={data!.copa!} onOpen={() => (setOpen(false), onOpen())} onInvite={() => (setOpen(false), (onInvite ?? onOpen)())} />
            </div>
          </div>,
          document.body,
        )}
      {tip &&
        rect &&
        createPortal(
          <div className="copa-tip-wrap" role="dialog" aria-modal="true" aria-label="Novidade: Copa dos Lumbis">
            <div className="copa-tip-bg" onClick={closeTip} />
            <span
              className="copa-tip-ring"
              style={{ left: rect.left + rect.width / 2, top: rect.top + rect.height / 2 }}
              onClick={() => (closeTip(), setOpen(true))}
              aria-hidden="true"
            />
            <div className="copa-tip copa-sheet" style={{ top: rect.bottom + 16, right: Math.max(12, window.innerWidth - rect.right - 6) }}>
              <span className="copa-tip-arrow" style={{ right: Math.max(18, rect.width / 2 - 4) }} aria-hidden="true" />
              <div className="copa-hero2">
                <Confetti />
                <span className="copa-tip-new">Novidade</span>
                <BigTrophy size={112} />
              </div>
              <div className="copa-body">
                <h2 className="copa-title">Copa dos Lumbis</h2>
                <p className="copa-lead">Toda semana você e seus amigos disputam quem se cuida mais. Quem aparece todos os dias sobe no pódio!</p>
                <p className="copa-label">Como funciona</p>
                <Stat wide icon="🐾" color="#ff8a3d" label="Cada missão vale patinhas" value="Até 100 por dia" />
                <div className="copa-stats-2">
                  <Stat icon="🏆" color="#f2b705" label="Pódio" value="Troféu + 💎" />
                  <Stat icon="💛" color="#45be76" label="5 dias" value="Prêmio" />
                </div>
                <div className="copa-actions">
                  <button className="copa-btn-dark" onClick={() => (closeTip(), setOpen(true))}>
                    Ver meu pódio <ChevronRight size={16} strokeWidth={3} />
                  </button>
                  <button className="copa-btn-line" onClick={closeTip}>
                    Depois
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
      {createPortal(<CopaResult copa={data!.copa!} />, document.body)}
    </>
  );
}

/** O pódio que abre no troféu: posição grande, a semana em pílulas, a barra até o próximo e os detalhes. */
function CopaPanel({ copa: c, onOpen, onInvite }: { copa: CopaView; onOpen: () => void; onInvite: () => void }) {
  const me = c.rows.find((r) => r.me);
  const todayIdx = weekDays(c.week).indexOf(c.day);
  if (!me || c.rows.length < 2) {
    return (
      <div className="copa-sheet">
        <div className="copa-hero2">
          <Confetti />
          <BigTrophy size={104} />
        </div>
        <div className="copa-body">
          <h2 className="copa-title">Quem se cuida mais ganha!</h2>
          <p className="copa-lead">Chame seus amigos para a Copa dos Lumbis: toda semana tem pódio, troféu e diamantes.</p>
          {me && <WeekPills days={me.days} today={todayIdx} />}
          <div className="copa-actions">
            <button className="copa-btn-dark" onClick={onInvite}>
              Desafiar amigos <ChevronRight size={16} strokeWidth={3} />
            </button>
          </div>
        </div>
      </div>
    );
  }
  const ahead = gapAhead(c.rows, me.userId);
  const target = ahead ? c.rows.find((r) => r.name === ahead.name && r.total > me.total) : null;
  return (
    <div className="copa-sheet">
      <div className="copa-hero2 is-warm">
        <Confetti />
        <span className="copa-place">
          <BigTrophy size={70} />
          <b>{me.place}º</b>
        </span>
        <small className="copa-place-sub">
          lugar entre {c.rows.length} · {endsText(c.daysLeft).toLowerCase()}
        </small>
      </div>
      <div className="copa-body">
        <WeekPills days={me.days} today={todayIdx} />
        {target ? (
          <NextBar mine={me.total} target={target.total} targetName={target.name} />
        ) : (
          <p className="copa-lead">{me.total > 0 ? 'Você está em 1º lugar! Continue aparecendo todo dia. 👑' : 'Faça uma missão para entrar no placar!'}</p>
        )}
        <p className="copa-label">Detalhes da semana</p>
        <div className="copa-stats-2">
          <Stat icon="🐾" color="#ff8a3d" label="Patinhas" value={me.total} />
          <Stat icon="📅" color="#38aee0" label="Dias" value={`${me.days.filter((n) => n > 0).length} de 7`} />
        </div>
        <Podium rows={c.rows} />
        <div className="copa-actions">
          <button className="copa-btn-dark" onClick={onOpen}>
            Ver placar completo <ChevronRight size={16} strokeWidth={3} />
          </button>
        </div>
      </div>
    </div>
  );
}
