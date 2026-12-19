// A Loja: a rua das lojinhas (portas grandes coloridas) e a loja em tela cheia, como um cantinho próprio:
// o Lumbi vendedor no alto, fundo marrom, quadradinhos só com o desenho e o preço (o nome aparece ao tocar)
// e abas da loja embaixo (Vendinha, Roupas, Casa, Comida e Baús).
import { StillPet } from '../components/StillPet';
import type { Outfit } from '../types';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronLeft, ChevronRight, Crown, Gift, Heart, Lock } from 'lucide-react';
import { Hamster } from '../components/Hamster';
import { Room } from '../components/Room';
import { ItemIcon } from '../components/ItemIcon';
import { NovaThumb, hasNovaThumb } from '../components/novo/roupas';
import { PlaceFurniture } from '../components/PlaceFurniture';
import { Glyph } from '../components/art';
import { Coins, Seed, toast } from '../components/ui';
import { SHOP_COLORS, SHOPS, ShopFront, ShopIcon, type ShopId } from '../components/ShopFront';
import { PLUS_COUNTS } from '../components/PlusCard';
import { KIT_PLACE } from '../components/room/kit';
import { PAINT_PLACE } from '../components/art/moveis';
import { STYLES, stylePrice } from '../data/items';
import { ITEMS, KIND_LABEL, LOOKS, SEASONS, WEARABLE_KINDS, currentSeason, inSeason, itemById, retired, type Item, type ItemKind } from '../data/items';
import { periodOf } from '../data/lines';
import { levelOf } from '../logic/progress';
import { hashStr, mulberry32 } from '../lib/util';
import { applySet, buyStyle, currentSet, owned } from '../lib/store';
import { buy, buyLook, canBuy, claimDailyGift, isPremium, lookPrice, todayKey, toggleWish, useApp, wear as wearItem } from '../lib/store';
import { play } from '../lib/sound';
import { ChestShopView } from './Chests';
import type { House, WearSlot } from '../types';

const ORDER: ShopId[] = ['vendinha', 'roupas', 'casa', 'comida', 'baus'];
const AISLES: Record<'roupas' | 'casa' | 'comida', ItemKind[]> = {
  roupas: ['chapeu', 'oculos', 'roupa', 'acessorio', 'efeito'],
  casa: ['movel', 'decor', 'brinquedo', 'parede', 'piso'],
  comida: ['comida'],
};
const forSale = () => ITEMS.filter((i) => !i.souvenir && !i.chestOnly && inSeason(i) && i.price > 0);
/** As cores do mesmo modelo de roupa (mesmo desenho, cores diferentes), na ordem da loja. */
export function variantsOf(item: Item): Item[] {
  if (!item.base || !WEARABLE_KINDS.includes(item.kind)) return [item];
  const all = ITEMS.filter((i) => i.base === item.base && i.kind === item.kind && !i.souvenir && !i.chestOnly && inSeason(i) && i.price > 0);
  return all.length ? all : [item];
}
/** Uma vitrine por modelo: cada roupa aparece uma vez só (as cores ficam lá dentro, na hora de escolher). */
function oneOfEach(items: Item[]): { item: Item; colors: Item[] }[] {
  const seen = new Map<string, { item: Item; colors: Item[] }>();
  const out: { item: Item; colors: Item[] }[] = [];
  for (const it of items) {
    const key = it.base && WEARABLE_KINDS.includes(it.kind) ? `${it.kind}:${it.base}` : it.id;
    const g = seen.get(key);
    if (g) g.colors.push(it);
    else {
      const ng = { item: it, colors: [it] };
      seen.set(key, ng);
      out.push(ng);
    }
  }
  return out;
}

// ---------- A rua das lojinhas ----------

const DOOR_TEXT: Record<ShopId, string> = {
  vendinha: 'Coleção do dia e presente',
  roupas: 'Roupas, fantasias e looks',
  casa: 'Móveis, paredes e pisos',
  comida: 'Comidinhas para o Lumbi',
  baus: 'Baús com surpresas',
};

