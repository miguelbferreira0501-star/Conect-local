// Poses inteiras do cachorro, tiradas da folha de poses: dormindo enroladinho, sentadinho e andando de lado.
// Sentado e dormindo são desenhados em vetor (dogPoseVec.ts); andando (passeio e viagem) continua como antes.
// Cada pose tem as partes que mexem separadas (rabo que abana, perninhas que andam) e a roupa que ele está usando
// veste o corpo dele também nessas poses. O rostinho fica por cima, sem mudar de cor com a pelagem.
import { useContext, useId, type CSSProperties } from 'react';
import anda from '../assets/dog/dog-anda.webp';
import andaRosto from '../assets/dog/dog-anda-rosto.webp';
import andaRabo from '../assets/dog/dog-anda-rabo.webp';
import andaPernaF from '../assets/dog/dog-anda-pernaF.webp';
import andaPernaT from '../assets/dog/dog-anda-pernaT.webp';
import { SPRITES } from './dogSprites';
import { POSE_VEC, type PoseLayer } from './dogPoseVec';
import { DOG_DEFAULT, DOG_INK, DogShade, FabricFilter, FurFilter, PetMotion, dogColors, shadeHex } from './Hamster';
import { Accessory, Clothes, CostumeBack, CostumeFront, Glasses, Hat, NECK_ITEMS, costumeOf, garmentColor, garmentShape, sleeveOf } from './Wear';
import { furById } from '../data/fur';
import { itemById } from '../data/items';
import type { Outfit } from '../types';
import { NOVO_PESCOCO, NovaCapuz, NovaCorpo, NovaGlassesSide, NovaRabo, costumeLook, novaOf, novaSleeve, pantsOf } from './novo/roupas';


// rosto sentado separado: bochechas, focinho e boca ficam parados; os olhos (2º e 3º traço do 'ink') se mexem sozinhos
const SIT_INK = POSE_VEC.senta.rosto.find((l) => l.c === 'ink')!.d.split(' M');
const SIT_FACE: PoseLayer[] = [...POSE_VEC.senta.rosto.filter((l) => l.c !== 'ink'), { c: 'ink', d: SIT_INK[0] }];
/** Capuz visto de frente, no quadro do rosto: a borda da cabeça com a abertura oval onde o rostinho aparece. */
const HOOD_RING =
  'M100 28 C140 28 164 48 164 76 C164 104 140 124 100 124 C60 124 36 104 36 76 C36 48 60 28 100 28 Z M100 58 C125 58 143 68 143 88 C143 106 125 117 100 117 C75 117 57 106 57 88 C57 68 75 58 100 58 Z';
/** Capuz andando (cabeça de perfil, no quadro do desenho andando): cobre a cabeça e deixa o rostinho de fora. */
const HOOD_SIDE =
  'M64 3 C100 3 124 26 124 54 C124 82 102 100 66 100 C30 100 4 84 4 56 C4 26 30 3 64 3 Z M40 44 C60 44 76 54 76 68 C76 82 60 90 40 90 C20 90 6 82 6 68 C6 54 20 44 40 44 Z';
const SIT_EYES: PoseLayer[] = [{ c: 'ink', d: SIT_INK.slice(1).map((p) => 'M' + p).join(' ') }];

export type DogPoseKind = 'dorme' | 'senta' | 'anda';

/**
 * Quadro do rostinho em cada pose (o mesmo quadro que o Lumbi em pé usa para chapéu, óculos e capuz: olhos em
 * 100 ± 25 na altura 80). Medido nos olhos de cada desenho: sentado olha de frente; dormindo a cabeça deita um
 * pouco para o lado; andando a cabeça está de perfil (só o chapéu acompanha, sem óculos).
 */
const FACE_FRAME: Record<DogPoseKind, string> = {
  senta: 'translate(93.3 59.6) rotate(-2) scale(1.12) translate(-100 -80)',
  dorme: 'translate(76.3 72.3) rotate(-15) scale(0.96) translate(-100 -80)',
  anda: 'translate(52 64) rotate(-4) scale(1.02) translate(-100 -80)',
};
/**
 * Quadro do alto da cabeça (chapéus e tiras das fantasias). Sentado e dormindo é o mesmo do rosto; andando a
 * cabeça está de perfil e o alto dela fica mais para trás do rosto (em cima, entre o focinho e a orelha), então
 * o chapéu vai para lá e fica de lado, junto com a cabeça.
 */
