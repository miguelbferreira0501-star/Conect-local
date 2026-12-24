// Peças da administração: carregar dados (com memória entre as abas), cartões, números, linhas, avisos de
// confirmação e o gráfico dos últimos 30 dias. Tudo usa as cores do app e funciona no claro e no escuro.
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronRight, RefreshCw, type LucideIcon } from 'lucide-react';
import { toast } from '../../components/ui';
import { http, ApiError } from '../../lib/social/api';
import { dayDiff } from '../../lib/util';
import { todayKey } from '../../lib/store';

export type Secao = 'inicio' | 'pessoas' | 'comunidade' | 'dinheiro' | 'mais' | 'crescimento' | 'eventos' | 'jogo' | 'historico';

export const falhou = (e: unknown) => toast(e instanceof ApiError ? e.message : 'Não deu certo agora. Tente de novo.');

// ---------- Dados ----------

const memoria = new Map<string, unknown>();
/** Apaga o que está guardado (ao sair da administração ou depois de mudar alguma coisa). */
export const esquecer = (comeco = '') => [...memoria.keys()].forEach((k) => k.startsWith(comeco) && memoria.delete(k));

export interface Dados<T> {
  data: T | null;
  erro: string | null;
  busy: boolean;
  reload: () => Promise<void>;
}

/** Busca uma rota da administração. Volta para a aba já com os últimos números e atualiza por trás. */
export function useAdmin<T>(path: string | null): Dados<T> {
  const [st, setSt] = useState<{ path: string | null; data: T | null; erro: string | null; busy: boolean }>(() => ({ path, data: (path && (memoria.get(path) as T)) || null, erro: null, busy: !!path }));
  const vez = useRef(0);
  const reload = useCallback(async () => {
    if (!path) return;
    const n = ++vez.current;
    setSt((s) => ({ path, data: (memoria.get(path) as T) ?? s.data, erro: null, busy: true }));
    try {
      const data = await http<T>('GET', path);
      memoria.set(path, data);
      if (n === vez.current) setSt({ path, data, erro: null, busy: false });
    } catch (e) {
      if (n === vez.current) setSt((s) => ({ ...s, erro: e instanceof ApiError ? e.message : 'Não deu para carregar. Confira a internet.', busy: false }));
    }
  }, [path]);
  useEffect(() => {
    void reload();
    return () => void vez.current++;
  }, [reload]);
  return { data: st.data, erro: st.erro, busy: st.busy, reload };
}

/** Mostra o conteúdo quando chega; antes disso, um esqueleto; se falhar, o botão de tentar de novo. */
export function Carrega<T>({ q, linhas = 3, children }: { q: Dados<T>; linhas?: number; children: (d: T) => ReactNode }) {
  if (q.data) return <div className={`adm-pilha ${q.busy ? 'is-busy' : ''}`}>{children(q.data)}</div>;
  if (q.erro)
    return (
      <div className="adm-card adm-vazio" role="alert">
        <b>Não carregou</b>
        <span>{q.erro}</span>
        <button className="btn btn-soft btn-sm" onClick={() => void q.reload()}>
          <RefreshCw size={16} /> Tentar de novo
        </button>
      </div>
    );
  return (
    <div className="adm-pilha" role="status" aria-label="Carregando">
      {Array.from({ length: linhas }, (_, i) => (
        <span key={i} className="adm-osso" style={{ height: i ? 84 : 132 }} />
      ))}
    </div>
  );
}

// ---------- Textos ----------

export const num = (n: number) => n.toLocaleString('pt-BR');
export const brl = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : '–');
export const plural = (n: number, um: string, varios: string) => `${num(n)} ${n === 1 ? um : varios}`;

const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
/** 2026-12-24 → "24 dez" (com o ano, se não for o deste ano). */
export function data(d: string | null | undefined): string {
  if (!d) return '–';
  const [a, m, dd] = d.slice(0, 10).split('-');
  return `${Number(dd)} ${MES[Number(m) - 1]}${a === todayKey().slice(0, 4) ? '' : ` ${a}`}`;
}
/** Há quanto tempo foi (hoje, ontem, há 5 dias, há 2 meses). */
export function faz(d: string | null | undefined): string {
  if (!d) return 'nunca';
  const n = dayDiff(d.slice(0, 10), todayKey());
  if (n <= 0) return 'hoje';
  if (n === 1) return 'ontem';
  if (n < 60) return `há ${n} dias`;
  return `há ${Math.floor(n / 30)} meses`;
}
/** Mesma coisa para um horário exato (há 5 min, há 3 h). */
export function fazHora(ms: number): string {
  const min = Math.max(0, Math.round((Date.now() - ms) / 60000));
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  if (min < 60 * 24) return `há ${Math.round(min / 60)} h`;
  return faz(new Date(ms).toLocaleDateString('sv-SE'));
}
export const IDADE: Record<string, string> = { '18mais': '18 anos ou mais', '13a17': '13 a 17 anos', ate12: 'até 12 anos' };
export const nomePlano = (p: string) => (p.includes('anual') || p.endsWith('· ano') ? 'Anual' : p.includes('mensal') || p.endsWith('· mes') ? 'Mensal' : p);

