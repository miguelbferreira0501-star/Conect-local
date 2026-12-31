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
import { FurFilter, Hamster, PetMotion, dogColors } from './Hamster';
import { furById } from '../data/fur';

/** [x, y, largura, altura] de cada parte no desenho original. */
const BOX = {
  cabeca: [262, 84, 733, 578],
  orelha: [262, 141, 362, 489],
  corpo: [308, 602, 611, 400],
  braco: [622, 723, 197, 189],
  rabo: [308, 762, 219, 242],
} as const;
const HIP = { x: 670, y: 1000 };
/** Passo: metade do passo, altura que o pé sobe, comprimento da perna e quanto do ciclo o pé fica no chão. */
const STRIDE = 56;
const LIFT = 30;
const LEG_LEN = 176;
const STANCE = 0.6;
/** Distância entre o quadril da perna da frente e o da de trás. */
const BACK = 120;
const NECK = { x: 640, y: 640 };
const EAR = { x: 590, y: 168 };
const TAIL = { x: 500, y: 905 };
const ARM = { x: 690, y: 730 };
const EYE = { x: 828, y: 388, rx: 34, ry: 49 };
const CREAM = '#FEEFD9';
const LINE = '#F5B87A';
/** Perninha (pé para a direita), com o quadril em (0,0). */
// Perninhas (atrás do corpo, como no desenho): a parte de cima fica escondida embaixo da barriga e o lado de
// fora começa exatamente na borda da barriga e afina até o pé, então o contorno continua sem corte.
const LEG_F = 'M-100 -10 Q-96 -96 20 -98 Q130 -96 132 -10 L132 0 Q118 40 100 64 L96 112 Q132 118 132 148 Q132 174 98 176 L-40 176 Q-92 176 -94 130 L-98 20 Z';
const LEG_B = 'M-68 -10 Q-64 -96 30 -98 Q108 -96 110 -10 L98 20 L96 112 Q132 118 132 148 Q132 174 98 176 L-40 176 Q-92 176 -94 130 L-96 70 Q-90 24 -68 0 Z';

const rot = (a: number, c: { x: number; y: number }) => `rotate(${a.toFixed(2)} ${c.x} ${c.y})`;

/** Andando: de lado, na passada de sempre (viagens e abertura do app). Parado: o boneco de frente, como no resto do app. */
export function WalkLumbi({ width = 160, walking = true, speed = 1, className = '', fur = 'caramelo' }: { width?: number; walking?: boolean; speed?: number; className?: string; fur?: string }) {
  if (walking) return <DeLado width={width} speed={speed} className={className} fur={fur} />;
  return (
    <span className={`dog-pose ${className}`} style={{ width, height: width * 1.46 }}>
      <PetMotion.Provider value={true}>
        <Hamster fur={fur} size={width * 1.52} growth={1} label="Lumbi" />
      </PetMotion.Provider>
    </span>
  );
}

