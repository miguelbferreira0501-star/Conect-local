// Limite simples por chave (memória do processo): protege login, cadastro e a API de pedidos em massa.
const hits = new Map<string, number[]>();
let lastSweep = Date.now();

/** Tira da memória as chaves sem pedidos recentes (senão o mapa cresce para sempre). */
function sweep(now: number) {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [k, list] of hits) if (!list.length || now - list[list.length - 1] > 3600_000) hits.delete(k);
}

export function allow(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  sweep(now);
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= max) {
    hits.set(key, list);
    return false;
  }
  list.push(now);
  hits.set(key, list);
  return true;
}

export function resetLimits() {
  hits.clear();
}

/** IP de quem pediu (o Render coloca o IP real no primeiro item de x-forwarded-for). */
export const clientIp = (c: { req: { header: (n: string) => string | undefined } }) => c.req.header('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
