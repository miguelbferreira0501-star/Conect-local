// Atalhos entre telas: qualquer componente pede para abrir uma tela e o App atende.
export type UiTarget = 'plus' | 'menu' | 'ajustes' | 'correio' | 'temporada' | 'evolucao' | 'amigos' | 'missoes' | 'carteira' | 'hami' | 'areas' | 'bemestar' | 'mundo' | 'loja' | 'interacoes' | 'retrospectiva' | 'ideias' | 'planetas';
const subs = new Set<(t: UiTarget) => void>();
export const openUi = (t: UiTarget) => subs.forEach((f) => f(t));
export function onUi(f: (t: UiTarget) => void) {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
}

// Menu do Crescer: pede para abrir uma das telas do Crescer por cima da tela atual. Se quem abre
// ainda não está pronto, o pedido espera por ele.
export type GrowAction = 'mexer' | 'rotinas' | 'testes' | 'planejar';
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
