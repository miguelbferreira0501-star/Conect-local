// O desenho pequeno de um item: móvel, decoração, parede, piso ou roupa (vestida num Lumbi pequenininho).
import { PieceArt } from './StillPet';
import { paintedFor } from './art/moveis';
import { memo, useEffect, useRef } from 'react';
import { Furniture, FLOOR_CSS, Garland, WALLPAPER_CSS } from './Furniture';
import { KitLite } from './room/kit';
import { Glyph } from './art';
import { WEARABLE_KINDS, type Item } from '../data/items';

export const ItemIcon = memo(function ItemIcon({ item, size = 34, fur = 'caramelo' }: { item: Item; size?: number; fur?: string }) {
  const painted = paintedFor(item);
  if (painted) return <img src={painted} alt="" className="painted-icon" style={{ width: size * 1.5, height: size * 1.5 }} draggable={false} />;
  // Enfeites que atravessam a parede (pisca-pisca, bandeirinhas): no quadradinho, um pedaço do varal.
  if (item.svg === 'pisca' || item.svg === 'bandeirinhas')
    return (
      <span className="relative block overflow-hidden" style={{ width: size * 1.6, height: size * 0.9 }} aria-hidden="true">
        <span className="absolute inset-x-0 top-[22%] block h-10">
          <Garland id={item.svg} />
        </span>
      </span>
    );
  if (item.svg) return <KitIcon item={item} size={size} />;
  return <OtherIcon item={item} size={size} fur={fur} />;
});

/**
 * Móvel no quadradinho: mede o desenho de verdade (alguns têm pés, pêndulo ou vaso fora da moldura)
 * e enquadra pelo tamanho real, para caber inteiro e grande.
 */
function KitIcon({ item, size }: { item: Item; size: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    // Mede depois de desenhado (em listas que acabaram de abrir o desenho ainda não tem tamanho): tenta algumas vezes.
    let tries = 0;
    let raf = 0;
    const fit = () => {
      const svg = ref.current?.querySelector('svg');
      if (!svg || typeof (svg as SVGGraphicsElement).getBBox !== 'function') return;
      try {
        const b = (svg as SVGGraphicsElement).getBBox();
        if (!b.width || !b.height) {
          if (tries++ < 12) raf = requestAnimationFrame(fit);
          return;
        }
        const v = visibleBox(svg as SVGSVGElement) ?? b;
        const pad = Math.max(v.width, v.height) * 0.05;
        svg.setAttribute('viewBox', `${v.x - pad} ${v.y - pad} ${v.width + pad * 2} ${v.height + pad * 2}`);
        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      } catch {
        if (tries++ < 12) raf = requestAnimationFrame(fit);
      }
    };
    fit();
    return () => cancelAnimationFrame(raf);
  }, [item.svg, item.c1, item.c2]);
  return (
    <span ref={ref} className="kit-icon" style={{ width: size * 1.7, height: size * 1.7 }}>
      <KitLite.Provider value={true}>
        <Furniture id={item.svg ?? ''} c1={item.c1} c2={item.c2} />
      </KitLite.Provider>
    </span>
  );
}

/**
 * Caixa do desenho sem os cordões finos e compridos (luminária pendurada, água-viva, lanterna): assim a peça
 * pendurada aparece grande como as outras. Mede na tela e converte para as medidas do desenho.
 */
function visibleBox(svg: SVGSVGElement): { x: number; y: number; width: number; height: number } | null {
  const m = svg.getScreenCTM();
  if (!m) return null;
  const rects: DOMRect[] = [];
  for (const el of svg.querySelectorAll('path,rect,circle,ellipse,polygon,polyline,line,image')) {
    if (el.closest('defs,clipPath,mask,pattern,symbol,marker')) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 || r.height > 0) rects.push(r);
  }
  if (!rects.length) return null;
  const all = rects.reduce((a, r) => ({ l: Math.min(a.l, r.left), t: Math.min(a.t, r.top), r: Math.max(a.r, r.right), b: Math.max(a.b, r.bottom) }), { l: 1e9, t: 1e9, r: -1e9, b: -1e9 });
  const big = Math.max(all.r - all.l, all.b - all.t);
  if (!(big > 0)) return null;
  // cordão: bem fino e comprido em relação à peça
  const keep = rects.filter((r) => !(Math.min(r.width, r.height) < big * 0.04 && Math.max(r.width, r.height) > big * 0.25));
  if (!keep.length) return null;
  const k = keep.reduce((a, r) => ({ l: Math.min(a.l, r.left), t: Math.min(a.t, r.top), r: Math.max(a.r, r.right), b: Math.max(a.b, r.bottom) }), { l: 1e9, t: 1e9, r: -1e9, b: -1e9 });
  const inv = m.inverse();
  const p = (x: number, y: number) => new DOMPoint(x, y).matrixTransform(inv);
  const a = p(k.l, k.t);
  const z = p(k.r, k.b);
  const box = { x: Math.min(a.x, z.x), y: Math.min(a.y, z.y), width: Math.abs(z.x - a.x), height: Math.abs(z.y - a.y) };
  return box.width > 0 && box.height > 0 ? box : null;
}

