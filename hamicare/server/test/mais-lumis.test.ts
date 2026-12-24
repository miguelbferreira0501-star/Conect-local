import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import pg from 'pg';
import { call, newUser, setupDatabase } from './helpers';
import { DEFAULT_GAME } from '../../web/src/shared/game';

setupDatabase();

// A migração 026 roda sobre contas e configurações que já existem: aqui ela roda de novo num banco com gente dentro.
const SQL = readFileSync(new URL('../src/migrations/026_mais_lumis.sql', import.meta.url), 'utf8');

describe('migração dos lumis', () => {
  it('quem já tinha conta ganha 670 uma vez só, e a versão salva pela administração sobe só nos lumis', async () => {
    const u = await newUser('Joana');
    await call('GET', '/game/wallet', undefined, u.cookie);
    const c = new pg.Client({ connectionString: process.env.DATABASE_OWNER_URL });
    await c.connect();
    try {
      await c.query('UPDATE game_wallet SET coins = 45 WHERE user_id = $1', [u.id]);
      const antiga = { ...DEFAULT_GAME, version: 2, task: { ...DEFAULT_GAME.task, xp: [1, 2, 9], coins: [3, 5, 8] }, caps: { ...DEFAULT_GAME.caps, day: { xp: 31, coins: 45 } }, extra: undefined };
      await c.query('INSERT INTO game_config (version, config) VALUES (2, $1)', [JSON.stringify(antiga)]);
      await c.query(SQL);
      const coins = async () => (await c.query('SELECT coins FROM game_wallet WHERE user_id = $1', [u.id])).rows[0].coins;
      expect(await coins()).toBe(715);
      const v = (await c.query('SELECT version, config FROM game_config ORDER BY version DESC LIMIT 1')).rows[0];
      expect(v.version).toBe(3);
      expect(v.config.version).toBe(3);
      expect(v.config.task).toMatchObject({ xp: [1, 2, 9], coins: DEFAULT_GAME.task.coins });
      expect(v.config.caps.day).toEqual({ xp: 31, coins: DEFAULT_GAME.caps.day.coins });
      expect(v.config.small).toEqual(DEFAULT_GAME.small);
      expect(v.config.quest).toEqual(DEFAULT_GAME.quest);
      expect(v.config.levelUp).toEqual(DEFAULT_GAME.levelUp);
      expect(v.config.arenas).toEqual(JSON.parse(JSON.stringify(DEFAULT_GAME.arenas)));
      await c.query(SQL);
      expect(await coins()).toBe(715);
    } finally {
      await c.end();
    }
  });
});
