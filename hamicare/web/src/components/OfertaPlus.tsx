// O cupom do Lumbi+: o Lumbi aparece por cima de um bilhete com o preço do ano. Com uma oferta de verdade da loja,
// mostra o preço menor e até quando ele vale; sem ela, só a economia do plano anual (sem relógio).
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Hamster } from './Hamster';
import { isPremium, todayKey, useApp } from '../lib/store';
import { useLoja } from '../lib/iap';
import { contasDo, dealNoCupom, fimDa, marcaVisto, podeCupom, relogio } from '../lib/oferta';
import { play } from '../lib/sound';

export function OfertaHost({ planos, noInicio, quieto, onVer }: { planos: boolean; noInicio: boolean; quieto: boolean; onVer: () => void }) {
  const s = useApp();
  const [casa, setCasa] = useState<boolean | null>(null);
  const loja = useLoja();
  const premium = isPremium(s);
  const hoje = todayKey();
  const deal = dealNoCupom(loja?.deals.anual);
  const humor = s.days[hoje]?.mood;

  useEffect(() => {
    if (casa !== null || quieto) return;
    const onde = planos ? 'planos' : noInicio ? 'inicio' : null;
    if (!onde || !podeCupom(s, onde, hoje, premium)) return;
    let t = 0;
    // no Início, espera a tela ficar livre (nada aberto por cima); se não ficar em um minuto, deixa para outro dia
    const tenta = (n: number) => {
      t = window.setTimeout(() => {
        if (onde === 'inicio' && document.querySelector('[role="dialog"], [aria-modal="true"], .bl')) return void (n < 12 && tenta(n + 1));
        play('abrir');
        setCasa(onde === 'inicio');
      }, onde === 'planos' ? 900 : 5000);
    };
    tenta(0);
    return () => clearTimeout(t);
  }, [planos, noInicio, quieto, premium, hoje, humor]); // eslint-disable-line react-hooks/exhaustive-deps

  // fechou os planos: o cupom vai junto
  useEffect(() => {
    if (casa === false && !planos) setCasa(null);
  }, [planos, casa]);

  const aberto = casa !== null;
  useEffect(() => {
    if (!aberto) return;
    marcaVisto(hoje, !!casa, deal);
    const k = (e: KeyboardEvent) => e.key === 'Escape' && (e.stopImmediatePropagation(), setCasa(null));
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [aberto, deal]); // eslint-disable-line react-hooks/exhaustive-deps

  const [agora, setAgora] = useState(Date.now());
  useEffect(() => {
    if (!aberto || !deal) return;
    setAgora(Date.now());
    const i = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(i);
  }, [aberto, deal]);

  if (!aberto) return null;
  const c = contasDo(loja?.prices ?? {});
  const fim = deal ? fimDa(deal) : null;
  const dias = loja?.trials.anual?.days;
  const fecha = () => setCasa(null);
  return (
    <div className="of" role="dialog" aria-modal="true" aria-label="Oferta do Lumbi+">
      <div className="of-fundo" onClick={fecha} />
      <div className="of-tudo">
        <span className="of-pet" aria-hidden="true">
          <Hamster fur={s.pet.fur} grams={s.pet.grams} phase={s.pet.phase} growth={1} outfit={{ chapeu: null, oculos: null, roupa: null, acessorio: null }} mood="feliz" gesto="tchau" size={190} label="" />
        </span>
        <div className="of-cupom">
          <div className="of-alto">
            <b>Um ano de Lumbi+</b>
            <span>{deal ? 'Um presente de boas-vindas' : 'Todo dia um cuidado, o ano inteiro'}</span>
          </div>
          <div className="of-baixo">
            {(deal || c.desconto > 0) && <span className="of-selo">{deal ? 'Preço especial' : `${c.desconto}% a menos que no mensal`}</span>}
            <p className="of-preco">
              {deal ? deal.price : c.ano}
              <small>{deal ? ' no 1º ano' : ' por ano'}</small>
            </p>
            <p className="of-conta">
              {deal ? (
                <>depois, {c.ano} por ano</>
              ) : (
                <>
                  sai por {c.porMes} por mês <s>{c.cheio}</s>
                </>
              )}
            </p>
            {fim && (
              <p className="of-tempo">
                Vale por mais <b>{relogio(fim - agora)}</b>
              </p>
            )}
            <button className="of-ver" onClick={() => (fecha(), onVer())}>
              {!deal && dias ? `Testar ${dias} dias grátis` : 'Quero esse plano'}
            </button>
            <button className="of-nao" onClick={fecha}>
              Agora não
            </button>
          </div>
        </div>
        <button className="of-x" onClick={fecha} aria-label="Fechar">
          <X size={20} strokeWidth={3} />
        </button>
      </div>
    </div>
  );
}
