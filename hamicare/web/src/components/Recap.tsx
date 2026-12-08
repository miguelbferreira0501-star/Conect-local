// Retrospectiva do mês (estilo stories): telas que passam sozinhas (toque na direita avança, na esquerda
// volta) com os números bonitos do mês e, no fim, um cartão para compartilhar nos stories.
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Share2, X } from "lucide-react";
import { Hamster } from "./Hamster";
import { PetAct, type Trick } from "./LivePet";
import { useCountUp } from "./Celebrate";
import { svgToImage } from "./PoseSnap";
import { toast } from "./ui";
import { play } from "../lib/sound";
import { recapOf, type Recap } from "../lib/recap";
import { seeRecap, todayKey, useApp } from "../lib/store";
import type { PetMood } from "../types";
import { ILUSTRA, furLikeArt } from "../lib/ilustra";

interface Slide {
  id: string;
  bg: string;
  ink: string;
  eyebrow: string;
  big?: string;
  title: string;
  text: string;
  mood: PetMood;
  /** Animação do Lumbi nesta tela. */
  act?: Trick;
  /** Número grande que sobe contando (no lugar de `big`). */
  num?: number;
  /** Texto depois do número ("x", "🔥"). */
  unit?: string;
  /** Enfeites do fundo. */
  deco?: "estrelas" | "bolhas" | "coracoes" | "folhas" | "fogo";
  /** Cena pintada de fundo (só com a pelagem das ilustrações) e a cor do texto por cima dela. */
  art?: string;
  artInk?: string;
}

