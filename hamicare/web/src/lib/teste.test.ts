import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { plannedNotifications } from './nativeReminders';
import { fresh } from './store';
import { DIA, guardaTeste, marcos } from './teste';

describe('teste grátis', () => {
  const guardado = new Map<string, string>();
  beforeEach(() => {
    guardado.clear();
    vi.stubGlobal('localStorage', { getItem: (k: string) => guardado.get(k) ?? null, setItem: (k: string, v: string) => void guardado.set(k, v) });
  });
  afterAll(() => vi.unstubAllGlobals());
  it('mostra o dia do aviso e a data certa da cobrança', () => {
    expect(marcos(7, new Date(2026, 11, 31, 22, 0))).toEqual({ aviso: 5, cobranca: '7 de janeiro' });
    expect(marcos(2, new Date(2026, 11, 31)).aviso).toBe(0);
  });
  it('agenda o lembrete 2 dias antes do fim, mesmo com os outros lembretes desligados', () => {
    const agora = new Date(2026, 11, 31, 15, 0);
    guardaTeste(7, agora.getTime());
    const s = { ...fresh(), onboarded: true };
    const n = plannedNotifications(s, agora);
    expect(n).toHaveLength(1);
    expect(n[0].schedule.at.getTime()).toBe(agora.getTime() + 5 * DIA);
    expect(plannedNotifications(s, new Date(agora.getTime() + 6 * DIA))).toEqual([]);
  });
});
