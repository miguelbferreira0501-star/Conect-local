// Lição do Finch: o widget na tela inicial é o que mais traz a pessoa de volta (o pet fica à vista sem abrir
// o app). A partir do 2º dia, no app instalado, o Início convida a colocar o Lumbi na tela do celular.
// Some para sempre quando a pessoa fecha no X ou coloca um widget.
import { useState } from 'react';
import { X } from 'lucide-react';
import { Hamster } from './Hamster';
import { WidgetGallery } from './WidgetGallery';
import { introDay, useApp } from '../lib/store';
import { isNativeApp } from '../lib/native';

export const WIDGET_TIP_KEY = 'hamicare:widget-dica';

function closed() {
  try {
    return !!localStorage.getItem(WIDGET_TIP_KEY);
  } catch {
    return false;
  }
}

export function closeWidgetTip() {
  try {
    localStorage.setItem(WIDGET_TIP_KEY, String(Date.now()));
  } catch {
    /* sem armazenamento: só some agora */
  }
}

export function WidgetTip({ force = false }: { force?: boolean }) {
  const s = useApp();
  const [hidden, setHidden] = useState(closed);
  const [gallery, setGallery] = useState(false);
  if (!force && (hidden || !isNativeApp() || introDay(s) < 2)) return null;
  const hide = () => (closeWidgetTip(), setHidden(true));
  return (
    <section className="wtip" aria-label="Widget na tela inicial">
      <button className="wtip-x" onClick={hide} aria-label="Fechar a dica do widget">
        <X size={18} strokeWidth={3.2} />
      </button>
      <span className="wtip-pet" aria-hidden="true">
        <span className="wtip-phone">
          <Hamster fur={s.pet.fur} phase={s.pet.phase} outfit={s.pet.outfit} size={58} idle={false} label="" />
        </span>
      </span>
      <div className="wtip-text">
        <h2>Deixe o {s.pet.name || 'Lumbi'} na sua tela inicial</h2>
        <p>Ele fica à vista e as tarefas de hoje aparecem sem abrir o app.</p>
        <button className="wtip-go" onClick={() => setGallery(true)}>
          Escolher widget
        </button>
      </div>
      <WidgetGallery open={gallery} onClose={() => setGallery(false)} />
    </section>
  );
}
