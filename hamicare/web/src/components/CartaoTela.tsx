// O cartão do Lumbi na tela de bloqueio: a arte do momento, com a hora e o convite no canto livre da esquerda.
import type { CSSProperties } from 'react';
import type { Momento } from '../data/momentosTela';

const ARTES = Object.fromEntries(Object.entries(import.meta.glob('../assets/bloqueio/*.webp', { eager: true, import: 'default' }) as Record<string, string>).map(([k, v]) => [k.split('/').pop()!.replace('.webp', ''), v]));
export const arteDaTela = (id: Momento['id']) => ARTES[id];

export function CartaoTela({ m }: { m: Momento }) {
  return (
    <span className={`tcard ${m.hora ? '' : 'is-festa'}`} style={{ '--tinta': m.tinta ?? '#fff' } as CSSProperties}>
      <img src={arteDaTela(m.id)} alt="" draggable={false} />
      <b>{m.hora ?? 'você conseguiu!'}</b>
      <small>{m.frase}</small>
    </span>
  );
}
