// Loja (aba própria): uma lojinha só, que muda inteira todo dia.
import { Lojinha } from './Shop';

export function StoreTab({ onPlus, onGift }: { onPlus: () => void; onGift: (itemId: string) => void }) {
  return <Lojinha onPlus={onPlus} onGift={onGift} />;
}
