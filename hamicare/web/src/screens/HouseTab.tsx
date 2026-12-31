import { MOON_N } from '../data/arenas';
import { useState } from 'react';
import { ArrowUpToLine, Check, FlipHorizontal2, Frame, LayoutGrid, PackageOpen, Pencil, RectangleHorizontal, Sofa, Sparkles, Sprout } from 'lucide-react';
import { Hamster } from '../components/Hamster';
import { Room, HOME_ROOM_H, HOME_ROOM_W } from '../components/Room';
import { PanRoom } from '../components/PanRoom';
import { casaKeyOf } from '../data/casa';
import { Swatch } from '../components/Swatch';
import { Sheet, toast } from '../components/ui';
import { formaDoItem, HOUSE_KINDS, ITEMS, itemById } from '../data/items';
import { periodOf } from '../data/lines';
import {
  bringFront, currentArena, homeArenaOf, houseOf, moveHome, owned, placeItem, setFloor, setItemSpot, setWallpaper, storeItem, useApp,
} from '../lib/store';
import { gameCfg } from '../lib/game';
import { ItemIcon } from '../components/ItemIcon';
import { RoomPreview } from '../components/RoomPreview';

type DecCat = 'todos' | 'moveis' | 'plantas' | 'parede' | 'tapetes' | 'enfeites';
const DEC_CATS: { id: DecCat; label: string; Icon: typeof Sofa }[] = [
  { id: 'todos', label: 'Todos', Icon: LayoutGrid },
  { id: 'moveis', label: 'Móveis', Icon: Sofa },
  { id: 'plantas', label: 'Plantas', Icon: Sprout },
  { id: 'parede', label: 'Parede', Icon: Frame },
  { id: 'tapetes', label: 'Tapetes', Icon: RectangleHorizontal },
  { id: 'enfeites', label: 'Enfeites e brinquedos', Icon: Sparkles },
];
const PLANT_KEYS = new Set(['planta', 'planta-alta', 'cacto', 'vaso-flores', 'planta-pendurada', 'estante-plantas', 'vaso-pampas', 'cesta-flores-parede', 'bonsai', 'palmeira']);
/** Dá para virar? Quadros viram sozinhos quando vão para a parede do lado. */
const giraNoChao = (id: string) => formaDoItem(id).place === 'chao';
/** Em que aba da bandeja de decorar o item aparece. */
function decCatOf(i: { id: string; kind: string; svg?: string }): DecCat {
  const k = casaKeyOf(i.svg);
  if ((k && PLANT_KEYS.has(k)) || /planta|cacto|flor|vaso|girassol|broto|buque|hibisco/.test(i.id)) return 'plantas';
  const place = formaDoItem(i.id).place;
  if (place === 'tapete') return 'tapetes';
  if (place === 'parede') return 'parede';
  return i.kind === 'movel' ? 'moveis' : 'enfeites';
}

