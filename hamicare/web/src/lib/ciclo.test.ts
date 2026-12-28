import { describe, expect, it } from 'vitest';
import { cicloReminder, doctorNotes, forecast, lengthOf, newCiclo, parseCiclo, patterns, statusOf, withEnd, withNote, withStart, type Ciclo } from './ciclo';
import { addDays } from './util';

const base = (starts: string[], over: Partial<Ciclo> = {}): Ciclo => ({ ...newCiclo(starts[0], 28, 5), periods: starts.map((s) => ({ s, e: addDays(s, 4) })), ...over });

describe('meu ciclo', () => {
  it('conta os dias e a previsão, inclusive na virada do ano', () => {
    const c = newCiclo('2026-12-20', null, 5);
    expect(lengthOf(c)).toBe(28);
    expect(statusOf(c, '2026-12-20')).toMatchObject({ phase: 'menstruada', day: 1, next: '2027-01-17', colo: true });
    expect(statusOf(c, '2026-12-25')?.phase).toBe('acabou?');
    expect(statusOf(withEnd(c, '2026-12-24'), '2026-12-25')?.phase).toBe('livre');
    expect(statusOf(c, '2027-01-02')).toMatchObject({ phase: 'livre', left: 15, colo: false });
    expect(statusOf(c, '2027-01-12')?.phase).toBe('perto');
    expect(statusOf(c, '2027-01-15')).toMatchObject({ phase: 'janela', colo: true });
    expect(statusOf(c, '2027-01-22')?.phase).toBe('depois');
    expect(statusOf(c, '2027-04-01')?.phase).toBe('parado');
  });
  it('usa a média de quem já marcou mais ciclos', () => {
    expect(lengthOf(base(['2026-09-01', '2026-10-02', '2026-11-01']))).toBe(31);
    // um buraco enorme é mês sem marcar
    expect(lengthOf(base(['2026-01-01', '2026-10-02', '2026-11-01']))).toBe(29);
  });
  it('corrige um começo próximo em vez de criar outro', () => {
    const c = withStart(newCiclo('2026-12-20', 28, 5), '2026-12-18');
    expect(c.periods).toEqual([{ s: '2026-12-18' }]);
    expect(withStart(c, '2027-01-15').periods).toHaveLength(2);
  });
  it('não prevê datas passadas nem depois de muito tempo sem marcar', () => {
    const c = newCiclo('2026-12-01', 28, 3);
    expect([...forecast(c, '2026-12-28')].slice(0, 3)).toEqual(['2026-12-29', '2026-12-30', '2026-12-31']);
    expect([...forecast(c, '2026-12-30')][0]).toBe('2026-12-31');
    expect(forecast(c, '2027-06-01').size).toBe(0);
  });
  it('só fala de padrão com 2 ciclos ou mais', () => {
    let c = base(['2026-10-01', '2026-10-29', '2026-11-26']);
    c = withNote(c, '2026-10-28', { x: ['Cansaço'] });
    expect(patterns(c)).toEqual([]);
    c = withNote(c, '2026-11-24', { x: ['Cansaço'] });
    expect(patterns(c)).toEqual(['Cansaço: apareceu nos dias antes da menstruação em 2 ciclos.']);
  });
  it('sugere médico fora da faixa, com limite maior na adolescência', () => {
    const c = base(['2026-08-01', '2026-09-10', '2026-10-20']);
    expect(doctorNotes(c, '2026-10-22')).toHaveLength(1);
    expect(doctorNotes(c, '2026-10-22', true)).toHaveLength(0);
    expect(doctorNotes(base(['2026-10-01', '2026-10-29']), '2026-11-02')).toEqual([]);
  });
  it('o lembrete não diz do que se trata', () => {
    const c = { ...newCiclo('2026-12-20', 28, 5), remind: true };
    const r = cicloReminder(c, '2026-12-28');
    expect(r?.date).toBe('2027-01-15');
    expect(r?.body).not.toMatch(/menstru|ciclo|TPM/i);
    expect(cicloReminder({ ...c, remind: false }, '2026-12-28')).toBeNull();
  });
  it('aguenta dados estragados', () => {
    expect(parseCiclo('{')).toBeNull();
    expect(parseCiclo('{"v":1,"periods":[{"s":"x"},{"s":"2026-12-01","e":"2026-11-01"}],"dur":99}')).toMatchObject({ dur: 10, len: null, periods: [{ s: '2026-12-01' }], home: true });
  });
});
