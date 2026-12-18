import { describe, expect, it } from 'vitest';
import { cheer, EXERCISES, framed, newCounter, P, step, thighRatio, type Counter, type ExerciseId, type Pt } from './reps';

/** Pessoa de frente, em pé, braços para baixo (coordenadas de 0 a 1). */
function body(o: { hipY?: number; kneeE?: number; kneeD?: number; armsUp?: boolean; feet?: number; hide?: number[] } = {}): Pt[] {
  const pts: Pt[] = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 0.9 }));
  const hipY = o.hipY ?? 0.55;
  const feet = o.feet ?? 0.08;
  pts[P.nariz] = { x: 0.5, y: 0.15, visibility: 0.9 };
  pts[P.ombroE] = { x: 0.43, y: 0.28, visibility: 0.9 };
  pts[P.ombroD] = { x: 0.57, y: 0.28, visibility: 0.9 };
  const wristY = o.armsUp ? 0.08 : 0.55;
  pts[P.pulsoE] = { x: 0.4, y: wristY, visibility: 0.9 };
  pts[P.pulsoD] = { x: 0.6, y: wristY, visibility: 0.9 };
  pts[P.quadrilE] = { x: 0.46, y: hipY, visibility: 0.9 };
  pts[P.quadrilD] = { x: 0.54, y: hipY, visibility: 0.9 };
  // Canela sempre de 0,2; o joelho sobe junto com a coxa.
  pts[P.joelhoE] = { x: 0.46, y: o.kneeE ?? hipY + 0.2, visibility: 0.9 };
  pts[P.joelhoD] = { x: 0.54, y: o.kneeD ?? hipY + 0.2, visibility: 0.9 };
  pts[P.tornozeloE] = { x: 0.5 - feet, y: (o.kneeE ?? hipY + 0.2) + 0.2, visibility: 0.9 };
  pts[P.tornozeloD] = { x: 0.5 + feet, y: (o.kneeD ?? hipY + 0.2) + 0.2, visibility: 0.9 };
  for (const i of o.hide ?? []) pts[i] = { ...pts[i], visibility: 0.1 };
  return pts;
}

/** Roda uma sequência de quadros, um a cada 100 ms, cada pose repetida `hold` vezes. */
function run(ex: ExerciseId, poses: Pt[][], hold = 4): Counter {
  let c = newCounter(ex);
  let t = 0;
  for (const p of poses) for (let i = 0; i < hold; i++) c = step(c, p, (t += 100));
  return c;
}

const stand = body();
const sit = body({ hipY: 0.7, kneeE: 0.72, kneeD: 0.72 }); // coxa deitada (de frente, a coxa "some")
const halfSquat = body({ hipY: 0.66, kneeE: 0.75, kneeD: 0.75 });

describe('contagem de movimentos', () => {
  it('mede a coxa: em pé ≈ 1, sentado ≈ 0', () => {
    expect(thighRatio(stand[P.quadrilE], stand[P.joelhoE], stand[P.tornozeloE])).toBeCloseTo(1, 1);
    expect(thighRatio(sit[P.quadrilE], sit[P.joelhoE], sit[P.tornozeloE])).toBeLessThan(0.2);
  });

  it('sentar e levantar: conta ao levantar, não ao sentar', () => {
    expect(run('sentar', [stand, sit]).count).toBe(0);
    expect(run('sentar', [stand, sit, stand]).count).toBe(1);
    expect(run('sentar', [stand, sit, stand, sit, stand, sit, stand]).count).toBe(3);
  });

  it('meio agachamento conta no agachamento, mas não no sentar', () => {
    expect(run('agachamento', [stand, halfSquat, stand, halfSquat, stand]).count).toBe(2);
    expect(run('sentar', [stand, halfSquat, stand]).count).toBe(0);
  });

  it('ignora tremidinha e quadros perdidos', () => {
    const almost = body({ hipY: 0.6, kneeE: 0.73, kneeD: 0.73 });
    expect(run('agachamento', [stand, almost, stand, almost, stand]).count).toBe(0);
    expect(run('sentar', [stand, sit, [] as Pt[], stand]).count).toBe(1);
  });

  it('braços para o alto: sobe e desce = 1', () => {
    const up = body({ armsUp: true });
    expect(run('bracos', [stand, up, stand, up, stand]).count).toBe(2);
    expect(run('bracos', [stand, up]).count).toBe(0);
  });

  it('marcha: cada joelho que sobe conta 1', () => {
    const e = body({ kneeE: 0.62 }); // joelho esquerdo lá em cima
    const d = body({ kneeD: 0.62 });
    expect(run('marcha', [stand, e, stand, d, stand, e, stand, d, stand]).count).toBe(4);
  });

  it('polichinelo sem pulo: abrir e fechar = 1', () => {
    const open = body({ armsUp: true, feet: 0.16 });
    const armsOnly = body({ armsUp: true });
    expect(run('polichinelo', [stand, open, stand, open, stand]).count).toBe(2);
    expect(run('polichinelo', [stand, armsOnly, stand]).count).toBe(0);
  });

  it('não conta dois movimentos rápidos demais', () => {
    // Quadros a cada 30 ms: o segundo "sobe e desce" termina menos de 350 ms depois do primeiro.
    let c = newCounter('bracos');
    const up = body({ armsUp: true });
    let t = 1000;
    for (const p of [stand, up, stand, up, stand]) for (let i = 0; i < 4; i++) c = step(c, p, (t += 30));
    expect(c.count).toBe(1);
  });

  it('confere se o corpo está na câmera', () => {
    const sentar = EXERCISES.find((e) => e.id === 'sentar')!;
    const bracos = EXERCISES.find((e) => e.id === 'bracos')!;
    expect(framed(sentar, stand)).toBe(true);
    const noLegs = body({ hide: [P.joelhoE, P.joelhoD, P.tornozeloE, P.tornozeloD] });
    expect(framed(sentar, noLegs)).toBe(false);
    expect(framed(bracos, noLegs)).toBe(true);
    expect(framed(bracos, null)).toBe(false);
  });

  it('recadinhos gentis', () => {
    expect(cheer(0, 10)).toContain('começar');
    expect(cheer(9, 10)).toBe('Só mais um!');
    expect(cheer(10, 10)).toContain('conseguiu');
  });
});
