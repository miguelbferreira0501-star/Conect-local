// Uma pergunta por tela, no começo do app e nos quizzes: fundo liso, o Lumbi de prancheta na mão fazendo a pergunta
// num balão, e as respostas em cartões brancos com a bolinha de escolha. O botão aparece quando a pessoa escolhe.
import { useId, type ReactNode } from 'react';
import { Glyph } from '../art';
import { colorsOf, Hamster, mix, shadeHex } from '../Hamster';
import { furById } from '../../data/fur';
import type { Outfit } from '../../types';

const SEM: Outfit = { chapeu: null, oculos: null, roupa: null, acessorio: null };

/** O Lumbi saindo de uma bolinha de cor: embaixo o corte acompanha o círculo, em cima a cabeça passa dele.
 *  Ele segura a prancheta (ou o microfone, com `mic`), com as patinhas por cima. */
function Redondo({ fur, outfit, mic, label }: { fur: string; outfit: Outfit; mic?: boolean; label: string }) {
  const id = useId().replace(/:/g, '');
  const c = colorsOf(furById(fur));
  const pelo = mix(c.body, c.rim ?? c.body, 0.34);
  const pata = (x: number, y: number, r: number) => (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <ellipse rx="10.5" ry="9" fill={pelo} />
      <path d="M-3 -7.5V-3.5M3 -7.5V-3.5" stroke={shadeHex(pelo, 0.16)} strokeWidth="1.8" strokeLinecap="round" />
    </g>
  );
  return (
    <svg className="pq-pet" viewBox="0 0 140 150" role="img" aria-label={label}>
      <clipPath id={`r${id}`}>
        <path d="M-20 -30H160V92H126A56 56 0 0 1 14 92H-20Z" />
      </clipPath>
      <circle cx="70" cy="92" r="56" fill="#FFC44D" />
      <g clipPath={`url(#r${id})`}>
        <g transform="translate(-30 -31)">
          <Hamster fur={fur} outfit={outfit} mood="feliz" gesto="segurar" size={200} label={label} />
        </g>
        {!mic && (
          <>
            <g transform="rotate(-7 70 130)">
              <rect x="42" y="107" width="56" height="60" rx="8" fill="#6C7BE8" />
              <rect x="48" y="114" width="44" height="50" rx="4" fill="#FFFFFF" />
              <path d="M56 125H84M56 133.500H77" stroke="#C6CFF3" strokeWidth="3.4" strokeLinecap="round" />
              <path d="M61 103.500a4.6 4.6 0 1 1 3.4-4.600h11.200a4.6 4.6 0 1 1 3.4 4.600a4.6 4.6 0 1 1-3.4 4.600h-11.200a4.6 4.6 0 1 1-3.4-4.600Z" transform="translate(0 4)" fill="#F2789A" />
            </g>
            <g transform="translate(103 120) rotate(24)">
              <path d="M-4.6 -18H4.600V16H-4.600Z" fill="#4FB98A" />
              <path d="M-4.6 -18L0 -28L4.6 -18Z" fill="#FBE3C2" />
              <path d="M-1.7 -24.300L0 -28L1.7 -24.300Z" fill="#3A3048" />
            </g>
            {pata(42, 126, -24)}
            {pata(103, 122, 20)}
          </>
        )}
        {mic && (
          <g transform="translate(0 6)">
            <path d="M62 122H78L75.5 168H64.500Z" fill="#4B55A8" />
            <path d="M73 122H78L75.5 168H71Z" fill="#3B448C" />
            <rect x="57" y="115" width="26" height="9" rx="4.5" fill="#FFFFFF" />
            <circle cx="70" cy="101" r="17" fill="#F2789A" />
            <path d="M70 84a17 17 0 0 1 0 34a23 23 0 0 0 0-34Z" fill="#DE5C82" />
            <path d="M59 97Q61.5 91 67.5 89.5" fill="none" stroke="#FFD0DD" strokeWidth="3.4" strokeLinecap="round" />
            {pata(61, 131, -14)}
            {pata(79, 136, 14)}
          </g>
        )}
      </g>
    </svg>
  );
}

/** O Lumbi e o balão com a pergunta. `sub`: uma linha pequena, também no balão. */
export function CenaPergunta({ fur, outfit = SEM, label = '', fala, sub }: { fur: string; outfit?: Outfit; label?: string; fala: ReactNode; sub?: ReactNode }) {
  return (
    <div className="pq-cena">
      <Redondo {...{ fur, outfit, label }} />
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
export function Conversa({ fur, label, children }: { fur: string; label: string; children: ReactNode }) {
  return (
    <div className="pq-conversa">
      <div className="pq-balao">
        <h2 className="obx-q">{children}</h2>
        <svg className="pq-bico" viewBox="0 0 40 20" aria-hidden="true">
          <path d="M0 0H40L23.5 17C21.5 19 18.5 19 16.5 17Z" />
        </svg>
      </div>
      <Redondo fur={fur} outfit={SEM} mic label={label} />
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