function slidesOf(r: Recap, pet: string, current: boolean): Slide[] {
  const out: Slide[] = [
    {
      id: "oi",
      art: ILUSTRA.recapCapa, artInk: "#fff",
      act: "acenar", deco: "estrelas",
      bg: "radial-gradient(120% 80% at 50% 0%, #ffd1f0 0%, transparent 55%), linear-gradient(165deg, #7c5cff 0%, #c86bff 45%, #ff7eb6 100%)",
      ink: "#fff",
      eyebrow: "Sua retrospectiva",
      title: `O seu ${r.monthName}`,
      text: `${pet} guardou tudo o que vocês viveram juntos neste mês. Vem ver!`,
      mood: "risada",
    },
    {
      id: "dias",
      act: "carinho", deco: "estrelas", num: r.daysCared,
      bg: "radial-gradient(110% 70% at 80% 10%, #fff1a8 0%, transparent 50%), linear-gradient(165deg, #ffbe3d 0%, #ff8a3d 50%, #ff5f6d 100%)",
      ink: "#fff",
      eyebrow: "Constância",
      big: String(r.daysCared),
      title:
        r.daysCared === 1 ? "dia cuidando de você" : "dias cuidando de você",
      text: `${current ? `Neste mês, até agora, você apareceu em ${r.daysCared} ${r.daysCared === 1 ? 'dia' : 'dias'}` : `De ${r.daysInMonth} dias do mês, você apareceu em ${r.daysCared}`}. Foram ${r.tasks} ${r.tasks === 1 ? "tarefa feita" : "tarefas feitas"}!`,
      mood: "amor",
    },
  ];
  if (r.bestRun >= 2)
    out.push({
      id: "run",
      art: ILUSTRA.recapSequencia, artInk: "#6a2f12",
      act: "comemora", deco: "fogo", num: r.bestRun, unit: " 🔥",
      bg: "radial-gradient(100% 70% at 50% 100%, #ffd23f 0%, transparent 55%), linear-gradient(170deg, #ff6a3d 0%, #ff3d6e 60%, #c2185b 100%)",
      ink: "#fff",
      eyebrow: "Sequência",
      big: `${r.bestRun} 🔥`,
      title: "dias seguidos, o seu recorde do mês",
      text: "Um dia de cada vez, e olha só onde você chegou.",
      mood: "risada",
    });
  if (r.waterCups > 0)
    out.push({
      id: "agua",
      art: ILUSTRA.recapAgua, artInk: "#0f5446",
      act: "musica", deco: "bolhas", num: r.waterCups,
      bg: "radial-gradient(110% 70% at 20% 0%, #b9f3ff 0%, transparent 50%), linear-gradient(165deg, #4fd1ff 0%, #3f8cff 55%, #5a5cf0 100%)",
      ink: "#fff",
      eyebrow: "Água",
      big: `${r.waterCups}`,
      title: r.waterCups === 1 ? "copo de água" : "copos de água",
      text: `Isso dá uns ${String(r.waterL).replace(".", ",")} litros! ${pet} bebeu um golinho junto em cada um.`,
      mood: "feliz",
    });
  if (r.mood)
    out.push({
      id: "humor",
      art: ILUSTRA.recapHumor, artInk: "#1d3a66",
      act: "coracao", deco: "coracoes",
      bg: "radial-gradient(110% 70% at 80% 0%, #fff 0%, transparent 50%), linear-gradient(165deg, #ffd3e6 0%, #ffa6c9 55%, #ff7fb0 100%)",
      ink: "#5a2440",
      eyebrow: "Seu humor",
      big: r.mood.emoji,
      title: `"${r.mood.label}"`,
      text: `Foi o que você mais marcou: ${r.mood.days} ${r.mood.days === 1 ? "vez" : "vezes"}.${r.emotion ? ` E a emoção que mais apareceu foi ${EMO[r.emotion.name] ?? r.emotion.name.toLowerCase()}.` : ""}`,
      mood: "amor",
    });
  if (r.topTask)
    out.push({
      id: "habito",
      act: "danca", deco: "folhas", num: r.topTask.times, unit: "x",
      bg: "radial-gradient(110% 70% at 50% 0%, #e6ffb3 0%, transparent 55%), linear-gradient(165deg, #6edc5f 0%, #2fbf8f 55%, #1d9a9a 100%)",
      ink: "#fff",
      eyebrow: "Hábito favorito",
      big: `${r.topTask.times}x`,
      title: r.topTask.title,
      text: "Foi o cuidado que mais apareceu no seu mês. Que hábito bonito!",
      mood: "risada",
    });
  if (r.trips > 0)
    out.push({
      id: "viagem",
      act: "estrela", deco: "estrelas", num: r.trips,
      bg: "radial-gradient(90% 60% at 70% 10%, #a88bff 0%, transparent 55%), linear-gradient(170deg, #4a3fc9 0%, #2c2f8f 60%, #1b1d5e 100%)",
      ink: "#fff",
      eyebrow: "Viagens",
      big: String(r.trips),
      title: r.trips === 1 ? `viagem do ${pet}` : `viagens do ${pet}`,
      text: r.place
        ? `O lugar favorito foi ${r.place}. Cada viagem foi graças a você!`
        : "Cada viagem foi graças às suas tarefas!",
      mood: "feliz",
    });
  if (r.journal > 0)
    out.push({
      id: "diario",
      act: "curioso", deco: "folhas", num: r.journal,
      bg: "radial-gradient(110% 70% at 20% 0%, #fff0c2 0%, transparent 55%), linear-gradient(165deg, #ffc46b 0%, #f39a5b 55%, #e0706a 100%)",
      ink: "#fff",
      eyebrow: "Diário",
      big: String(r.journal),
      title: r.journal === 1 ? "página no diário" : "páginas no diário",
      text: "Escrever sobre o que a gente sente é um jeito lindo de se cuidar.",
      mood: "amor",
    });
  out.push({
    id: "fim",
      deco: "coracoes",
    bg: "radial-gradient(120% 80% at 50% 0%, #ffd1f0 0%, transparent 55%), linear-gradient(165deg, #7c5cff 0%, #c86bff 45%, #ff7eb6 100%)",
    ink: "#fff",
    eyebrow: `Seu ${r.monthName} em um cartão`,
    title: "Obrigado por cuidar de você",
    text: "Compartilhe nos stories e chame alguém para se cuidar junto!",
    mood: "risada",
  });
  return out;
}