const HAT_FRAME: Record<DogPoseKind, string> = {
  senta: FACE_FRAME.senta,
  dorme: FACE_FRAME.dorme,
  anda: 'translate(64 6) rotate(-6) scale(1.08 1.02) translate(-100 -36)',
};
/** Pescoço andando: as peças de pescoço (feitas de frente) vistas de lado, no pescoço do desenho andando. */
const NECK_WALK = 'translate(60 100) scale(0.62 0.9) translate(-100 -108)';
/** Cabeça no quadro do rosto (igual ao Lumbi em pé). */
const HEAD_GEO = { top: 36, w: 50, h: 150, eyeY: 80 };
/** Pescoço sentado: colares, cachecóis e gravatas no quadro do corpo de pé, levados para o corpo sentado. */
const NECK_SIT = 'translate(-6.5 6) scale(0.94)';

type Box = { x: number; y: number; w: number; h: number };
const im = (href: string, b: Box, filter?: string, style?: CSSProperties) => <image href={href} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" filter={filter} style={style} />;
const pivot = (p: readonly number[]): CSSProperties => ({
  transformOrigin: `${p[0]}px ${p[1]}px`,
  transformBox: 'view-box',
});
/** Onde a estampa da roupa fica em cada pose (desloca o desenho da frente para o corpo da pose). */
const PRINT: Record<DogPoseKind, { dx: number; top: number }> = {
  dorme: { dx: 19, top: -36 },
  senta: { dx: -4, top: 2 },
  anda: { dx: -25, top: 2 },
};

/**
 * A roupa vista de lado (andando): nada de gola, botões ou bolso da frente. Só a gola de trás no
 * pescoço, a barra na cintura e, quando a roupa tem estampa, alguns desenhos espalhados pelo lado.
 */
function SideDetails({ base, c1, c2, seam }: { base: string; c1?: string; c2?: string; seam: string }) {
  const light = c2 ?? '#FFFFFF';
  const ducks = base.includes('patos');
  const stars = base === 'pijama';
  const stripes = ['futebol', 'listr', 'marinheiro', 'abelha', 'tigre', 'zebra'].some((k) => base.includes(k));
  return (
    <g>
      {c1 && <rect x="0" y="0" width="165" height="190" fill={c1} />}
      {stripes && [112, 126, 140].map((y) => <rect key={y} x="0" y={y} width="165" height="5" fill={light} opacity="0.85" />)}
      {ducks &&
        [[70, 120], [94, 136], [66, 140]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <ellipse cx="0" cy="2" rx="6" ry="4.2" fill="#FFD34D" />
            <circle cx="4" cy="-3" r="3.2" fill="#FFD34D" />
            <path d="M7 -3 l3 1 l-3 1z" fill="#F08A3A" />
          </g>
        ))}
      {stars &&
        [[70, 118], [94, 132], [64, 138], [98, 112]].map(([x, y], i) => (
          <path key={i} transform={`translate(${x} ${y}) scale(0.9)`} d="M0 -5 L1.5 -1.5 L5 -1.5 L2.2 1 L3.2 4.6 L0 2.6 L-3.2 4.6 L-2.2 1 L-5 -1.5 L-1.5 -1.5Z" fill="#FFE27A" />
        ))}
      {/* gola de trás e barra da cintura */}
      <path d="M44 100 Q58 108 78 102" fill="none" stroke={light} strokeWidth="5" strokeLinecap="round" opacity="0.9" />
      <rect x="0" y="143" width="165" height="8" fill={seam} opacity="0.55" />
    </g>
  );
}

