// Uma pergunta por tela, no começo do app e nos quizzes: fundo liso, o Lumbi de prancheta na mão fazendo a pergunta
// num balão, e as respostas em cartões brancos com a bolinha de escolha. O botão aparece quando a pessoa escolhe.
import type { ReactNode } from 'react';
import lumbiEntrevista from '../../assets/ilustra/lumbi-entrevista.webp';
import lumbiPergunta from '../../assets/ilustra/lumbi-pergunta.webp';
import { Glyph } from '../art';

/** O Lumbi e o balão com a pergunta. `sub`: uma linha pequena, também no balão. */
export function CenaPergunta({ fala, sub }: { fala: ReactNode; sub?: ReactNode }) {
  return (
    <div className="pq-cena">
      <img className="pq-pet" src={lumbiPergunta} width={480} height={489} alt="" draggable={false} />
      <div className="pq-balao">
        <h2 className="obx-q">{fala}</h2>
        {sub && <p>{sub}</p>}
        <svg className="pq-bico" viewBox="0 0 40 24" aria-hidden="true">
          <path d="M14 0H40C28 5 17 12 7.4 21.500C4.8 24 1.2 21.8 2.8 18.600C6 12.4 9.5 6.2 14 0Z" />
        </svg>
      </div>
    </div>
  );
}

/** Tela de conversa: balão em cima e o Lumbi grande, de microfone, no meio. */
export function Conversa({ children }: { children: ReactNode }) {
  return (
    <div className="pq-conversa">
      <div className="pq-balao">
        <h2 className="obx-q">{children}</h2>
        <svg className="pq-bico" viewBox="0 0 40 20" aria-hidden="true">
          <path d="M0 0H40L23.5 17C21.5 19 18.5 19 16.5 17Z" />
        </svg>
      </div>
      <img className="pq-pet" src={lumbiEntrevista} width={820} height={801} alt="" draggable={false} />
    </div>
  );
}

/** Cartão de resposta. `varias`: dá para marcar mais de uma. */
export function Resposta({ on, onClick, icone, titulo, sub, varias, disabled }: { on: boolean; onClick: () => void; icone?: ReactNode; titulo: ReactNode; sub?: string; varias?: boolean; disabled?: boolean }) {
  return (
    <button type="button" className={`pq-op ${on ? 'is-on' : ''}`} role={varias ? 'checkbox' : 'radio'} aria-checked={on} disabled={disabled} onClick={onClick}>
      {icone && (
        <span className="pq-ico" aria-hidden="true">
          {icone}
        </span>
      )}
      <span className="pq-txt">
        <b>{titulo}</b>
        {sub && <small>{sub}</small>}
      </span>
      <i className="pq-bola" aria-hidden="true" />
    </button>
  );
}

export const Ico = ({ e, size = 34 }: { e: string; size?: number }) => <Glyph e={e} size={size} />;

const AZUL = '#4A8FE0', ROSA = '#E8608A', ROXO = '#8F63D2', VERDE = '#3FA66B', LARANJA = '#EE8A3C';

/** Menino, menina ou tanto faz. */
export function SimboloGenero({ de }: { de: 'menino' | 'menina' | 'outro' }) {
  const p = { fill: 'none', strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 32 32" width="32" height="32">
      {de === 'menino' && <g {...p} stroke={AZUL}><circle cx="12.5" cy="19.5" r="7.5" /><path d="M18 14L27 5M20 5H27V12" /></g>}
      {de === 'menina' && <g {...p} stroke={ROSA}><circle cx="16" cy="11" r="7.5" /><path d="M16 18.5V29M11 24H21" /></g>}
      {de === 'outro' && <path d="M16 27C6.5 20.6 3.6 15.6 5.6 10.8C7.6 6.2 13.4 6 16 10.6C18.6 6 24.4 6.2 26.4 10.8C28.4 15.6 25.5 20.6 16 27Z" {...p} stroke={ROXO} />}
    </svg>
  );
}

/** Relógio que enche conforme o tempo (5, 15, 30 ou 60 minutos). */
export function Relogio({ min, c }: { min: number; c: string }) {
  const a = (Math.min(min, 59.99) / 60) * Math.PI * 2;
  return (
    <svg viewBox="0 0 32 32" width="32" height="32">
      <circle cx="16" cy="16" r="12.5" fill={c} fillOpacity="0.16" stroke={c} strokeWidth="3" />
      <path d={`M16 16V7.4A8.6 8.6 0 ${min > 30 ? 1 : 0} 1 ${(16 + 8.6 * Math.sin(a)).toFixed(2)} ${(16 - 8.6 * Math.cos(a)).toFixed(2)}Z`} fill={c} />
    </svg>
  );
}
export const CORES_RELOGIO = [VERDE, AZUL, ROXO, LARANJA];

/** O desenho de cada tipo de resposta dos quizzes (a chave do resultado que ela soma). */
export const ICONE_DA_RESPOSTA: Record<string, string> = {
  dura: '💧', exigente: '⏱️', gentil: '💗', evita: '🙈',
  calma: '🌙', social: '👥', criativo: '🎨', movimento: '👟',
  sono: '💤', tela: '📺', comida: '🍲', cobranca: '📝',
  cede: '🫶', engole: '🔒', firme: '🦸', foge: '💨',
  palavras: '💬', tempo: '⏰', gestos: '🎁', abraco: '🤗',
  acelera: '⚡', trava: '❄️', fala: '💬',
  cotovia: '🌅', 'beija-flor': '☀️', coruja: '🌙', gato: '🌟',
  corpo: '💪', mente: '📖', alegria: '🎉',
  silencio: '🌿', musica: '🎵', prazo: '⏱️', companhia: '👥',
  conquista: '🏆', conexao: '🫶', aprender: '📚', liberdade: '🐦',
  guarda: '🔒', escreve: '📔',
  conselheiro: '💡', animado: '🎉', leal: '🏅', cuidador: '🌱',
  praia: '🐚', montanha: '⛰️', casa: '🏡', cidade: '🏙️',
  empatia: '💗', coragem: '🦸', criatividade: '🎨', paciencia: '🐢',
  cheia: '🌞', media: '🌱', baixa: '💤', agitada: '⚡',
};
