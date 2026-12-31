// A carta do Lumbi, no fim do começo: um envelope com orelhinhas abre e o papel sobe com a letra dele.
import { Hamster } from '../Hamster';
import { Patinhas } from './Balao';

const SEM = { chapeu: null, oculos: null, roupa: null, acessorio: null };
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export function Carta({ nome, pet, fur, onClose }: { nome: string; pet: string; fur: string; onClose: () => void }) {
  const d = new Date();
  return (
    <div className="ct" role="dialog" aria-modal="true" aria-label={`Carta do ${pet} para você`}>
      <div className="ct-cena">
        <article className="ct-papel">
          <span className="ct-carimbo" aria-hidden="true">
            <svg viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="55" fill="none" stroke="#3F8CEB" strokeWidth="3" />
              <circle cx="60" cy="60" r="38" fill="#E4F2FF" stroke="#3F8CEB" strokeWidth="2.4" />
              <path id="ct-arco" d="M15 60A45 45 0 0 1 105 60" fill="none" />
              <path id="ct-arco2" d="M9.5 60A50.5 50.5 0 0 0 110.5 60" fill="none" />
              <text fontSize="11" fontWeight="800" fill="#3F8CEB" letterSpacing="0.4">
                <textPath href="#ct-arco" startOffset="50%" textAnchor="middle">CORREIO DO FOCINHO</textPath>
              </text>
              <text fontSize="11" fontWeight="800" fill="#3F8CEB" letterSpacing="1.2">
                <textPath href="#ct-arco2" startOffset="50%" textAnchor="middle">{`${d.getDate()} ${MESES[d.getMonth()].toUpperCase()} ${d.getFullYear()}`}</textPath>
              </text>
            </svg>
            <span>
              <Hamster fur={fur} outfit={SEM} mood="feliz" idle={false} size={92} label="" />
            </span>
          </span>
          <h1>
            {pet} deixou uma <em>cartinha</em> pra você
          </h1>
          <p className="ct-oi">Oi{nome ? `, ${nome}` : ''}!</p>
          <p>Passei o dia com o focinho na janela, esperando alguém chegar. E era você.</p>
          <p>Não sei fazer café nem pagar boleto. Mas sei ficar do lado: nos dias bons eu pulo junto, e nos difíceis eu deito pertinho e a gente só respira.</p>
          <p>Você não precisa dar conta de tudo. Um passinho por dia já me faz abanar o rabo.</p>
          <p className="ct-assina">
            <span>
              Com uma lambida,
              <b>{pet}</b>
            </span>
            <svg viewBox="0 0 44 40" aria-hidden="true">
              <g fill="#F58CA8">
                <path d="M22 17C30 17 36 25 34 32C32 38 26 35 22 35C18 35 12 38 10 32C8 25 14 17 22 17Z" />
                <ellipse cx="7" cy="17" rx="4.6" ry="6" transform="rotate(-24 7 17)" />
                <ellipse cx="16.5" cy="8" rx="4.6" ry="6.4" transform="rotate(-8 16.5 8)" />
                <ellipse cx="27.5" cy="8" rx="4.6" ry="6.4" transform="rotate(8 27.5 8)" />
                <ellipse cx="37" cy="17" rx="4.6" ry="6" transform="rotate(24 37 17)" />
              </g>
            </svg>
          </p>
        </article>
        <div className="ct-envelope" aria-hidden="true">
          <svg viewBox="0 0 360 170" preserveAspectRatio="none">
            <path d="M0 0L180 96L360 0V146Q360 170 336 170H24Q0 170 0 146Z" fill="#4E9BF2" />
            <path d="M0 158L150 66Q180 48 210 66L360 158Q354 170 336 170H24Q6 170 0 158Z" fill="#6BB0FA" />
          </svg>
          <Patinhas fur={fur} />
        </div>
      </div>
      <button className="ct-btn" onClick={onClose}>
        Vamos juntos!
      </button>
    </div>
  );
}
