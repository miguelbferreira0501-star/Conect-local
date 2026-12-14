import { afterEach, describe, expect, it } from 'vitest';
import pg from 'pg';
import { setPushSender } from '../src/push';
import { befriend, call, newUser, setupDatabase, withProfile } from './helpers';
import { prevWeek, weekStart } from '../../web/src/shared/copa';

setupDatabase();

const today = () => new Date().toISOString().slice(0, 10);
const task = (id: string, date = today()) => ({ op: 'grant', src: { kind: 'tarefa', id, energy: 1, cat: 'habitos', date } });
const tick = () => new Promise((r) => setTimeout(r, 150));
afterEach(() => setPushSender(null));

function noonTz(): string {
  let off = (((12 - new Date().getUTCHours()) % 24) + 24) % 24;
  if (off > 12) off -= 24;
  return off === 0 ? 'UTC' : `Etc/GMT${off > 0 ? '-' : '+'}${Math.abs(off)}`;
}
async function withPush(u: { cookie: string }, name: string) {
  await call('PUT', '/push/prefs', { enabled: true, time: '19:00', tz: noonTz() }, u.cookie);
  await call('POST', '/push/subscribe', { endpoint: `https://push.exemplo.com/${name}`, keys: { p256dh: 'x', auth: 'y' } }, u.cookie);
}
async function owner<T>(fn: (c: pg.Client) => Promise<T>): Promise<T> {
  const c = new pg.Client({ connectionString: process.env.DATABASE_OWNER_URL });
  await c.connect();
  try {
    return await fn(c);
  } finally {
    await c.end();
  }
}
const copa = async (u: { cookie: string }) => (await call('GET', `/social/copa?day=${today()}`, undefined, u.cookie)).body;

