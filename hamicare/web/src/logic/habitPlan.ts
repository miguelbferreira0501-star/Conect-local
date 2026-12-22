// Plano de hábitos do começo, montado a partir das respostas: o que mais pesa hoje, como anda o sono,
// a rotina e a melhor hora do dia. Segue o que funciona para quem está num momento difícil:
// poucos hábitos, bem pequenos, cada um num momento certo do dia e com o porquê explicado
// (ativação comportamental, higiene do sono, respiração lenta, conexão, autocompaixão).
// Não promete cura: é um apoio para a rotina.
import { libById } from '../data/tasks';
import type { DayPart } from '../types';

export type Challenge = 'ansiedade' | 'desanimo' | 'sono' | 'energia' | 'foco' | 'autoestima' | 'solidao' | 'estresse';
export type SleepAns = 'bem' | 'demora' | 'acorda' | 'cansada';
export type RoutineAns = 'fora' | 'casa' | 'cuidando' | 'varia';
export type BestTime = DayPart | 'varia';

export const CHALLENGES: { id: Challenge; label: string }[] = [
  { id: 'ansiedade', label: 'Ansiedade' },
  { id: 'desanimo', label: 'Desânimo ou tristeza' },
  { id: 'sono', label: 'Dormir mal' },
  { id: 'energia', label: 'Pouca energia' },
  { id: 'foco', label: 'Procrastinar' },
  { id: 'autoestima', label: 'Autoestima' },
  { id: 'solidao', label: 'Me sentir sozinha' },
  { id: 'estresse', label: 'Estresse e correria' },
];

/** Hábitos pequenos para cada desafio, do mais importante para o menos. */
const FOR: Record<Challenge, string[]> = {
  ansiedade: ['respirar', 'aterrar', 'preocupacao'],
  desanimo: ['janela', 'caminhar-5', 'gosto'],
  sono: ['sem-tela-noite', 'acordar-hora', 'janela'],
  energia: ['agua-acordar', 'janela', 'espreguicar'],
  foco: ['planejar', 'pausa'],
  autoestima: ['gentil-comigo', 'agradecer'],
  solidao: ['conversar', 'elogio'],
  estresse: ['pausa', 'respirar', 'alongar-leve'],
};
const FOR_SLEEP: Record<SleepAns, string | null> = { bem: null, demora: 'sem-tela-noite', acorda: 'preocupacao', cansada: 'acordar-hora' };
const FOR_ROUTINE: Record<RoutineAns, string | null> = { fora: 'pausa', casa: 'caminhar-5', cuidando: 'descansar', varia: null };

/** O momento natural de cada hábito (os que não estão aqui cabem a qualquer hora). */
const PART: Record<string, DayPart> = {
  'agua-acordar': 'manha', janela: 'manha', espreguicar: 'manha', 'cama-arrumar': 'manha', planejar: 'manha', 'acordar-hora': 'manha', sorrir: 'manha',
  pausa: 'tarde', conversar: 'tarde', elogio: 'tarde', gosto: 'tarde', descansar: 'tarde',
  'sem-tela-noite': 'noite', preocupacao: 'noite', gratidao: 'noite', sentir: 'noite', agradecer: 'noite', 'gentil-comigo': 'noite', musica: 'noite', diario: 'noite',
};

/** Por que cada hábito está no plano, em palavras simples. */
const WHY: Record<string, string> = {
  agua: 'Beber água ajuda na disposição e na concentração.',
  sorrir: 'Um gesto pequeno que lembra o corpo de relaxar.',
  respirar: 'Respirar devagar acalma o corpo quando a ansiedade sobe.',
  aterrar: 'Voltar a atenção para os sentidos ajuda a sair do turbilhão.',
  preocupacao: 'Tirar as preocupações da cabeça e deixar no papel alivia antes de dormir.',
  janela: 'A luz da manhã ajuda o humor e acerta o relógio do corpo.',
  'caminhar-5': 'Mexer o corpo, mesmo pouquinho, melhora o humor.',
  gosto: 'Fazer algo gostoso, mesmo sem vontade, ajuda a vontade a voltar.',
  'sem-tela-noite': 'Menos tela à noite ajuda o sono a chegar.',
  'acordar-hora': 'Acordar no mesmo horário é o que mais organiza o sono.',
  'agua-acordar': 'Começar o dia com água dá um empurrãozinho de energia.',
  espreguicar: 'Acorda o corpo com carinho, sem esforço.',
  planejar: 'Três passos claros tiram o peso de “tem coisa demais”.',
  pausa: 'Pausas curtas renovam a atenção e baixam o estresse.',
  'gentil-comigo': 'Falar consigo com gentileza fortalece a autoestima.',
  agradecer: 'Reconhecer o próprio esforço, um dia de cada vez.',
  conversar: 'Conversar com alguém é um dos maiores protetores do humor.',
  elogio: 'Um gesto gentil aproxima e faz bem para os dois lados.',
  'alongar-leve': 'Solta a tensão que o estresse acumula no pescoço e nos ombros.',
  descansar: 'Quem cuida de alguém também precisa de pausa, sem culpa.',
  gratidao: 'Guardar uma coisa boa treina o olhar para o que deu certo.',
  'dancar-1': 'Música e movimento juntos levantam o astral.',
  'cama-arrumar': 'Uma pequena vitória logo cedo.',
  dentes: 'Cuidar do básico também é cuidar de você.',
  sentir: 'Dar nome ao que sente ajuda a entender e acolher.',
  musica: 'Música calma ajuda a desacelerar.',
  lixo: 'Uma tarefinha rápida que deixa a casa mais leve.',
};
const WHY_DEFAULT = 'Um passinho pequeno que, repetido, vira hábito.';

export interface PlanAnswers {
  minutes: number;
  feeling: number;
  challenges?: Challenge[];
  sleep?: SleepAns;
  routine?: RoutineAns;
  bestTime?: BestTime;
}

export interface PlanItem {
  id: string;
  part?: DayPart;
  why: string;
}

/** Quantos hábitos cabem: poucos de propósito (menos ainda num dia difícil). */
export const planSize = (a: PlanAnswers) => (a.feeling <= 2 || a.minutes <= 5 ? 5 : a.minutes <= 15 ? 6 : 7);

/**
 * Junta o plano leve das áreas (`base`) com os hábitos dos desafios, do sono e da rotina,
 * coloca cada um no seu momento do dia e explica o porquê.
 */
export function habitPlan(a: PlanAnswers, base: string[]): PlanItem[] {
  const ch = a.challenges ?? [];
  const extra = [a.sleep ? FOR_SLEEP[a.sleep] : null, a.routine ? FOR_ROUTINE[a.routine] : null].filter(Boolean) as string[];
  const rest = base.filter((id) => id !== 'agua' && id !== 'sorrir');
  const order = [
    'agua',
    'sorrir',
    ...ch.map((c) => FOR[c][0]),
    ...extra,
    ...rest.slice(0, 2),
    ...ch.map((c) => FOR[c][1]),
    ...ch.map((c) => FOR[c][2]),
    ...rest.slice(2),
  ].filter((id): id is string => !!id && !!libById(id));
  const size = ch.length || extra.length ? planSize(a) : base.length;
  const ids = [...new Set(order)].slice(0, size);
  const sleepy = a.sleep === 'demora' || ch.includes('sono');
  return ids.map((id) => {
    const fixed = id === 'respirar' && sleepy ? 'noite' : PART[id];
    const part = fixed ?? (a.bestTime && a.bestTime !== 'varia' ? a.bestTime : undefined);
    return { id, part, why: WHY[id] ?? WHY_DEFAULT };
  });
}
