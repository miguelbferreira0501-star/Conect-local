// O cartão do Lumbi na tela de bloqueio: uma "foto" dele de pertinho, a hora e um convite curto. Cada momento do dia
// tem a sua imagem, em src/assets/bloqueio/<id>.webp (1200×520), com o canto esquerdo
// livre para o texto. Trocar a arte é só trocar o arquivo.
// Qualquer pessoa por perto pode ler: nunca entra o nome da missão, humor, ciclo ou nada que a pessoa escreveu.
export interface Momento {
  id: 'manha' | 'agua' | 'sol' | 'missao' | 'respira' | 'sofa' | 'dormir' | 'conseguiu';
  /** Aparece a partir desta hora ("7:30"). O "conseguiu" não tem hora: vem quando as missões do dia acabam. */
  hora?: string;
  frase: string;
  /** Texto escuro, nas artes de fundo claro (as outras usam branco). */
  tinta?: string;
}
export const MOMENTOS: Momento[] = [
  { id: 'manha', hora: '7:30', frase: 'bom dia! vem?', tinta: '#7A2E1A' },
  { id: 'agua', hora: '10:00', frase: 'bora beber água?' },
  { id: 'sol', hora: '13:00', frase: 'olha esse sol!', tinta: '#0F3F6B' },
  { id: 'missao', hora: '15:00', frase: 'uma missão agora?', tinta: '#7A1C3C' },
  { id: 'respira', hora: '17:00', frase: 'respira comigo?' },
  { id: 'sofa', hora: '20:00', frase: 'bora desacelerar?' },
  { id: 'dormir', hora: '22:30', frase: 'boa noite!' },
  { id: 'conseguiu', frase: 'tô orgulhoso de você', tinta: '#1D4A24' },
];
const minutos = (h: string) => Number(h.split(':')[0]) * 60 + Number(h.split(':')[1]);

/** O momento de agora. De madrugada continua o "dormir"; com o dia completo, vira a comemoração até a hora de dormir. */
export function momentoDaTela(d = new Date(), feito = false): Momento {
  const agora = d.getHours() * 60 + d.getMinutes();
  const m = MOMENTOS.filter((x) => x.hora && minutos(x.hora) <= agora).pop() ?? MOMENTOS[6];
  return feito && m.id !== 'dormir' ? MOMENTOS[7] : m;
}
