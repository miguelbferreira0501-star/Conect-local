// Página do começo que pede para ligar as notificações: em cima, um exemplo de como o aviso chega;
// embaixo, o Lumbi com a cartinha. "Ativar agora" abre o pedido do próprio celular.
import { useState } from 'react';
import icone from '../assets/onboarding/icone.webp';
import lumbiCarta from '../assets/onboarding/lumbi-carta.webp';
import { askPermission } from '../lib/notify';
import { jaPerguntouAvisos } from '../lib/nativeReminders';
import { getState, updateSettings } from '../lib/store';

export function PedeAvisos({ pet, onDone }: { pet: string; onDone: () => void }) {
  const [pedindo, setPedindo] = useState(false);

  async function ativar() {
    if (pedindo) return;
    setPedindo(true);
    jaPerguntouAvisos();
    if ((await askPermission()) === 'granted') updateSettings({ notif: { ...getState().settings.notif, enabled: true } });
    onDone();
  }
  function depois() {
    jaPerguntouAvisos();
    onDone();
  }

  return (
    <div className="pav" role="group" aria-label="Ativar as notificações">
      <div className="pav-aviso" aria-hidden="true">
        <img src={icone} alt="" draggable={false} />
        <span>
          <b>De {pet}</b>
          <small>Agora</small>
          <em>Tem uma cartinha nova pra você!</em>
        </span>
      </div>
      <h2>Às vezes vou te escrever cartinhas. Ativa as notificações pra não perder nenhuma?</h2>
      <div className="pav-meio">
        <div className="pav-lumbi">
          <i /><i /><i /><i />
          <img src={lumbiCarta} alt="O Lumbi sorrindo, segurando uma carta com um coração" draggable={false} />
        </div>
      </div>
      <div className="pav-btns">
        <button className="pav-depois" onClick={depois} disabled={pedindo}>Talvez mais tarde</button>
        <button className="btn btn-primary" onClick={() => void ativar()} disabled={pedindo}>Ativar agora</button>
      </div>
    </div>
  );
}
