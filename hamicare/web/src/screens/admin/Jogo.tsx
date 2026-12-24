// Administração › Jogo: níveis, missões, arenas, baús, coleções e temporada, um assunto por página.
// As mudanças ficam num rascunho até a pessoa salvar; o servidor confere tudo e guarda cada versão.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ChevronDown, Dices, FlaskConical, Gift, History, ListChecks, Map as Mapa, Minus, Package, Plus, RotateCcw, Shapes, TrendingUp, TriangleAlert, Trophy, X, type LucideIcon } from 'lucide-react';
import { Seed, Sheet, toast } from '../../components/ui';
import { ArenaScene } from '../../components/ArenaScene';
import { Chest } from '../../components/Chest';
import { ItemIcon } from '../../components/ItemIcon';
import { http, ApiError } from '../../lib/social/api';
import { setGameCfg } from '../../lib/game';
import { itemById, ITEMS } from '../../data/items';
import { CHEST_ORDER, DEFAULT_GAME, RARITY_ORDER, chestPool, validateGameConfig, type ChestId, type GameConfig, type TaskCat } from '../../shared/game';
import { PERSONAS, simulateMany, type SimResult } from '../../shared/game/simulate';
import { Atalho, Carrega, Cartao, Confirmar, falhou, fazHora, num, plural, useAdmin, type Pedido, type Tom } from './kit';

type Pagina = 'niveis' | 'missoes' | 'arenas' | 'baus' | 'raridades' | 'colecoes' | 'temporada' | 'teste' | 'versoes';
export interface JogoVoltar {
  id: Pagina;
  titulo: string;
  voltar: () => void;
}
interface Versao {
  version: number;
  at: number;
  author: string | null;
  note: string | null;
}

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const POOL = chestPool();

/** O que cada página mexe: serve para marcar onde há mudança por salvar. */
const PARTES: Partial<Record<Pagina, (c: GameConfig) => unknown>> = {
  niveis: (c) => [c.levels, c.levelUp],
  missoes: (c) => [c.task, c.small, c.quest, c.achievementXp, c.extra, c.caps],
  arenas: (c) => c.arenas,
  baus: (c) => c.chests,
  raridades: (c) => [c.rarities, c.pity],
  colecoes: (c) => c.collections,
  temporada: (c) => c.season,
};
const PAGINAS: { id: Pagina; titulo: string; sub: string; icon: LucideIcon; tom: Tom }[] = [
  { id: 'niveis', titulo: 'Níveis', sub: 'XP de cada nível e o prêmio', icon: TrendingUp, tom: 'lilas' },
  { id: 'missoes', titulo: 'Missões e limites', sub: 'XP, lumis e o máximo por dia', icon: ListChecks, tom: 'verde' },
  { id: 'arenas', titulo: 'Arenas', sub: 'Nome, nível em que abre e prêmio', icon: Mapa, tom: 'ceu' },
  { id: 'baus', titulo: 'Baús', sub: 'Preço e chance de cada raridade', icon: Package, tom: 'mel' },
  { id: 'raridades', titulo: 'Repetidos e sorte', sub: 'Repetidos, Oficina e garantia', icon: Dices, tom: 'rosa' },
  { id: 'colecoes', titulo: 'Coleções', sub: 'As peças de cada álbum e o prêmio', icon: Shapes, tom: 'lilas' },
  { id: 'temporada', titulo: 'Temporada', sub: 'Prêmios da trilha grátis do mês', icon: Trophy, tom: 'mel' },
];
const FERRAMENTAS: typeof PAGINAS = [
  { id: 'teste', titulo: 'Testar um ano de jogo', sub: 'Simula quatro tipos de pessoa', icon: FlaskConical, tom: 'ceu' },
  { id: 'versoes', titulo: 'Versões salvas', sub: 'Veja o que mudou e volte se precisar', icon: History, tom: 'cinza' },
];
const RARO = { comum: 'Comum', incomum: 'Incomum', raro: 'Raro', epico: 'Épico', lendario: 'Lendário' } as const;
const CAT: Record<TaskCat, string> = { fitness: 'Movimento', autocuidado: 'Autocuidado', habitos: 'Hábitos', emocional: 'Emocional' };
const PEQUENAS: Record<keyof GameConfig['small'], string> = { cuidado: 'Cuidar do Lumbi', diario: 'Escrever no diário', pote: 'Pote da gratidão', humor: 'Contar o humor', bemestar: 'Exercício de bem-estar' };