function OtherIcon({ item, size, fur }: { item: Item; size: number; fur: string }) {
  if (item.art || item.emoji) {
    const g = <Glyph e={item.art ?? item.emoji} size={Math.round(size * 1.25)} />;
    // móveis e enfeites desenhados (foguete, bandeirinha, luminária de lua…): enquadrados no meio do quadrado
    return item.art && (item.kind === 'movel' || item.kind === 'decor' || item.kind === 'brinquedo') ? <FitGlyph id={item.id}>{g}</FitGlyph> : g;
  }
  if (item.kind === 'parede') return <span className="block rounded-xl" style={{ width: size * 1.3, height: size * 1.3, background: WALLPAPER_CSS[item.id] }} />;
  if (item.kind === 'piso') return <span className="block rounded-xl" style={{ width: size * 1.3, height: size * 1.3, background: FLOOR_CSS[item.id] }} />;
  if (WEARABLE_KINDS.includes(item.kind)) {
    // vira imagem depois do primeiro desenho: grades com muitas roupas ficam leves
    return (
      <FitPiece id={item.id}>
        <PieceArt fur={fur} kind={item.kind} id={item.id} size={Math.round(size * 1.3)} label={item.name} />
      </FitPiece>
    );
  }
  return null;
}

/** Desenho de enfeite no quadradinho: a caixa do desenho vira o próprio desenho (sem o espaço vazio em volta). */
function FitGlyph({ id, children }: { id: string; children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const svg = ref.current?.querySelector('svg.glyph') as SVGSVGElement | null;
    if (!svg) return;
    const v = visibleBox(svg);
    if (!v) return;
    const side = Math.max(v.width, v.height) * 1.08;
    svg.setAttribute('viewBox', `${v.x + v.width / 2 - side / 2} ${v.y + v.height / 2 - side / 2} ${side} ${side}`);
  }, [id]);
  return (
    <span ref={ref} className="icon-fit-glyph">
      {children}
    </span>
  );
}

/**
 * Peça de vestir no quadradinho: o desenho da peça (coleção nova) é enquadrado pelo tamanho real dele (um
 * quadrado em volta da peça), como as fotos das peças antigas, que já saem recortadas. Assim laço, florzinha,
 * coroa e vestido aparecem todos do mesmo tamanho na grade.
 */
function FitPiece({ id, children }: { id: string; children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let tries = 0;
    let raf = 0;
    const fit = () => {
      const svg = ref.current?.querySelector('.piece-art > svg') as SVGGraphicsElement | null;
      if (!svg || typeof svg.getBBox !== 'function' || svg.getAttribute('data-fit') === 'fixo') return;
      try {
        const b = svg.getBBox();
        if (!b.width || !b.height) {
          if (tries++ < 12) raf = requestAnimationFrame(fit);
          return;
        }
        const side = Math.max(b.width, b.height) * 1.06;
        const cx = b.x + b.width / 2;
        const cy = b.y + b.height / 2;
        svg.setAttribute('viewBox', `${cx - side / 2} ${cy - side / 2} ${side} ${side}`);
        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      } catch {
        if (tries++ < 12) raf = requestAnimationFrame(fit);
      }
    };
    fit();
    return () => cancelAnimationFrame(raf);
  }, [id]);
  return (
    <span ref={ref} className="icon-still piece-fit">
      {children}
    </span>
  );
}