export function DogPose({
  kind,
  fur: furId,
  outfit,
  width = 160,
  still = false,
  wet,
  label,
  flip,
  bag,
  carry,
  fast,
}: {
  kind: DogPoseKind;
  fur: string;
  outfit?: Outfit;
  width?: number;
  still?: boolean;
  wet?: boolean;
  label?: string;
  /** Virado para a direita (o desenho original olha para a esquerda). */
  flip?: boolean;
  /** Mochilinha nas costas (passeio e viagem). */
  bag?: boolean;
  /** Graveto na boca (buscando). */
  carry?: boolean;
  /** Correndo (passos mais rápidos). */
  fast?: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const S = SPRITES[kind];
  const colors = dogColors(furById(furId));
  const furF = colors ? `url(#f${uid})` : undefined;
  const wetStyle: CSSProperties | undefined = wet ? { filter: 'saturate(0.88) brightness(0.94)' } : undefined;
  const roupa = outfit?.roupa ?? null;
  // roupa da coleção nova (feita do zero): NovaCorpo veste o corpo desta pose; as antigas continuam como eram
  const nova = novaOf(roupa);
  const novaCl = costumeLook(nova);
  const novaManga = novaSleeve(nova);
  const costume = nova ? null : costumeOf(roupa);
  const shape = costume || nova ? null : garmentShape(roupa);
  const garment = nova ? null : costume ? costume.c1 : shape ? garmentColor(roupa) : (sleeveOf(roupa) ?? (roupa ? (itemById(roupa)?.c1 ?? null) : null));
  /** Calça/bermuda nas perninhas andando: a cor da calça por cima da perna, só onde a perna é desenhada. */
  const pantsC = nova && !novaCl && nova.def.bottom && nova.def.bottom !== 'saia' ? pantsOf(nova) : null;
  const legPants = (href: string, b: Box, id: string) =>
    pantsC || novaCl ? (
      <g>
        <mask id={id} maskUnits="userSpaceOnUse" x={b.x} y={b.y} width={b.w} height={b.h} style={{ maskType: 'alpha' }}>
          <image href={href} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" />
        </mask>
        <rect x={b.x} y={b.y} width={b.w} height={Math.max(0, (novaCl ? 176 : nova?.def.bottom === 'bermuda' ? 166 : 177) - b.y)} fill={novaCl ? novaCl.body : pantsC!} mask={`url(#${id})`} />
      </g>
    ) : null;
  const seam = garment ? shadeHex(garment, 0.16) : null;
  const height = (width * S.h) / S.w;
  const print = PRINT[kind];
  const motion = useContext(PetMotion);
  const anim = !still && motion;

  const tail = kind === 'senta' ? { href: '', box: SPRITES.senta.rabo, piv: [150, 150] } : kind === 'anda' ? { href: andaRabo, box: SPRITES.anda.rabo, piv: SPRITES.anda.pivRabo } : null;
  // cores do desenho vetorial (a pelagem escolhida muda o corpo, a sombra e as orelhas). Como o Lumbi de pé,
  // sem contorno forte: onde o desenho tinha linha fica só a sombra macia do pelo, e as bordas ganham volume.
  const dc = colors ?? DOG_DEFAULT;
  const col: Record<PoseLayer['c'], string> = {
    line: dc.rim ?? dc.line,
    body: dc.body,
    ear: dc.ear,
    ink: dc.dark ? '#17110F' : DOG_INK,
    cheek: '#FDB08E',
    white: '#FFFFFF',
  };
  const vec = (L: readonly PoseLayer[], style?: CSSProperties) => (
    <g style={style}>
      {L.map((l, i) =>
        l.c === 'line' ? (
          // sem contorno por fora: a silhueta vira pelo (com o volume macio) e a linha só fica nos vãos de
          // dentro (entre as patinhas), um pouco encolhida para não aparecer na borda
          <g key={i}>
            <path d={l.d} fill={col.body} fillRule="evenodd" filter={`url(#v${uid}b)`} />
            <path d={l.d} fill={col.line} fillRule="evenodd" filter={`url(#er${uid})`} />
          </g>
        ) : (
          <path key={i} d={l.d} fill={col[l.c]} fillRule="evenodd" filter={l.c === 'ear' ? `url(#v${uid}e)` : undefined} />
        ),
      )}
    </g>
  );

  /** Capuz (fantasia ou capuz de dino): orelhinhas/espinhos da fantasia atrás, o capuz em volta do rosto e, sentado
   *  e dormindo, as orelhas dele saindo pelos lados por cima do capuz. */
  const hoodOf = (id: string, c: string) =>
    kind === 'anda' ? (
      <g>
        <g transform={FACE_FRAME.anda}>
          <CostumeBack id={id} geo={{ ...HEAD_GEO, top: 33, w: 60 }} />
        </g>
        <path d={HOOD_SIDE} fill={c} fillRule="evenodd" />
        <path d={HOOD_SIDE} fill="none" stroke={shadeHex(c, 0.18)} strokeWidth="2.6" />
      </g>
    ) : (
      <g>
        <g transform={FACE_FRAME[kind]}>
          <CostumeBack id={id} geo={{ ...HEAD_GEO, top: 33, w: 60 }} />
          <path d={HOOD_RING} fill={c} fillRule="evenodd" />
          <path d={HOOD_RING} fill="none" stroke={shadeHex(c, 0.18)} strokeWidth="2.6" />
          <CostumeFront id={id} geo={HEAD_GEO} />
        </g>
        {vec(POSE_VEC[kind].base.filter((l) => l.c === 'ear'), wetStyle)}
      </g>
    );

  return (
    <svg viewBox={`0 0 ${S.w} ${S.h}`} width={width} height={height} role="img" aria-label={label ?? 'Mascote'} className="block overflow-visible">
      <defs>
        {colors && <FurFilter id={`f${uid}`} c={colors} />}
        {kind !== 'anda' && <DogShade id={`v${uid}`} c={dc} />}
        <filter id={`er${uid}`} x="-5%" y="-5%" width="110%" height="110%">
          <feMorphology operator="erode" radius="3.4" />
        </filter>
        <clipPath id={`cl${uid}`}>
          <path d={S.clothes} />
        </clipPath>
        {/* a roupa acaba na cintura (sentado e andando, as perninhas ficam de fora) */}
        <clipPath id={`hm${uid}`}>
          <path d={kind === 'senta' ? `M0 0 H${S.w} V130 Q${S.w / 2} 141 0 130 Z` : kind === 'anda' ? `M0 0 H${S.w} V150 L0 150 Z` : `M0 0 H${S.w} V${S.h} H0 Z`} />
        </clipPath>
        {kind === 'anda' && (
          <clipPath id={`mg${uid}`}>
            <path d={SPRITES.anda.manga} />
          </clipPath>
        )}
        <FabricFilter id={`t${uid}`} />
      </defs>
      {/* virado: espelha por dentro do desenho (sem o volume de tecido, que escurece quando espelhado) */}
      <g transform={flip ? `translate(${S.w} 0) scale(-1 1)` : undefined}>
        {anim && kind === 'anda' && (
          <g className="dogp-dust" aria-hidden="true">
            <circle cx={S.w * 0.18} cy={S.h - 8} r="7" fill="rgba(255,255,255,0.85)" />
            <circle cx={S.w * 0.1} cy={S.h - 12} r="5" fill="rgba(255,255,255,0.75)" />
          </g>
        )}
        {/* sombra no chão só andando (sentado e dormindo ele fica sem sombra embaixo) */}
        {kind === 'anda' && <ellipse className={anim ? (fast ? 'dogp-shadow is-fast' : 'dogp-shadow') : undefined} style={{ transformOrigin: `${S.w * 0.5}px ${S.h - 4}px` }} cx={S.w * 0.5} cy={S.h - 4} rx={S.w * 0.34} ry="4.6" fill="rgba(60,30,40,0.13)" />}
        <g
          className={anim ? (kind === 'anda' ? (fast ? 'dogp-bob is-fast' : 'dogp-bob') : kind === 'dorme' ? 'hami-sleep' : 'hami-breathe') : undefined}
          style={{ transformOrigin: `${S.w / 2}px ${S.h}px` }}
        >
          {tail && (
            <g className={anim ? (kind === 'anda' ? 'dog-wag-fast' : 'dog-wag') : undefined} style={pivot(tail.piv)}>
              {kind === 'senta' ? vec(POSE_VEC.senta.rabo ?? [], wetStyle) : im(tail.href, tail.box, furF, wetStyle)}
              {nova && novaCl?.tail && <NovaRabo n={nova} pose={kind} />}
            </g>
          )}
          {kind === 'dorme' && nova && novaCl?.tail && <NovaRabo n={nova} pose="dorme" />}
          {kind === 'anda' && (
            <g className={anim ? 'dogp-leg-back' : undefined} style={pivot(SPRITES.anda.pivT)}>
              {im(andaPernaT, SPRITES.anda.pernaT, furF, wetStyle)}
              {legPants(andaPernaT, SPRITES.anda.pernaT, `lt${uid}`)}
            </g>
          )}
          {kind === 'anda' ? im(anda, S.base, furF, wetStyle) : vec(POSE_VEC[kind].base, wetStyle)}
          {nova && (
            <g clipPath={`url(#cl${uid})`}>
              <NovaCorpo n={nova} pose={kind} w={S.w} h={S.h} uid={uid} />
            </g>
          )}
          {garment && (
            <g clipPath={costume ? undefined : `url(#hm${uid})`}>
              <g clipPath={`url(#cl${uid})`} filter={flip ? undefined : `url(#t${uid})`}>
                <rect x="0" y="0" width={S.w} height={S.h} fill={garment} />
                {(kind === 'anda' || kind === 'dorme') && !costume ? (
                  <SideDetails base={itemById(roupa)?.base ?? roupa ?? ''} c1={itemById(roupa)?.c1} c2={itemById(roupa)?.c2} seam={seam ?? garment} />
                ) : (
                  <g transform={`translate(${print.dx} 0)`}>
                    <Clothes id={roupa} geo={{ top: print.top, w: 48, h: 163, eyeY: 62 }} />
                  </g>
                )}
              </g>
              <g clipPath={`url(#cl${uid})`}>
                <path d={S.clothes} fill="none" stroke={seam ?? garment} strokeWidth="4.4" />
                {!costume && kind === 'senta' && <path d={`M0 130 Q${S.w / 2} 141 ${S.w} 130`} fill="none" stroke={seam ?? garment} strokeWidth="2.6" />}
              </g>
            </g>
          )}
          {kind === 'anda' && bag && (
            <g>
              {/* mochilinha nas costas, com alça no ombro */}
              <path d="M92 104 C86 116 82 128 80 140" stroke="#C0563C" strokeWidth="4.4" strokeLinecap="round" fill="none" />
              <g transform="rotate(-8 124 122)">
                <rect x="106" y="98" width="36" height="46" rx="11" fill="#F07B5A" stroke="#C0563C" strokeWidth="2.4" />
                <path d="M106 112 Q124 104 142 112 V104 Q142 98 136 98 H112 Q106 98 106 104 Z" fill="#E0613F" />
                <rect x="113" y="120" width="22" height="16" rx="5" fill="#FFB49A" stroke="#C0563C" strokeWidth="1.8" />
                <circle cx="124" cy="112" r="2.4" fill="#FFD34D" />
              </g>
            </g>
          )}
          {kind === 'anda' && novaManga && (
            <g clipPath={`url(#mg${uid})`}>
              <rect x="0" y="80" width="80" height="70" fill={novaManga} />
              <path d="M20 128 Q28 140 40 138" fill="none" stroke={shadeHex(novaManga, 0.16)} strokeWidth="5" />
            </g>
          )}
          {kind === 'anda' && garment && (costume || !['regata', 'avental', 'jardineira', 'tutu', 'capa', 'babado'].includes(itemById(roupa)?.base ?? '')) && (
            <g clipPath={`url(#mg${uid})`}>
              <rect x="0" y="80" width="80" height="70" fill={garment} filter={flip ? undefined : `url(#t${uid})`} />
              <path d={SPRITES.anda.manga} fill="none" stroke={seam ?? garment} strokeWidth="4" />
            </g>
          )}
          {kind === 'anda' && (
            <g className={anim ? 'dogp-leg-front' : undefined} style={pivot(SPRITES.anda.pivF)}>
              {im(andaPernaF, SPRITES.anda.pernaF, furF, wetStyle)}
              {legPants(andaPernaF, SPRITES.anda.pernaF, `lf${uid}`)}
            </g>
          )}
          {kind === 'anda' && anim ? (
            // o rosto acompanha o passo com um balancinho (atrasado do corpo, como cabeça de verdade)
            <g className="dogp-head" style={{ transformOrigin: `${S.w * 0.62}px ${S.h * 0.55}px`, transformBox: 'view-box' }}>
              {im(andaRosto, S.face)}
            </g>
          ) : kind === 'senta' && anim ? (
            // sentado: o rosto fica de frente; só os olhinhos passeiam (olhar para os lados) e piscam de verdade
            <g className="dogp-face">
              {vec(SIT_FACE)}
              <g className="dogp-eyes">{vec(SIT_EYES)}</g>
              <g className="dogp-lids" aria-hidden="true">
                {[
                  [65.7, 60],
                  [121.3, 58.8],
                ].map(([x, y]) => (
                  <g key={x}>
                    <ellipse cx={x} cy={y} rx="9.4" ry="12" fill={col.body} />
                    <path d={`M${x - 6.4} ${y + 0.5} Q${x} ${y + 5.6} ${x + 6.4} ${y + 0.5}`} stroke="#5A3524" strokeWidth="3.2" fill="none" strokeLinecap="round" />
                  </g>
                ))}
              </g>
            </g>
          ) : (
            kind === 'anda' ? im(andaRosto, S.face) : vec(POSE_VEC[kind].rosto)
          )}
          {/* fantasia de corpo inteiro: capuz em volta do rostinho, como em pé */}
          {costume && hoodOf(roupa!, costume.c1)}
          {nova && novaCl && <g transform={HAT_FRAME[kind]}><NovaCapuz n={nova} /></g>}
          {/* colar, cachecol e gravata no pescoço (sentado) */}
          {kind === 'senta' && outfit?.acessorio && NECK_ITEMS.has(itemById(outfit.acessorio)?.base ?? outfit.acessorio) && (
            <g transform={`${NECK_SIT}${(itemById(outfit.acessorio)?.base ?? '').startsWith('n-') ? ' translate(0 2)' : ''}`}>
              <Accessory id={outfit.acessorio} geo={{ top: 93.5, h: 64, w: 44, eyeY: 62 }} paw="none" head={{ cx: 99, cy: 62, rx: 50, ry: 43 }} />
            </g>
          )}
          {outfit?.chapeu === 'capuz-dino' && !costume && hoodOf('macacao-dino', '#8FC46A')}
          {/* óculos e chapéu acompanham a cabeça em toda pose */}
          {(outfit?.chapeu || outfit?.oculos) && (
            <>
              <g transform={FACE_FRAME[kind]}>{kind !== 'anda' && <Glasses id={outfit?.oculos ?? null} eyeY={80} ex={25} />}</g>
              {kind === 'anda' && <NovaGlassesSide id={outfit?.oculos ?? null} />}
              <g transform={(itemById(outfit?.chapeu)?.base ?? '').startsWith('n-') ? HAT_FRAME[kind] : FACE_FRAME[kind]}>
                {outfit?.chapeu !== 'capuz-dino' && <Hat id={outfit?.chapeu ?? null} geo={HEAD_GEO} />}
              </g>
            </>
          )}
          {kind === 'anda' && outfit?.acessorio && NOVO_PESCOCO.has(itemById(outfit.acessorio)?.base ?? '') && (
            <g transform={NECK_WALK}>
              <Accessory id={outfit.acessorio} geo={{ top: 93.5, h: 64, w: 44, eyeY: 62 }} paw="none" />
            </g>
          )}
          {kind === 'anda' && carry && (
            <g transform="translate(-22 66) rotate(-6)">
              <path d="M4 15 C18 12 34 13 50 9 C56 8 62 7 66 6" stroke="#8B5A35" strokeWidth="6" strokeLinecap="round" fill="none" />
              <path d="M4 15 C18 12 34 13 50 9" stroke="#A9713F" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              <path d="M50 9 C52 2 60 1 62 4 C58 8 54 9 50 9 Z" fill="#7CC765" />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}