const FAIXAS = { trek: 'Viagem', treasure: 'Tesouro', gift: 'Presente do dia' } as const;

/** Rascunho guardado fora da tela: trocar de aba não perde o que foi mexido. */
let rascunho: GameConfig | null = null;

export function Jogo({ pagina, setPagina }: { pagina: JogoVoltar | null; setPagina: (p: JogoVoltar | null) => void }) {
  const q = useAdmin<{ current: GameConfig; versions: Versao[] }>('/admin/game-config');
  return <Carrega q={q}>{(d) => <Editor key={d.current.version} atual={d.current} versoes={d.versions} recarregar={q.reload} pagina={pagina} setPagina={setPagina} />}</Carrega>;
}

type Mexer = (fn: (c: GameConfig) => void) => void;

function Editor({ atual, versoes, recarregar, pagina, setPagina }: { atual: GameConfig; versoes: Versao[]; recarregar: () => Promise<void>; pagina: JogoVoltar | null; setPagina: (p: JogoVoltar | null) => void }) {
  const [cfg, setCfg] = useState<GameConfig>(() => clone(rascunho ?? atual));
  const [salvar, setSalvar] = useState(false);
  const [nota, setNota] = useState('');
  const [busy, setBusy] = useState(false);
  const [doServidor, setDoServidor] = useState<string[]>([]);
  const [pedido, setPedido] = useState<Pedido | null>(null);

  const mexer: Mexer = (fn) =>
    setCfg((c) => {
      const n = clone(c);
      fn(n);
      return n;
    });
  const mudou = useMemo(() => PAGINAS.filter((p) => JSON.stringify(PARTES[p.id]!(cfg)) !== JSON.stringify(PARTES[p.id]!(atual))), [cfg, atual]);
  const erros = useMemo(() => validateGameConfig(cfg, POOL, (id) => !!itemById(id)), [cfg]);
  const problemas = [...new Set([...erros, ...doServidor])];
  useEffect(() => {
    rascunho = mudou.length ? cfg : null;
    setDoServidor([]);
  }, [cfg, mudou.length]);

  const abrir = (p: { id: Pagina; titulo: string }) => setPagina({ id: p.id, titulo: p.titulo, voltar: () => setPagina(null) });
  const gravar = async () => {
    setBusy(true);
    try {
      const r = await http<{ version: number }>('POST', '/admin/game-config', { config: cfg, note: nota.trim() });
      toast(`Versão ${r.version} salva. Vale em até 1 minuto.`);
      setGameCfg({ ...DEFAULT_GAME, ...cfg });
      rascunho = null;
      setSalvar(false);
      setPagina(null);
      await recarregar();
    } catch (e) {
      const errs = e instanceof ApiError ? (e.details as { errors?: string[] } | undefined)?.errors : undefined;
      if (errs) setDoServidor(errs);
      falhou(e);
    } finally {
      setBusy(false);
    }
  };

  const id = pagina?.id;
  return (
    <>
      {!id && (
        <>
          <p className="adm-versao">
            {versoes.length ? (
              <>
                Em uso: <b>versão {atual.version}</b>, salva {fazHora(versoes[0].at)}
                {versoes[0].author ? ` por ${versoes[0].author}` : ''}.
              </>
            ) : (
              'O jogo está com os números de fábrica.'
            )}{' '}
            O que você mudar só vale depois de salvar.
          </p>
          <div className="adm-card">
            <div className="adm-lista">
              {PAGINAS.map((p) => (
                <Atalho key={p.id} icon={p.icon} tom={p.tom} title={p.titulo} sub={mudou.includes(p) ? 'Mudança por salvar' : p.sub} onClick={() => abrir(p)} />
              ))}
            </div>
          </div>
          <div className="adm-card">
            <div className="adm-lista">
              {FERRAMENTAS.map((p) => (
                <Atalho key={p.id} icon={p.icon} tom={p.tom} title={p.titulo} sub={p.sub} onClick={() => abrir(p)} />
              ))}
            </div>
          </div>
        </>
      )}
      {id === 'niveis' && <Niveis cfg={cfg} mexer={mexer} />}
      {id === 'missoes' && <Missoes cfg={cfg} mexer={mexer} />}
      {id === 'arenas' && <Arenas cfg={cfg} mexer={mexer} />}
      {id === 'baus' && <Baus cfg={cfg} mexer={mexer} />}
      {id === 'raridades' && <Raridades cfg={cfg} mexer={mexer} />}
      {id === 'colecoes' && <Colecoes cfg={cfg} mexer={mexer} />}
      {id === 'temporada' && <Temporada cfg={cfg} mexer={mexer} />}
      {id === 'teste' && <Teste cfg={cfg} erros={erros} />}
      {id === 'versoes' && <Versoes versoes={versoes} pedir={setPedido} />}

      {mudou.length > 0 && id !== 'versoes' && (
        <div className="adm-salvar" role="region" aria-label="Mudanças por salvar">
          <span className="min-w-0 flex-1">
            <b>{problemas.length ? plural(problemas.length, 'coisa para arrumar', 'coisas para arrumar') : 'Mudanças por salvar'}</b>
            <small>{mudou.map((m) => m.titulo).join(', ')}</small>
          </span>
          <button className="btn btn-ghost btn-sm" onClick={() => setPedido({ title: 'Descartar as mudanças?', text: 'Os números voltam para a versão em uso.', ok: 'Descartar', perigo: true, run: async () => setCfg(clone(atual)), feito: 'Mudanças descartadas' })}>
            Descartar
          </button>
          <button className={`btn btn-sm ${problemas.length ? 'btn-soft' : 'btn-primary'}`} onClick={() => setSalvar(true)}>
            {problemas.length ? 'Ver' : 'Salvar'}
          </button>
        </div>
      )}

      <Sheet open={salvar} onClose={() => setSalvar(false)} title={problemas.length ? 'Arrume antes de salvar' : 'Salvar para todo mundo?'} className="adm-gaveta" top>
        <div className="adm-form">
          {problemas.length ? (
            <ul className="adm-erros">
              {problemas.slice(0, 14).map((x) => (
                <li key={x}>
                  <TriangleAlert size={16} aria-hidden="true" /> {x}
                </li>
              ))}
            </ul>
          ) : (
            <>
              <p>
                Mudou: <b>{mudou.map((m) => m.titulo).join(', ')}</b>. Vale para todas as pessoas em até 1 minuto. Se não der certo, é só voltar para uma versão antiga.
              </p>
              <label>
                O que mudou (para você lembrar depois)
                <input className="field" maxLength={120} placeholder="Ex.: baú de prata mais barato" value={nota} onChange={(e) => setNota(e.target.value)} />
              </label>
              <button className="btn btn-primary" disabled={busy} onClick={gravar}>
                {busy ? 'Salvando…' : 'Salvar nova versão'}
              </button>
            </>
          )}
        </div>
      </Sheet>
      <Confirmar pedido={pedido} onClose={() => setPedido(null)} onDone={() => void (id === 'versoes' && recarregar().then(() => setPagina(null)))} />
    </>
  );
}

