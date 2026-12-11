// "Versão nova do Lumbi na Play": cartão acima da barra de abas, em qualquer aba.
// Confere ao abrir o app e sempre que ele volta para a frente. "Depois" esconde essa versão por 2 dias.
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Hamster } from './Hamster';
import { useApp } from '../lib/store';
import { checkForUpdate, readSnooze, snoozeUpdate, startUpdate, updateToShow } from '../lib/appUpdate';

export function UpdateNotice({ hidden = false }: { hidden?: boolean }) {
  const s = useApp();
  const [code, setCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    const check = async () => {
      const info = await checkForUpdate();
      if (alive) setCode(updateToShow(info, readSnooze(), Date.now()));
    };
    check();
    const onVisible = () => document.visibilityState === 'visible' && check();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  if (!code || hidden) return null;
  const later = () => (snoozeUpdate(code), setCode(null));
  const update = async () => {
    setBusy(true);
    const r = await startUpdate();
    setBusy(false);
    if (r === 'cancelado') later();
  };
  const name = s.pet.name || 'Lumbi';

  return (
    <section className="upd" role="status" aria-label="Versão nova do app">
      <button className="upd-x" onClick={later} aria-label="Fechar o aviso de versão nova">
        <X size={16} strokeWidth={3.2} />
      </button>
      <span className="upd-pet" aria-hidden="true">
        <Hamster fur={s.pet.fur} phase={s.pet.phase} outfit={s.pet.outfit} size={62} idle={false} label="" />
      </span>
      <div className="upd-text">
        <h2>Tem versão nova do Lumbi!</h2>
        <p>O {name} ganhou novidades. Atualize para aproveitar tudo.</p>
        <div className="upd-actions">
          <button className="upd-go" onClick={update} disabled={busy}>
            {busy ? 'Abrindo…' : 'Atualizar'}
          </button>
          <button className="upd-later" onClick={later}>
            Depois
          </button>
        </div>
      </div>
    </section>
  );
}
