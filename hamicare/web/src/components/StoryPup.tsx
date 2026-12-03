// O filhotinho da caixa (história do começo), montado em partes para ser animado como desenho animado:
// cabeça, orelhas, olhos (com brilho e água no olho), sobrancelhas, pálpebras caídas, focinho, boquinha,
// lágrimas e as patinhas apoiadas na borda da caixa. A cabeça fica inteira para fora da caixa.
// Cada parte tem seu movimento (GSAP), com tempos um pouco aleatórios para não parecer robô:
// respira, treme de frio em "ondas", funga, pisca devagar, a lágrima enche no cantinho do olho e escorre
// pela bochecha, pinga água da orelha. Quando a pessoa chega perto ele levanta o olhar (com medo);
// com carinho ele relaxa: sobrancelhas sobem, as orelhas soltam, a cabeça encosta na mão. Depois ele para
// de tremer e fica esperando, com a cabecinha inclinada e o rabinho abanando tímido atrás da caixa; só
// quando a pessoa leva ele para casa ele explode de alegria: olhos brilhando, boca aberta, orelhas para cima,
// pulinhos e o rabo abanando tão rápido que a caixa inteira balança.
import { useEffect, useId, useRef } from 'react';
import gsap from 'gsap';
import cabeca from '../assets/dog/dog-cabeca.webp';
import orelhaE from '../assets/dog/dog-orelhaE.webp';
import orelhaD from '../assets/dog/dog-orelhaD.webp';
import { LAYERS } from './dogRig';
import { DOG_INK, FurFilter, NOSE, dogColors } from './Hamster';
import { furById } from '../data/fur';
import { prefersReducedMotion } from '../lib/util';

export type PupState = 'triste' | 'medo' | 'confia' | 'espera' | 'feliz';

const SKIN = '#FDEDD2';
const LINE = '#F2AE6E';
const EAR = '#BF7F47';
const EYES = [
  { x: 69.5, y: 63, s: -1 },
  { x: 126, y: 63, s: 1 },
] as const;
/** Escala e posição do filhote dentro do desenho da caixa (260 × 190). */
const S = 1.06;
const T = `translate(${130 - 100 * S} ${77 - 108 * S}) scale(${S})`;

const L = (k: keyof typeof LAYERS) => LAYERS[k];
const img = (href: string, k: keyof typeof LAYERS, filter?: string) => {
  const b = L(k);
  return <image href={href} x={b.x} y={b.y} width={b.w} height={b.h} filter={filter} />;
};

/** Gota de lágrima com o centro em (0, 0). */
const DROP = 'M0 -5 C2.6 -1.2 4.2 1.6 4.2 3.4 A4.2 4.2 0 0 1 -4.2 3.4 C-4.2 1.6 -2.6 -1.2 0 -5Z';

/** Fundo da caixa (atrás do filhote). */
function BoxBack() {
  return (
    <g>
      <path d="M30 70 L60 40 H210 L232 70Z" fill="#6E4527" />
      <path d="M60 40 L28 6 L22 44 L30 70Z" fill="#C48A55" />
      <path d="M210 40 L246 12 L250 48 L232 70Z" fill="#B67D4A" />
    </g>
  );
}
/** Frente da caixa, com o bilhete "me leva?". */
function BoxFront() {
  return (
    <g>
      <path d="M22 72 H238 L230 184 H30Z" fill="#D49B62" />
      <path d="M22 72 H238 L236 86 H24Z" fill="#B98049" />
      <path d="M22 72 L-4 104 L14 112 L30 84Z" fill="#E2AC72" />
      <path d="M238 72 L264 100 L248 110 L232 84Z" fill="#C8905A" />
      <rect x="112" y="86" width="36" height="98" fill="#E9D3A8" opacity="0.8" />
      <path d="M40 150 q10 4 20 0 M190 120 q12 6 22 0" stroke="#B98049" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* papelão molhado: manchas mais escuras */}
      <ellipse cx="200" cy="168" rx="26" ry="9" fill="#B98049" opacity="0.45" />
      <ellipse cx="62" cy="176" rx="20" ry="6" fill="#B98049" opacity="0.35" />
      <g transform="rotate(-6 70 128)">
        <rect x="34" y="104" width="74" height="44" rx="4" fill="#F4E6C6" />
        <text x="71" y="122" textAnchor="middle" fontFamily="'Comic Sans MS', 'Baloo 2', cursive" fontWeight="700" fontSize="13" fill="#4A3A40">
          me leva?
        </text>
        <path d="M58 132 q4 -6 8 0 q4 -6 8 0 l-8 8z" fill="#E86A7A" />
      </g>
    </g>
  );
}

