// Conversa com o Lumbi: ele faz perguntas ("Como foi o seu dia?"), a pessoa responde tocando num botão ou
// escrevendo do jeito dela, e ele reage ao que leu. Tudo roda no aparelho, sem internet e sem IA: as
// reações vêm de palavras-chave (bom, cansado, prova, amigos…). O que a pessoa conta fica só com ela.
import { periodOf, type Period } from '../data/lines';
import type { PetMood, State } from '../types';

export interface ChatReply {
  label: string;
  answer: string;
}
export interface ChatQuestion {
  id: string;
  text: string;
  /** Respostas rápidas (a pessoa também pode escrever). */
  replies: ChatReply[];
  placeholder: string;
  /** Guarda a resposta escrita como algo que o Lumbi lembra depois (comida, música…). */
  fact?: FactKey;
  /** Sugere guardar a resposta escrita no diário (perguntas sobre o dia). */
  diary?: boolean;
}
export type FactKey = 'comida' | 'musica' | 'lugar' | 'sonho' | 'hobby' | 'filme' | 'cor' | 'animal';

export interface ChatReaction {
  text: string;
  mood: PetMood;
  /** Mensagem de cuidado (CVV): mostra o número de ajuda com destaque. */
  care?: boolean;
}

/** Tira acentos e deixa minúsculo, para reconhecer "ótimo", "otimo" e "ÓTIMO" do mesmo jeito. */
export const norm = (t: string) =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** Escolha estável (a mesma resposta para o mesmo texto), mas variada entre textos diferentes. */
function pick<T>(list: T[], seed: string): T {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return list[Math.abs(h) % list.length];
}

// Se a pessoa escrever algo que indique risco, o Lumbi não brinca: acolhe e mostra onde pedir ajuda.
const CRISIS = /(me matar|matar eu|suicid|nao quero (mais )?viver|quero morrer|vontade de morrer|me machucar|me cortar|acabar com (a minha|minha) vida|acabar com tudo|nao aguento mais viver|sumir pra sempre|tirar (a minha|minha) vida)/;
const NEG_PHRASE = /(nao (foi|ta|esta|estou|to|tou|tive um dia|tem sido) (muito |nada |tao )?(bom|boa|bem|legal|otimo|facil)|nada bom|nada bem|mais ou menos|nao muito)/;
const NEG = /(ruim|pessim|horrivel|terrivel|triste|tristeza|cansad|cansei|exaust|dificil|chato|chata|estress|ansios|ansiedade|\bmal\b|pesad|chorei|chorando|choro|\bbrig(a|as|uei|amos|aram|ou)\b|doente|dor de|doendo|sozinh|solidao|raiva|irritad|medo|preocupad|nervos|deprimid|desanimad|frustrad|um saco|uma merda|bosta|odiei|detestei|lixo)/;
const POS = /(\bbom\b|\bboa\b|otim|legal|feliz|felicidade|incrivel|maravilh|demais|\btop\b|show|tranquil|de boa|divertid|consegui|gostei|amei|adorei|alegr|animad|perfeit|massa|daora|da hora|\bbem\b(?!\s+(dificil|ruim|chat|trist|cansad|pesad|complicad|estranh|mal|corrid|puxad))|lindo|linda|incrivel|sensacional|excelente|produtiv|em paz|relaxad|descansad|orgulh)/;

