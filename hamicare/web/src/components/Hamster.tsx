// O mascote: o cachorrinho creme de orelhas caramelo, desenhado em vetor (dogVec.ts) a partir da arte dele, de
// três-quartos (virado um pouquinho para a esquerda, com o rabo aparecendo atrás). Sem contorno no corpo: o volume
// vem de um sombreado macio nas bordas de cada parte; só as patinhas e os pés têm tracinho. Em partes (cabeça,
// orelhas, corpo, bracinhos e rabo), cada uma com o seu pivô: ele respira, mexe a cabeça, abana o rabo, balança
// as orelhas e acena de verdade. O rostinho é o da folha de expressões, girado para o rosto de três-quartos.
import {
  createContext,
  useContext,
  useId,
  type CSSProperties,
  type ReactNode,
} from "react";
import { DOG_VEC } from "./dogVec";
import { DOG_VEC_FRONT } from "./dogVecFront";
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
  garmentColor,
  garmentShape,
  Glasses,
  Hat,
  sleeveOf,
} from "./Wear";
import type { Outfit, PetMood } from "../types";
import { NovaCapuz, NovaCorpo, NovaRabo, costumeLook, novaOf, novaSleeve, skirtOf } from "./novo/roupas";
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
function mix(a: string, b: string, t: number) {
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
/** De que lado o Lumbi aparece: de três-quartos só na tela principal; no resto do app, de frente. */
export const PetView = createContext<"front" | "3q">("front");
const NO_OUTFIT: Outfit = {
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
  | "meditar";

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
  /** Situação do dia (frio, calor, gripado…): muda o rostinho e põe suor, sujeira, nariz vermelho etc. */
  cond?: Condition;
  /** Mostrar o rostinho da situação (desligado enquanto ele reage a um toque). */
  condFace?: boolean;
  /** O que ele segura na atividade (livro, fones, desenho, halteres, varinha de bolhas). */
  prop?: HamiProp;
  /** De frente ou de três-quartos (sem valor: o da tela, via PetView). */
  view?: "front" | "3q";
}

// ---------- Geometria (quadro 0–200; pezinhos em y≈192) ----------
/** Olhos no quadro do rostinho (o rosto é desenhado de frente e depois girado para o de três-quartos). */
const EYE = { l: 69.2, r: 126.2, y: 62.6, rx: 7, ry: 9.8 };
/** Tamanho de cada olho: o da esquerda (o mais longe) é um pouco mais estreito, como na arte. */
const EYE_SZ = [
  { rx: 6.5, ry: 9.8 },
  { rx: 7.5, ry: 9.9 },
] as const;
const FACE_CX = 97.7;
/** Rostinho na cabeça de três-quartos: vai para o lado da virada do corpo, olhando para onde ele está virado. */
export const FACE_3Q =
  "translate(87 64.6) scale(0.875) translate(-97.7 -62.6)";
/** Focinho e boca ficam um pouco mais para o lado da virada (três-quartos). */
const MOUTH_3Q = "translate(-3 0.6)";
/** Leva chapéus e capuzes (feitos para a cabeça antiga) para a cabeça nova. */
const HEAD_3Q = "translate(40.1 12.4) scale(0.96) translate(-39.7 -11.7)";
/** Leva as roupas (feitas para o corpo antigo, mais à esquerda) para o corpo novo. */
const BODY_3Q = "translate(63.2 0) scale(0.952 1) translate(-55.4 0)";
/** Quadro do rosto para chapéus, óculos, fones e capuz: olhos em 100 ± 25 na altura 80. */
const FACE = {
  cx: FACE_CX,
  cy: EYE.y,
  k: (EYE.r - EYE.l) / 50,
  eyeY: 80,
  ex: 25,
};
const FACE_T = `translate(${FACE.cx} ${FACE.cy}) scale(${FACE.k}) translate(-100 ${-FACE.eyeY})`;
/** Cabeça (no quadro do rosto) para chapéus e orelhas de fantasia. */
const HEAD_GEO = { top: 36, w: 50, h: 150, eyeY: 80 };
/** Corpo (no quadro normal) para estampas das roupas, capas e efeitos: a gola fica logo abaixo do queixo. */
const BODY_GEO = { top: 10, w: 48, h: 163, eyeY: 62 };
const HEAD = { cx: 95.5, cy: 58, rx: 55, top: 12 };
/** Pivôs: pescoço, ombros, base das orelhas e do rabo. */
const PIV = {
  head: [97, 104] as const,
  earL: [63, 30] as const,
  earR: [137, 35] as const,
  armL: [74, 107] as const,
  armR: [136, 126] as const,
  tail: [145, 147] as const,
};
/** Barra das roupas: blusas acabam no quadril; vestidos descem mais. */
const HEM_TOP =
  "M0 0 H200 V164 C160 170 130 171.5 100 171.5 C70 171.5 40 170 0 164 Z";
const HEM_DRESS =
  "M0 0 H200 V185 C160 186 130 187 100 187 C70 187 40 186 0 185 Z";
/** Saia do vestido: abre um pouco para os lados (as perninhas aparecem embaixo). */
const SKIRT =
  "M72 146 C66 160 60 172 56 183 Q105 191 154 183 C150 172 144 160 138 146 Z";
/** Mangas: do ombro até o pulso (a patinha fica de fora). O bracinho da esquerda fica solto do lado do
 *  corpo; o da direita fica apoiado na barriga. */
const SLEEVE = {
  l: "M30 88 H96 V118 L67.5 132.5 L45.5 125 Z",
  r: "M108 104 H160 V134 L131 141 L110 137.5 Z",
};
const CUFF = {
  l: "M47 125.6 Q57.5 131.6 67.6 132.2",
  r: "M117.6 137.6 Q131 142 144.4 134.8",
};
/** Beirada das mangas: o traço de fora e de baixo do bracinho (o de cima, no ombro, fica sem linha). */
const SLEEVE_EDGE = {
  l: (DOG_VEC_FRONT.bracoE as { edge?: string }).edge ?? DOG_VEC_FRONT.bracoE.fill,
  r: (DOG_VEC_FRONT.bracoD as { edge?: string }).edge ?? DOG_VEC_FRONT.bracoD.fill,
};
/** Patinhas (pontas dos bracinhos), para coisas seguras na mão. */
const PAW = { l: [57, 139.5] as const, r: [131.5, 145] as const };

/** Tudo que muda entre o Lumbi de três-quartos (tela principal) e o de frente (resto do app). */
interface DogGeo {
  is3q: boolean;
  vec: typeof DOG_VEC;
  face: string;
  head: string;
  body: string;
  mouth: string;
  piv: Record<keyof typeof PIV, readonly [number, number]>;
  skirt: string;
  sleeve: typeof SLEEVE;
  cuff: typeof CUFF;
  headBox: typeof HEAD;
  eyes: readonly { rx: number; ry: number }[];
  cheeks: readonly { cx: number; cy: number; rx: number; ry: number }[];
}
const NO_T = "translate(0 0)";

/** Perninhas cruzadas do Lumbi meditando (de frente): duas coxinhas fofas que se cruzam na frente da barriga e
 *  as solinhas dos pés viradas para cima, com os dedinhos no mesmo traço das patinhas. */
function LotusLegs({ c }: { c: DogColors }) {
  const rim = c.rim ?? shadeHex(c.body, 0.12);
  const line = shadeHex(c.ear, 0.08);
  // perninhas curtas e gordinhas, do tamanho dos pezinhos dele em pé: do joelho (na beirada do corpo) até o pé no meio
  const leg = (d: string) => (
    <>
      <path d={d} fill="none" stroke={rim} strokeWidth="19" strokeLinecap="round" />
      <path d={d} fill="none" stroke={c.body} strokeWidth="16.4" strokeLinecap="round" />
    </>
  );
  return (
    <g>
      {/* fecha o vãozinho entre os pés de quando ele está em pé */}
      <ellipse cx="100" cy="183" rx="34" ry="8" fill={c.body} />
      {leg("M62 181 Q86 191 114 189")}
      {leg("M138 181 Q114 191 86 189")}
      {/* dedinhos dos dois pés, no mesmo traço das patinhas */}
      <path d="M118.4 184.6 C120.6 186.4 121.2 189.6 119.4 192.2 M114.6 192.8 C115.4 191.6 115.6 190.2 115.2 189 M81.6 184.6 C79.4 186.4 78.8 189.6 80.6 192.2 M85.4 192.8 C84.6 191.6 84.4 190.2 84.8 189" fill="none" stroke={line} strokeWidth="1.15" strokeLinecap="round" opacity="0.9" />
      <path d="M128 179 Q112 186 98 186" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.3" />
    </g>
  );
}

/** Contornos das patinhas (mãos e pés), como no desenho do Lumbi: a beirada de baixo e os dedinhos. */
const PAW_LINE = {
  l: "M38.8 141.9 C39.6 146.2 43.2 150.6 47.5 152.4 C51.5 153.4 55.4 151.2 58.1 147.0 C59.2 145.4 60 143.6 60.5 141.9 M50.2 152.6 C50.6 151 50.6 149.6 50.2 148.4",
  r: "M128.4 128.2 C129.5 132.6 131.7 137.6 133.0 142.3 C134.6 146.6 138.2 150.6 141.9 152.7 C146 154 150.6 151.8 153.8 147.3 C155.2 145.6 156.4 144 156.9 142.5 M145.2 152.9 C145.6 151.3 145.6 149.9 145.2 148.7",
  feet: "M63.9 183.3 C64.6 188.6 69 191.3 77 191.8 C83.9 192.3 91.6 191.2 94.4 187.6 C95.6 186 96.1 184.8 96.2 183.6 M103.9 183.6 C104.6 189 109 191.8 117 192.3 C124 192.5 131.5 191.5 134.4 187.7 C135.8 186 136.5 184.8 136.6 183.8 M75.6 191.6 C75.9 190 75.9 188.6 75.5 187.4 M85.6 191.6 C85.9 190 85.9 188.6 85.5 187.4 M115.7 192.1 C116 190.5 116 189.1 115.6 187.9 M125.6 191.9 C125.9 190.3 125.9 188.9 125.5 187.7",
};
/** Patinha direita com manga: o traço de dentro do braço começa logo abaixo do punho (antes subia por fora da manga). */
const PAW_LINE_SLEEVE_R = PAW_LINE.r.replace("M128.4 128.2 C129.5 132.6 131.7 137.6 133.0 142.3", "M131.2 136.4 C131.9 138.4 132.5 140.4 133.0 142.3");
/** No três-quartos a orelha de lá (atrás da cabeça) ganha uma base escondida embaixo da cabeça, no mesmo
 *  desenho da orelha: quando ela balança, não abre um vão nem aparece corte entre a orelha e a cabeça. */
const DOG_VEC_3Q: typeof DOG_VEC = {
  ...DOG_VEC,
  orelhaE: { ...DOG_VEC.orelhaE, fill: `${DOG_VEC.orelhaE.fill} M36 84 L47 92.5 L54 96 L72 95 L70 34 Q55 44 36 62 Z` },
};
const GEO_3Q: DogGeo = {
  is3q: true,
  vec: DOG_VEC_3Q,
  face: FACE_3Q,
  head: HEAD_3Q,
  body: BODY_3Q,
  mouth: MOUTH_3Q,
  piv: PIV,
  skirt: SKIRT,
  sleeve: SLEEVE,
  cuff: CUFF,
  headBox: HEAD,
  eyes: EYE_SZ,
  cheeks: [
    { cx: 55, cy: 77, rx: 11.6, ry: 13.6 },
    { cx: 140, cy: 77, rx: 13.6, ry: 14.2 },
  ],
};
/** De frente: o desenho de antes (sem contorno), com o rostinho no meio e as duas orelhas na frente. */
const GEO_FRONT: DogGeo = {
  is3q: false,
  vec: DOG_VEC_FRONT,
  face: NO_T,
  head: NO_T,
  body: NO_T,
  mouth: NO_T,
  piv: {
    head: [100.4, 106],
    earL: [58, 27],
    earR: [143, 25],
    armL: [62.6, 111],
    armR: [134.6, 110.4],
    tail: [141, 160],
  },
  skirt: "M66 146 C60 160 54 172 50 183 Q100 191 150 183 C146 172 140 160 134 146 Z",
  sleeve: {
    l: "M20 90 L80 90 L80 126 L56 141.5 L28 128 Z",
    // a barra da manga direita atravessa o bracinho inteiro (de dentro até fora) numa curva só, sem bico
    r: "M120 90 L180 90 L176 131 L158 135 Q141 144 124 132 Z",
  },
  cuff: {
    l: "M41.5 134.5 Q49 142 58 139.8",
    r: "M126.5 133.4 Q141 142.6 158.5 134.4",
  },
  headBox: { cx: FACE_CX, cy: 58, rx: 58, top: 12 },
  eyes: [
    { rx: 7.2, ry: 9.8 },
    { rx: 7.2, ry: 9.8 },
  ],
  cheeks: [
    { cx: 57.5, cy: 76.5, rx: 12.6, ry: 13.6 },
    { cx: 137.9, cy: 76.5, rx: 12.6, ry: 13.6 },
  ],
};
const GeoCtx = createContext<DogGeo>(GEO_FRONT);
/** Roupa pintada (de frente) levada para o corpo de três-quartos: duas metades esticadas de jeitos diferentes.
 *  Esquerda: braço (38.5) até o meio do peito (99.3) vão para 46–97; direita: 99.3–157.4 vão para 97–152. */
const WARP_3Q = (() => {
  const C0 = 99.3, C1 = 91;
  const half = (x0: number, x1: number, y0: number, y1: number, clip0: number, clip1: number) => {
    const a = (y1 - y0) / (x1 - x0);
    return { a: +a.toFixed(4), b: +(y0 - a * x0).toFixed(3), x0: clip0, x1: clip1 };
  };
  return [half(38.5, C0, 46, C1, -40, C1 + 0.4), half(C0, 157.4, C1, 152, C1 - 0.4, 240)];
})();
/** Roupas sem manga (o bracinho fica de fora). */
const NO_SLEEVE = new Set([
  "regata",
  "avental",
  "jardineira",
  "tutu",
  "capa",
  "avental-costura",
  "avental-vendinha",
  "colete-obra",
  "babado",
]);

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
function colorsOf(fur: Fur): DogColors {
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

/** Uma parte do Lumbi desenhada em vetor: o pelo com volume (filtro `shade`, de DogShade) e, nas patinhas,
 *  os tracinhos. */
export function DogPartShape({ k, c, shade, style, lineOnly, vec = DOG_VEC }: { k: keyof typeof DOG_VEC; c: DogColors; shade?: string; style?: CSSProperties; lineOnly?: boolean; vec?: typeof DOG_VEC }) {
  const p = vec[k];
  const ear = p.tone === "ear";
  return (
    <g style={style}>
      {!lineOnly && <path d={p.fill} fill={ear ? c.ear : c.body} filter={shade ? `url(#${shade}${ear ? "e" : "b"})` : undefined} />}
      {p.line && <path d={p.line} fill={c.line} />}
    </g>
  );
}
const pivot = (p: readonly [number, number]): CSSProperties => ({
  transformOrigin: `${p[0]}px ${p[1]}px`,
  transformBox: "view-box",
});

/** Só a cabecinha do Lumbi (orelhas, rosto e bochechas) na pelagem escolhida, para ícones e botões.
 *  `silhouette` desenha só o contorno das partes (para o adesivo branco por trás do ícone). */
export function LumbiHeadArt({ fur, mood = "feliz", silhouette }: { fur?: string; mood?: PetMood; silhouette?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const f = furById(fur ?? "caramelo");
  const c = colorsOf(f);
  const V = DOG_VEC_FRONT;
  if (silhouette)
    return (
      <g className="lh-sil">
        <path d={V.orelhaE.fill} />
        <path d={V.cabeca.fill} />
        <path d={V.orelhaD.fill} />
      </g>
    );
  // de frente, olhando para quem usa o app
  return (
    <GeoCtx.Provider value={GEO_FRONT}>
      <g>
        <defs>
          <DogShade id={`v${uid}`} c={c} />
          <clipPath id={`hd${uid}`}>
            <path d={V.cabeca.fill} />
          </clipPath>
        </defs>
        <DogPartShape k="cabeca" c={c} shade={`v${uid}`} vec={V} />
        <g clipPath={`url(#hd${uid})`}>
          <HeadPattern fur={f} front />
          <DogFace mood={mood} young={0} light={!!c.dark} muzzle={f.pattern === "peito" ? f.patch : undefined} />
        </g>
        <DogPartShape k="orelhaE" c={c} shade={`v${uid}`} vec={V} />
        <DogPartShape k="orelhaD" c={c} shade={`v${uid}`} vec={V} />
      </g>
    </GeoCtx.Provider>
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

/**
 * O cachorrinho (mascote do app). As expressões vêm da folha de expressões dele; as roupas vestem o corpo e
 * os bracinhos; chapéus, óculos e fantasias acompanham a cabeça quando ela mexe.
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
  cond,
  condFace = true,
  prop,
  phase = 0,
  view: viewProp,
}: HamsterProps) {
  const ctxView = useContext(PetView);
  const G = (viewProp ?? ctxView) === "3q" ? GEO_3Q : GEO_FRONT;
  const motion = useContext(PetMotion);
  const ghost = useContext(GhostPet);
  const idle = idleProp && motion && !ghost;
  const wet = wetProp || cond === "chuva";
  const fur = furById(furId);
  const colors = dogColors(fur);
  const current = useContext(GrowthContext);
  const k = Math.min(1, Math.max(0.4, neutral ? 1 : (growth ?? current)));
  const young = Math.min(1, Math.max(0, (1 - k) / 0.3));
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const asleep = mood === "dormindo";
  const faceCond = condFace && cond && cond !== "terra" ? cond : undefined;

  // toda roupa é desenhada em vetor no corpo dele (veste igual em qualquer pose e animação)
  // roupa da coleção nova (feita do zero): desenhada por NovaCorpo; as antigas continuam como eram
  const nova = novaOf(outfit.roupa);
  const novaCl = costumeLook(nova);
  const costume = nova ? null : costumeOf(outfit.roupa);
  const shape = costume || nova ? null : garmentShape(outfit.roupa);
  const garment = nova
    ? null
    : costume
    ? costume.c1
    : shape
      ? garmentColor(outfit.roupa)
      : (sleeveOf(outfit.roupa) ??
        (outfit.roupa ? (itemById(outfit.roupa)?.c1 ?? null) : null));
  const dress = shape === "dress";
  const holds = (!!prop && prop !== "fones") || pose === "segurar";
  const neckItem =
    !!outfit.acessorio &&
    NECK_ITEMS.has(itemById(outfit.acessorio)?.base ?? outfit.acessorio);
  const sleeve = nova
    ? novaSleeve(nova)
    : costume
    ? costume.c1
    : outfit.roupa && !NO_SLEEVE.has(itemById(outfit.roupa)?.base ?? "")
      ? garment
      : null;
  const seam = garment ? shadeHex(garment, 0.16) : null;
  const dogC = colors ?? DOG_DEFAULT;
  // Corpo, bracinhos, rabo e roupa usam sempre o corpo de frente (as roupas são feitas sob medida para ele).
  // No três-quartos esse corpo inteiro (com a roupa junto) é "virado" de uma vez só (WARP_3Q): a roupa nunca sai do lugar.
  const B: DogGeo = G.is3q ? GEO_FRONT : G;
  // de três-quartos o corpo inteiro (com roupa, braços, rabo) é o de frente, "virado" junto: a roupa
  // fica sob medida exatamente como de frente
  const warpBody = (n: ReactNode) =>
    G.is3q
      ? [...WARP_3Q.entries()].reverse().map(([i, w]) => (
          <g key={i} clipPath={i ? `url(#w1${uid})` : undefined} mask={i ? undefined : `url(#w0${uid})`}>
            <g transform={`matrix(${w.a} 0 0 1 ${w.b} 0)`}>{n}</g>
          </g>
        ))
      : n;
  const HEAD_PART = new Set<keyof typeof DOG_VEC>(["cabeca", "orelhaE", "orelhaD"]);
  const part = (k: keyof typeof DOG_VEC, style?: CSSProperties) => ghost ? null : (
    <DogPartShape k={k} c={dogC} shade={`v${uid}`} style={style} vec={HEAD_PART.has(k) ? G.vec : B.vec} />
  );
  const wetStyle: CSSProperties | undefined = wet
    ? { filter: "saturate(0.88) brightness(0.94)" }
    : undefined;
  const heldItem = !!outfit.acessorio && itemById(outfit.acessorio)?.base === "segurar";
  const armsBusy =
    holds ||
    (!!outfit.acessorio && itemById(outfit.acessorio)?.base === "segurar");
  const happy =
    !asleep &&
    (mood === "feliz" ||
      mood === "animado" ||
      mood === "risada" ||
      mood === "comendo" ||
      mood === "amor" ||
      pose === "festa" ||
      pose === "pular" ||
      pose === "rolar");

  // classes de animação de cada parte
  // na Lua (gravidade zero) orelhas, bracinhos e rabo boiam devagar, cada um no seu ritmo
  const armCls = (side: "l" | "r") =>
    pose === "lua"
      ? `dog-arm dog-zg-arm-${side}`
      : pose === "meditar"
      ? `dog-arm dog-med-${side}`
      : pose === "festa" || pose === "pular"
      ? `dog-arm dog-cheer-${side}`
      : pose === "rolar"
        ? `dog-arm dog-paddle-${side}`
        : pose === "tchau"
          ? side === "l"
            ? "dog-arm dog-wave"
            : "dog-arm"
          : holds
            ? `dog-arm dog-hold-${side}`
            : idle && !asleep && !armsBusy
              ? `dog-arm dog-arm-idle-${side}`
              : "dog-arm";
  const tailCls = pose === "lua"
    ? "dog-tail dog-zg-tail"
    : asleep
    ? "dog-tail"
    : happy
      ? "dog-tail dog-wag-fast"
      : idle
        ? "dog-tail dog-wag"
        : "dog-tail";
  const headCls = asleep
    ? "dog-head"
    : pose === "comer"
      ? "dog-head dog-chew"
      : idle || pose
        ? "dog-head dog-head-idle"
        : "dog-head";
  const earCls = (side: "l" | "r") =>
    pose === "lua"
      ? `dog-ear dog-zg-ear-${side}`
      : asleep
      ? "dog-ear"
      : pose === "pular" || pose === "festa" || pose === "rolar"
        ? `dog-ear dog-flap-${side}`
        : idle
          ? `dog-ear dog-ear-${side}`
          : "dog-ear";
  const hood = outfit.chapeu === "capuz-dino";
  // o capuz de dino veste a cabeça igual ao capuz da fantasia de dino (rostinho na abertura, orelhas guardadas
  // dentro): fica do mesmo jeito de frente, de três-quartos e em toda animação.
  const headCostume = costume ?? (hood ? costumeOf("macacao-dino") : null);
  const headCostumeId = nova ? null : costume ? outfit.roupa : "macacao-dino";
  const earL = (
    <g className={earCls("l")} style={pivot(G.piv.earL)}>
      {part("orelhaE", wetStyle)}
    </g>
  );
  const earR = (
    <g className={earCls("r")} style={pivot(G.piv.earR)}>
      {part("orelhaD", wetStyle)}
    </g>
  );
  /** Roupas pintadas que já trazem o próprio rabinho: o dele fica escondido. */
  const ownTail = outfit.roupa === "macacao-dino" || outfit.roupa === "moletom-urso";
  const bodyCls =
    pose === "meditar"
      ? "dog-med-breathe"
      : pose === "lua"
      ? "hami-breathe"
      : pose === "pular"
        ? "dog-hop"
        : pose === "rolar"
          ? "dog-roll"
          : idle && !asleep
            ? "hami-breathe"
            : asleep
              ? "hami-sleep"
              : "";

  // o bracinho levantado (acenando, festa, pulando) fica na frente da cabeça para aparecer
  const armUp = B.is3q && (pose === "tchau" || pose === "festa" || pose === "pular");
  const arm = (s: "l" | "r") => (
            <g
              key={s}
              className={armCls(s)}
              style={pivot(s === "l" ? B.piv.armL : B.piv.armR)}
            >
              {part(s === "l" ? "bracoE" : "bracoD", wetStyle)}
              {!ghost && <path d={sleeve && s === "r" ? PAW_LINE_SLEEVE_R : PAW_LINE[s]} fill="none" stroke={shadeHex(dogC.ear, 0.08)} strokeWidth="1.15" strokeLinecap="round" opacity="0.9" />}
              {sleeve && (
                <g clipPath={`url(#a${s}${uid})`}>
                  <g clipPath={`url(#sl${s}${uid})`} filter={`url(#t${uid})`}>
                    <rect x="20" y="90" width="160" height="70" fill={sleeve} />
                    {/* manga macia: um fio clarinho no braço todo (separa da blusa) e a beirada só por fora e embaixo
                        (sem "tampa" escura no ombro, que deixava a manga com cara de tubo solto) */}
                    <path
                      d={s === "l" ? B.vec.bracoE.fill : B.vec.bracoD.fill}
                      fill="none"
                      stroke={shadeHex(sleeve, 0.12)}
                      strokeWidth="2.4"
                      opacity="0.55"
                    />
                    <path
                      d={SLEEVE_EDGE[s]}
                      fill="none"
                      stroke={shadeHex(sleeve, 0.16)}
                      strokeWidth="3.4"
                      strokeLinecap="round"
                    />
                  </g>
                  <path
                    d={B.cuff[s]}
                    fill="none"
                    stroke={shadeHex(sleeve, 0.2)}
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </g>
              )}
            </g>
  );
  const clothFill = (children: ReactNode) => (
    <g clipPath={`url(#cb${uid})`}>
      <g clipPath={costume ? undefined : `url(#ch${uid})`}>{children}</g>
    </g>
  );

  return (
    <GeoCtx.Provider value={G}>
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      role="img"
      aria-label={label ?? "Mascote"}
      className={`block overflow-visible ${G.is3q ? "dog-3q " : ""}dog-front${motion ? "" : " pet-frozen"}`}
    >
      <defs>
        <clipPath id={`cb${uid}`}>
          <path d={B.vec.corpo.fill} />
          {dress && <path d={B.skirt} />}
        </clipPath>
        <clipPath id={`nc${uid}`}>
          <path d={B.vec.corpo.fill} />
          {skirtOf(nova) && <path d={skirtOf(nova)!} />}
        </clipPath>
        <clipPath id={`ch${uid}`}>
          <path d={dress ? HEM_DRESS : HEM_TOP} />
        </clipPath>
        {/* vestido: só o contorno de fora (corpo + saia juntos), sem as perninhas aparecendo por dentro da saia */}
        {dress && (
          <>
            <mask id={`ms${uid}`} maskUnits="userSpaceOnUse" x="-50" y="-50" width="300" height="300">
              <rect x="-50" y="-50" width="300" height="300" fill="#fff" />
              <path d={B.skirt} fill="#000" />
            </mask>
            <mask id={`mb${uid}`} maskUnits="userSpaceOnUse" x="-50" y="-50" width="300" height="300">
              <rect x="-50" y="-50" width="300" height="300" fill="#fff" />
              <path d={B.vec.corpo.fill} fill="#000" />
            </mask>
          </>
        )}
        <clipPath id={`hd${uid}`}>
          <path d={G.vec.cabeca.fill} />
        </clipPath>
        {(["l", "r"] as const).map((s) => (
          <clipPath key={s} id={`a${s}${uid}`}>
            <path d={s === "l" ? B.vec.bracoE.fill : B.vec.bracoD.fill} />
          </clipPath>
        ))}
        {(["l", "r"] as const).map((s) => (
          <clipPath key={`s${s}`} id={`sl${s}${uid}`}>
            <path d={B.sleeve[s]} />
          </clipPath>
        ))}
        {/* as duas metades do corpo virado se sobrepõem bem e a de cá some aos pouquinhos por cima da de lá:
            sem emenda (o brilho do tecido marca qualquer borda cortada) */}
        <linearGradient id={`wf${uid}`} gradientUnits="userSpaceOnUse" x1={WARP_3Q[0].x1} x2={WARP_3Q[0].x1 + 3.5} y1="0" y2="0">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id={`w0${uid}`} maskUnits="userSpaceOnUse" x="-40" y="-20" width={WARP_3Q[0].x1 + 54} height="240">
          <rect x="-40" y="-20" width={WARP_3Q[0].x1 + 54} height="240" fill={`url(#wf${uid})`} />
        </mask>
        <clipPath id={`w1${uid}`}>
          <rect x={WARP_3Q[1].x0 - 14} y="-20" width={240 - WARP_3Q[1].x0 + 14} height="240" />
        </clipPath>
        {/* tudo abaixo do queixo: os colares saem de trás da cabeça */}
        <clipPath id={`n${uid}`}>
          <path d="M0 200 V100 H40 Q100 116 160 100 H200 V200 Z" />
        </clipPath>
        <linearGradient id={`c${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000000" stopOpacity="0.12" />
          <stop offset="0.3" stopColor="#000000" stopOpacity="0" />
          <stop offset="0.7" stopColor="#FFFFFF" stopOpacity="0.08" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.14" />
        </linearGradient>
        <radialGradient id={`g${uid}`}>
          <stop offset="0%" stopColor="#FFE07A" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFE07A" stopOpacity="0" />
        </radialGradient>
        <FabricFilter id={`t${uid}`} />
        <DogShade id={`v${uid}`} c={dogC} />
        {/* bracinho levantado na frente da cabeça: a raiz (no ombro) some aos pouquinhos, sem marcar costura */}
        <radialGradient id={`ag${uid}`} gradientUnits="userSpaceOnUse" cx="76" cy="106" r="14">
          <stop offset="0.4" stopColor="#000" />
          <stop offset="1" stopColor="#fff" />
        </radialGradient>
        <mask id={`am${uid}`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="240" height="240">
          <rect x="-20" y="-20" width="240" height="240" fill={`url(#ag${uid})`} />
        </mask>
        {/* sombrinha macia que a cabeça faz no peito */}
        <radialGradient id={`q${uid}`}>
          <stop offset="0" stopColor={dogC.rim ?? dogC.line} stopOpacity="0.75" />
          <stop offset="1" stopColor={dogC.rim ?? dogC.line} stopOpacity="0" />
        </radialGradient>
      </defs>
      <g
        transform={
          k < 1
            ? `translate(100 192) scale(${k}) translate(-100 -192)`
            : undefined
        }
      >
        {phase >= 3 && (
          <circle cx="100" cy="104" r="96" fill={`url(#g${uid})`} />
        )}
        <EffectBack id={outfit.efeito} geo={BODY_GEO} uid={uid} />
        {/* sem sombra embaixo dele (fica mais limpo no cenário) */}
        {/* balanço de peso de um pé pro outro (bem lento), por fora da respiração */}
        <g className={idle && !asleep && !pose ? "lb-sway" : undefined} style={{ transformOrigin: "100px 192px" }}>
        <g className={bodyCls} style={{ transformOrigin: "100px 192px" }}>
          {warpBody(<>
          <g filter={`url(#t${uid})`}>
            <g transform={B.body}>
              <Cape id={outfit.roupa} geo={BODY_GEO} />
              <AccessoryBack id={outfit.acessorio} geo={BODY_GEO} />
            </g>
          </g>

          {/* rabo (atrás do corpo) */}
          {!ownTail && <g className={tailCls} style={pivot(B.piv.tail)}>
            {part("rabo", wetStyle)}
            {nova && novaCl?.tail && <NovaRabo n={nova} pose="pe" />}
          </g>}

          {/* corpo */}
          {part("corpo", wetStyle)}
          {!ghost && <path d={PAW_LINE.feet} fill="none" stroke={shadeHex(dogC.ear, 0.08)} strokeWidth="1.15" strokeLinecap="round" opacity="0.9" />}
          {!ghost && <g clipPath={`url(#cb${uid})`}>
            <BodyPattern fur={fur} />
            <ellipse cx="99" cy="108.5" rx="36" ry="8" fill={`url(#q${uid})`} />
          </g>}

          {/* roupa da coleção nova: chapada, recortada no corpo (e na saia, se tiver) */}
          {nova && (
            <g clipPath={`url(#nc${uid})`}>
              <NovaCorpo n={nova} pose="pe" uid={uid} />
            </g>
          )}
          {/* roupa vestindo o corpo, com cara de tecido */}
          {outfit.roupa && !nova && (
            <g filter={`url(#t${uid})`}>
              {clothFill(
                <g>
                  {garment && (
                    <rect
                      x="0"
                      y="80"
                      width="200"
                      height="120"
                      fill={garment}
                    />
                  )}
                  <g transform={B.body}>
                  <Clothes
                    id={outfit.roupa}
                    geo={
                      costume
                        ? {
                            top: 10,
                            w: 60,
                            h: 163,
                            eyeY: 62,
                            hole: { cx: FACE_CX, cy: 70, rx: 47, ry: 28 },
                          }
                        : BODY_GEO
                    }
                  />
                  </g>
                  <rect
                    x="0"
                    y="80"
                    width="200"
                    height="120"
                    fill={`url(#c${uid})`}
                  />
                </g>,
              )}
            </g>
          )}
          {outfit.roupa && garment && (
            <g clipPath={`url(#cb${uid})`}>
              {/* contorno e bainha da roupa, um tom mais escuro */}
              <g clipPath={costume ? undefined : `url(#ch${uid})`}>
                <path
                  d={B.vec.corpo.fill}
                  fill="none"
                  stroke={seam ?? garment}
                  strokeWidth="4.4"
                  mask={dress ? `url(#ms${uid})` : undefined}
                />
                {dress && (
                  <path
                    d={B.skirt}
                    fill="none"
                    stroke={seam ?? garment}
                    strokeWidth="4.4"
                    mask={`url(#mb${uid})`}
                  />
                )}
              </g>
              {!costume && (
                <path
                  d={
                    dress
                      ? "M0 185 C40 186 70 187 100 187 C130 187 160 186 200 185"
                      : "M0 164 C40 170 70 171.5 100 171.5 C130 171.5 160 170 200 164"
                  }
                  fill="none"
                  stroke={seam ?? garment}
                  strokeWidth="2.6"
                />
              )}
              {/* sombrinha do queixo na roupa */}
              <ellipse
                cx="100"
                cy="108"
                rx="34"
                ry="6"
                fill="#5A2E14"
                opacity="0.1"
              />
            </g>
          )}

          {cond === "terra" && (
            <g fill="#8A5A3B" opacity="0.4">
              <ellipse cx="78" cy="160" rx="7" ry="4.5" />
              <ellipse cx="118" cy="176" rx="6" ry="4" />
              <circle cx="128" cy="140" r="3" />
            </g>
          )}
          <PropInHands prop={pose === "segurar" ? undefined : prop} />

          {/* meditando: perninhas cruzadas na frente (posição de lótus), com as solinhas dos pés para cima */}
          {pose === "meditar" && !B.is3q && <LotusLegs c={dogC} />}
          {/* bracinhos (com manga, se a roupa tiver); acenando ou na festa, o da esquerda sobe na frente da orelha */}
          {(["l", "r"] as const).filter((sd) => !(sd === "l" && armUp)).map(arm)}

          </>)}

          {/* cabeça: rostinho, orelhas, chapéu e óculos acompanham */}
          <g className={headCls} style={pivot(G.piv.head)}>
            {/* a orelha de lá fica atrás da cabeça; a de cá, na frente (três-quartos) */}
            {!headCostume && G.is3q && !hood && earL}
            {part("cabeca", wetStyle)}
            {!ghost && <g clipPath={`url(#hd${uid})`}>
              <HeadPattern fur={fur} front={!G.is3q} />
              {wet && <path d={G.vec.cabeca.fill} fill="#5B8FD6" opacity="0.07" />}
              {/* o rostinho desliza mais que a cabeça quando ela vira: dá a sensação de cabeça redonda (3D) */}
              <g className={headCls.includes("idle") ? "dog-face-turn" : undefined}>
                <g transform={G.face}>
                  <DogFace
                    mood={mood}
                    cond={faceCond}
                    young={young}
                    light={!!dogC.dark}
                    muzzle={fur.pattern === "peito" ? fur.patch : undefined}
                  />
                </g>
              </g>
            </g>}
            {!headCostume && !G.is3q && !hood && earL}
            {!headCostume && !hood && earR}
            {cond === "gripado" && condFace && <SickProps />}
            <g filter={`url(#t${uid})`}>
              {headCostume && <path d={G.vec.cabeca.fill} fill={headCostume.c1} />}
              <g transform={`${G.head} ${FACE_T}`}>
                {headCostume && !nova && (
                  <CostumeBack
                    id={headCostumeId}
                    geo={{ ...HEAD_GEO, top: 33, w: 60 }}
                  />
                )}
              </g>
            </g>
            {headCostume && (
              <g>
                {/* abertura do capuz: o rostinho aparece */}
                <clipPath id={`fh${uid}`}>
                  <ellipse cx={FACE_CX} cy="70" rx="46" ry="29" transform={G.face} />
                </clipPath>
                {!ghost && <g clipPath={`url(#fh${uid})`}>
                  {part("cabeca", wetStyle)}
                  <g transform={G.face}>
                    <DogFace
                      mood={mood}
                      cond={faceCond}
                      young={young}
                      light={!!dogC.dark}
                    />
                  </g>
                </g>}
                <ellipse
                  transform={G.face}
                  cx={FACE_CX}
                  cy="70"
                  rx="46"
                  ry="29"
                  fill="none"
                  stroke={shadeHex(headCostume.c1, 0.18)}
                  strokeWidth="3"
                />
              </g>
            )}
            <g filter={`url(#t${uid})`}>
              <g transform={`${G.face} ${FACE_T}`}>
                {<Glasses id={outfit.oculos} eyeY={FACE.eyeY} ex={FACE.ex} temple={G.is3q} />}
              </g>
              <g transform={`${G.head} ${FACE_T}`}>
                <CostumeFront id={headCostumeId} geo={HEAD_GEO} />
                {nova && novaCl && <NovaCapuz n={nova} />}
                {<Hat id={outfit.chapeu} geo={HEAD_GEO} />}
                {prop === "fones" && (
                  <g>
                    <path
                      d={`M44 ${FACE.eyeY - 4} C42 ${HEAD_GEO.top - 22} 158 ${HEAD_GEO.top - 22} 156 ${FACE.eyeY - 4}`}
                      stroke="#5B6BD6"
                      strokeWidth="5.5"
                      strokeLinecap="round"
                      fill="none"
                    />
                    {[-1, 1].map((sd) => (
                      <g key={sd}>
                        <rect
                          x={100 + sd * 56 - 8}
                          y={FACE.eyeY - 16}
                          width="16"
                          height="22"
                          rx="8"
                          fill="#FF8FB1"
                        />
                        <rect
                          x={100 + sd * 56 - 5}
                          y={FACE.eyeY - 13}
                          width="10"
                          height="16"
                          rx="5"
                          fill="#FFFFFF"
                          opacity="0.45"
                        />
                      </g>
                    ))}
                  </g>
                )}
              </g>
            </g>
            {cond === "calor" &&
              [
                [-1, 0.2, 0],
                [1, 0.05, 0.6],
                [1, 0.62, 1.2],
              ].map(([sd, dy, delay], i) => (
                <path
                  key={i}
                  className="drip"
                  style={{ animationDelay: `${delay}s` }}
                  d={`M${G.headBox.cx + sd * (G.headBox.rx - 10)} ${G.headBox.top + 26 + dy * 40} q-4 7 0 10.5 q4 -3.5 0 -10.5 Z`}
                  fill="#BFE6FF"
                  stroke="#7CC4F0"
                  strokeWidth="1"
                />
              ))}
            {wet &&
              [
                [-0.5, 0.1],
                [0.35, 0.05],
                [0.62, 0.42],
                [-0.7, 0.5],
                [0.1, 0.0],
              ].map(([dx, dy], i) => (
                <path
                  key={i}
                  className="drip"
                  style={{ animationDelay: `${i * 0.3}s` }}
                  d={`M${G.headBox.cx + dx * G.headBox.rx} ${G.headBox.top + 12 + dy * 80} q-3.5 6 0 9 q3.5 -3 0 -9 Z`}
                  fill="#8FD0FF"
                  stroke="#5BA9E8"
                  strokeWidth="0.8"
                />
              ))}
          </g>

          {armUp && <g mask={`url(#am${uid})`}>{arm("l")}</g>}

          {/* colares no pescoço e coisinhas na patinha */}
          <g filter={`url(#t${uid})`}>
            {/* de lado, a patinha direita fica um pouco mais para dentro (corpo virado) */}
            <g clipPath={neckItem ? `url(#n${uid})` : undefined} transform={heldItem ? (G.is3q ? "translate(-12 -4)" : "translate(-4 -4)") : undefined}>
              {<Accessory
                id={outfit.acessorio}
                geo={{ top: 93.5, h: 64, w: neckItem ? 44 : 52.6, eyeY: 62 }}
                paw="none"
                head={{ cx: 99, cy: 62, rx: 50, ry: 43 }}
              />}
            </g>
          </g>
          {shine && (
            <g fill="#FFF3A6">
              <path
                className="sparkle"
                d={`M${G.headBox.cx - G.headBox.rx - 4} ${G.headBox.top + 34} l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 Z`}
              />
              <path
                className="sparkle"
                style={{ animationDelay: "0.5s" }}
                d={`M${G.headBox.cx + G.headBox.rx + 4} ${G.headBox.top + 74} l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z`}
              />
              <path
                className="sparkle"
                style={{ animationDelay: "1s" }}
                d={`M${G.headBox.cx + 30} ${G.headBox.top - 2} l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z`}
              />
            </g>
          )}
          {phase >= 3 && <Sparkles top={G.headBox.top} w={G.headBox.rx} />}
          <EffectFront id={outfit.efeito} geo={BODY_GEO} />
        </g>
        </g>
      </g>
      {pose !== 'lua' && <MoodMarks mood={mood} />}
    </svg>
    </GeoCtx.Provider>
  );
}

/**
 * Acabamento das roupas: chapado e limpo (cor lisa, sem textura nem brilho), como as roupinhas dos apps de
 * bichinho. O volume vem das próprias formas (barra, punho e gola num tom mais escuro), não de filtro.
 */
export function FabricFilter({ id }: { id: string }) {
  return (
    // a área do filtro passa da peça (senão corta a borda grossa da armação dos óculos e o arco do fone)
    <filter id={id} x="-25%" y="-25%" width="150%" height="150%">
      <feOffset dx="0" dy="0" />
    </filter>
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
function HeadPattern({ fur, front }: { fur: Fur; front?: boolean }) {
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
    return <path d="M84 30 C80 44 76 58 74 70 L94 70 C92 58 90 44 88 30 Z" fill={fur.patch} opacity="0.9" transform={front ? "translate(13.5 0)" : undefined} />;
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
  const G = useContext(GeoCtx);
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
        {xs.map((x, i) => (
          <DotEye key={x} x={x} k={k} rx={G.eyes[i].rx} ry={G.eyes[i].ry} ink={DOG_INK} up={G.is3q} />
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
      {muzzle && <ellipse cx="97" cy="72" rx="19" ry="13.5" fill={muzzle} transform={G.mouth} />}
      {/* bochechas */}
      {G.cheeks.map((ch) => (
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
          {xs.map((x, i) => (
            <ellipse
              key={x}
              cx={x}
              cy={y}
              rx={G.eyes[i].rx + 1.4}
              ry={G.eyes[i].ry + 1.4}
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
      <g transform={G.mouth}>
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
