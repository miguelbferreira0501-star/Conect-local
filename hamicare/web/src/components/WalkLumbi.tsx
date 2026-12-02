// O Lumbi andando de lado (viagens). As partes foram recortadas do próprio desenho do Lumbi de lado (então
// montado ele fica igualzinho ao desenho): cabeça, orelha, corpo, bracinho e rabo; as perninhas são
// desenhadas no mesmo traço. O movimento é calculado a cada quadro (nada de "robô"):
// - perninhas balançam a partir do quadril e o pé levanta quando passa para a frente;
// - o corpo sobe quando as pernas se cruzam e desce no apoio (2 vezes por passo), com um leve achatar;
// - a cabeça vem um tiquinho atrasada e balança; orelha e rabo têm "mola" (atrasam e passam do ponto);
// - o bracinho vai ao contrário da perna da frente; ele pisca de vez em quando.
// Tudo fica no mesmo sistema de coordenadas do desenho original (1254×1254).
import { useEffect, useId, useRef } from 'react';
import cabeca from '../assets/walk/cabeca.webp';
import orelha from '../assets/walk/orelha.webp';
import corpo from '../assets/walk/corpo.webp';
import braco from '../assets/walk/braco.webp';
import rabo from '../assets/walk/rabo.webp';
import { FurFilter, dogColors } from './Hamster';
import { furById } from '../data/fur';

/** [x, y, largura, altura] de cada parte no desenho original. */
const BOX = {
  cabeca: [262, 84, 733, 578],
  orelha: [262, 141, 362, 489],
  corpo: [308, 602, 611, 400],
  braco: [622, 723, 197, 189],
  rabo: [308, 762, 219, 242],
} as const;
const HIP = { x: 690, y: 1000 };
/** Distância entre o quadril da perna da frente e o da de trás. */
const BACK = 128;
const NECK = { x: 640, y: 640 };
const EAR = { x: 590, y: 168 };
const TAIL = { x: 500, y: 905 };
const ARM = { x: 690, y: 730 };
const EYE = { x: 828, y: 388, rx: 34, ry: 49 };
const CREAM = '#FEEFD9';
const LINE = '#F5B87A';
/** Perninha (pé para a direita), com o quadril em (0,0). */
// O topo sobe por dentro da barriga e some aos poucos (máscara), então não aparece corte no quadril.
const LEG = 'M-112 -56 L108 -56 L98 18 L92 100 Q130 106 132 138 Q134 168 96 170 L-30 170 Q-82 170 -84 118 L-94 18 Z';

const rot = (a: number, c: { x: number; y: number }) => `rotate(${a.toFixed(2)} ${c.x} ${c.y})`;