function DeLado({ width, speed, className, fur }: { width: number; speed: number; className: string; fur: string }) {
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
      const w = still ? 0 : 1;
      const T = 0.9 / speed; // um ciclo = 2 passos
      const u = (t / T) % 1;
      const p = u * Math.PI * 2;
      // Cada perna: 60% do ciclo apoiada (o pé fica plano e vai para trás na velocidade do chão) e 40% no ar
      // (o pé sobe, vai para a frente e pousa, com a pontinha levantando de leve).
      const legAt = (v: number) => {
        const k = ((v % 1) + 1) % 1;
        if (k < STANCE) return { x: STRIDE * (1 - (2 * k) / STANCE), lift: 0, toe: 0 };
        const s = (k - STANCE) / (1 - STANCE);
        const e = s * s * (3 - 2 * s);
        return { x: -STRIDE + 2 * STRIDE * e, lift: LIFT * Math.sin(Math.PI * s), toe: -7 * Math.sin(Math.PI * s) * (1 - s * 0.5) };
      };
      const fF = w ? legAt(u) : { x: 0, lift: 0, toe: 0 };
      const fB = w ? legAt(u + 0.5) : { x: 0, lift: 0, toe: 0 };
      // corpo: mais alto quando passa por cima da perna apoiada, mais baixo quando os dois pés tocam o chão
      const up = w ? 0.5 + 0.5 * Math.cos(4 * Math.PI * (u - STANCE / 2)) : 0.5 + 0.5 * Math.sin(t * 2);
      const bob = -(w ? 11 : 3) * up;
      const sq = 1 + (w ? 0.02 : 0.01) * (up - 0.5) * 2;
      const lean = w ? 2.5 + 0.8 * Math.sin(4 * Math.PI * u) : 0;
      tf('body', `translate(0 ${bob.toFixed(2)}) ${rot(lean, { x: HIP.x, y: 1170 })} translate(${HIP.x} 1170) scale(${(2 - sq).toFixed(4)} ${sq.toFixed(4)}) translate(${-HIP.x} -1170)`);
      // pernas: inclinadas (skew) para o pé continuar plano; no ar o pé sobe e gira um pouquinho
      const legT = (hx: number, f: { x: number; lift: number; toe: number }) =>
        `translate(${hx} ${(HIP.y + bob * 0.35 - f.lift).toFixed(2)}) skewX(${((Math.atan2(f.x, LEG_LEN) * 180) / Math.PI).toFixed(2)}) rotate(${f.toe.toFixed(2)} 0 ${LEG_LEN})`;
      tf('legF', legT(HIP.x, fF));
      tf('legB', legT(HIP.x - BACK, fB));
      // bracinho ao contrário da perna da frente
      tf('arm', rot(w ? (-14 * fF.x) / STRIDE : 3 * Math.sin(t * 2), ARM));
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
  }, [speed]);

  const img = (k: keyof typeof BOX, src: string) => {
    const [x, y, w, h] = BOX[k];
    return <image href={src} x={x} y={y} width={w} height={h} filter={filter} />;
  };
  const leg = (back: boolean) => <path d={back ? LEG_B : LEG_F} fill={CREAM} stroke={back ? '#F2B275' : LINE} strokeWidth={13} strokeLinejoin="round" filter={filter} />;

  return (
    <svg viewBox="230 60 780 1140" width={width} height={(width * 1140) / 780} className={`block overflow-visible ${className}`} role="img" aria-label="Lumbi andando">
      <defs>
        {colors && <FurFilter id={fid} c={colors} />}
        {/* a ponta de baixo do rabo vinha cortada reta (o recorte do desenho): arredonda para ela entrar na
            barriga em curva, sem a "quina" em cima da perninha */}
        <clipPath id={`${fid}t`}>
          <path d="M290 740 H560 V992 L492 990 C440 1000 380 985 352 955 L290 900 Z" />
        </clipPath>
        {/* engorda o rabo 3 unidades para não sobrar um fiozinho claro entre ele e a barriga */}
        <filter id={`${fid}d`} x="-5%" y="-5%" width="110%" height="110%">
          <feMorphology operator="dilate" radius="3" />
        </filter>
      </defs>
      <ellipse ref={set('shadow')} cx={HIP.x} cy={1176} rx={230} ry={22} fill="#2A2040" opacity={0.13} />
      {/* perninhas atrás do corpo */}
      <g ref={set('legB')}>{leg(true)}</g>
      <g ref={set('legF')}>{leg(false)}</g>
      <g ref={set('body')}>
        <g ref={set('tail')}>
          <g clipPath={`url(#${fid}t)`}>
            <g filter={`url(#${fid}d)`}>{img('rabo', rabo)}</g>
          </g>
        </g>
        {img('corpo', corpo)}
        {/* embaixo, a borda grossa da barriga terminava reta em cima da perninha de trás: afina até a linha
            da perna, para o contorno descer contínuo da barriga para o pé */}
        <path d="M489 1007 C489 992 497 981 507 971 L545 971 L545 1007 Z" fill={CREAM} filter={filter} />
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
    </svg>
  );
}
