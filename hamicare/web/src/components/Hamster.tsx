// O mascote: o cachorrinho creme de orelhas caramelo, liso e sem contorno. As formas estão em boneco/forma.ts e o
// movimento (molas, gestos) em boneco/motor.ts; aqui o desenho é montado: corpo, rostinho, roupas e acessórios.
import {
  createContext,
  useContext,
  useId,
  useRef,
  type CSSProperties,
} from "react";
import { furById, type Fur } from "../data/fur";
import { itemById } from "../data/items";
import {
  NECK_ITEMS,
  Accessory,
  AccessoryBack,
  Cape,
  Clothes,
  CostumeBack,
  CostumeFront,
  costumeOf,
  EffectBack,
  EffectFront,
  Glasses,
  Hat,
} from "./Wear";
import type { Outfit, PetMood } from "../types";
import { NovaCapuz, NovaCorpo, NovaRabo, costumeLook, novaOf, novaSleeve } from "./novo/roupas";
import { PecaAtras, PecaCorpo, PecaManga, PecaPernas, pecaOf, pecaPerna, tapaShort } from "./novo/atelier";
import { ShortCorpo, ShortPernas, shortOf } from "./novo/shorts";
import { CalcadoSentado, Calcados, calcadoOf } from "./novo/calcados";
import { NaMao, naMaoOf } from "./novo/namao";
import { CABECA, CABECA_NO_CORPO, CORPO, PERNA_D, PERNA_E, PE_D, PE_E } from "./boneco/forma";
import { REPOUSO, LEVANDO, alvo, type Gesto, type Quadro } from "./boneco/motor";
import { DESENHO, useMotor } from "./boneco/useMotor";
import type { Condition, HamiProp } from "../lib/hamiDay";

/** Tinta do rostinho (olhos, focinho e boca), tirada do desenho. */
export const DOG_INK = "#523328";
const INK_BASE = DOG_INK;
const BLUSH = "#FDB08E";

/** Escurece uma cor #rrggbb (para punhos, bainhas e dobras). */
export function shadeHex(hex: string, t: number) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const c = (sh: number) =>
    Math.round(((n >> sh) & 255) * (1 - t))
      .toString(16)
      .padStart(2, "0");
  return `#${c(16)}${c(8)}${c(0)}`;
}
function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mix(a: string, b: string, t: number) {
  const A = rgb(a);
  const B = rgb(b);
  return `#${A.map((v, i) =>
    Math.round(v + (B[i] - v) * t)
      .toString(16)
      .padStart(2, "0"),
  ).join("")}`;
}

/** Tamanho do mascote da pessoa (cresce com os dias de cuidado). O App informa; o padrão é o tamanho máximo. */
export const GrowthContext = createContext(1);
/** O Lumbi só se mexe na tela principal e no Bem-estar; no resto do app ele fica parado (true = pode animar). */
export const PetMotion = createContext(false);
/** Vitrine "só a peça": desenha a roupa, o chapéu ou o óculos sem o Lumbi (corpo, cabeça e rostinho somem). */
export const GhostPet = createContext(false);
export const NO_OUTFIT: Outfit = {
  chapeu: null,
  oculos: null,
  roupa: null,
  acessorio: null,
};

export type DogPose =
  | "tchau"
  | "festa"
  | "pular"
  | "rolar"
  | "comer"
  | "segurar"
  | "lua"
  /** Sentado meditando: patinhas descansando na barriga, respiração lenta. */
  | "meditar"
  /** Sentadinho, com as solinhas dos pés para a frente. */
  | "sentar";

export interface HamsterProps {
  fur: string;
  grams?: number;
  phase?: number;
  mood?: PetMood;
  outfit?: Outfit;
  size?: number;
  idle?: boolean;
  label?: string;
  /** Mascote de outra pessoa (feed, visitas): sempre no tamanho adulto. */
  neutral?: boolean;
  /** Molhado no banho: pelo escurece e pinga. */
  wet?: boolean;
  /** Brilhando depois de escovar ou do banho. */
  shine?: boolean;
  /** Tamanho (0,5 = filhote, 1 = adulto). Sem valor, usa o tamanho atual do mascote da pessoa. */
  growth?: number;
  /** Gesto: 'tchau' acena; 'festa' bate os bracinhos; 'pular' dá pulinhos; 'rolar' deita de lado e se mexe;
   *  'comer' mastiga; 'segurar' junta as patinhas na frente. */
  pose?: DogPose;
  /** Gesto de agora (tem preferência sobre a pose). */
  gesto?: Gesto;
  /** Situação do dia (frio, calor, gripado…): muda o rostinho e põe suor, sujeira, nariz vermelho etc. */
  cond?: Condition;
  /** Mostrar o rostinho da situação (desligado enquanto ele reage a um toque). */
  condFace?: boolean;
  /** O que ele segura na atividade (livro, fones, desenho, halteres, varinha de bolhas). */
  prop?: HamiProp;
}

// ---------- Geometria (quadro 0–200; pezinhos em y=192; o molde do corpo está em boneco/forma.ts) ----------
/** Olhos no quadro do rostinho. */
const EYE = { l: 69.2, r: 126.2, y: 63.4, rx: 6.7, ry: 9.2 };
const FACE_CX = 97.7;
/** Quadro do rosto para chapéus, óculos, fones e capuz: olhos em 100 ± 25 na altura 80. */
const FACE = {
  cx: FACE_CX,
  cy: 62.6,
  k: (EYE.r - EYE.l) / 50,
  eyeY: 80,
  ex: 25,
};
const FACE_T = `translate(${FACE.cx} ${FACE.cy}) scale(${FACE.k}) translate(-100 ${-FACE.eyeY})`;
/** Cabeça (no quadro do rosto) para chapéus e orelhas de fantasia. */
const HEAD_GEO = { top: 36, w: 50, h: 150, eyeY: 80 };
/** Corpo (no quadro normal) para estampas das roupas, capas e efeitos: a gola fica logo abaixo do queixo. */
const BODY_GEO = { top: 10, w: 48, h: 163, eyeY: 62 };
const HEAD = { cx: FACE_CX, cy: 58, rx: 55, top: 12 };
const CHEEKS = [
  { cx: 56.6, cy: 78, rx: 11.4, ry: 9.6 },
  { cx: 138.8, cy: 78, rx: 11.4, ry: 9.6 },
];
/** Patinha direita parada, para as coisinhas de segurar. */
const PAW = { l: [54, 146] as const, r: [146, 146] as const };

