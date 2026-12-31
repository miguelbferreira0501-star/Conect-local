// Liga o movimento a um Lumbi da tela: um relógio só para todos, e cada um para sozinho quando sai de vista.
// Escreve direto no desenho (sem refazer a tela), então fica liso até em celular simples.
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { BRACO_D, BRACO_E, CORPO, ORELHA_D, ORELHA_E, RABO, membro, ponta } from './forma';
import { Corpo, REPOUSO, bracoLevantado, bracoNaFrente, SOZINHO, alvo, type Gesto, type Quadro, LEVANDO, SOZINHO_LEVANDO } from './motor';

// casas de sobra: arredondar demais faz a respiração andar aos soquinhos (parece que ele treme)
const f = (v: number) => Math.round(v * 1e4) / 1e4;

/** Base do tronco: daqui para cima ele balança; os pés ficam no chão. */
const BASE = 176;
const TUDO = 'M-60 -60H260V260H-60Z';
const SEM_TRONCO = `${TUDO}${CORPO}`;
/** O valor de cada pedaço do desenho para um quadro. As partes da roupa dizem que trecho do braço vestem. */
export const DESENHO = {
  tudo: (q: Quadro) => `translate(0 ${f(-q.y)})`,
  corpo: (q: Quadro) => `translate(100 ${BASE}) skewX(${f(-q.lean)}) scale(${f(1 / Math.sqrt(q.sy))} ${f(q.sy)}) translate(-100 ${-BASE})`,
  cab: (q: Quadro) => `translate(${f(q.cx)} ${f(q.cy)}) rotate(${f(q.cab)} 100 101)`,
  rosto: (q: Quadro) => `translate(${f(q.rx)} ${f(q.ry)})`,
  oe: (q: Quadro) => membro(ORELHA_E, q.oe, q.oec),
  od: (q: Quadro) => membro(ORELHA_D, q.od, q.odc),
  be: (q: Quadro, de = 0, ate = 1, folga = 0) => membro(BRACO_E, q.be, q.bec, de, ate, folga),
  bd: (q: Quadro, de = 0, ate = 1, folga = 0) => membro(BRACO_D, q.bd, q.bdc, de, ate, folga),
  /** Cópia do braço por cima do corpo: só aparece quando ele dobra para dentro. */
  fe: (q: Quadro) => (bracoNaFrente(q.bec) ? 'visible' : 'hidden'),
  fd: (q: Quadro) => (bracoNaFrente(q.bdc) ? 'visible' : 'hidden'),
  /** Recorte da cópia da frente: com o braço levantado, o que está atrás do tronco continua atrás dele. */
  xe: (q: Quadro) => (bracoLevantado(q.bec) ? SEM_TRONCO : TUDO),
  xd: (q: Quadro) => (bracoLevantado(q.bdc) ? SEM_TRONCO : TUDO),
  ra: (q: Quadro) => membro(RABO, q.ra, q.rac),
  pe: (q: Quadro) => `translate(0 ${f(-q.pe)})`,
  pd: (q: Quadro) => `translate(0 ${f(-q.pd)})`,
  /** Deitado: a barriga sobe e desce devagar. */
  sono: (q: Quadro) => `translate(100 121) scale(${f(1 / Math.sqrt(q.sy))} ${f(1 + (q.sy - 1) * 2.6)}) translate(-100 -121)`,
  /** Estampa da manga: gira junto com o braço. */
  ge: (q: Quadro) => `rotate(${f(q.be + q.bec * 0.4)} ${BRACO_E.x} ${BRACO_E.y})`,
  gd: (q: Quadro) => `rotate(${f(-q.bd - q.bdc * 0.4)} ${BRACO_D.x} ${BRACO_D.y})`,
  /** O que ele segura: vai junto com a patinha e inclina um pouco quando o braço sobe. */
  md: (q: Quadro) => {
    const [x, y] = ponta(BRACO_D, q.bd, q.bdc);
    return `translate(${f(x)} ${f(y)}) rotate(${f(26 + Math.max(-26, Math.min(16, (LEVANDO.bd + LEVANDO.bdc - q.bd - q.bdc) * 0.24)))})`;
  },
  /** Rabo das fantasias. */
  gr: (q: Quadro) => `rotate(${f((REPOUSO.ra - q.ra) * 0.8)} ${RABO.x} ${RABO.y})`,
} as const;
export type Pedaco = keyof typeof DESENHO;
const CAMINHO = new Set<string>(['oe', 'od', 'be', 'bd', 'ra', 'xe', 'xd']);

type El = { el: SVGElement; k: Pedaco; attr: string; de: number; ate: number; folga: number; era?: string };
interface Motor { passo: (agora: number) => void }
const vivos = new Set<Motor>();
let raf = 0;
const roda = (t: number) => {
  raf = vivos.size ? requestAnimationFrame(roda) : 0;
  if (!document.hidden) for (const m of vivos) m.passo(t);
};
const liga = (m: Motor) => {
  vivos.add(m);
  raf ||= requestAnimationFrame(roda);
};