/** A aba Loja: uma porta grande e colorida para cada lojinha. */
export function ShopHub({ onPlus, onGift }: { onPlus: () => void; onGift: (itemId: string) => void }) {
  const s = useApp();
  const pending = s.game.pendingChests.length;
  const [open, setOpen] = useState<ShopId | null>(null);
  const gift = s.lastGift !== todayKey();
  return (
    <div className="grid gap-4">
      <div className="shop-doors">
        {ORDER.map((id) => {
          const c = SHOP_COLORS[id];
          const badge = id === 'baus' && pending ? pending : id === 'vendinha' && gift ? 1 : 0;
          return (
            <button key={id} className={`shop-door door-${id}`} style={{ background: c.tile, boxShadow: `0 0 0 1.5px ${c.edge}, 0 6px 0 1.5px ${c.edge}`, ['--door-edge' as string]: c.edge }} onClick={() => (play('abrir'), setOpen(id))} data-sound="none">
              <span className="shop-door-text">
                <b>{c.title}</b>
                <small>{DOOR_TEXT[id]}</small>
              </span>
              {badge > 0 && <span className="shop-door-badge">{id === 'baus' ? badge : '!'}</span>}
              <span className="shop-door-art" aria-hidden="true">
                <Hamster growth={1} fur={s.pet.fur} outfit={SHOPS[id].outfit} size={id === 'vendinha' ? 120 : 84} idle={false} mood="feliz" />
              </span>
            </button>
          );
        })}
      </div>
      {open && <ShopMode shop={open} onShop={setOpen} onClose={() => setOpen(null)} onPlus={onPlus} onGift={(id) => (setOpen(null), onGift(id))} />}
    </div>
  );
}

// ---------- A loja em tela cheia ----------

function ShopMode({ shop, onShop, onClose, onPlus, onGift }: { shop: ShopId; onShop: (id: ShopId) => void; onClose: () => void; onPlus: () => void; onGift: (itemId: string) => void }) {
  const s = useApp();
  const kids = s.profile.ageGroup === 'ate12';
  const [tryOn, setTryOn] = useState<{ item: Item; list: Item[] } | null>(null);
  const openTry = (item: Item, list?: Item[]) => setTryOn({ item, list: list ?? [item] });
  const scroller = useRef<HTMLDivElement>(null);
  const c = SHOP_COLORS[shop];
  const pending = s.game.pendingChests.length;
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [shop]);
  // Enquanto a loja está aberta, a página de trás não rola.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  return createPortal(
    <div className={`shop-mode sm-${shop}`} style={{ ['--tile' as string]: c.tile, ['--tile-edge' as string]: c.edge, ['--awning' as string]: SHOPS[shop].awning[0] }} role="dialog" aria-modal="true" aria-label={c.title}>
      <div className="sm-scroll" ref={scroller}>
        <div className="sm-top">
          <ShopFront key={shop} shop={shop} immersive />
          <button className="sm-back" onClick={onClose} aria-label="Sair da loja">
            <ChevronLeft size={24} />
          </button>
          <span className="sm-coins" aria-label={`${s.coins} lumis`}>
            <Coins value={s.coins} />
          </span>
        </div>
        <div className="sm-body">
          {!kids && !isPremium(s) && <PlusBanner onPlus={onPlus} />}
          {shop === 'vendinha' && <VendinhaBody onTry={openTry} kids={kids} />}
          {/* as coleções temáticas e as casas prontas eram da coleção antiga de móveis: saíram junto com ela */}
          {(shop === 'roupas' || shop === 'casa' || shop === 'comida') && <AisleBody key={shop} kinds={AISLES[shop]} looks={shop === 'roupas'} onTry={openTry} onPlus={onPlus} />}
          {shop === 'baus' && (
            <div className="sm-chests">
              <ChestShopView />
            </div>
          )}
        </div>
      </div>
      <nav className="sm-tabs" aria-label="Lojinhas">
        {ORDER.map((id) => (
          <button key={id} className={`sm-tab ${id === shop ? 'is-on' : ''}`} aria-current={id === shop ? 'page' : undefined} onClick={() => onShop(id)}>
            <span className="sm-tab-ico" style={{ background: SHOP_COLORS[id].tile }}>
              <ShopIcon id={id} size={24} c="#FFFFFF" />
            </span>
            <span>{SHOP_COLORS[id].label}</span>
            {id === 'baus' && pending > 0 && <span className="sm-tab-badge">{pending}</span>}
          </button>
        ))}
      </nav>
      <TryOn item={tryOn?.item ?? null} list={tryOn?.list ?? []} onPick={(it) => setTryOn((t) => (t ? { ...t, item: it } : t))} onClose={() => setTryOn(null)} onPlus={onPlus} onGift={onGift} />
    </div>,
    document.body,
  );
}

function PlusBanner({ onPlus }: { onPlus: () => void }) {
  const s = useApp();
  return (
    <button className="sm-plus" onClick={onPlus}>
      <span className="min-w-0 text-left">
        <b>Virar Plus</b>
        <small>{PLUS_COUNTS.items} itens lindos só para o {s.pet.name || 'Lumbi'}</small>
      </span>
      <span className="sm-plus-art" aria-hidden="true">
        <Hamster growth={1} fur={s.pet.fur} outfit={{ chapeu: 'coroa-rei', oculos: null, roupa: null, acessorio: null, efeito: null }} size={74} idle={false} mood="animado" />
      </span>
      <span className="sm-plus-go" aria-hidden="true">
        <ChevronRight size={18} />
      </span>
    </button>
  );
}

