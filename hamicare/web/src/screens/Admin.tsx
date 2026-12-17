import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Empty, Seg, toast } from '../components/ui';
import { http, ApiError } from '../lib/social/api';
import { addDays } from '../lib/util';
import { todayKey } from '../lib/store';
import { AdminGame } from './AdminGame';
import { AdminDashboard } from './AdminDashboard';
import { copyText } from '../lib/util';
import type { IdeaStatus } from '../shared/ideas';

type Tab = 'painel' | 'resumo' | 'denuncias' | 'ideias' | 'usuarios' | 'eventos' | 'jogo';

const STAT_LABEL: Record<string, string> = {
  usuarios: 'Usuários',
  ativos7: 'Ativos (7 dias)',
  novos7: 'Novos (7 dias)',
  plus: 'Com Plus',
  menores: 'Menores de 18',
  amizades: 'Amizades',
  posts7: 'Posts (7 dias)',
  comentarios7: 'Comentários (7 dias)',
  denunciasAbertas: 'Denúncias abertas',
  ocultados: 'Conteúdos ocultos',
  banidos: 'Contas suspensas',
};

/** Painel de administração (só aparece para quem tem papel de admin no servidor). */
export function Admin({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<Tab>('painel');
  // Fora da gaveta de Ajustes (uma gaveta com animação prende o "fixed" dentro dela).
  return createPortal(
    <div className="fullscreen admin-screen" role="dialog" aria-modal="true" aria-label="Administração">
      <div className="mx-auto grid max-w-[560px] gap-4">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-[26px] font-bold">Administração</h1>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar">
            <X size={20} />
          </button>
        </div>
        <Seg value={tab} onChange={setTab} label="Seções" options={[{ id: 'painel', label: 'Painel' }, { id: 'resumo', label: 'Resumo' }, { id: 'denuncias', label: 'Denúncias' }, { id: 'ideias', label: 'Ideias' }, { id: 'usuarios', label: 'Usuários' }, { id: 'eventos', label: 'Eventos' }, { id: 'jogo', label: 'Jogo' }]} />
        {tab === 'painel' && <AdminDashboard />}
        {tab === 'resumo' && <Stats />}
        {tab === 'denuncias' && <Reports />}
        {tab === 'ideias' && <Ideas />}
        {tab === 'usuarios' && <Users />}
        {tab === 'eventos' && <Events />}
        {tab === 'jogo' && <AdminGame />}
      </div>
    </div>,
    document.body,
  );
}

const fail = (e: unknown) => toast(e instanceof ApiError ? e.message : 'Não deu certo agora.');

function Stats() {
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  useEffect(() => {
    http<{ stats: Record<string, number> }>('GET', '/admin/stats').then((r) => setStats(r.stats)).catch(fail);
  }, []);
  if (!stats) return <p className="text-muted">Carregando…</p>;
  return (
    <div className="grid grid-cols-2 gap-2">
      {Object.entries(STAT_LABEL).map(([k, label]) => (
        <div key={k} className={`card p-3 ${k === 'denunciasAbertas' && stats[k] > 0 ? 'ring-2 ring-[var(--danger)]' : ''}`}>
          <p className="font-display text-[26px] font-bold leading-none tabular-nums">{stats[k] ?? 0}</p>
          <p className="text-[13px] font-bold text-muted">{label}</p>
        </div>
      ))}
      <Metrics />
    </div>
  );
}

interface MetricsData {
  retencao?: Record<string, { elegiveis: number; voltaram: number }>;
  cadastros90: number;
  testes: number;
  testesVencidos: number;
  pagantesDepoisDoTeste: number;
  origem: Record<string, number>;
  ativosHoje: number;
  turmas: number;
  amizades30: number;
}

/** Retenção, conversão e origem: os números que o conselho pediu para acompanhar. */
function Metrics() {
  const [m, setM] = useState<MetricsData | null>(null);
  useEffect(() => {
    http<{ metrics: MetricsData }>('GET', '/admin/metrics').then((r) => setM(r.metrics)).catch(() => {});
  }, []);
  if (!m) return null;
  const pc = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : '—');
  const ret = (k: string) => {
    const r = m.retencao?.[k];
    return r ? `${pc(r.voltaram, r.elegiveis)} (${r.voltaram}/${r.elegiveis})` : '—';
  };
  const rows: [string, string][] = [
    ['Voltou no dia 1', ret('d1')],
    ['Voltou no dia 7', ret('d7')],
    ['Voltou no dia 30', ret('d30')],
    ['Cadastros (90 dias)', String(m.cadastros90)],
    ['Começaram o teste grátis', `${m.testes} (${pc(m.testes, m.cadastros90)})`],
    ['Viraram pagantes depois do teste (aprox.)', `${m.pagantesDepoisDoTeste} de ${m.testesVencidos} (${pc(m.pagantesDepoisDoTeste, m.testesVencidos)})`],
    ['Usaram o app hoje', String(m.ativosHoje)],
    ['Turmas criadas', String(m.turmas)],
    ['Amizades novas (30 dias)', String(m.amizades30)],
  ];
  return (
    <section className="card col-span-2 grid gap-2 p-4">
      <h3 className="font-display text-[18px] font-bold">Retenção e conversão</h3>
      {rows.map(([k, v]) => (
        <p key={k} className="flex justify-between gap-3 text-[14px]">
          <span className="text-muted">{k}</span>
          <b className="tabular-nums">{v}</b>
        </p>
      ))}
      <Cohorts />
      <h4 className="mt-2 text-[14px] font-bold">De onde vieram (link com ?ref=)</h4>
      {Object.entries(m.origem).map(([k, v]) => (
        <p key={k} className="flex justify-between text-[14px]">
          <span className="text-muted">{k}</span>
          <b className="tabular-nums">{v}</b>
        </p>
      ))}
    </section>
  );
}

