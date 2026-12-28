// "Pede por mim" no aparelho: guarda só aqui a chave de cada bilhete mandado e pergunta ao servidor se
// já chegou resposta. Não conta quantos ficaram sem resposta (isso machuca, e ninguém precisa saber).
import { BILHETE_DAYS, type Answer, type Bilhete } from '../shared/bilhete';
import { http } from './social/api';
import { SITE_URL, isNativeApp } from './native';

export interface Sent extends Bilhete {
  code: string;
  key: string;
  at: number;
}
const KEY = 'hamicare:bilhetes';

export function pending(now = Date.now()): Sent[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? '[]') as Sent[];
    return Array.isArray(list) ? list.filter((b) => b?.code && b.key && now - b.at < BILHETE_DAYS * 864e5) : [];
  } catch {
    return [];
  }
}
function save(list: Sent[]) {
  try {
    if (list.length) localStorage.setItem(KEY, JSON.stringify(list.slice(-20)));
    else localStorage.removeItem(KEY);
  } catch {
    /* sem armazenamento: o bilhete vai do mesmo jeito, só não volta a resposta */
  }
}

export const linkOf = (code: string) => `${isNativeApp() ? SITE_URL : location.origin}/bilhete/${code}`;

export async function createBilhete(b: Bilhete): Promise<Sent> {
  const r = await http<{ code: string; key: string }>('POST', '/bilhetes', b);
  return { ...b, ...r, at: Date.now() };
}
/** Só passa a esperar resposta depois que a pessoa tocou em mandar. */
export const waitFor = (b: Sent) => save([...pending().filter((x) => x.code !== b.code), b]);

/** Respostas que chegaram agora. Cada uma aparece uma vez só. */
export async function newAnswers(): Promise<{ bilhete: Sent; answer: Answer }[]> {
  const list = pending();
  if (!list.length) return [];
  const { answers } = await http<{ answers: { code: string; answer: Answer }[] }>('POST', '/bilhetes/respostas', { items: list.map(({ code, key }) => ({ code, key })) });
  const got = answers.flatMap((a) => {
    const bilhete = list.find((b) => b.code === a.code);
    return bilhete ? [{ bilhete, answer: a.answer }] : [];
  });
  if (got.length) save(pending().filter((b) => !got.some((g) => g.bilhete.code === b.code)));
  return got;
}