/** Perninhas cruzadas (meditando), lisas como o resto do corpo. */
function LotusLegs({ c, pano }: { c: string; pano?: string | null }) {
  const leg = (d: string, cor: string) => <path d={d} fill="none" stroke={cor} strokeWidth="19" strokeLinecap="round" />;
  return (
    <g>
      {leg("M65 171Q88 182 116 174", pano ?? c)}
      {leg("M135 171Q112 182 84 174", shadeHex(pano ?? c, 0.05))}
      {pano && leg("M86 174.6L84 174", c)}
    </g>
  );
}
/** Sentado: a solinha do pé aparece, com as almofadinhas. */
function Pezinho({ p, c }: { p: typeof PE_E; c: string }) {
  return (
    <g>
      <ellipse {...p} fill={c} />
      <g fill={BLUSH} opacity="0.85">
        <ellipse cx={p.cx} cy={p.cy + 3} rx="6" ry="4.2" />
        <circle cx={p.cx - 7.6} cy={p.cy - 3.2} r="2.2" />
        <circle cx={p.cx} cy={p.cy - 5.6} r="2.3" />
        <circle cx={p.cx + 7.6} cy={p.cy - 3.2} r="2.2" />
      </g>
    </g>
  );
}

// ---------- Pelagens ----------
/** Cores do cachorro em cada pelagem: corpo, sombra do pelo, orelhas/rabo, tracinhos das patas e manchas. */
export interface DogColors {
  body: string;
  /** Tracinho das patinhas e dos pés (e o contorno das poses antigas). */
  line: string;
  ear: string;
  /** Sombra macia nas bordas do corpo e das orelhas (dá o volume). */
  rim?: string;
  earRim?: string;
  patch?: string;
  belly?: string;
  /** Pelagem escura: o rostinho ganha brilho e contorno claro para aparecer. */
  dark?: boolean;
}
const lum = (hex: string) => {
  const [r, g, b] = rgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};
export function colorsOf(fur: Fur): DogColors {
  const dark = lum(fur.body) < 0.4;
  return {
    body: fur.body,
    rim: fur.shade,
    ear: fur.ear,
    earRim: shadeHex(fur.ear, 0.24),
    line: dark ? mix(fur.body, "#FFFFFF", 0.3) : shadeHex(mix(fur.ear, fur.shade, 0.3), 0.06),
    patch: fur.patch,
    belly: fur.belly,
    dark,
  };
}
/** Cores de cada pelagem. A 'caramelo' (a creme de orelhas caramelo) é o desenho original: devolve null. */
export function dogColors(fur: Fur): DogColors | null {
  if (fur.id === "caramelo") return null;
  return colorsOf(fur);
}

/** Filtro que repinta o desenho pela luz de cada pixel: o creme vira a cor do corpo, o contorno vira o tom
 *  do contorno e o caramelo das orelhas vira a cor das orelhas (as sombras e bordas acompanham). */
export function FurFilter({
  id,
  c,
}: {
  id: string;
  c: { body: string; line: string; ear: string };
}) {
  const knots: [number, string][] = [
    [0, shadeHex(c.ear, 0.6)],
    [0.53, c.ear],
    [0.64, mix(c.ear, c.line, 0.55)],
    [0.744, c.line],
    [0.936, c.body],
    [1, mix(c.body, "#FFFFFF", 0.35)],
  ];
  const N = 26;
  const at = (L: number) => {
    let i = 0;
    while (i < knots.length - 2 && L > knots[i + 1][0]) i++;
    const [a, ca] = knots[i];
    const [b, cb] = knots[i + 1];
    const t = Math.max(0, Math.min(1, (L - a) / (b - a)));
    return rgb(mix(ca, cb, t));
  };
  const vals = Array.from({ length: N }, (_, i) => at(i / (N - 1)));
  const tv = (ch: number) =>
    vals.map((v) => (v[ch] / 255).toFixed(3)).join(" ");
  return (
    <filter id={id} colorInterpolationFilters="sRGB">
      <feColorMatrix
        type="matrix"
        values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0"
      />
      <feComponentTransfer>
        <feFuncR type="table" tableValues={tv(0)} />
        <feFuncG type="table" tableValues={tv(1)} />
        <feFuncB type="table" tableValues={tv(2)} />
      </feComponentTransfer>
    </filter>
  );
}

/** Cores do desenho original (pelagem caramelo). */
export const DOG_DEFAULT: DogColors = colorsOf(furById("caramelo"));

/** O volume do pelo (como um bichinho de pelúcia): sombra macia nas bordas de baixo e da direita de cada parte
 *  e um brilho leve em cima à esquerda, de onde vem a luz. Um filtro para o pelo e outro para as orelhas. */
export function DogShade({ id, c }: { id: string; c: DogColors }) {
  const f = (fid: string, rim: string, glow: number) => (
    <filter id={fid} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="b" />
      <feOffset in="b" dx="-1.6" dy="-2.2" result="bo" />
      <feComposite in="SourceAlpha" in2="bo" operator="arithmetic" k2="1" k3="-1" result="rim" />
      <feFlood floodColor={rim} />
      <feComposite in2="rim" operator="in" result="rc" />
      <feGaussianBlur in="SourceAlpha" stdDeviation="4" result="b2" />
      <feOffset in="b2" dx="2.4" dy="3" result="bo2" />
      <feComposite in="SourceAlpha" in2="bo2" operator="arithmetic" k2={glow} k3={-glow} result="hi" />
      <feFlood floodColor="#FFFFFF" floodOpacity="0.6" />
      <feComposite in2="hi" operator="in" result="hc" />
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="rc" />
        <feMergeNode in="hc" />
      </feMerge>
    </filter>
  );
  return (
    <>
      {f(`${id}b`, c.rim ?? shadeHex(c.body, 0.1), c.dark ? 0.25 : 0.5)}
      {f(`${id}e`, c.earRim ?? shadeHex(c.ear, 0.24), c.dark ? 0.08 : 0.12)}
    </>
  );
}

const PARADO = alvo(null, 0.35, REPOUSO, true);
const HEADS = { orelhaE: DESENHO.oe(PARADO), orelhaD: DESENHO.od(PARADO) };

/** Só a cabecinha do Lumbi (orelhas, rosto e bochechas) na pelagem escolhida, para ícones e botões.
 *  `silhouette` desenha só o contorno das partes (para o adesivo branco por trás do ícone). */