// ---------- Campos ----------

function Campo({ label, value, onChange, step = 1, min = 0, fim, moeda }: { label: string; value: number | undefined; onChange: (v: number) => void; step?: number; min?: number; fim?: string; moeda?: boolean }) {
  return (
    <label className="adm-campo">
      <span>{label}</span>
      <span>
        {moeda && <Seed size={17} />}
        <input type="number" inputMode="decimal" step={step} min={min} value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))} />
        {fim && <em>{fim}</em>}
      </span>
    </label>
  );
}

function EscolheBau({ value, onChange, cfg }: { value: ChestId | undefined; onChange: (v: ChestId | undefined) => void; cfg: GameConfig }) {
  return (
    <label className="adm-campo">
      <span>Baú grátis</span>
      <span>
        <select value={value ?? ''} onChange={(e) => onChange((e.target.value || undefined) as ChestId | undefined)}>
          <option value="">Nenhum</option>
          {CHEST_ORDER.map((c) => (
            <option key={c} value={c}>
              {cfg.chests[c].name.replace('Baú de ', '').replace('Baú ', '')}
            </option>
          ))}
        </select>
        <ChevronDown size={16} aria-hidden="true" />
      </span>
    </label>
  );
}

/** Cartão que abre e fecha (o conteúdo só é desenhado aberto: algumas listas têm muitos desenhos). */
function Dobra({ topo, title, sub, children }: { topo?: ReactNode; title: string; sub?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="adm-card adm-dobra">
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        {topo}
        <span className="min-w-0 flex-1">
          <b>{title}</b>
          {sub && <small>{sub}</small>}
        </span>
        <ChevronDown size={20} aria-hidden="true" />
      </button>
      {open && <div>{children}</div>}
    </section>
  );
}

