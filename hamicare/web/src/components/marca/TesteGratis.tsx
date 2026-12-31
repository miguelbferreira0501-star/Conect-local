// "Comece seus 7 dias grátis": a última tela do começo. Só aparece quando a loja oferece mesmo o teste a esta pessoa
// (e na página de prévia). Diz o que acontece hoje, quando a gente avisa e o dia e o valor da cobrança.
import { Check } from 'lucide-react';
import { buyPlan, iapStore, restorePlans, type IapPlan, type StoreOffers, type StoreTrial } from '../../lib/iap';
import { contasDo } from '../../lib/oferta';
import { guardaTeste, marcos } from '../../lib/teste';
import { useCompra } from '../../lib/useCompra';
import { openLegal } from '../Legal';
import { toast } from '../ui';
import { Hamster } from '../Hamster';

const SEM = { chapeu: null, oculos: null, roupa: null, acessorio: null };

/** O teste que a loja oferece agora: o anual primeiro. */
export function testeDaLoja(o: StoreOffers | null): { plan: IapPlan; trial: StoreTrial } | null {
  if (o?.trials.anual) return { plan: 'anual', trial: o.trials.anual };
  if (o?.trials.mensal) return { plan: 'mensal', trial: o.trials.mensal };
  return null;
}

export function TesteGratis({ loja, userId, fur, onClose }: { loja: StoreOffers | null; userId: string | null; fur: string; onClose: () => void }) {
  const { busy, run } = useCompra(onClose);
  // Sem loja (página de prévia), mostra o teste padrão e os nossos preços.
  const { plan, trial } = testeDaLoja(loja) ?? { plan: 'anual' as const, trial: { days: 7 } };
  const c = contasDo(loja?.prices ?? {});
  const { aviso, cobranca } = marcos(trial.days);
  const apple = iapStore() === 'apple';
  const preco = plan === 'anual' ? `${c.ano} por ano` : `${c.mes} por mês`;

  const comecar = () => {
    if (!userId || !loja) return toast('No app do celular, este botão abre a loja para começar o teste.');
    void run(async () => {
      const ate = await buyPlan(plan, userId, trial);
      if (ate) guardaTeste(trial.days);
      return ate;
    });
  };
  const restaurar = () => (userId && loja ? void run(restorePlans, 'Não encontramos uma assinatura ativa nesta conta.') : toast('No app do celular, este botão recupera sua assinatura.'));

  return (
    <div className="tg" role="dialog" aria-modal="true" aria-label="Teste grátis do Lumbi+">
      <div className="tg-topo">
        <span className="tg-pet" aria-hidden="true">
          <Hamster fur={fur} outfit={SEM} mood="feliz" gesto="tchau" size={104} label="" />
        </span>
        <p className="tg-selo">
          <Check size={22} strokeWidth={3.6} aria-hidden="true" /> Hoje você paga R$ 0,00
        </p>
        <h1>
          Comece seus {trial.days} dias <em>GRÁTIS</em>
        </h1>
      </div>

      <ol className="tg-linha">
        <li>
          <Cadeado />
          <div>
            <b>Hoje</b>
            <p>Tudo do Lumbi+ liberado: roupas, quartos e móveis exclusivos.</p>
          </div>
        </li>
        {aviso > 0 && (
          <li>
            <Sino />
            <div>
              <b>Dia {aviso}</b>
              <p>A gente te avisa por e-mail que o teste está acabando.</p>
            </div>
          </li>
        )}
        <li>
          <Osso />
          <div>
            <b>Dia {trial.days}</b>
            <p>
              A cobrança é em {cobranca}. Cancele {apple ? 'até 24 h antes' : 'antes'} e não paga nada.
            </p>
          </div>
        </li>
      </ol>

      <div className="tg-pe">
        <p className="tg-preco">
          {trial.days} dias grátis, depois
          <span>
            {plan === 'anual' && c.desconto > 0 && <s>{c.cheio}</s>} <b>{preco}</b>
            {plan === 'anual' && c.desconto > 0 && ` · economize ${c.desconto}%`}
          </span>
        </p>
        <button className="tg-btn" disabled={busy} onClick={comecar}>
          {busy ? (apple ? 'Falando com a App Store…' : 'Falando com o Google Play…') : 'Começar meu teste grátis'}
        </button>
        <button className="tg-pular" disabled={busy} onClick={onClose}>
          Agora não, continuar grátis
        </button>
        <p className="tg-legal">
          Renova sozinho até você cancelar na {apple ? 'App Store' : 'Google Play'}.
          <span>
            <button onClick={() => openLegal('termos')}>Termos</button>
            <button onClick={() => openLegal('privacidade')}>Privacidade</button>
            <button disabled={busy} onClick={restaurar}>
              Restaurar compra
            </button>
          </span>
        </p>
      </div>
    </div>
  );
}

const Selo = ({ children }: { children: React.ReactNode }) => (
  <svg className="tg-ico" viewBox="0 0 40 40" aria-hidden="true">
    {children}
  </svg>
);
const Cadeado = () => (
  <Selo>
    <path d="M13 19V12.5a7 7 0 0 1 13.6-2.4" fill="none" stroke="#fff" strokeWidth="8.6" strokeLinecap="round" />
    <path d="M13 19V12.5a7 7 0 0 1 13.6-2.4" fill="none" stroke="#b9c3d6" strokeWidth="4" strokeLinecap="round" />
    <rect x="7" y="17.5" width="26" height="19" rx="6.5" fill="#ffc044" stroke="#fff" strokeWidth="2.8" />
    <path d="M20 24.4v5" stroke="#c98411" strokeWidth="3.4" strokeLinecap="round" />
  </Selo>
);
const Sino = () => (
  <Selo>
    <circle cx="20" cy="33" r="4.6" fill="#ef9f1e" stroke="#fff" strokeWidth="2.6" />
    <path d="M20 4.6c-6.4 0-10 4.6-10 10.6 0 8-3.6 9.2-3.6 13.2 0 2 1.4 3 3.2 3h20.8c1.8 0 3.2-1 3.2-3 0-4-3.6-5.2-3.6-13.2 0-6-3.6-10.6-10-10.600Z" fill="#ffc044" stroke="#fff" strokeWidth="2.8" strokeLinejoin="round" />
  </Selo>
);
const Osso = () => (
  <Selo>
    <path
      transform="rotate(-38 20 20)"
      d="M12.5 15.600a5 5 0 1 0-7.2 4.400a5 5 0 1 0 7.2 4.400h15a5 5 0 1 0 7.2-4.400a5 5 0 1 0-7.2-4.400Z"
      fill="#ffc044"
      stroke="#fff"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
  </Selo>
);
