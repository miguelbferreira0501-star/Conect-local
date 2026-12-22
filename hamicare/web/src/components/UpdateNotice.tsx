// Aviso de versão nova do Lumbi na loja. Aparece ao abrir o app (sem passar por cima das boas-vindas do
// dia nem das comemorações). "Depois" adia o aviso desta mesma versão por 3 dias.
import { Alive } from './LivePet';
import { useEffect, useState } from 'react';
import { Hamster } from './Hamster';
import { checkForUpdate, snoozeUpdate, startUpdate, type UpdateOffer } from '../lib/appUpdate';
import { useApp } from '../lib/store';
import { play } from '../lib/sound';
import { CHECKIN_CLOSED_EVENT, moodCheckinPending } from './MoodCheckin';

export function UpdateNotice({ blocked }: { blocked: boolean }) {
  const s = useApp();
  const [offer, setOffer] = useState<UpdateOffer | null>(null);
  const [busy, setBusy] = useState(false);
  const [, rerender] = useState(0);
  useEffect(() => {
    const on = () => rerender((n) => n + 1);
    window.addEventListener(CHECKIN_CLOSED_EVENT, on);
    return () => window.removeEventListener(CHECKIN_CLOSED_EVENT, on);
  }, []);

  // Pergunta à loja ao abrir e sempre que o app volta para a frente (quem deixa o app aberto também fica sabendo).
  useEffect(() => {
    let alive = true;
    const ask = () => checkForUpdate().then((o) => alive && o && setOffer(o));
    const t = setTimeout(ask, 1500);
    const onVisible = () => document.visibilityState === 'visible' && ask();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      alive = false;
      clearTimeout(t);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  // Espera o check-in de humor do dia passar, para não abrir dois avisos ao mesmo tempo.
  const open = !!offer && !blocked && !moodCheckinPending(s);
  useEffect(() => {
    if (open) play('aviso');
  }, [open]);

  if (!open || !offer) return null;
  const later = () => {
    snoozeUpdate(offer.version);
    setOffer(null);
  };
  const update = async () => {
    // Voltou da loja sem atualizar? O aviso não reaparece na hora; volta daqui a uns dias.
    snoozeUpdate(offer.version);
    setBusy(true);
    try {
      await startUpdate();
    } finally {
      setBusy(false);
      setOffer(null);
    }
  };

  return (
    <div className="upd" role="dialog" aria-modal="true" aria-labelledby="upd-title">
      <div className="upd-scrim" onClick={later} />
      <div className="upd-card">
        <div className="upd-art" aria-hidden="true">
          <span className="upd-glow" />
          <span className="upd-spark is-a">✦</span>
          <span className="upd-spark is-b">✦</span>
          <span className="upd-spark is-c">✦</span>
          <span className="upd-pet">
            <Alive><Hamster fur={s.pet.fur} phase={s.pet.phase} outfit={s.pet.outfit} mood="feliz" size={132} label="" /></Alive>
          </span>
          <span className="upd-badge">Novo</span>
        </div>
        <h2 id="upd-title">Chegou uma versão nova do Lumbi!</h2>
        <p>
          {offer.version !== 'nova' ? <>A versão <b>{offer.version}</b> traz </> : <>Ela traz </>}
          novidades e correções. Todo o seu progresso continua salvo.
        </p>
        <button className="upd-go" onClick={update} disabled={busy}>
          {busy ? 'Abrindo a loja…' : 'Atualizar agora'}
        </button>
        <button className="upd-later" onClick={later}>
          Depois
        </button>
      </div>
    </div>
  );
}
