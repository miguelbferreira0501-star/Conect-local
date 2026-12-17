// E-mails de acompanhamento (o "ciclo de vida" de quem usa o Lumbi):
// - boas-vindas logo depois de criar a conta;
// - 5 dicas curtas nos primeiros 14 dias, cada uma mostrando uma parte do app que pouca gente descobre sozinha;
// - "o Lumbi está com saudade" para quem sumiu há 7 dias, pedindo uma frase sobre o que fez a pessoa parar.
// Só para maiores de 18, no máximo um e-mail a cada 20 horas, sempre com o link para parar de receber.
import { pool } from '../db';
import { env } from '../env';
import { esc, mailVia, sendMail, type Mail } from './mail';

/** Só quem criou a conta a partir daqui entra na sequência de boas-vindas (quem já usava não recebe de uma vez). */
export const SEQUENCE_START = new Date('2026-12-17T03:00:00Z');
const HOUR = 3600_000;
const DAY = 24 * HOUR;

export type LifecycleKind = 'boas-vindas' | 'dica-widget' | 'dica-lembretes' | 'dica-bemestar' | 'dica-amigos' | 'dica-ideias' | 'saudade';

/** Dia (contado da criação da conta) em que cada e-mail da sequência sai. */
export const SEQUENCE: { kind: LifecycleKind; day: number }[] = [
  { kind: 'boas-vindas', day: 0 },
  { kind: 'dica-widget', day: 1 },
  { kind: 'dica-lembretes', day: 3 },
  { kind: 'dica-bemestar', day: 5 },
  { kind: 'dica-amigos', day: 8 },
  { kind: 'dica-ideias', day: 12 },
];

export interface Candidate {
  createdAt: Date;
  lastSeenAt: Date;
  /** O que já saiu e quando. */
  sent: Record<string, string | Date>;
}

/** Qual e-mail mandar agora (ou nenhum). */
export function nextMail(c: Candidate, now: Date): LifecycleKind | null {
  const away = now.getTime() - c.lastSeenAt.getTime();
  if (away >= 7 * DAY && away <= 30 * DAY) {
    const last = c.sent.saudade ? new Date(c.sent.saudade).getTime() : 0;
    // Uma vez por sumiço (se a pessoa voltou e sumiu de novo, pode receber outra), e no máximo a cada 60 dias.
    if (last < c.lastSeenAt.getTime() && now.getTime() - last > 60 * DAY) return 'saudade';
  }
  if (c.createdAt < SEQUENCE_START) return null;
  const age = now.getTime() - c.createdAt.getTime();
  if (age > 15 * DAY) return null;
  for (const step of SEQUENCE) {
    if (c.sent[step.kind]) continue;
    // Boas-vindas espera 5 minutos (dá tempo de a pessoa terminar o cadastro).
    if (age >= Math.max(step.day * DAY, 5 * 60_000)) return step.kind;
    return null;
  }
  return null;
}

interface Content {
  subject: string;
  title: string;
  paras: string[];
  button?: { label: string; url: string };
}

function content(kind: LifecycleKind, first: string, pet: string): Content {
  const app = env.APP_URL;
  switch (kind) {
    case 'boas-vindas':
      return {
        subject: `${pet} chegou! Bem-vindo(a) ao Lumbi 🐶`,
        title: `Que bom ter você aqui, ${first}!`,
        paras: [
          `O ${pet} agora é seu companheiro de autocuidado. Cada missão que você cumpre (beber água, se alongar, dormir no horário) faz ele crescer e ficar feliz.`,
          'Comece pequeno: escolha 2 ou 3 missões fáceis para hoje. Constância vale mais que perfeição.',
          'Se algo não funcionar ou você tiver uma ideia, é só responder este e-mail. A gente lê tudo.',
        ],
        button: { label: `Ver o ${pet}`, url: `${app}/` },
      };
    case 'dica-widget':
      return {
        subject: `Dica: deixe o ${pet} na tela do seu celular`,
        title: 'O Lumbi na sua tela inicial',
        paras: [
          `Sabia que dá para colocar o ${pet} como widget na tela inicial do celular? Assim você vê como ele está sem nem abrir o app.`,
          'No app, abra o menu (o botão do Lumbi no Início) e toque em "Adicione o widget".',
        ],
        button: { label: 'Abrir o Lumbi', url: `${app}/` },
      };
    case 'dica-lembretes':
      return {
        subject: 'Dica: lembretes que ajudam (e não incomodam)',
        title: 'Lembretes do seu jeito',
        paras: [
          'Em Ajustes → Lembretes você escolhe o que quer lembrar: beber água, pausa da tarde, hora de dormir e as missões do dia.',
          'O plano de água tem três ritmos (2, 4 ou 6 vezes por dia). Comece com o menor e vá aumentando.',
        ],
        button: { label: 'Escolher meus lembretes', url: `${app}/` },
      };
    case 'dica-bemestar':
      return {
        subject: 'Dica: um minuto para respirar',
        title: 'O cantinho do Bem-estar',
        paras: [
          'Dia corrido? Na aba Bem-estar tem respirações guiadas, rotinas curtas e um diário só seu (ninguém mais vê).',
          `Cada pausinha também conta para o ${pet}. Um minuto já faz diferença.`,
        ],
        button: { label: 'Fazer uma pausa', url: `${app}/#bem-estar` },
      };
    case 'dica-amigos':
      return {
        subject: 'Dica: autocuidado fica mais fácil com amigos',
        title: 'Chame alguém para cuidar junto',
        paras: [
          'Com amigos no Lumbi vocês visitam a casa um do outro, mandam presentes e entram na Copa dos Lumbis, uma liga semanal só entre amigos.',
          'Seu código de amigo fica no menu. Mande para quem você quiser.',
        ],
        button: { label: 'Convidar amigos', url: `${app}/#amigos` },
      };
    case 'dica-ideias':
      return {
        subject: 'O que o Lumbi deveria ganhar agora?',
        title: 'Você decide o próximo passo',
        paras: [
          'No mural "Ideias para o Lumbi" você manda sugestões e vota nas ideias de outras pessoas. As mais votadas entram primeiro no app.',
          'Fica no menu, em Comunidade. Sua opinião ajuda muito, de verdade.',
        ],
        button: { label: 'Ver o mural de ideias', url: `${app}/#ideias` },
      };
    case 'saudade':
      return {
        subject: `O ${pet} está com saudade de você`,
        title: `Oi, ${first}! Tudo bem por aí?`,
        paras: [
          `Faz uns dias que você não aparece, e o ${pet} guardou seu cantinho do jeito que você deixou. Sem pressão: quando quiser voltar, um minutinho já conta.`,
          'E uma pergunta rápida, se puder: o que fez você dar uma pausa? Responda este e-mail com uma frase. A gente lê tudo e usa para melhorar o Lumbi.',
        ],
        button: { label: `Visitar o ${pet}`, url: `${app}/` },
      };
  }
}

