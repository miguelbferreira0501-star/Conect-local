// Estados visuais do Lumbi escolhidos pelo contexto (nunca ao acaso). O desenho continua 2D em SVG:
// é o que mantém o mesmo Lumbi em todas as poses, aceita as 280+ roupas encaixadas e roda leve no celular.
import type { PetMood, State } from '../types';

export type PetState = 'dormindo' | 'sonolento' | 'com-fome' | 'sujinho' | 'carente' | 'dia-dificil' | 'comemorando' | 'feliz' | 'tranquilo';

export interface PetContext {
  /** Acabou de concluir uma tarefa ou receber carinho. */
  celebrating?: boolean;
  /** Dia difícil ligado (bateria 1). */
  hardDay?: boolean;
  /** Tarefas do dia: feitas e total. */
  done?: number;
  total?: number;
  /** Hora local (0–23). */
  hour?: number;
}

/** Decide o estado pela ordem do que importa mais agora. */
export function petStateOf(s: State, c: PetContext = {}): PetState {
  const st = s.pet.stats;
  if (s.pet.sleeping) return 'dormindo';
  if (c.celebrating) return 'comemorando';
  // Sono só quando está bem cansado, ou tarde da noite.
  const late = (c.hour ?? 12) >= 22 || (c.hour ?? 12) < 6;
  if (st.energia < 12 || (late && st.energia < 40)) return 'sonolento';
  if (st.saciedade < 25) return 'com-fome';
  if (st.limpeza < 25) return 'sujinho';
  if (c.hardDay && !c.done) return 'dia-dificil';
  if (st.felicidade < 35) return 'carente';
  if ((c.hour ?? 12) >= 22 && c.total && c.done === c.total) return 'sonolento';
  if (c.total && c.done === c.total) return 'feliz';
  return c.hardDay ? 'tranquilo' : 'feliz';
}

export const MOOD_OF: Record<PetState, PetMood> = {
  dormindo: 'dormindo',
  sonolento: 'sono',
  'com-fome': 'boca',
  sujinho: 'surpreso',
  carente: 'calmo',
  'dia-dificil': 'calmo',
  comemorando: 'animado',
  feliz: 'feliz',
  tranquilo: 'calmo',
};

export const petMoodOf = (s: State, c?: PetContext): PetMood => MOOD_OF[petStateOf(s, c)];

export type BondLevel = 'radiante' | 'feliz' | 'saudade' | 'tristinho';
export interface Bond {
  level: BondLevel;
  /** 0 a 1: quanto das missões dos últimos 3 dias foram feitas. */
  score: number;
  label: string;
  mood: PetMood;
  /** Frase curta explicando o porquê (sem culpa). */
  why: string;
}

/** Humor do Lumbi pelas missões dos últimos 3 dias (hoje só ajuda: o que falta hoje ainda não pesa). */
export function bondOf(s: State, today: string, prev: (n: number) => string, tasksOn: (key: string) => { id: string; createdAt: string }[]): Bond {
  let done = 0;
  let total = 0;
  for (const n of [1, 2]) {
    const key = prev(n);
    const day = s.days[key];
    const list = tasksOn(key).filter((t) => t.createdAt.slice(0, 10) <= key);
    total += list.length;
    done += list.filter((t) => day?.done && t.id in day.done).length;
  }
  const dt = s.days[today];
  const doneToday = tasksOn(today).filter((t) => dt?.done && t.id in dt.done).length;
  done += doneToday;
  total += doneToday;
  const hard = dt?.battery === 1;
  if (!total) {
    return { level: 'feliz', score: 0.6, label: 'Feliz', mood: 'feliz', why: `Fazendo missões, o ${s.pet.name} fica cada vez mais feliz.` };
  }
  let score = done / total;
  if (hard) score = Math.max(score, 0.3);
  const n = s.pet.name;
  if (score >= 0.8) return { level: 'radiante', score, label: 'Radiante', mood: 'animado', why: `Você fez ${done} de ${total} missões nos últimos dias. O ${n} está orgulhoso de você!` };
  if (score >= 0.5) return { level: 'feliz', score, label: 'Feliz', mood: 'feliz', why: `${done} de ${total} missões nos últimos dias. Mais uma e ele fica radiante.` };
  if (score >= 0.25 || hard)
    return { level: 'saudade', score, label: 'Com saudade', mood: 'calmo', why: hard ? `Ele entende que hoje está difícil. Uma missão leve já alegra ele.` : `Ele sente sua falta. Uma missão pequena já anima o ${n}.` };
  return { level: 'tristinho', score, label: 'Tristinho', mood: 'manha', why: `Faz uns dias sem missões. Que tal uma bem pequena para o ${n} sorrir?` };
}
