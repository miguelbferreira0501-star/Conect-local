// Lumbi "foto": desenha o mascote uma vez, transforma numa imagem e guarda (cache por pelagem + roupa +
// carinha + tamanho). Nas grades da Loja e da Bolsa aparecem dezenas de Lumbis com filtros de cor e de
// tecido; como imagem, rolar a tela fica leve (o desenho não é refeito a cada quadro).
import { memo, useEffect, useRef, useState } from 'react';
import { GhostPet, Hamster } from './Hamster';
import type { Outfit, PetMood } from '../types';
import { itemById } from '../data/items';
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

/** Desenha o Lumbi da tela num canvas, com a margem em volta (chapéus altos passam do quadro). `escala`: pontos por px. */
export async function desenhaPet(svg: SVGSVGElement, size: number, escala: number): Promise<HTMLCanvasElement> {
  const k = escala;
  const clone = svg.cloneNode(true) as SVGSVGElement;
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
  return c;
}

async function snap(svg: SVGSVGElement, size: number, trim = false): Promise<string> {
  // resolução alta: as miniaturas são ampliadas pela tela (até ~1,5×) em celulares de tela 3×
  // a peça sozinha (recortada) é bem menor que o Lumbi inteiro: desenha bem maior para ela sair nítida
  const c = await desenhaPet(svg, size, trim ? 12 : Math.min(5, Math.max(3, window.devicePixelRatio || 1) * 1.5));
  const out = trim ? trimmed(c) : c;
  const blob = await new Promise<Blob | null>((ok) => out.toBlob(ok, 'image/png'));
  return blob ? URL.createObjectURL(blob) : out.toDataURL('image/png');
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
  const key = `v9|${ghost ? 'g|' : ''}${fur}|${outfit.chapeu}|${outfit.oculos}|${outfit.roupa}|${outfit.short ?? ''}|${outfit.calcado ?? ''}|${outfit.mao ?? ''}|${outfit.acessorio}|${outfit.efeito ?? ''}|${mood}|${size}|${growth}`;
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
  const it = itemById(id);
  if ((it?.base ?? id) === 'mochila' || (it?.base ?? id) === 'cachecol')
    return (
      <span className="piece-art" style={{ width: size, height: size }} role={label ? 'img' : undefined} aria-label={label || undefined}>
        {(it?.base ?? id) === 'mochila' ? <MochilaThumb a={it?.c1 ?? '#E2894B'} b={it?.c2 ?? '#C46F35'} /> : <CachecolThumb a={it?.c1 ?? '#D1495B'} b={it?.c2 ?? '#B83A4B'} />}
      </span>
    );
  if (it?.base === 'aura')
    return (
      <span className="piece-art" style={{ width: size, height: size }} role={label ? 'img' : undefined} aria-label={label || undefined}>
        <AuraThumb c={it.c1 ?? '#FFE27A'} />
      </span>
    );
  return <WearThumb fur={fur} kind={kind} id={id} size={size} label={label} />;
}

/** A aura sozinha seria só um borrão: na loja ela vira um anel de luz com brilhinhos. */
function AuraThumb({ c }: { c: string }) {
  const brilho = (x: number, y: number, r: number, f: string) => <path key={x} d={`M${x} ${y - r}Q${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y}Q${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r}Q${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y}Q${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r}Z`} fill={f} />;
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="38" fill={c} opacity="0.3" />
      <circle cx="50" cy="50" r="30" fill="none" stroke={c} strokeWidth="9" />
      <circle cx="50" cy="50" r="30" fill="none" stroke="#fff" strokeWidth="2.6" opacity="0.8" />
      {brilho(74, 26, 13, '#fff')}{brilho(24, 68, 10, '#fff')}{brilho(50, 50, 9, c)}{brilho(80, 70, 6, '#fff')}
    </svg>
  );
}

/** No Lumbi só aparecem as alças (ela fica nas costas); na loja, a mochila inteira. */
function MochilaThumb({ a, b }: { a: string; b: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M40 18C40 6 60 6 60 18" fill="none" stroke={b} strokeWidth="6" strokeLinecap="round" />
      <path d="M22 50C12 52 11 78 18 84H28V48ZM78 50C88 52 89 78 82 84H72V48Z" fill={b} />
      <path d="M22 40C22 22 34 15 50 15C66 15 78 22 78 40V80C78 88 72 92 64 92H36C28 92 22 88 22 80Z" fill={a} />
      <path d="M66 18C74 22 78 29 78 40V80C78 88 72 92 64 92H60C68 88 70 82 70 74V40C70 30 69 23 66 18Z" fill={b} opacity="0.55" />
      <path d="M22 40C22 22 34 15 50 15C66 15 78 22 78 40V44C70 54 60 57 50 57C40 57 30 54 22 44Z" fill="#fff" opacity="0.24" />
      <rect x="45" y="50" width="10" height="14" rx="4" fill="#FFF3DC" />
      <rect x="31" y="66" width="38" height="20" rx="8" fill={b} />
      <g fill="#FFF3DC"><ellipse cx="50" cy="79" rx="4.6" ry="3.8" /><circle cx="44" cy="74.5" r="1.9" /><circle cx="48" cy="72" r="1.9" /><circle cx="52" cy="72" r="1.9" /><circle cx="56" cy="74.5" r="1.9" /></g>
    </svg>
  );
}
function CachecolThumb({ a, b }: { a: string; b: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 24C76 24 88 32 88 42C88 54 70 60 50 60C30 60 12 54 12 42C12 32 24 24 50 24Z" fill={b} />
      <path d="M50 24C68 24 78 29 78 35C78 41 66 45 50 45C34 45 22 41 22 35C22 29 32 24 50 24Z" fill="#2f2740" opacity="0.22" />
      <path d="M56 50L80 46L84 82C84 86 81 88 77 88L64 89C61 89 59 87 59 84Z" fill={a} />
      <path d="M59.5 76L83 73.5M58.5 68L82 65.5" stroke={b} strokeWidth="4" />
      <path d="M12 42C14 38 18 36 22 35C24 41 36 45 50 45C64 45 76 41 78 35C84 36 87 39 88 42C88 56 70 63 50 63C30 63 12 56 12 42Z" fill={a} />
    </svg>
  );
}
