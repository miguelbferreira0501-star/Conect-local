import { describe, expect, it } from 'vitest';
import { befriend, call, house, newUser, pet, setupDatabase, withProfile } from './helpers';

setupDatabase();

describe('amigos e feed', () => {
  it('pedido por código, aceite e feed só para amigos', async () => {
    const ana = await withProfile('Ana');
    const bia = await withProfile('Bia');
    const caio = await withProfile('Caio');
    const found = await call('GET', `/social/code/${bia.code}`, undefined, ana.cookie);
    expect(found.body.profile.name).toBe('Bia');
    // Do jeito que a pessoa digitar: sem "HAMI-", minúsculo, com espaço, O no lugar de 0.
    const key = bia.code.slice(5);
    for (const typed of [key, ` ${bia.code.toLowerCase()} `, `hami ${key}`, bia.code.replace(/0/g, 'O')]) {
      expect((await call('GET', `/social/code/${encodeURIComponent(typed)}`, undefined, ana.cookie)).body.profile?.name).toBe('Bia');
    }
    // Código que não existe ou de outro lugar: ninguém, sem erro.
    expect((await call('GET', '/social/code/HAMI-ZZZZZZ', undefined, ana.cookie)).body.profile).toBeNull();
    expect((await call('GET', '/social/code/12', undefined, ana.cookie)).body.profile).toBeNull();
    await befriend(ana, bia);
    expect((await call('GET', '/social/friends', undefined, ana.cookie)).body.friends.map((p: { name: string }) => p.name)).toEqual(['Bia']);

    const post = await call('POST', '/social/posts', { kind: 'atividade', text: 'Caminhei 15 minutos!', pet: { ...pet, mood: 'animado' } }, ana.cookie);
    expect(post.status).toBe(201);
    expect((await call('GET', '/social/feed', undefined, bia.cookie)).body.posts).toHaveLength(1);
    expect((await call('GET', '/social/feed', undefined, caio.cookie)).body.posts).toHaveLength(0);
    // Quem não é amigo não comenta nem reage
    expect((await call('POST', '/social/comments', { postId: post.body.id, text: 'Oi!' }, caio.cookie)).status).toBe(404);
    expect((await call('PUT', '/social/reactions', { postId: post.body.id, kind: 'carinho' }, caio.cookie)).status).toBe(404);
  });

  it('comentários: só gentileza passa, e quem postou pode esconder', async () => {
    const ana = await withProfile('Ana');
    const bia = await withProfile('Bia');
    await befriend(ana, bia);
    const { body } = await call('POST', '/social/posts', { kind: 'momento', text: 'Arrumei meu quarto' }, ana.cookie);
    const bad = await call('POST', '/social/comments', { postId: body.id, text: 'que preguiça, idiota' }, bia.cookie);
    expect(bad.status).toBe(422);
    expect((await call('POST', '/social/comments', { postId: body.id, text: 'tá gordinho' }, bia.cookie)).status).toBe(422);
    expect((await call('POST', '/social/comments', { postId: body.id, text: 'me chama no zap' }, bia.cookie)).status).toBe(422);
    const ok = await call('POST', '/social/comments', { postId: body.id, text: 'Que orgulho!' }, bia.cookie);
    expect(ok.status).toBe(201);
    expect((await call('PUT', '/social/reactions', { postId: body.id, kind: 'parabens' }, bia.cookie)).status).toBe(200);
    expect((await call('PUT', '/social/reactions', { postId: body.id, kind: 'raiva' }, bia.cookie)).status).toBe(422);
    let feed = (await call('GET', '/social/feed', undefined, ana.cookie)).body;
    expect(feed.comments.map((c: { text: string }) => c.text)).toEqual(['Que orgulho!']);
    expect(feed.reactions[0].kind).toBe('parabens');
    expect((await call('POST', `/social/comments/${ok.body.id}/hide`, {}, bia.cookie)).status).toBe(403);
    expect((await call('POST', `/social/comments/${ok.body.id}/hide`, {}, ana.cookie)).status).toBe(200);
    feed = (await call('GET', '/social/feed', undefined, ana.cookie)).body;
    expect(feed.comments).toHaveLength(0);
    // Post com texto ofensivo também é recusado
    expect((await call('POST', '/social/posts', { kind: 'momento', text: 'vocês são uns idiotas' }, ana.cookie)).status).toBe(422);
  });

  it('duas denúncias de pessoas diferentes escondem o post', async () => {
    const ana = await withProfile('Ana');
    const bia = await withProfile('Bia');
    const caio = await withProfile('Caio');
    await befriend(ana, bia);
    await befriend(ana, caio);
    const { body } = await call('POST', '/social/posts', { kind: 'momento', text: 'Dia legal' }, ana.cookie);
    await call('POST', '/social/reports', { type: 'post', id: body.id, userId: ana.id, reason: 'conteudo' }, bia.cookie);
    expect((await call('GET', '/social/feed', undefined, caio.cookie)).body.posts).toHaveLength(1);
    await call('POST', '/social/reports', { type: 'post', id: body.id, userId: ana.id, reason: 'conteudo' }, caio.cookie);
    expect((await call('GET', '/social/feed', undefined, caio.cookie)).body.posts).toHaveLength(0);
  });

  it('menores: só elogios prontos, sem foto real; até 12 anos sem social', async () => {
    const teen = await withProfile('Teen', '13a17');
    const adult = await withProfile('Adulto');
    await befriend(adult, teen);
    const { body } = await call('POST', '/social/posts', { kind: 'momento', text: 'Oi' }, adult.cookie);
    expect((await call('POST', '/social/comments', { postId: body.id, text: 'muito legal' }, teen.cookie)).status).toBe(422);
    expect((await call('POST', '/social/comments', { postId: body.id, text: 'Arrasou! 👏' }, teen.cookie)).status).toBe(201);
    expect((await call('POST', '/social/posts', { kind: 'momento', text: '', image: 'data:image/jpeg;base64,AAAA' }, teen.cookie)).status).toBe(403);
    expect((await call('GET', '/social/me', undefined, teen.cookie)).body.profile.teen).toBe(true);
    const kid = await call('POST', '/auth/register', { name: 'Kid', email: `kid${Date.now()}@teste.com`, password: 'Cachorro#Azul7', ageGroup: 'ate12', acceptTerms: true, healthConsent: true, guardianConsent: true });
    expect((await call('GET', '/social/feed', undefined, kid.cookie)).status).toBe(403);
  });

  it('bloqueio corta amizade, feed e pedidos; perfil fechado não recebe pedido', async () => {
    const ana = await withProfile('Ana');
    const bia = await withProfile('Bia');
    await befriend(ana, bia);
    await call('POST', '/social/posts', { kind: 'momento', text: 'Oi' }, ana.cookie);
    await call('POST', `/social/blocks/${ana.id}`, {}, bia.cookie);
    expect((await call('GET', '/social/friends', undefined, ana.cookie)).body.friends).toHaveLength(0);
    expect((await call('GET', '/social/feed', undefined, bia.cookie)).body.posts).toHaveLength(0);
    expect((await call('POST', `/social/friends/${bia.id}/request`, {}, ana.cookie)).body.result).toBe('bloqueado');
    expect((await call('GET', `/social/code/${bia.code}`, undefined, ana.cookie)).body.profile).toBeNull();
    const caio = await withProfile('Caio');
    await call('PUT', '/social/profile', { name: 'Caio', pet, house, level: 1, acceptsRequests: false }, caio.cookie);
    expect((await call('POST', `/social/friends/${caio.id}/request`, {}, ana.cookie)).body.result).toBe('fechado');
  });

  it('bloquear tira os posts do feed também na conta de administração', async () => {
    const adm = await newUser('Adm', '18mais', 'chefe@teste.com');
    await call('PUT', '/social/profile', { name: 'Adm', pet, house, level: 2, acceptsRequests: true }, adm.cookie);
    expect((await call('GET', '/admin/stats', undefined, adm.cookie)).status).toBe(200);
    const bia = await withProfile('Bia');
    await befriend(adm, bia);
    await call('POST', '/social/posts', { kind: 'momento', text: 'Oi' }, bia.cookie);
    const daBia = async () => (await call('GET', '/social/feed', undefined, adm.cookie)).body.posts.filter((p: { authorId: string }) => p.authorId === bia.id);
    expect(await daBia()).toHaveLength(1);
    await call('POST', `/social/blocks/${bia.id}`, {}, adm.cookie);
    expect(await daBia()).toHaveLength(0);
  });

  it('denunciar some com o post na hora só para quem denunciou', async () => {
    const ana = await withProfile('Ana');
    const bia = await withProfile('Bia');
    const caio = await withProfile('Caio');
    await befriend(ana, bia);
    await befriend(caio, bia);
    const { body } = await call('POST', '/social/posts', { kind: 'momento', text: 'Oi' }, bia.cookie);
    await call('POST', '/social/posts', { kind: 'momento', text: 'Outro' }, bia.cookie);
    expect((await call('POST', '/social/reports', { type: 'post', id: body.id, userId: bia.id, reason: 'conteudo' }, ana.cookie)).status).toBe(201);
    expect((await call('GET', '/social/feed', undefined, ana.cookie)).body.posts.map((p: { text: string }) => p.text)).toEqual(['Outro']);
    expect((await call('GET', `/social/profiles/${bia.id}`, undefined, ana.cookie)).body.posts).toHaveLength(1);
    expect((await call('GET', '/social/feed', undefined, caio.cookie)).body.posts).toHaveLength(2);
  });

  it('presentes só para amigos e abertos uma vez', async () => {
    const ana = await withProfile('Ana');
    const bia = await withProfile('Bia');
    const caio = await withProfile('Caio');
    await befriend(ana, bia);
    expect((await call('POST', '/social/gifts', { to: caio.id, itemId: 'n-gorro-lilas' }, ana.cookie)).status).toBe(403);
    expect((await call('POST', '/social/gifts', { to: bia.id, itemId: 'item-inventado' }, ana.cookie)).status).toBe(422);
    expect((await call('POST', '/social/gifts', { to: bia.id, itemId: 'n-gorro-lilas', note: 'pra você' }, ana.cookie)).status).toBe(201);
    const gifts = (await call('GET', '/social/gifts', undefined, bia.cookie)).body.gifts;
    expect(gifts[0].itemId).toBe('n-gorro-lilas');
    expect((await call('POST', `/social/gifts/${gifts[0].id}/claim`, {}, bia.cookie)).body.gift.itemId).toBe('n-gorro-lilas');
    expect((await call('POST', `/social/gifts/${gifts[0].id}/claim`, {}, bia.cookie)).body.gift).toBeNull();
  });

  it('desafios em grupo: amigos veem, entram e marcam o dia', async () => {
    const ana = await withProfile('Ana');
    const bia = await withProfile('Bia');
    const caio = await withProfile('Caio');
    await befriend(ana, bia);
    const ch = await call('POST', '/social/challenges', { title: 'Caminhar', emoji: '🚶', target: 5, days: 7 }, ana.cookie);
    expect(ch.status).toBe(201);
    expect((await call('GET', '/social/challenges', undefined, caio.cookie)).body.challenges).toHaveLength(0);
    expect((await call('POST', `/social/challenges/${ch.body.id}/checkin`, {}, caio.cookie)).status).toBe(404);
    expect((await call('POST', `/social/challenges/${ch.body.id}/checkin`, {}, bia.cookie)).status).toBe(200);
    const list = (await call('GET', '/social/challenges', undefined, ana.cookie)).body.challenges;
    expect(list[0].members.sort()).toEqual([ana.id, bia.id].sort());
    expect(list[0].checkins[bia.id]).toHaveLength(1);
  });
});
