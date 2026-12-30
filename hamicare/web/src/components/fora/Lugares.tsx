// Escolher em qual paisagem o Lumbi fica quando está lá fora. A praia é de todo mundo; as outras abrem
// com o nível.
import { Check, Lock } from 'lucide-react';
import type { State } from '../../types';
import { currentArena, useApp } from '../../lib/store';
import { gameCfg } from '../../lib/game';
import { play } from '../../lib/sound';
import { Sheet } from '../ui';
import { CENARIOS, NOME_CURTO } from './cenarios';

const CHAVE = 'hamicare:paisagem';
export const lugarSalvo = (): string => {
  try {
    return localStorage.getItem(CHAVE) ?? '';
  } catch {
    return '';
  }
};
export const salvaLugar = (id: string) => {
  try {
    localStorage.setItem(CHAVE, id);
  } catch {
    /* sem armazenamento: só nesta visita */
  }
};
export const lugarLivre = (s: State, id: string) => id === 'tropical' || gameCfg().arenas.some((a) => a.id === id && a.n <= currentArena(s));

export function Lugares({ open, onClose, atual, onPick }: { open: boolean; onClose: () => void; atual: string; onPick: (id: string) => void }) {
  const s = useApp();
  const lista = gameCfg().arenas.filter((a) => CENARIOS[a.id]).map((a) => ({ id: a.id, n: a.level, livre: lugarLivre(s, a.id) }));
  const ordem = [...lista.filter((x) => x.id === 'tropical'), ...lista.filter((x) => x.id !== 'tropical')].sort((a, b) => Number(b.livre) - Number(a.livre));
  return (
    <Sheet open={open} onClose={onClose} title="Onde ele vai ficar?">
      <div className="lg-grade">
        {ordem.map(({ id, n, livre }) => (
          <button key={id} className={`lg-item ${id === atual ? 'is-on' : ''}`} disabled={!livre} aria-pressed={id === atual} onClick={() => (play('toque'), onPick(id))}>
            <span className="lg-foto" style={{ background: `linear-gradient(180deg, ${CENARIOS[id].ceu[0]}, ${CENARIOS[id].ceu[1]})` }}>
              <img src={CENARIOS[id].img} alt="" loading="lazy" draggable={false} />
              {id === atual && <i className="lg-ok"><Check size={16} strokeWidth={3.6} /></i>}
              {!livre && <i className="lg-cad"><Lock size={16} strokeWidth={2.8} /></i>}
            </span>
            <b>{NOME_CURTO[id]}</b>
            {!livre && <small>No nível {n}</small>}
          </button>
        ))}
      </div>
    </Sheet>
  );
}
