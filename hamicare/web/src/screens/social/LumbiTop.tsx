// Topo da aba do Lumbi (perfil): saudação e o cartão do Lumbi com nome, nível e humor, com as cores do Lumbi.
import { Bell, Pencil } from 'lucide-react';
import { Hamster } from '../../components/Hamster';
import { Alive } from '../../components/LivePet';
import { openUi } from '../../lib/bus';
import { unreadMail } from '../../lib/mail';
import { useApp } from '../../lib/store';
import { levelOf } from '../../logic/progress';

/** Ossinho do botão de humor (desenho próprio, chapado). */
const BONE = (
  <svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true">
    <g transform="rotate(-35 20 20)">
      <rect x="10" y="17" width="20" height="6" rx="3" fill="#FFFFFF" />
      {[-1, 1].map((sx) => [-1, 1].map((sy) => <circle key={`${sx}${sy}`} cx={20 + sx * 11} cy={20 + sy * 3.6} r="4.6" fill="#FFFFFF" />))}
    </g>
  </svg>
);

/** Saudação (com o sininho do correio) e o cartão do Lumbi com nome, nível e humor. */
export function LumbiTop({ level }: { level?: number }) {
  const s = useApp();
  const mail = unreadMail(s);
  const lvl = level ?? levelOf(s.xp);
  return (
    <>
      <header className="lt-hello">
        <span className="lt-avatar" aria-hidden="true">
          <Hamster fur={s.pet.fur} phase={s.pet.phase} outfit={{ ...s.pet.outfit, roupa: null, acessorio: null, efeito: null }} size={66} idle={false} label="" />
        </span>
        <span className="min-w-0 flex-1">
          <b>Oi, {s.profile.name || 'você'}!</b>
          <small>Como o {s.pet.name} está hoje?</small>
        </span>
        <button className="lt-bell" onClick={() => openUi('correio')} aria-label={mail ? `Correio: ${mail} cartas novas` : 'Correio'}>
          <Bell size={20} strokeWidth={2.4} />
          {mail > 0 && <i>{mail}</i>}
        </button>
      </header>

      <section className="lt-hero" aria-label={`${s.pet.name}, nível ${lvl}`}>
        <button className="lt-photo" onClick={() => openUi('hami')} aria-label={`Ver o perfil do ${s.pet.name}`}>
          <Alive calm>
            <Hamster fur={s.pet.fur} phase={s.pet.phase} outfit={s.pet.outfit} size={128} mood="feliz" label="" />
          </Alive>
        </button>
        <div className="lt-band">
          <p className="lt-name">
            {s.pet.name}
            <button className="lt-edit" onClick={() => openUi('hami')} aria-label={`Editar o ${s.pet.name}`}>
              <Pencil size={14} strokeWidth={2.6} />
            </button>
          </p>
          <p className="lt-breed">Cachorrinho · nível {lvl}</p>
        </div>
        <button className="lt-mood" onClick={() => openUi('interacoes')}>
          Humor do {s.pet.name} <span className="lt-mood-ico">{BONE}</span>
        </button>
      </section>

    </>
  );
}