const casaNome = (n: number) => (n === MOON_N ? 'Lua' : gameCfg().arenas.find((a) => a.n === n)?.name ?? 'Casinha');
/** Arrumar a casa (na Bolsa): arrastar, virar e guardar os móveis, trocar parede e piso, e mudar de casa. */
export function HouseTab() {
  const s = useApp();
  const [casas, setCasas] = useState(false);
  const minhas = [...gameCfg().arenas.filter((a) => a.n <= currentArena(s)).map((a) => a.n), ...(s.moon ? [MOON_N] : [])];
  const [editing, setEditing] = useState(true);
  const [sel, setSel] = useState<string | null>(null);
  const placed = (id: string) => s.house.items.filter((i) => i.itemId === id).length;
  const [cat, setCat] = useState<DecCat>('todos');
  const allTray = ITEMS.filter((i) => HOUSE_KINDS.includes(i.kind) && (s.inventory[i.id] ?? 0) > placed(i.id));
  const tray = allTray.filter((i) => cat === 'todos' || decCatOf(i) === cat);
  const walls = ITEMS.filter((i) => i.kind === 'parede' && owned(s, i.id));
  const floors = ITEMS.filter((i) => i.kind === 'piso' && owned(s, i.id));
  const selItem = s.house.items.find((i) => i.uid === sel);

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-2">
        <p className="min-w-0 flex-1 truncate font-bold">
          Casa em <span className="font-display text-[17px]">{casaNome(homeArenaOf(s))}</span>
        </p>
        {minhas.length > 1 && (
          <button className="btn btn-soft btn-sm shrink-0" onClick={() => setCasas(true)}>
            Trocar de casa
          </button>
        )}
      </div>
      <Sheet open={casas} onClose={() => setCasas(false)} title="Trocar de casa">
        <div className="lg-grade">
          {minhas.map((n) => (
            <button key={n} className={`lg-item ${n === homeArenaOf(s) ? 'is-on' : ''}`} aria-pressed={n === homeArenaOf(s)} onClick={() => (moveHome(n), setCasas(false), toast(`${s.pet.name} se mudou. A outra casa ficou guardada.`))}>
              <span className="lg-foto is-casa">
                <RoomPreview st={{ id: `casa${n}`, ...houseOf(s, n) }} />
                {n === homeArenaOf(s) && <i className="lg-ok"><Check size={16} strokeWidth={3.6} /></i>}
              </span>
              <b>{casaNome(n)}</b>
            </button>
          ))}
        </div>
      </Sheet>
      <div className="dec-room">
      <PanRoom px={HOME_ROOM_W}>
      <Room house={s.house} period={periodOf()} height={HOME_ROOM_H} editing={editing} selected={sel} onSelect={setSel} onMove={setItemSpot} onRemove={(uid) => (storeItem(uid), setSel(null), toast('Guardado nos seus móveis'))} onFront={bringFront}>
        <div className="relative">
          <Hamster fur={s.pet.fur} grams={s.pet.grams} phase={s.pet.phase} outfit={s.pet.outfit} mood={s.pet.sleeping ? 'dormindo' : 'feliz'} size={158} label={s.pet.name} />
        </div>
      </Room>
      </PanRoom>
      </div>
      <div className="flex gap-2">
        <button className={`btn flex-1 ${editing ? 'btn-primary' : 'btn-soft'}`} onClick={() => (setEditing(!editing), setSel(null))}>
          <Pencil size={18} /> {editing ? 'Pronto' : 'Decorar'}
        </button>
      </div>
      {editing && (
        <>
          <p className="text-[14px] text-muted">Arraste os móveis com o dedo. Toque num móvel para virar ou tirar da casa (o Lumbi fica transparente para você alcançar o que está atrás dele).</p>
          {selItem && (
            <div className="flex items-center gap-2 rounded-2xl bg-accent-soft p-3">
              <span className="house-sel-icon" aria-label={itemById(selItem.itemId)?.name}>
                {itemById(selItem.itemId) && <ItemIcon item={itemById(selItem.itemId)!} size={30} />}
              </span>
              <span className="flex-1" />
              {giraNoChao(selItem.itemId) ? (
                <button className="btn btn-ghost btn-sm" onClick={() => setItemSpot(selItem.uid, selItem.x, selItem.y, !selItem.flip)}>
                  <FlipHorizontal2 size={16} /> Virar
                </button>
              ) : (
                <button className="btn btn-ghost btn-sm" onClick={() => bringFront(selItem.uid)}>
                  <ArrowUpToLine size={16} /> Frente
                </button>
              )}
              <button className="btn btn-ghost btn-sm" onClick={() => (storeItem(selItem.uid), setSel(null))}>
                <PackageOpen size={16} /> Tirar da casa
              </button>
            </div>
          )}
          {/* bandeja de móveis guardados: folha creme com as abas por tipo (como no quarto dos apps de bichinho) */}
          <section className="dec-sheet" aria-label="Seus móveis guardados">
            <div className="dec-tabs" role="tablist" aria-label="Tipos de móvel">
              {DEC_CATS.map(({ id, label, Icon }) => (
                <button key={id} role="tab" aria-selected={cat === id} aria-label={label} className={cat === id ? 'is-on' : ''} onClick={() => setCat(id)}>
                  <Icon size={22} strokeWidth={2.4} />
                </button>
              ))}
            </div>
            <h2 className="dec-title">{DEC_CATS.find((c) => c.id === cat)!.label}</h2>
            {tray.length ? (
              <div className="dec-grid">
                {tray.map((i) => (
                  <button key={i.id} className="dec-tile" onClick={() => placeItem(i.id)} aria-label={`Colocar ${i.name}`}>
                    <ItemIcon item={i} size={40} />
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-[14px] text-muted">{allTray.length ? 'Nada guardado deste tipo.' : 'Tudo já está na casa. Compre mais na Loja.'}</p>
            )}
          </section>
          <section className="grid gap-2">
            <h2 className="font-display text-[19px] font-bold">Parede e piso</h2>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {walls.map((w) => (
                <button key={w.id} className={`h-14 w-14 shrink-0 rounded-2xl border-[3px] ${s.house.wallpaper === w.id ? 'border-accent' : 'border-line'}`} aria-label={w.name} onClick={() => setWallpaper(w.id)}><Swatch id={w.id} className="h-full w-full rounded-[13px]" /></button>
              ))}
              <span className="w-2 shrink-0" />
              {floors.map((f) => (
                <button key={f.id} className={`h-14 w-14 shrink-0 rounded-2xl border-[3px] ${s.house.floor === f.id ? 'border-accent' : 'border-line'}`} aria-label={f.name} onClick={() => setFloor(f.id)}><Swatch id={f.id} className="h-full w-full rounded-[13px]" /></button>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
