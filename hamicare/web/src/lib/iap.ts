// Compra do Lumbi+ dentro dos apps nativos: iPhone (StoreKit 2, pela App Store) e Android (Google Play Billing).
// A compra é confirmada no nosso servidor, que confere com a Apple ou com o Google antes de liberar o Plus.
import { useEffect, useState } from 'react';
import { INTRO_ELIGIBILITY_STATUS, NativePurchases, PURCHASE_TYPE, type Product } from '@capgo/native-purchases';
import { nativePlatform } from './native';
import { http } from './social/api';
import { celebratePlusBonus, grantPremium } from './store';
import { refreshWallet } from './gameSync';
import { IAP_PRODUCTS, type IapPlan } from '../shared/iap';

export type { IapPlan };
export const iapAvailable = () => nativePlatform() === 'ios' || nativePlatform() === 'android';
const android = () => nativePlatform() === 'android';
/** Qual loja cobra neste app (para os textos de renovação e cancelamento). */
export const iapStore = (): 'apple' | 'google' => (android() ? 'google' : 'apple');

export interface StorePrice {
  price: string;
  /** O mesmo preço em número, para as contas (por mês, economia). */
  valor?: number;
  moeda?: string;
}
/** Preço menor no primeiro período, cadastrado como oferta do plano na Google Play (sem ser o teste grátis). */
export interface StoreDeal {
  offerId: string;
  offerToken: string;
  price: string;
}
/** Teste grátis que a loja oferece para o plano: começa na folha de pagamento da loja, com a forma de pagamento
 *  da pessoa, e vira assinatura no fim se ela não cancelar. Só aparece para quem ainda pode usar o teste. */
export interface StoreTrial {
  days: number;
  /** Android: a oferta de teste cadastrada no plano básico. No iPhone a App Store aplica o teste sozinha. */
  offerToken?: string;
}
export interface StoreOffers {
  prices: Partial<Record<IapPlan, StorePrice>>;
  trials: Partial<Record<IapPlan, StoreTrial>>;
  deals: Partial<Record<IapPlan, StoreDeal>>;
}

const DAYS_PER_UNIT = { day: 1, week: 7, month: 30, year: 365 } as const;
/** Dias do período grátis (preço 0) da oferta, ou 0 se ela não tem teste grátis. */
function freeDays(p: Product): number {
  const intro = p.introductoryPrice;
  if (!intro || intro.price !== 0) return 0;
  const per = intro.subscriptionPeriod;
  const unit = DAYS_PER_UNIT[per?.unitString as keyof typeof DAYS_PER_UNIT] ?? 1;
  return Math.max(1, (per?.numberOfUnits || 1) * unit * Math.max(1, intro.numberOfPeriods || 1));
}

/** Preços e testes grátis como a loja mostra (na moeda e no formato da pessoa). */
export async function loadStoreOffers(): Promise<StoreOffers> {
  const out: StoreOffers = { prices: {}, trials: {}, deals: {} };
  if (!iapAvailable()) return out;
  const { products } = await NativePurchases.getProducts({ productIdentifiers: Object.values(IAP_PRODUCTS), productType: PURCHASE_TYPE.SUBS });
  for (const p of products) {
    // No Android, cada oferta de cada plano básico vem como um produto: identifier = id do plano (mensal/anual).
    const id = [p.identifier, p.planIdentifier];
    const plans: IapPlan[] = [];
    if (id.includes(IAP_PRODUCTS.mensal) || (android() && p.identifier === 'mensal')) plans.push('mensal');
    if (id.includes(IAP_PRODUCTS.anual) || (android() && p.identifier === 'anual')) plans.push('anual');
    for (const plan of plans) {
      out.prices[plan] ??= { price: p.priceString, valor: p.price || undefined, moeda: p.currencyCode || undefined };
      const intro = p.introductoryPrice;
      if (android() && p.offerId && p.offerToken && intro && intro.price > 0 && !(p.price && intro.price >= p.price))
        out.deals[plan] = { offerId: p.offerId, offerToken: p.offerToken, price: intro.priceString };
      const days = freeDays(p);
      if (!days) continue;
      // A Google Play só devolve a oferta de teste para quem ainda pode usar; a App Store diz se a pessoa pode.
      if (android() ? p.offerId && p.offerToken : p.introEligibility !== INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_INELIGIBLE)
        out.trials[plan] = { days, offerToken: android() ? p.offerToken : undefined };
    }
  }
  return out;
}

