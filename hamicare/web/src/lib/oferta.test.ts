import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PRAZO, contasDo, dealAtivo, dealNoCupom, marcaVisto, podeCupom, relogio } from './oferta';
import type { State } from '../types';

const deal = { offerId: 'boas-vindas', offerToken: 't', price: 'R$ 45,99' };
const pessoa = (x: { idade?: string; humor?: number; criada?: string } = {}) =>
  ({ createdAt: x.criada ?? '2026-12-01', profile: { ageGroup: x.idade ?? '18mais' }, days: { '2026-12-30': { mood: x.humor ?? 4 } } }) as unknown as State;
const guarda = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => guarda.get(k) ?? null, setItem: (k: string, v: string) => void guarda.set(k, v) });

describe('cupom do Lumbi+', () => {
  beforeEach(() => guarda.clear());

  it('o relógio começa quando a pessoa vê, não recomeça e o desconto some no fim', () => {
    const t0 = Date.now();
    expect(dealAtivo(deal)).toBeUndefined();
    expect(dealNoCupom(deal)).toBe(deal);
    marcaVisto('2026-12-30', false, deal);
    marcaVisto('2026-12-31', false, deal);
    expect(dealAtivo(deal)).toBe(deal);
    expect(dealAtivo(deal, t0 + PRAZO + 2000)).toBeUndefined();
    expect(dealNoCupom(deal, t0 + PRAZO + 2000)).toBeUndefined();
  });

  it('só para adultos sem Plus, uma vez por dia e nunca num dia difícil', () => {
    const d = '2026-12-30';
    expect(podeCupom(pessoa(), 'planos', d, false)).toBe(true);
    expect(podeCupom(pessoa(), 'planos', d, true)).toBe(false);
    for (const idade of ['ate12', '13a17']) expect(podeCupom(pessoa({ idade }), 'planos', d, false)).toBe(false);
    expect(podeCupom(pessoa({ humor: 2 }), 'planos', d, false)).toBe(false);
    marcaVisto(d, false);
    expect(podeCupom(pessoa(), 'planos', d, false)).toBe(false);
  });

  it('no Início: a partir do terceiro dia e uma vez por semana', () => {
    expect(podeCupom(pessoa({ criada: '2026-12-29' }), 'inicio', '2026-12-30', false)).toBe(false);
    expect(podeCupom(pessoa(), 'inicio', '2026-12-30', false)).toBe(true);
    marcaVisto('2026-12-25', true);
    expect(podeCupom(pessoa(), 'inicio', '2026-12-30', false)).toBe(false);
    marcaVisto('2026-12-23', true);
    expect(podeCupom(pessoa(), 'inicio', '2026-12-30', false)).toBe(true);
  });

  it('as contas usam o preço da loja', () => {
    expect(contasDo({})).toEqual({ ano: 'R$ 65,99', mes: 'R$ 9,99', porMes: 'R$ 5,50', cheio: 'R$ 119,88', desconto: 45 });
    const c = contasDo({ anual: { price: 'R$ 329,90', valor: 329.9, moeda: 'BRL' }, mensal: { price: 'R$ 49,90', valor: 49.9, moeda: 'BRL' } });
    expect(c).toEqual({ ano: 'R$ 329,90', mes: 'R$ 49,90', porMes: 'R$ 27,49', cheio: 'R$ 598,80', desconto: 45 });
    expect(relogio(PRAZO - 1000)).toBe('47:59:59');
  });
});
