// Administração › Início: o que precisa de atenção, os números de hoje e as contas mais novas.
import { CalendarHeart, CircleCheck, Flag, Heart, Lightbulb, Repeat, Sparkles, Users, Wallet } from 'lucide-react';
import { Atalho, brl, Carrega, Cartao, Grafico, num, Numero, pct, useAdmin, type DiaSerie, type Secao } from './kit';
import { LinhaPessoa, type Pessoa } from './Pessoas';

export interface Painel {
  usuarios: { total: number; novosHoje: number; novos7: number; novos30: number; ativosHoje: number; ativos7: number; ativos30: number; menores: number };
  serie: DiaSerie[];
  assinantes: { plusAtivos: number; googleMensal: number; googleAnual: number; appleMensal: number; appleAnual: number; guardiao: number; teste: number };
  mrrCents: number;
  guardiao30Cents: number;
  pagamentos: { loja: string; plano: string; nome: string | null; email: string | null; quando: string; vence: string | null; ativo: boolean }[];
}
export interface Pendencias {
  denuncias: number;
  ideias: number;
  eventos: number;
  espera: number;
}
export const pagantes = (a: Painel['assinantes']) => a.googleMensal + a.googleAnual + a.appleMensal + a.appleAnual;

export function Resumo({ ir, abrir, pend }: { ir: (s: Secao, aba?: string) => void; abrir: (id: string) => void; pend: Pendencias | null }) {
  const q = useAdmin<{ dashboard: Painel }>('/admin/dashboard');
  const novas = useAdmin<{ users: Pessoa[] }>('/admin/users?filtro=todas&pagina=0&q=');
  return (
    <Carrega q={q} linhas={4}>
      {({ dashboard: d }) => {
        const u = d.usuarios;
        const ontem = d.serie[d.serie.length - 2];
        const pag = pagantes(d.assinantes);
        return (
          <>
            <section className="adm-hoje">
              <div>
                <small>Abriram hoje</small>
                <b>{num(u.ativosHoje)}</b>
                <span>ontem: {num(ontem?.ativos ?? 0)}</span>
              </div>
              <div>
                <small>Contas novas</small>
                <b>{num(u.novosHoje)}</b>
                <span>ontem: {num(ontem?.novos ?? 0)}</span>
              </div>
              <div>
                <small>Assinantes</small>
                <b>{num(pag)}</b>
                <span>pagando agora</span>
              </div>
            </section>

            {pend && (pend.denuncias || pend.ideias) ? (
              <Cartao title="Esperando você">
                <div className="adm-lista">
                  {pend.denuncias > 0 && <Atalho icon={Flag} tom="rosa" title={pend.denuncias === 1 ? 'Denúncia para olhar' : 'Denúncias para olhar'} sub="Veja o conteúdo e decida se fica" n={pend.denuncias} onClick={() => ir('comunidade', 'denuncias')} />}
                  {pend.ideias > 0 && <Atalho icon={Lightbulb} tom="mel" title={pend.ideias === 1 ? 'Ideia nova para ler' : 'Ideias novas para ler'} sub="Publique no mural ou recuse" n={pend.ideias} onClick={() => ir('comunidade', 'ideias')} />}
                </div>
              </Cartao>
            ) : pend ? (
              <p className="adm-emdia">
                <CircleCheck size={20} aria-hidden="true" /> Tudo em dia: nenhuma denúncia e nenhuma ideia esperando.
              </p>
            ) : null}

            <Grafico serie={d.serie} />

            <div className="adm-nums">
              <Numero icon={Users} n={u.total} label="contas criadas" hint={`+${num(u.novos7)} nesta semana`} />
              <Numero icon={Repeat} tom="ceu" n={pct(u.ativos7, u.ativos30)} label="voltam toda semana" hint={`${num(u.ativos7)} de ${num(u.ativos30)} no mês`} />
              <Numero icon={Wallet} tom="verde" n={brl(d.mrrCents)} label="por mês (estimado)" hint="antes da taxa das lojas" />
              <Numero icon={Sparkles} tom="mel" n={d.assinantes.plusAtivos} label="com Lumbi+ agora" hint={`${num(d.assinantes.teste)} no teste grátis`} />
            </div>

            <Cartao
              title="Contas mais novas"
              action={
                <button className="adm-link" onClick={() => ir('pessoas')}>
                  Ver todas
                </button>
              }
            >
              <ul className="adm-lista">
                {(novas.data?.users ?? []).slice(0, 5).map((p) => (
                  <li key={p.id}>
                    <LinhaPessoa p={p} onClick={() => abrir(p.id)} quando="criada" />
                  </li>
                ))}
              </ul>
            </Cartao>

            <Cartao title="Ir direto para">
              <div className="adm-lista">
                <Atalho icon={Heart} tom="rosa" title="Crescimento" sub="Quem volta e de onde vêm" onClick={() => ir('crescimento')} />
                <Atalho icon={CalendarHeart} tom="ceu" title="Eventos" sub={pend?.eventos ? `${pend.eventos} no ar agora` : 'Nenhum no ar agora'} onClick={() => ir('eventos')} />
              </div>
            </Cartao>
          </>
        );
      }}
    </Carrega>
  );
}
