// Escolher onde o Lumbi fica: dentro de casa ou numa das paisagens lá fora. A praia é de todo mundo; as outras abrem
// com o nível.
import { Check, Lock } from 'lucide-react';
import type { State } from '../../types';
import { currentArena, useApp } from '../../lib/store';
import { gameCfg } from '../../lib/game';
import { play } from '../../lib/sound';
import { Sheet } from '../ui';
import { RoomPreview } from '../RoomPreview';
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

export function Lugares({ open, onClose, atual, naLua, onPick }: { open: boolean; onClose: () => void; atual: string; naLua?: boolean; onPick: (id: string) => void }) {
  const s = useApp();
  const lista = gameCfg().arenas.filter((a) => CENARIOS[a.id]).map((a) => ({ id: a.id, n: a.level, livre: lugarLivre(s, a.id) }));
  const ordem = naLua ? [{ id: 'lua', n: 1, livre: true }] : [...lista.filter((x) => x.id === 'tropical'), ...lista.filter((x) => x.id !== 'tropical')].sort((a, b) => Number(b.livre) - Number(a.livre));
  return (
    <Sheet open={open} onClose={onClose} title="Onde ele fica?">
      <div className="lg-grade">
        <button className={`lg-item ${atual === 'casa' ? 'is-on' : ''}`} aria-pressed={atual === 'casa'} onClick={() => (play('toque'), onPick('casa'))}>
          <span className="lg-foto is-casa">
            <RoomPreview st={{ id: 'agora', ...s.house }} />
            {atual === 'casa' && <i className="lg-ok"><Check size={16} strokeWidth={3.6} /></i>}
          </span>
          <b>Em casa</b>
        </button>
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
