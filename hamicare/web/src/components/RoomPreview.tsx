// Miniatura de um quarto pronto: a mesma casa do Início (larga), encolhida para caber no cartão.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Room } from './Room';
import type { StyleSet } from '../data/items';
import type { Period } from '../data/lines';

/** A miniatura do quarto: a mesma casa do Início (larga), encolhida para caber no cartão. */
export function RoomPreview({ st, period = 'tarde' }: { st: StyleSet; period?: Period }) {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.6);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setK(el.clientWidth / 565);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const house = useMemo(() => ({ wallpaper: st.wallpaper, floor: st.floor, items: st.items.map((it, i) => ({ uid: `${st.id}${i}`, itemId: it.itemId, x: it.x, y: it.y, z: i + 1 })) }), [st]);
  return (
    <div ref={ref} className="rs-art" style={{ height: 330 * k }} aria-hidden="true">
      <div style={{ width: 565, transform: `scale(${k})`, transformOrigin: '0 0' }}>
        <Room house={house} period={period} height={330} wide={1.45} />
      </div>
    </div>
  );
}