export function LumbiHeadArt({ fur, mood = "feliz", silhouette }: { fur?: string; mood?: PetMood; silhouette?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const f = furById(fur ?? "caramelo");
  const c = colorsOf(f);
  if (silhouette)
    return (
      <g className="lh-sil">
        <path d={HEADS.orelhaE} />
        <path d={CABECA} />
        <path d={HEADS.orelhaD} />
      </g>
    );
  return (
    <g>
      <clipPath id={`hd${uid}`}>
        <path d={CABECA} />
      </clipPath>
      <path d={CABECA} fill={c.body} />
      <g clipPath={`url(#hd${uid})`}>
        <HeadPattern fur={f} />
        <DogFace mood={mood} young={0} light={!!c.dark} muzzle={f.pattern === "peito" ? f.patch : undefined} />
      </g>
      <path d={HEADS.orelhaE} fill={c.ear} />
      <path d={HEADS.orelhaD} fill={c.ear} />
    </g>
  );
}
/** Quadro (viewBox) que enquadra a cabecinha, com as orelhas. */
export const LUMBI_HEAD_BOX = "11.5 -28 177 177";
export function LumbiHead({ fur, mood, size = 32 }: { fur?: string; mood?: PetMood; size?: number }) {
  return (
    <svg className="lumbi-head" viewBox={LUMBI_HEAD_BOX} width={size} height={size} aria-hidden="true" style={{ overflow: "visible" }}>
      <LumbiHeadArt fur={fur} mood={mood} />
    </svg>
  );
}

type CabecaProps = {
  C: DogColors; fur: Fur; outfit: Outfit; uid: string; q: Quadro; mood: PetMood; young?: number; ghost?: boolean; wet?: boolean; sick?: boolean;
  cond?: Condition; faceCond?: Condition; prop?: HamiProp; costume: ReturnType<typeof costumeOf>; nova: ReturnType<typeof novaOf>;
};
/** A cabeça inteira: rostinho, orelhas, capuz da fantasia, chapéu, óculos e fones. É a mesma em pé, sentado e deitado. */
export function Cabeca({ C, fur, outfit, uid, q, mood, young = 0, ghost, wet, sick, cond, faceCond, prop, costume, nova }: CabecaProps) {
  const wetStyle: CSSProperties | undefined = wet ? { filter: "saturate(0.88) brightness(0.94)" } : undefined;
  const headCostume = costume ?? (outfit.chapeu === "capuz-dino" ? costumeOf("macacao-dino") : null);
  const headCostumeId = nova ? null : costume ? outfit.roupa : "macacao-dino";
  const novaCl = costumeLook(nova);
  return (
    <g>
      <clipPath id={`hd${uid}`}>
        <path d={CABECA} />
      </clipPath>
      {!ghost && <path d={CABECA} fill={C.body} style={wetStyle} />}
      {!ghost && (
        <g clipPath={`url(#hd${uid})`}>
          <HeadPattern fur={fur} />
          {wet && <path d={CABECA} fill="#5B8FD6" opacity="0.07" />}
          {/* o rosto desliza mais que a cabeça: dá a sensação de cabeça redonda */}
          <g data-m="rosto" transform={DESENHO.rosto(q)}>
            <DogFace mood={mood} cond={faceCond} young={young} light={!!C.dark} muzzle={fur.pattern === "peito" ? fur.patch : undefined} />
          </g>
        </g>
      )}
      {!headCostume && !ghost && (
        <g fill={C.ear} style={wetStyle}>
          <path data-m="oe" d={DESENHO.oe(q)} />
          <path data-m="od" d={DESENHO.od(q)} />
        </g>
      )}
      {sick && <SickProps />}
      {headCostume && (
        <g>
          <path d={CABECA} fill={headCostume.c1} stroke={headCostume.c1} strokeWidth="2" />
          {!nova && <g transform={FACE_T}><CostumeBack id={headCostumeId} geo={{ ...HEAD_GEO, top: 33, w: 60 }} /></g>}
          {/* abertura do capuz: o rostinho aparece */}
          <clipPath id={`fh${uid}`}>
            <ellipse cx={FACE_CX} cy="70" rx="46" ry="29" />
          </clipPath>
          {ghost ? (
            <ellipse cx={FACE_CX} cy="70" rx="46" ry="29" fill={shadeHex(headCostume.c1, 0.2)} />
          ) : (
            <g clipPath={`url(#fh${uid})`}>
              <path d={CABECA} fill={C.body} />
              <g data-m="rosto" transform={DESENHO.rosto(q)}>
                <DogFace mood={mood} cond={faceCond} young={young} light={!!C.dark} />
              </g>
            </g>
          )}
        </g>
      )}
      <g data-m="rosto" transform={DESENHO.rosto(q)}>
        <g transform={FACE_T}>
          <Glasses id={outfit.oculos} eyeY={FACE.eyeY} ex={FACE.ex} />
        </g>
      </g>
      <g transform={FACE_T}>
        <CostumeFront id={headCostumeId} geo={HEAD_GEO} />
        {nova && novaCl && <NovaCapuz n={nova} />}
        <Hat id={outfit.chapeu} geo={HEAD_GEO} />
        {prop === "fones" && (
          <g>
            <path d={`M44 ${FACE.eyeY - 4} C42 ${HEAD_GEO.top - 22} 158 ${HEAD_GEO.top - 22} 156 ${FACE.eyeY - 4}`} stroke="#5B6BD6" strokeWidth="5.5" strokeLinecap="round" fill="none" />
            {[-1, 1].map((sd) => (
              <g key={sd}>
                <rect x={100 + sd * 56 - 8} y={FACE.eyeY - 16} width="16" height="22" rx="8" fill="#FF8FB1" />
                <rect x={100 + sd * 56 - 5} y={FACE.eyeY - 13} width="10" height="16" rx="5" fill="#FFFFFF" opacity="0.45" />
              </g>
            ))}
          </g>
        )}
      </g>
      {cond === "calor" &&
        [[-1, 0.2, 0], [1, 0.05, 0.6], [1, 0.62, 1.2]].map(([sd, dy, delay], i) => (
          <path key={i} className="drip" style={{ animationDelay: `${delay}s` }} d={`M${HEAD.cx + sd * (HEAD.rx - 10)} ${HEAD.top + 26 + dy * 40} q-4 7 0 10.5 q4 -3.5 0 -10.5 Z`} fill="#A9DBFB" />
        ))}
      {wet &&
        [[-0.5, 0.1], [0.35, 0.05], [0.62, 0.42], [-0.7, 0.5], [0.1, 0]].map(([dx, dy], i) => (
          <path key={i} className="drip" style={{ animationDelay: `${i * 0.3}s` }} d={`M${HEAD.cx + dx * HEAD.rx} ${HEAD.top + 12 + dy * 80} q-3.5 6 0 9 q3.5 -3 0 -9 Z`} fill="#8FD0FF" />
        ))}
    </g>
  );
}

/** Gestos em que ele continua segurando a coisinha dele. */
const GESTO_COM_MAO = new Set<Gesto>(["tchau", "festa", "pular", "danca", "sentar", "triste"]);
const GESTO_DA_POSE: Record<DogPose, Gesto> = {
  tchau: "tchau", festa: "festa", pular: "pular", rolar: "danca", comer: "comer", segurar: "segurar", lua: "lua", meditar: "meditar", sentar: "sentar",
};

/**
 * O Lumbi. Liso, sem contorno, feito de partes que dobram; o movimento é de mola (boneco/motor.ts).
 * As roupas usam o mesmo molde do corpo e dos braços; chapéus e óculos acompanham a cabeça.
 */
export function Hamster({
  fur: furId,
  mood = "feliz",
  outfit = NO_OUTFIT,
  size = 180,
  idle: idleProp = true,
  label,
  neutral,
  wet: wetProp,
  shine,
  growth,
  pose,
  gesto: gestoProp,
  cond,
  condFace = true,
  prop,
  phase = 0,
}: HamsterProps) {
  const motion = useContext(PetMotion);
  const ghost = useContext(GhostPet);
  const idle = idleProp && motion && !ghost;
  const wet = wetProp || cond === "chuva";
  const fur = furById(furId);
  const current = useContext(GrowthContext);
  const k = Math.min(1, Math.max(0.4, neutral ? 1 : (growth ?? current)));
  const young = Math.min(1, Math.max(0, (1 - k) / 0.3));
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const asleep = mood === "dormindo";
  const faceCond = condFace && cond && cond !== "terra" ? cond : undefined;
  const senta = pose === "sentar" || pose === "meditar";

  // roupa do ateliê (todas menos as fantasias de bicho) ou fantasia de corpo inteiro
  const peca = pecaOf(outfit.roupa);
  const nova = peca ? null : novaOf(outfit.roupa);
  const novaCl = costumeLook(nova);
  const costume = nova || peca ? null : costumeOf(outfit.roupa);
  /** Fantasia: a cor que veste braços e pernas por inteiro. */
  const pele = novaCl?.body ?? (nova ? novaSleeve(nova) : null) ?? costume?.c1 ?? null;
  const holds = (!!prop && prop !== "fones" && prop !== "estrela") || pose === "segurar";
  const base = outfit.acessorio ? (itemById(outfit.acessorio)?.base ?? outfit.acessorio) : "";
  const neckItem = !!outfit.acessorio && NECK_ITEMS.has(base);
  const naMao = base === "segurar";

  const gesto: Gesto | null =
    gestoProp ?? (pose ? GESTO_DA_POSE[pose] : null) ?? (holds ? (prop === "coracao" || prop === "travesseiro" ? "abraca" : "segurar") : null) ??
    (asleep ? "dormir" : mood === "choro" || mood === "manha" ? "triste" : faceCond === "frio" ? "frio" : null);
  const calcado = calcadoOf(outfit.calcado);
  /** O que ele segura some quando as patinhas estão ocupadas (comendo, abraçando, dormindo…). */
  const mao = !holds && !naMao && !asleep && (!gesto || GESTO_COM_MAO.has(gesto)) ? naMaoOf(outfit.mao) : null;
  const ref = useRef<SVGSVGElement>(null);
  useMotor(ref, { leva: !!mao, ativo: idle || (motion && !ghost && !!gesto), gesto, vida: idle && !asleep && !gesto && !naMao });
  const q = mao ? alvo(gesto, 0.35, LEVANDO, true) : gesto ? alvo(gesto, 0.35, REPOUSO, true) : PARADO;

  const C = colorsOf(fur);
  /** Braços e pernas um tom abaixo do corpo: é isso que separa as partes, sem precisar de contorno. */
  const membroC = mix(C.body, C.rim ?? C.body, 0.34);
  const wetStyle: CSSProperties | undefined = wet ? { filter: "saturate(0.88) brightness(0.94)" } : undefined;
  /** Fantasias que já trazem o próprio rabinho. */
  const ownTail = outfit.roupa === "macacao-dino";
  const calca = pecaPerna(peca);
  /** Short: some embaixo de vestido, conjunto e fantasia (que já têm a parte de baixo). */
  const short = pele || tapaShort(outfit.roupa) ? null : shortOf(outfit.short);

  // os braços saem de trás do corpo; a cópia da frente só aparece quando ele dobra o braço para dentro
  const braco = (s: "e" | "d", frente?: boolean) => (
    <g key={s} {...(frente ? { "data-m": `f${s}`, visibility: DESENHO[`f${s}`](q), clipPath: `url(#x${s}${uid})` } : null)}>
      {frente && <clipPath id={`x${s}${uid}`}><path data-m={`x${s}`} d={DESENHO[`x${s}`](q)} clipRule="evenodd" /></clipPath>}
      {!ghost && <path data-m={`b${s}`} d={DESENHO[`b${s}`](q)} fill={membroC} style={wetStyle} />}
      {pele && <path data-m={`b${s}`} data-ate="0.84" data-folga="0.8" d={DESENHO[`b${s}`](q, 0, 0.84, 0.8)} fill={shadeHex(pele, 0.06)} />}
      {peca && <PecaManga u={peca} s={s} uid={frente ? `${uid}f` : uid} q={q} />}
    </g>
  );

  return (
    <svg
      ref={ref}
      viewBox="0 0 200 200"
      width={size}
      height={size}
      role="img"
      aria-label={label ?? "Mascote"}
      className={`block overflow-visible dog-front${motion ? "" : " pet-frozen"}`}
    >
      <defs>
        <clipPath id={`cb${uid}`}>
          <path d={CORPO} />
        </clipPath>
        {/* tudo abaixo do queixo: os colares saem de trás da cabeça */}
        <clipPath id={`n${uid}`}>
          <path d="M0 200 V100 H40 Q100 116 160 100 H200 V200 Z" />
        </clipPath>
        {phase >= 3 && (
          <radialGradient id={`g${uid}`}>
            <stop offset="0%" stopColor="#FFE07A" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFE07A" stopOpacity="0" />
          </radialGradient>
        )}
      </defs>
      <g transform={k < 1 ? `translate(100 192) scale(${k}) translate(-100 -192)` : undefined}>
        {phase >= 3 && <circle cx="100" cy="104" r="96" fill={`url(#g${uid})`} />}
        <EffectBack id={outfit.efeito} geo={BODY_GEO} uid={uid} />
        <g data-m="tudo" transform={DESENHO.tudo(q)}>
          {/* o rabo fica atrás de tudo */}
          {!ownTail && (
            <g transform={senta ? "translate(0 9)" : undefined}>
              <g data-m="corpo" transform={DESENHO.corpo(q)}>
                {!ghost && !novaCl?.tail && <path data-m="ra" d={DESENHO.ra(q)} fill={C.ear} style={wetStyle} />}
                {nova && novaCl?.tail && <g data-m="gr" transform={DESENHO.gr(q)}><NovaRabo n={nova} pose="pe" /></g>}
              </g>
            </g>
          )}
          {/* pernas: plantadas no chão enquanto o corpo balança */}
          {!senta && peca?.p.baixo !== 'cauda' && (
            <g>
              {!ghost && (
                <g fill={membroC} style={wetStyle}>
                  <path data-m="pe" transform={DESENHO.pe(q)} d={PERNA_E} />
                  <path data-m="pd" transform={DESENHO.pd(q)} d={PERNA_D} />
                </g>
              )}
              {pele && (
                <g fill={shadeHex(pele, 0.06)}>
                  <path data-m="pe" transform={DESENHO.pe(q)} d={PERNA_E} />
                  <path data-m="pd" transform={DESENHO.pd(q)} d={PERNA_D} />
                </g>
              )}
              {peca && <PecaPernas u={peca} uid={uid} q={q} />}
              {short && <ShortPernas u={short} uid={uid} q={q} />}
              {calcado && <Calcados u={calcado} q={q} />}
            </g>
          )}
          <g transform={senta ? "translate(0 9)" : undefined}>
            <g data-m="corpo" transform={DESENHO.corpo(q)}>
              <Cape id={outfit.roupa} geo={BODY_GEO} />
              <AccessoryBack id={outfit.acessorio} geo={BODY_GEO} />
              {peca && <PecaAtras u={peca} />}
              {braco("e")}
              {mao && <NaMao u={mao} q={q} />}
              {braco("d")}
              {!ghost && <path d={CORPO} fill={C.body} style={wetStyle} />}
              {!ghost && fur.patch && <g clipPath={`url(#cb${uid})`}><BodyPattern fur={fur} /></g>}
              {nova && <g clipPath={`url(#cb${uid})`}><NovaCorpo n={nova} pose="pe" uid={uid} /></g>}
              {costume && (
                <g clipPath={`url(#cb${uid})`}>
                  <rect y="80" width="200" height="120" fill={costume.c1} />
                  <Clothes id={outfit.roupa} geo={{ top: 10, w: 60, h: 163, eyeY: 62, hole: { cx: FACE_CX, cy: 70, rx: 47, ry: 28 } }} />
                </g>
              )}
              {short && <ShortCorpo u={short} uid={uid} porBaixo={!!peca && peca.p.corpo !== 'nada'} />}
              {peca && <PecaCorpo u={peca} uid={uid} senta={senta} curta={!!short} />}
              {/* a sombrinha da cabeça no peito, chapada, acompanha a cabeça */}
              {!ghost && (
                <g clipPath={`url(#cb${uid})`}>
                  <g data-m="cab" transform={DESENHO.cab(q)}>
                    <path d={CABECA} transform={`translate(0 5) ${CABECA_NO_CORPO}`} fill={peca || pele ? "#2F2740" : membroC} opacity={peca || pele ? 0.1 : 0.8} />
                  </g>
                </g>
              )}
              {cond === "terra" && (
                <g fill="#8A5A3B" opacity="0.4">
                  <ellipse cx="78" cy="156" rx="7" ry="4.5" />
                  <ellipse cx="118" cy="166" rx="6" ry="4" />
                  <circle cx="128" cy="140" r="3" />
                </g>
              )}
              <PropInHands prop={pose === "segurar" ? undefined : prop} />
              {pose === "meditar" && !ghost && <LotusLegs c={membroC} pano={pele ?? calca?.c ?? short?.c1} />}

              {/* cabeça: rostinho, orelhas, chapéu e óculos acompanham */}
              <g data-m="cab" transform={DESENHO.cab(q)}>
                <g transform={CABECA_NO_CORPO}><Cabeca {...{ C, fur, outfit, uid, q, mood, young, ghost, wet, cond, faceCond, prop, costume, nova, sick: cond === "gripado" && condFace }} /></g>
              </g>

              {/* colares no pescoço (atrás do queixo) */}
              {neckItem && (
                <g clipPath={`url(#n${uid})`}>
                  <Accessory id={outfit.acessorio} geo={{ top: 93.5, h: 64, w: 44, eyeY: 62 }} paw="none" head={{ cx: 99, cy: 62, rx: 50, ry: 43 }} />
                </g>
              )}
              {braco("e", true)}
              {braco("d", true)}
              {outfit.acessorio && !neckItem && (
                <g transform={naMao ? "translate(4 1)" : undefined}>
                  <Accessory id={outfit.acessorio} geo={{ top: 93.5, h: 64, w: 52.6, eyeY: 62 }} paw="none" head={{ cx: 99, cy: 62, rx: 50, ry: 43 }} />
                </g>
              )}
            </g>
          </g>
          {pose === "sentar" && !ghost && (
            <g style={wetStyle}>
              {calcado ? <><CalcadoSentado u={calcado} p={PE_E} /><CalcadoSentado u={calcado} p={PE_D} /></> : <><Pezinho p={PE_E} c={pele ?? membroC} /><Pezinho p={PE_D} c={pele ?? membroC} /></>}
            </g>
          )}
          {shine && (
            <g fill="#FFF3A6">
              <path className="sparkle" d={`M${HEAD.cx - HEAD.rx - 4} ${HEAD.top + 34} l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 Z`} />
              <path className="sparkle" style={{ animationDelay: "0.5s" }} d={`M${HEAD.cx + HEAD.rx + 4} ${HEAD.top + 74} l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z`} />
              <path className="sparkle" style={{ animationDelay: "1s" }} d={`M${HEAD.cx + 30} ${HEAD.top - 2} l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z`} />
            </g>
          )}
          {phase >= 3 && <Sparkles top={HEAD.top} w={HEAD.rx} />}
          <EffectFront id={outfit.efeito} geo={BODY_GEO} />
        </g>
      </g>
      {pose !== "lua" && <MoodMarks mood={mood} />}
    </svg>
  );
}

// ---------- Desenhos da pelagem ----------
/** Manchas do corpo: malhado (duas manchas grandes), dálmata (pintinhas) ou o peito branco do cinza. */
function BodyPattern({ fur }: { fur: Fur }) {
  if (!fur.patch) return null;
  if (fur.pattern === "malhado")
    return (
      <g fill={fur.patch}>
        <path d="M118 148 C124 138 141 139 147 150 C152 160 146 174 134 175 C122 176 112 160 118 148 Z" />
        <ellipse cx="86" cy="128" rx="8" ry="6.5" transform="rotate(-24 86 128)" />
      </g>
    );
  if (fur.pattern === "dalmata")
    return (
      <g fill={fur.patch}>
        {[
          [84, 124, 3.4], [101, 117, 2.6], [118, 125, 3], [93, 140, 2.8], [132, 158, 3.4], [111, 150, 2.4],
          [80, 158, 3.2], [99, 166, 2.6], [122, 172, 2.8], [140, 140, 2.4], [86, 182, 2.2], [130, 186, 2.4],
        ].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.86} transform={`rotate(${(i * 37) % 60} ${x} ${y})`} />
        ))}
      </g>
    );
  if (fur.pattern === "peito")
    return <path d="M84 112 C80 132 84 160 101 170 C118 160 122 132 117 112 C108 118 93 118 84 112 Z" fill={fur.patch} />;
  return null;
}
/** Manchas da cabeça (fora do rostinho). */
function HeadPattern({ fur }: { fur: Fur }) {
  if (!fur.patch) return null;
  if (fur.pattern === "malhado")
    return <path d="M112 16 C128 14 146 26 150 44 C142 52 126 50 118 40 C112 32 108 22 112 16 Z" fill={fur.patch} />;
  if (fur.pattern === "dalmata")
    return (
      <g fill={fur.patch}>
        {[
          [82, 24, 2.6], [101, 20, 2.2], [120, 30, 2.8], [137, 48, 2.4], [62, 36, 2.2], [139, 84, 2.2], [52, 84, 2], [92, 34, 1.8],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} />
        ))}
      </g>
    );
  if (fur.pattern === "peito")
    // listrinha branca no meio da testa até o focinho
    return <path d="M84 30 C80 44 76 58 74 70 L94 70 C92 58 90 44 88 30 Z" fill={fur.patch} opacity="0.9" transform="translate(13.5 0)" />;
  return null;
}

