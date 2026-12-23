// Mural de ideias, e-mails de acompanhamento e lista de espera do site.
import pg from 'pg';
import { describe, expect, it } from 'vitest';
import { app, call, newUser, setupDatabase } from './helpers';
import { outbox } from '../src/lib/mail';
import { nextMail, SEQUENCE_START, sendLifecycleMail } from '../src/lib/lifecycle';

setupDatabase();

async function owner<T>(fn: (db: pg.Client) => Promise<T>) {
  const db = new pg.Client({ connectionString: process.env.DATABASE_OWNER_URL });
  await db.connect();
  try {
    return await fn(db);
  } finally {
    await db.end();
  }
}

describe('mural de ideias', () => {
  it('ideia nova só a equipe vê; publicada recebe votos; menor de 13 só vota', async () => {
    const ana = await newUser('Ana', '18mais');
    const bia = await newUser('Bia', '13a17');
    const kid = await newUser('Kid', 'ate12');
    const chefe = await newUser('Chefe', '18mais', 'chefe@teste.com');

    expect((await call('POST', '/ideias', { text: 'Um modo noturno para o Lumbi dormir' }, ana.cookie)).status).toBe(201);
    expect((await call('POST', '/ideias', { text: 'me chama no zap 11 99999-9999' }, bia.cookie)).status).toBe(422);
    expect((await call('POST', '/ideias', { text: 'Mais roupas de inverno' }, kid.cookie)).status).toBe(403);
    expect((await call('GET', '/ideias', undefined, kid.cookie)).body.canSend).toBe(false);

    // Ninguém além de quem mandou (e da equipe) vê a ideia nova.
    expect((await call('GET', '/ideias', undefined, bia.cookie)).body.board).toEqual([]);
    const mine = (await call('GET', '/ideias', undefined, ana.cookie)).body.mine;
    expect(mine).toHaveLength(1);
    expect(mine[0].status).toBe('nova');

    // Só admin modera.
    expect((await call('GET', '/admin/ideias', undefined, ana.cookie)).status).toBe(403);
    const list = (await call('GET', '/admin/ideias', undefined, chefe.cookie)).body.ideas;
    const id = list.find((i: { text: string }) => i.text.includes('modo noturno')).id;
    // Votar antes de publicar não dá.
    expect((await call('POST', `/ideias/${id}/voto`, { on: true }, bia.cookie)).status).toBe(404);
    expect((await call('POST', `/admin/ideias/${id}`, { status: 'publicada', text: 'Modo noturno: o Lumbi dorme com você' }, chefe.cookie)).status).toBe(200);

    const board = (await call('GET', '/ideias', undefined, kid.cookie)).body.board;
    expect(board).toHaveLength(1);
    expect(board[0]).toMatchObject({ text: 'Modo noturno: o Lumbi dorme com você', votes: 0, voted: false, mine: false });
    expect((await call('POST', `/ideias/${id}/voto`, { on: true }, kid.cookie)).body).toMatchObject({ votes: 1, voted: true });
    expect((await call('POST', `/ideias/${id}/voto`, { on: true }, bia.cookie)).body.votes).toBe(2);
    expect((await call('POST', `/ideias/${id}/voto`, { on: true }, bia.cookie)).body.votes).toBe(2);
    expect((await call('POST', `/ideias/${id}/voto`, { on: false }, kid.cookie)).body.votes).toBe(1);
    expect((await call('GET', '/ideias', undefined, ana.cookie)).body.board[0]).toMatchObject({ mine: true, votes: 1 });
    const adm = (await call('GET', '/admin/ideias', undefined, chefe.cookie)).body.ideas.find((i: { id: string }) => i.id === id);
    expect(adm.votes).toBe(1);

    // Feita: sai da votação.
    await call('POST', `/admin/ideias/${id}`, { status: 'feita' }, chefe.cookie);
    expect((await call('POST', `/ideias/${id}/voto`, { on: true }, kid.cookie)).status).toBe(422);
  });

  it('no máximo 3 ideias por dia', async () => {
    const u = await newUser('Cris', '18mais');
    for (let i = 0; i < 3; i++) expect((await call('POST', '/ideias', { text: `Ideia número ${i + 1}` }, u.cookie)).status).toBe(201);
    expect((await call('POST', '/ideias', { text: 'Mais uma ideia' }, u.cookie)).status).toBe(429);
  });
});