interface CohortRow {
  semana: string;
  cadastros: number;
  dias: Record<string, { elegiveis: number; voltaram: number }>;
}

/** Metas da fase 1 do plano de divulgação (estudo do Finch). Verde = bateu, amarelo = perto, vermelho = longe. */
const COHORT_GOAL: Record<string, number> = { d1: 40, d7: 20, d14: 15, d30: 10 };

/**
 * Retenção por semana de cadastro: de quem entrou em cada semana, quantos % abriram o app de novo no dia 1, 7, 14
 * e 30. É o número que diz se já vale gastar com divulgação (o Finch tinha 54% no dia 1 e 20% no dia 60).
 */
function Cohorts() {
  const [rows, setRows] = useState<CohortRow[] | null>(null);
  useEffect(() => {
    http<{ cohorts: CohortRow[] }>('GET', '/admin/cohorts').then((r) => setRows(r.cohorts)).catch(() => setRows([]));
  }, []);
  if (!rows) return null;
  const cols = ['d1', 'd7', 'd14', 'd30'];
  const cell = (r: CohortRow, k: string) => {
    const c = r.dias?.[k];
    if (!c || !c.elegiveis) return <td key={k} className="px-1 text-center text-muted">·</td>;
    const p = Math.round((c.voltaram / c.elegiveis) * 100);
    const goal = COHORT_GOAL[k];
    const bg = p >= goal ? 'rgba(52,168,83,.22)' : p >= goal * 0.6 ? 'rgba(251,188,5,.25)' : 'rgba(234,67,53,.18)';
    return (
      <td key={k} className="rounded px-1 text-center font-bold tabular-nums" style={{ background: bg }} title={`${c.voltaram} de ${c.elegiveis}`}>
        {p}%
      </td>
    );
  };
  return (
    <div className="mt-2 grid gap-1">
      <h4 className="text-[14px] font-bold">Voltaram, por semana de cadastro</h4>
      {!rows.length ? (
        <p className="text-[13px] text-muted">Ainda não tem cadastros nas últimas 10 semanas.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-separate text-[13px]" style={{ borderSpacing: '3px' }}>
            <thead>
              <tr className="text-muted">
                <th className="text-left font-semibold">Semana</th>
                <th className="font-semibold">Pessoas</th>
                {cols.map((k) => (
                  <th key={k} className="font-semibold">
                    Dia {k.slice(1)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.semana}>
                  <td className="whitespace-nowrap">{r.semana.split('-').reverse().slice(0, 2).join('/')}</td>
                  <td className="text-center tabular-nums">{r.cadastros}</td>
                  {cols.map((k) => cell(r, k))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-[12px] text-muted">
        Meta para começar a divulgar: {cols.map((k) => `dia ${k.slice(1)} ${COHORT_GOAL[k]}%`).join(' · ')}. Referência do Finch: 54% no dia 1 e 20% no dia 60. Ponto = a turma ainda não chegou nesse dia.
      </p>
    </div>
  );
}

interface ReportRow {
  type: 'post' | 'comment' | 'user';
  targetId: string;
  total: number;
  reasons: string[];
  content: string | null;
  hasImage: boolean;
  hidden: boolean;
  targetUser: string | null;
}

function Reports() {
  const [list, setList] = useState<ReportRow[] | null>(null);
  const load = useCallback(() => http<{ reports: ReportRow[] }>('GET', '/admin/reports').then((r) => setList(r.reports)).catch(fail), []);
  useEffect(() => {
    load();
  }, [load]);
  if (!list) return <p className="text-muted">Carregando…</p>;
  if (!list.length) return <Empty>Nenhuma denúncia aberta. Comunidade em paz.</Empty>;
  const act = async (r: ReportRow, action: 'remover' | 'manter') => {
    try {
      await http('POST', '/admin/reports/resolve', { type: r.type, targetId: r.targetId, action });
      toast(action === 'remover' ? 'Removido' : 'Mantido');
      load();
    } catch (e) {
      fail(e);
    }
  };
  return (
    <ul className="grid gap-2">
      {list.map((r) => (
        <li key={`${r.type}:${r.targetId}`} className="card grid gap-2 p-3">
          <p className="text-[13px] font-extrabold uppercase text-muted">
            {r.type === 'post' ? 'Post' : r.type === 'comment' ? 'Comentário' : 'Perfil'} · {r.total} {r.total === 1 ? 'denúncia' : 'denúncias'} {r.hidden && '· já oculto'}
          </p>
          {r.content && <p className="rounded-xl bg-surface2 p-2 text-[15px]">“{r.content}”</p>}
          {r.hasImage && <p className="text-[13px] text-muted">Contém foto real.</p>}
          <p className="text-[13px] text-muted">
            Autor: {r.targetUser ?? 'desconhecido'} · Motivos: {r.reasons.join(', ')}
          </p>
          <div className="flex gap-2">
            <button className="btn btn-primary btn-sm flex-1" onClick={() => act(r, 'remover')}>
              {r.type === 'user' ? 'Suspender conta' : 'Remover'}
            </button>
            <button className="btn btn-ghost btn-sm flex-1" onClick={() => act(r, 'manter')}>
              Manter
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

interface UserRow {
  id: string;
  email: string;
  name: string;
  ageGroup: string;
  role: string;
  premiumUntil: string | null;
  banned: boolean;
  createdAt: string;
  lastSeen: string;
}

function Users() {
  const [q, setQ] = useState('');
  const [list, setList] = useState<UserRow[] | null>(null);
  const load = useCallback(() => http<{ users: UserRow[] }>('GET', `/admin/users?q=${encodeURIComponent(q)}`).then((r) => setList(r.users)).catch(fail), [q]);
  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);
  const run = async (fn: () => Promise<unknown>, msg: string) => {
    try {
      await fn();
      toast(msg);
      load();
    } catch (e) {
      fail(e);
    }
  };
  return (
    <div className="grid gap-3">
      <label className="sr-only" htmlFor="adm-q">
        Buscar por nome ou e-mail
      </label>
      <input id="adm-q" className="field" placeholder="Buscar por nome, e-mail ou código (HAMI-…)" value={q} onChange={(e) => setQ(e.target.value)} />
      {list?.map((u) => (
        <div key={u.id} className="card grid gap-2 p-3">
          <p className="font-bold leading-tight">
            {u.name} <span className="text-[13px] font-semibold text-muted">· {u.email}</span>
          </p>
          <p className="text-[13px] text-muted">
            {u.ageGroup === '18mais' ? '18+' : u.ageGroup === '13a17' ? '13–17' : 'até 12'} · desde {u.createdAt} · visto {u.lastSeen}
            {u.role === 'admin' && ' · admin'} {u.premiumUntil && ` · Plus até ${u.premiumUntil}`} {u.banned && ' · SUSPENSO'}
          </p>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-soft btn-sm" onClick={() => run(() => http('POST', `/admin/users/${u.id}/premium`, { until: addDays(todayKey(), 30) }), 'Plus por 30 dias')}>
              +30 dias de Plus
            </button>
            <button className="btn btn-soft btn-sm" onClick={() => run(() => http('POST', `/admin/users/${u.id}/premium`, { until: addDays(todayKey(), 365) }), 'Plus por 1 ano')}>
              Plus por 1 ano
            </button>
            <button className="btn btn-soft btn-sm" onClick={() => run(() => http('POST', `/admin/users/${u.id}/coins`, { coins: 1000 }), '+1.000 diamantes')}>
              +1.000 diamantes
            </button>
            <button className="btn btn-soft btn-sm" onClick={() => run(() => http('POST', `/admin/users/${u.id}/coins`, { coins: 10000 }), '+10.000 diamantes')}>
              +10.000 diamantes
            </button>
            {u.premiumUntil && (
              <button className="btn btn-ghost btn-sm" onClick={() => run(() => http('POST', `/admin/users/${u.id}/premium`, { until: null }), 'Plus removido')}>
                Tirar Plus
              </button>
            )}
            <button className="btn btn-ghost btn-sm" onClick={() => run(() => http('POST', `/admin/users/${u.id}/ban`, { banned: !u.banned }), u.banned ? 'Conta reativada' : 'Conta suspensa')}>
              {u.banned ? 'Reativar' : 'Suspender'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

interface EventRow {
  id: string;
  title: string;
  description: string;
  startsOn: string;
  endsOn: string;
  rewardCoins: number;
  claims: number;
}

function Events() {
  const [list, setList] = useState<EventRow[] | null>(null);
  const [form, setForm] = useState({ title: '', description: '', startsOn: todayKey(), endsOn: addDays(todayKey(), 7), rewardCoins: 30 });
  const load = useCallback(() => http<{ events: EventRow[] }>('GET', '/admin/events').then((r) => setList(r.events)).catch(fail), []);
  useEffect(() => {
    load();
  }, [load]);
  return (
    <div className="grid gap-3">
      <form
        className="card grid gap-2 p-3"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await http('POST', '/admin/events', { ...form, itemId: null });
            toast('Evento criado');
            setForm({ ...form, title: '', description: '' });
            load();
          } catch (err) {
            fail(err);
          }
        }}
      >
        <p className="font-display text-[18px] font-bold">Novo evento ou missão especial</p>
        <input aria-label="Título" className="field" placeholder="Ex.: Semana da água" maxLength={60} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input aria-label="Descrição" className="field" placeholder="O que fazer para ganhar" maxLength={300} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <div className="grid grid-cols-3 gap-2">
          <input aria-label="Início" type="date" className="field !px-2" value={form.startsOn} onChange={(e) => setForm({ ...form, startsOn: e.target.value })} />
          <input aria-label="Fim" type="date" className="field !px-2" value={form.endsOn} onChange={(e) => setForm({ ...form, endsOn: e.target.value })} />
          <input aria-label="Diamantes de recompensa" type="number" min={0} max={500} className="field !px-2" value={form.rewardCoins} onChange={(e) => setForm({ ...form, rewardCoins: Number(e.target.value) || 0 })} />
        </div>
        <button className="btn btn-primary btn-sm" type="submit" disabled={!form.title.trim()}>
          Criar evento
        </button>
      </form>
      {list?.map((ev) => (
        <div key={ev.id} className="card flex items-center gap-3 p-3">
          <div className="min-w-0 flex-1">
            <p className="font-bold">{ev.title}</p>
            <p className="text-[13px] text-muted">
              {ev.startsOn} a {ev.endsOn} · 💎 {ev.rewardCoins} · {ev.claims} resgates
            </p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={async () => (await http('DELETE', `/admin/events/${ev.id}`).catch(fail), load())}>
            Apagar
          </button>
        </div>
      ))}
    </div>
  );
}

interface IdeaRow {
  id: string;
  text: string;
  status: IdeaStatus;
  createdAt: string;
  votes: number;
  ageGroup: string | null;
}

const IDEA_TAG: Record<IdeaStatus, string> = { nova: 'Nova', publicada: 'No mural', planejada: 'Planejada', feita: 'Feita', recusada: 'Recusada' };

/** Mural de ideias: ler as novas, ajustar o texto (sem nome nem dado pessoal), publicar, marcar planejada ou feita. */
function Ideas() {
  const [list, setList] = useState<IdeaRow[] | null>(null);
  const [wait, setWait] = useState<{ email: string }[]>([]);
  const [edit, setEdit] = useState<Record<string, string>>({});
  const load = useCallback(() => {
    http<{ ideas: IdeaRow[] }>('GET', '/admin/ideias').then((r) => setList(r.ideas)).catch(fail);
    http<{ list: { email: string }[] }>('GET', '/admin/lista-espera').then((r) => setWait(r.list)).catch(() => {});
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  if (!list) return <p className="text-muted">Carregando…</p>;
  const set = async (i: IdeaRow, status: IdeaStatus) => {
    try {
      const text = edit[i.id]?.trim();
      await http('POST', `/admin/ideias/${i.id}`, { status, ...(text && text !== i.text ? { text } : {}) });
      toast(IDEA_TAG[status]);
      load();
    } catch (e) {
      fail(e);
    }
  };
  return (
    <div className="grid gap-3">
      <div className="card flex items-center gap-3 p-3">
        <span className="min-w-0 flex-1 text-[14px]">
          <b>Lista de espera do iPhone:</b> {wait.length} {wait.length === 1 ? 'e-mail' : 'e-mails'}
        </span>
        {!!wait.length && (
          <button className="btn btn-ghost btn-sm" onClick={async () => toast((await copyText(wait.map((w) => w.email).join(', '))) ? 'E-mails copiados' : 'Não deu para copiar')}>
            Copiar
          </button>
        )}
      </div>
      {!list.length ? (
        <Empty>Nenhuma ideia ainda.</Empty>
      ) : (
        <ul className="grid gap-2">
          {list.map((i) => (
            <li key={i.id} className="card grid gap-2 p-3">
              <p className="text-[13px] font-extrabold uppercase text-muted">
                {IDEA_TAG[i.status]} · {i.votes} {i.votes === 1 ? 'voto' : 'votos'} · {i.createdAt}
                {i.ageGroup === '13a17' && ' · 13 a 17 anos'}
              </p>
              {i.status === 'nova' ? (
                <textarea className="field min-h-[64px] resize-none text-[15px]" maxLength={400} value={edit[i.id] ?? i.text} onChange={(e) => setEdit({ ...edit, [i.id]: e.target.value })} aria-label="Texto da ideia (pode ajustar antes de publicar)" />
              ) : (
                <p className="rounded-xl bg-surface2 p-2 text-[15px]">{i.text}</p>
              )}
              <div className="flex flex-wrap gap-2">
                {i.status === 'nova' && (
                  <>
                    <button className="btn btn-primary btn-sm flex-1" onClick={() => set(i, 'publicada')}>
                      Publicar
                    </button>
                    <button className="btn btn-ghost btn-sm flex-1" onClick={() => set(i, 'recusada')}>
                      Recusar
                    </button>
                  </>
                )}
                {i.status === 'publicada' && (
                  <button className="btn btn-primary btn-sm flex-1" onClick={() => set(i, 'planejada')}>
                    Planejar
                  </button>
                )}
                {(i.status === 'publicada' || i.status === 'planejada') && (
                  <button className="btn btn-ghost btn-sm flex-1" onClick={() => set(i, 'feita')}>
                    Marcar feita
                  </button>
                )}
                {i.status !== 'nova' && i.status !== 'feita' && (
                  <button className="btn btn-ghost btn-sm" onClick={() => set(i, i.status === 'recusada' ? 'publicada' : 'recusada')}>
                    {i.status === 'recusada' ? 'Publicar' : 'Tirar do mural'}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="text-[12px] text-muted">Antes de publicar, tire nomes, contatos e qualquer dado pessoal do texto. Ideias de quem tem até 12 anos não chegam aqui (eles só votam).</p>
    </div>
  );
}