// ---------- Rostinho ----------
const SW = 4.5;
export const NOSE =
  "M94.7 69.6 C92.6 68.8 91.6 67.6 91.6 66.2 C91.6 63.9 94.3 62.8 97.4 62.8 C100.5 62.8 102.3 64 102.3 65.9 C102.3 67.4 101.2 68.8 99.2 69.5 C98.1 69.9 95.8 70 94.7 69.6 Z";
const OMEGA =
  "M84.1 70.6 C84.1 75.2 86.6 77.2 89.2 77.2 C92.4 77.2 95.6 75.8 97 73.6 C98.4 75.8 101.2 77.2 104 77.2 C107 77.2 110.1 75.2 110.1 70.6";
const STEM = "M97 68.6 V73.6";

/** Olhinho de bolinha com o brilho embaixo (o do desenho). */
function DotEye({
  x,
  k = 1,
  y = EYE.y,
  rx = EYE.rx,
  ry = EYE.ry,
  ink = DOG_INK,
  up,
}: {
  up?: boolean;
  x: number;
  k?: number;
  y?: number;
  rx?: number;
  ry?: number;
  ink?: string;
}) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx * k} ry={ry * k} fill={ink} />
      {up ? (
        <>
          <circle cx={x + 1.5 * k} cy={y - 3.6 * k} r={2.3 * k} fill="#FFFFFF" />
          <circle cx={x - 1.6 * k} cy={y + 4.4 * k} r={0.95 * k} fill="#FFFFFF" opacity="0.85" />
        </>
      ) : (
        <circle cx={x - 1.1 * k} cy={y + 4.6 * k} r={2.15 * k} fill="#FFFFFF" />
      )}
    </g>
  );
}
const heart = (x: number, y: number, s: number) =>
  `M${x} ${y + 9 * s} C${x - 14 * s} ${y - 1 * s} ${x - 9 * s} ${y - 11 * s} ${x} ${y - 4 * s} C${x + 9 * s} ${y - 11 * s} ${x + 14 * s} ${y - 1 * s} ${x} ${y + 9 * s} Z`;