const TOPICS: [RegExp, string][] = [
  [/(prova|escola|aula|colegio|faculdade|facul|estud|trabalho de casa|licao|vestibular|enem)/, 'Estudar cansa, mas cada aulinha conta. Estou torcendo por você nos estudos! 📚'],
  [/(trabalh|emprego|chefe|reuniao|expediente|servico)/, 'O trabalho pede muito da gente. Lembra de fazer pausinhas, tá? ☕'],
  [/(\bmae\b|\bpai\b|famil|\birma|\bvov[oa]\b|\bavos?\b|\btias?\b|\btios?\b|\bprim[oa]s?\b)/, 'Família é um tesouro. Que bom que você tem gente por perto 💛'],
  [/(amig|galera|turma|parceir)/, 'Amigos deixam tudo mais leve. Manda um oi pra eles por mim! 🐾'],
  [/(futebol|\bbola\b|jogo|treino|academia|corri|correr|nadei|nadar|volei|basquete|skate|bike|pedalei|caminhei|caminhada)/, 'Se mexer faz um bem enorme! Meu rabinho até balançou aqui 🏃'],
  [/(videogame|game|jogar|joguei|minecraft|roblox|free fire|fortnite)/, 'Ahh, jogar é muito bom! Me ensina um dia? 🎮'],
  [/(dormi|sono|soneca|cochil|acordei)/, 'Dormir bem muda tudo. Hoje a gente deita mais cedinho? 😴'],
  [/(chuva|chovendo|calor|frio|sol\b)/, 'O tempo lá fora muda o nosso humor, né? Aqui dentro está quentinho 🌤️'],
  [/(pizza|hamburguer|lanche|sorvete|chocolate|bolo|acai|macarrao|lasanha|brigadeiro|pastel|churrasco|sushi|feijoada|comida)/, 'Hmm, deu água na boca só de ler! 😋'],
  [/(musica|cantei|cantar|show|banda|playlist)/, 'Música é um abraço para os ouvidos. Que bom! 🎶'],
  [/(cachorr|gato|gatinh|pet\b|bichinho|passarinho)/, 'Bichinhos são os melhores! Manda um lambeijo meu 🐶'],
  [/(namor|crush|ficante|paquera)/, 'Hihi, coração acelerado! 💘'],
  [/(viag|praia|passeio|passeei|parque|shopping|cinema)/, 'Passeio é sempre bom! Da próxima vez me leva? 🧳'],
];

/** A reação do Lumbi ao que a pessoa escreveu. */
export function reactTo(raw: string, petGender?: string): ChatReaction {
  const t = norm(raw);
  const o = petGender === 'menina' ? 'a' : 'o';
  if (CRISIS.test(t)) {
    return {
      care: true,
      mood: 'amor',
      text: `Obrigad${o} por me contar isso. Você é muito importante e não precisa passar por isso sem ninguém. Fale agora com alguém de confiança ou ligue 188 (CVV): é de graça e atende a qualquer hora. Eu fico aqui com você 💛`,
    };
  }
  if (t.length < 2) return { mood: 'surpreso', text: 'Hmm… me conta um pouquinho mais? Eu adoro te ouvir!' };

  const negPhrase = NEG_PHRASE.test(t);
  const neg = negPhrase || NEG.test(t);
  const pos = !negPhrase && POS.test(t);
  const topic = TOPICS.find(([re]) => re.test(t))?.[1];

  let base: string;
  let mood: PetMood;
  if (neg && pos) {
    base = pick(['Teve de tudo um pouco, né? O importante é que você chegou até aqui. Estou orgulhos' + o + ' de você.', 'Dias assim, com coisa boa e coisa difícil, contam muito. Fico feliz que você me contou 💛'], t);
    mood = 'amor';
  } else if (neg) {
    base = pick(
      [
        'Poxa, sinto muito. Vem cá, deixa eu te dar um abraço peludo 🫂',
        'Que pena que foi assim. Você fez o que deu, e isso já basta. Estou do seu lado 💛',
        `Obrigad${o} por me contar. Dias difíceis passam, e eu fico aqui com você até passar.`,
        'Ai, coração apertado aqui. Que tal uma pausa para respirar comigo depois? 🍃',
      ],
      t,
    );
    mood = 'manha';
  } else if (pos) {
    base = pick(
      [
        'Ebaaa! Fiquei muito feliz de saber! 🎉',
        'Que demais! Meu rabinho não para de balançar 🐾',
        'Amei saber disso! Quero mais dias assim com você ✨',
        'Isso aí! Você merece cada coisa boa 💛',
      ],
      t,
    );
    mood = 'risada';
  } else {
    base = pick(
      [
        `Obrigad${o} por me contar! Eu adoro saber de você 💛`,
        'Hmm, que interessante! Vou guardar isso no meu coraçãozinho.',
        'Anotado aqui na minha cabecinha peluda! 🐶',
        'Gostei de saber! Você sempre me conta coisas legais.',
      ],
      t,
    );
    mood = 'feliz';
  }
  return { text: topic && !neg ? `${base} ${topic}` : base, mood };
}

