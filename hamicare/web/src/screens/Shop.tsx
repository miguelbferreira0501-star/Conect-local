// As lojinhas de roupas e de móveis: cada uma é uma página só, com o Lumbi vendedor no alto, fundo marrom e quadradinhos
// só com o desenho e o preço (o nome aparece ao tocar). Elas mudam inteiras à meia-noite (lib/vitrine.ts); os baús abrem por cima.
import { PieceArt, StillPet } from '../components/StillPet';
import type { Outfit } from '../types';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronLeft, ChevronRight, Clock, Crown, Gift, Heart, Lock, RefreshCw } from 'lucide-react';
import { Hamster } from '../components/Hamster';
import { Room } from '../components/Room';
import { RoomPreview } from '../components/RoomPreview';
import { ItemIcon } from '../components/ItemIcon';
import { PlaceFurniture } from '../components/PlaceFurniture';
import { Glyph } from '../components/art';
import { Coins, Seed, toast } from '../components/ui';
import { SHOP_COLORS, SHOPS, ShopFront, ShopIcon } from '../components/ShopFront';
import { PLUS_COUNTS } from '../components/PlusCard';
import { lugarLivre } from '../data/vaga';
import { WEARABLE_KINDS, stylePrice, type Item, type StyleSet } from '../data/items';
import { periodOf } from '../data/lines';
import { comPeca } from '../components/novo/atelier';
import { forSale, sempre, somaDia, vitrine, viuLoja, type LojaId } from '../lib/vitrine';
import { applySet, buyStyle, currentSet, owned, spinShop, spinsToday } from '../lib/store';
import { SPIN_MAX, spinPrice } from '../shared/game';
import { buy, canBuy, claimDailyGift, isPremium, todayKey, toggleWish, useApp, wear as wearItem } from '../lib/store';
import { play } from '../lib/sound';
import { ChestShopView } from './Chests';
import type { House, WearSlot } from '../types';

