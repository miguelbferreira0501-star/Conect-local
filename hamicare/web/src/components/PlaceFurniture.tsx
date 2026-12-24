// Comprar móvel vendo ele no quarto: a peça aparece transparente dentro da casa, com uma marca no chão
// (verde = lugar livre, vermelha = ocupado). A pessoa arrasta para onde quiser, vira para o outro lado,
// escolhe a cor e compra: o móvel já fica naquele lugar.
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, Crown, FlipHorizontal2, Lock } from 'lucide-react';
import { Hamster } from './Hamster';
import { HOME_ROOM_H, HOME_ROOM_W, Room } from './Room';
import { ItemIcon } from './ItemIcon';
import { Seed, toast } from './ui';
import { ITEMS, type Item } from '../data/items';
import { formaDe } from '../data/forma';
import { prender, type Spot } from '../data/planta';
import { lugarLivre, motivoDoLugar } from '../data/vaga';
import { periodOf } from '../data/lines';
import { canBuy, owned, placeAt, setItemSpot, useApp } from '../lib/store';
import { play } from '../lib/sound';
import type { House, HouseItem } from '../types';

const GHOST = 'provador';

/** As cores do mesmo móvel (mesmo desenho, cores diferentes). */
export function variantsOf(item: Item): Item[] {
  if (!item.svg) return [item];
  const list = ITEMS.filter((i) => i.kind === item.kind && i.svg === item.svg && !i.souvenir && !i.chestOnly && !i.arena && (i.price > 0 || i.id === item.id));
  return list.length ? list : [item];
}

