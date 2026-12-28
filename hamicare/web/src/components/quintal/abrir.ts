/** Abre a Clareira dos amigos em tela cheia (quem mostra é o ClareiraHost, no App). */
let opener: (() => void) | null = null;
export const abrirClareira = () => opener?.();
export const setOpener = (fn: (() => void) | null) => {
  opener = fn;
};