interface P {
  cfg: GameConfig;
  mexer: Mexer;
}

// ---------- Páginas ----------

function Niveis({ cfg, mexer }: P) {
  const f = cfg.levels.first;
  return (
    <>
      <Cartao title="XP de cada nível" sub="Quanto a pessoa junta para passar para o próximo">
        <div className="adm-campos is-3">
          {f.map((x, i) => (
            <Campo key={i} label={`${i + 1} para ${i + 2}`} value={x} min={10} onChange={(v) => mexer((c) => (c.levels.first[i] = v))} />
          ))}
        </div>
        <div className="adm-botoes">
          <button className="btn btn-soft btn-sm" onClick={() => mexer((c) => c.levels.first.push(Math.round((f[f.length - 1] ?? 100) * c.levels.growth)))} disabled={f.length >= 60}>
            <Plus size={16} /> Mais um nível
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => mexer((c) => c.levels.first.pop())} disabled={f.length <= 1}>
            <Minus size={16} /> Tirar o último
          </button>
        </div>
        <Campo label={`Do nível ${f.length + 1} em diante, cada um pede mais`} fim="%" value={Math.round((cfg.levels.growth - 1) * 1000) / 10} step={1} onChange={(v) => mexer((c) => (c.levels.growth = Math.round((1 + v / 100) * 1000) / 1000))} />
      </Cartao>
      <Cartao title="Prêmio por subir de nível" sub={`Exemplo: ao chegar no nível 5, ganha ${num(cfg.levelUp.base + cfg.levelUp.perLevel * 5)} lumis`}>
        <div className="adm-campos">
          <Campo label="Valor fixo" moeda value={cfg.levelUp.base} onChange={(v) => mexer((c) => (c.levelUp.base = v))} />
          <Campo label="Mais, por nível" moeda value={cfg.levelUp.perLevel} onChange={(v) => mexer((c) => (c.levelUp.perLevel = v))} />
        </div>
      </Cartao>
    </>
  );
}

/** Tabela de duas colunas (XP e lumis), usada em missões, ações pequenas e desafios. */
function XpLumis({ rows }: { rows: { label: string; xp: number; coins: number; set: (k: 'xp' | 'coins', v: number) => void }[] }) {
  return (
    <div className="adm-xl">
      <p aria-hidden="true">
        <span />
        <span>XP</span>
        <span>Lumis</span>
      </p>
      {rows.map((r) => (
        <p key={r.label}>
          <span>{r.label}</span>
          <input type="number" inputMode="numeric" min={0} aria-label={`${r.label}: XP`} value={r.xp} onChange={(e) => r.set('xp', Number(e.target.value) || 0)} />
          <input type="number" inputMode="numeric" min={0} aria-label={`${r.label}: lumis`} value={r.coins} onChange={(e) => r.set('coins', Number(e.target.value) || 0)} />
        </p>
      ))}
    </div>
  );
}

