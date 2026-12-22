import { describe, expect, it } from 'vitest';
import { habitPlan, planSize } from './habitPlan';
import { libById } from '../data/tasks';

describe('plano de hábitos do começo', () => {
  const base = ['agua', 'sorrir', 'alongar-leve', 'janela', 'dentes', 'pausa'];
  it('sem respostas novas, fica o plano leve de sempre', () => {
    expect(habitPlan({ minutes: 15, feeling: 3 }, base).map((p) => p.id)).toEqual(base);
  });
  it('ansiedade e sono ruim trazem respiração e menos tela à noite, com o porquê', () => {
    const plan = habitPlan({ minutes: 15, feeling: 3, challenges: ['ansiedade', 'sono'], sleep: 'demora', bestTime: 'manha' }, base);
    const ids = plan.map((p) => p.id);
    expect(ids).toContain('respirar');
    expect(ids).toContain('sem-tela-noite');
    expect(plan.find((p) => p.id === 'sem-tela-noite')!.part).toBe('noite');
    expect(plan.find((p) => p.id === 'respirar')!.part).toBe('noite');
    expect(plan.length).toBe(planSize({ minutes: 15, feeling: 3 }));
    expect(plan.every((p) => p.why.length > 10 && libById(p.id))).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('num dia difícil o plano é menor', () => {
    expect(habitPlan({ minutes: 60, feeling: 1, challenges: ['desanimo', 'solidao', 'estresse'] }, base).length).toBe(5);
  });
});
