// Tocar em "Loja" abre este painel por cima da tela: a placa das lojinhas e duas portas, Roupas e Móveis.
// Cada porta tem um desenho simples, de uma cor só (blusas no cabide e poltrona com luminária).
import { useEffect, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { play } from '../../lib/sound';
import { todayKey } from '../../lib/store';
import { lojaNova, type LojaId } from '../../lib/vitrine';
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

/** O painel entra este tanto por baixo da barra de baixo: sem isso aparece um risquinho no encontro dos dois. */
const SOB = 14;

/** Duas blusas no cabide, de uma cor só. */
const Cabide = () => (
  <svg viewBox="0 0 48 44" className="lj-des">
    <g transform="translate(9.5 0)">
      <path d="M17 9.5 V7.4 a3 3 0 1 1 3 -3" className="lj-fio" />
      <path d="M12.4 10 L4.4 14.2 Q3 15 3.4 16.5 L5 22.4 Q5.4 23.8 6.8 23.4 L9 22.8 V38.5 Q9 41 11.5 41 H22.5 Q25 41 25 38.5 V22.8 L27.2 23.4 Q28.6 23.8 29 22.4 L30.6 16.5 Q31 15 29.6 14.2 L21.6 10 Q17 14.6 12.4 10Z" className="lj-claro" />
    </g>
    <path d="M17 9.5 V7.4 a3 3 0 1 1 3 -3" className="lj-fio" />
    <path d="M12.4 10 L4.4 14.2 Q3 15 3.4 16.5 L5 22.4 Q5.4 23.8 6.8 23.4 L9 22.8 V38.5 Q9 41 11.5 41 H22.5 Q25 41 25 38.5 V22.8 L27.2 23.4 Q28.6 23.8 29 22.4 L30.6 16.5 Q31 15 29.6 14.2 L21.6 10 Q17 14.6 12.4 10Z" className="lj-cheio" />
  </svg>
);

/** Poltrona com a luminária de pé, de uma cor só. */
const Poltrona = () => (
  <svg viewBox="0 0 48 44" className="lj-des">
    <path d="M39.5 14 V40.5 M35 41 H44" className="lj-fio" />
    <path d="M36 3 H43 Q44 3 44.3 4 L46.6 12.4 Q47 14 45.4 14 H33.6 Q32 14 32.4 12.4 L34.7 4 Q35 3 36 3Z" className="lj-claro" />
    <path d="M8 40 V42 M28 40 V42" className="lj-fio" />
    <path d="M6.5 24 V18.5 Q6.5 11 14 11 H22 Q29.5 11 29.5 18.5 V24 L25 31 H11Z" className="lj-claro" />
    <path d="M1.5 25.4 A4.4 4.4 0 0 1 10.3 25.4 V29.6 H25.7 V25.4 A4.4 4.4 0 0 1 34.5 25.4 V36 Q34.5 40 30.5 40 H5.5 Q1.5 40 1.5 36Z" className="lj-cheio" />
  </svg>
);

function Painel({ bar, onClose, onGo }: { bar: number; onClose: () => void; onGo: (l: LojaId) => void }) {
  const hoje = todayKey();
  const portas: { id: LojaId; nome: string }[] = [
    { id: 'roupas', nome: 'Roupas' },
    { id: 'casa', nome: 'Móveis' },
  ];
  return (
    <>
      <button className="lj-dim" aria-label="Fechar as lojinhas" onClick={onClose} style={{ bottom: bar - SOB }} />
      <section className="lj" role="dialog" aria-label="Lojinhas" style={{ bottom: bar - SOB }}>
        <span className="lj-ico" aria-hidden="true">
          <TabIcon id="loja" />
        </span>
        <h2 className="lj-placa">Lojinhas</h2>
        <div className="lj-portas">
          {portas.map(({ id, nome }) => (
            <button key={id} className="lj-porta" data-sound="none" onClick={() => (play('abrir'), onGo(id))}>
              {lojaNova(hoje, id) && <span className="lj-novo">Novo</span>}
              <span className="lj-peca" aria-hidden="true">
                {id === 'roupas' ? <Cabide /> : <Poltrona />}
              </span>
              <b>{nome}</b>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