export function lifecycleMail(kind: LifecycleKind, to: string, name: string, pet: string, token: string): Mail {
  const first = name.trim().split(/\s+/)[0] || 'Oi';
  const c = content(kind, first, pet);
  const stop = `${env.APP_URL}/emails/sair?t=${encodeURIComponent(token)}`;
  const text = [
    c.title,
    '',
    ...c.paras.flatMap((p) => [p, '']),
    ...(c.button ? [`${c.button.label}: ${c.button.url}`, ''] : []),
    'Com carinho,',
    'Lumbi 🐶',
    '',
    `Não quer mais receber estes e-mails? ${stop}`,
  ].join('\n');
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#E9F6F1;font-family:Arial,Helvetica,sans-serif;color:#24323A">
<div style="max-width:480px;margin:0 auto;padding:28px 18px">
  <div style="background:#ffffff;border-radius:24px;padding:26px 22px;border:2px solid #CBE9DF">
    <p style="font-size:34px;margin:0 0 6px">🐶</p>
    <h1 style="font-size:22px;margin:0 0 12px">${esc(c.title)}</h1>
    ${c.paras.map((p) => `<p style="font-size:16px;line-height:1.5;margin:0 0 14px">${esc(p)}</p>`).join('\n    ')}
    ${c.button ? `<p style="margin:6px 0 4px"><a href="${esc(c.button.url)}" style="display:inline-block;background:#2F9E83;color:#ffffff;text-decoration:none;font-weight:bold;font-size:17px;padding:14px 22px;border-radius:16px;border-bottom:4px solid #1F7461">${esc(c.button.label)}</a></p>` : ''}
  </div>
  <p style="font-size:12px;line-height:1.5;color:#7A8A92;margin:14px 6px 0;text-align:center">Você recebe este e-mail porque tem uma conta no Lumbi. <a href="${esc(stop)}" style="color:#55656E">Parar de receber</a></p>
</div></body></html>`;
  return { to, subject: c.subject, text, html };
}

/** Manda os e-mails que estão na hora (no máximo `max` por rodada, para caber no limite grátis do serviço de e-mail). */
export async function sendLifecycleMail(now = new Date(), max = 40): Promise<number> {
  if (env.NODE_ENV === 'production' && mailVia() === 'nenhum') return 0;
  const rows = (await pool.query('SELECT * FROM app.mail_candidates($1, $2)', [SEQUENCE_START, 400])).rows;
  let sent = 0;
  for (const r of rows) {
    if (sent >= max) break;
    const kind = nextMail({ createdAt: new Date(r.created_at), lastSeenAt: new Date(r.last_seen_at), sent: r.sent ?? {} }, now);
    if (!kind) continue;
    // Marca antes de mandar: se o envio falhar, a pessoa perde esta dica, mas nunca recebe a mesma duas vezes.
    await pool.query('SELECT app.mail_mark($1, $2)', [r.user_id, kind]);
    if (await sendMail(lifecycleMail(kind, r.email, r.name, r.pet, r.token))) sent++;
  }
  return sent;
}