function Missoes({ cfg, mexer }: P) {
  return (
    <>
      <Cartao title="Missões" sub="O que cada uma rende">
        <XpLumis rows={['Leve', 'Normal', 'Puxada'].map((label, i) => ({ label, xp: cfg.task.xp[i], coins: cfg.task.coins[i], set: (k, v) => mexer((c) => (c.task[k][i] = v)) }))} />
      </Cartao>
      <Cartao title="Limites do dia" sub="Protegem contra exagero, principalmente no movimento">
        <div className="adm-campos">
          <Campo label="XP no dia" value={cfg.caps.day.xp} onChange={(v) => mexer((c) => (c.caps.day.xp = v))} />
          <Campo label="Lumis no dia" moeda value={cfg.caps.day.coins} onChange={(v) => mexer((c) => (c.caps.day.coins = v))} />
          <Campo label="Missões que contam" value={cfg.caps.tasks} onChange={(v) => mexer((c) => (c.caps.tasks = v))} />
          <Campo label="XP de passeios" value={cfg.caps.adventureXp} onChange={(v) => mexer((c) => (c.caps.adventureXp = v))} />
          {(Object.keys(cfg.caps.category) as TaskCat[]).map((k) => (
            <Campo key={k} label={`XP de ${CAT[k] ?? k}`} value={cfg.caps.category[k]} onChange={(v) => mexer((c) => (c.caps.category[k] = v))} />
          ))}
        </div>
      </Cartao>
      <Cartao title="Outras ações">
        <XpLumis rows={(Object.keys(cfg.small) as (keyof GameConfig['small'])[]).map((k) => ({ label: PEQUENAS[k] ?? k, ...cfg.small[k], set: (f, v) => mexer((c) => (c.small[k][f] = v)) }))} />
      </Cartao>
      <Cartao title="Viagens e presentes" sub="O jogo sorteia um valor entre o menor e o maior">
        <div className="adm-campos">
          {(['trek', 'treasure', 'gift'] as const).flatMap((k) =>
            ([0, 1] as const).map((i) => (
              <Campo key={`${k}${i}`} label={`${FAIXAS[k]}: ${i ? 'maior' : 'menor'}`} moeda value={cfg.extra[k][i]} onChange={(v) => mexer((c) => (c.extra[k][i] = v))} />
            )),
          )}
          <Campo label="Saquinho do passeio" moeda value={cfg.extra.bag} onChange={(v) => mexer((c) => (c.extra.bag = v))} />
        </div>
      </Cartao>
      <Cartao title="Desafios completos">
        <XpLumis rows={(['dia', 'semana', 'mes'] as const).map((k) => ({ label: { dia: 'Do dia', semana: 'Da semana', mes: 'Do mês' }[k], ...cfg.quest[k], set: (f, v) => mexer((c) => (c.quest[k][f] = v)) }))} />
        <Campo label="XP de cada conquista" value={cfg.achievementXp} onChange={(v) => mexer((c) => (c.achievementXp = v))} />
      </Cartao>
    </>
  );
}

function Arenas({ cfg, mexer }: P) {
  return (
    <>
      {cfg.arenas.map((a, i) => (
        <Dobra
          key={a.id}
          title={a.name}
          sub={`Abre no nível ${a.level} · ${num(a.reward.coins)} lumis${a.reward.chest ? ` + ${cfg.chests[a.reward.chest].name}` : ''}`}
          topo={
            <span className="adm-mini" aria-hidden="true">
              <ArenaScene arena={a.id} height={56} mini time="dia" />
            </span>
          }
        >
          <label className="adm-campo">
            <span>Nome</span>
            <span>
              <input value={a.name} maxLength={40} onChange={(e) => mexer((c) => (c.arenas[i].name = e.target.value))} />
            </span>
          </label>
          <label className="adm-campo">
            <span>Descrição</span>
            <span>
              <textarea rows={2} maxLength={140} value={a.desc} onChange={(e) => mexer((c) => (c.arenas[i].desc = e.target.value))} />
            </span>
          </label>
          <div className="adm-campos is-3">
            <Campo label="Abre no nível" value={a.level} min={1} onChange={(v) => mexer((c) => (c.arenas[i].level = v))} />
            <Campo label="Prêmio" moeda value={a.reward.coins} onChange={(v) => mexer((c) => (c.arenas[i].reward.coins = v))} />
            <EscolheBau cfg={cfg} value={a.reward.chest} onChange={(v) => mexer((c) => (c.arenas[i].reward.chest = v))} />
          </div>
        </Dobra>
      ))}
    </>
  );
}

