// Transição de viagem: o Lumbi sai dirigindo o carrinho verde pela estrada até o lugar do passeio.
// Vídeo próprio do Lumbi dirigindo (4 s, sem som). Toque para pular. Usada em toda viagem e passeio.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { play } from '../lib/sound';
import { useApp } from '../lib/store';
import { prefersReducedMotion } from '../lib/util';
import carroMp4 from '../assets/viagem/carro.mp4';
import carroIni from '../assets/viagem/carro-ini.webp';

const SHOW_MS = 4000;

export function TripDepart({ place, onDone }: { place: { name: string; colors?: [string, string] } | null; onDone: () => void }) {
  const s = useApp();
  const [out, setOut] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!place) return;
    setOut(false);
    play('enviar');
    const still = prefersReducedMotion();
    const t1 = window.setTimeout(() => setOut(true), still ? 1400 : SHOW_MS - 380);
    const t2 = window.setTimeout(() => done.current(), still ? 1700 : SHOW_MS);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [place]);
  if (!place) return null;
  const skip = () => {
    if (out) return;
    setOut(true);
    window.setTimeout(() => done.current(), 260);
  };
  return createPortal(
    <div className={`trip-car ${out ? 'is-out' : ''}`} role="dialog" aria-modal="true" aria-label={`${s.pet.name} partindo para ${place.name}`} onClick={skip}>
      <div className="trip-car-scene" aria-hidden="true">
        {prefersReducedMotion() ? <img src={carroIni} alt="" draggable={false} /> : <video src={carroMp4} poster={carroIni} autoPlay muted playsInline preload="auto" disablePictureInPicture />}
      </div>
      <div className="trip-car-text">
        <p>Partindo para</p>
        <b>{place.name}</b>
      </div>
      <small className="trip-car-skip">Toque para continuar</small>
    </div>,
    document.body,
  );
}
