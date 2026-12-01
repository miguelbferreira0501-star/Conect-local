// Provador (como nos apps de pet): o Lumbi grande em cima, as categorias em ícones e a grade de peças.
// Tocar numa peça já prova no Lumbi (mesmo sem ter). Se a peça tem outras cores, abre a bandeja de cores
// embaixo para escolher. As peças que já são suas ficam no Lumbi ao fechar; as da loja dá para comprar
// todas de uma vez. Em "Looks" ficam os looks prontos e os que a pessoa montou e salvou.
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Ban, Check, Crown, Gem, Glasses, Lock, Plus, Shirt, Sparkles, Star, Trash2, X } from 'lucide-react';
import { Hamster } from '../components/Hamster';
import { ItemIcon } from '../components/ItemIcon';
import { Seed, toast } from '../components/ui';
import { ITEMS, LOOKS, inSeason, itemById, type Item } from '../data/items';
import { play } from '../lib/sound';
import { buy, canBuy, deleteMyLook, isPremium, owned, saveMyLook, setOutfit, useApp } from '../lib/store';
import type { Outfit, State, WearSlot } from '../types';

type Cat = WearSlot | 'looks';
const CATS: [Cat, string, ReactNode][] = [
  ['roupa', 'Roupas', <Shirt key="r" />],
  ['chapeu', 'Chapéus', <Crown key="c" />],
  ['oculos', 'Óculos', <Glasses key="o" />],
  ['acessorio', 'Acessórios', <Gem key="a" />],
  ['efeito', 'Efeitos', <Sparkles key="e" />],
  ['looks', 'Looks', <Star key="l" />],
];
const SLOTS: WearSlot[] = ['chapeu', 'oculos', 'roupa', 'acessorio', 'efeito'];
const EMPTY: Outfit = { chapeu: null, oculos: null, roupa: null, acessorio: null, efeito: null };

/** Peças de um tipo, agrupadas por modelo (cada grupo = as cores do mesmo desenho). */
function groupsOf(s: State, kind: WearSlot): Item[][] {
  const kids = s.profile.ageGroup === 'ate12';
  const pool = ITEMS.filter(
    (i) => i.kind === kind && (owned(s, i.id) || (!i.souvenir && !i.chestOnly && i.price > 0 && inSeason(i) && !(kids && i.plus && !isPremium(s)))),
  );
  const map = new Map<string, Item[]>();
  for (const i of pool) {
    const k = i.base ?? i.id;
    map.set(k, [...(map.get(k) ?? []), i]);
  }
  // as que já são suas primeiro, depois as da loja
  return [...map.values()].sort((a, b) => Number(b.some((i) => owned(s, i.id))) - Number(a.some((i) => owned(s, i.id))));
}

const same = (a: Outfit, b: Outfit) => SLOTS.every((k) => (a[k] ?? null) === (b[k] ?? null));

export function DressUp({ open, onClose, onPlus }: { open: boolean; onClose: () => void; onPlus?: () => void }) {
  if (!open) return null;
  return createPortal(<Studio onClose={onClose} onPlus={onPlus} />, document.body);
}