const MS = 5500;
const EMO: Record<string, string> = { Ansioso: 'ansiedade', Cansado: 'cansaço', Triste: 'tristeza', Irritado: 'irritação', Sozinho: 'solidão', Calmo: 'calma', Grato: 'gratidão', Animado: 'animação', Orgulhoso: 'orgulho', Esperançoso: 'esperança' };

/** Desenha o cartão do mês (1080×1920) para os stories. */
async function drawCard(
  r: Recap,
  pet: string,
  user: string,
  svg: SVGSVGElement | null,
): Promise<Blob | null> {
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 1920;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 1080, 1920);
  grad.addColorStop(0, "#8f7bf2");
  grad.addColorStop(1, "#ff8fb4");
  g.fillStyle = grad;
  g.fillRect(0, 0, 1080, 1920);
  g.textAlign = "center";
  g.fillStyle = "#fff";
  g.font = "800 46px Nunito, sans-serif";
  g.fillText("MINHA RETROSPECTIVA", 540, 170);
  g.font = "900 104px Nunito, sans-serif";
  g.fillText(r.monthName[0].toUpperCase() + r.monthName.slice(1), 540, 290);
  if (svg) {
    try {
      const img = await svgToImage(svg);
      g.drawImage(img, 290, 330, 500, 500);
    } catch {
      /* sem o desenho: o cartão sai mesmo assim */
    }
  }
  const rows: [string, string][] = (
    [
      [
        `${r.daysCared}`,
        r.daysCared === 1 ? "dia cuidando de mim" : "dias cuidando de mim",
      ],
      [`${r.tasks}`, r.tasks === 1 ? "tarefa feita" : "tarefas feitas"],
      ...(r.bestRun >= 2
        ? [[`${r.bestRun}`, "dias seguidos (recorde)"] as [string, string]]
        : []),
      ...(r.waterCups
        ? [[`${r.waterCups}`, "copos de água"] as [string, string]]
        : []),
      ...(r.trips
        ? [
            [
              `${r.trips}`,
              r.trips === 1 ? `viagem do ${pet}` : `viagens do ${pet}`,
            ] as [string, string],
          ]
        : []),
    ] as [string, string][]
  ).slice(0, 4);
  rows.forEach(([n, label], i) => {
    const x = i % 2 === 0 ? 70 : 560;
    const y = 880 + Math.floor(i / 2) * 300;
    g.fillStyle = "rgba(255,255,255,0.22)";
    if (g.roundRect) {
      g.beginPath();
      g.roundRect(x, y, 450, 260, 48);
      g.fill();
    } else g.fillRect(x, y, 450, 260);
    g.fillStyle = "#fff";
    g.font = "900 120px Nunito, sans-serif";
    g.fillText(n, x + 225, y + 140);
    g.font = "800 38px Nunito, sans-serif";
    g.fillText(label, x + 225, y + 210);
  });
  const fy = 880 + Math.ceil(rows.length / 2) * 300 + 40;
  if (r.mood) {
    g.font = "800 44px Nunito, sans-serif";
    g.fillText(`Humor do mês: ${r.mood.emoji} ${r.mood.label}`, 540, fy + 20);
  }
  g.font = "800 40px Nunito, sans-serif";
  g.fillStyle = "rgba(255,255,255,0.9)";
  g.fillText(
    `${user ? `${user} e ${pet}` : pet} · Lumbi: Self-Care`,
    540,
    1830,
  );
  return new Promise((ok) => c.toBlob(ok, "image/png"));
}