describe('e-mails de acompanhamento', () => {
  const H = 3600_000;
  const D = 24 * H;
  const now = new Date(SEQUENCE_START.getTime() + 60 * D);

  it('escolhe o e-mail certo para cada momento', () => {
    const fresh = { createdAt: new Date(now.getTime() - H), lastSeenAt: now, sent: {} };
    expect(nextMail(fresh, now)).toBe('boas-vindas');
    expect(nextMail({ ...fresh, createdAt: new Date(now.getTime() - 60_000) }, now)).toBeNull();
    expect(nextMail({ ...fresh, sent: { 'boas-vindas': now } }, now)).toBeNull();
    expect(nextMail({ ...fresh, createdAt: new Date(now.getTime() - 3.5 * D), sent: { 'boas-vindas': now, 'dica-widget': now } }, now)).toBe('dica-lembretes');
    // Conta antiga (de antes da sequência) não recebe boas-vindas.
    expect(nextMail({ createdAt: new Date(SEQUENCE_START.getTime() - D), lastSeenAt: now, sent: {} }, new Date(SEQUENCE_START.getTime() + H))).toBeNull();
    // Sumiu há 8 dias: saudade, uma vez só por sumiço.
    const away = { createdAt: new Date(now.getTime() - 40 * D), lastSeenAt: new Date(now.getTime() - 8 * D), sent: {} };
    expect(nextMail(away, now)).toBe('saudade');
    expect(nextMail({ ...away, sent: { saudade: new Date(now.getTime() - D) } }, now)).toBeNull();
    expect(nextMail({ ...away, lastSeenAt: new Date(now.getTime() - 40 * D) }, now)).toBeNull();
  });

  it('manda boas-vindas e saudade só para maiores de 18, com link para parar', async () => {
    const adulto = await newUser('Dani Souza', '18mais');
    const teen = await newUser('Teo', '13a17');
    const sumido = await newUser('Sumido', '18mais');
    await owner(async (db) => {
      await db.query(`UPDATE users SET created_at = now() - interval '1 hour' WHERE id = ANY($1)`, [[adulto.id, teen.id]]);
      await db.query(`UPDATE users SET created_at = now() - interval '60 days', last_seen_at = now() - interval '9 days' WHERE id = $1`, [sumido.id]);
    });
    outbox.length = 0;
    await sendLifecycleMail(new Date());
    const to = outbox.map((m) => m.to);
    expect(to).toContain(adulto.email);
    expect(to).toContain(sumido.email);
    expect(to).not.toContain(teen.email);
    const welcome = outbox.find((m) => m.to === adulto.email)!;
    expect(welcome.subject).toContain('Bem-vindo');
    expect(welcome.text).toContain('Dani');
    expect(outbox.find((m) => m.to === sumido.email)!.subject).toContain('saudade');

    // Não repete na rodada seguinte.
    outbox.length = 0;
    await sendLifecycleMail(new Date());
    expect(outbox.filter((m) => m.to === adulto.email || m.to === sumido.email)).toEqual([]);

    // Link "Parar de receber": a página pede confirmação; o POST desliga.
    const link = welcome.text.match(/\/emails\/sair\?t=([0-9a-f-]+)/)!;
    expect((await app.request(`/emails/sair?t=${link[1]}`)).status).toBe(200);
    expect((await app.request('/emails/sair?t=00000000-0000-0000-0000-000000000000')).status).toBe(404);
    const form = new URLSearchParams({ t: link[1] });
    const r = await app.request('/emails/sair', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: form.toString() });
    expect(r.status).toBe(200);
    expect((await call('GET', '/emails', undefined, adulto.cookie)).body).toEqual({ available: true, on: false });
    expect((await call('PUT', '/emails', { on: true }, adulto.cookie)).body.on).toBe(true);
    expect((await call('GET', '/emails', undefined, teen.cookie)).body.available).toBe(false);
  });
});

describe('lista de espera', () => {
  it('guarda o e-mail uma vez e só a equipe lê', async () => {
    expect((await call('POST', '/lista-espera', { email: 'Fulana@Teste.com' })).status).toBe(201);
    expect((await call('POST', '/lista-espera', { email: 'fulana@teste.com' })).status).toBe(201);
    expect((await call('POST', '/lista-espera', { email: 'nao-e-email' })).status).toBe(422);
    const u = await newUser('Comum', '18mais');
    expect((await call('GET', '/admin/lista-espera', undefined, u.cookie)).status).toBe(403);
    const chefe = await call('POST', '/auth/login', { email: 'chefe@teste.com', password: 'Cachorro#Azul7' });
    const list = (await call('GET', '/admin/lista-espera', undefined, chefe.cookie)).body.list;
    expect(list.filter((w: { email: string }) => w.email === 'fulana@teste.com')).toHaveLength(1);
  });
});
