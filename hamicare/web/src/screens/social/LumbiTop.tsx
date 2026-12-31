// Topo da aba do Lumbi: escolhe entre a página dele e os amigos, com o sininho do correio do lado.
import { Bell } from 'lucide-react';
import { openUi } from '../../lib/bus';
import { unreadMail } from '../../lib/mail';
import { play } from '../../lib/sound';
import { useApp } from '../../lib/store';

export type LumbiSec = 'lumbi' | 'amigos';

export function LumbiTop({ sec, onSec }: { sec: LumbiSec; onSec: (s: LumbiSec) => void }) {
  const s = useApp();
  const mail = unreadMail(s);
  return (
    <div className="lt-top">
      <div className="lt-sec" role="tablist" aria-label="Lumbi e amigos">
        {(['lumbi', 'amigos'] as LumbiSec[]).map((id) => (
          <button key={id} role="tab" aria-selected={sec === id} onClick={() => (play('toque'), onSec(id))}>
            {id === 'lumbi' ? s.pet.name : 'Amigos'}
          </button>
        ))}
      </div>
      <button className="lt-bell" onClick={() => openUi('correio')} aria-label={mail ? `Correio: ${mail} cartas novas` : 'Correio'}>
        <Bell size={20} strokeWidth={2.4} />
        {mail > 0 && <i>{mail}</i>}
      </button>
    </div>
  );
}
