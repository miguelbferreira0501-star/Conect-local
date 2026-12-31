// O teste grátis só aparece quando a loja manda a oferta (Google Play: oferta própria do plano básico, com preço 0).
import { beforeEach, describe, expect, it, vi } from 'vitest';

const getProducts = vi.fn();
vi.mock('@capgo/native-purchases', () => ({
  NativePurchases: { getProducts: (...a: unknown[]) => getProducts(...a) },
  PURCHASE_TYPE: { SUBS: 'subs' },
  INTRO_ELIGIBILITY_STATUS: { INTRO_ELIGIBILITY_STATUS_INELIGIBLE: 1 },
}));
vi.mock('./native', () => ({ nativePlatform: () => 'android' }));
vi.mock('./social/api', () => ({ http: vi.fn() }));
vi.mock('./store', () => ({ celebratePlusBonus: vi.fn(), grantPremium: vi.fn() }));
vi.mock('./gameSync', () => ({ refreshWallet: vi.fn() }));
import { loadStoreOffers } from './iap';

const base = (plano: 'mensal' | 'anual', priceString: string) => ({ identifier: plano, planIdentifier: `com.hamicare.app.plus.${plano}`, priceString, offerId: null, offerToken: `base-${plano}`, introductoryPrice: null });
const teste = (plano: 'mensal' | 'anual', priceString: string, dias: number) => ({
  ...base(plano, priceString),
  offerId: 'teste-gratis',
  offerToken: `teste-${plano}`,
  introductoryPrice: { price: 0, numberOfPeriods: 1, subscriptionPeriod: { numberOfUnits: dias, unitString: 'day' } },
});

describe('ofertas da Google Play', () => {
  beforeEach(() => getProducts.mockReset());

  it('com a oferta ativa, mostra os dias de teste e compra com ela', async () => {
    getProducts.mockResolvedValue({ products: [teste('anual', 'R$ 65,99', 7), base('anual', 'R$ 65,99'), base('mensal', 'R$ 9,99'), teste('mensal', 'R$ 9,99', 3)] });
    const o = await loadStoreOffers();
    expect(o.prices).toEqual({ anual: { price: 'R$ 65,99' }, mensal: { price: 'R$ 9,99' } });
    expect(o.trials).toEqual({ anual: { days: 7, offerToken: 'teste-anual' }, mensal: { days: 3, offerToken: 'teste-mensal' } });
  });

  it('oferta paga (preço menor no primeiro ano) vem separada do teste grátis', async () => {
    const boas = { ...base('anual', 'R$ 65,99'), price: 65.99, currencyCode: 'BRL', offerId: 'boas-vindas', offerToken: 'bv', introductoryPrice: { price: 45.99, priceString: 'R$ 45,99', numberOfPeriods: 1, subscriptionPeriod: { numberOfUnits: 1, unitString: 'year' } } };
    getProducts.mockResolvedValue({ products: [boas, base('anual', 'R$ 65,99')] });
    const o = await loadStoreOffers();
    expect(o.prices.anual).toEqual({ price: 'R$ 65,99', valor: 65.99, moeda: 'BRL' });
    expect(o.deals).toEqual({ anual: { offerId: 'boas-vindas', offerToken: 'bv', price: 'R$ 45,99' } });
    expect(o.trials).toEqual({});
  });

  it('sem oferta para a conta, vêm só os preços (nenhum teste prometido)', async () => {
    getProducts.mockResolvedValue({ products: [base('anual', 'R$ 65,99'), base('mensal', 'R$ 9,99')] });
    const o = await loadStoreOffers();
    expect(o.prices.anual).toEqual({ price: 'R$ 65,99' });
    expect(o.trials).toEqual({});
  });
});
