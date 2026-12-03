// Lumbi "foto": desenha o mascote uma vez, transforma numa imagem e guarda (cache por pelagem + roupa +
// carinha + tamanho). Nas grades da Loja e da Bolsa aparecem dezenas de Lumbis com filtros de cor e de
// tecido; como imagem, rolar a tela fica leve (o desenho não é refeito a cada quadro).
import { memo, useEffect, useRef, useState } from 'react';
import { Hamster } from './Hamster';
import type { Outfit, PetMood } from '../types';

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

async function snap(svg: SVGSVGElement, size: number): Promise<string> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  // resolução alta: as miniaturas são ampliadas pela tela (até ~1,5×) em celulares de tela 3×
  const k = Math.min(5, Math.max(3, window.devicePixelRatio || 1) * 1.5);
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
  const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/png'));
  return blob ? URL.createObjectURL(blob) : img.src;
}

type Props = { fur: string; outfit: Outfit; size: number; mood?: PetMood; label?: string; growth?: number };

export const StillPet = memo(function StillPet({ fur, outfit, size, mood = 'feliz', label = '', growth = 1 }: Props) {
  const key = `v3|${fur}|${outfit.chapeu}|${outfit.oculos}|${outfit.roupa}|${outfit.acessorio}|${outfit.efeito ?? ''}|${mood}|${size}|${growth}`;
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
        const u = await snap(svg, size);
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
      <span className="still-pet" style={{ width: size }} role={label ? 'img' : undefined} aria-label={label || undefined}>
        <img src={url} alt="" draggable={false} />
      </span>
    );
  return (
    <span ref={ref} className="icon-still still-pet-live" aria-label={label || undefined}>
      <Hamster fur={fur} outfit={outfit} size={size} idle={false} mood={mood} growth={growth} label={label} />
    </span>
  );
});