/** O número grande sobe contando, com um pulinho no fim. */
function BigNum({ n, unit }: { n: number; unit?: string }) {
  const v = useCountUp(n, 1100, 450);
  return (
    <p className={`rc-big ${v === n ? "is-done" : ""}`} aria-label={`${n}${unit ?? ""}`}>
      {v}
      {unit && <span className="rc-unit">{unit}</span>}
    </p>
  );
}

const DECO: Record<NonNullable<Slide["deco"]>, string> = {
  estrelas: "✦",
  bolhas: "",
  coracoes: "♥",
  folhas: "❀",
  fogo: "✦",
};
/** Enfeites que flutuam no fundo (formas suaves + símbolos), diferentes em cada tela. */
function Deco({ kind }: { kind?: Slide["deco"] }) {
  if (!kind) return null;
  return (
    <div className={`rc-deco is-${kind}`} aria-hidden="true">
      <span className="rc-blob is-a" />
      <span className="rc-blob is-b" />
      <span className="rc-blob is-c" />
      {Array.from({ length: 9 }, (_, k) => (
        <i key={k}>{DECO[kind]}</i>
      ))}
    </div>
  );
}

/** Calendário do mês: uma bolinha por dia, acesa nos dias de cuidado (acendem uma a uma). */
function MonthDots({ cared, month }: { cared: boolean[]; month: string }) {
  // Começa na coluna do dia da semana do dia 1 (domingo primeiro), como um calendário de verdade.
  const pad = new Date(`${month}-01T12:00:00Z`).getUTCDay();
  return (
    <div className="rc-cal" aria-hidden="true">
      {Array.from({ length: pad }, (_, k) => <span key={`p${k}`} />)}
      {cared.map((on, k) => (
        <i key={k} className={on ? "is-on" : ""} style={{ animationDelay: `${300 + k * 35}ms` }}>
          {k + 1}
        </i>
      ))}
    </div>
  );
}

/** Corrente de foguinhos: um por dia do recorde (até 14). */
function FlameChain({ n }: { n: number }) {
  const shown = Math.min(n, 14);
  return (
    <div className="rc-flames" aria-hidden="true">
      {Array.from({ length: shown }, (_, k) => (
        <i key={k} style={{ animationDelay: `${400 + k * 90}ms` }}>🔥</i>
      ))}
      {n > shown && <b>+{n - shown}</b>}
    </div>
  );
}

