// Topo da aba do Lumbi (perfil): saudação, cartão do Lumbi com nome e humor, os cuidados de hoje (com o
// checkzinho de cada um) e, para quem tem conta, os cartões de bem-estar. Mesma estrutura dos apps de cuidar
// de cachorro, com as cores do Lumbi.
import type { ReactNode } from 'react';
import { Bell, Pencil, Plus } from 'lucide-react';
import { Hamster } from '../../components/Hamster';
import { Alive } from '../../components/LivePet';
import { openUi } from '../../lib/bus';
import { unreadMail } from '../../lib/mail';
import { dayOf, todayKey, todayTasks, useApp } from '../../lib/store';
import { levelOf } from '../../logic/progress';

/** Ícones dos cuidados e dos cartões (desenhos próprios, chapados). */
export const LT_ICON: Record<string, ReactNode> = {
  bola: (
    <svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true">
      <circle cx="20" cy="21" r="13" fill="#E8F45A" />
      <path d="M8 16c6 4 18 4 24 0M8 26c6-4 18-4 24 0" stroke="#FFFFFF" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <ellipse cx="20" cy="36" rx="10" ry="2" fill="rgba(0,0,0,0.12)" />
    </svg>
  ),
  lista: (
    <svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true">
      <rect x="8" y="5" width="24" height="31" rx="5" fill="#FFFFFF" />
      <rect x="14" y="2" width="12" height="7" rx="3" fill="#F49BB8" />
      {[14, 22, 30].map((y, i) => (
        <g key={y}>
          <path d={`M12.5 ${y} l2.4 2.4 l4 -4.4`} stroke={i < 2 ? '#2E9A6A' : '#D9D3E6'} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="21" y={y - 1.4} width="7" height="2.8" rx="1.4" fill="#D9D3E6" />
        </g>
      ))}
    </svg>
  ),
  vento: (
    <svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true">
      <path d="M6 15h20a5 5 0 1 0-5-5M6 22h26a5 5 0 1 1-5 5M6 29h12" stroke="#5B9BEA" strokeWidth="3.4" fill="none" strokeLinecap="round" />
    </svg>
  ),
  osso: (
    <svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true">
      <g transform="rotate(-35 20 20)">
        <rect x="10" y="17" width="20" height="6" rx="3" fill="#FFFFFF" />
        {[-1, 1].map((sx) => [-1, 1].map((sy) => <circle key={`${sx}${sy}`} cx={20 + sx * 11} cy={20 + sy * 3.6} r="4.6" fill="#FFFFFF" />))}
      </g>
    </svg>
  ),
  fogo: (
    <svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true">
      <path d="M20 4c2 7 11 10 11 20a11 11 0 0 1-22 0c0-6 4-8 5-13 2 3 2 6 4 7 1-5 0-9 2-14Z" fill="#FF8A3D" />
      <path d="M20 20c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-4 3-7 1 2 2 2 3-3Z" fill="#FFD34D" />
    </svg>
  ),
  coracao: (
    <svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true">
      <path d="M20 33C6 24 6 12 13 10c3-1 6 1 7 4 1-3 4-5 7-4 7 2 7 14-7 23Z" fill="#FF6F91" />
      <path d="M12 15c1-2 3-2 4-1" stroke="#FFFFFF" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.7" />
    </svg>
  ),
};

/** Saudação (com o sininho do correio), o cartão do Lumbi e os cuidados de hoje. */
export function LumbiTop({ level }: { level?: number }) {
  const s = useApp();
  const key = todayKey();
  const d = dayOf(s, key);
  const tasks = todayTasks(s, key);
  const doneN = tasks.filter((t) => t.id in d.done).length;
  const played = s.pet.heartsDay?.date === key && s.pet.heartsDay.n > 0;
  const breathed = !!d.events?.some((e) => e === 'respirar' || e === 'movimento');
  const mail = unreadMail(s);
  const lvl = level ?? levelOf(s.xp);
  const care = [
    { id: 'brincar', ico: 'bola', tone: '#FFF6C9', title: `Brincar com o ${s.pet.name}`, sub: played ? 'Ele ficou feliz hoje' : 'Um carinho e uma bolinha', done: played, go: () => openUi('interacoes') },
    {
      id: 'missoes',
      ico: 'lista',
      tone: '#FFE3EE',
      title: 'Missões de autocuidado',
      sub: tasks.length ? `${doneN} de ${tasks.length} feitas hoje` : 'Nenhuma para hoje',
      done: tasks.length > 0 && doneN >= tasks.length,
      go: () => openUi('missoes'),
    },
    { id: 'respirar', ico: 'vento', tone: '#DDEEFF', title: 'Um momento de calma', sub: breathed ? 'Feito hoje' : 'Respirar ou focar com ele', done: breathed, go: () => openUi('bemestar') },
  ];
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
          Humor do {s.pet.name} <span className="lt-mood-ico">{LT_ICON.osso}</span>
        </button>
      </section>

      <section className="lt-sec" aria-label="Cuidados de hoje">
        <div className="lt-sec-head">
          <h2>Cuidados de hoje</h2>
          <button className="lt-plus" onClick={() => openUi('missoes')} aria-label="Ver as missões">
            <Plus size={15} strokeWidth={3} />
          </button>
        </div>
        <ul className="lt-care">
          {care.map((c) => (
            <li key={c.id}>
              <button className="lt-row" onClick={c.go}>
                <span className="lt-ico" style={{ background: c.tone }}>
                  {LT_ICON[c.ico]}
                </span>
                <span className="min-w-0 flex-1 text-left">
                  <b>{c.title}</b>
                  <small>{c.sub}</small>
                </span>
              </button>
              <button className={`lt-check ${c.done ? 'is-done' : ''}`} onClick={c.go} aria-label={c.done ? `${c.title}: feito` : `${c.title}: fazer agora`}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

/** Um cartão de bem-estar: ícone, número grande e o nome embaixo. */
export function LtCard({ ico, tone, value, label, onClick }: { ico: string; tone: string; value: ReactNode; label: string; onClick?: () => void }) {
  const body = (
    <>
      <span className="lt-card-ico">{LT_ICON[ico]}</span>
      <b>{value}</b>
      <small>{label}</small>
    </>
  );
  return onClick ? (
    <button className="lt-card" style={{ background: tone }} onClick={onClick}>
      {body}
    </button>
  ) : (
    <div className="lt-card" style={{ background: tone }}>
      {body}
    </div>
  );
}
