// O Lumbi pulando na frente do fogo, na ofensiva. O pulo veio de um vídeo com o fundo recortado e virou dez tiras de
// quadros: a tela escolhe o quadro pelo relógio (60 por segundo, o mesmo passo da tela do celular), então nenhum
// quadro repete nem falta. É sempre este Lumbi, seja qual for a cor que a pessoa escolheu.
// As labaredas são três desenhos prontos que só balançam: o celular move a figura, sem redesenhar o fogo.
import { useEffect, useRef } from 'react';
import t1 from '../assets/video/lumbi-pula-1.webp';
import t2 from '../assets/video/lumbi-pula-2.webp';
import t3 from '../assets/video/lumbi-pula-3.webp';
import t4 from '../assets/video/lumbi-pula-4.webp';
import t5 from '../assets/video/lumbi-pula-5.webp';
import t6 from '../assets/video/lumbi-pula-6.webp';
import t7 from '../assets/video/lumbi-pula-7.webp';
import t8 from '../assets/video/lumbi-pula-8.webp';
import t9 from '../assets/video/lumbi-pula-9.webp';
import t10 from '../assets/video/lumbi-pula-10.webp';
import parado from '../assets/video/lumbi-pula-parado.webp';

const TIRAS = [t1, t2, t3, t4, t5, t6, t7, t8, t9, t10];
/** 90 quadros de 360 x 494, 9 por tira. O primeiro pulo já sai no impulso (quadro 5). */
const F = { w: 360, h: 494, cols: 9, n: 90, fps: 60, de: 5 };
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

type Tira = { quadros: ImageBitmap[] | null; falhou?: boolean; abre: Promise<void> };
let tiras: Tira[] | null = null;

/** Abre uma tira e já separa os nove quadros: cada desenho manda para a tela só um quadro pequeno, não a tira toda. */
async function abreTira(src: string): Promise<ImageBitmap[]> {
  // pela imagem, e não por fetch: onde a página não pode buscar arquivos (app de teste), a imagem abre do mesmo jeito
  const img = new Image();
  img.src = src;
  await img.decode();
  const tira = await createImageBitmap(img);
  const quadros = await Promise.all(Array.from({ length: F.cols }, (_, i) => createImageBitmap(tira, i * F.w, 0, F.w, F.h)));
  tira.close();
  return quadros;
}

/** Vai abrindo as tiras do pulo antes da hora, uma depois da outra, para ele não ficar parado quando a tela aparece. */
export function preparaPulo() {
  if (tiras || typeof createImageBitmap !== 'function' || still()) return;
  let fila = Promise.resolve();
  tiras = TIRAS.map((src) => {
    const tira: Tira = { quadros: null, abre: fila };
    fila = tira.abre = fila.then(() => abreTira(src).catch(() => abreTira(src))).then((q) => void (tira.quadros = q), () => void (tira.falhou = true));
    return tira;
  });
}

/** Solta a memória das tiras; na próxima vez elas abrem de novo. */
function soltaPulo(ts: Tira[]) {
  if (tiras === ts) tiras = null;
  for (const t of ts) void t.abre.then(() => t.quadros?.forEach((q) => q.close()));
}

function LumbiPula() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = still() ? null : cv?.getContext('2d');
    if (!cv || !ctx) return;
    preparaPulo();
    const fs = tiras;
    if (!fs) {
      cv.classList.add('is-pulinho');
      return;
    }
    let raf = 0;
    let live = true;
    let last = -1;
    let t0 = 0;
    // o relógio anda no meio do quadro (+0.5): uma pequena variação da tela não repete nem pula nenhum
    const no = (t: number, k: number) => t - ((k + 0.5) / F.fps) * 1000;
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      t0 ||= no(t, F.de);
      const k = Math.floor(((t - t0) / 1000) * F.fps) % F.n;
      if (k === last) return;
      const n = Math.floor(k / F.cols);
      const q = fs[n].quadros?.[k % F.cols];
      // tira que não abriu de jeito nenhum: passa para a seguinte em vez de ficar parado nela
      if (!q && fs[n].falhou) {
        t0 = no(t, ((n + 1) % fs.length) * F.cols);
        return;
      }
      // tira ainda abrindo: segura o quadro atual e o relógio, sem pular pedaço
      if (!q) {
        t0 = no(t, last < 0 ? F.de : last);
        return;
      }
      last = k;
      ctx.clearRect(0, 0, F.w, F.h);
      ctx.drawImage(q, 0, 0);
      cv.style.backgroundImage = 'none';
      cv.classList.remove('is-pulinho');
    };
    // demorou ou não abriu: o desenho parado pula sozinho até os quadros chegarem (ele nunca fica congelado)
    const espera = setTimeout(() => last < 0 && cv.classList.add('is-pulinho'), 500);
    void fs[0].abre.then(() => {
      if (live && fs.some((x) => !x.falhou)) raf = requestAnimationFrame(draw);
    });
    return () => {
      live = false;
      clearTimeout(espera);
      cancelAnimationFrame(raf);
      soltaPulo(fs);
    };
  }, []);
  // enquanto a primeira tira abre (ou com menos movimento ligado), fica o primeiro quadro
  return <canvas ref={ref} className="lv-img" width={F.w} height={F.h} style={{ backgroundImage: `url(${parado})` }} />;
}

// ---------- O fogo da ofensiva ----------
const FORMA = 'M150 334C64 334 14 284 14 214C14 172 46 150 50 112C62 138 76 152 90 150C106 118 122 74 152 14C168 66 194 100 208 144C226 140 246 122 252 96C284 138 288 176 286 214C286 284 236 334 150 334Z';
const CORES = [['#FF5A2B', '#FF8A1F'], ['#FF9A1F', '#FFB92E'], ['#FFD23F', '#FFF0A8']];

/** Ofensiva: o fogo acende atrás e o Lumbi pula na frente dele, com faíscas subindo. */
export function LumbiNoFogo() {
  return (
    <span className="lf" aria-hidden="true">
      <span className="lf-luz" />
      <span className="lf-burst" />
      <span className="lf-back">
        {CORES.map(([a, b], i) => (
          <svg key={i} className={`lf-fire is-${i}`} viewBox="0 0 300 340">
            <defs>
              <linearGradient id={`lf${i}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={a} />
                <stop offset="1" stopColor={b} />
              </linearGradient>
            </defs>
            <path d={FORMA} fill={`url(#lf${i})`} />
          </svg>
        ))}
      </span>
      <span className="lf-sparks">
        {Array.from({ length: 12 }, (_, i) => (
          <i key={i} style={{ ['--i' as string]: i }} />
        ))}
      </span>
      <span className="lf-pet"><LumbiPula /></span>
    </span>
  );
}
