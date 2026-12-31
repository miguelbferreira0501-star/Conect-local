// Tocar em "Loja" abre este painel por cima da tela: a placa das lojinhas e duas portas, Roupas e Móveis.
// Cada porta mostra uma peça de verdade que está na vitrine de hoje.
import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Item } from '../../data/items';
import { play } from '../../lib/sound';
import { spinsToday, todayKey, useApp } from '../../lib/store';
import { lojaNova, vitrine, type LojaId } from '../../lib/vitrine';
import { ItemIcon } from '../ItemIcon';
import { PieceArt } from '../StillPet';
import { TabIcon } from '../TabIcon';

export function PortasDaLoja({ open, onClose, onGo }: { open: boolean; onClose: () => void; onGo: (l: LojaId) => void }) {
  const [bar, setBar] = useState(72);
  // O painel nasce da barra de abas, que continua à mostra (e fica da mesma cor enquanto ele está aberto).
  useLayoutEffect(() => {
    if (!open) return;
    const nav = document.querySelector<HTMLElement>('.tabbar');
    if (nav) setBar(nav.offsetHeight);
    document.documentElement.setAttribute('data-portas', '1');
    return () => document.documentElement.removeAttribute('data-portas');
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  return open ? createPortal(<Painel bar={bar} onClose={onClose} onGo={onGo} />, document.body) : null;
}

function Painel({ bar, onClose, onGo }: { bar: number; onClose: () => void; onGo: (l: LojaId) => void }) {
  const s = useApp();
  const hoje = todayKey();
  const kids = s.profile.ageGroup === 'ate12';
  const giro = spinsToday(s);
  const v = useMemo(() => vitrine(hoje, giro, kids), [hoje, giro, kids]);
  const portas: { id: LojaId; nome: string; item?: Item }[] = [
    { id: 'roupas', nome: 'Roupas', item: v.plus[0] ?? v.novos[0] },
    { id: 'casa', nome: 'Móveis', item: v.casaPlus[0] ?? v.casa[0] },
  ];
  return (
    <>
      <button className="lj-dim" aria-label="Fechar as lojinhas" onClick={onClose} style={{ bottom: bar }} />
      <section className="lj" role="dialog" aria-label="Lojinhas" style={{ bottom: bar }}>
        <span className="lj-ico" aria-hidden="true">
          <TabIcon id="loja" />
        </span>
        <h2 className="lj-placa">Lojinhas</h2>
        <div className="lj-portas">
          {portas.map(({ id, nome, item }) => (
            <button key={id} className="lj-porta" data-sound="none" onClick={() => (play('abrir'), onGo(id))}>
              {lojaNova(hoje, id) && <span className="lj-novo">Novo hoje</span>}
              <span className="lj-peca" aria-hidden="true">
                {item && (id === 'roupas' ? <PieceArt fur={s.pet.fur} kind={item.kind} id={item.id} size={98} /> : <ItemIcon item={item} size={54} />)}
              </span>
              <b>{nome}</b>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