/** Reação a uma resposta sobre uma coisa favorita (comida, música…), lembrando do que foi escrito. */
export function reactToFact(key: FactKey, raw: string, petGender?: string): ChatReaction {
  const t = raw.replace(/\s+/g, ' ').trim().replace(/[.!]+$/, '');
  if (CRISIS.test(norm(t))) return reactTo(t, petGender);
  const short = t.length > 40 ? `${t.slice(0, 39).trimEnd()}…` : t;
  const lines: Record<FactKey, string> = {
    comida: `${short}? Boa escolha! Vou lembrar disso 😋`,
    musica: `Vou colocar “${short}” para tocar na minha cabeça o dia todo! 🎶`,
    lugar: `${short} parece um lugar lindo. Um dia me leva lá? 🌿`,
    sonho: `Que sonho bonito! Eu acredito em você e vou torcer todos os dias ✨`,
    hobby: `${short}! Que legal. Adoro ver você fazendo o que gosta 💛`,
    filme: `Anotado: “${short}”. Vamos assistir juntinhos com pipoca? 🍿`,
    cor: `${short}? Vou pensar em você toda vez que vir essa cor 🎨`,
    animal: `${short}! Todo bichinho é especial (mas ninguém ganha de mim em fofura, né? 🐶)`,
  };
  return { text: lines[key], mood: key === 'sonho' ? 'amor' : 'risada' };
}

/** Perguntas sobre o dia, uma para cada parte do dia. */
const DAY_QUESTIONS: Record<Period, ChatQuestion> = {
  manha: {
    id: 'dia:manha',
    text: 'Bom dia! Dormiu bem? Como você está se sentindo agora?',
    placeholder: 'Escreva como você acordou…',
    diary: true,
    replies: [
      { label: 'Dormi bem! ☀️', answer: 'Ebaaa! Então hoje vai ser um dia lindo. Vamos juntos?' },
      { label: 'Com soninho 😴', answer: 'Eu também, hihi. Um copo d’água e um alongamento ajudam a acordar!' },
    ],
  },
  tarde: {
    id: 'dia:tarde',
    text: 'Ei! Como está sendo o seu dia até agora?',
    placeholder: 'Me conta como está indo…',
    diary: true,
    replies: [
      { label: 'Tá indo bem! 😄', answer: 'Que bom! Continua assim, estou torcendo daqui.' },
      { label: 'Tá corrido…', answer: 'Respira fundo comigo: puxa… solta… Uma coisa de cada vez, tá?' },
    ],
  },
  noite: {
    id: 'dia:noite',
    text: 'E aí, como foi o seu dia? Quero saber de tudo!',
    placeholder: 'Escreva como foi o seu dia…',
    diary: true,
    replies: [
      { label: 'Foi bom! 💛', answer: 'Que alegria! Guarda esse dia bom no coração. Boa noite já já 🌙' },
      { label: 'Foi difícil', answer: 'Sinto muito. Amanhã é um dia novinho, e eu vou estar aqui. Descansa bem 🫂' },
    ],
  },
};

