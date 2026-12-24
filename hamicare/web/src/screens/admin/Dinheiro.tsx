// Administração › Dinheiro: receita estimada, quem assina (e por onde) e os pagamentos mais recentes.
import { HeartHandshake, Hourglass, Receipt } from 'lucide-react';
import { Barras, brl, Carrega, Cartao, data, faz, nomePlano, num, Numero, plural, Selo, useAdmin } from './kit';
import { pagantes, type Painel } from './Resumo';

export function Dinheiro() {
  const q = useAdmin<{ dashboard: Painel }>('/admin/dashboard');
  return (
    <Carrega q={q} linhas={4}>
      {({ dashboard: d }) => {
        const a = d.assinantes;
        const pag = pagantes(a);
        const conv = d.usuarios.total ? ((pag / d.usuarios.total) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) : '0';
        return (
          <>
            <section className="adm-hoje is-dinheiro">
              <div>
                <small>Entra por mês (estimado)</small>
                <b>{brl(d.mrrCents)}</b>
                <span>
                  {plural(pag, 'assinante pagando', 'assinantes pagando')} · {conv}% das contas
                </span>
              </div>
            </section>
            <Cartao title="Assinantes por loja" sub="Só quem paga">
              <Barras
                rows={[
                  { label: 'Google Play, mensal', n: a.googleMensal },
                  { label: 'Google Play, anual', n: a.googleAnual },
                  { label: 'App Store, mensal', n: a.appleMensal },
                  { label: 'App Store, anual', n: a.appleAnual },
                ]}
              />
            </Cartao>
            <div className="adm-nums">
              <Numero icon={Hourglass} tom="mel" n={a.teste} label="no teste grátis" hint={`${num(a.plusAtivos)} com Lumbi+ ao todo`} />
              <Numero icon={HeartHandshake} tom="rosa" n={brl(d.guardiao30Cents)} label="de Guardiões" hint={`30 dias · ${plural(a.guardiao, 'pessoa ajudada', 'pessoas ajudadas')}`} />
            </div>
            <Cartao title="Pagamentos recentes">
              {!d.pagamentos.length ? (
                <p className="adm-frase">Ainda nenhum pagamento. Quando alguém assinar, aparece aqui.</p>
              ) : (
                <ul className="adm-lista">
                  {d.pagamentos.map((p, i) => (
                    <li key={i} className="adm-atalho is-texto">
                      <span className={`adm-ico tom-${p.ativo ? 'verde' : 'cinza'}`}>
                        <Receipt size={18} strokeWidth={2.4} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <b>{p.nome || p.email || 'Conta apagada'}</b>
                        <small>
                          {p.loja.replace(' (Pix/cartão)', '')} · {nomePlano(p.plano)}
                        </small>
                      </span>
                      <span className="adm-pessoa-fim">
                        <Selo tom={p.ativo ? 'verde' : 'cinza'}>{p.ativo ? (p.vence ? `até ${data(p.vence)}` : 'pago') : 'encerrada'}</Selo>
                        <small>{faz(p.quando)}</small>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Cartao>
            <p className="adm-nota">A estimativa soma as assinaturas ativas pelo preço da tabela (R$ 10,00 por mês ou R$ 65,90 por ano ÷ 12), sem descontar a parte das lojas. O valor exato fica no Play Console e no App Store Connect.</p>
          </>
        );
      }}
    </Carrega>
  );
}