function Title({ children, side }: { children: React.ReactNode; side?: React.ReactNode }) {
  return (
    <div className="sm-title">
      <h2>{children}</h2>
      {side}
    </div>
  );
}

/** Quadradinho de um item: só o desenho e o preço. */
function ShopTile({ item, onTry, colors }: { item: Item; onTry: (item: Item, list?: Item[]) => void; colors?: Item[] }) {
  const s = useApp();
  const res = canBuy(s, item.id);
  const wished = s.wishlist.includes(item.id);
  const wear = WEARABLE_KINDS.includes(item.kind);
  const count = item.kind === 'comida' ? s.inventory[item.id] ?? 0 : 0;
  const label = res === 'ja-tem' ? 'já é seu' : res === 'plus' ? 'só no Plus' : res === 'nivel' ? `libera no nível ${item.level}` : `${item.price} lumis`;
  return (
    <li>
      <button className={`sm-tile ${res === 'ja-tem' ? 'is-owned' : ''} ${res === 'sem-sementes' ? 'is-short' : ''}`} onClick={() => onTry(item)} aria-label={`${item.name}, ${label}`}>
        {item.plus && (
          <span className="sm-badge sm-badge-plus" aria-hidden="true">
            <Crown size={11} />
          </span>
        )}
        {wished && (
          <span className="sm-badge sm-badge-wish" aria-hidden="true">
            <Heart size={11} />
          </span>
        )}
        {count > 0 && <span className="sm-badge sm-badge-count" aria-hidden="true">x{count}</span>}
        {colors && colors.length > 1 && (
          <span className="sm-dots" aria-hidden="true">
            {colors.slice(0, 6).map((c) => (
              <i key={c.id} style={{ background: c.c1 === '#FFFFFF' && c.c2 ? c.c2 : c.c1 }} />
            ))}
          </span>
        )}
        <span className={`sm-art ${wear && hasNovaThumb(item.id) ? 'is-thumb' : item.kind === 'chapeu' || item.kind === 'oculos' ? 'is-head' : item.kind === 'roupa' ? 'is-body' : ''}`} aria-hidden="true">
          {wear && hasNovaThumb(item.id) ? (
            <span className="sm-thumb">
              <NovaThumb id={item.id} />
            </span>
          ) : wear ? (
            <StillPet fur={s.pet.fur} outfit={{ chapeu: null, oculos: null, roupa: null, acessorio: null, efeito: null, [item.kind]: item.id }} size={86} />
          ) : (
            <ItemIcon item={item} size={item.svg ? 44 : 36} />
          )}
        </span>
        <span className="sm-price" aria-hidden="true">
          {res === 'ja-tem' ? (
            <Check size={16} strokeWidth={3} />
          ) : res === 'nivel' ? (
            <>
              <Lock size={12} /> Nv {item.level}
            </>
          ) : (
            <>
              <Seed /> {item.price}
            </>
          )}
        </span>
      </button>
    </li>
  );
}

function TileGrid({ items, onTry, group }: { items: Item[]; onTry: (item: Item, list?: Item[]) => void; group?: boolean }) {
  if (group) {
    // roupas: um quadradinho por modelo; tocar abre a escolha de cor com todas as cores dele
    return (
      <ul className="sm-grid">
        {oneOfEach(items).map(({ item, colors }) => (
          <ShopTile key={item.id} item={item} colors={variantsOf(item)} onTry={(it) => onTry(it, colors.length > 1 ? variantsOf(it) : [it])} />
        ))}
      </ul>
    );
  }
  return (
    <ul className="sm-grid">
      {items.map((item) => (
        <ShopTile key={item.id} item={item} onTry={(it) => onTry(it, items)} />
      ))}
    </ul>
  );
}

/** Ordem da prateleira: o que dá para comprar primeiro, depois Plus e o que já é seu. */
function shelf(items: Item[], s: ReturnType<typeof useApp>) {
  const rank = (i: Item) => ({ ok: 0, 'sem-sementes': 1, nivel: 2, plus: 3, 'ja-tem': 4 })[canBuy(s, i.id) as string] ?? 2;
  return [...items].sort((a, b) => rank(a) - rank(b) || a.price - b.price);
}

