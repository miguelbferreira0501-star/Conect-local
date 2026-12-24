// Administração › Pessoas: achar alguém, ver a ficha e cuidar da conta (Lumbi+, lumis e suspensão).
// Toda ação pede confirmação antes. Diário, humor e peso não aparecem aqui: são só da pessoa.
import { useEffect, useRef, useState } from 'react';
import { Ban, CalendarDays, Check, Copy, Gift, PawPrint, Search, ShieldCheck, Sparkles, UserX, Users, X } from 'lucide-react';
import { Seed, Sheet, toast } from '../../components/ui';
import { Hamster } from '../../components/Hamster';
import { http } from '../../lib/social/api';
import { addDays, copyText } from '../../lib/util';
import { todayKey } from '../../lib/store';
import { Carrega, Confirmar, data, esquecer, falhou, faz, fazHora, Filtros, IDADE, Inicial, nomePlano, num, plural, Selo, useAdmin, Vazio, type Pedido } from './kit';
import { fraseDaAcao } from './Historico';

export interface Pessoa {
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
interface Ficha extends Pessoa {
  trialUsed: boolean;
  emailVerified: boolean;
  ref: string;
  code: string | null;
  pet: string | null;
  fur: string | null;
  level: number;
  coins: number;
  items: number;
  days: number;
  days30: number;
  friends: number;
  reports: number;
  subs: { loja: string; plano: string; vence: string | null; ativo: boolean; teste: boolean }[];
  log: { action: string; at: number; author: string | null }[];
}

const temPlus = (p: { premiumUntil: string | null }) => !!p.premiumUntil && p.premiumUntil >= todayKey();

export function LinhaPessoa({ p, onClick, quando = 'vista' }: { p: Pessoa; onClick: () => void; quando?: 'vista' | 'criada' }) {
  return (
    <button className="adm-pessoa" onClick={onClick}>
      <Inicial name={p.name} id={p.id} />
      <span className="min-w-0 flex-1">
        <b>{p.name}</b>
        <small>{p.email}</small>
      </span>
      <span className="adm-pessoa-fim">
        {p.banned ? <Selo tom="rosa">Suspensa</Selo> : p.role === 'admin' ? <Selo tom="ceu">Equipe</Selo> : temPlus(p) ? <Selo tom="mel">Lumbi+</Selo> : null}
        <small>{quando === 'criada' ? `criada ${faz(p.createdAt)}` : faz(p.lastSeen) === 'hoje' ? 'usou hoje' : `usou ${faz(p.lastSeen)}`}</small>
      </span>
    </button>
  );
}

type Filtro = 'todas' | 'plus' | 'novas' | 'sumidas' | 'menores' | 'suspensas';
const FILTROS: { id: Filtro; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'novas', label: 'Novas' },
  { id: 'plus', label: 'Com Lumbi+' },
  { id: 'sumidas', label: 'Sumidas' },
  { id: 'menores', label: 'Menores de 18' },
  { id: 'suspensas', label: 'Suspensas' },
];
const EXPLICA: Record<Filtro, string> = {
  todas: 'da mais nova para a mais antiga',
  novas: 'criadas nos últimos 7 dias',
  plus: 'pagantes, teste grátis e presentes',
  sumidas: 'sem abrir o app há mais de 14 dias',
  menores: 'contas com menos de 18 anos',
  suspensas: 'não conseguem entrar no app',
};

