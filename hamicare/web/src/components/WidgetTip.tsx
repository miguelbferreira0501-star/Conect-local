// O pet à vista sem abrir o app é o que mais traz a pessoa de volta (Finch e Yope). A partir do 2º dia, no app
// instalado, o Início convida a colocar o Lumbi na tela de bloqueio ou num widget da tela inicial.
// Some para sempre quando a pessoa fecha no X, coloca um widget ou liga a tela de bloqueio.
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Hamster } from './Hamster';
import { WidgetGallery } from './WidgetGallery';
import { TelaBloqueio } from './TelaBloqueio';
import cena from '../assets/cenarios/bloqueio-dia.svg';
import { telaStatus } from '../lib/telaBloqueio';
import { introDay, useApp } from '../lib/store';
import { isNativeApp, nativePlatform } from '../lib/native';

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
  const [aberto, setAberto] = useState<'tela' | 'widget' | null>(null);
  // no iPhone, só convida quando o app já veio com o widget
  const [cabe, setCabe] = useState(nativePlatform() !== 'ios');
  useEffect(() => {
    if (nativePlatform() === 'ios') void telaStatus().then((t) => setCabe(t.widget && !t.placed));
  }, []);
  if (!force && (hidden || !cabe || !isNativeApp() || introDay(s) < 2)) return null;
  const hide = () => (closeWidgetTip(), setHidden(true));
  const pet = s.pet.name || 'Lumbi';
  return (
    <section className="wtip" aria-label={`${pet} na tela do celular`}>
      <button className="wtip-x" onClick={hide} aria-label="Fechar a dica">
        <X size={18} strokeWidth={3.2} />
      </button>
      <span className="wtip-pet" aria-hidden="true">
        <span className="wtip-phone" style={{ backgroundImage: `url("${cena}")` }}>
          <Hamster fur={s.pet.fur} phase={s.pet.phase} outfit={s.pet.outfit} size={56} idle={false} label="" />
        </span>
      </span>
      <div className="wtip-text">
        <h2>{pet} na sua tela de bloqueio</h2>
        <p>Toda vez que você pegar o celular, ele vai estar ali.</p>
        <span className="wtip-acoes">
          <button className="wtip-go" onClick={() => setAberto('tela')}>
            Colocar
          </button>
          <button className="wtip-outro" onClick={() => setAberto('widget')}>
            Ver widgets
          </button>
        </span>
      </div>
      <TelaBloqueio open={aberto === 'tela'} onClose={() => setAberto(null)} />
      <WidgetGallery open={aberto === 'widget'} onClose={() => setAberto(null)} />
    </section>
  );
}