function DogFace({
  mood,
  cond,
  young,
  light,
  muzzle,
}: {
  mood: PetMood;
  cond?: Condition;
  young: number;
  /** Pelagem escura: olhos com contorninho claro e tinta mais escura. */
  light: boolean;
  /** Focinho de outra cor (o branquinho do cinza). */
  muzzle?: string;
}) {
  const DOG_INK = light ? "#17110F" : INK_BASE;
  const sleepy = mood === "sono" || mood === "dormindo";
  const cry = mood === "choro";
  const sad = mood === "manha";
  const face = cond && !sleepy && !cry && !sad ? cond : null;
  const laugh = !face && (mood === "animado" || mood === "risada");
  const open = !face && (mood === "surpreso" || mood === "boca");
  const calm = !face && mood === "calmo";
  const love = !face && mood === "amor";
  const eat = !face && mood === "comendo";
  const k = 1 + young * 0.1;
  const line = {
    stroke: DOG_INK,
    strokeWidth: SW,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none",
  };
  const xs = [EYE.l, EYE.r];
  const y = EYE.y;

  const eyes = () => {
    if (cry || laugh || face === "frio")
      // > <
      return (
        <g {...line} strokeWidth={SW + 0.3}>
          <path
            d={`M${EYE.l - 6} ${y - 6.5} L${EYE.l + 5} ${y} L${EYE.l - 6} ${y + 6.5}`}
          />
          <path
            d={`M${EYE.r + 6} ${y - 6.5} L${EYE.r - 5} ${y} L${EYE.r + 6} ${y + 6.5}`}
          />
        </g>
      );
    if (sleepy)
      // ︶ ︶ (olhinhos fechados de sono)
      return (
        <g {...line}>
          {xs.map((x) => (
            <path
              key={x}
              d={`M${x - 7.5} ${y - 0.5} Q${x} ${y + 7} ${x + 7.5} ${y - 0.5}`}
            />
          ))}
        </g>
      );
    if (calm)
      // ^ ^ (fechadinhos de alegria)
      return (
        <g {...line}>
          {xs.map((x) => (
            <path
              key={x}
              d={`M${x - 7.5} ${y + 3} Q${x} ${y - 7} ${x + 7.5} ${y + 3}`}
            />
          ))}
        </g>
      );
    if (love)
      return (
        <g className="dog-heart-eyes">
          {xs.map((x) => (
            <g key={x}>
              <path d={heart(x, y - 1.5, 1)} fill="#E8504C" />
              <ellipse
                cx={x - 4.2}
                cy={y - 4.6}
                rx="2.4"
                ry="1.6"
                fill="#FFFFFF"
                opacity="0.55"
              />
            </g>
          ))}
        </g>
      );
    if (open || face === "medo" || face === "chuva")
      return (
        <g className="pet-eyes">
          {xs.map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={y} rx={6.6} ry={7.8} fill={DOG_INK} />
              <circle cx={x + 1.5} cy={y - 2.7} r="2.2" fill="#FFFFFF" />
            </g>
          ))}
        </g>
      );
    if (sad || face === "gripado" || face === "saudade")
      // olhinhos caídos (pálpebra inclinada para fora)
      return (
        <g>
          {xs.map((x, i) => {
            const s = i === 0 ? -1 : 1;
            const id = `sad${i}`;
            return (
              <g key={x}>
                <clipPath id={id}>
                  <path
                    d={`M${x - 12} ${y - 2 + (s < 0 ? 1 : -6)} L${x + 12} ${y - 2 + (s < 0 ? -6 : 1)} L${x + 12} ${y + 14} L${x - 12} ${y + 14} Z`}
                  />
                </clipPath>
                <ellipse
                  cx={x}
                  cy={y + 0.5}
                  rx={EYE.rx}
                  ry={EYE.ry - 0.6}
                  fill={DOG_INK}
                  clipPath={`url(#${id})`}
                />
                <circle cx={x - s * 1.6} cy={y + 4} r="1.6" fill="#FFFFFF" />
              </g>
            );
          })}
          {sad && (
            <path
              className="tear-drop"
              d={`M${EYE.r + 6} ${y + 7} q-3 5 0 7.6 q3 -2.6 0 -7.6 Z`}
              fill="#8FD0FF"
              stroke="#5BA9E8"
              strokeWidth="0.8"
            />
          )}
        </g>
      );
    if (face === "tedio" || face === "calor")
      // meio fechados
      return (
        <g>
          {xs.map((x) => (
            <g key={x}>
              <path
                d={`M${x - 6.4} ${y} A6.4 7.4 0 0 0 ${x + 6.4} ${y} Z`}
                fill={DOG_INK}
              />
              <path
                d={`M${x - 8} ${y - 0.4} H${x + 8}`}
                {...line}
                strokeWidth="3"
              />
            </g>
          ))}
        </g>
      );
    return (
      <g
        className="dog-blink"
        style={{
          transformOrigin: `${FACE_CX}px ${y}px`,
          transformBox: "view-box",
        }}
      >
        {xs.map((x) => (
          <DotEye key={x} x={x} k={k} ink={DOG_INK} />
        ))}
      </g>
    );
  };

  const mouth = () => {
    if (laugh)
      return (
        <g>
          <path
            d="M89 72.5 C89 84 92.6 88.6 97 88.6 C101.4 88.6 105 84 105 72.5 C102.5 74.4 100 75 97 73.8 C94 75 91.5 74.4 89 72.5 Z"
            fill="#B24A44"
          />
          <path
            d="M91.6 80.6 C93 78 101 78 102.4 80.6 C102 85.6 99.6 87.4 97 87.4 C94.4 87.4 92 85.6 91.6 80.6 Z"
            fill="#F58C8E"
          />
          <path d={OMEGA} {...line} />
          <path d={STEM} {...line} />
        </g>
      );
    if (cry || face === "chuva")
      return <path d="M89.5 77.6 Q97 70.6 104.5 77.6" {...line} />;
    if (open || face === "medo")
      return (
        <g>
          <ellipse
            cx="97"
            cy="78.6"
            rx={mood === "boca" ? 5.6 : 4.8}
            ry={mood === "boca" ? 6.2 : 5.4}
            fill="#C9474D"
          />
          <ellipse cx="97" cy="80.2" rx="2.8" ry="2.6" fill="#F7848A" />
        </g>
      );
    if (face === "calor")
      return (
        <g>
          <path d={OMEGA} {...line} />
          <path
            d="M93.4 76 C93.4 84 95 86.6 97 86.6 C99 86.6 100.6 84 100.6 76 Z"
            fill="#F58C8E"
            stroke="#B24A44"
            strokeWidth="1.2"
          />
        </g>
      );
    if (face === "tedio") return <path d="M90 75 H104" {...line} />;
    if (face === "frio")
      return (
        <path
          d="M86.6 75.6 q2.6 -2.8 5.2 0 q2.6 2.8 5.2 0 q2.6 -2.8 5.2 0 q2.6 2.8 5.2 0"
          {...line}
          strokeWidth="3"
        />
      );
    if (sad || sleepy || face === "saudade" || face === "gripado")
      return (
        <g transform="translate(97 72) scale(0.72) translate(-97 -72)">
          <path d={OMEGA} {...line} />
          <path d={STEM} {...line} />
        </g>
      );
    if (eat)
      return (
        <g
          className="dog-chomp"
          style={{ transformOrigin: "97px 74px", transformBox: "view-box" }}
        >
          <path d={OMEGA} {...line} />
          <path d={STEM} {...line} />
        </g>
      );
    return (
      <g>
        <path d={OMEGA} {...line} />
        <path d={STEM} {...line} />
      </g>
    );
  };

  const cheek =
    face === "frio"
      ? "#9EC2F5"
      : face === "calor" || face === "gripado"
        ? "#FF8A7A"
        : BLUSH;
  return (
    <g>
      {/* focinho de outra cor (peito branco) */}
      {muzzle && <ellipse cx="97" cy="72" rx="19" ry="13.5" fill={muzzle} />}
      {/* bochechas */}
      {CHEEKS.map((ch) => (
        <ellipse
          key={ch.cx}
          cx={ch.cx}
          cy={ch.cy}
          rx={ch.rx}
          ry={ch.ry}
          fill={cheek}
          opacity={face === "frio" ? 0.75 : light ? 0.85 : 1}
        />
      ))}
      {light ? (
        <g>
          {xs.map((x) => (
            <ellipse
              key={x}
              cx={x}
              cy={y}
              rx={EYE.rx + 1.4}
              ry={EYE.ry + 1.4}
              fill="#FFFFFF"
              opacity="0.22"
            />
          ))}
          <g className="dog-eyes-look">{eyes()}</g>
        </g>
      ) : (
        <g className="dog-eyes-look">{eyes()}</g>
      )}
      {/* focinho e boca (um pouco para o lado da virada) */}
      <g>
        <path d={NOSE} fill={face === "gripado" ? "#E0605E" : DOG_INK} />
        {mouth()}
      </g>
      {cry &&
        [-1, 1].map((s) => {
          const x = s < 0 ? EYE.l + 1 : EYE.r - 1;
          return (
            <g key={s}>
              <path
                d={`M${x - 3.6} ${y + 6} L${x - 4.4} ${y + 44} L${x + 4.4} ${y + 44} L${x + 3.6} ${y + 6} Z`}
                fill="#A8D8F5"
              />
              <path
                className="tear-flow"
                d={`M${x} ${y + 7} V${y + 43}`}
                stroke="#FFFFFF"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.8"
              />
              <path
                d={`M${x - 3.6} ${y + 6} L${x - 4.4} ${y + 44} M${x + 3.6} ${y + 6} L${x + 4.4} ${y + 44}`}
                stroke="#6FB6E6"
                strokeWidth="1.4"
              />
            </g>
          );
        })}
      {face === "frio" && (
        <g
          stroke="#6E93D6"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.8"
        >
          <path d="M53 79 l3 -6 M57 79 l3 -6 M61 79 l3 -6" />
          <path d="M132 79 l3 -6 M136 79 l3 -6 M140 79 l3 -6" />
        </g>
      )}
    </g>
  );
}

