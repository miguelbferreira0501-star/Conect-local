// O Lumbi andando de lado (viagens), montado em partes como um boneco de animação: cabeça, orelhas, corpo,
// bracinhos, perninhas e rabo. O movimento é calculado a cada quadro (não é uma animação "de robô"):
// - as perninhas balançam a partir do quadril e o pé levanta quando passa para a frente;
// - o corpo sobe quando as pernas se cruzam e desce quando apoia (2 vezes por passo), com um leve achatar;
// - a cabeça vem um tiquinho atrasada (como cabeça de verdade) e balança;
// - as orelhas e o rabo têm "mola": seguem o movimento com atraso e passam um pouco do ponto;
// - os bracinhos vão ao contrário das pernas; ele pisca de vez em quando.
import { useEffect, useId, useRef } from 'react';
import { FurFilter, dogColors } from './Hamster';
import { furById } from '../data/fur';
import cabeca from '../assets/walk/cabeca.webp';
import orelhaF from '../assets/walk/orelha-frente.webp';
import orelhaT from '../assets/walk/orelha-tras.webp';
import corpo from '../assets/walk/corpo.webp';
import bracoF from '../assets/walk/braco-frente.webp';
import bracoT from '../assets/walk/braco-tras.webp';
import pernaF from '../assets/walk/perna-frente.webp';
import pernaT from '../assets/walk/perna-tras.webp';
import rabo from '../assets/walk/rabo.webp';

/** Cada parte: imagem, tamanho original, escala, onde fica (canto de cima à esquerda) e o ponto de giro (no tamanho original). */
type Part = { src: string; w: number; h: number; s: number; x: number; y: number; px: number; py: number };
const P: Record<string, Part> = {
  pernaT: { src: pernaT, w: 188, h: 277, s: 0.5, x: 246, y: 588, px: 70, py: 24 },
  bracoT: { src: bracoT, w: 178, h: 224, s: 0.5, x: 230, y: 462, px: 80, py: 22 },
  rabo: { src: rabo, w: 222, h: 217, s: 0.55, x: 96, y: 488, px: 190, py: 170 },
  corpo: { src: corpo, w: 399, h: 343, s: 0.7, x: 164, y: 410, px: 200, py: 330 },
  pernaF: { src: pernaF, w: 202, h: 266, s: 0.5, x: 296, y: 592, px: 72, py: 24 },
  bracoF: { src: bracoF, w: 177, h: 219, s: 0.46, x: 326, y: 470, px: 70, py: 22 },
  orelhaT: { src: orelhaT, w: 241, h: 343, s: 0.78, x: 150, y: 74, px: 110, py: 24 },
  cabeca: { src: cabeca, w: 455, h: 398, s: 1, x: 80, y: 58, px: 220, py: 380 },
  orelhaF: { src: orelhaF, w: 243, h: 349, s: 0.8, x: 70, y: 92, px: 150, py: 24 },
};
const ORDER = ['pernaT', 'bracoT', 'rabo', 'corpo', 'pernaF', 'bracoF'] as const;
const HEAD = ['orelhaT', 'cabeca', 'orelhaF'] as const;
const GROUND = 724;
/** Olho na cabeça (para a piscadinha). */
const EYE = { x: 294, y: 200, rx: 36, ry: 46 };

const tf = (p: Part, ang = 0, dx = 0, dy = 0) => {
  const cx = p.x + p.px * p.s + dx;
  const cy = p.y + p.py * p.s + dy;
  return `translate(${cx} ${cy}) rotate(${ang}) translate(${-p.px * p.s} ${-p.py * p.s})`;
};