/** moveUid: arrumar uma peça que já está na casa (veio da Bolsa): sem preço nem cores, só o lugar. */
export function PlaceFurniture({ item, onPick, onClose, onPlus, moveUid }: { item: Item; onPick: (item: Item) => void; onClose: () => void; onPlus: () => void; moveUid?: string }) {
  const s0 = useApp();
  const placed = moveUid ? s0.house.items.find((i) => i.uid === moveUid) : undefined;
  // a peça que está sendo arrumada sai da casa enquanto vira a "fantasminha" que a pessoa arrasta
  const s = useMemo(() => (moveUid ? { ...s0, house: { ...s0.house, items: s0.house.items.filter((i) => i.uid !== moveUid) } } : s0), [s0, moveUid]);
  const variants = useMemo(() => (moveUid ? [item] : variantsOf(item)), [item.id, moveUid]); // eslint-disable-line react-hooks/exhaustive-deps
  // as cores ficam guardadas: só aparecem quando a pessoa toca em "Ver cores"
  const [colors, setColors] = useState(false);
  const forma = formaDe(item);
  const [pos, setPos] = useState<Spot>(() => {
    const at = placed && prender(forma, placed.x, placed.y, !!placed.flip);
    return at && !motivoDoLugar(s.house, item, at) ? at : lugarLivre(s.house, item);
  });
  const flip = pos.flip;
  // quadros viram sozinhos quando vão para a parede do lado; tapete redondo é igual dos dois lados
  const gira = forma.place === 'chao' || (forma.place === 'tapete' && forma.gira);
  // trocar a cor mantém o lugar
  useEffect(() => setPos((p) => prender(formaDe(item), p.x, p.y, p.flip)), [item.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const motivo = motivoDoLugar(s.house, item, pos);
  const ok = !motivo;
  const res = canBuy(s, item.id);
  const kids = s.profile.ageGroup === 'ate12';
  const mine = owned(s, item.id);
  const ghost: HouseItem = { uid: GHOST, itemId: item.id, x: pos.x, y: pos.y, z: 999, flip };
  const house: House = { ...s.house, items: [...s.house.items, ghost] };
  const move = (_: string, x: number, y: number) => setPos((p) => prender(formaDe(item), x, y, p.flip));
  // O quarto é maior que a tela (dá para arrastar para os lados); abre centralizado na peça e anda junto
  // quando a peça chega perto da borda.
  const scroller = useRef<HTMLDivElement>(null);
  const center = (x: number, smooth = false) => {
    const el = scroller.current;
    if (!el) return;
    const left = (x / 100) * el.scrollWidth - el.clientWidth / 2;
    el.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });
  };
  useEffect(() => center(pos.x), []); // eslint-disable-line react-hooks/exhaustive-deps
  const drag = (uid: string, x: number, y: number) => {
    move(uid, x, y);
    const el = scroller.current;
    if (!el) return;
    const px = (x / 100) * el.scrollWidth - el.scrollLeft;
    if (px < 60) el.scrollLeft -= 10;
    else if (px > el.clientWidth - 60) el.scrollLeft += 10;
  };

  function confirm() {
    if (!ok) {
      play('erro');
      return toast(motivo!);
    }
    if (moveUid) {
      setItemSpot(moveUid, pos.x, pos.y, flip);
      play('colocar');
      toast(`${item.name} já está no lugar!`);
      return onClose();
    }
    const r = placeAt(item.id, pos.x, pos.y, flip);
    if (r === 'ok') {
      play('compra');
      toast(mine ? 'Mudou de lugar!' : `${item.name} já está na sua casa!`);
      onClose();
    } else if (r === 'sem-sementes') toast(`Faltam ${item.price - s.coins} lumis`);
  }

  return (
    <div className="fitting place" role="dialog" aria-modal="true" aria-label={item.name}>
      <div className="pl-room">
        <div ref={scroller} className="pl-scroll">
          <div className="pl-wide" style={{ width: `max(100%, ${HOME_ROOM_W}px)` }}>
            <Room house={house} period={periodOf()} height={HOME_ROOM_H} editing only={GHOST} ghost={{ uid: GHOST, ok }} onDrag={drag} onMove={move}>
              <Hamster fur={s.pet.fur} grams={s.pet.grams} phase={s.pet.phase} outfit={s.pet.outfit} mood="feliz" size={158} label={s.pet.name} />
            </Room>
          </div>
        </div>
        <button className="pl-back" onClick={onClose} aria-label="Voltar">
          <ChevronLeft size={24} />
        </button>
        <span className="pl-coins">
          <Seed size={16} /> {s.coins}
        </span>
        {gira && (
          <button className="pl-flip" onClick={() => (setPos((p) => prender(forma, p.x, p.y, !p.flip)), play('toque'))} aria-label="Virar a peça" data-sound="none">
            <FlipHorizontal2 size={22} strokeWidth={2.4} />
          </button>
        )}
        <p className={`pl-hint ${ok ? '' : 'is-bad'}`}>{motivo ?? 'Arraste a peça para onde quiser'}</p>
      </div>
      <div className="pl-panel">
        <p className="pl-title">{colors ? 'Escolha a cor que você mais gosta!' : item.name}</p>
        {moveUid ? (
          <button className={`pl-buy ${ok ? '' : 'is-blocked'}`} onClick={confirm}>
            Colocar aqui
          </button>
        ) : res === 'plus' ? (
          <button className="pl-buy is-plus" onClick={kids ? undefined : onPlus} disabled={kids}>
            <Crown size={18} /> {kids ? 'Exclusivo do Lumbi+' : 'Liberar com o Plus'}
          </button>
        ) : res === 'nivel' ? (
          <span className="pl-buy is-off">
            <Lock size={16} /> Libera no nível {item.level}
          </span>
        ) : (
          <button className={`pl-buy ${ok ? '' : 'is-blocked'}`} disabled={res === 'sem-sementes'} onClick={confirm}>
            {mine ? (
              'Colocar aqui'
            ) : (
              <>
                <Seed size={20} /> {item.price}
              </>
            )}
          </button>
        )}
        {!moveUid && res === 'sem-sementes' && <p className="pl-note">Faltam {item.price - s.coins} lumis</p>}
        {variants.length > 1 && (
          <button className={`cz-colors ${colors ? 'is-open' : ''}`} onClick={() => (play('toque'), setColors((v) => !v))} aria-expanded={colors} data-sound="none">
            <span className="cz-dots" aria-hidden="true">
              {variants.slice(0, 4).map((v) => (
                <i key={v.id} style={{ background: v.c1 ?? '#ddd' }} />
              ))}
            </span>
            {colors ? 'Esconder cores' : `Ver cores (${variants.length})`}
            <ChevronDown size={16} strokeWidth={3} />
          </button>
        )}
        {variants.length > 1 && colors && (
          <div className="pl-grid">
            {variants.map((v) => (
              <button key={v.id} className={`pl-var ${v.id === item.id ? 'is-on' : ''}`} onClick={() => (play('toque'), onPick(v))} aria-label={v.name} data-sound="none">
                <ItemIcon item={v} size={46} />
                {owned(s, v.id) && <span className="pl-own">✓</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
