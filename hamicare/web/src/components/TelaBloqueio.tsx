// "Lumbi na tela de bloqueio": a prévia de um celular bloqueado com o Lumbi da pessoa e, embaixo, as escolhas.
// Android: o cartão fixo (sem som) e o papel de parede. iPhone: o passo a passo do widget da tela de bloqueio.
// No navegador, os botões só mudam a prévia. O desenho e o envio para o celular ficam em src/lib/telaBloqueio.tsx.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft } from 'lucide-react';
import dia from '../assets/cenarios/bloqueio-dia.svg';
import noite from '../assets/cenarios/bloqueio-noite.svg';
import { falaDaTela, horaDaTela } from '../data/falasTela';
import { burstConfetti } from '../lib/confetti';
import { isNativeApp, nativePlatform } from '../lib/native';
import { play } from '../lib/sound';
import { useApp } from '../lib/store';
import { ligaCartao, ligaParede, telaStatus, type TelaStatus } from '../lib/telaBloqueio';
import { openWidgetPermissions } from '../lib/widget';
import { LumbiHead } from './Hamster';
import { StillPet } from './StillPet';
import { toast } from './ui';
import { closeWidgetTip } from './WidgetTip';

/** O celular da prévia. */
function Previa({ card, wall, iphone, agora }: { card: boolean; wall: boolean; iphone: boolean; agora: Date }) {
  const s = useApp();
  const deNoite = horaDaTela(agora) === 'noite';
  const nome = s.pet.name || 'Lumbi';
  const hora = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const data = agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <div className={`tb-cel ${wall ? '' : 'sem-parede'} ${deNoite ? 'is-noite' : ''}`} aria-hidden="true">
      {wall && <img className="tb-cena" src={deNoite ? noite : dia} alt="" draggable={false} />}
      {wall && (
        <span className="tb-pet">
          <StillPet fur={s.pet.fur} outfit={s.pet.outfit} size={200} mood={deNoite ? 'sono' : 'feliz'} />
        </span>
      )}
      <span className="tb-data">{data}</span>
      <b className="tb-hora">{hora}</b>
      {card && (
        <span className={iphone ? 'tb-wid' : 'tb-card'}>
          <i>
            <LumbiHead fur={s.pet.fur} mood="feliz" size={iphone ? 26 : 25} />
          </i>
          <span>
            <b>{nome}</b>
            <small>{falaDaTela(agora)}</small>
          </span>
        </span>
      )}
    </div>
  );
}

export function TelaBloqueio({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useApp();
  const nome = s.pet.name || 'Lumbi';
  const app = isNativeApp();
  const iphone = nativePlatform() === 'ios';
  const [agora, setAgora] = useState(() => new Date());
  const [st, setSt] = useState<TelaStatus | null>(null);
  // no navegador a prévia começa com tudo ligado
  const [demo, setDemo] = useState({ card: true, wall: true });
  const [ocupado, setOcupado] = useState<'card' | 'wall' | null>(null);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    if (!open) return;
    const le = () => (setAgora(new Date()), void telaStatus().then(setSt));
    le();
    const volta = () => !document.hidden && le();
    const t = setInterval(() => setAgora(new Date()), 15_000);
    document.addEventListener('visibilitychange', volta);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', volta);
    };
  }, [open]);

  if (!open) return null;
  const on = app ? { card: !!st?.card && !st.blocked, wall: !!st?.wall } : demo;

  // antes de ligar qualquer um, a prévia mostra como vai ficar
  const mostra = on.card || on.wall ? on : { card: true, wall: true };

  const troca = async (qual: 'card' | 'wall') => {
    if (ocupado) return;
    const quer = !on[qual];
    if (!app) {
      setDemo({ ...demo, [qual]: quer });
      return;
    }
    setAviso('');
    setOcupado(qual);
    const r = await (qual === 'card' ? ligaCartao(quer) : ligaParede(quer));
    setSt(await telaStatus());
    setOcupado(null);
    if (r === 'bloqueado') return setAviso(`As notificações do ${nome} estão bloqueadas. Libere em Permissões e tente de novo.`);
    if (r === 'erro') return setAviso(qual === 'wall' ? 'Este celular não deixou trocar o papel de parede. O cartãozinho funciona do mesmo jeito.' : 'Não deu certo agora. Tente de novo daqui a pouco.');
    if (quer) {
      closeWidgetTip();
      play('conquista');
      burstConfetti(document.querySelector('.tb-cel'), 26);
      toast(`Pronto! Bloqueie o celular para ver o ${nome}.`);
    }
  };

  return createPortal(
    <div className="tb" role="dialog" aria-modal="true" aria-label={`${nome} na tela de bloqueio`}>
      <header className="tb-topo">
        <button onClick={onClose} aria-label="Voltar" data-sound="fechar">
          <ChevronLeft size={26} strokeWidth={3} />
        </button>
        <h1>Tela de bloqueio</h1>
        <span />
      </header>
      <div className="tb-palco">
        <Previa card={iphone || mostra.card} wall={!iphone && mostra.wall} iphone={iphone} agora={agora} />
      </div>
      <div className="tb-folha">
        {iphone ? (
          st && !st.widget ? (
            <p className="tb-texto">Esta versão do app ainda não traz o widget da tela de bloqueio.</p>
          ) : (
            <>
              <h2>{st?.placed ? `O ${nome} já está lá!` : `Coloque o ${nome} em 3 passos`}</h2>
              <ol className="tb-passos">
                <li>
                  Bloqueie o iPhone, <b>segure o dedo</b> na tela e toque em <b>Personalizar</b>.
                </li>
                <li>
                  Escolha <b>Tela Bloqueada</b> e toque no espaço <b>embaixo do relógio</b>.
                </li>
                <li>
                  Procure <b>Lumbi</b>, toque nele e em <b>OK</b>.
                </li>
              </ol>
              <button className="tb-pronto" onClick={onClose}>
                Entendi
              </button>
            </>
          )
        ) : (
          <>
            <label className="tb-linha">
              <span>
                <b>Cartãozinho do {nome}</b>
                <small>Um recadinho que muda ao longo do dia, sem som.</small>
              </span>
              <input type="checkbox" role="switch" className="switch" checked={on.card} disabled={!!ocupado} onChange={() => void troca('card')} />
            </label>
            <label className="tb-linha">
              <span>
                <b>Papel de parede</b>
                <small>{on.wall ? 'De noite, o quintal escurece junto com o dia.' : 'Entra no lugar da foto que está na sua tela de bloqueio.'}</small>
              </span>
              <input type="checkbox" role="switch" className="switch" checked={on.wall} disabled={!!ocupado} onChange={() => void troca('wall')} />
            </label>
            <p className="tb-nota" role="status">
              {ocupado ? `Arrumando o ${nome}…` : aviso || (app ? 'Só frases de companhia aparecem ali. Nada do que você escreve.' : 'Esta é uma prévia. No app instalado, ele vai para a tela do celular.')}
              {!!aviso && st?.blocked && (
                <button onClick={() => void openWidgetPermissions()}>Abrir permissões</button>
              )}
            </p>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