function Studio({ onClose, onPlus }: { onClose: () => void; onPlus?: () => void }) {
  const s = useApp();
  const [cat, setCat] = useState<Cat>('roupa');
  const [look, setLook] = useState<Outfit>({ ...EMPTY, ...s.pet.outfit });
  const [tray, setTray] = useState<Item[] | null>(null);
  const [note, setNote] = useState<{ text: string; id: number } | null>(null);
  const [pop, setPop] = useState(0);
  const noteN = useRef(0);
  const groups = useMemo(() => (cat === 'looks' ? [] : groupsOf(s, cat)), [s, cat]);
  const premium = isPremium(s);
  const kids = s.profile.ageGroup === 'ate12';

  const missing = SLOTS.map((k) => look[k]).filter((id): id is string => !!id && !owned(s, id));
  const missingItems = missing.map((id) => itemById(id)!).filter(Boolean);
  const cost = missingItems.reduce((n, i) => n + i.price, 0);
  const needPlus = missingItems.some((i) => i.plus) && !premium;
  const needLevel = missingItems.find((i) => canBuy(s, i.id) === 'nivel');

  const say = (text: string) => setNote({ text, id: ++noteN.current });
  const tryOn = (it: Item) => {
    play('vestir');
    setLook((l) => ({ ...l, [it.kind]: it.id }));
    setPop((n) => n + 1);
    const mine = owned(s, it.id);
    say(`Provando: ${it.name}${mine ? '' : it.plus && !premium ? ' (Lumbi+)' : ` · ${it.price} ★`}`);
  };
  const tapGroup = (g: Item[]) => {
    const worn = g.find((i) => look[i.kind as WearSlot] === i.id);
    const pick = worn ?? g.find((i) => owned(s, i.id)) ?? g[0];
    tryOn(pick);
    setTray(g.length > 1 ? g : null);
  };
  const clear = (slot: WearSlot) => {
    play('vestir');
    setLook((l) => ({ ...l, [slot]: null }));
    setTray(null);
    setPop((n) => n + 1);
  };
  const close = () => {
    // as peças que já são suas ficam no Lumbi; as da loja voltam para a loja
    if (!same(look, s.pet.outfit as Outfit)) setOutfit(look);
    onClose();
  };
  const buyAll = () => {
    if (needPlus) return onPlus?.();
    for (const id of missing) {
      const r = buy(id);
      if (r !== 'ok') return toast(r === 'sem-sementes' ? 'Faltaram estrelinhas.' : 'Não deu para comprar agora.');
    }
    setOutfit(look);
    play('festa');
    toast('Look novo! Ficou lindo!');
  };

  return (
    <div className="dz" role="dialog" aria-modal="true" aria-label="Provador">
      <div className="dz-stage">
        <button className="dz-x" onClick={close} aria-label="Fechar o provador">
          <X size={22} strokeWidth={3} />
        </button>
        <span className="dz-coins">
          <Seed size={16} /> {s.coins}
        </span>
        <div className="dz-pet" key={`pet-${pop}`}>
          <Hamster fur={s.pet.fur} grams={s.pet.grams} phase={s.pet.phase} outfit={look} mood="feliz" size={180} growth={1} label={`${s.pet.name} no provador`} />
        </div>
        <span className="dz-floor" aria-hidden="true" />
        {note && (
          <p key={`note-${note.id}`} className="dz-note" aria-live="polite">
            {note.text}
          </p>
        )}
      </div>

      <nav className="dz-cats" aria-label="Categorias">
        {CATS.map(([k, label, icon]) => (
          <button key={k} className={`dz-cat ${cat === k ? 'is-on' : ''}`} onClick={() => (setCat(k), setTray(null))} aria-pressed={cat === k} aria-label={label}>
            {icon}
            <small>{label}</small>
          </button>
        ))}
      </nav>

      <div className="dz-grid-wrap">
        {cat === 'looks' ? (
          <div className="dz-grid is-looks">
            <button className="dz-card dz-save" onClick={() => (missing.length ? toast('Compre as peças da loja antes de salvar o look.') : (saveMyLook(`Look ${(s.myLooks?.length ?? 0) + 1}`, look), play('conquista'), toast('Look salvo!')))}>
              <Plus size={28} strokeWidth={3} />
              <small>Salvar este look</small>
            </button>
            {(s.myLooks ?? []).map((l) => (
              <div key={l.id} className={`dz-card is-look ${same(l.outfit, look) ? 'is-on' : ''}`}>
                <button className="dz-look-btn" onClick={() => (play('vestir'), setLook({ ...EMPTY, ...l.outfit }), setPop((n) => n + 1), say(`Provando: ${l.name}`))} aria-label={`Vestir ${l.name}`}>
                  <span className="dz-mini">
                    <Hamster fur={s.pet.fur} outfit={l.outfit} size={86} idle={false} growth={1} label="" />
                  </span>
                  <small>{l.name}</small>
                </button>
                <button className="dz-del" onClick={() => deleteMyLook(l.id)} aria-label={`Apagar ${l.name}`}>
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
            {LOOKS.map((l) => {
              const o = { ...EMPTY };
              for (const id of l.items) {
                const it = itemById(id);
                if (it) o[it.kind as WearSlot] = id;
              }
              const lock = l.items.some((id) => itemById(id)?.plus) && !premium;
              if (lock && kids) return null;
              return (
                <button key={l.id} className={`dz-card is-look ${same(o, look) ? 'is-on' : ''}`} onClick={() => (play('vestir'), setLook(o), setPop((n) => n + 1), say(`Provando o look ${l.name}`))}>
                  <span className="dz-mini">
                    <Hamster fur={s.pet.fur} outfit={o} size={86} idle={false} growth={1} label="" />
                  </span>
                  <small>{l.name}</small>
                  {lock && (
                    <span className="dz-tag is-plus">
                      <Crown size={11} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="dz-grid">
            <button className={`dz-card dz-none ${!look[cat] ? 'is-on' : ''}`} onClick={() => clear(cat)} aria-label="Nenhuma">
              <Ban size={26} />
              <small>Nada</small>
            </button>
            {groups.map((g) => {
              const worn = g.find((i) => look[cat] === i.id);
              const shown = worn ?? g.find((i) => owned(s, i.id)) ?? g[0];
              const mine = g.some((i) => owned(s, i.id));
              const r = canBuy(s, shown.id);
              return (
                <button key={shown.base ?? shown.id} className={`dz-card ${worn ? 'is-on' : ''} ${cat === 'chapeu' || cat === 'oculos' ? 'is-head' : ''}`} onClick={() => tapGroup(g)} aria-label={shown.name} aria-pressed={!!worn}>
                  <span className="dz-ico">
                    <ItemIcon item={shown} size={50} fur={s.pet.fur} />
                  </span>
                  {g.length > 1 && (
                    <span className="dz-dots" aria-hidden="true">
                      {g.slice(0, 5).map((i) => (
                        <i key={i.id} style={{ background: i.c1 ?? '#ccc' }} />
                      ))}
                    </span>
                  )}
                  {owned(s, shown.id) ? (
                    <span className="dz-tag is-own">
                      <Check size={11} strokeWidth={4} />
                    </span>
                  ) : r === 'plus' ? (
                    <span className="dz-tag is-plus">
                      <Crown size={11} />
                    </span>
                  ) : r === 'nivel' ? (
                    <span className="dz-tag">
                      <Lock size={11} />
                    </span>
                  ) : (
                    <span className="dz-price">
                      <Seed size={11} /> {shown.price}
                    </span>
                  )}
                  {mine && !owned(s, shown.id) && <span className="dz-has" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {tray && (
        <div className="dz-tray" role="group" aria-label="Cores">
          <button className="dz-tray-x" onClick={() => setTray(null)} aria-label="Fechar as cores">
            <X size={16} strokeWidth={3} />
          </button>
          <div className="dz-tray-row">
            {tray.map((i) => (
              <button key={i.id} className={`dz-swatch ${look[i.kind as WearSlot] === i.id ? 'is-on' : ''} ${i.kind === 'chapeu' || i.kind === 'oculos' ? 'is-head' : ''}`} onClick={() => tryOn(i)} aria-label={i.name}>
                <ItemIcon item={i} size={46} fur={s.pet.fur} />
                {owned(s, i.id) ? <span className="dz-tag is-own"><Check size={10} strokeWidth={4} /></span> : i.plus && !premium ? <span className="dz-tag is-plus"><Crown size={10} /></span> : null}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="dz-foot">
        {missing.length > 0 ? (
          needPlus && kids ? (
            <p className="dz-foot-note">Algumas peças são do Lumbi+.</p>
          ) : needLevel ? (
            <p className="dz-foot-note">
              <Lock size={14} /> {needLevel.name} libera no nível {needLevel.level}
            </p>
          ) : (
            <button className="btn btn-primary dz-buy" onClick={buyAll} disabled={!needPlus && s.coins < cost}>
              {needPlus ? (
                <>
                  <Crown size={18} /> Liberar com o Lumbi+
                </>
              ) : (
                <>
                  Comprar {missing.length === 1 ? 'a peça' : `${missing.length} peças`} · <Seed size={16} /> {cost}
                </>
              )}
            </button>
          )
        ) : (
          <button className="btn btn-primary dz-buy" onClick={close}>
            <Check size={18} strokeWidth={3} /> {same(look, s.pet.outfit as Outfit) ? 'Pronto' : 'Vestir este look'}
          </button>
        )}
        {missing.length > 0 && !needPlus && s.coins < cost && <p className="dz-foot-note">Faltam {cost - s.coins} estrelinhas</p>}
      </div>
    </div>
  );
}
