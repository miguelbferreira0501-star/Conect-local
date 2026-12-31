// Lumbi na tela de bloqueio do celular (só no app instalado).
// Android: um cartão fixo e silencioso (notificação) e, se a pessoa quiser, o papel de parede com o Lumbi dela no
// quintal, que vira noite às 18 h. iPhone: o widget da tela de bloqueio (ios/App/HamiWidget).
// As imagens são desenhadas aqui, com a pelagem e a roupa dele, e o plugin HamiWidget guarda no aparelho.
import { createRoot } from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import { Hamster } from '../components/Hamster';
import { desenhaPet } from '../components/StillPet';
import dia from '../assets/cenarios/bloqueio-dia.svg';
import noite from '../assets/cenarios/bloqueio-noite.svg';
import { FALAS_TELA } from '../data/falasTela';
import { isNativeApp, nativePlatform } from './native';
import { askNativePermission } from './nativeReminders';
import { getState, watchState } from './store';
import { HamiWidget } from './widget';
import type { PetMood, State } from '../types';

export interface TelaStatus {
  /** Cartão fixo ligado (Android). */
  card: boolean;
  /** Papel de parede ligado e ainda o nosso (Android). */
  wall: boolean;
  /** O celular está com as notificações do Lumbi bloqueadas (Android). */
  blocked: boolean;
  /** Este app veio com o widget do iPhone. */
  widget: boolean;
  /** O widget já está na tela de bloqueio do iPhone. */
  placed: boolean;
}
const NADA: TelaStatus = { card: false, wall: false, blocked: false, widget: false, placed: false };
const temPlugin = () => isNativeApp() && Capacitor.isPluginAvailable('HamiWidget');

export async function telaStatus(): Promise<TelaStatus> {
  if (!temPlugin()) return NADA;
  try {
    return { ...NADA, ...(await HamiWidget.lockStatus()) };
  } catch {
    return NADA; // app antigo, sem esta parte
  }
}

// ---------- desenho ----------

const carrega = async (src: string) => {
  const i = new Image();
  i.src = src;
  await i.decode();
  return i;
};
const TAM = 200;
/** O Lumbi da pessoa, parado e de frente, em 5 pontos por px (margem de 30 dos lados e 60 em cima). */
async function lumbi(s: State, mood: PetMood) {
  const casa = document.createElement('div');
  casa.style.cssText = 'position:fixed;left:-9999px;top:0;width:200px;pointer-events:none';
  casa.setAttribute('aria-hidden', 'true');
  document.body.appendChild(casa);
  const raiz = createRoot(casa);
  try {
    raiz.render(<Hamster fur={s.pet.fur} phase={s.pet.phase} outfit={s.pet.outfit} size={TAM} idle={false} mood={mood} label="" />);
    for (let i = 0; i < 40 && !casa.querySelector('svg'); i++) await new Promise((ok) => setTimeout(ok, 25));
    return await desenhaPet(casa.querySelector('svg')!, TAM, 5);
  } finally {
    raiz.unmount();
    casa.remove();
  }
}
const folha = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  return [c, g] as const;
};
const base64 = (c: HTMLCanvasElement, tipo = 'image/jpeg') => c.toDataURL(tipo, 0.9).split(',')[1];

/** Onde ele fica no cenário de 540×1200: largura do quadro dele e a altura dos pés. */
export const LUGAR = { w: 330, pe: 952 };
/** Cenário em pé (1080×2400) com o Lumbi no gramado. */
async function parede(cena: string, pet: HTMLCanvasElement) {
  const [c, g] = folha(1080, 2400);
  g.drawImage(await carrega(cena), 0, 0, 1080, 2400);
  const w = LUGAR.w * 2 * (pet.width / (TAM * 5));
  const h = (w * pet.height) / pet.width;
  g.drawImage(pet, (1080 - w) / 2, LUGAR.pe * 2 - h, w, h);
  return c;
}

