// Ligas por XP: grupo semanal de até 30 pessoas da mesma divisão, com zona de subida (7 primeiros) e de
// queda (5 últimos), e um placar só com os amigos. Arte e nomes das divisões são nossos (da semente à estrela).
import { useCallback, useEffect, useMemo, useState, type ComponentType } from 'react';
import { createPortal } from 'react-dom';
import { Bean, ChevronDown, ChevronUp, Flower2, Leaf, Moon, Sprout, Star, Sun, type LucideProps } from 'lucide-react';
import { LumbiHead } from '../../components/Hamster';
import { Hamster } from '../../components/Hamster';
import { Lumbi3D, can3D } from '../../components/Lumbi3D';
import { dayOf, todayKey, useApp } from '../../lib/store';
import { socialBlocked, useSocial } from '../../lib/social';
import type { LigaView, SocialApi } from '../../lib/social/types';
import { DIVISIONS, LIGA, LAST_DIVISION, divisionOf, zoneOf } from '../../shared/liga';
import { play } from '../../lib/sound';

const ICONS: ComponentType<LucideProps>[] = [Bean, Sprout, Leaf, Flower2, Sun, Moon, Star];

/** Selo da divisão: escudo arredondado com a cor e o ícone dela (apagado quando ainda não chegou lá). */
export function DivisionBadge({ tier, size = 44, dim }: { tier: number; size?: number; dim?: boolean }) {
  const d = divisionOf(tier);
  const Icon = ICONS[d.id];
  const [c, light, dark] = dim ? ['#C9C6D3', '#EEEDF3', '#A9A6B6'] : d.c;
  return (
    <span className="lg-badge" style={{ width: size, height: size * 1.1 }} aria-hidden="true">
      <svg viewBox="0 0 40 44" width={size} height={size * 1.1}>
        <defs>
          <linearGradient id={`lgb${tier}${dim ? 'd' : ''}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={light} />
            <stop offset="0.35" stopColor={c} />
            <stop offset="1" stopColor={dark} />
          </linearGradient>
        </defs>
        <path d="M20 2 35 8.5c1.6.7 2.6 2.2 2.5 4l-.6 12.3C36.5 33 29 39.4 20.9 41.7a3.4 3.4 0 0 1-1.8 0C11 39.4 3.5 33 3.1 24.8L2.5 12.5c-.1-1.8.9-3.3 2.5-4Z" fill={`url(#lgb${tier}${dim ? 'd' : ''})`} />
        <path d="M20 5.5 32.6 11c.9.4 1.4 1.2 1.4 2.2l-.5 11.3C33.2 31 27.3 36.3 20 38.4 12.7 36.3 6.8 31 6.5 24.5L6 13.2c0-1 .5-1.8 1.4-2.2Z" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.4" />
      </svg>
      <span className="lg-badge-ico" style={{ color: '#fff' }}>
        <Icon size={size * 0.42} strokeWidth={2.4} />
      </span>
    </span>
  );
}

export function useLiga(api: SocialApi | null) {
  const s = useApp();
  const today = todayKey();
  const d = dayOf(s, today);
  const sig = `${Object.keys(d.done).length}:${d.care.length}:${(d.events ?? []).length}:${s.xp}`;
  const [data, setData] = useState<{ liga: LigaView | null; optedOut: boolean } | undefined>();
  const load = useCallback(async () => {
    if (!api) return;
    try {
      setData(await api.liga(today));
    } catch {
      setData((old) => old ?? { liga: null, optedOut: false });
    }
  }, [api, today]);
  useEffect(() => {
    void load();
  }, [load, sig, s.privacy.ranking]);
  return { data, reload: load };
}

const SEEN_KEY = 'hamicare:liga-visto';
function seenWeek(): string {
  try {
    return localStorage.getItem(SEEN_KEY) ?? '';
  } catch {
    return '';
  }
}
function markWeek(w: string) {
  try {
    localStorage.setItem(SEEN_KEY, w);
  } catch {
    // sem armazenamento: mostra de novo na próxima vez, sem problema
  }
}

function Row({ r, rank, zone, onOpen }: { r: LigaView['rows'][number]; rank: number; zone: 'sobe' | 'fica' | 'desce' | null; onOpen?: (id: string) => void }) {
  return (
    <li className={`lg-row ${r.me ? 'is-me' : ''}`}>
      <button className="lg-row-btn" onClick={() => !r.me && onOpen?.(r.userId)} disabled={r.me || !onOpen}>
        <span className={`lg-rank ${rank <= 3 ? `is-top is-${rank}` : ''} ${zone === 'sobe' ? 'is-up' : zone === 'desce' ? 'is-down' : ''}`}>{rank}</span>
        <span className="lg-ava">
          <LumbiHead fur={r.pet?.fur} size={38} />
        </span>
        <span className="lg-name">
          {r.name}
          {r.me && <small>você</small>}
        </span>
        <span className="lg-xp">{r.xp} XP</span>
      </button>
    </li>
  );
}

export function LigaTab({ api, onOpenProfile }: { api: SocialApi; onOpenProfile?: (id: string) => void }) {
  const s = useApp();
  const { data } = useLiga(api);
  const [view, setView] = useState<'liga' | 'amigos'>('liga');
  const [result, setResult] = useState(false);
  const liga = data?.liga ?? null;

  // Resultado da semana passada (uma vez por semana): subiu, desceu ou ficou.
  useEffect(() => {
    if (!liga || liga.tier === null || liga.lastTier === null || seenWeek() === liga.week) return;
    markWeek(liga.week);
    if (liga.tier !== liga.lastTier) {
      setResult(true);
      play(liga.tier > liga.lastTier ? 'conquista' : 'toque');
    }
  }, [liga]);

  const rows = view === 'liga' ? (liga?.rows ?? []) : (liga?.friends ?? []);
  const n = rows.length;
  const firstDown = useMemo(() => (liga?.tier ?? 0) > 0 && n >= LIGA.minParaDescer ? n - LIGA.descem + 1 : Infinity, [liga?.tier, n]);

  if (!data) return <div className="lg-loading" aria-busy="true" />;
  if (data.optedOut) return <p className="lg-empty">Você escolheu ficar fora do ranking. Dá para voltar em Ajustes, Privacidade.</p>;
  if (!liga) return <p className="lg-empty">As ligas aparecem para quem tem 13 anos ou mais e conta no Lumbi.</p>;

  const tier = liga.tier ?? liga.lastTier ?? 0;
  const div = divisionOf(tier);
  const days = liga.daysLeft;
  const ends = days === 0 ? 'Termina hoje à meia-noite' : days === 1 ? 'Termina amanhã' : `Termina em ${days} dias`;

  return (
    <section className="lg" aria-label="Ligas">
      <div className="lg-head">
        <div className="lg-badges" aria-hidden="true">
          {DIVISIONS.map((d) => (
            <span key={d.id} className={`lg-badges-i ${d.id === tier ? 'is-now' : ''}`}>
              <DivisionBadge tier={d.id} size={d.id === tier ? 58 : 30} dim={d.id > tier} />
            </span>
          ))}
        </div>
        <h2>Divisão {div.name}</h2>
        <p>{tier < LAST_DIVISION ? `Os ${LIGA.sobem} primeiros sobem para a divisão ${divisionOf(tier + 1).name}.` : 'Você está na última divisão. Fique entre os primeiros!'}</p>
        <span className="lg-ends">{ends}</span>
      </div>

      <div className="lg-seg" role="tablist" aria-label="Placar">
        <button role="tab" aria-selected={view === 'liga'} className={view === 'liga' ? 'is-on' : ''} onClick={() => setView('liga')}>
          Minha liga
        </button>
        <button role="tab" aria-selected={view === 'amigos'} className={view === 'amigos' ? 'is-on' : ''} onClick={() => setView('amigos')}>
          Amigos
        </button>
      </div>

      {view === 'liga' && liga.tier === null ? (
        <div className="lg-join">
          <span className="lg-join-pet" aria-hidden="true">
            {can3D(s.pet) ? <Lumbi3D clip="acenar" size={130} /> : <Hamster fur={s.pet.fur} outfit={s.pet.outfit} mood="feliz" size={120} label="" />}
          </span>
          <b>Ganhe XP para entrar na liga desta semana</b>
          <p>Faça uma missão, cuide do Lumbi ou use o Bem-estar. Você entra num grupo com até {LIGA.tamanho} pessoas da sua divisão.</p>
        </div>
      ) : rows.length === 0 ? (
        <p className="lg-empty">Adicione amigos pelo código para comparar o XP da semana.</p>
      ) : (
        <ol className="lg-list">
          {rows.map((r, i) => {
            const rank = i + 1;
            const zone = view === 'liga' ? zoneOf(rank, n, tier) : null;
            return (
              <FragmentRow key={r.userId} showUp={view === 'liga' && tier < LAST_DIVISION && rank === LIGA.sobem && n > LIGA.sobem} showDown={view === 'liga' && rank === firstDown}>
                <Row r={r} rank={rank} zone={zone} onOpen={onOpenProfile} />
              </FragmentRow>
            );
          })}
        </ol>
      )}

      <p className="lg-foot">Só conta XP de cuidado: missões, Bem-estar e o Lumbi. Peso, humor e diário nunca entram.</p>

      {result &&
        liga.lastTier !== null &&
        liga.tier !== null &&
        createPortal(
          <div className="lg-result" role="dialog" aria-modal="true" aria-label="Resultado da liga">
            <div className="lg-result-card">
              {liga.tier > liga.lastTier && can3D(s.pet) && <Lumbi3D clip="pular" size={130} className="lg-result-pet" />}
              <DivisionBadge tier={liga.tier} size={96} />
              <h3>{liga.tier > liga.lastTier ? `Você subiu para a divisão ${divisionOf(liga.tier).name}!` : `Nova semana na divisão ${divisionOf(liga.tier).name}`}</h3>
              <p>
                {liga.tier > liga.lastTier
                  ? 'Sua constância na semana passada levou você para cima. Que orgulho.'
                  : 'Semana passada foi mais corrida, e tudo bem. Cada missão desta semana conta para voltar a subir.'}
              </p>
              <button className="lg-result-btn" onClick={() => setResult(false)}>
                Continuar
              </button>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}

function FragmentRow({ children, showUp, showDown }: { children: React.ReactNode; showUp: boolean; showDown: boolean }) {
  return (
    <>
      {showDown && (
        <li className="lg-zone is-down" aria-hidden="true">
          <ChevronDown size={16} strokeWidth={3} /> Zona de queda
        </li>
      )}
      {children}
      {showUp && (
        <li className="lg-zone is-up" aria-hidden="true">
          <ChevronUp size={16} strokeWidth={3} /> Zona de subida
        </li>
      )}
    </>
  );
}

/** Botão da liga na lateral do Início: o selo da sua divisão; toca e abre a liga. */
export function LigaRailButton({ onOpen }: { onOpen: () => void }) {
  const s = useApp();
  const { api } = useSocial();
  const blocked = socialBlocked(s) || !s.onboarded || s.privacy.ranking === false;
  const { data } = useLiga(blocked ? null : api);
  if (blocked || !api || !data?.liga) return null;
  const l = data.liga;
  const tier = l.tier ?? l.lastTier ?? 0;
  const rank = l.tier === null ? 0 : l.rows.findIndex((r) => r.me) + 1;
  return (
    <button className="stk-btn lg-rail" onClick={onOpen} aria-label={`Liga ${divisionOf(tier).name}${rank ? `: você está em ${rank}º` : ''}`}>
      <span className="stk">
        <DivisionBadge tier={tier} size={30} />
      </span>
      {rank > 0 && <span className="copa-rail-badge">{rank}º</span>}
    </button>
  );
}
