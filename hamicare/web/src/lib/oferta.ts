// A oferta do Lumbi+ (o cupom). Regras honestas: o relógio só existe quando a loja oferece mesmo um preço menor,
// começa na primeira vez que a pessoa vê a oferta, não recomeça e, quando acaba, o desconto não aparece mais.
import type { StoreDeal, StorePrice, IapPlan } from './iap';
import type { State } from '../types';

/** O cupom está pronto, mas guardado: só liga quando os preços e as ofertas do Lumbi+ estiverem definidos. */
export const CUPOM_LIGADO: boolean = false;

const K = 'lumbi:oferta';
const HORA = 3_600_000;
export const PRAZO = 48 * HORA;
interface Memo {
  /** Quando a pessoa viu cada oferta da loja pela primeira vez. */
  inicio?: Record<string, number>;
  /** Último dia em que o cupom apareceu (e o último em que apareceu sozinho no Início). */
  visto?: string;
  casa?: string;
}
const le = (): Memo => {
  try {
    return JSON.parse(localStorage.getItem(K) ?? '{}') as Memo;
  } catch {
    return {};
  }
};
const grava = (m: Memo) => {
  try {
    localStorage.setItem(K, JSON.stringify(m));
  } catch {
    /* sem espaço: o cupom só pode aparecer de novo */
  }
};

/** Até quando vale a oferta da loja (null = ainda não foi vista). */
export function fimDa(d: StoreDeal): number | null {
  const i = le().inicio?.[d.offerId];
  return i ? i + PRAZO : null;
}
/** A oferta da loja que a pessoa já viu e ainda está no prazo. */
export const dealAtivo = (d: StoreDeal | undefined, agora = Date.now()): StoreDeal | undefined => {
  const fim = d && fimDa(d);
  return fim && fim > agora ? d : undefined;
};
/** A oferta da loja que o cupom pode mostrar: nova ou ainda no prazo. */
export const dealNoCupom = (d: StoreDeal | undefined, agora = Date.now()) => (d && (fimDa(d) ?? Infinity) > agora ? d : undefined);
export function marcaVisto(hoje: string, casa: boolean, d?: StoreDeal) {
  const m = le();
  if (d && !m.inicio?.[d.offerId]) m.inicio = { ...m.inicio, [d.offerId]: Date.now() };
  grava({ ...m, visto: hoje, ...(casa ? { casa: hoje } : {}) });
}

const dias = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / (24 * HORA));
/** Pode mostrar o cupom agora? Só para adultos sem Plus, uma vez por dia, e nunca num dia difícil. No Início ele
 *  aparece sozinho no máximo uma vez por semana, a partir do terceiro dia e só depois do check-in de humor. */
export function podeCupom(s: State, onde: 'planos' | 'inicio', hoje: string, premium: boolean): boolean {
  if (premium || s.profile.ageGroup !== '18mais') return false;
  const humor = s.days[hoje]?.mood;
  if (humor && humor <= 2) return false;
  const m = le();
  if (m.visto === hoje) return false;
  if (onde === 'planos') return true;
  return !!humor && dias(s.createdAt.slice(0, 10), hoje) >= 2 && (!m.casa || dias(m.casa, hoje) >= 7);
}

/** 47:59:08 */
export const relogio = (ms: number) => {
  const t = Math.max(0, Math.floor(ms / 1000));
  return [t / 3600, (t / 60) % 60, t % 60].map((x) => String(Math.floor(x)).padStart(2, '0')).join(':');
};

export interface Contas { ano: string; mes: string; porMes: string; cheio: string; desconto: number }
const PADRAO = { ano: 65.99, mes: 9.99, moeda: 'BRL' };
/** As contas do anual com os preços de verdade da loja (ou os nossos, quando a loja não respondeu). */
export function contasDo(p: Partial<Record<IapPlan, StorePrice>>): Contas {
  const loja = p.anual?.valor && p.mensal?.valor && p.anual.moeda && p.anual.moeda === p.mensal.moeda;
  const { ano, mes, moeda } = loja ? { ano: p.anual!.valor!, mes: p.mensal!.valor!, moeda: p.anual!.moeda! } : PADRAO;
  const f = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: moeda }).format(v).replace(/\u00a0/g, ' ');
  return { ano: p.anual?.price ?? f(ano), mes: p.mensal?.price ?? f(mes), porMes: f(ano / 12), cheio: f(mes * 12), desconto: Math.max(0, Math.round((1 - ano / (mes * 12)) * 100)) };
}
