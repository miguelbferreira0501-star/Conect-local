import { describe, expect, it, vi } from 'vitest';

vi.mock('@capawesome/capacitor-app-update', () => ({
  AppUpdate: {},
  AppUpdateAvailability: { UNKNOWN: 0, UPDATE_NOT_AVAILABLE: 1, UPDATE_AVAILABLE: 2, UPDATE_IN_PROGRESS: 3 },
  AppUpdateResultCode: { OK: 0, CANCELED: 1 },
}));

const { updateToShow, SNOOZE_MS } = await import('./appUpdate');

const NOW = 1_800_000_000_000;
const info = (updateAvailability: number, availableVersionCode = '29', currentVersionCode = '28') => ({ updateAvailability, availableVersionCode, currentVersionCode });

describe('aviso de versão nova', () => {
  it('avisa quando a Play tem versão nova', () => {
    expect(updateToShow(info(2), null, NOW)).toBe('29');
    expect(updateToShow(info(3), null, NOW)).toBe('29');
  });

  it('fica quieto sem versão nova, sem resposta ou com número que não é maior', () => {
    expect(updateToShow(null, null, NOW)).toBeNull();
    expect(updateToShow(info(1), null, NOW)).toBeNull();
    expect(updateToShow(info(0), null, NOW)).toBeNull();
    expect(updateToShow(info(2, '28', '28'), null, NOW)).toBeNull();
  });

  it('"Depois" esconde só aquela versão, por 2 dias', () => {
    const snooze = { code: '29', until: NOW + SNOOZE_MS };
    expect(updateToShow(info(2), snooze, NOW)).toBeNull();
    expect(updateToShow(info(2), snooze, NOW + SNOOZE_MS + 1)).toBe('29');
    expect(updateToShow(info(2, '30'), snooze, NOW)).toBe('30');
  });
});