/** Marcas em cima da cabeça (zZ de sono, !! de susto, corações de amor) — iguais às da folha de expressões. */
function MoodMarks({ mood }: { mood: PetMood }) {
  if (mood === "dormindo" || mood === "sono")
    return (
      <g
        className="zzz"
        fill="none"
        stroke="#7FB0EE"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {mood === "dormindo" && <path d="M138 16 h7 l-7 8 h7" />}
        <path d="M150 6 h8.5 l-8.5 10 h8.5" />
        {mood === "dormindo" && (
          <path d="M163 -6 h11 l-11 13 h11" strokeWidth="3.6" />
        )}
      </g>
    );
  if (mood === "surpreso")
    return (
      <g fill="#FFC53D" className="sparkle">
        <path d="M146 6 L153 4 L150 24 L145 24 Z" />
        <path d="M160 12 L166 16 L155 30 L151 27 Z" />
      </g>
    );
  if (mood === "amor")
    return (
      <g fill="#FF7A8E" className="dog-float-hearts">
        <path d={heart(150, 8, 0.7)} />
        <path d={heart(163, 22, 0.5)} />
      </g>
    );
  return null;
}

/** Gripado: bolsa de gelo na cabeça e termômetro na boca. */
function SickProps() {
  return (
    <g>
      <g transform="translate(97 13)">
        <ellipse
          cx="0"
          cy="6"
          rx="26"
          ry="10"
          fill="#A9D4F2"
          stroke="#7FB4DE"
          strokeWidth="2.4"
        />
        <ellipse
          cx="0"
          cy="-4"
          rx="9"
          ry="4.5"
          fill="#A9D4F2"
          stroke="#7FB4DE"
          strokeWidth="2.4"
        />
        <ellipse cx="-8" cy="3" rx="7" ry="2.4" fill="#FFFFFF" opacity="0.6" />
      </g>
      <g transform="rotate(-38 108 78)">
        <rect
          x="104"
          y="74"
          width="26"
          height="6"
          rx="3"
          fill="#F4F6F9"
          stroke="#C9CFD8"
          strokeWidth="1.4"
        />
        <rect x="108" y="76" width="14" height="2.2" rx="1.1" fill="#F0525F" />
        <circle
          cx="128"
          cy="77"
          r="4.2"
          fill="#F0525F"
          stroke="#C9CFD8"
          strokeWidth="1.2"
        />
      </g>
    </g>
  );
}

