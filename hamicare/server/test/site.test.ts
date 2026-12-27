import { describe, expect, it } from 'vitest';
import { app, setupDatabase } from './helpers';

setupDatabase();

describe('site do Lumbi', () => {
  it('mostra a página de apresentação com a Google Play e os Guardiões', async () => {
    const r = await app.request('/site');
    expect(r.status).toBe(200);
    const html = await r.text();
    expect(html).toContain('Seu novo melhor amigo de autocuidado.');
    expect(html).toContain('play.google.com/store/apps/details?id=com.hamicare.app');
    expect(html).toContain('Ser Aliado');
    expect(html).toContain('R$ 9,90');
    expect(html).not.toContain('tiktok');
  });

  it('página de download: isolada do app, e o pixel só entra depois do aceite', async () => {
    const r = await app.request('/baixar');
    expect(r.status).toBe(200);
    const csp = r.headers.get('content-security-policy')!;
    expect(csp).toMatch(/^sandbox allow-scripts/);
    expect(csp).not.toContain('allow-same-origin');
    const html = await r.text();
    expect(html).toContain('referrer=utm_source%3Dtiktok');
    expect(html).not.toMatch(/<script[^>]+src=/);
    expect(html).not.toMatch(/<form|<input|ttq\.identify/);
    // a única chamada do pixel é a do botão Aceitar
    expect(html.match(/pixel\(\)/g)).toHaveLength(2);
    expect(html).toMatch(/getElementById\('yes'\)[^\n]*pixel\(\)/);
  });

  it('o app não recebe o pixel', async () => {
    expect(await (await app.request('/')).text()).not.toMatch(/analytics\.tiktok/);
  });
});
