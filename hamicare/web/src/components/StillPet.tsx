// Lumbi "foto": desenha o mascote uma vez, transforma numa imagem e guarda (cache por pelagem + roupa +
// carinha + tamanho). Nas grades da Loja e da Bolsa aparecem dezenas de Lumbis com filtros de cor e de
// tecido; como imagem, rolar a tela fica leve (o desenho não é refeito a cada quadro).
import { memo, useEffect, useRef, useState } from 'react';
import { GhostPet, Hamster } from './Hamster';
import type { Outfit, PetMood } from '../types';
import { hasNovaThumb, NovaThumb } from './novo/roupas';

const cache = new Map<string, string>();
const PAD_X = 30;
const PAD_TOP = 60;
const BOX_W = (200 + 2 * PAD_X) / 200;
const BOX_H = (200 + PAD_TOP) / 200;
const assets = new Map<string, Promise<string>>();
const asData = (href: string) => {
  let p = assets.get(href);
  if (!p) {
    p = fetch(href)
      .then((r) => r.blob())
      .then((b) => new Promise<string>((ok) => {
        const fr = new FileReader();
        fr.onload = () => ok(String(fr.result));
        fr.readAsDataURL(b);
      }));
    assets.set(href, p);
  }
  return p;
};
// uma conversão por vez, quando o aparelho estiver livre (não trava a rolagem)
let queue: Promise<void> = Promise.resolve();
const idle = () => new Promise<void>((ok) => ((window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback ?? ((f: () => void) => setTimeout(f, 16)))(() => ok(), { timeout: 400 }));

async function snap(svg: SVGSVGElement, size: number, trim = false): Promise<string> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  // resolução alta: as miniaturas são ampliadas pela tela (até ~1,5×) em celulares de tela 3×
  // a peça sozinha (recortada) é bem menor que o Lumbi inteiro: desenha bem maior para ela sair nítida
  const k = trim ? 12 : Math.min(5, Math.max(3, window.devicePixelRatio || 1) * 1.5);
  // margem em volta (chapéus altos e laços passam do quadro do Lumbi): nada fica cortado na foto
  clone.setAttribute('viewBox', `${-PAD_X} ${-PAD_TOP} ${200 + 2 * PAD_X} ${200 + PAD_TOP}`);
  clone.setAttribute('width', String(size * BOX_W * k));
  clone.setAttribute('height', String(size * BOX_H * k));
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  await Promise.all(
    Array.from(clone.querySelectorAll('image')).map(async (el) => {
      const href = el.getAttribute('href') ?? el.getAttribute('xlink:href');
      if (href && !href.startsWith('data:')) el.setAttribute('href', await asData(href));
    }),
  );
  const xml = new XMLSerializer().serializeToString(clone);
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = size * BOX_W * k;
  c.height = size * BOX_H * k;
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  const out = trim ? trimmed(c) : c;
  const blob = await new Promise<Blob | null>((ok) => out.toBlob(ok, 'image/png'));
  return blob ? URL.createObjectURL(blob) : img.src;
}

/** Recorta a sobra transparente em volta (vitrine só da peça: a peça enche o quadradinho). Sai quadrado. */
function trimmed(c: HTMLCanvasElement): HTMLCanvasElement {
  const { width: w, height: h } = c;
  const d = c.getContext('2d')!.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (d[(y * w + x) * 4 + 3] > 12) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 < 0) return c;
  const side = Math.ceil(Math.max(x1 - x0, y1 - y0) * 1.08) + 2;
  const o = document.createElement('canvas');
  o.width = o.height = side;
  o.getContext('2d')!.drawImage(c, x0, y0, x1 - x0 + 1, y1 - y0 + 1, Math.round((side - (x1 - x0)) / 2), Math.round((side - (y1 - y0)) / 2), x1 - x0 + 1, y1 - y0 + 1);
  return o;
}

type Props = { fur: string; outfit: Outfit; size: number; mood?: PetMood; label?: string; growth?: number; ghost?: boolean };

export const StillPet = memo(function StillPet({ fur, outfit, size, mood = 'feliz', label = '', growth = 1, ghost = false }: Props) {
  const key = `v4|${ghost ? 'g|' : ''}${fur}|${outfit.chapeu}|${outfit.oculos}|${outfit.roupa}|${outfit.acessorio}|${outfit.efeito ?? ''}|${mood}|${size}|${growth}`;
  const [url, setUrl] = useState(() => cache.get(key) ?? null);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const hit = cache.get(key);
    if (hit) return setUrl(hit);
    setUrl(null);
    let alive = true;
    queue = queue.then(async () => {
      if (!alive) return;
      await idle();
      const svg = ref.current?.querySelector('svg');
      if (!svg || !alive) return;
      try {
        const u = await snap(svg, size, ghost);
        cache.set(key, u);
        if (alive) setUrl(u);
      } catch {
        // sem conversão (navegador antigo): fica o desenho mesmo
      }
    });
    return () => {
      alive = false;
    };
  }, [key, size]);
  if (url)
    return (
      // o quadro tem o tamanho do Lumbi; a imagem (com margem para chapéus altos) sai um pouco para fora dele
      <span className={ghost ? 'still-pet is-ghost' : 'still-pet'} style={{ width: size }} role={label ? 'img' : undefined} aria-label={label || undefined}>
        <img src={url} alt="" draggable={false} />
      </span>
    );
  return (
    <span ref={ref} className="icon-still still-pet-live" aria-label={label || undefined} style={ghost ? { visibility: 'hidden' } : undefined}>
      <GhostPet.Provider value={ghost}>
        <Hamster fur={fur} outfit={outfit} size={size} idle={false} mood={mood} growth={growth} label={label} />
      </GhostPet.Provider>
    </span>
  );
});

/** Vitrine de uma peça de vestir sozinha, sem o Lumbi (para ver nele, toca e prova). */
export function WearThumb({ fur, kind, id, size, label }: { fur: string; kind: string; id: string; size: number; label?: string }) {
  return <StillPet fur={fur} outfit={{ chapeu: null, oculos: null, roupa: null, acessorio: null, efeito: null, [kind]: id } as Outfit} size={size} label={label} ghost />;
}

/** A peça sozinha, do jeito mais bonito que houver: o desenho próprio da peça (coleção nova) ou a peça
 *  tirada do Lumbi (as antigas). Nunca mostra o Lumbi vestindo. */
export function PieceArt({ fur, kind, id, size, label }: { fur: string; kind: string; id: string; size: number; label?: string }) {
  if (hasNovaThumb(id))
    return (
      <span className="piece-art" style={{ width: size, height: size }} role={label ? 'img' : undefined} aria-label={label || undefined}>
        <NovaThumb id={id} />
      </span>
    );
  return <WearThumb fur={fur} kind={kind} id={id} size={size} label={label} />;
}