/** Cartão aberto (2:1): um pedaço do mesmo quintal, com ele inteiro (e folga para chapéu). */
async function cartao(cena: string, pet: HTMLCanvasElement) {
  const [c, g] = folha(1024, 512);
  const img = await carrega(cena);
  const k = img.naturalWidth / 540;
  g.drawImage(img, 0, 706 * k, 540 * k, 270 * k, 0, 0, 1024, 512);
  const h = 500;
  const w = (h * pet.width) / pet.height;
  g.drawImage(pet, (1024 - w) / 2, 474 - h, w, h);
  return c;
}

/** Todas as imagens da tela de bloqueio, em base64. */
export async function artesDaTela(s: State = getState()) {
  const [acordado, sono] = [await lumbi(s, 'feliz'), await lumbi(s, 'sono')];
  const [pd, pn, cd, cn] = await Promise.all([parede(dia, acordado), parede(noite, sono), cartao(dia, acordado), cartao(noite, sono)]);
  // retrato redondo do cartão: a cabeça (com chapéu) num fundo verde
  const [r, rg] = folha(256, 256);
  rg.fillStyle = '#C8F299';
  rg.beginPath();
  rg.arc(128, 128, 128, 0, 7);
  rg.fill();
  rg.clip();
  rg.drawImage(acordado, 125, 60, 1050, 1050, 4, 14, 248, 248);
  return { rosto: base64(r, 'image/png'), cartaoDia: base64(cd), cartaoNoite: base64(cn), paredeDia: base64(pd), paredeNoite: base64(pn) };
}

// ---------- ligar, desligar e manter em dia ----------

const visual = (s: State) => JSON.stringify([s.pet.name, s.pet.fur, s.pet.phase, s.pet.outfit]);
const CHAVE = 'lumbi:tela-visual';
const guarda = (v: string) => {
  try {
    localStorage.setItem(CHAVE, v);
  } catch {
    /* sem armazenamento: redesenha na próxima */
  }
};
async function manda(o: { card?: boolean; wall?: boolean }) {
  const s = getState();
  const a = await artesDaTela(s);
  const r = await HamiWidget.lockSet({ ...o, name: s.pet.name || 'Lumbi', falas: FALAS_TELA, ...a });
  guarda(visual(s));
  return r;
}

export type Resultado = 'ok' | 'bloqueado' | 'erro';
/** Liga ou desliga o cartão do Lumbi na tela de bloqueio (Android). Pede a permissão de notificações se faltar. */
export async function ligaCartao(on: boolean): Promise<Resultado> {
  try {
    if (!on) return (await HamiWidget.lockSet({ card: false })).ok ? 'ok' : 'erro';
    if ((await askNativePermission()) !== 'granted') return 'bloqueado';
    return (await manda({ card: true })).ok ? 'ok' : 'bloqueado';
  } catch {
    return 'erro';
  }
}
/** Põe ou tira o papel de parede do Lumbi, só na tela de bloqueio (Android). */
export async function ligaParede(on: boolean): Promise<Resultado> {
  try {
    return (on ? await manda({ wall: true }) : await HamiWidget.lockSet({ wall: false })).ok ? 'ok' : 'erro';
  } catch {
    return 'erro';
  }
}

/** Trocou de roupa, pelagem ou nome? Quando a pessoa sai do app, a tela de bloqueio acompanha. */
export function installTelaBloqueio() {
  if (!temPlugin() || nativePlatform() !== 'android') return;
  let mudou = true;
  let ocupado = false;
  watchState(() => (mudou = true));
  document.addEventListener('visibilitychange', async () => {
    if (!document.hidden || !mudou || ocupado) return;
    mudou = false;
    let antes: string | null = null;
    try {
      antes = localStorage.getItem(CHAVE);
    } catch {
      /* sem armazenamento */
    }
    if (antes === visual(getState())) return;
    ocupado = true;
    try {
      const st = await telaStatus();
      if (st.card || st.wall) await manda({});
    } catch {
      mudou = true;
    } finally {
      ocupado = false;
    }
  });
}
