import { describe, expect, it } from 'vitest';
import { COPA, daysLeft, dayPoints, emptyDay, gapAhead, prizesOf, standings, weekPoints, weekStart } from './copa';

const day = (p: Partial<ReturnType<typeof emptyDay>>) => ({ ...emptyDay(), presenca: true, ...p });

describe('Copa dos Lumbis', () => {
  it('semana de segunda a domingo', () => {
    expect(weekStart('2026-12-14')).toBe('2026-12-14'); // segunda
    expect(weekStart('2026-12-20')).toBe('2026-12-14'); // domingo
    expect(weekStart('2026-12-17')).toBe('2026-12-14');
    expect(daysLeft('2026-12-14')).toBe(6);
    expect(daysLeft('2026-12-20')).toBe(0);
  });

  it('teto de 100 por dia: muitas missões não compram a vitória', () => {
    expect(dayPoints(day({}))).toBe(20);
    expect(dayPoints(day({ tarefas: 1 }))).toBe(50);
    expect(dayPoints(day({ tarefas: 20, mente: true, carinho: true }))).toBe(COPA.maxDia);
    expect(dayPoints(emptyDay())).toBe(0);
  });

  it('descanso vale 50, no máximo 2 por semana', () => {
    const start = '2026-12-14';
    const days = Object.fromEntries(['14', '15', '16'].map((d) => [`2026-12-${d}`, day({ descanso: true })]));
    expect(weekPoints(days, start)).toEqual([50, 50, 20, 0, 0, 0, 0]);
  });

  it('quem aparece todo dia ganha de quem faz tudo num dia só', () => {
    const start = '2026-12-14';
    const daily = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`2026-12-${14 + i}`, day({ tarefas: 1 })]));
    const binge = { '2026-12-14': day({ tarefas: 30, mente: true, carinho: true }) };
    const rows = standings([
      { userId: 'a', name: 'Ana', pet: null, me: false, days: weekPoints(binge, start) },
      { userId: 'b', name: 'Bia', pet: null, me: true, days: weekPoints(daily, start) },
    ]);
    expect(rows.map((r) => [r.name, r.total, r.place])).toEqual([
      ['Bia', 350, 1],
      ['Ana', 100, 2],
    ]);
    expect(prizesOf(rows, 'b')).toEqual(['ouro', 'presenca']);
    expect(prizesOf(rows, 'a')).toEqual(['prata']);
    expect(gapAhead(rows, 'a')).toEqual({ name: 'Bia', gap: 251 });
  });

  it('empate divide a posição; sozinho não ganha pódio', () => {
    const rows = standings([
      { userId: 'a', name: 'Ana', pet: null, me: true, days: [50, 0, 0, 0, 0, 0, 0] },
      { userId: 'b', name: 'Bia', pet: null, me: false, days: [50, 0, 0, 0, 0, 0, 0] },
    ]);
    expect(rows.map((r) => r.place)).toEqual([1, 1]);
    const alone = standings([{ userId: 'a', name: 'Ana', pet: null, me: true, days: [50, 50, 50, 50, 50, 0, 0] }]);
    expect(prizesOf(alone, 'a')).toEqual(['presenca']);
  });
});