export function Pessoas({ abrir, versao }: { abrir: (id: string) => void; versao: number }) {
  const [texto, setTexto] = useState('');
  const [q, setQ] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const [mais, setMais] = useState<{ chave: string; users: Pessoa[]; pagina: number }>({ chave: '', users: [], pagina: 0 });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setQ(texto.trim()), 300);
    return () => clearTimeout(t);
  }, [texto]);
  const chave = `/admin/users?filtro=${filtro}&q=${encodeURIComponent(q)}`;
  const lista = useAdmin<{ users: Pessoa[]; total: number }>(`${chave}&pagina=0`);
  const { reload } = lista;
  const primeira = useRef(true);
  useEffect(() => {
    if (primeira.current) return void (primeira.current = false);
    setMais({ chave: '', users: [], pagina: 0 });
    void reload();
  }, [versao]); // eslint-disable-line react-hooks/exhaustive-deps
  const extra = mais.chave === chave ? mais : { chave, users: [], pagina: 0 };
  return (
    <div className="adm-pilha">
      <div className="adm-busca">
        <Search size={20} aria-hidden="true" />
        <input type="search" aria-label="Buscar por nome, e-mail ou código" placeholder="Nome, e-mail ou código" autoCapitalize="none" autoCorrect="off" value={texto} onChange={(e) => setTexto(e.target.value)} />
        {texto && (
          <button onClick={() => setTexto('')} aria-label="Limpar busca">
            <X size={18} />
          </button>
        )}
      </div>
      <Filtros label="Mostrar" value={filtro} options={FILTROS} onChange={setFiltro} />
      <Carrega q={lista} linhas={3}>
        {(d) => {
          const todos = [...d.users, ...extra.users];
          if (!todos.length)
            return (
              <Vazio icon={Users} title={q ? 'Ninguém com essa busca' : 'Ninguém aqui agora'}>
                {q ? 'Confira o nome, o e-mail ou o código (HAMI-…).' : 'Quando houver alguém neste grupo, aparece aqui.'}
              </Vazio>
            );
          return (
            <section className="adm-card">
              <p className="adm-total">
                <b>{plural(d.total, 'pessoa', 'pessoas')}</b> · {EXPLICA[filtro]}
              </p>
              <ul className="adm-lista">
                {todos.map((p) => (
                  <li key={p.id}>
                    <LinhaPessoa p={p} onClick={() => abrir(p.id)} />
                  </li>
                ))}
              </ul>
              {todos.length < d.total && (
                <button
                  className="btn btn-ghost adm-mais"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      const r = await http<{ users: Pessoa[] }>('GET', `${chave}&pagina=${extra.pagina + 1}`);
                      setMais({ chave, users: [...extra.users, ...r.users], pagina: extra.pagina + 1 });
                    } catch (e) {
                      falhou(e);
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {busy ? 'Carregando…' : `Mostrar mais (faltam ${num(d.total - todos.length)})`}
                </button>
              )}
            </section>
          );
        }}
      </Carrega>
    </div>
  );
}

// ---------- Ficha ----------

export function FichaPessoa({ id, onClose, onChange }: { id: string | null; onClose: () => void; onChange: () => void }) {
  // Guarda a última pessoa para a gaveta não esvaziar enquanto desce.
  const [ultima, setUltima] = useState(id);
  useEffect(() => {
    if (id) setUltima(id);
  }, [id]);
  return (
    <Sheet open={!!id} onClose={onClose} title="Ficha da pessoa" className="adm-gaveta" top>
      {ultima && <Conteudo key={ultima} id={ultima} onChange={onChange} />}
    </Sheet>
  );
}

function Conteudo({ id, onChange }: { id: string; onChange: () => void }) {
  const q = useAdmin<{ user: Ficha }>(`/admin/users/${id}`);
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const feito = () => {
    esquecer('/admin/');
    void q.reload();
    onChange();
  };
  return (
    <>
      <Carrega q={q}>{({ user }) => <Detalhe u={user} pedir={setPedido} />}</Carrega>
      <Confirmar pedido={pedido} onClose={() => setPedido(null)} onDone={feito} />
    </>
  );
}

const LUMIS = [500, 1000, 5000, 10000];