function PlusBanner({ onPlus }: { onPlus: () => void }) {
  const s = useApp();
  return (
    <button className="sm-plus" onClick={onPlus}>
      <span className="min-w-0 text-left">
        <b>Virar Plus</b>
        <small>{PLUS_COUNTS.items} itens lindos só para o {s.pet.name || 'Lumbi'}</small>
      </span>
      <span className="sm-plus-art" aria-hidden="true">
        <Hamster idle={false} growth={1} fur={s.pet.fur} outfit={{ chapeu: 'cartola', oculos: null, roupa: null, acessorio: null, efeito: null }} size={74} mood="feliz" />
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

/** Quadradinho de um item: só o desenho e o preço (ou a etiqueta do Plus). */
function ShopTile({ item, onTry }: { item: Item; onTry: (item: Item) => void }) {
  const s = useApp();
  const res = canBuy(s, item.id);
  const wished = s.wishlist.includes(item.id);
  const wear = WEARABLE_KINDS.includes(item.kind);
  const label = res === 'ja-tem' ? 'já é seu' : res === 'plus' ? 'só no Plus' : res === 'nivel' ? `libera no nível ${item.level}` : `${item.price} lumis`;
  return (
    <li>
      <button className={`sm-tile ${item.plus ? 'is-plus' : ''} ${res === 'ja-tem' ? 'is-owned' : ''} ${res === 'sem-sementes' ? 'is-short' : ''}`} onClick={() => onTry(item)} aria-label={`${item.name}, ${label}`}>
        {wished && (
          <span className="sm-badge sm-badge-wish" aria-hidden="true">
            <Heart size={11} />
          </span>
        )}
        <span className={`sm-art ${wear ? 'is-piece' : ''}`} aria-hidden="true">
          {wear ? <PieceArt fur={s.pet.fur} kind={item.kind} id={item.id} size={78} /> : <ItemIcon item={item} size={item.svg ? 44 : 36} />}
        </span>
        <span className={`sm-price ${res === 'plus' ? 'is-plus' : ''}`} aria-hidden="true">
          {res === 'ja-tem' ? (
            <Check size={16} strokeWidth={3} />
          ) : res === 'plus' ? (
            <>
              <Lock size={11} strokeWidth={3} /> PLUS
            </>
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

function TileGrid({ items, onTry, mini }: { items: Item[]; onTry: (item: Item) => void; mini?: boolean }) {
  return (
    <ul className={`sm-grid ${mini ? 'is-mini' : ''}`}>
      {items.map((item) => (
        <ShopTile key={item.id} item={item} onTry={onTry} />
      ))}
    </ul>
  );
}

/** Quanto falta para a meia-noite; confere sozinho e troca a loja quando o dia vira. */
function useRenova() {
  const [, tique] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => tique((n) => n + 1), 30_000);
    return () => window.clearInterval(t);
  }, []);
  const now = new Date();
  const mins = 24 * 60 - (now.getHours() * 60 + now.getMinutes());
  return `${Math.floor(mins / 60)}h${String(mins % 60).padStart(2, '0')}`;
}

/** Uma lojinha (roupas ou móveis): uma página só, que muda inteira todo dia. Primeiro o que há de mais bonito no Plus, depois o que se compra com lumis. */
export function Lojinha({ loja, onTroca, onPlus, onGift }: { loja: LojaId; onTroca: () => void; onPlus: () => void; onGift: (itemId: string) => void }) {
  const s = useApp();
  const casa = loja === 'casa';
  const kids = s.profile.ageGroup === 'ate12';
  const today = todayKey();
  const falta = useRenova();
  const spins = spinsToday(s);
  const hoje = useMemo(() => vitrine(today, spins, kids), [today, spins, kids]);
  const amanha = useMemo(() => {
    const v = vitrine(somaDia(today, 1), 0, kids);
    const { plus: a, novos: b, casaPlus: c, casa: d } = v;
    // nos móveis, só peças com um contorno que dá para adivinhar (tapete e parede viram uma mancha)
    return (casa ? [c[0], d[0], c[2] ?? d[2], d[3]] : [a[0], b[1], a[3] ?? b[0], b[5]]).filter(Boolean);
  }, [today, kids, casa]);
  const fixos = useMemo(() => {
    const f = sempre();
    return { basicos: f.basicos.filter((i) => WEARABLE_KINDS.includes(i.kind) !== casa), souAssim: f.souAssim.filter((i) => WEARABLE_KINDS.includes(i.kind) !== casa) };
  }, [today, casa]);
  const [tryOn, setTryOn] = useState<Item | null>(null);
  const [baus, setBaus] = useState(false);
  const [rolling, setRolling] = useState(false);
  const cost = spinPrice(spins);
  const pending = s.game.pendingChests.length;
  const giftReady = s.lastGift !== today;
  const wishes = forSale().filter((i) => s.wishlist.includes(i.id) && !(kids && i.plus) && WEARABLE_KINDS.includes(i.kind) !== casa);
  useEffect(() => viuLoja(today, loja), [today, loja]);
  const spin = () => {
    if (rolling) return;
    if (spins >= SPIN_MAX) return toast('A vitrine já girou bastante hoje. Amanhã tem mais!');
    if (s.coins < cost) return toast(`Faltam lumis: este giro custa ${cost}.`);
    setRolling(true);
    play('magia');
    window.setTimeout(() => {
      if (spinShop() === 'ok') play('pronto');
      setRolling(false);
    }, 650);
  };
  return (
    <div className="shop-mode sm-vendinha is-aba" style={{ ['--tile' as string]: SHOP_COLORS[loja].tile, ['--tile-edge' as string]: SHOP_COLORS[loja].edge, ['--awning' as string]: SHOPS[loja].awning }}>
      <h1 className="sr-only">{casa ? 'Loja de móveis' : 'Loja de roupas'}</h1>
      <div className="sm-top">
        <ShopFront shop={loja} />
        <span className="sm-coins" aria-label={`${s.coins} lumis`}>
          <Coins value={s.coins} />
        </span>
      </div>
      <div className="sm-body">
        <div key={spins} className={`sm-roll ${rolling ? 'is-out' : ''}`}>
          {!kids && (
            <>
              <Title side={<Renova falta={falta} />}>Só no Lumbi+</Title>
              <TileGrid items={casa ? hoje.casaPlus : hoje.plus} onTry={setTryOn} />
              {!isPremium(s) && <PlusBanner onPlus={onPlus} />}
            </>
          )}
          <Title side={kids ? <Renova falta={falta} /> : undefined}>Chegou hoje</Title>
          <TileGrid items={casa ? hoje.casa : hoje.novos} onTry={setTryOn} />
          {casa && hoje.quartos.length > 0 && (
            <>
              <Title>Quarto pronto</Title>
              <ul className="rs-list sm-room-day">
                {hoje.quartos.map((st) => (
                  <RoomSetCard key={st.id} st={st} onPlus={onPlus} />
                ))}
              </ul>
            </>
          )}
        </div>
        <section className="sm-amanha" aria-label="Amanhã a loja muda">
          <span className="sm-amanha-txt">
            <b>Amanhã tem mais</b>
            <small>A loja muda inteira à meia-noite</small>
          </span>
          <ul aria-hidden="true">
            {amanha.map((it) => (
              <li key={it.id}>
                {casa ? <ItemIcon item={it} size={36} /> : <PieceArt fur={s.pet.fur} kind={it.kind} id={it.id} size={52} />}
                <i>?</i>
              </li>
            ))}
          </ul>
        </section>
        <button className={`sm-spin ${rolling ? 'is-rolling' : ''}`} onClick={spin} disabled={spins >= SPIN_MAX} aria-label={cost ? `Girar a vitrine por ${cost} lumis` : 'Girar a vitrine de graça'}>
          <span className="sm-spin-wheel" aria-hidden="true">
            <RefreshCw size={22} strokeWidth={2.6} />
          </span>
          <span className="min-w-0 flex-1 text-left">
            <b>Girar a vitrine</b>
            <small>{spins >= SPIN_MAX ? 'Volte amanhã para girar de novo' : 'Troca tudo de hoje por outras peças'}</small>
          </span>
          <span className={`sm-spin-cost ${cost ? '' : 'is-free'}`}>{spins >= SPIN_MAX ? '—' : cost ? <><Seed size={17} /> {cost}</> : 'Grátis'}</span>
        </button>
        <div className="sm-dupla">
          <button
            className={`sm-gift ${giftReady ? '' : 'is-done'}`}
            disabled={!giftReady}
            onClick={() => {
              const g = claimDailyGift();
              if (g) toast(`Presente: +${g.coins} lumis!`);
            }}
          >
            <Glyph e="🎁" size={34} />
            <span className="min-w-0 text-left">
              <b>{giftReady ? 'Presente' : 'Aberto'}</b>
              <small>{giftReady ? 'Toque para abrir' : 'Volte amanhã'}</small>
            </span>
          </button>
          <button className="sm-gift" onClick={() => (play('abrir'), setBaus(true))} data-sound="none">
            <span className="sm-bau-ico" aria-hidden="true">
              <ShopIcon id="baus" size={26} c="#FFFFFF" />
            </span>
            <span className="min-w-0 text-left">
              <b>Baús</b>
              <small>{pending ? `${pending} para abrir` : 'Com surpresas'}</small>
            </span>
          </button>
        </div>
        {wishes.length > 0 && (
          <>
            <Title>
              <Heart size={18} className="inline" /> Desejos
            </Title>
            <TileGrid items={wishes} onTry={setTryOn} />
          </>
        )}
        {!casa && (
          <>
            <Title side={<span className="sm-chip">Não sai da loja</span>}>Todo dia tem</Title>
            <TileGrid mini items={fixos.basicos} onTry={setTryOn} />
          </>
        )}
        {fixos.souAssim.length > 0 && (
          <>
            <Title>Sou assim</Title>
            <TileGrid mini items={fixos.souAssim} onTry={setTryOn} />
          </>
        )}
        <button className="sm-gift sm-troca" onClick={onTroca}>
          <span className="sm-bau-ico" aria-hidden="true" style={{ background: SHOP_COLORS[casa ? 'roupas' : 'casa'].tile }}>
            <ShopIcon id={casa ? 'roupas' : 'casa'} size={26} c="#FFFFFF" />
          </span>
          <span className="min-w-0 flex-1 text-left">
            <b>{casa ? 'Loja de roupas' : 'Loja de móveis'}</b>
            <small>Dar uma passadinha lá também</small>
          </span>
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>
      {baus && <Baus onClose={() => setBaus(false)} />}
      <TryOn item={tryOn} list={tryOn ? [tryOn] : []} onPick={setTryOn} onClose={() => setTryOn(null)} onPlus={onPlus} onGift={onGift} />
    </div>
  );
}

const Renova = ({ falta }: { falta: string }) => (
  <span className="sm-chip sm-renova">
    <Clock size={13} strokeWidth={2.8} aria-hidden="true" /> Muda em {falta}
  </span>
);

/** Os baús, em tela cheia, com o Lumbi marujo. */
function Baus({ onClose }: { onClose: () => void }) {
  const s = useApp();
  const c = SHOP_COLORS.baus;
  // Enquanto está aberta, a página de trás não rola.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  return createPortal(
    <div className="shop-mode sm-baus" style={{ ['--tile' as string]: c.tile, ['--tile-edge' as string]: c.edge, ['--awning' as string]: SHOPS.baus.awning }} role="dialog" aria-modal="true" aria-label={c.title}>
      <div className="sm-scroll">
        <div className="sm-top">
          <ShopFront shop="baus" />
          <button className="sm-back" onClick={onClose} aria-label="Voltar para a lojinha">
            <ChevronLeft size={24} />
          </button>
          <span className="sm-coins" aria-label={`${s.coins} lumis`}>
            <Coins value={s.coins} />
          </span>
        </div>
        <div className="sm-body">
          <div className="sm-chests">
            <ChestShopView />
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Um quarto completo à venda: a cena desenhada, o nome e o botão (montar, comprar ou Plus). */
function RoomSetCard({ st, onPlus }: { st: StyleSet; onPlus: () => void }) {
  const s = useApp();
  const price = stylePrice(st, (id) => owned(s, id));
  const locked = !!st.plus && !isPremium(s);
  const mine = price === 0;
  const on = currentSet(s) === st.id;
  return (
    <li className={`rs-card ${st.plus ? 'is-plus' : ''}`} style={{ ['--rs-tone' as string]: st.tone ?? '#FBEFE3' }}>
      <RoomPreview st={st} />
      {st.plus && (
        <span className="rs-plus">
          <Crown size={13} /> Lumbi+
        </span>
      )}
      <div className="rs-foot">
        <span className="min-w-0">
          <b>{st.name}</b>
          <small>
            {st.items.length} peças, parede e piso{st.outfit ? ' + roupinha' : ''}
          </small>
        </span>
        {on ? (
          <span className="rs-ok" role="img" aria-label="Já está na sua casa">
            <Check size={24} strokeWidth={3.4} aria-hidden="true" />
          </span>
        ) : mine ? (
          <button className="rs-btn" onClick={() => applySet(st.id) && (play('colocar'), toast(`${st.name} montado!`))}>
            Montar
          </button>
        ) : locked ? (
          <button className="rs-btn is-plus" onClick={onPlus}>
            <Crown size={15} /> Plus
          </button>
        ) : (
          <button
            className="rs-btn"
            disabled={s.coins < price}
            onClick={() => {
              const r = buyStyle(st.id);
              if (r === 'ok') play('compra');
              toast(r === 'ok' ? `${st.name} montado na casa!` : r === 'sem-sementes' ? 'Faltam lumis para esse quarto.' : 'Esse quarto é do Lumbi+.');
            }}
          >
            <Seed size={18} /> {price}
          </button>
        )}
      </div>
    </li>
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
  // Ateliê: a roupa no Lumbi e, embaixo, o botão de comprar
  if (wear) return <Provador item={item} onClose={onClose} onPlus={onPlus} onGift={onGift} />;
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
              <Hamster idle={false} fur={s.pet.fur} grams={s.pet.grams} phase={s.pet.phase} outfit={s.pet.outfit} mood="feliz" size={120} label={s.pet.name} />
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
                <span className={`sm-art ${WEARABLE_KINDS.includes(it.kind) ? 'is-piece' : ''}`}>
                  {WEARABLE_KINDS.includes(it.kind) ? <PieceArt fur={s.pet.fur} kind={it.kind} id={it.id} size={54} /> : <ItemIcon item={it} size={30} />}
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

/** O provador do Ateliê: cortina, espelhinho de luz em arco e um palquinho redondo, tudo liso e parado. */
function PalcoAtelie() {
  return (
    <svg className="cz-palco" viewBox="0 0 390 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect width="390" height="360" fill="#BFE3FB" />
      <rect y="292" width="390" height="68" fill="#8CC6F0" />
      <path d="M72 300 V176 a123 123 0 0 1 246 0 V300 Z" fill="#E4F4FF" />
      <path d="M88 300 V178 a107 107 0 0 1 214 0 V300 Z" fill="#F7FCFF" />
      {Array.from({ length: 11 }, (_, i) => {
        const a = Math.PI + (i / 10) * Math.PI;
        return <circle key={i} cx={195 + Math.cos(a) * 115} cy={178 + Math.sin(a) * 115} r="5" fill="#FFE08A" />;
      })}
      {[-1, 1].map((s) => (
        <g key={s} transform={s > 0 ? 'translate(390 0) scale(-1 1)' : undefined}>
          <path d="M0 0 H92 C88 70 62 116 22 138 C34 200 34 260 26 316 H0 Z" fill="#F58FAE" />
          <path d="M0 0 H24 C24 70 20 110 10 134 C16 200 14 260 10 316 H0 Z M46 0 H68 C64 60 46 104 20 128 C38 90 46 50 46 0Z" fill="#EE7A9E" />
          <path d="M0 126 Q18 136 34 124 L38 138 Q18 152 0 142Z" fill="#FFD36B" />
        </g>
      ))}
      <path d="M0 0 H390 V20 Q373 40 355.5 20 Q338 40 319.5 20 Q302 40 284 20 Q266 40 248.5 20 Q231 40 213 20 Q195 40 177 20 Q159 40 141.5 20 Q124 40 106 20 Q88 40 70.5 20 Q53 40 35 20 Q18 40 0 20Z" fill="#EE7A9E" />
      <ellipse cx="195" cy="322" rx="122" ry="25" fill="#E0688F" />
      <ellipse cx="195" cy="311" rx="122" ry="25" fill="#F9A9C1" />
      <ellipse cx="195" cy="309" rx="96" ry="17.5" fill="#FFD3DF" />
    </svg>
  );
}

/**
 * Provador de roupa: o Lumbi vestindo a peça num tapetinho redondo e, embaixo, a folha creme com o nome e o botão de
 * comprar. Cada modelo tem uma cor só (as outras cores que a pessoa já comprou continuam na Bolsa).
 */
function Provador({ item, onClose, onPlus, onGift }: { item: Item; onClose: () => void; onPlus: () => void; onGift?: (itemId: string) => void }) {
  const s = useApp();
  const res = canBuy(s, item.id);
  const outfit = comPeca(s.pet.outfit, item);
  const kids = s.profile.ageGroup === 'ate12';
  const wished = s.wishlist.includes(item.id);
  const wearing = s.pet.outfit[item.kind as WearSlot] === item.id;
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
        <PalcoAtelie />
        <div key={item.id} className="cz-pet">
          <span className="fit-float">
            <StillPet fur={s.pet.fur} outfit={outfit} mood="feliz" size={196} label={`${s.pet.name} com ${item.name}`} />
          </span>
        </div>
      </div>
      <div className="cz-sheet">
        <p className="cz-title">{item.name}</p>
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
        {onGift && res !== 'plus' && !kids && (
          <button className="cz-link" onClick={() => (onClose(), onGift(item.id))}>
            <Gift size={14} /> Presentear um amigo
          </button>
        )}
      </div>
    </div>
  );
}

/** A casa da pessoa com a peça escolhida (parede e piso trocam; móvel entra num cantinho livre). */
function previewHouse(house: House, item: Item): House {
  if (item.kind === 'parede') return { ...house, wallpaper: item.id };
  if (item.kind === 'piso') return { ...house, floor: item.id };
  const spot = lugarLivre(house, item);
  return { ...house, items: [...house.items, { uid: 'provador', itemId: item.id, ...spot, z: 999 }] };
}
