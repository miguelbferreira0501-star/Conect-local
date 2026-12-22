// Topo da aba do Lumbi (perfil): saudação e o cartão do Lumbi com nome, nível e humor, com as cores do Lumbi.
import { Bell, Pencil } from 'lucide-react';
import { Hamster } from '../../components/Hamster';
import { Alive } from '../../components/LivePet';
import { openUi } from '../../lib/bus';
import { unreadMail } from '../../lib/mail';
import { todayKey, todayTasks, useApp } from '../../lib/store';
import { bondOf } from '../../lib/petState';
import { addDays } from '../../lib/util';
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
  const today = todayKey();
  const bond = bondOf(s, today, (n) => addDays(today, -n), (k) => todayTasks(s, k));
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
            <Hamster fur={s.pet.fur} phase={s.pet.phase} outfit={s.pet.outfit} size={136} mood={bond.mood} label="" />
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
        <button className={`lt-mood is-${bond.level}`} onClick={() => openUi('interacoes')} aria-label={`Humor do ${s.pet.name}: ${bond.label}`}>
          <span className="lt-mood-txt">
            <small>Humor do {s.pet.name}</small>
            <b>{bond.label}</b>
          </span>
          <span className="lt-mood-ico">{BONE}</span>
        </button>
      </section>

      <div className={`lt-bond is-${bond.level}`} role="status">
        <div className="lt-bond-bar" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} className={bond.score > i / 5 + 0.01 || (i === 0 && bond.score > 0) ? 'on' : ''} />
          ))}
        </div>
        <p>{bond.why}</p>
      </div>

    </>
  );
}