function VendinhaBody({ onTry, kids }: { onTry: (item: Item, list?: Item[]) => void; kids: boolean }) {
  const s = useApp();
  const today = todayKey();
  const daily = dailyCollection(today).filter((i) => !kids || !i.plus);
  const giftReady = s.lastGift !== today;
  const season = currentSeason();
  const wishes = forSale().filter((i) => s.wishlist.includes(i.id));
  const [allPlus, setAllPlus] = useState(false);
  const now = new Date();
  const mins = 24 * 60 - (now.getHours() * 60 + now.getMinutes());
  return (
    <>
      <Title side={<span className="sm-chip">Renova em {Math.floor(mins / 60)}h{String(mins % 60).padStart(2, '0')}</span>}>Coleção do dia</Title>
      <TileGrid items={daily} onTry={onTry} />
      <button
        className={`sm-gift ${giftReady ? '' : 'is-done'}`}
        disabled={!giftReady}
        onClick={() => {
          const g = claimDailyGift();
          if (g) toast(g.food ? `Presente: ${itemById(g.food)?.name}!` : `Presente: +${g.coins} lumis!`);
        }}
      >
        <Glyph e="🎁" size={40} />
        <span className="min-w-0 text-left">
          <b>{giftReady ? 'Presente do dia' : 'Presente aberto'}</b>
          <small>{giftReady ? 'Toque para abrir' : 'Volte amanhã'}</small>
        </span>
      </button>
      {season && forSale().some((i) => i.season === season) && (
        <p className="sm-note">
          <Glyph e="✨" size={18} className="gi" /> {SEASONS[season].label}: itens especiais {SEASONS[season].until}
        </p>
      )}
      {!kids && (
        <>
          <PlusShowcase onTry={onTry} onAll={() => setAllPlus(!allPlus)} />
          {allPlus && <TileGrid items={shelf(forSale().filter((i) => i.plus), s)} onTry={onTry} />}
        </>
      )}
      {wishes.length > 0 && (
        <>
          <Title>
            <Heart size={18} className="inline" /> Desejos
          </Title>
          <TileGrid items={wishes} onTry={onTry} />
        </>
      )}
    </>
  );
}

function AisleBody({ kinds, looks, onTry, onPlus }: { kinds: ItemKind[]; looks?: boolean; onTry: (item: Item, list?: Item[]) => void; onPlus: () => void }) {
  const s = useApp();
  const kids = s.profile.ageGroup === 'ate12';
  const rooms = kinds.includes('movel');
  const [kind, setKind] = useState<ItemKind | 'looks' | 'identidade' | 'quartos'>(looks ? 'looks' : rooms ? 'quartos' : kinds[0]);
  // Para menores de 13 anos, nada do Plus aparece nas prateleiras.
  const items = useMemo(
    () => (kind === 'looks' || kind === 'quartos' ? [] : shelf(forSale().filter((i) => (kind === 'identidade' ? i.tag === 'identidade' : i.kind === kind) && !(kids && i.plus)), s)),
    [kind, s, kids],
  );
  // Roupas: a prateleira "Sou assim" junta os itens de identidade (bandeiras, cordões, bomba de insulina, cadeira de rodas…).
  const wear = kinds.includes('acessorio');
  const chips: (ItemKind | 'looks' | 'identidade' | 'quartos')[] = [...(looks ? (['looks'] as const) : []), ...(rooms ? (['quartos'] as const) : []), ...kinds, ...(wear ? (['identidade'] as const) : [])];
  return (
    <>
      {chips.length > 1 && (
        <div className="sm-chips" role="tablist" aria-label="Prateleiras">
          {chips.map((k) => (
            <button key={k} role="tab" aria-selected={kind === k} className={`sm-chip-btn ${kind === k ? 'is-on' : ''}`} onClick={() => setKind(k)}>
              {k === 'looks' ? 'Looks' : k === 'quartos' ? 'Quartos' : k === 'identidade' ? 'Sou assim' : KIND_LABEL[k]}
            </button>
          ))}
        </div>
      )}
      {kind === 'looks' ? <LookTiles onPlus={onPlus} /> : kind === 'quartos' ? <RoomSets /> : <TileGrid items={items} onTry={onTry} group={wear} />}
    </>
  );
}