// ---------- Peças ----------

export function Cartao({ title, sub, action, children, className = '' }: { title?: string; sub?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`adm-card ${className}`}>
      {(title || action) && (
        <header className="adm-card-top">
          <span className="min-w-0">
            {title && <h3>{title}</h3>}
            {sub && <small>{sub}</small>}
          </span>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function Numero({ icon: Icon, n, label, hint, tom = 'lilas' }: { icon: LucideIcon; n: string | number; label: string; hint?: string; tom?: Tom }) {
  return (
    <div className="adm-num">
      <span className={`adm-ico tom-${tom}`}>
        <Icon size={18} strokeWidth={2.4} aria-hidden="true" />
      </span>
      <b>{typeof n === 'number' ? num(n) : n}</b>
      <span>{label}</span>
      {hint && <small>{hint}</small>}
    </div>
  );
}

export type Tom = 'lilas' | 'verde' | 'mel' | 'rosa' | 'ceu' | 'cinza';

/** Linha que leva a algum lugar: desenho, texto, número e a setinha. */
export function Atalho({ icon: Icon, tom = 'lilas', title, sub, n, onClick }: { icon: LucideIcon; tom?: Tom; title: string; sub?: string; n?: number; onClick: () => void }) {
  return (
    <button className="adm-atalho" onClick={onClick}>
      <span className={`adm-ico tom-${tom}`}>
        <Icon size={20} strokeWidth={2.4} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <b>{title}</b>
        {sub && <small>{sub}</small>}
      </span>
      {n != null && n > 0 && <em className="adm-conta">{num(n)}</em>}
      <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden="true" />
    </button>
  );
}

export const Selo = ({ tom = 'cinza', children }: { tom?: Tom; children: ReactNode }) => <span className={`adm-selo tom-${tom}`}>{children}</span>;

/** As iniciais da pessoa num quadradinho de cor (sempre a mesma cor para a mesma pessoa). */
export function Inicial({ name, id, size = 42 }: { name: string; id: string; size?: number }) {
  const partes = name.trim().split(/\s+/).filter(Boolean);
  const txt = ((partes[0]?.[0] ?? '?') + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
  const tons: Tom[] = ['lilas', 'verde', 'mel', 'rosa', 'ceu'];
  const tom = tons[[...id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % tons.length];
  return (
    <span className={`adm-inicial tom-${tom}`} style={{ width: size, height: size, fontSize: size * 0.36 }} aria-hidden="true">
      {txt}
    </span>
  );
}

export function Vazio({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <div className="adm-card adm-vazio">
      <span className="adm-ico tom-verde">
        <Icon size={22} strokeWidth={2.4} aria-hidden="true" />
      </span>
      <b>{title}</b>
      {children && <span>{children}</span>}
    </div>
  );
}

/** Botões de escolher um filtro, em linha (rolam para o lado quando não cabem). */
export function Filtros<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: string; n?: number }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="adm-filtros" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
          {o.label}
          {o.n != null && <em>{num(o.n)}</em>}
        </button>
      ))}
    </div>
  );
}

/** Lista de barras deitadas (uma cor só: o tamanho é que conta). */
export function Barras({ rows, total }: { rows: { label: string; n: number; txt?: string }[]; total?: number }) {
  const max = Math.max(1, total ?? 0, ...rows.map((r) => r.n));
  return (
    <ul className="adm-barras">
      {rows.map((r) => (
        <li key={r.label}>
          <span>{r.label}</span>
          <b>{r.txt ?? num(r.n)}</b>
          <i>{r.n > 0 && <i style={{ width: `${Math.max(1.5, (r.n / max) * 100)}%` }} />}</i>
        </li>
      ))}
    </ul>
  );
}

// ---------- Confirmar antes de agir ----------

export interface Pedido {
  title: string;
  text?: string;
  ok: string;
  perigo?: boolean;
  /** O que fazer (chama o servidor) e o aviso que aparece quando dá certo. */
  run: () => Promise<unknown>;
  feito: string;
}

