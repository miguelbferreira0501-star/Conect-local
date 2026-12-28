import { describe, expect, it } from 'vitest';
import pg from 'pg';
import { app, call, setupDatabase } from './helpers';
import { purgeBilhetes } from '../src/routes/bilhete';

setupDatabase();
const novo = { de: 'Ana', para: 'Beto', pet: 'Paçoca', need: 'casa', v: 0 };
const page = async (code: string) => {
  const r = await app.request(`/bilhete/${code}`);
  return { status: r.status, html: await r.text(), h: r.headers };
};

describe('Pede por mim', () => {
  it('cria sem conta, quem recebe lê e responde, e a resposta volta só para quem tem a chave', async () => {
    const r = await call('POST', '/bilhetes', novo);
    expect(r.status).toBe(201);
    const { code, key } = r.body;
    const p = await page(code);
    expect(p.status).toBe(200);
    expect(p.html).toContain('Oi, Beto! Aqui é Paçoca');
    expect(p.html).toContain('hoje a louça pode ser sua?');
    expect(p.html).toContain('noindex');
    expect(p.html).not.toContain(key);
    expect(p.html).not.toMatch(/tiktok/i);
    expect(p.h.get('cache-control')).toBe('no-store');

    // abrir a página (ou o WhatsApp espiar o link) não responde nada
    expect((await call('POST', '/bilhetes/respostas', { items: [{ code, key }] })).body.answers).toEqual([]);
    expect((await call('POST', `/bilhetes/${code}/responder`, { answer: 'sim' })).body.answer).toBe('sim');
    // vale a primeira resposta
    expect((await call('POST', `/bilhetes/${code}/responder`, { answer: 'abraco' })).body.answer).toBe('sim');
    expect((await call('POST', '/bilhetes/respostas', { items: [{ code, key }] })).body.answers).toEqual([{ code, answer: 'sim' }]);
    expect((await call('POST', '/bilhetes/respostas', { items: [{ code, key: 'x'.repeat(32) }] })).body.answers).toEqual([]);
    expect((await page(code)).html).toContain('Vou correndo contar para Ana.');
  });

  it('nomes não viram código, link nem telefone; dados errados são recusados', async () => {
    const r = await call('POST', '/bilhetes', { ...novo, de: '<script>alert(1)</script>', para: 'www.golpe.com/11999' });
    expect(r.status).toBe(201);
    const { html } = await page(r.body.code);
    expect(html).not.toContain('<script>alert');
    expect(html).not.toContain('11999');
    for (const bad of [{ ...novo, de: '123' }, { ...novo, para: '' }, { ...novo, need: 'dinheiro' }, { ...novo, v: 99 }]) expect((await call('POST', '/bilhetes', bad)).status).toBe(422);
    expect((await call('POST', `/bilhetes/${r.body.code}/responder`, { answer: 'xingar' })).status).toBe(422);
  });

  it('some depois de 7 dias', async () => {
    const { code, key } = (await call('POST', '/bilhetes', novo)).body;
    const owner = new pg.Client({ connectionString: process.env.DATABASE_OWNER_URL });
    await owner.connect();
    await owner.query("UPDATE bilhetes SET created_at = now() - interval '8 days' WHERE code = $1", [code]);
    const p = await page(code);
    expect(p.status).toBe(404);
    expect(p.html).toContain('Este bilhete já voou');
    expect((await call('POST', `/bilhetes/${code}/responder`, { answer: 'sim' })).status).toBe(404);
    expect((await call('POST', '/bilhetes/respostas', { items: [{ code, key }] })).body.answers).toEqual([]);
    await purgeBilhetes();
    expect((await owner.query('SELECT 1 FROM bilhetes WHERE code = $1', [code])).rowCount).toBe(0);
    await owner.end();
  });
});
