// Atalhos entre telas: qualquer componente pede para abrir uma tela e o App atende.
export type UiTarget = 'plus' | 'menu' | 'ajustes' | 'correio' | 'temporada' | 'evolucao' | 'amigos' | 'missoes' | 'carteira' | 'hami' | 'areas' | 'bemestar' | 'mundo' | 'loja' | 'interacoes' | 'retrospectiva' | 'ideias';
const subs = new Set<(t: UiTarget) => void>();
export const openUi = (t: UiTarget) => subs.forEach((f) => f(t));
export function onUi(f: (t: UiTarget) => void) {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
}

// Menu do Crescer: pede para a tela do Crescer abrir uma das suas partes. Se a tela ainda não
// abriu, o pedido espera por ela.
export type GrowAction = 'mexer' | 'testes' | 'planejar';
let pendingGrow: GrowAction | null = null;
const growSubs = new Set<(a: GrowAction) => void>();
export function requestGrow(a: GrowAction) {
  if (growSubs.size) growSubs.forEach((f) => f(a));
  else pendingGrow = a;
}
export function onGrow(f: (a: GrowAction) => void) {
  growSubs.add(f);
  if (pendingGrow) {
    const a = pendingGrow;
    pendingGrow = null;
    f(a);
  }
  return () => {
    growSubs.delete(f);
  };
}