let ofertas: Promise<StoreOffers> | null = null;
/** O que a loja oferece a esta pessoa agora (null = ainda perguntando, ou fora dos apps). */
export function useLoja(): StoreOffers | null {
  const [o, setO] = useState<StoreOffers | null>(null);
  useEffect(() => {
    if (!iapAvailable()) return;
    let vivo = true;
    ofertas ??= loadStoreOffers();
    ofertas.then(
      (x) => vivo && setO(x),
      () => (ofertas = null),
    );
    return () => void (vivo = false);
  }, []);
  return o;
}
/** Dias de teste grátis que a loja oferece a esta pessoa agora (0 = nenhum, ou ainda perguntando). Só com isso os
 *  botões e cartões falam em teste grátis: assim ninguém toca em "Testar grátis" e encontra só a cobrança. */
export function useTrialDays(): number {
  const o = useLoja();
  return o?.trials.anual?.days ?? o?.trials.mensal?.days ?? 0;
}

async function confirm(jws: string): Promise<string | null> {
  const r = await http<{ premiumUntil: string | null; bonus?: number }>('POST', '/billing/apple', { jws });
  if (r.premiumUntil) grantPremium(r.premiumUntil);
  if (r.bonus) void refreshWallet().then(() => celebratePlusBonus(r.bonus!));
  return r.premiumUntil;
}

async function confirmGoogle(purchaseToken: string, productId: string): Promise<string | 'pendente' | null> {
  const r = await http<{ premiumUntil: string | null; pending?: boolean; bonus?: number }>('POST', '/billing/google', { purchaseToken, productId });
  if (r.premiumUntil) grantPremium(r.premiumUntil);
  if (r.bonus) void refreshWallet().then(() => celebratePlusBonus(r.bonus!));
  return r.pending ? 'pendente' : r.premiumUntil;
}

/** Compra o plano, com o teste grátis ou a oferta da loja quando passados. Devolve até quando vai o Plus, 'pendente'
 *  (pagamento ainda não caiu) ou null se a pessoa desistiu. */
export async function buyPlan(plan: IapPlan, userId: string, oferta?: { offerToken?: string }): Promise<string | null> {
  ofertas = null; // depois da compra, a loja pode não oferecer mais o teste
  let tx;
  try {
    tx = await NativePurchases.purchaseProduct({
      productIdentifier: IAP_PRODUCTS[plan],
      productType: PURCHASE_TYPE.SUBS,
      quantity: 1,
      appAccountToken: userId,
      // Android: o plano básico cadastrado na Play Console (mensal / anual).
      ...(android() ? { planIdentifier: plan, ...(oferta?.offerToken ? { offerToken: oferta.offerToken } : {}) } : {}),
    });
  } catch (e) {
    const msg = String((e as Error)?.message ?? e).toLowerCase();
    if (msg.includes('cancel')) return null;
    throw new Error(android() ? 'O Google Play não concluiu a compra. Tente de novo em instantes.' : 'A App Store não concluiu a compra. Tente de novo em instantes.');
  }
  if (android()) {
    const token = (tx as { purchaseToken?: string }).purchaseToken;
    if (!token) throw new Error('A compra foi feita, mas não veio a confirmação do Google Play. Toque em "Restaurar compras".');
    return confirmGoogle(token, IAP_PRODUCTS[plan]);
  }
  if (!tx.jwsRepresentation) throw new Error('A compra foi feita, mas não veio a confirmação da Apple. Toque em "Restaurar compras".');
  return confirm(tx.jwsRepresentation);
}

/** Restaurar compras: reenvia ao servidor as assinaturas desta conta Apple. */
export async function restorePlans(): Promise<string | null> {
  if (!iapAvailable()) return null;
  await NativePurchases.restorePurchases().catch(() => {});
  const { purchases } = await NativePurchases.getPurchases({ productType: PURCHASE_TYPE.SUBS });
  let best: string | null = null;
  if (android()) {
    for (const t of purchases as { purchaseToken?: string; productIdentifier?: string }[]) {
      if (!t.purchaseToken) continue;
      const until = await confirmGoogle(t.purchaseToken, t.productIdentifier ?? '').catch(() => null);
      if (until && until !== 'pendente' && (!best || until > best)) best = until;
    }
    return best;
  }
  for (const t of purchases) {
    if (!t.jwsRepresentation) continue;
    const until = await confirm(t.jwsRepresentation).catch(() => null);
    if (until && (!best || until > best)) best = until;
  }
  return best;
}

/** Gerenciar ou cancelar a assinatura (tela da própria App Store). */
export const manageSubscription = () => NativePurchases.manageSubscriptions();