// para onde a pessoa tocou por último (ele olha para lá)
const toque = { x: 0, y: 0, t: -1e9 };
if (typeof window !== 'undefined') {
  const v = (e: PointerEvent) => {
    if (e.type === 'pointermove' && e.pointerType === 'mouse' && !e.buttons) return;
    toque.x = e.clientX;
    toque.y = e.clientY;
    toque.t = performance.now();
  };
  window.addEventListener('pointerdown', v, { passive: true });
  window.addEventListener('pointermove', v, { passive: true });
}

export function useMotor(ref: RefObject<SVGSVGElement | null>, { ativo, gesto, vida, leva = false }: { ativo: boolean; gesto: Gesto | null; vida: boolean; leva?: boolean }) {
  const pedir = useRef({ gesto, vida, leva, desde: 0 });
  if (pedir.current.gesto !== gesto) pedir.current = { gesto, vida, leva, desde: typeof performance === 'undefined' ? 0 : performance.now() };
  pedir.current.vida = vida;
  pedir.current.leva = leva;
  const els = useRef<El[]>([]);
  // a roupa muda as peças: refaz a lista depois de cada desenho
  useLayoutEffect(() => {
    if (!ativo || !ref.current) return;
    els.current = Array.from(ref.current.querySelectorAll<SVGElement>('[data-m]')).map((el) => {
      const k = el.dataset.m as Pedaco;
      return { el, k, attr: CAMINHO.has(k) ? 'd' : k === 'fe' || k === 'fd' ? 'visibility' : 'transform', de: +(el.dataset.de ?? 0), ate: +(el.dataset.ate ?? 1), folga: +(el.dataset.folga ?? 0) };
    });
  });
  useEffect(() => {
    const svg = ref.current;
    if (!ativo || !svg) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const c = new Corpo(alvo(pedir.current.gesto, 0.35, leva ? LEVANDO : REPOUSO, true));
    let antes = 0;
    const t0 = performance.now() - Math.random() * 4000;
    let livre: { g: Gesto; de: number; ate: number } | null = null;
    let proximo = performance.now() + 900 + Math.random() * 1600;
    let ultimo: Gesto | null = null;
    let visto = -1;
    let olhar = [0, 0];
    const m: Motor = {
      passo(agora) {
        const dt = Math.min(0.045, Math.max(0.001, (agora - (antes || agora - 16)) / 1000));
        antes = agora;
        const { gesto: g, vida: viva, desde, leva: cheia } = pedir.current;
        const lista = cheia ? SOZINHO_LEVANDO : SOZINHO;
        if (viva && !g) {
          if (livre && agora > livre.ate) (livre = null), (proximo = agora + 1500 + Math.random() * 2600);
          if (!livre && agora > proximo) {
            let r = Math.random() * lista.reduce((n, x) => n + x[2], 0);
            let e = lista[0];
            for (const x of lista) if ((r -= x[2]) <= 0) { e = x; break; }
            if (e[0] === ultimo) e = lista[(lista.indexOf(e) + 1) % lista.length];
            ultimo = e[0];
            livre = { g: e[0], de: agora, ate: agora + e[1] * 1000 };
          }
        } else livre = null;
        const agoraG = g ?? livre?.g ?? null;
        const a = alvo(agoraG, agoraG ? (agora - (g ? desde : livre!.de)) / 1000 : (agora - t0) / 1000, cheia ? LEVANDO : REPOUSO);
        // olhando para o dedo
        if (viva && agora - toque.t < 1700) {
          if (visto !== toque.t) {
            visto = toque.t;
            const b = svg.getBoundingClientRect();
            const k = (v: number) => Math.max(-1, Math.min(1, v));
            olhar = [k((toque.x - b.left - b.width / 2) / 170), k((toque.y - b.top - b.height * 0.32) / 260)];
          }
          a.rx += olhar[0] * 5.4; a.ry += olhar[1] * 3.6; a.cab += olhar[0] * 5; a.lean += olhar[0] * 1.6;
        }
        c.passo(a, dt);
        for (const x of els.current) {
          const v = (DESENHO[x.k] as (q: Quadro, a?: number, b?: number, c?: number) => string)(c.q, x.de, x.ate, x.folga);
          if (v !== x.era) x.el.setAttribute(x.attr, (x.era = v));
        }
      },
    };
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver === 'function') {
      io = new IntersectionObserver(([e]) => (e.isIntersecting ? ((antes = 0), liga(m)) : vivos.delete(m)), { rootMargin: '40px' });
      io.observe(svg);
    } else liga(m);
    return () => {
      io?.disconnect();
      vivos.delete(m);
    };
  }, [ativo, ref]);
}