export function WalkLumbi({ width = 160, walking = true, speed = 1, className = '', fur = 'caramelo' }: { width?: number; walking?: boolean; speed?: number; className?: string; fur?: string }) {
  const colors = dogColors(furById(fur));
  const fid = `wf${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const filter = colors ? `url(#${fid})` : undefined;
  const r = useRef<Record<string, SVGElement | null>>({});
  const set = (k: string) => (el: SVGElement | null) => {
    r.current[k] = el;
  };

  useEffect(() => {
    const still = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const t0 = performance.now();
    let last = t0;
    let blinkAt = t0 + 1500 + Math.random() * 2500;
    const spring = { ear: { a: 0, v: 0 }, tail: { a: 0, v: 0 } };
    const step = (s: { a: number; v: number }, target: number, dt: number, k = 110, d = 8) => {
      s.v += (k * (target - s.a) - d * s.v) * dt;
      s.a += s.v * dt;
      return s.a;
    };
    const tf = (k: string, v: string) => r.current[k]?.setAttribute('transform', v);
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - t0) / 1000;
      const w = walking && !still ? 1 : 0;
      const p = (t / (0.9 / speed)) * Math.PI * 2; // um ciclo = 2 passos
      const sp = Math.sin(p);
      const cp = Math.cos(p);
      // corpo: sobe nos cruzamentos das pernas, desce no apoio
      const up = w ? 0.5 - 0.5 * Math.cos(2 * p) : 0.5 + 0.5 * Math.sin(t * 2);
      const bob = -(w ? 16 : 4) * up;
      const sq = 1 + (w ? 0.022 : 0.01) * (up - 0.5) * 2;
      const lean = w ? 2 + 1.2 * Math.sin(2 * p) : 0;
      tf('body', `translate(0 ${bob.toFixed(2)}) ${rot(lean, { x: HIP.x, y: 1170 })} translate(${HIP.x} 1170) scale(${(2 - sq).toFixed(4)} ${sq.toFixed(4)}) translate(${-HIP.x} -1170)`);
      // pernas: o pé que vai para a frente levanta
      const a = 26 * sp * w;
      const liftF = -24 * Math.pow(Math.max(0, cp), 1.5) * w;
      const liftB = -24 * Math.pow(Math.max(0, -cp), 1.5) * w;
      tf('legF', `translate(${HIP.x} ${(HIP.y + liftF + bob * 0.5).toFixed(2)}) rotate(${(-a).toFixed(2)})`);
      tf('legB', `translate(${HIP.x - BACK} ${(HIP.y + liftB + bob * 0.5).toFixed(2)}) rotate(${a.toFixed(2)})`);
      // bracinho ao contrário da perna da frente
      tf('arm', rot(w ? 16 * sp : 3 * Math.sin(t * 2), ARM));
      // cabeça: atrasada em relação ao corpo e balançando
      const pl = 2 * (p - 0.6);
      const hRot = w ? -1.5 + 2.4 * Math.sin(pl) : 1.6 * Math.sin(t * 1.3);
      const hY = w ? 4 * Math.cos(pl) : 0;
      tf('head', `translate(0 ${hY.toFixed(2)}) ${rot(hRot, NECK)}`);
      // orelha e rabo com mola
      const earT = w ? 1.5 + 3 * Math.cos(2 * p - 1.1) : 0.8 * Math.sin(t * 1.3);
      tf('ear', rot(step(spring.ear, earT, dt), EAR));
      const tailT = (w ? 16 : 10) * Math.sin(t * (w ? 12 : 6)) - 4;
      tf('tail', rot(step(spring.tail, tailT, dt, 160, 10), TAIL));
      const sh = r.current.shadow;
      if (sh) {
        sh.setAttribute('rx', String(230 * (1 - up * 0.08)));
        sh.setAttribute('opacity', String(0.13 * (1 - up * 0.25)));
      }
      const lid = r.current.lid;
      if (lid) {
        const closed = now >= blinkAt && now < blinkAt + 140;
        lid.setAttribute('opacity', closed ? '1' : '0');
        if (now >= blinkAt + 140) blinkAt = now + 1800 + Math.random() * 3200;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [walking, speed]);

  const img = (k: keyof typeof BOX, src: string) => {
    const [x, y, w, h] = BOX[k];
    return <image href={src} x={x} y={y} width={w} height={h} filter={filter} />;
  };
  const leg = (back: boolean) => <path d={LEG} fill={CREAM} stroke={back ? '#F2B275' : LINE} strokeWidth={13} strokeLinejoin="round" filter={filter} mask={`url(#${fid}m)`} />;
  return (
    <svg viewBox="230 60 780 1140" width={width} height={(width * 1140) / 780} className={`block overflow-visible ${className}`} role="img" aria-label="Lumbi andando">
      <defs>
        {colors && <FurFilter id={fid} c={colors} />}
        <linearGradient id={`${fid}g`} x1="0" y1="-56" x2="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#000" />
          <stop offset="0.2" stopColor="#000" />
          <stop offset="0.5" stopColor="#FFF" />
        </linearGradient>
        <mask id={`${fid}m`} maskUnits="userSpaceOnUse" x="-200" y="-80" width="400" height="300">
          <rect x="-200" y="-80" width="400" height="300" fill={`url(#${fid}g)`} />
        </mask>
      </defs>
      <ellipse ref={set('shadow')} cx={HIP.x} cy={1176} rx={230} ry={22} fill="#2A2040" opacity={0.13} />
      <g ref={set('body')}>
        <g ref={set('tail')}>{img('rabo', rabo)}</g>
        {img('corpo', corpo)}
        <g ref={set('arm')}>{img('braco', braco)}</g>
        <g ref={set('head')}>
          {img('cabeca', cabeca)}
          <g ref={set('lid')} opacity={0}>
            <ellipse cx={EYE.x} cy={EYE.y} rx={EYE.rx} ry={EYE.ry} fill={CREAM} />
            <path d={`M${EYE.x - 30} ${EYE.y + 4} Q${EYE.x} ${EYE.y + 26} ${EYE.x + 30} ${EYE.y + 4}`} stroke="#5A3524" strokeWidth={11} fill="none" strokeLinecap="round" />
          </g>
          <g ref={set('ear')}>{img('orelha', orelha)}</g>
        </g>
      </g>
      {/* perninhas na frente do corpo: continuam o contorno da barriga, sem corte no quadril */}
      <g ref={set('legB')}>{leg(true)}</g>
      <g ref={set('legF')}>{leg(false)}</g>
    </svg>
  );
}
