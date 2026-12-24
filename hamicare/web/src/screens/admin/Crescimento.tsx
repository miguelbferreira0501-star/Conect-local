// Administração › Crescimento: quem volta depois de se cadastrar, quantas viram assinantes, de onde vêm e a lista de espera.
import { Copy } from 'lucide-react';
import { toast } from '../../components/ui';
import { copyText } from '../../lib/util';
import { Barras, Carrega, Cartao, num, pct, plural, useAdmin } from './kit';

type Volta = { elegiveis: number; voltaram: number };
interface Metricas {
  retencao?: Record<string, Volta>;
  cadastros90: number;
  testes: number;
  testesVencidos: number;
  pagantesDepoisDoTeste: number;
  origem: Record<string, number>;
  turmas: number;
  amizades30: number;
}
interface Turma {
  semana: string;
  cadastros: number;
  dias: Record<string, Volta>;
}

/** Metas da fase 1 do plano de divulgação (referência: o Finch tem 54% no dia 1 e 20% no dia 60). */
const META: Record<string, number> = { d1: 40, d7: 20, d14: 15, d30: 10 };
const nota = (p: number, meta: number) => (p >= meta ? 'boa' : p >= meta * 0.6 ? 'perto' : 'longe');

export function Crescimento() {
  const m = useAdmin<{ metrics: Metricas }>('/admin/metrics');
  const t = useAdmin<{ cohorts: Turma[] }>('/admin/cohorts');
  const espera = useAdmin<{ list: { email: string }[] }>('/admin/lista-espera');
  return (
    <div className="adm-pilha">
      <Carrega q={m} linhas={3}>
        {({ metrics: d }) => (
          <>
            <Cartao title="Quem volta" sub="De cada 100 que criam conta, quantas abrem o app de novo">
              <ul className="adm-volta">
                {(['d1', 'd7', 'd30'] as const).map((k) => {
                  const r = d.retencao?.[k] ?? { elegiveis: 0, voltaram: 0 };
                  const p = r.elegiveis ? Math.round((r.voltaram / r.elegiveis) * 100) : 0;
                  return (
                    <li key={k}>
                      <span>
                        {k === 'd1' ? 'No dia seguinte' : `Depois de ${k.slice(1)} dias`}
                        <small>{r.elegiveis ? `${num(r.voltaram)} de ${num(r.elegiveis)} pessoas` : 'ainda sem gente suficiente'}</small>
                      </span>
                      <b>{r.elegiveis ? `${p}%` : '–'}</b>
                      <i>
                        <i style={{ width: `${Math.min(100, p)}%` }} />
                        <em style={{ left: `${META[k]}%` }}>
                          <span>meta {META[k]}%</span>
                        </em>
                      </i>
                    </li>
                  );
                })}
              </ul>
            </Cartao>
            <Cartao title="Do cadastro à assinatura" sub="Últimos 90 dias">
              <Barras
                total={d.cadastros90}
                rows={[
                  { label: 'Criaram conta', n: d.cadastros90 },
                  { label: 'Começaram o teste grátis', n: d.testes, txt: `${num(d.testes)} (${pct(d.testes, d.cadastros90)})` },
                  { label: 'Assinaram depois do teste', n: d.pagantesDepoisDoTeste, txt: `${num(d.pagantesDepoisDoTeste)} (${pct(d.pagantesDepoisDoTeste, d.testesVencidos)} dos testes)` },
                ]}
              />
            </Cartao>
            <Cartao title="De onde vieram" sub="Pelo link com ?ref= no fim">
              <Barras rows={Object.entries(d.origem).sort((a, b) => b[1] - a[1]).map(([label, n]) => ({ label: label === 'direto' ? 'Direto (sem link)' : label, n }))} />
            </Cartao>
          </>
        )}
      </Carrega>
      <Carrega q={t} linhas={1}>
        {({ cohorts }) => (
          <Cartao title="Semana a semana" sub="Quem entrou em cada semana e voltou depois">
            {!cohorts.length ? (
              <p className="adm-frase">Ainda não tem cadastros nas últimas 10 semanas.</p>
            ) : (
              <div className="adm-tab-rola is-toda">
                <table className="adm-tab is-notas">
                  <thead>
                    <tr>
                      <th>Semana de</th>
                      <th>Pessoas</th>
                      {Object.keys(META).map((k) => (
                        <th key={k}>Dia {k.slice(1)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {cohorts.map((r) => (
                      <tr key={r.semana}>
                        <td>{r.semana.split('-').reverse().slice(0, 2).join('/')}</td>
                        <td>{num(r.cadastros)}</td>
                        {Object.keys(META).map((k) => {
                          const c = r.dias?.[k];
                          if (!c?.elegiveis) return <td key={k} className="is-cedo">·</td>;
                          const p = Math.round((c.voltaram / c.elegiveis) * 100);
                          return (
                            <td key={k} title={`${c.voltaram} de ${c.elegiveis}`}>
                              <span className={`nota-${nota(p, META[k])}`}>{p}%</span>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="adm-legenda">
              <span className="nota-boa">bateu a meta</span>
              <span className="nota-perto">perto</span>
              <span className="nota-longe">longe</span>
              <span>· ainda não chegou o dia</span>
            </p>
          </Cartao>
        )}
      </Carrega>
      {espera.data && (
        <Cartao title="Esperando no iPhone" sub={`${plural(espera.data.list.length, 'e-mail deixado', 'e-mails deixados')} no site`}>
          {!!espera.data.list.length && (
            <button className="btn btn-soft btn-sm" onClick={async () => toast((await copyText(espera.data!.list.map((w) => w.email).join(', '))) ? 'E-mails copiados' : 'Não deu para copiar')}>
              <Copy size={16} /> Copiar os e-mails
            </button>
          )}
        </Cartao>
      )}
    </div>
  );
}