/** O objeto da atividade, seguro entre as patinhas (os bracinhos ficam por cima dele). */
function PropInHands({ prop }: { prop?: HamiProp }) {
  if (!prop || prop === "fones") return null;
  // abraçando um coração grande (os bracinhos ficam por cima)
  if (prop === "coracao")
    return (
      <g className="lb-prop-beat" style={{ transformOrigin: "100px 146px" }}>
        <path d="M100 172 C76 156 64 144 64 130 C64 119 72 112 82 112 C90 112 96 117 100 124 C104 117 110 112 118 112 C128 112 136 119 136 130 C136 144 124 156 100 172 Z" fill="#FF6B81" stroke="#E04A64" strokeWidth="3" strokeLinejoin="round" />
        <ellipse cx="80" cy="126" rx="7" ry="4.5" fill="#FFFFFF" opacity="0.55" transform="rotate(-30 80 126)" />
      </g>
    );
  // estrela amarela na mão, brilhando
  if (prop === "estrela")
    return (
      <g className="lb-prop-twinkle" style={{ transformOrigin: "142px 128px" }}>
        <path d="M142 104 L148 120 L165 121 L152 131 L156 148 L142 139 L128 148 L132 131 L119 121 L136 120 Z" fill="#FFD84D" stroke="#F0B429" strokeWidth="3" strokeLinejoin="round" />
        <ellipse cx="137" cy="120" rx="4" ry="2.6" fill="#FFFFFF" opacity="0.7" transform="rotate(-25 137 120)" />
      </g>
    );
  // travesseirinho azul abraçado
  if (prop === "travesseiro")
    return (
      <g>
        <path d="M60 134 Q58 120 72 120 L128 118 Q142 118 141 132 L142 156 Q143 168 128 168 L72 170 Q58 170 59 156 Z" fill="#A9CBFF" stroke="#7FA6E8" strokeWidth="3" strokeLinejoin="round" />
        <path d="M70 160 Q100 150 132 158" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity="0.6" strokeLinecap="round" />
      </g>
    );
  if (prop === "livro")
    return (
      <g transform="rotate(-4 99 146)">
        <path
          d="M66 132 Q99 125 132 132 L133 160 Q99 153 65 160 Z"
          fill="#5B8DEF"
        />
        <path
          d="M70 132 Q85 128 99 133 L99 156 Q85 151 70 155 Z"
          fill="#FFFFFF"
        />
        <path
          d="M128 132 Q113 128 99 133 L99 156 Q113 151 128 155 Z"
          fill="#F7F3EE"
        />
        <path
          d="M75 139 Q86 136 94 139 M75 145 Q86 142 94 145 M104 139 Q113 136 123 139 M104 145 Q113 142 123 145"
          stroke="#C9CDD6"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M99 133 V156" stroke="#D9DCE4" strokeWidth="1.2" />
      </g>
    );
  if (prop === "desenho")
    return (
      <g>
        <g transform="rotate(4 99 146)">
          <rect
            x="68"
            y="128"
            width="62"
            height="38"
            rx="4"
            fill="#FFFFFF"
            stroke="#E6E1DA"
            strokeWidth="1"
          />
          <path
            d="M88 146 c-6 -7 -15 0 -7 7 l7 6 l7 -6 c8 -7 -1 -14 -7 -7 Z"
            fill="#FF8FB1"
          />
          <path
            d="M104 140 l14 0 M104 147 l15 0 M105 156 q6 4 12 0"
            stroke="#7FB8F0"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
        </g>
        <path
          d="M130 150 L144 130"
          stroke="#FFC94D"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M144 130 l2.6 -3.4"
          stroke="#3B2418"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    );
  if (prop === "halteres")
    return (
      <g>
        {[73, 125].map((x) => (
          <g key={x}>
            <rect
              x={x - 13}
              y="142"
              width="26"
              height="5"
              rx="2.5"
              fill="#8E8C97"
            />
            <rect
              x={x - 17}
              y="134"
              width="7"
              height="21"
              rx="3"
              fill="#7A5AE0"
            />
            <rect
              x={x + 10}
              y="134"
              width="7"
              height="21"
              rx="3"
              fill="#7A5AE0"
            />
          </g>
        ))}
      </g>
    );
  return (
    <g>
      <path
        d="M126 148 L152 126"
        stroke="#B9A3F0"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle
        cx="158"
        cy="121"
        r="9"
        fill="#DDF3FF"
        fillOpacity="0.55"
        stroke="#9B84E6"
        strokeWidth="2.8"
      />
    </g>
  );
}

function Sparkles({ top, w }: { top: number; w: number }) {
  const star = (x: number, y: number, r: number) =>
    `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`;
  return (
    <g fill="#F6C445" className="sparkle">
      <path d={star(100 - w - 8, top + 30, 7)} />
      <path d={star(100 + w + 6, top + 50, 6)} />
      <path d={star(100 + w * 0.5, top - 8, 5)} />
    </g>
  );
}

export { PAW as DOG_PAWS };