/** Perguntas para o Lumbi te conhecer (e lembrar depois). */
export const GET_TO_KNOW: ChatQuestion[] = [
  { id: 'fav:comida', fact: 'comida', text: 'Pergunta importante: qual é a sua comida favorita?', placeholder: 'Minha comida favorita é…', replies: [{ label: 'Pizza! 🍕', answer: 'Pizza! Boa escolha! Vou lembrar disso 😋' }, { label: 'Doce! 🍫', answer: 'Um docinho deixa tudo melhor, né? 🍫' }] },
  { id: 'fav:musica', fact: 'musica', text: 'Qual música você ouve quando quer ficar feliz?', placeholder: 'Uma música ou cantor…', replies: [{ label: 'Várias! 🎶', answer: 'Uma playlist inteira de alegria! Adoro.' }, { label: 'Não sei agora', answer: 'Tudo bem! Quando lembrar, me conta?' }] },
  { id: 'fav:lugar', fact: 'lugar', text: 'Qual é o lugar onde você se sente mais em paz?', placeholder: 'Um lugar que te acalma…', replies: [{ label: 'Minha cama 🛏️', answer: 'A cama é o melhor lugar do mundo. Concordo demais!' }, { label: 'Ao ar livre 🌳', answer: 'Ar fresquinho e céu aberto. Que delícia!' }] },
  { id: 'fav:sonho', fact: 'sonho', text: 'Me conta um sonho seu? Daqueles grandes!', placeholder: 'Um dia eu quero…', replies: [{ label: 'Tenho vários ✨', answer: 'Que bom! Sonhar é o primeiro passo. Eu acredito em você.' }, { label: 'Segredo 🤫', answer: 'Hihi, tudo bem! Eu guardo segredo também.' }] },
  { id: 'fav:hobby', fact: 'hobby', text: 'O que você mais gosta de fazer no tempo livre?', placeholder: 'No meu tempo livre eu…', replies: [{ label: 'Descansar 😌', answer: 'Descansar é importante demais. Aprovado!' }, { label: 'Sair com amigos', answer: 'Amigos deixam tudo mais divertido! 🐾' }] },
  { id: 'fav:filme', fact: 'filme', text: 'Qual filme ou série você assistiria mil vezes?', placeholder: 'Um filme, série ou desenho…', replies: [{ label: 'Tenho um! 🎬', answer: 'Um dia me conta qual é? Quero assistir também!' }, { label: 'Não assisto muito', answer: 'Tudo bem! Tem tanta coisa legal para fazer.' }] },
  { id: 'fav:cor', fact: 'cor', text: 'Qual é a sua cor favorita?', placeholder: 'Minha cor favorita é…', replies: [{ label: 'Roxo 💜', answer: 'Roxo! A cor da magia ✨' }, { label: 'Azul 💙', answer: 'Azul, igual o céu num dia bonito!' }] },
  { id: 'fav:animal', fact: 'animal', text: 'Tirando eu, qual é o seu bichinho favorito?', placeholder: 'Meu bichinho favorito é…', replies: [{ label: 'Gato 🐱', answer: 'Gatos são fofos… mas ninguém ganha de mim em fofura, né? 🐶' }, { label: 'Só você! 🐶', answer: 'Ahhh! Ganhei o dia! 🥹' }] },
  { id: 'pq:sorriso', text: 'O que te fez sorrir hoje?', placeholder: 'Hoje eu sorri quando…', diary: true, replies: [{ label: 'Você! 🐶', answer: 'Ahh, para! Fiquei com as bochechas vermelhinhas 🥹' }, { label: 'Ainda nada', answer: 'Então deixa eu tentar: *faz cara engraçada* 😜' }] },
  { id: 'pq:orgulho', text: 'Me conta uma coisa que você fez esta semana e que te encheu de orgulho?', placeholder: 'Esta semana eu…', diary: true, replies: [{ label: 'Cuidei de mim 💛', answer: 'Isso é enorme! Cuidar de si é coisa de gente forte.' }, { label: 'Não lembro…', answer: 'Eu lembro: você veio me ver! Isso já conta 💛' }] },
  { id: 'pq:semana', text: 'Tem alguma coisa que você está esperando ansiosamente essa semana?', placeholder: 'Estou esperando…', diary: true, replies: [{ label: 'Tem sim! 🤩', answer: 'Que emoção! Depois me conta como foi?' }, { label: 'Nada de especial', answer: 'Então vamos inventar um momento especial juntos?' }] },
  { id: 'pq:superpoder', text: 'Se você tivesse um superpoder, qual seria?', placeholder: 'Meu superpoder seria…', replies: [{ label: 'Voar 🦸', answer: 'Me leva junto? Sempre quis ver as nuvens de perto!' }, { label: 'Teletransporte', answer: 'Aí dava pra me visitar a qualquer hora! 🐾' }] },
];