describe('Copa dos Lumbis', () => {
  it('placar só entre amigos, com teto de 100 patinhas por dia e sem nada sensível', async () => {
    const ana = await withProfile('Ana Copa');
    const bia = await withProfile('Bia Copa');
    const estranho = await withProfile('Estranho Copa');
    await befriend(ana, bia);

    // Ana faz 5 missões e escreve no diário: 20 + 30 + 15 + 15 + 10 = 90 (missões além da 3ª não contam).
    await call('GET', '/game/wallet', undefined, ana.cookie);
    await call('POST', '/game/ops', { ops: [...[1, 2, 3, 4, 5].map((n) => task(`agua-${n}`)), { op: 'grant', src: { kind: 'diario', date: today() } }] }, ana.cookie);
    // Bia só registra o humor: aparece (20), sem saber nada do humor dela.
    await call('GET', '/game/wallet', undefined, bia.cookie);
    await call('POST', '/game/ops', { ops: [{ op: 'grant', src: { kind: 'humor', date: today() } }] }, bia.cookie);

    const r = await copa(ana);
    expect(r.copa.week).toBe(weekStart(today()));
    expect(r.copa.rows.map((x: { name: string; total: number; place: number }) => [x.name, x.total, x.place])).toEqual([
      ['Ana Copa', 90, 1],
      ['Bia Copa', 20, 2],
    ]);
    expect(r.copa.today).toMatchObject({ presenca: true, tarefas: 5, mente: true });
    expect(JSON.stringify(r)).not.toMatch(/mood|humor|peso|kcal/i);

    // Carinho na casa da Bia: +10 (fica em 100, o teto).
    await call('POST', `/social/visits/${bia.id}`, { reaction: 'carinho' }, ana.cookie);
    expect((await copa(ana)).copa.rows[0].total).toBe(100);

    // Quem não é amigo não aparece.
    expect((await copa(estranho)).copa.rows.map((x: { name: string }) => x.name)).toEqual(['Estranho Copa']);
  });

  it('descanso conta 50; quem sai do ranking sai da Copa; menor de 13 não entra', async () => {
    const cris = await withProfile('Cris Copa');
    expect((await call('POST', '/social/copa/dia', { day: today(), rest: true }, cris.cookie)).status).toBe(200);
    expect((await copa(cris)).copa.rows[0].total).toBe(50);
    expect((await call('POST', '/social/copa/dia', { day: '2020-01-01', rest: true }, cris.cookie)).status).toBe(422);

    await call('PUT', '/social/profile', { name: 'Cris Copa', pet: { name: 'Pa', fur: 'caramelo', phase: 1, outfit: { chapeu: null, oculos: null, roupa: null, acessorio: null } }, house: { wallpaper: 'p-creme', floor: 'f-madeira', items: [] }, level: 2, acceptsRequests: true, ranked: false }, cris.cookie);
    expect(await copa(cris)).toEqual({ copa: null, optedOut: true });

    const kid = await newUser('Kid', 'ate12');
    expect((await call('GET', '/social/copa', undefined, kid.cookie)).status).toBe(403);
  });

  it('avisa uma vez quando alguém passa você, e não avisa em dia de "hoje não"', async () => {
    const box: string[] = [];
    setPushSender(async (_s, p) => void box.push(JSON.parse(p).body));
    const ana = await withProfile('Ana Passa');
    const bia = await withProfile('Bia Passa');
    await befriend(ana, bia);
    await withPush(bia, 'bia-passa');

    await call('GET', '/game/wallet', undefined, bia.cookie);
    await call('POST', '/game/ops', { ops: [task('b1')] }, bia.cookie);
    await copa(bia); // Bia na frente (50 x 0)
    await call('GET', '/game/wallet', undefined, ana.cookie);
    await call('POST', '/game/ops', { ops: [task('a1'), task('a2')] }, ana.cookie);
    await copa(ana); // Ana passa (65 x 50)
    await tick();
    expect(box.filter((b) => b.includes('passou você'))).toHaveLength(1);
    expect(box[0]).toContain('Ana Passa');
    await copa(ana);
    await tick();
    expect(box.filter((b) => b.includes('passou você'))).toHaveLength(1);

    // Bia volta à frente e depois pede silêncio: Ana passar de novo não gera aviso.
    await call('POST', '/game/ops', { ops: [task('b2'), task('b3'), { op: 'grant', src: { kind: 'pote', date: today() } }] }, bia.cookie);
    await copa(bia);
    await call('POST', '/social/copa/dia', { day: today(), quiet: true }, bia.cookie);
    await owner((c) => c.query('DELETE FROM cup_notices'));
    await call('POST', '/game/ops', { ops: [task('a3'), { op: 'grant', src: { kind: 'diario', date: today() } }] }, ana.cookie);
    await call('POST', `/social/visits/${bia.id}`, { reaction: 'carinho' }, ana.cookie);
    await copa(ana);
    await tick();
    expect(box.filter((b) => b.includes('passou você'))).toHaveLength(1);
  });

  it('prêmio da semana passada só para quem ganhou de verdade', async () => {
    const ana = await withProfile('Ana Premio');
    const bia = await withProfile('Bia Premio');
    await befriend(ana, bia);
    const last = prevWeek(weekStart(today()));
    // Semana passada: Ana fez 1 missão por dia (50) em 5 dias; Bia, nada.
    await call('GET', '/game/wallet', undefined, ana.cookie);
    await owner(async (c) => {
      for (let i = 0; i < 5; i++) {
        await c.query("INSERT INTO game_ledger (user_id, ref, label, coins, day) VALUES ($1, $2, 'Missão', 1, $3::date + $4::int)", [ana.id, `tarefa:${last}:${i}`, last, i]);
      }
    });
    const r = await copa(ana);
    expect(r.copa.last.prizes).toEqual(['ouro', 'presenca']);
    const ok = await call('POST', '/game/ops', { ops: [{ op: 'grant', src: { kind: 'copa', week: last, prize: 'ouro' } }, { op: 'grant', src: { kind: 'copa', week: last, prize: 'presenca' } }] }, ana.cookie);
    expect(ok.status).toBe(200);
    const w = await call('GET', '/game/wallet', undefined, ana.cookie);
    expect(w.body.ledger.filter((l: { ref: string }) => l.ref.startsWith('copa:')).map((l: { coins: number }) => l.coins).sort()).toEqual([100, 30]);

    // Bia não ganhou nada: o servidor recusa.
    await call('GET', '/game/wallet', undefined, bia.cookie);
    await call('POST', '/game/ops', { ops: [{ op: 'grant', src: { kind: 'copa', week: last, prize: 'prata' } }] }, bia.cookie);
    const wb = await call('GET', '/game/wallet', undefined, bia.cookie);
    expect(wb.body.ledger.some((l: { ref: string }) => l.ref.startsWith('copa:'))).toBe(false);
  });
});
