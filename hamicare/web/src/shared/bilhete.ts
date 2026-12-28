// "Pede por mim": o Lumbi escreve um bilhete pedindo uma ajuda pela pessoa, e ela manda para quem quiser.
// Os textos são prontos (ninguém escreve texto livre numa página nossa): o app e o servidor usam os mesmos.
export type Need = 'colo' | 'casa' | 'silencio' | 'companhia' | 'conversa' | 'doce';
export type Answer = 'sim' | 'depois' | 'abraco';

export const NEEDS: { id: Need; label: string; art: string; texts: string[] }[] = [
  {
    id: 'colo',
    label: 'Um abraço',
    art: '🤗',
    texts: [
      '{de} não ia pedir, então eu peço: hoje faz falta um abraço bem demorado.',
      'Eu tentei abraçar {de}, mas minhas patinhas são curtas. Você empresta os seus braços?',
      'Missão secreta: dar um abraço em {de} hoje. Nem precisa falar nada.',
    ],
  },
  {
    id: 'casa',
    label: 'Ajuda em casa',
    art: '🏠',
    texts: [
      '{de} não ia pedir, então eu peço: hoje a louça pode ser sua?',
      'Tem muita coisa nas costas de {de}. Você escolhe uma tarefa da casa e resolve hoje?',
      'Eu lavaria a louça, mas a espuma me dá coceira no focinho. Você faz isso por {de} hoje?',
    ],
  },
  {
    id: 'silencio',
    label: 'Um pouco de silêncio',
    art: '🌙',
    texts: [
      'Hoje {de} precisa de um tempinho em silêncio. Não é nada com você, é só cansaço.',
      'Vou ficar de guarda na porta: {de} precisa de meia hora sem ninguém chamar. Você me ajuda?',
      'A cabeça de {de} está cheia hoje. Um pouco de calma por perto já ajuda muito.',
    ],
  },
  {
    id: 'companhia',
    label: 'Companhia',
    art: '☕',
    texts: [
      '{de} não ia pedir, então eu peço: você faz companhia hoje? Pode ser até sem assunto.',
      'Eu faço companhia, mas só sei abanar o rabo. Você aparece para ver {de}?',
      'Um café, um filme, uma volta na rua. {de} ia gostar de ter você por perto hoje.',
    ],
  },
  {
    id: 'conversa',
    label: 'Alguém para ouvir',
    art: '👂',
    texts: [
      '{de} precisa conversar um pouco. Não precisa dar conselho, só ouvir.',
      'Eu ouço tudo com estas orelhonas, mas não sei responder. Você liga para {de} hoje?',
      'Pergunta para {de} como foi o dia? Mas pergunta de verdade, com tempo para ouvir.',
    ],
  },
  {
    id: 'doce',
    label: 'Um docinho',
    art: '🍫',
    texts: [
      'Farejei o ar e tenho certeza: hoje {de} precisa de um docinho.',
      'Eu iria até a padaria, mas não alcanço o balcão. Você leva um docinho para {de}?',
      'Dizem que chocolate não resolve tudo. Vamos conferir com {de} hoje?',
    ],
  },
];
export const NEED_IDS = NEEDS.map((n) => n.id) as [Need, ...Need[]];

/** Botões de quem recebe. "Não consigo" também vale: ninguém fica sem saída, e quem pediu recebe carinho. */
export const ANSWERS: { id: Answer; label: string; reply: string }[] = [
  { id: 'sim', label: 'Deixa comigo', reply: '{para} disse: “Deixa comigo!”' },
  { id: 'depois', label: 'Mais tarde eu faço', reply: '{para} disse: “Mais tarde eu faço!”' },
  { id: 'abraco', label: 'Hoje não consigo, manda um abraço', reply: '{para} não consegue hoje, mas mandou um abraço.' },
];
export const ANSWER_IDS = ANSWERS.map((a) => a.id) as [Answer, ...Answer[]];

/** Nomes: só letras, espaço, ponto, hífen e apóstrofo (sem número nem link), até 24 letras. */
export const NAME_MAX = 24;
export const cleanName = (raw: string) =>
  raw.normalize('NFC').replace(/[^\p{L}\p{M} .'’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim();

export interface Bilhete {
  de: string;
  para: string;
  pet: string;
  need: Need;
  v: number;
}
export const fill = (t: string, b: Pick<Bilhete, 'de' | 'para'>) => t.replace(/{(de|para)}/g, (_, k: 'de' | 'para') => b[k]);
export const helloOf = (b: Bilhete) => `Oi, ${b.para}! Aqui é ${b.pet}, o cachorrinho que mora no celular de ${b.de}.`;
export function textOf(b: Bilhete): string {
  const n = NEEDS.find((x) => x.id === b.need) ?? NEEDS[0];
  return fill(n.texts[b.v % n.texts.length], b);
}
export const replyOf = (a: Answer, b: Pick<Bilhete, 'de' | 'para'>) => fill(ANSWERS.find((x) => x.id === a)!.reply, b);
/** Quantos dias o bilhete existe. Depois disso o servidor apaga. */
export const BILHETE_DAYS = 7;