/** Pergunta da vez: a do dia (manhã, tarde ou noite) se ainda não foi respondida hoje; depois, as de conhecer. */
export function nextQuestion(s: State, today: string, now = new Date(), skip: string[] = []): ChatQuestion {
  const talk = s.talk;
  const day = DAY_QUESTIONS[periodOf(now)];
  const askedToday = talk?.day === today ? talk.asked ?? [] : [];
  if (!askedToday.includes(day.id) && !skip.includes(day.id)) return day;
  const known = new Set(Object.keys(talk?.facts ?? {}));
  const fresh = GET_TO_KNOW.filter((q) => !(q.fact && known.has(q.fact)) && !askedToday.includes(q.id) && !skip.includes(q.id));
  const pool = fresh.length ? fresh : GET_TO_KNOW.filter((q) => !q.fact && !skip.includes(q.id));
  return pick(pool.length ? pool : GET_TO_KNOW, `${today}:${askedToday.length}:${skip.length}`);
}

/** A pergunta do fim do dia ("Como foi o seu dia?") abre sozinha à noite, uma vez, se a pessoa ainda não conversou hoje. */
export function autoAskDue(s: State, today: string, now = new Date()): boolean {
  if (periodOf(now) !== 'noite' || now.getHours() < 18) return false;
  return s.talk?.day !== today || !(s.talk.asked ?? []).includes('dia:noite');
}

const FACT_LABEL: Record<FactKey, (v: string) => string> = {
  comida: (v) => `Você me contou que ama ${v}. Só de lembrar já fiquei feliz 😋`,
  musica: (v) => `Fiquei com “${v}” na cabeça desde que você me contou. Bora ouvir juntos? 🎶`,
  lugar: (v) => `Lembrei de você falando de ${v}. Fecha os olhos e imagina que estamos lá? 🌿`,
  sonho: (v) => `Pensei no seu sonho: “${v}”. Um passinho hoje já te deixa mais perto ✨`,
  hobby: (v) => `Você disse que gosta de ${v}. Que tal separar um tempinho pra isso hoje? 💛`,
  filme: (v) => `Fiquei pensando em “${v}”. Sessão pipoca qualquer dia desses? 🍿`,
  cor: (v) => `Vi uma coisa ${v} e lembrei de você! 🎨`,
  animal: (v) => `Sonhei com ${v} essa noite! Mas eu continuo no topo da sua lista, né? 🐶`,
};

/** Uma lembrança do que a pessoa contou ao Lumbi há uns dias (para o "Lumbi que lembra de você"). */
export function factMemory(s: State, today: string, dayDiff: (a: string, b: string) => number): { id: string; text: string } | null {
  const facts = Object.entries(s.talk?.facts ?? {}) as [FactKey, { text: string; date: string }][];
  const old = facts.filter(([, f]) => dayDiff(f.date, today) >= 3).sort((a, b) => a[1].date.localeCompare(b[1].date));
  if (!old.length) return null;
  const [key, f] = pick(old, today);
  const v = f.text.length > 40 ? `${f.text.slice(0, 39).trimEnd()}…` : f.text;
  return { id: `fato:${key}:${today}`, text: FACT_LABEL[key](/[A-ZÀ-Ý]/.test(v.slice(1)) ? v : v.charAt(0).toLowerCase() + v.slice(1)) };
}
