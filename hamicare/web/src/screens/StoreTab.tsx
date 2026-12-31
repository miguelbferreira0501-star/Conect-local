// Loja (aba própria): a de roupas ou a de móveis, conforme a porta escolhida (components/marca/PortasDaLoja).
import type { LojaId } from '../lib/vitrine';
import { Lojinha } from './Shop';

export function StoreTab({ loja, onLoja, onPlus, onGift }: { loja: LojaId; onLoja: (l: LojaId) => void; onPlus: () => void; onGift: (itemId: string) => void }) {
  return <Lojinha key={loja} loja={loja} onTroca={() => onLoja(loja === 'casa' ? 'roupas' : 'casa')} onPlus={onPlus} onGift={onGift} />;
}
