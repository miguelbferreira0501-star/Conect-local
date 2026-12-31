// A primeira coisa que a pessoa vê ao entrar no app: o que é o Lumbi na tela de bloqueio, com a prévia passando pelos
// momentos do dia. Aparece uma vez só (para quem acabou de chegar e para quem atualizou o app). Android: "Colocar agora"
// já liga o cartão. iPhone: mostra os 3 passos. Quem já usa, ou tem um app sem essa parte, não vê.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { burstConfetti } from '../lib/confetti';
import { isNativeApp, nativePlatform } from '../lib/native';
import { play } from '../lib/sound';
import { useApp } from '../lib/store';
import { ligaCartao, telaStatus } from '../lib/telaBloqueio';
import { openWidgetPermissions } from '../lib/widget';
import { PassosIphone, Previa } from './TelaBloqueio';
import { closeWidgetTip } from './WidgetTip';

const CHAVE = 'lumbi:tela-apresentada';
const jaViu = () => {
  try {
    return !!localStorage.getItem(CHAVE);
  } catch {
    return true;
  }
};
const marca = () => {
  try {
    localStorage.setItem(CHAVE, '1');
  } catch {
    /* sem armazenamento: só nesta visita */
  }
};

/** Este aparelho tem a parte da tela de bloqueio? (no iPhone, só quando o app já veio com o widget) */
export function useTemTela() {
  const [tem, setTem] = useState(nativePlatform() !== 'ios');
  useEffect(() => {
    if (nativePlatform() === 'ios') void telaStatus().then((t) => setTem(t.widget));
  }, []);
  return tem;
}

/** `espera`: as outras janelas do começo do dia aguardam. `aberta`: a apresentação está na tela. */
export function useApresentaTela(pode: boolean) {
  const [fase, setFase] = useState<'vendo' | 'mostra' | 'fim'>(() => (jaViu() ? 'fim' : 'vendo'));
  useEffect(() => {
    if (fase !== 'vendo') return;
    let vivo = true;
    void telaStatus().then((t) => {
      if (!vivo) return;
      const pula = nativePlatform() === 'ios' ? !t.widget || t.placed : t.card;
      setFase(pula ? 'fim' : 'mostra');
    });
    return () => {
      vivo = false;
    };
  }, [fase]);
  return { espera: fase !== 'fim', aberta: fase === 'mostra' && pode, fecha: () => (marca(), setFase('fim')) };
}

export function ApresentaTela({ onClose }: { onClose: () => void }) {
  const s = useApp();
  const nome = s.pet.name || 'Lumbi';
  const iphone = nativePlatform() === 'ios';
  const [passo, setPasso] = useState<'convite' | 'passos' | 'pronto'>('convite');
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState('');
  const [bloqueado, setBloqueado] = useState(false);

  async function coloca() {
    if (ocupado) return;
    if (iphone) return setPasso('passos');
    if (isNativeApp()) {
      setAviso('');
      setOcupado(true);
      const r = await ligaCartao(true);
      setOcupado(false);
      setBloqueado(r === 'bloqueado');
      if (r === 'bloqueado') return setAviso(`O celular está segurando os avisos do ${nome}. Libere em Permissões e toque de novo.`);
      if (r === 'erro') return setAviso('Não deu certo agora. Tente de novo ou deixe para depois.');
    }
    closeWidgetTip();
    play('conquista');
    burstConfetti(document.querySelector('.tb.is-novo .tb-cel'), 26);
    setPasso('pronto');
  }

  return createPortal(
    <div className="tb is-novo" role="dialog" aria-modal="true" aria-label={`${nome} na tela de bloqueio`}>
      <div className="tb-palco">
        <Previa iphone={iphone} agora={new Date()} sozinha />
      </div>
      <div className="tb-folha">
        {passo === 'convite' && (
          <>
            <h2>Leve o {nome} para a tela de bloqueio</h2>
            <p className="tb-conta">Pegou o celular, ele está lá: dá bom dia, lembra da água e deseja boa noite. Tudo sem som.</p>
            {aviso && (
              <p className="tb-nota" role="alert">
                {aviso}
                {bloqueado && <button onClick={() => void openWidgetPermissions()}>Abrir permissões</button>}
              </p>
            )}
            <button className="tb-pronto" onClick={() => void coloca()} disabled={ocupado}>
              {ocupado ? `Arrumando o ${nome}…` : 'Colocar agora'}
            </button>
            <button className="tb-depois" onClick={onClose} disabled={ocupado}>
              Agora não
            </button>
          </>
        )}
        {passo === 'passos' && (
          <>
            <h2>Coloque o {nome} em 3 passos</h2>
            <PassosIphone />
            <button className="tb-pronto" onClick={onClose}>
              Entendi
            </button>
          </>
        )}
        {passo === 'pronto' && (
          <>
            <h2>{isNativeApp() ? `Pronto, o ${nome} já está lá!` : `É assim que o ${nome} fica!`}</h2>
            <p className="tb-conta">{isNativeApp() ? 'Bloqueie o celular e dê uma espiada.' : 'Aqui é só uma prévia. No app instalado, ele vai para a tela do celular.'} Para mudar depois, toque no botão do celular, no Início.</p>
            <button className="tb-pronto" onClick={onClose}>
              Continuar
            </button>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