export function StoryPup({ fur, state, petting }: { fur: string; state: PupState; petting: number }) {
  const root = useRef<SVGSVGElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const colors = dogColors(furById(fur));
  const furF = colors ? `url(#sp${uid})` : undefined;

  // ---------- movimentos que nunca param (respirar, piscar, tremer, fungar, lágrimas) ----------
  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    let alive = true;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      const rnd = gsap.utils.random;
      // respiração: o peito sobe e a cabeça acompanha um pouquinho atrasada
      gsap.to(q('.cxp-breath'), {
        y: -1.6,
        scaleY: 1.012,
        transformOrigin: '50% 100%',
        duration: 1.7,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
      gsap.to(q('.cxp-head'), {
        rotation: 1.2,
        svgOrigin: '100 106',
        duration: 2.6,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        delay: 0.4,
      });
      // orelhas balançando de leve, cada uma no seu tempo
      gsap.to(q('.cxp-ear-l'), {
        rotation: '+=3',
        svgOrigin: '58 27',
        duration: 2.1,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
      gsap.to(q('.cxp-ear-r'), {
        rotation: '-=3',
        svgOrigin: '143 25',
        duration: 2.4,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        delay: 0.3,
      });
      // piscadinha devagar (de tristeza), às vezes duas seguidas
      const blink = () => {
        if (!alive) return;
        const tl = gsap.timeline({
          onComplete: () => void gsap.delayedCall(rnd(2.2, 4.8), blink),
        });
        tl.to(q('.cxp-eye'), {
          scaleY: 0.08,
          transformOrigin: '50% 60%',
          duration: 0.11,
          ease: 'power2.in',
        }).to(q('.cxp-eye'), { scaleY: 1, duration: 0.2, ease: 'power2.out' }, '+=0.07');
        if (Math.random() < 0.3)
          tl.to(q('.cxp-eye'), { scaleY: 0.08, duration: 0.1, ease: 'power2.in' }, '+=0.12').to(
            q('.cxp-eye'),
            { scaleY: 1, duration: 0.2, ease: 'power2.out' },
            '+=0.05',
          );
      };
      gsap.delayedCall(1.2, blink);
      // brilho do olho "molhado" tremendo e a água mexendo
      gsap.to(q('.cxp-shine'), {
        scale: 1.12,
        transformOrigin: '50% 50%',
        duration: 0.9,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        stagger: 0.2,
      });
      gsap.to(q('.cxp-water'), {
        opacity: 0.55,
        duration: 1.3,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
      // boquinha tremendo (choro contido)
      gsap.to(q('.cxp-mouth'), {
        scaleX: 0.92,
        y: 0.6,
        transformOrigin: '50% 50%',
        duration: 0.18,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        repeatDelay: 0.05,
      });
      // pingo caindo da ponta da orelha
      const drip = (cls: string, x: number, y: number) => {
        gsap.fromTo(
          q(cls),
          { x, y, scale: 0, opacity: 1 },
          {
            keyframes: [
              { scale: 1, duration: 0.9, ease: 'sine.out' },
              {
                y: y + 70,
                scaleY: 1.4,
                opacity: 0,
                duration: 0.55,
                ease: 'power2.in',
              },
            ],
            repeat: -1,
            repeatDelay: rnd(1.5, 3),
            delay: rnd(0.3, 2),
          },
        );
      };
      drip('.cxp-drip-l', 22, 92);
      drip('.cxp-drip-r', 178, 92);
    }, el);
    return () => {
      alive = false;
      ctx.revert();
    };
  }, []);

  // ---------- jeito de cada momento (triste, com medo, confiando, esperando, feliz) ----------
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const still = prefersReducedMotion();
    let alive = true;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      const rnd = gsap.utils.random;
      const d = still ? 0 : 0.9;
      const sad = state === 'triste';
      const scared = state === 'medo';
      const happy = state === 'feliz';
      const calm = state === 'confia' || state === 'espera';
      const pick = <T,>(v: Record<PupState, T>) => v[state];
      // cabeça baixa e afundada (triste), levantando o olhar (medo), encostando na mão (confia),
      // inclinada esperando (espera), bem para fora da caixa (feliz)
      gsap.to(q('.cxp-lift'), {
        y: pick({ triste: 3, medo: 0, confia: -3, espera: -5, feliz: -8 }),
        rotation: pick({ triste: 0, medo: 0, confia: 5, espera: -6, feliz: 0 }),
        svgOrigin: '100 106',
        duration: d,
        ease: state === 'espera' ? 'back.out(1.6)' : 'power2.inOut',
      });
      // olhar: para baixo quando triste, para cima (você) nos outros
      gsap.to(q('.cxp-look'), {
        y: sad ? 2.2 : -1.6,
        x: sad ? -1 : 0,
        duration: d * 0.8,
        ease: 'power2.inOut',
      });
      gsap.to(q('.cxp-eyes'), {
        scale: pick({
          triste: 1,
          medo: 1.08,
          confia: 1,
          espera: 1.06,
          feliz: 1.05,
        }),
        transformOrigin: '50% 50%',
        duration: d * 0.6,
        ease: 'back.out(2)',
      });
      // sobrancelhas: levantadas no meio (tristeza); relaxam com carinho; sobem de alegria
      const br = pick({ triste: 0, medo: 0, confia: 8, espera: 10, feliz: 21 });
      const by = pick({ triste: 0, medo: 0, confia: 2, espera: 1, feliz: -3 });
      gsap.to(q('.cxp-brow-l'), {
        rotation: br,
        y: by,
        svgOrigin: '66 45',
        duration: d,
        ease: 'power2.inOut',
      });
      gsap.to(q('.cxp-brow-r'), {
        rotation: -br,
        y: by,
        svgOrigin: '130 45',
        duration: d,
        ease: 'power2.inOut',
      });
      // pálpebra caída (cantinho de fora mais baixo); sobe quando ele confia e o olho fica esperançoso
      gsap.to(q('.cxp-lid'), {
        y: pick({ triste: 0, medo: -2, confia: -11, espera: -12, feliz: -16 }),
        duration: d,
        ease: 'power2.inOut',
      });
      // orelhas: coladas na cabeça (triste/medo), soltas (confia/espera), para cima de alegria (feliz)
      const ear = pick({
        triste: -7,
        medo: -12,
        confia: 7,
        espera: 10,
        feliz: 20,
      });
      gsap.to(q('.cxp-earpose-l'), {
        rotation: ear,
        svgOrigin: '58 27',
        duration: happy ? 0.5 : d,
        ease: 'back.out(2.5)',
      });
      gsap.to(q('.cxp-earpose-r'), {
        rotation: -ear,
        svgOrigin: '143 25',
        duration: happy ? 0.5 : d,
        ease: 'back.out(2.5)',
      });
      // boca: tristinha → sorrisinho → boca aberta de alegria
      gsap.to(q('.cxp-frown'), {
        opacity: sad || scared ? 1 : 0,
        duration: d * 0.5,
      });
      gsap.to(q('.cxp-smile'), { opacity: calm ? 1 : 0, duration: d * 0.5 });
      gsap.to(q('.cxp-open'), {
        opacity: happy ? 1 : 0,
        scale: happy ? 1 : 0.4,
        transformOrigin: '50% 0%',
        duration: happy ? 0.35 : 0.2,
        ease: 'back.out(2)',
      });
      gsap.to(q('.cxp-cheek'), {
        opacity: sad || scared ? 0.55 : 1,
        duration: d,
      });
      // rabinho aparece atrás da caixa quando ele para de ter medo
      gsap.to(q('.cxp-tail'), {
        y: state === 'espera' || happy ? 0 : 54,
        duration: 0.7,
        ease: 'back.out(1.7)',
      });
      if (still) return;

      if (sad || scared) {
        // tremor de frio em ondas (mais forte com medo)
        const amp = scared ? 1.6 : 1;
        const shiver = () => {
          if (!alive) return;
          const n = Math.round(rnd(6, 12));
          gsap
            .timeline({
              onComplete: () => void gsap.delayedCall(rnd(0.6, 2.2), shiver),
            })
            .to(q('.cxp-shiver'), {
              x: amp,
              duration: 0.045,
              ease: 'none',
              yoyo: true,
              repeat: n * 2 - 1,
            })
            .to(q('.cxp-shiver'), { x: 0, duration: 0.05 });
        };
        shiver();
        // fungada: o focinho sobe, a cabeça dá um trancozinho
        const sniff = () => {
          if (!alive) return;
          gsap
            .timeline({
              onComplete: () => void gsap.delayedCall(rnd(3, 5.5), sniff),
            })
            .to(q('.cxp-nose'), {
              y: -1.4,
              scaleX: 1.08,
              transformOrigin: '50% 50%',
              duration: 0.1,
              ease: 'power1.out',
            })
            .to(q('.cxp-head-jolt'), { y: -1.5, duration: 0.1, ease: 'power1.out' }, '<')
            .to(q('.cxp-nose'), {
              y: 0,
              scaleX: 1,
              duration: 0.2,
              ease: 'power1.inOut',
            })
            .to(q('.cxp-head-jolt'), { y: 0, duration: 0.3, ease: 'power2.out' }, '<')
            .to(q('.cxp-nose'), { y: -1, duration: 0.08 }, '+=0.1')
            .to(q('.cxp-nose'), { y: 0, duration: 0.18 });
        };
        gsap.delayedCall(rnd(1.5, 3), sniff);
        // lágrima: enche no cantinho do olho, treme, escorre pela bochecha deixando um rastrinho molhado
        const tear = (i: number) => {
          if (!alive) return;
          const e = EYES[i];
          const x0 = e.x - e.s * 5.5;
          const y0 = e.y + 10;
          const t = q(`.cxp-tear-${i}`);
          const trail = q(`.cxp-trail-${i}`);
          gsap
            .timeline({
              onComplete: () => void gsap.delayedCall(rnd(2.5, 5), () => tear(1 - i)),
            })
            .set(t, { x: x0, y: y0, scale: 0, opacity: 1 })
            .set(trail, { strokeDashoffset: 34, opacity: 0.7 })
            .to(t, { scale: 0.75, duration: 1.1, ease: 'sine.out' })
            .to(t, {
              scale: 0.85,
              duration: 0.5,
              ease: 'sine.inOut',
              yoyo: true,
              repeat: 1,
            })
            .to(t, {
              x: x0 + e.s * 3,
              y: y0 + 28,
              scaleY: 1.15,
              duration: 0.9,
              ease: 'power2.in',
            })
            .to(trail, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.in' }, '<')
            .to(t, {
              y: y0 + 46,
              opacity: 0,
              scale: 0.5,
              duration: 0.35,
              ease: 'power1.in',
            })
            .to(trail, { opacity: 0, duration: 2.2, ease: 'power1.in' }, '<');
        };
        gsap.delayedCall(scared ? 0.6 : 1.4, () => tear(scared ? 1 : 0));
        return;
      }
      gsap.to(q('.cxp-shiver'), { x: 0, duration: 0.2 });
      gsap.to(q('.cxp-head-jolt'), { rotation: 0, y: 0, svgOrigin: '100 106', duration: 0.3, ease: 'power2.out' });
      gsap.to(q('.cxp-tear-0, .cxp-tear-1'), { opacity: 0, duration: 0.3 });
      gsap.to(q('.cxp-trail-0, .cxp-trail-1'), { opacity: 0, duration: 1.2 });

      if (state === 'espera') {
        // rabinho tímido: abana devagar, para um pouco, abana de novo
        const wag = () => {
          if (!alive) return;
          const n = Math.round(rnd(2, 4));
          gsap
            .timeline({
              onComplete: () => void gsap.delayedCall(rnd(0.5, 1.6), wag),
            })
            .to(q('.cxp-tail-wag'), {
              rotation: 14,
              svgOrigin: '222 72',
              duration: 0.22,
              ease: 'sine.inOut',
              yoyo: true,
              repeat: n * 2 - 1,
            })
            .to(q('.cxp-tail-wag'), { rotation: 0, duration: 0.2 });
        };
        gsap.delayedCall(0.6, wag);
        // de vez em quando inclina a cabeça para o outro lado (curioso, esperando)
        gsap.to(q('.cxp-head-jolt'), {
          rotation: 7,
          svgOrigin: '100 106',
          duration: 0.5,
          ease: 'back.out(2)',
          yoyo: true,
          repeat: -1,
          repeatDelay: 2.4,
          delay: 2,
        });
      }

      if (happy) {
        // rabo abanando muito rápido, a caixa inteira balança junto
        gsap.fromTo(
          q('.cxp-tail-wag'),
          { rotation: -18 },
          {
            rotation: 22,
            svgOrigin: '222 72',
            duration: 0.11,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          },
        );
        gsap.fromTo(
          q('.cxp-all'),
          { rotation: -2.2 },
          {
            rotation: 2.2,
            svgOrigin: '130 184',
            duration: 0.22,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          },
        );
        // pulinhos de alegria com amassa-e-estica
        gsap
          .timeline({ repeat: -1, repeatDelay: 0.08 })
          .to(q('.cxp-pet'), {
            scaleY: 0.9,
            scaleX: 1.06,
            svgOrigin: '100 110',
            duration: 0.1,
            ease: 'power2.out',
          })
          .to(q('.cxp-pet'), {
            y: -18,
            scaleY: 1.08,
            scaleX: 0.95,
            duration: 0.24,
            ease: 'power2.out',
          })
          .to(q('.cxp-pet'), {
            y: 0,
            scaleY: 1,
            scaleX: 1,
            duration: 0.22,
            ease: 'power2.in',
          })
          .to(q('.cxp-pet'), {
            scaleY: 0.93,
            scaleX: 1.04,
            duration: 0.08,
            ease: 'power1.out',
          })
          .to(q('.cxp-pet'), {
            scaleY: 1,
            scaleX: 1,
            duration: 0.14,
            ease: 'power1.out',
          });
        // olhinhos brilhando
        gsap.to(q('.cxp-sparkle'), {
          scale: 1,
          opacity: 1,
          transformOrigin: '50% 50%',
          duration: 0.3,
          ease: 'back.out(3)',
          stagger: 0.1,
        });
        gsap.to(q('.cxp-sparkle'), {
          rotation: 90,
          transformOrigin: '50% 50%',
          duration: 0.6,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          delay: 0.4,
        });
      }
    }, el);
    return () => {
      alive = false;
      // mata sem desfazer: o próximo momento continua de onde este parou (sem "pulos")
      ctx.kill();
    };
  }, [state]);

  // ---------- carinho: encosta a cabeça na mão e fecha os olhinhos ----------
  useEffect(() => {
    const el = root.current;
    if (!el || !petting || prefersReducedMotion()) return;
    const q = gsap.utils.selector(el);
    const tl = gsap.timeline();
    tl.to(q('.cxp-pet'), {
      rotation: 7,
      y: -2,
      scaleY: 0.97,
      svgOrigin: '100 106',
      duration: 0.28,
      ease: 'power2.out',
    })
      .to(q('.cxp-eye'), { scaleY: 0.12, transformOrigin: '50% 60%', duration: 0.14 }, '<')
      .to(q('.cxp-pet'), { rotation: -3, scaleY: 1, duration: 0.4, ease: 'sine.inOut' }, '+=0.25')
      .to(q('.cxp-pet'), {
        rotation: 0,
        y: 0,
        duration: 0.5,
        ease: 'elastic.out(1, 0.5)',
      })
      .to(q('.cxp-eye'), { scaleY: 1, duration: 0.22, ease: 'power2.out' }, '-=0.5');
    return () => {
      tl.kill();
    };
  }, [petting]);

  return (
    <svg ref={root} className="cxp" viewBox="-10 -70 280 260" role="img" aria-label="Filhote dentro da caixa">
      <defs>{colors && <FurFilter id={`sp${uid}`} c={colors} />}</defs>
      <g className="cxp-all">
        <BoxBack />
        {/* rabinho (atrás da caixa, aparece quando ele perde o medo) */}
        <g className="cxp-tail" transform="translate(0 54)">
          <g className="cxp-tail-wag" filter={furF}>
            <path d="M218 74 C214 56 226 38 246 30" stroke="#9C6436" strokeWidth="13" strokeLinecap="round" fill="none" />
            <path d="M218 74 C214 56 226 38 246 30" stroke={EAR} strokeWidth="9" strokeLinecap="round" fill="none" />
            <path d="M240 33 L246 30" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
          </g>
        </g>
        <g transform={T}>
          <g className="cxp-shiver">
            <g className="cxp-breath">
              <g className="cxp-lift">
                <g className="cxp-pet">
                  <g className="cxp-head-jolt">
                    <g className="cxp-head">
                      {img(cabeca, 'cabeca', furF)}
                      {/* rostinho */}
                      <ellipse className="cxp-cheek" cx="56" cy="78" rx="11" ry="10" fill="#FEB587" opacity="0.55" />
                      <ellipse className="cxp-cheek" cx="139" cy="78" rx="11" ry="10" fill="#FEB587" opacity="0.55" />
                      <g className="cxp-eyes">
                        {EYES.map((e, i) => (
                          <g key={i}>
                            <g className="cxp-eye">
                              <g className="cxp-look">
                                <ellipse cx={e.x} cy={e.y} rx="9" ry="10.8" fill={DOG_INK} />
                                {/* água acumulada embaixo do olho */}
                                <path
                                  className="cxp-water"
                                  d={`M${e.x - 8.2} ${e.y + 2.5} Q${e.x} ${e.y + 14} ${e.x + 8.2} ${e.y + 2.5} Q${e.x} ${e.y + 9.5} ${e.x - 8.2} ${e.y + 2.5}Z`}
                                  fill="#A9DBFF"
                                  opacity="0.85"
                                />
                                <circle className="cxp-shine" cx={e.x + 2.8} cy={e.y - 3.8} r="3.7" fill="#FFFFFF" />
                                <circle className="cxp-shine" cx={e.x - 3} cy={e.y + 4} r="1.8" fill="#FFFFFF" opacity="0.9" />
                                <circle cx={e.x + 4.6} cy={e.y + 1.8} r="1" fill="#FFFFFF" opacity="0.8" />
                              </g>
                            </g>
                            {/* pálpebra caída: o canto de fora mais baixo deixa o olhar triste */}
                            <path
                              className="cxp-lid"
                              d={
                                e.s < 0
                                  ? `M${e.x - 14} ${e.y - 18} H${e.x + 14} V${e.y - 12} L${e.x - 14} ${e.y - 3.5}Z`
                                  : `M${e.x - 14} ${e.y - 18} H${e.x + 14} V${e.y - 3.5} L${e.x - 14} ${e.y - 12}Z`
                              }
                              fill={SKIN}
                              filter={furF}
                            />
                          </g>
                        ))}
                      </g>
                      {/* estrelinhas de brilho nos olhos (alegria) */}
                      {[
                        [52, 46],
                        [143, 44],
                      ].map(([x, y]) => (
                        <path
                          key={x}
                          className="cxp-sparkle"
                          opacity="0"
                          transform={`translate(${x} ${y}) scale(0)`}
                          d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6Z"
                          fill="#FFF6C8"
                        />
                      ))}
                      {/* sobrancelhas (o meio levantado) */}
                      <path className="cxp-brow-l" d="M57 49 Q66 46.5 75.5 41.5" stroke={DOG_INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
                      <path className="cxp-brow-r" d="M139 49 Q130 46.5 120.5 41.5" stroke={DOG_INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
                      {/* focinho e boca */}
                      <g className="cxp-nose">
                        <path d={NOSE} fill={DOG_INK} />
                        <ellipse cx="95.5" cy="64.8" rx="2" ry="1.1" fill="#FFFFFF" opacity="0.6" />
                      </g>
                      {/* boca aberta de alegria, com a linguinha */}
                      <g className="cxp-open" opacity="0">
                        <path d="M86.5 71.5 C88 89 106 89 107.5 71.5 C101.5 75 92.5 75 86.5 71.5Z" fill="#5B2F33" />
                        <path d="M90.8 80.5 C92.5 87.5 101.5 87.5 103.2 80.5 C99.5 78.2 94.5 78.2 90.8 80.5Z" fill="#FF8A98" />
                      </g>
                      <g className="cxp-mouth">
                        <path className="cxp-frown" d="M89.5 80.5 Q97 74.5 104.5 80.5" stroke={DOG_INK} strokeWidth="3" strokeLinecap="round" fill="none" />
                        <path d="M97 69.5 V75.6" stroke={DOG_INK} strokeWidth="2.6" strokeLinecap="round" className="cxp-frown" />
                        <path
                          className="cxp-smile"
                          d="M86 72 C86 77 89 78.5 91.5 78.5 C94 78.5 96 77 97 75 C98 77 100 78.5 102.5 78.5 C105 78.5 108 77 108 72"
                          stroke={DOG_INK}
                          strokeWidth="3"
                          strokeLinecap="round"
                          fill="none"
                          opacity="0"
                        />
                      </g>
                      {/* lágrimas e o rastrinho molhado na bochecha */}
                      {EYES.map((e, i) => (
                        <g key={`t${i}`}>
                          <path
                            className={`cxp-trail-${i}`}
                            d={`M${e.x - e.s * 5.5} ${e.y + 10} q${e.s * 1} 16 ${e.s * 3} 30`}
                            stroke="#D7F0FF"
                            strokeWidth="3"
                            strokeLinecap="round"
                            fill="none"
                            strokeDasharray="34"
                            strokeDashoffset="34"
                            opacity="0"
                          />
                          <g className={`cxp-tear-${i}`} opacity="0">
                            <path d={DROP} fill="#9FD6FF" stroke="#6CB2E8" strokeWidth="0.9" />
                            <ellipse cx="-1.3" cy="1.6" rx="1" ry="1.5" fill="#FFFFFF" opacity="0.85" />
                          </g>
                        </g>
                      ))}
                    </g>
                  </g>
                  {/* orelhas (por cima da cabeça, como no desenho), com o pingo de água na ponta */}
                  <g className="cxp-earpose-l">
                    <g className="cxp-ear-l">{img(orelhaE, 'orelhaE', furF)}</g>
                  </g>
                  <g className="cxp-earpose-r">
                    <g className="cxp-ear-r">{img(orelhaD, 'orelhaD', furF)}</g>
                  </g>
                  <g className="cxp-drip-l" opacity="0">
                    <path d={DROP} fill="#B9E2FF" stroke="#7CBCEB" strokeWidth="0.8" />
                  </g>
                  <g className="cxp-drip-r" opacity="0">
                    <path d={DROP} fill="#B9E2FF" stroke="#7CBCEB" strokeWidth="0.8" />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
        <BoxFront />
        {/* patinhas segurando a borda da caixa (por cima da frente) */}
        <g className="cxp-shiver">
          {[100, 160].map((x) => (
            <g key={x} filter={furF}>
              <path
                d={`M${x - 15} 84 Q${x - 16} 70 ${x} 69 Q${x + 16} 70 ${x + 15} 84 Q${x} 89 ${x - 15} 84Z`}
                fill={SKIN}
                stroke={LINE}
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <path d={`M${x - 5} 77 V83 M${x + 5} 77 V83`} stroke={LINE} strokeWidth="2" strokeLinecap="round" opacity={0.9} />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}