export function WalkLumbi({ width = 160, walking = true, speed = 1, className = '', fur = 'caramelo' }: { width?: number; walking?: boolean; speed?: number; className?: string; fur?: string }) {
  // outras pelagens: o mesmo filtro de cor do Lumbi de frente
  const colors = dogColors(furById(fur));
  const fid = `wf${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const filter = colors ? `url(#${fid})` : undefined;
  const refs = useRef<Record<string, SVGGElement | null>>({});
  const root = useRef<SVGGElement | null>(null);
  const head = useRef<SVGGElement | null>(null);
  const shadow = useRef<SVGEllipseElement | null>(null);
  const lid = useRef<SVGGElement | null>(null);

  useEffect(() => {
    const still = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const t0 = performance.now();
    let nextBlink = t0 + 1200 + Math.random() * 2500;
    // molas (orelhas e rabo): seguem um alvo com atraso e passam do ponto
    const spring = { ear: { a: 0, v: 0 }, earT: { a: 0, v: 0 }, tail: { a: 0, v: 0 } };
    let last = t0;
    const set = (k: string, v: string) => refs.current[k]?.setAttribute('transform', v);
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const T = 0.86 / speed; // segundos por ciclo (2 passos)
      const t = (now - t0) / 1000;
      const w = walking && !still ? 1 : 0;
      const p = (t / T) * Math.PI * 2;
      const sp = Math.sin(p);
      const cp = Math.cos(p);
      // corpo: sobe nos cruzamentos, desce no apoio; leve balanço para a frente e para trás
      const bob = w ? -9 * (0.5 + 0.5 * Math.cos(2 * p)) : -2 * (0.5 + 0.5 * Math.sin(t * 2.2));
      const squash = w ? 1 + 0.018 * Math.cos(2 * p + Math.PI) : 1 + 0.01 * Math.sin(t * 2.2);
      const tilt = w ? 1.6 * Math.sin(p) + 2 : 0;
      // pernas a partir do quadril; o pé que vai para a frente levanta
      const legA = 27 * sp * w;
      const liftF = w ? -11 * Math.pow(Math.max(0, cp), 1.6) : 0;
      const liftT = w ? -11 * Math.pow(Math.max(0, -cp), 1.6) : 0;
      set('pernaF', tf(P.pernaF, -legA, 0, liftF - bob * 0.15));
      set('pernaT', tf(P.pernaT, legA, 0, liftT - bob * 0.15));
      // bracinhos ao contrário das pernas
      set('bracoF', tf(P.bracoF, 20 * sp * w + (w ? 0 : 2 * Math.sin(t * 2.2)), 0, 0));
      set('bracoT', tf(P.bracoT, -20 * sp * w, 0, 0));
      set('corpo', `${tf(P.corpo, 0)} `);
      // corpo inteiro (com cabeça, braços e rabo) sobe/desce e inclina
      const hip = { x: P.corpo.x + P.corpo.px * P.corpo.s, y: P.corpo.y + P.corpo.py * P.corpo.s };
      root.current?.setAttribute('transform', `translate(0 ${bob}) translate(${hip.x} ${hip.y}) rotate(${tilt}) scale(${2 - squash} ${squash}) translate(${-hip.x} ${-hip.y})`);
      // cabeça atrasada e balançando
      const pl = p - 0.55;
      const hBob = w ? -3 * Math.cos(2 * pl) : 0;
      const hRot = w ? 2.6 * Math.sin(2 * pl) - 1 : 1.5 * Math.sin(t * 1.3);
      const hp = P.cabeca;
      const hx = hp.x + hp.px * hp.s;
      const hy = hp.y + hp.py * hp.s;
      head.current?.setAttribute('transform', `translate(0 ${hBob}) translate(${hx} ${hy}) rotate(${hRot}) translate(${-hx} ${-hy})`);
      // orelhas e rabo com mola (alvo: o sobe e desce da cabeça e do corpo)
      const k = 120;
      const damp = 9;
      const stepSpring = (s: { a: number; v: number }, target: number) => {
        s.v += (k * (target - s.a) - damp * s.v) * dt;
        s.a += s.v * dt;
        return s.a;
      };
      const earTarget = w ? 6 + 10 * Math.cos(2 * p - 1.2) : 3 + 2 * Math.sin(t * 1.3);
      set('orelhaF', tf(P.orelhaF, stepSpring(spring.ear, earTarget)));
      set('orelhaT', tf(P.orelhaT, -stepSpring(spring.earT, earTarget * 0.8) - 6));
      const tailTarget = 14 * Math.sin(t * (w ? 13 : 7)) - 8;
      set('rabo', tf(P.rabo, stepSpring(spring.tail, tailTarget)));
      // sombra acompanha o pulinho
      if (shadow.current) {
        const sc = 1 + bob * 0.012;
        shadow.current.setAttribute('rx', String(118 * sc));
        shadow.current.setAttribute('opacity', String(0.14 * sc));
      }
      // piscadinha
      if (lid.current) {
        const open = now < nextBlink ? 1 : now < nextBlink + 130 ? 0 : 1;
        if (now > nextBlink + 130) nextBlink = now + 1800 + Math.random() * 3200;
        lid.current.setAttribute('opacity', open ? '0' : '1');
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [walking, speed]);

  const img = (k: keyof typeof P) => {
    const p = P[k];
    return (
      <g key={k} ref={(el) => (refs.current[k] = el)} transform={tf(p)}>
        <image href={p.src} width={p.w * p.s} height={p.h * p.s} filter={filter} />
      </g>
    );
  };
  return (
    <svg viewBox="40 40 520 700" width={width} height={(width * 700) / 520} className={`block overflow-visible ${className}`} role="img" aria-label="Lumbi andando">
      {colors && (
        <defs>
          <FurFilter id={fid} c={colors} />
        </defs>
      )}
      <ellipse ref={shadow} cx={312} cy={GROUND + 4} rx={118} ry={12} fill="#2A2040" opacity={0.14} />
      <g ref={root}>
        {ORDER.map(img)}
        <g ref={head}>
          {HEAD.map((k) =>
            k === 'cabeca' ? (
              <g key={k} ref={(el) => (refs.current[k] = el)} transform={tf(P.cabeca)}>
                <image href={P.cabeca.src} width={P.cabeca.w} height={P.cabeca.h} filter={filter} />
                <g ref={lid} opacity={0}>
                  <ellipse cx={EYE.x} cy={EYE.y} rx={EYE.rx} ry={EYE.ry} fill="#FDF0DC" />
                  <path d={`M${EYE.x - 26} ${EYE.y + 2} Q${EYE.x} ${EYE.y + 22} ${EYE.x + 26} ${EYE.y + 2}`} stroke="#5A3524" strokeWidth={9} fill="none" strokeLinecap="round" />
                </g>
              </g>
            ) : (
              img(k)
            ),
          )}
        </g>
      </g>
    </svg>
  );
}
