// Banner "Os hábitos estão melhores juntos!" (Início, depois das tarefas): o Lumbi e um botão que leva
// para a área de amigos. O X esconde por 7 dias (fica guardado só neste aparelho).
import { useState } from 'react';
import { X } from 'lucide-react';
import { Hamster } from './Hamster';
import { useApp } from '../lib/store';

const KEY = 'hamicare:amigos-banner';
const NO_OUTFIT = { chapeu: null, oculos: null, roupa: null, acessorio: null, efeito: null };
const HIDE_DAYS = 7;

function hiddenNow() {
  try {
    const t = Number(localStorage.getItem(KEY) ?? 0);
    return t > 0 && Date.now() - t < HIDE_DAYS * 864e5;
  } catch {
    return false;
  }
}

export function FriendsBanner({ onInvite }: { onInvite?: () => void }) {
  const s = useApp();
  const [hidden, setHidden] = useState(hiddenNow);
  if (hidden || !onInvite) return null;
  const hide = () => {
    try {
      localStorage.setItem(KEY, String(Date.now()));
    } catch {
      // sem armazenamento: só esconde agora
    }
    setHidden(true);
  };
  return (
    <section className="fb" aria-label="Convidar amigos">
      <button className="fb-x" onClick={hide} aria-label="Fechar o convite">
        <X size={20} strokeWidth={3.2} />
      </button>
      <div className="fb-text">
        <h2>Os hábitos estão melhores juntos!</h2>
        <p>Com amigos ao seu lado, não há objetivo fora de alcance!</p>
        <button className="fb-go" onClick={onInvite}>
          Vamos lá
        </button>
      </div>
      <div className="fb-pet" aria-hidden="true">
        <span className="fb-spark is-a" />
        <span className="fb-spark is-b" />
        {/* o Lumbi do banner fica paradinho e sem roupa (leve e igual para todo mundo) */}
        <Hamster fur={s.pet.fur} outfit={NO_OUTFIT} size={128} idle={false} mood="feliz" label="" growth={1} />
        <span className="fb-shadow" />
      </div>
      <span className="sr-only">{s.pet.name} quer conhecer seus amigos.</span>
    </section>
  );
}
