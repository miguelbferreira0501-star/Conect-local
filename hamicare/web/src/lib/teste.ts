// O teste grátis do Lumbi+ que a pessoa começou neste aparelho: serve para o lembrete de 2 dias antes do fim.
const K = 'lumbi:teste-fim';
export const DIA = 24 * 3_600_000;
/** Dias antes do fim em que a gente avisa (o e-mail do servidor usa o mesmo prazo). */
export const AVISA_ANTES = 2;

export function guardaTeste(dias: number, agora = Date.now()) {
  try {
    localStorage.setItem(K, String(agora + dias * DIA));
  } catch {
    /* sem armazenamento: fica só o e-mail */
  }
}
/** Quando lembrar que o teste está acabando (null = não há teste, ou já passou). */
export function horaDoAviso(agora = Date.now()): Date | null {
  let fim = 0;
  try {
    fim = Number(localStorage.getItem(K)) || 0;
  } catch {
    return null;
  }
  const at = fim - AVISA_ANTES * DIA;
  return at > agora + 30_000 ? new Date(at) : null;
}
/** Os marcos da linha do tempo do teste, com a data certa da cobrança. */
export function marcos(dias: number, agora = new Date()) {
  const fim = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + dias);
  return { aviso: dias > AVISA_ANTES ? dias - AVISA_ANTES : 0, cobranca: new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' }).format(fim) };
}
