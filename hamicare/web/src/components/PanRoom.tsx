import { useEffect, useRef } from 'react';

/** O cômodo mais largo que a tela (como no Início): começa no meio e dá para arrastar para os lados. */
export function PanRoom({ children, width = 1.9, px }: { children: React.ReactNode; width?: number; /** Largura do cômodo em px (a casa tem sempre o mesmo tamanho). */ px?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);
  return (
    <div
      ref={ref}
      className="hr-scroll"
      onPointerDown={(e) => {
        if (e.pointerType !== 'mouse') return;
        drag.current = { x: e.clientX, left: ref.current!.scrollLeft };
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        ref.current!.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerLeave={() => (drag.current = null)}
    >
      <div className="hr-inner" style={{ width: px ? `max(100%, ${px}px)` : `${width * 100}%` }}>{children}</div>
    </div>
  );
}
