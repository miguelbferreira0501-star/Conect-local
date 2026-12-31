// "Lumbi na tela de bloqueio": a prévia de um celular bloqueado com o cartão do Lumbi e, embaixo, como ligar.
// Android: o cartão fixo (sem som). iPhone: o passo a passo do widget da tela de bloqueio.
// No navegador, o botão só muda a prévia. O desenho e o envio para o celular ficam em src/lib/telaBloqueio.tsx.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Camera, ChevronLeft, Flashlight } from 'lucide-react';
import { falaDaTela } from '../data/falasTela';
import { MOMENTOS, momentoDaTela } from '../data/momentosTela';
import { burstConfetti } from '../lib/confetti';
import { isNativeApp, nativePlatform } from '../lib/native';
import { play } from '../lib/sound';
import { prefersReducedMotion } from '../lib/util';
import { useApp } from '../lib/store';
import { ligaCartao, telaStatus, type TelaStatus } from '../lib/telaBloqueio';
import { openWidgetPermissions } from '../lib/widget';
import { CartaoTela } from './CartaoTela';
import { LumbiHead } from './Hamster';
import { toast } from './ui';
import { closeWidgetTip } from './WidgetTip';

const PASSEIA = ['manha', 'agua', 'missao', 'conseguiu', 'dormir'].map((id) => MOMENTOS.findIndex((m) => m.id === id));
/** O celular da prévia: a foto da pessoa fica no fundo e o cartão do Lumbi embaixo. Tocar passa pelos momentos do dia.
 *  `sozinha`: o dia passa sozinho, do bom dia ao boa noite (na apresentação), até a pessoa tocar. */
export function Previa({ iphone, agora, sozinha }: { iphone: boolean; agora: Date; sozinha?: boolean }) {
  const s = useApp();
  const nome = s.pet.name || 'Lumbi';
  const [i, setI] = useState(() => (sozinha ? 0 : MOMENTOS.indexOf(momentoDaTela(new Date()))));
  const [passa, setPassa] = useState(!!sozinha && !iphone && !prefersReducedMotion());
  useEffect(() => {
    if (!passa) return;
    const t = setInterval(() => setI((n) => PASSEIA[(PASSEIA.indexOf(n) + 1) % PASSEIA.length]), 2600);
    return () => clearInterval(t);
  }, [passa]);
  const m = MOMENTOS[i];
  const deNoite = m.id === 'sofa' || m.id === 'dormir';
  const data = agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  if (iphone)
    return (
      <div className="tb-cel" aria-hidden="true">
        <span className="tb-data">{data}</span>
        <b className="tb-hora">{agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</b>
        <span className="tb-wid">
          <i>
            <LumbiHead fur={s.pet.fur} mood="feliz" size={26} />
          </i>
          <span>
            <b>{nome}</b>
            <small>{falaDaTela(agora)}</small>
          </span>
        </span>
      </div>
    );
  return (
    <button className={`tb-cel ${deNoite ? 'is-noite' : ''}`} onClick={() => (setPassa(false), setI((i + 1) % MOMENTOS.length))} aria-label={`${m.hora ?? 'Dia completo'}: ${m.frase} Tocar para ver o próximo momento.`}>
      <span className="tb-data">{data}</span>
      <b className="tb-hora">{m.hora ?? '18:30'}</b>
      <CartaoTela key={m.id} m={m} />
      <span className="tb-atalhos">
        <Flashlight strokeWidth={2.4} />
        <Camera strokeWidth={2.4} />
      </span>
      <span className="tb-pontos">
        {MOMENTOS.map((x, n) => (
          <i key={x.id} className={n === i ? 'on' : ''} />
        ))}
      </span>
    </button>
  );
}

/** Como colocar o widget na tela de bloqueio do iPhone. */
export function PassosIphone() {
  return (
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
  );
}

export function TelaBloqueio({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useApp();
  const nome = s.pet.name || 'Lumbi';
  const app = isNativeApp();
  const iphone = nativePlatform() === 'ios';
  const [agora, setAgora] = useState(() => new Date());
  const [st, setSt] = useState<TelaStatus | null>(null);
  const [demo, setDemo] = useState(true);
  const [ocupado, setOcupado] = useState(false);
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
  const on = app ? !!st?.card && !st.blocked : demo;

  const troca = async () => {
    if (ocupado) return;
    if (!app) return setDemo(!on);
    setAviso('');
    setOcupado(true);
    const r = await ligaCartao(!on);
    setSt(await telaStatus());
    setOcupado(false);
    if (r === 'bloqueado') return setAviso(`As notificações do ${nome} estão bloqueadas. Libere em Permissões e tente de novo.`);
    if (r === 'erro') return setAviso('Não deu certo agora. Tente de novo daqui a pouco.');
    if (!on) {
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
        <Previa iphone={iphone} agora={agora} />
      </div>
      <div className="tb-folha">
        {iphone ? (
          st && !st.widget ? (
            <p className="tb-texto">Esta versão do app ainda não traz o widget da tela de bloqueio.</p>
          ) : (
            <>
              <h2>{st?.placed ? `O ${nome} já está lá!` : `Coloque o ${nome} em 3 passos`}</h2>
              <PassosIphone />
              <button className="tb-pronto" onClick={onClose}>
                Entendi
              </button>
            </>
          )
        ) : (
          <>
            <label className="tb-linha">
              <span>
                <b>Cartão do {nome}</b>
                <small>Um convite a cada parte do dia, sem som. Toque na prévia para ver todos.</small>
              </span>
              <input type="checkbox" role="switch" className="switch" checked={on} disabled={ocupado} onChange={() => void troca()} />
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