function Detalhe({ u, pedir }: { u: Ficha; pedir: (p: Pedido) => void }) {
  const [lumis, setLumis] = useState(1000);
  const plus = temPlus(u);
  const paga = u.subs.some((s) => s.ativo && !s.teste);
  const nome = u.name.split(/\s+/)[0];
  const darPlus = (dias: number, titulo: string) => {
    // Soma a partir do fim do Lumbi+ atual: dar um presente nunca encurta o que a pessoa já tem.
    const ate = addDays(plus ? u.premiumUntil! : todayKey(), dias);
    pedir({ title: `Dar ${titulo} de Lumbi+?`, text: `${u.name} fica com Lumbi+ até ${data(ate)}.`, ok: 'Dar Lumbi+', run: () => http('POST', `/admin/users/${u.id}/premium`, { until: ate }), feito: `Lumbi+ até ${data(ate)}` });
  };
  const copiar = async (t: string, o: string) => toast((await copyText(t)) ? `${o} copiado` : 'Não deu para copiar');
  const fatos: [string, string][] = [
    ['Conta criada', data(u.createdAt)],
    ['Usou por último', faz(u.lastSeen)],
    ['Dias de uso', `${num(u.days)} (${u.days30} no último mês)`],
    ['Idade', IDADE[u.ageGroup] ?? u.ageGroup],
    ['Veio de', u.ref],
    ['E-mail', u.emailVerified ? 'confirmado' : 'não confirmado'],
    ['Amizades', num(u.friends)],
    ['Denúncias recebidas', num(u.reports)],
  ];
  return (
    <div className="adm-ficha">
      <div className="adm-ficha-topo">
        <span className="adm-ficha-pet" aria-hidden="true">
          <Hamster fur={u.fur ?? 'caramelo'} size={74} growth={1} mood="feliz" idle={false} label="" />
        </span>
        <span className="min-w-0 flex-1">
          <b>{u.name}</b>
          <small>{u.email}</small>
          <span className="adm-selos">
            {u.banned && <Selo tom="rosa">Suspensa</Selo>}
            {u.role === 'admin' && <Selo tom="ceu">Equipe</Selo>}
            {plus && <Selo tom="mel">{paga ? 'Assinante' : 'Lumbi+'}</Selo>}
            {u.ageGroup !== '18mais' && <Selo tom="lilas">Menor de 18</Selo>}
          </span>
        </span>
      </div>
      <div className="adm-ficha-copia">
        <button onClick={() => copiar(u.email, 'E-mail')}>
          <Copy size={15} /> E-mail
        </button>
        {u.code && (
          <button onClick={() => copiar(u.code!, 'Código')}>
            <Copy size={15} /> {u.code}
          </button>
        )}
      </div>

      <div className="adm-ficha-jogo">
        <span>
          <PawPrint size={18} aria-hidden="true" />
          <b>{u.pet ?? 'Lumbi'}</b>
          <small>o companheiro</small>
        </span>
        <span>
          <Sparkles size={18} aria-hidden="true" />
          <b>Nível {u.level}</b>
          <small>{plural(u.items, 'item', 'itens')}</small>
        </span>
        <span>
          <Seed size={18} />
          <b>{num(u.coins)}</b>
          <small>lumis</small>
        </span>
      </div>

      <section className="adm-bloco">
        <h3>
          <span className="adm-ico tom-mel">
            <Sparkles size={18} aria-hidden="true" />
          </span>
          Lumbi+
        </h3>
        <p>{plus ? `Ativo até ${data(u.premiumUntil)}.` : u.premiumUntil ? `Terminou em ${data(u.premiumUntil)}.` : u.trialUsed ? 'Já usou o teste grátis e não assina.' : 'Não tem.'}</p>
        {u.subs.map((s, i) => (
          <p key={i} className="adm-assina">
            <b>
              {s.loja} · {nomePlano(s.plano)}
              {s.teste ? ' (teste)' : ''}
            </b>
            <Selo tom={s.ativo ? 'verde' : 'cinza'}>{s.ativo ? `até ${data(s.vence)}` : 'encerrada'}</Selo>
          </p>
        ))}
        <div className="adm-botoes">
          <button className="btn btn-soft btn-sm" onClick={() => darPlus(30, '30 dias')}>
            + 30 dias
          </button>
          <button className="btn btn-soft btn-sm" onClick={() => darPlus(365, '1 ano')}>
            + 1 ano
          </button>
          {plus && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() =>
                pedir({
                  title: 'Tirar o Lumbi+?',
                  text: paga ? `${nome} paga uma assinatura. Tirar aqui não cancela a cobrança: isso só a loja (Google ou Apple) faz.` : `${nome} perde os benefícios agora.`,
                  ok: 'Tirar',
                  perigo: true,
                  run: () => http('POST', `/admin/users/${u.id}/premium`, { until: null }),
                  feito: 'Lumbi+ retirado',
                })
              }
            >
              Tirar
            </button>
          )}
        </div>
      </section>

      <section className="adm-bloco">
        <h3>
          <span className="adm-ico tom-lilas">
            <Gift size={18} aria-hidden="true" />
          </span>
          Dar lumis de presente
        </h3>
        <div className="adm-filtros is-quebra" role="group" aria-label="Quantos lumis">
          {LUMIS.map((n) => (
            <button key={n} aria-pressed={lumis === n} onClick={() => setLumis(n)}>
              {num(n)}
            </button>
          ))}
        </div>
        <div className="adm-dar">
          <label>
            <Seed size={20} />
            <span className="sr-only">Outro valor</span>
            <input type="number" inputMode="numeric" min={1} max={50000} value={lumis || ''} onChange={(e) => setLumis(Math.max(0, Math.min(50000, Math.floor(Number(e.target.value) || 0))))} />
          </label>
          <button
            className="btn btn-primary"
            disabled={!lumis}
            onClick={() => pedir({ title: `Dar ${num(lumis)} lumis?`, text: `${u.name} recebe na hora como "Presente da equipe Lumbi". Não dá para desfazer.`, ok: 'Dar lumis', run: () => http('POST', `/admin/users/${u.id}/coins`, { coins: lumis }), feito: `${num(lumis)} lumis para ${nome}` })}
          >
            Dar
          </button>
        </div>
      </section>

      <dl className="adm-fatos">
        {fatos.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      {u.role !== 'admin' && (
        <section className="adm-bloco">
          <h3>
            <span className={`adm-ico ${u.banned ? 'tom-verde' : 'tom-rosa'}`}>{u.banned ? <ShieldCheck size={18} aria-hidden="true" /> : <UserX size={18} aria-hidden="true" />}</span>
            {u.banned ? 'Conta suspensa' : 'Suspender a conta'}
          </h3>
          <p>{u.banned ? 'A pessoa não consegue entrar. Nada foi apagado.' : 'A pessoa sai do app na hora e não consegue entrar de novo. Nada é apagado, e dá para voltar atrás.'}</p>
          <div className="adm-botoes">
            <button
              className={`btn btn-sm ${u.banned ? 'btn-soft' : 'btn-ghost is-perigo-leve'}`}
              onClick={() =>
                pedir(
                  u.banned
                    ? { title: `Reativar a conta de ${nome}?`, text: 'A pessoa volta a entrar com a mesma senha.', ok: 'Reativar', run: () => http('POST', `/admin/users/${u.id}/ban`, { banned: false }), feito: 'Conta reativada' }
                    : { title: `Suspender a conta de ${nome}?`, text: 'A pessoa sai do app agora e não consegue entrar até você reativar.', ok: 'Suspender', perigo: true, run: () => http('POST', `/admin/users/${u.id}/ban`, { banned: true }), feito: 'Conta suspensa' },
                )
              }
            >
              {u.banned ? <Check size={16} /> : <Ban size={16} />} {u.banned ? 'Reativar conta' : 'Suspender conta'}
            </button>
          </div>
        </section>
      )}

      {u.log.length > 0 && (
        <section className="adm-bloco">
          <h3>
            <span className="adm-ico tom-cinza">
              <CalendarDays size={18} aria-hidden="true" />
            </span>
            O que a equipe já fez
          </h3>
          <ul className="adm-passos">
            {u.log.map((l, i) => (
              <li key={i}>
                <b>{fraseDaAcao(l.action).txt}</b>
                <small>
                  {l.author ?? 'Automático'} · {fazHora(l.at)}
                </small>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="adm-nota">Por privacidade, o diário, o humor, o peso e as mensagens das pessoas nunca aparecem na administração.</p>
    </div>
  );
}
