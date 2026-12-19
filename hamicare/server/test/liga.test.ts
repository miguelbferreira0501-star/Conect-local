import { describe, expect, it } from 'vitest';
import pg from 'pg';
import { befriend, call, newUser, setupDatabase, withProfile } from './helpers';
import { prevWeek, weekStart } from '../../web/src/shared/copa';

setupDatabase();

const today = () => new Date().toISOString().slice(0, 10);
const task = (id: string) => ({ op: 'grant', src: { kind: 'tarefa', id, energy: 1, cat: 'habitos', date: today() } });
const liga = async (u: { cookie: string }) => (await call('GET', `/social/liga?day=${today()}`, undefined, u.cookie)).body;
async function earn(u: { cookie: string }, n: number, tag: string) {
  await call('GET', '/game/wallet', undefined, u.cookie);
  await call('POST', '/game/ops', { ops: Array.from({ length: n }, (_, i) => task(`${tag}-${i}`)) }, u.cookie);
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

describe('Ligas por XP', () => {
  it('só entra quem ganhou XP; o grupo mistura desconhecidos da mesma divisão e os amigos têm placar à parte', async () => {
    const ana = await withProfile('Ana Liga');
    const bia = await withProfile('Bia Liga');
    const caio = await withProfile('Caio Liga');
    await befriend(ana, bia);

    const vazio = await liga(ana);
    expect(vazio.liga.tier).toBeNull();
    expect(vazio.liga.rows).toEqual([]);

    await earn(ana, 3, 'ana');
    await earn(caio, 1, 'caio');
    const a = await liga(ana);
    expect(a.liga.tier).toBe(0);
    expect(a.liga.week).toBe(weekStart(today()));
    expect(a.liga.myXp).toBeGreaterThan(0);
    await liga(caio);
    const again = await liga(ana);
    const names = again.liga.rows.map((r: { name: string }) => r.name);
    expect(names).toContain('Caio Liga');
    expect(names[0]).toBe('Ana Liga');
    // Bia não ganhou XP: não está no grupo, mas aparece entre os amigos (com 0).
    expect(names).not.toContain('Bia Liga');
    expect(again.liga.friends.map((r: { name: string; xp: number }) => [r.name, r.xp > 0])).toEqual([
      ['Ana Liga', true],
      ['Bia Liga', false],
    ]);
    expect(JSON.stringify(again)).not.toMatch(/mood|humor|peso|kcal|email/i);
  });

  it('fecha a semana: os 7 primeiros sobem, os 5 últimos descem e o resto fica', async () => {
    const people: { id: string; cookie: string }[] = [];
    for (let i = 0; i < 13; i++) people.push(await withProfile(`Pessoa ${String(i).padStart(2, '0')}`));
    const last = prevWeek(weekStart(today()));
    await owner(async (c) => {
      for (const [i, p] of people.entries()) {
        await c.query('INSERT INTO league_entries (week, user_id, tier, bracket, cohort) VALUES ($1, $2, 2, $3, 900)', [last, p.id, 'adulto']);
        await c.query("INSERT INTO game_ledger (user_id, ref, label, coins, xp, day) VALUES ($1, 'teste:liga', 'teste', 0, $2, $3)", [p.id, 1000 - i * 10, last]);
      }
    });
    const first = people[0];
    const seventh = people[6];
    const middle = people[7];
    const lastOne = people[12];
    for (const p of [first, seventh, middle, lastOne]) await earn(p, 1, `w-${p.id}`);
    expect((await liga(first)).liga).toMatchObject({ tier: 3, lastTier: 2 });
    expect((await liga(seventh)).liga.tier).toBe(3);
    expect((await liga(middle)).liga.tier).toBe(2);
    expect((await liga(lastOne)).liga.tier).toBe(1);
  });

  it('menores de 13 ficam de fora e adolescentes não competem com adultos', async () => {
    const kid = await newUser('Kid Liga', 'ate12');
    expect((await liga(kid)).liga ?? null).toBeNull();

    const teen = await withProfile('Teen Liga', '13a17');
    const adult = await withProfile('Adulto Liga');
    await earn(teen, 1, 'teen');
    await earn(adult, 1, 'adult');
    await liga(adult);
    const t = await liga(teen);
    expect(t.liga.tier).toBe(0);
    expect(t.liga.rows.map((r: { name: string }) => r.name)).toEqual(['Teen Liga']);
  });

  it('quem saiu do ranking não vê a liga', async () => {
    const u = await withProfile('Fora Liga');
    await call('PUT', '/social/profile', { name: 'Fora Liga', pet: { name: 'Pa', fur: 'caramelo', phase: 1, outfit: { chapeu: null, oculos: null, roupa: null, acessorio: null } }, house: { wallpaper: 'p-creme', floor: 'f-madeira', items: [] }, level: 2, acceptsRequests: true, ranked: false }, u.cookie);
    expect(await liga(u)).toEqual({ liga: null, optedOut: true });
  });
});