export function Confirmar({ pedido, onClose, onDone }: { pedido: Pedido | null; onClose: () => void; onDone?: () => void }) {
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!pedido) return;
    ref.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && (e.stopImmediatePropagation(), onClose());
    window.addEventListener('keydown', esc, true);
    return () => window.removeEventListener('keydown', esc, true);
  }, [pedido, onClose]);
  if (!pedido) return null;
  return (
    <div className="adm-confirma" role="alertdialog" aria-modal="true" aria-label={pedido.title}>
      <div className="overlay is-open" onClick={() => !busy && onClose()} />
      <div className="adm-confirma-cx">
        <h3>{pedido.title}</h3>
        {pedido.text && <p>{pedido.text}</p>}
        <div>
          <button ref={ref} className="btn btn-ghost" onClick={onClose} disabled={busy}>
            Cancelar
          </button>
          <button
            className={`btn btn-primary ${pedido.perigo ? 'is-perigo' : ''}`}
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await pedido.run();
                toast(pedido.feito);
                onClose();
                onDone?.();
              } catch (e) {
                falhou(e);
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? 'Um instante…' : pedido.ok}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Gráfico dos últimos 30 dias ----------

export interface DiaSerie {
  dia: string;
  novos: number;
  ativos: number;
}
const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

/** Colunas por dia. Uma medida por vez (os tamanhos são muito diferentes); tocar num dia mostra os dois números. */
export function Grafico({ serie }: { serie: DiaSerie[] }) {
  const [medida, setMedida] = useState<'ativos' | 'novos'>('ativos');
  const [sel, setSel] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const fim = serie.length - 1;
  const i = sel ?? fim;
  const d = serie[i];
  const max = Math.max(1, ...serie.map((x) => x[medida]));
  // Topo redondo para a régua (2, 4, 10, 60, 80…) com o meio inteiro.
  const passo = 10 ** Math.floor(Math.log10(max));
  const topo = [1, 2, 4, 6, 8, 10].map((k) => k * passo).find((v) => v >= max) ?? 10 * passo;
  if (!d) return null;
  const aponta = (x: number) => {
    const r = box.current!.getBoundingClientRect();
    setSel(Math.max(0, Math.min(fim, Math.floor(((x - r.left) / r.width) * serie.length))));
  };
  const quando = i === fim ? 'Hoje' : i === fim - 1 ? 'Ontem' : `${SEMANA[new Date(`${d.dia}T12:00`).getDay()]}, ${data(d.dia)}`;
  return (
    <Cartao className="adm-graf">
      <header className="adm-card-top">
        <span className="adm-graf-n" aria-live="polite">
          <small>{quando}</small>
          <b>{num(d[medida])}</b>
          <span>{medida === 'ativos' ? 'abriram o app' : 'contas novas'}</span>
        </span>
        <div className="adm-troca" role="group" aria-label="O que mostrar no gráfico">
          <button aria-pressed={medida === 'ativos'} onClick={() => setMedida('ativos')}>
            Uso
          </button>
          <button aria-pressed={medida === 'novos'} onClick={() => setMedida('novos')}>
            Contas novas
          </button>
        </div>
      </header>
      <div className="adm-graf-corpo">
        <div className="adm-graf-regua" aria-hidden="true">
          <span>{num(topo)}</span>
          <span>{topo > 1 ? num(topo / 2) : ''}</span>
          <span>0</span>
        </div>
        <div
          ref={box}
          className="adm-graf-cols"
          role="slider"
          tabIndex={0}
          aria-label={medida === 'ativos' ? 'Pessoas que abriram o app por dia' : 'Contas novas por dia'}
          aria-valuemin={0}
          aria-valuemax={fim}
          aria-valuenow={i}
          aria-valuetext={`${quando}: ${d.ativos} abriram o app, ${d.novos} contas novas`}
          onPointerDown={(e) => aponta(e.clientX)}
          onPointerMove={(e) => (e.pointerType === 'mouse' || e.buttons > 0) && aponta(e.clientX)}
          onPointerLeave={(e) => e.pointerType === 'mouse' && setSel(null)}
          onKeyDown={(e) => {
            const k = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
            if (k) (e.preventDefault(), setSel(Math.max(0, Math.min(fim, i + k))));
          }}
        >
          {serie.map((x, k) => (
            <span key={x.dia} className={k === i ? 'is-sel' : undefined}>
              <i className={`m-${medida}`} style={{ height: `${(x[medida] / topo) * 100}%`, minHeight: x[medida] ? 3 : 0 }} />
            </span>
          ))}
        </div>
      </div>
      <div className="adm-graf-dias" aria-hidden="true">
        <span>{data(serie[0].dia)}</span>
        <span>{data(serie[Math.floor(fim / 2)].dia)}</span>
        <span>hoje</span>
      </div>
      <details className="adm-det">
        <summary>Ver em tabela</summary>
        <div className="adm-tab-rola">
          <table className="adm-tab">
            <thead>
              <tr>
                <th>Dia</th>
                <th>Abriram</th>
                <th>Contas novas</th>
              </tr>
            </thead>
            <tbody>
              {[...serie].reverse().map((x) => (
                <tr key={x.dia}>
                  <td>{data(x.dia)}</td>
                  <td>{num(x.ativos)}</td>
                  <td>{num(x.novos)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </Cartao>
  );
}
