// Miniatura de um quarto pronto: a casa inteira do Início, encolhida para caber no cartão.
import { useEffect, useMemo, useRef, useState } from 'react';
import { HOME_ROOM_H, HOME_ROOM_W, Room } from './Room';
import type { StyleSet } from '../data/items';
import type { Period } from '../data/lines';

export function RoomPreview({ st, period = 'tarde' }: { st: Pick<StyleSet, 'id' | 'wallpaper' | 'floor' | 'items'>; period?: Period }) {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.5);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setK(el.clientWidth / HOME_ROOM_W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const house = useMemo(() => ({ wallpaper: st.wallpaper, floor: st.floor, items: st.items.map((it, i) => ({ uid: `${st.id}${i}`, itemId: it.itemId, x: it.x, y: it.y, z: i + 1, flip: it.flip })) }), [st]);
  return (
    <div ref={ref} className="rs-art" style={{ height: HOME_ROOM_H * k }} aria-hidden="true">
      <Room house={house} period={period} height={HOME_ROOM_H * k} />
    </div>
  );
}