function Baus({ cfg, mexer }: P) {
  return (
    <>
      {CHEST_ORDER.map((id) => {
        const ch = cfg.chests[id];
        const soma = Math.round(RARITY_ORDER.reduce((n, r) => n + (ch.odds[r] || 0), 0) * 10) / 10;
        return (
          <section key={id} className="adm-card adm-bau">
            <header>
              <Chest kind={id} size={58} />
              <span className="min-w-0 flex-1">
                <b>{ch.name}</b>
                <small className={soma === 100 ? '' : 'is-erro'}>{soma === 100 ? 'Chances somam 100%' : `Somam ${num(soma)}%: precisa dar 100%`}</small>
              </span>
              <Campo label="Preço" moeda value={ch.price} onChange={(v) => mexer((c) => (c.chests[id].price = v))} />
            </header>
            <div className="adm-chances" aria-hidden="true">
              {RARITY_ORDER.filter((r) => ch.odds[r] > 0).map((r) => (
                <i key={r} style={{ flexGrow: ch.odds[r], background: cfg.rarities[r].color }} />
              ))}
            </div>
            <div className="adm-campos is-5">
              {RARITY_ORDER.map((r) => (
                <label key={r} className="adm-campo is-chance">
                  <span>
                    <i style={{ background: cfg.rarities[r].color }} aria-hidden="true" />
                    {RARO[r]}
                  </span>
                  <span>
                    <input type="number" inputMode="decimal" step={0.1} min={0} max={100} aria-label={`${ch.name}: chance de ${RARO[r]} em %`} value={ch.odds[r]} onChange={(e) => mexer((c) => (c.chests[id].odds[r] = Number(e.target.value) || 0))} />
                    <em>%</em>
                  </span>
                </label>
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}

function Raridades({ cfg, mexer }: P) {
  return (
    <>
      <Cartao title="Item repetido e Oficina" sub="Em fragmentos: o que um repetido rende e quanto custa fabricar">
        <div className="adm-xl">
          <p aria-hidden="true">
            <span />
            <span>Rende</span>
            <span>Fabricar</span>
          </p>
          {RARITY_ORDER.map((r) => (
            <p key={r}>
              <span>
                <i className="adm-bolinha" style={{ background: cfg.rarities[r].color }} aria-hidden="true" /> {RARO[r]}
              </span>
              <input type="number" inputMode="numeric" min={1} aria-label={`${RARO[r]}: repetido rende`} value={cfg.rarities[r].fragments} onChange={(e) => mexer((c) => (c.rarities[r].fragments = Number(e.target.value) || 0))} />
              <input type="number" inputMode="numeric" min={1} aria-label={`${RARO[r]}: fabricar custa`} value={cfg.rarities[r].craft} onChange={(e) => mexer((c) => (c.rarities[r].craft = Number(e.target.value) || 0))} />
            </p>
          ))}
        </div>
      </Cartao>
      <Cartao title="Garantia contra azar" sub="Ninguém fica muitos baús seguidos sem um item bom">
        <div className="adm-campos">
          <Campo label="Item raro garantido em" fim="baús" value={cfg.pity.rareAfter} onChange={(v) => mexer((c) => (c.pity.rareAfter = v))} />
          <Campo label="Item lendário garantido em" fim="baús" value={cfg.pity.legendaryAfter} onChange={(v) => mexer((c) => (c.pity.legendaryAfter = v))} />
          <Campo label="A chance sobe a partir do" fim="º baú" value={cfg.pity.softFrom} onChange={(v) => mexer((c) => (c.pity.softFrom = v))} />
          <Campo label="Sobe a cada baú" fim="%" value={cfg.pity.softStep} onChange={(v) => mexer((c) => (c.pity.softStep = v))} />
        </div>
      </Cartao>
    </>
  );
}

const DE_BAU = new Set(POOL.map((x) => x.id));
const semAcento = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function Colecoes({ cfg, mexer }: P) {
  const [busca, setBusca] = useState<Record<string, string>>({});
  return (
    <>
      {cfg.collections.map((col, i) => {
        const termo = semAcento(busca[col.id]?.trim() ?? '');
        const achados = termo.length < 2 ? [] : ITEMS.filter((it) => DE_BAU.has(it.id) && !col.items.includes(it.id) && semAcento(it.name).includes(termo)).slice(0, 8);
        const primeira = itemById(col.items[0]);
        return (
          <Dobra key={col.id} title={col.name} sub={`${plural(col.items.length, 'peça', 'peças')} · ${num(col.reward.coins)} lumis e ${num(col.reward.xp)} XP`} topo={<span className="adm-peca-mini">{primeira && <ItemIcon item={primeira} size={26} />}</span>}>
            <label className="adm-campo">
              <span>Nome</span>
              <span>
                <input value={col.name} maxLength={40} onChange={(e) => mexer((c) => (c.collections[i].name = e.target.value))} />
              </span>
            </label>
            <div className="adm-campos">
              <Campo label="Prêmio" moeda value={col.reward.coins} onChange={(v) => mexer((c) => (c.collections[i].reward.coins = v))} />
              <Campo label="XP" value={col.reward.xp} onChange={(v) => mexer((c) => (c.collections[i].reward.xp = v))} />
            </div>
            <ul className="adm-pecas">
              {col.items.map((id) => {
                const it = itemById(id);
                return (
                  <li key={id}>
                    <span>{it && <ItemIcon item={it} size={30} />}</span>
                    <small>{it?.name ?? id}</small>
                    <button aria-label={`Tirar ${it?.name ?? id}`} onClick={() => mexer((c) => (c.collections[i].items = c.collections[i].items.filter((x) => x !== id)))}>
                      <X size={14} strokeWidth={3} />
                    </button>
                  </li>
                );
              })}
            </ul>
            <label className="adm-campo">
              <span>Acrescentar uma peça (só as que saem em baú)</span>
              <span>
                <input type="search" placeholder="Busque pelo nome" value={busca[col.id] ?? ''} onChange={(e) => setBusca({ ...busca, [col.id]: e.target.value })} />
              </span>
            </label>
            {termo.length >= 2 && !achados.length && <p className="adm-frase">Nenhuma peça com esse nome.</p>}
            {achados.length > 0 && (
              <ul className="adm-pecas is-busca">
                {achados.map((it) => (
                  <li key={it.id}>
                    <button
                      onClick={() => {
                        mexer((c) => c.collections[i].items.push(it.id));
                        setBusca({ ...busca, [col.id]: '' });
                      }}
                    >
                      <span>
                        <ItemIcon item={it} size={30} />
                      </span>
                      <small>{it.name}</small>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Dobra>
        );
      })}
    </>
  );
}

function Temporada({ cfg, mexer }: P) {
  return (
    <>
      <p className="adm-versao">A trilha é grátis para todo mundo e recomeça todo mês. Cada degrau abre com dias de uso no mês, sem precisar ser seguidos.</p>
      {cfg.season.tiers.map((t, i) => (
        <section key={i} className="adm-card adm-degrau">
          <header>
            <span className="adm-ico tom-mel">
              <Gift size={18} strokeWidth={2.4} aria-hidden="true" />
            </span>
            <b>Degrau {i + 1}</b>
          </header>
          <div className="adm-campos">
            <Campo label="Abre com" fim="dias" value={t.days} min={1} onChange={(v) => mexer((c) => (c.season.tiers[i].days = v))} />
            <Campo label="Lumis" moeda value={t.coins ?? 0} onChange={(v) => mexer((c) => (c.season.tiers[i].coins = v || undefined))} />
            <Campo label="Fragmentos" value={t.fragments ?? 0} onChange={(v) => mexer((c) => (c.season.tiers[i].fragments = v || undefined))} />
            <EscolheBau cfg={cfg} value={t.chest} onChange={(v) => mexer((c) => (c.season.tiers[i].chest = v))} />
          </div>
        </section>
      ))}
    </>
  );
}

function Teste({ cfg, erros }: { cfg: GameConfig; erros: string[] }) {
  const [r, setR] = useState<{ de: GameConfig; res: SimResult[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const velho = r && r.de !== cfg;
  const ultima = cfg.arenas[cfg.arenas.length - 1]?.level;
  return (
    <>
      <Cartao title="Como fica um ano de jogo" sub="O computador joga 365 dias no lugar de quatro tipos de pessoa">
        <button
          className="btn btn-primary"
          disabled={busy || erros.length > 0}
          onClick={() => {
            setBusy(true);
            // Deixa o botão mudar de texto antes da conta (que ocupa o navegador por um instante).
            setTimeout(() => {
              setR({ de: cfg, res: PERSONAS.map((p) => simulateMany(p, cfg, POOL, 365, 8)) });
              setBusy(false);
            }, 30);
          }}
        >
          <FlaskConical size={18} /> {busy ? 'Testando…' : r ? 'Testar de novo' : 'Começar o teste'}
        </button>
        {erros.length > 0 && <p className="adm-erro">Arrume os números primeiro: {erros[0]}</p>}
      </Cartao>
      {r?.res.map((x) => {
        const p = PERSONAS.find((y) => y.id === x.persona);
        const [nome, resto] = (p?.label ?? x.persona).split(' (');
        const fim = x.levelDay[ultima];
        return (
          <Cartao key={x.persona} title={nome} sub={resto?.replace(')', '')} className={velho ? 'is-busy' : ''}>
            <dl className="adm-fatos">
              {(
                [
                  ['Chega ao nível 5', x.levelDay[5] == null ? 'não chega' : `no dia ${x.levelDay[5]}`],
                  ['Chega à última arena', fim == null ? `não (para na ${x.finalArena}ª)` : `no dia ${fim}`],
                  ['Lumis por semana', num(x.coinsPerWeek)],
                  ['Termina no nível', String(x.finalLevel)],
                ] as const
              ).map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </Cartao>
        );
      })}
    </>
  );
}

function Versoes({ versoes, pedir }: { versoes: Versao[]; pedir: (p: Pedido) => void }) {
  if (!versoes.length)
    return (
      <Cartao title="Nenhuma versão salva">
        <p className="adm-frase">O jogo está com os números de fábrica. Quando você salvar uma mudança, ela aparece aqui.</p>
      </Cartao>
    );
  return (
    <section className="adm-card">
      <ul className="adm-lista">
        {versoes.map((v, i) => (
          <li key={v.version} className="adm-atalho is-texto">
            <span className={`adm-ico tom-${i ? 'cinza' : 'verde'}`}>
              <History size={18} strokeWidth={2.4} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <b>{v.note || `Versão ${v.version}`}</b>
              <small>
                {v.note && v.note !== `Versão ${v.version}` ? `Versão ${v.version} · ` : ''}
                {fazHora(v.at)}
                {v.author ? ` · ${v.author}` : ''}
              </small>
            </span>
            {i ? (
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  pedir({
                    title: `Voltar para a versão ${v.version}?`,
                    text: 'Vale para todo mundo em até 1 minuto. A versão de agora continua guardada aqui.',
                    ok: 'Voltar',
                    run: async () => {
                      await http('POST', `/admin/game-config/${v.version}/restore`);
                      rascunho = null;
                    },
                    feito: `Voltou para a versão ${v.version}`,
                  });
                }}
              >
                <RotateCcw size={15} /> Usar
              </button>
            ) : (
              <span className="adm-selo tom-verde">Em uso</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