/** Quartos prontos da coleção nova: parede, piso e móveis já arrumados (compra tudo com desconto e monta na casa). */
const ROOM_SETS = STYLES.filter((st) => !st.outfit && st.items.every((it) => /^[nc]-/.test(it.itemId)));
function RoomSets() {
  const s = useApp();
  const kids = s.profile.ageGroup === 'ate12';
  const now = currentSet(s);
  return (
    <ul className="rs-list">
      {ROOM_SETS.filter((st) => !(kids && st.plus)).map((st) => {
        const price = stylePrice(st, (id) => owned(s, id));
        const locked = !!st.plus && !isPremium(s);
        const mine = price === 0;
        const on = now === st.id;
        return (
          <li key={st.id} className="rs-card" style={{ ['--rs-tone' as string]: st.tone ?? '#FBEFE3' }}>
            <RoomPreview st={st} />
            <div className="rs-foot">
              <span className="min-w-0">
                <b>{st.name}</b>
                <small>{st.items.length} peças, parede e piso</small>
              </span>
              {on ? (
                <span className="rs-btn is-on">
                  <Check size={16} strokeWidth={3} /> Na casa
                </span>
              ) : mine ? (
                <button className="rs-btn" onClick={() => applySet(st.id) && (play('colocar'), toast(`${st.name} montado!`))}>
                  Montar
                </button>
              ) : (
                <button
                  className="rs-btn"
                  disabled={locked || s.coins < price}
                  onClick={() => {
                    const r = buyStyle(st.id);
                    if (r === 'ok') play('compra');
                    toast(r === 'ok' ? `${st.name} montado na casa!` : r === 'sem-sementes' ? 'Faltam lumis para esse quarto.' : 'Esse quarto é do Lumbi+.');
                  }}
                >
                  {locked ? <Lock size={14} /> : <Seed size={18} />} {price}
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
/** A miniatura do quarto: a mesma casa do Início (larga), encolhida para caber no cartão. */
function RoomPreview({ st }: { st: (typeof STYLES)[number] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.6);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setK(el.clientWidth / 565);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const house = useMemo(() => ({ wallpaper: st.wallpaper, floor: st.floor, items: st.items.map((it, i) => ({ uid: `${st.id}${i}`, itemId: it.itemId, x: it.x, y: it.y, z: i + 1 })) }), [st]);
  return (
    <div ref={ref} className="rs-art" style={{ height: 330 * k }} aria-hidden="true">
      <div style={{ width: 565, transform: `scale(${k})`, transformOrigin: '0 0' }}>
        <Room house={house} period="tarde" height={330} wide={1.45} />
      </div>
    </div>
  );
}

/** Looks prontos: o Lumbi vestido e o preço do conjunto (o nome do look aparece para leitores de tela). */
export function LookTiles({ onPlus }: { onPlus: () => void }) {
  const s = useApp();
  const kids = s.profile.ageGroup === 'ate12';
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
    {open && <LookFit lookId={open} onClose={() => setOpen(null)} onPlus={onPlus} />}
    <ul className="sm-looks">
      {LOOKS.filter((look) => !(kids && lookPrice(s, look.id).plus) && !look.items.some(retired)).map((look) => {
        const lp = lookPrice(s, look.id);
        const items = look.items.map((id) => itemById(id)!).filter(Boolean);
        const outfit = { ...s.pet.outfit };
        for (const it of items) outfit[it.kind as WearSlot] = it.id;
        const all = lp.missing.length === 0;
        const locked = lp.plus && !isPremium(s);
        return (
          <li key={look.id}>
            <button className="sm-look" onClick={() => (play('vestir'), setOpen(look.id))} aria-label={`Look ${look.name}: ${all ? 'vestir' : locked ? 'só no Plus' : `${lp.price} lumis`}`}>
              {lp.plus && (
                <span className="sm-badge sm-badge-plus" aria-hidden="true">
                  <Crown size={11} />
                </span>
              )}
              <span className="sm-art" aria-hidden="true">
                <StillPet fur={s.pet.fur} outfit={outfit} size={118} />
              </span>
              <span className="sm-price" aria-hidden="true">
                {all ? (
                  'Vestir'
                ) : locked ? (
                  <>
                    <Lock size={12} /> Plus
                  </>
                ) : (
                  <>
                    <Seed /> {lp.price} <small>−20%</small>
                  </>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
    </>
  );
}

/** Provador do look: tocar num look abre o Lumbi vestido com ele, o preço e o botão (nada é comprado sem querer). */
function LookFit({ lookId, onClose, onPlus }: { lookId: string; onClose: () => void; onPlus: () => void }) {
  const s = useApp();
  const look = LOOKS.find((l) => l.id === lookId);
  if (!look) return null;
  const lp = lookPrice(s, look.id);
  const items = look.items.map((id) => itemById(id)!).filter(Boolean);
  const outfit = { chapeu: null, oculos: null, roupa: null, acessorio: null, efeito: null } as Outfit;
  for (const it of items) outfit[it.kind as WearSlot] = it.id;
  const all = lp.missing.length === 0;
  const locked = lp.plus && !isPremium(s);
  const kids = s.profile.ageGroup === 'ate12';
  const act = () => {
    if (all) return items.forEach((i) => wearItem(i.id)), toast(`Look ${look.name} vestido!`), onClose();
    if (locked) return kids ? undefined : onPlus();
    if (lp.level > levelOf(s.xp)) return toast(`Esse look libera no nível ${lp.level}`);
    if (buyLook(look.id) === 'ok') return toast(`Look ${look.name} é seu!`), onClose();
    toast(`Faltam ${lp.price - s.coins} lumis`);
  };
  return (
    <div className="fitting" role="dialog" aria-modal="true" aria-label={`Look ${look.name}`}>
      <div className="fit-top">
        <button className="sm-back !static" onClick={onClose} aria-label="Voltar">
          <ChevronLeft size={24} />
        </button>
      </div>
      <div className="fit-stage">
        <div className="fit-pet">
          <span className="fit-float">
            <StillPet fur={s.pet.fur} outfit={outfit} mood="feliz" size={250} label={`${s.pet.name} com o look ${look.name}`} />
          </span>
        </div>
      </div>
      <div className="fit-info">
        <p className="fit-name">{look.name}</p>
        <button className="fit-btn" onClick={act} disabled={!all && !locked && s.coins < lp.price}>
          {all ? 'Vestir o look' : locked ? <><Crown size={16} /> {kids ? 'Exclusivo do Lumbi+' : 'Liberar com o Plus'}</> : <><Seed size={16} /> {lp.price}</>}
        </button>
        {!all && !locked && s.coins < lp.price && <p className="fit-note">Faltam {lp.price - s.coins} lumis</p>}
      </div>
    </div>
  );
}

/** Provador: o Lumbi com a roupa de agora + a peça escolhida, antes de comprar. */
/** Provador no estilo jogo: o Lumbi grandão no meio (ou a peça dentro da sua casa), nome e preço,
 *  e um carrossel com as peças da prateleira para ir trocando. */
export function TryOn({ item, list, onPick, onClose, onPlus, onGift }: { item: Item | null; list: Item[]; onPick: (item: Item) => void; onClose: () => void; onPlus: () => void; onGift?: (itemId: string) => void }) {
  const s = useApp();
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    strip.current?.querySelector('.fit-pick.is-on')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [item]);
  if (!item) return null;
  // Móvel: abre a casa com a peça para arrastar até o lugar, escolher a cor e comprar.
  if (['movel', 'decor', 'brinquedo'].includes(item.kind) && !['pisca', 'bandeirinhas'].includes(item.id)) return <PlaceFurniture item={item} onPick={onPick} onClose={onClose} onPlus={onPlus} />;
  const res = canBuy(s, item.id);
  const wear = WEARABLE_KINDS.includes(item.kind);
  if (wear) return <ColorRoom item={item} list={list.length > 1 ? list : variantsOf(item)} onPick={onPick} onClose={onClose} onPlus={onPlus} onGift={onGift} />;
  const outfit = wear ? { ...s.pet.outfit, [item.kind]: item.id } : s.pet.outfit;
  const home = !wear && ['movel', 'decor', 'brinquedo', 'parede', 'piso'].includes(item.kind);
  const preview = home ? previewHouse(s.house, item) : null;
  const kids = s.profile.ageGroup === 'ate12';
  const wished = s.wishlist.includes(item.id);
  return (
    <div className="fitting" role="dialog" aria-modal="true" aria-label={item.name}>
      <div className="fit-top">
        <button className="sm-back !static" onClick={onClose} aria-label="Voltar">
          <ChevronLeft size={24} />
        </button>
        <button className={`fit-wish ${wished ? 'is-on' : ''}`} onClick={() => toggleWish(item.id)} aria-label={wished ? 'Tirar dos desejos' : 'Guardar nos desejos'} aria-pressed={wished}>
          <Heart size={18} />
        </button>
      </div>
      <div className="fit-stage">
        {preview ? (
          <div className="fit-room">
            <Room house={preview} period={periodOf()} height={300}>
              <Hamster fur={s.pet.fur} grams={s.pet.grams} phase={s.pet.phase} outfit={s.pet.outfit} mood="animado" size={120} label={s.pet.name} />
            </Room>
          </div>
        ) : wear ? (
          <div key={item.id} className="fit-pet">
            <span className="fit-float">
              <StillPet fur={s.pet.fur} outfit={outfit as Outfit} mood="feliz" size={250} label={`${s.pet.name} com ${item.name}`} />
            </span>
          </div>
        ) : (
          <div key={item.id} className="fit-pet">
            <ItemIcon item={item} size={110} />
          </div>
        )}
      </div>
      <div className="fit-info">
        {item.plus && (
          <p className="fit-name">
            <Crown size={16} className="inline" /> Lumbi+
          </p>
        )}
        {res === 'ja-tem' ? (
          wear ? (
            <button className="fit-btn" onClick={() => (wearItem(item.id), toast('Vestido!'))}>
              Vestir agora
            </button>
          ) : (
            <span className="fit-btn is-owned">Já é seu</span>
          )
        ) : res === 'plus' ? (
          <button className="fit-btn is-plus" onClick={kids ? undefined : onPlus} disabled={kids}>
            <Crown size={16} /> {kids ? 'Exclusivo do Lumbi+' : 'Liberar com o Plus'}
          </button>
        ) : res === 'nivel' ? (
          <span className="fit-btn is-owned">
            <Lock size={14} /> Libera no nível {item.level}
          </span>
        ) : (
          <button className="fit-btn" disabled={res === 'sem-sementes'} onClick={() => buy(item.id) === 'ok' && toast(wear ? 'Já tá vestindo!' : 'É seu!')}>
            <Seed size={16} /> {item.price}
          </button>
        )}
        {res === 'sem-sementes' && <p className="fit-note">Faltam {item.price - s.coins} lumis</p>}
        {onGift && res !== 'plus' && !kids && (
          <button className="fit-link" onClick={() => (onClose(), onGift(item.id))}>
            <Gift size={14} /> Presentear um amigo
          </button>
        )}
      </div>
      {list.length > 1 && (
        <div className="fit-strip" ref={strip}>
          {list.map((it) => {
            const r = canBuy(s, it.id);
            return (
              <button key={it.id} className={`fit-pick ${it.id === item.id ? 'is-on' : ''}`} onClick={() => (play('vestir'), onPick(it))} aria-label={it.name} data-sound="none">
                <span className={`sm-art ${it.kind === 'chapeu' || it.kind === 'oculos' ? 'is-head' : ''}`}>
                  {WEARABLE_KINDS.includes(it.kind) ? <StillPet fur={s.pet.fur} outfit={{ chapeu: null, oculos: null, roupa: null, acessorio: null, efeito: null, [it.kind]: it.id }} size={70} /> : <ItemIcon item={it} size={30} />}
                </span>
                {r === 'plus' && <span className="fit-pick-tag">PLUS</span>}
                {r === 'ja-tem' && <span className="fit-pick-tag is-own">✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Provador de roupa: o Lumbi vestindo a peça num tapetinho redondo e, embaixo, a folha creme com as cores do
 * mesmo modelo ("escolha a cor que você mais gosta"), o botão de comprar e as miniaturas de cada cor.
 */
function ColorRoom({ item, list, onPick, onClose, onPlus, onGift }: { item: Item; list: Item[]; onPick: (item: Item) => void; onClose: () => void; onPlus: () => void; onGift?: (itemId: string) => void }) {
  const s = useApp();
  const res = canBuy(s, item.id);
  const outfit = { ...s.pet.outfit, [item.kind]: item.id } as Outfit;
  const kids = s.profile.ageGroup === 'ate12';
  const wished = s.wishlist.includes(item.id);
  const wearing = s.pet.outfit[item.kind as WearSlot] === item.id;
  const many = list.length > 1;
  return (
    <div className="fitting fit-cz" role="dialog" aria-modal="true" aria-label={item.name}>
      <div className="cz-stage">
        <div className="fit-top cz-top">
          <button className="sm-back !static" onClick={onClose} aria-label="Voltar">
            <ChevronLeft size={24} />
          </button>
          <span className="cz-right">
            <button className={`fit-wish ${wished ? 'is-on' : ''}`} onClick={() => toggleWish(item.id)} aria-label={wished ? 'Tirar dos desejos' : 'Guardar nos desejos'} aria-pressed={wished}>
              <Heart size={18} />
            </button>
            <Coins value={s.coins} />
          </span>
        </div>
        <div className="cz-floor" aria-hidden="true" />
        <span className="cz-rug" aria-hidden="true" />
        <div key={item.id} className="cz-pet">
          <span className="fit-float">
            <StillPet fur={s.pet.fur} outfit={outfit} mood="feliz" size={176} label={`${s.pet.name} com ${item.name}`} />
          </span>
        </div>
      </div>
      <div className="cz-sheet">
        <p className="cz-title">{many ? 'Escolha a cor que você mais gosta!' : item.name}</p>
        {many && <p className="cz-sub">{item.name}</p>}
        {res === 'ja-tem' ? (
          <button className="cz-buy" disabled={wearing} onClick={() => (wearItem(item.id), toast('Vestido!'))}>
            <Check size={18} strokeWidth={3} /> {wearing ? 'Vestindo' : 'Vestir agora'}
          </button>
        ) : res === 'plus' ? (
          <button className="cz-buy is-plus" onClick={kids ? undefined : onPlus} disabled={kids}>
            <Crown size={18} /> {kids ? 'Exclusivo do Lumbi+' : 'Liberar com o Plus'}
          </button>
        ) : res === 'nivel' ? (
          <span className="cz-buy is-off">
            <Lock size={16} /> Libera no nível {item.level}
          </span>
        ) : (
          <button className="cz-buy" disabled={res === 'sem-sementes'} onClick={() => buy(item.id) === 'ok' && toast('É seu! Já tá vestindo')}>
            <Seed size={22} /> {item.price}
          </button>
        )}
        {res === 'sem-sementes' && <p className="cz-note">Faltam {item.price - s.coins} lumis</p>}
        {many && (
          <div className="cz-grid" role="radiogroup" aria-label="Cores">
            {list.map((it) => {
              const r = canBuy(s, it.id);
              return (
                <button key={it.id} role="radio" aria-checked={it.id === item.id} className={`cz-pick ${it.id === item.id ? 'is-on' : ''}`} onClick={() => (play('vestir'), onPick(it))} aria-label={it.name} data-sound="none">
                  <span className="cz-thumb">
                    {it.base?.startsWith('n-') ? <NovaThumb id={it.id} /> : <StillPet fur={s.pet.fur} outfit={{ chapeu: null, oculos: null, roupa: null, acessorio: null, efeito: null, [it.kind]: it.id }} size={70} />}
                  </span>
                  {r === 'ja-tem' && (
                    <span className="cz-own" aria-hidden="true">
                      <Check size={12} strokeWidth={3.4} />
                    </span>
                  )}
                  {r === 'plus' && <span className="cz-tag">PLUS</span>}
                </button>
              );
            })}
          </div>
        )}
        {onGift && res !== 'plus' && !kids && (
          <button className="cz-link" onClick={() => (onClose(), onGift(item.id))}>
            <Gift size={14} /> Presentear um amigo
          </button>
        )}
      </div>
    </div>
  );
}

/** Seis destaques que mudam todo dia (um deles do Lumbi+, quando houver). */
function dailyCollection(today: string): Item[] {
  const rnd = mulberry32(hashStr(`colecao:${today}`));
  const pool = ITEMS.filter((i) => !i.souvenir && !i.chestOnly && i.price > 0 && inSeason(i) && i.kind !== 'comida' && i.kind !== 'parede' && i.kind !== 'piso');
  const free = pool.filter((i) => !i.plus).sort(() => rnd() - 0.5);
  const plus = pool.filter((i) => i.plus).sort(() => rnd() - 0.5);
  return [...free.slice(0, plus.length ? 5 : 6), ...plus.slice(0, 1)];
}

/** A casa da pessoa com a peça escolhida (parede e piso trocam; móvel entra num cantinho livre). */
function previewHouse(house: House, item: Item): House {
  if (item.kind === 'parede') return { ...house, wallpaper: item.id };
  if (item.kind === 'piso') return { ...house, floor: item.id };
  const place = KIT_PLACE[item.svg ?? ''] ?? PAINT_PLACE[item.id];
  const spot = place === 'parede' ? { x: 50, y: 30 } : place === 'tapete' ? { x: 50, y: 95 } : { x: 74, y: 82 };
  return { ...house, items: [...house.items, { uid: 'provador', itemId: item.id, ...spot, z: 999 }] };
}

/** Vitrine do Plus: 8 peças que mudam todo dia, para provar no Lumbi (ou ver na casa) de graça. */
export function PlusShowcase({ onTry, onAll }: { onTry: (item: Item, list?: Item[]) => void; onAll: () => void }) {
  const s = useApp();
  const today = todayKey();
  const premium = isPremium(s);
  const picks = useMemo(() => {
    const rnd = mulberry32(hashStr(`plus:${today}`));
    // Só as peças desenhadas mais caprichadas: roupas com desenho no Lumbi e móveis do kit novo.
    const pool = ITEMS.filter((i) => i.plus && !i.souvenir && i.price > 0 && inSeason(i)).sort(() => rnd() - 0.5);
    const wear = pool.filter((i) => WEARABLE_KINDS.includes(i.kind) && i.kind !== 'efeito' && i.base).slice(0, 5);
    const home = pool.filter((i) => i.svg?.startsWith('k-')).slice(0, 3);
    return [wear[0], home[0], wear[1], wear[2], home[1], wear[3], home[2], wear[4]].filter(Boolean);
  }, [today]);
  return (
    <section className="plus-showcase" aria-label="Vitrine do Lumbi+">
      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="flex items-center gap-1 text-[12px] font-black uppercase tracking-wide text-[#9A6A00]">
            <Crown size={13} /> {premium ? 'Exclusivos do seu Plus' : 'Vitrine do Lumbi+'}
          </p>
          <p className="font-display text-[19px] font-bold leading-tight">{premium ? 'Peças especiais para você' : `Prove no ${s.pet.name}, é de graça`}</p>
        </div>
        <button className="shrink-0 text-[13px] font-extrabold underline underline-offset-2" onClick={onAll}>
          Ver tudo
        </button>
      </div>
      <ul className="plus-row">
        {picks.map((item) => {
          const wear = WEARABLE_KINDS.includes(item.kind);
          return (
            <li key={item.id}>
              <button className="plus-tile" onClick={() => onTry(item)} aria-label={`${wear ? 'Provar' : 'Ver na casa'}: ${item.name}`}>
                <span className="plus-tile-art">
                  {wear ? (
                    <StillPet fur={s.pet.fur} outfit={{ chapeu: null, oculos: null, roupa: null, acessorio: null, efeito: null, [item.kind]: item.id }} size={92} label={item.name} />
                  ) : (
                    <ItemIcon item={item} size={44} />
                  )}
                </span>
                <span className="plus-tile-cta">{wear ? 'Provar' : 'Ver na casa'}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

