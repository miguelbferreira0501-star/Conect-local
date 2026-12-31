// O que o Lumbi diz na tela de bloqueio. Qualquer pessoa por perto pode ler: por isso nunca aparece aqui o nome
// dela, humor, missões, água, ciclo ou diário. Só companhia, sem cobrança e sem culpa ("senti sua falta" não entra).
// Curtas (até 44 letras) para caber em uma linha.
export type Hora = 'manha' | 'tarde' | 'noite';

export const FALAS_TELA: Record<Hora, string[]> = {
  manha: ['Bom dia! Tô aqui com você.', 'Dormiu bem? Hoje vai no seu ritmo.', 'Bom dia! Um golinho de água comigo?', 'Um passinho de cada vez, tá?', 'Já abanei o rabo por você hoje.', 'Bom dia! Respira fundo comigo.', 'Hoje eu fico do seu lado.'],
  tarde: ['Pausa rapidinha? Eu te espero.', 'Você tá indo bem.', 'Solta os ombros. Isso, assim.', 'Passei pra te dar um oi.', 'Que tal olhar pela janela um pouco?', 'Um golinho de água cai bem agora.', 'Tô por aqui, viu?'],
  noite: ['Boa noite! Hoje já foi bastante.', 'Pode descansar, eu fico de olho.', 'Já guardei um lugar quentinho pra você.', 'O que ficou pra amanhã pode esperar.', 'Vamos desacelerar juntinhos?', 'Boa noite! Durma bem.', 'Você chegou até aqui. Isso conta.'],
};

export const horaDaTela = (d = new Date()): Hora => {
  const h = d.getHours();
  return h >= 5 && h < 12 ? 'manha' : h >= 12 && h < 18 ? 'tarde' : 'noite';
};
/** A frase do momento (muda a cada parte do dia; o celular faz a mesma conta com o app fechado). */
export function falaDaTela(d = new Date()) {
  const l = FALAS_TELA[horaDaTela(d)];
  return l[Math.floor((d.getTime() - d.getTimezoneOffset() * 60_000) / 86_400_000) % l.length];
}