export function RecapScreen({
  month,
  onClose,
}: {
  month: string;
  onClose: () => void;
}) {
  const s = useApp();
  const r = useMemo(() => recapOf(s, month), [s, month]);
  const pet = s.pet.name.trim() || "Lumbi";
  const slides = useMemo(() => slidesOf(r, pet, month === todayKey().slice(0, 7)), [r, pet, month]);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const petRef = useRef<HTMLDivElement>(null);
  const sl = slides[Math.min(i, slides.length - 1)];
  const last = i >= slides.length - 1;
  const art = sl.art && furLikeArt(s.pet.fur) ? sl.art : null;

  useEffect(() => {
    // Só o mês que já acabou conta como visto (ver o mês de agora pelo menu não esconde a do mês que vem).
    if (month < todayKey().slice(0, 7)) seeRecap(month);
    play("festa");
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [month]);
  useEffect(() => {
    if (last || paused) return;
    const t = setTimeout(() => setI((x) => x + 1), MS);
    return () => clearTimeout(t);
  }, [i, last, paused]);

  const share = async () => {
    const blob = await drawCard(
      r,
      pet,
      s.profile.name,
      petRef.current?.querySelector("svg") ?? null,
    );
    if (!blob) return toast("Não deu para criar a imagem agora.");
    const file = new File([blob], `retrospectiva-${month}.png`, {
      type: "image/png",
    });
    const nav = navigator as Navigator & {
      canShare?: (d: { files: File[] }) => boolean;
    };
    if (nav.canShare?.({ files: [file] })) {
      await navigator
        .share({ files: [file], title: `Meu ${r.monthName} no Lumbi` })
        .catch(() => {});
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    a.click();
    toast("Imagem guardada! Agora é só postar nos stories.");
  };

  return createPortal(
    <div
      className={`rc ${art ? "has-art" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={`Retrospectiva de ${r.monthName}`}
      style={{ background: sl.bg, color: art ? sl.artInk : sl.ink }}
    >
      {art ? <img className="rc-art" key={`a-${sl.id}`} src={art} alt="" draggable={false} /> : <Deco kind={sl.deco} key={`d-${sl.id}`} />}
      {sl.id === "fim" && <div className="rc-confetti" aria-hidden="true">{Array.from({ length: 18 }, (_, k) => <i key={k} />)}</div>}
      <div className="rc-bars" aria-hidden="true">
        {slides.map((x, k) => (
          <span key={x.id}>
            <i
              className={
                k < i
                  ? "is-done"
                  : k === i
                    ? paused || last
                      ? "is-hold"
                      : "is-now"
                    : ""
              }
              style={k === i ? { animationDuration: `${MS}ms` } : undefined}
              key={k === i ? `${i}` : undefined}
            />
          </span>
        ))}
      </div>
      <button
        className="rc-x"
        onClick={onClose}
        aria-label="Fechar a retrospectiva"
      >
        <X size={22} />
      </button>
      <div
        className="rc-tap"
        onPointerDown={() => setPaused(true)}
        onPointerUp={(e) => {
          setPaused(false);
          const left = e.clientX < window.innerWidth * 0.33;
          if (left) setI((x) => Math.max(0, x - 1));
          else if (!last) setI((x) => x + 1);
        }}
        onPointerLeave={() => setPaused(false)}
      >
        <div className={`rc-in ${sl.id === "fim" ? "is-fim" : ""}`} key={sl.id}>
          <p className="rc-eyebrow">{sl.eyebrow}</p>
          {sl.id === "fim" ? (
            <div className="rc-card">
              <div className="rc-card-pet" ref={petRef}>
                <Hamster
                  fur={s.pet.fur}
                  phase={s.pet.phase}
                  outfit={s.pet.outfit}
                  mood="risada"
                  size={120}
                  idle={false}
                  neutral
                  label=""
                />
              </div>
              <div className="rc-grid">
                <span>
                  <b>{r.daysCared}</b>{r.daysCared === 1 ? "dia" : "dias"}
                </span>
                <span>
                  <b>{r.tasks}</b>{r.tasks === 1 ? "tarefa" : "tarefas"}
                </span>
                <span>
                  <b>{r.bestRun}</b>{r.bestRun === 1 ? "seguido" : "seguidos"}
                </span>
                <span>
                  <b>{r.waterCups}</b>{r.waterCups === 1 ? "copo" : "copos"}
                </span>
              </div>
              {r.mood && (
                <p className="rc-card-mood">
                  {r.mood.emoji} {r.mood.label}
                </p>
              )}
            </div>
          ) : (
            <>
              {!art && (
                <div className="rc-pet">
                  <PetAct t={sl.act ?? "acenar"} size={sl.big || sl.num != null ? 160 : 220} every={4200} quiet />
                </div>
              )}
              {sl.num != null ? (
                <BigNum n={sl.num} unit={sl.unit} />
              ) : (
                sl.big && <p className="rc-big">{sl.big}</p>
              )}
            </>
          )}
          <h2 className="rc-title">{sl.title}</h2>
          {sl.id === "dias" && <MonthDots cared={r.cared} month={r.month} />}
          {sl.id === "run" && <FlameChain n={r.bestRun} />}
          <p className="rc-text">{sl.text}</p>
        </div>
      </div>
      {last && (
        <div className="rc-foot">
          <button className="rc-btn" onClick={share}>
            <Share2 size={20} /> Compartilhar nos stories
          </button>
          <button className="rc-btn is-ghost" onClick={onClose}>
            Fechar
          </button>
        </div>
      )}
    </div>,
    document.body,
  );
}
