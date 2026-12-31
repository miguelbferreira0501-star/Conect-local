import { MOON_N } from '../data/arenas';
import { useEffect, useState } from 'react';
import { ArrowUpToLine, Check, ChevronLeft, FlipHorizontal2, Frame, LayoutGrid, Lock, PackageOpen, Pencil, RectangleHorizontal, Sofa, Sparkles, Sprout } from 'lucide-react';
import { Hamster } from '../components/Hamster';
import { ISLAND_AT, MAP_H, MAP_W, TripMapArt } from '../components/TripMap';
import { Room, HOME_ROOM_H, HOME_ROOM_W } from '../components/Room';
import { PanRoom } from '../components/PanRoom';
import { casaKeyOf } from '../data/casa';
import { Swatch } from '../components/Swatch';
import { Seed, Sheet, toast } from '../components/ui';
import { formaDoItem, HOUSE_KINDS, ITEMS, itemById } from '../data/items';
import { ALL_FINDS, PLACES, placeById } from '../data/world';
import { periodOf } from '../data/lines';
import {
  bringFront, currentArena, homeArenaOf, houseOf, moveHome, finishAdventure, owned, placeItem, placeLocked, setFloor, setItemSpot, setWallpaper, startAdventure, storeItem, useApp, type AdventureResult,
} from '../lib/store';
import { AdventureModal } from './Home';
import { PasseioScene } from '../components/lugares/PasseioScene';
import { Glyph } from '../components/art';
import { gameCfg } from '../lib/game';
import { ItemIcon } from '../components/ItemIcon';
import { RoomPreview } from '../components/RoomPreview';

export type WorldTab = 'casa' | 'mapa' | 'loja' | 'armario';

/** Passeios: o mapa dos lugares para onde o Lumbi pode ir. (Arrumar a casa fica na Bolsa.) */
export function World({ onPlus, onBack }: { onPlus: () => void; onBack?: () => void }) {
  return (
    <div className="grid gap-4">
      <header className="flex items-end gap-3">
        {onBack && (
          <button className="world-back" onClick={onBack} aria-label="Voltar para o Início">
            <ChevronLeft size={24} />
          </button>
        )}
        <h1 className="font-display text-[30px] font-bold leading-tight">Passeios</h1>
      </header>
      <MapTab onPlus={onPlus} />
    </div>
  );
}

// ---------- Casa ----------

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
        {!s.adventure && (
          <div className="relative">
            <Hamster fur={s.pet.fur} grams={s.pet.grams} phase={s.pet.phase} outfit={s.pet.outfit} mood={s.pet.sleeping ? 'dormindo' : 'feliz'} size={158} label={s.pet.name} />
          </div>
        )}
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

// ---------- Mapa ----------

function MapTab({ onPlus }: { onPlus: () => void }) {
  const s = useApp();
  const [open, setOpen] = useState<string | null>(null);
  const [result, setResult] = useState<AdventureResult | null>(null);
  const [album, setAlbum] = useState(false);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);
  const place = open ? placeById(open) : null;
  const adv = s.adventure;
  const advPlace = adv ? placeById(adv.placeId) : null;
  const advLeft = adv ? Math.max(0, Math.ceil((adv.endsAt - now) / 60_000)) : 0;

  return (
    <div className="grid gap-4">
      {adv && advPlace && (
        <div className="card flex items-center gap-3 p-4">
          <Glyph e={advPlace.emoji} size={40} />
          <div className="min-w-0 flex-1">
            <p className="font-bold leading-tight">
              {s.pet.name} está em {advPlace.name}
            </p>
            <p className="text-[13px] text-muted">{advLeft > 0 ? `Volta em ~${advLeft} min. Cada atividade concluída traz ele 5 min mais cedo.` : 'Já voltou!'}</p>
          </div>
          {advLeft === 0 && (
            <button className="btn btn-primary btn-sm" data-sound="conquista" onClick={() => setResult(finishAdventure())}>
              Abrir
            </button>
          )}
        </div>
      )}
      <div className="trip-map" role="group" aria-label="Mapa dos passeios">
        <TripMapArt locked={Object.fromEntries(PLACES.map((p) => [p.id, !!placeLocked(s, p.id)]))} />
        {PLACES.map((p) => {
          const lock = placeLocked(s, p.id);
          const [x, y] = ISLAND_AT[p.id] ?? [200, 400];
          const got = p.finds.filter((f) => s.finds.includes(f.id)).length;
          return (
            <button key={p.id} className="trip-spot" style={{ left: `${(x / MAP_W) * 100}%`, top: `${((y - 22) / MAP_H) * 100}%` }} onClick={() => setOpen(p.id)} aria-label={`${p.name}${lock === 'nivel' ? `, libera no nível ${p.level}` : lock === 'plus' ? ', só no Plus' : `, ${got} de ${p.finds.length} achadinhos`}`}>
              {lock ? (
                <span className={`trip-lock ${lock === 'plus' ? 'is-plus' : ''}`} aria-hidden="true">
                  {lock === 'plus' ? <Sparkles size={16} /> : <Lock size={16} />}
                </span>
              ) : (
                <span className="trip-count" aria-hidden="true">
                  {got}/{p.finds.length}
                </span>
              )}
            </button>
          );
        })}
        {(() => {
          const at = adv && advPlace ? ISLAND_AT[advPlace.id] : ISLAND_AT.casa;
          return (
            <span className="trip-pin" style={{ left: `${(at[0] / MAP_W) * 100}%`, top: `${((at[1] - 74) / MAP_H) * 100}%` }} aria-label={adv && advPlace ? `${s.pet.name} está em ${advPlace.name}` : `${s.pet.name} está em casa`}>
              <span className="trip-pin-face">
                <Hamster fur={s.pet.fur} grams={s.pet.grams} phase={s.pet.phase} outfit={s.pet.outfit} size={78} idle={false} mood="feliz" growth={1} />
              </span>
            </span>
          );
        })()}
        <button className="trip-album" onClick={() => setAlbum(true)}>
          <Glyph e="📒" size={22} />
          <span>
            Álbum {s.finds.length}/{ALL_FINDS.length}
          </span>
        </button>
      </div>
      <Sheet open={album} onClose={() => setAlbum(false)} title="Álbum de achadinhos">
      <section className="album" aria-label="Álbum de achadinhos">
        <p className="text-[13px] font-semibold text-[#7a5a3a]">Cada aventura pode trazer uma figurinha nova. As que faltam aparecem só a sombrinha.</p>
        <div className="grid gap-2.5">
          {PLACES.map((pl) => {
            const got = pl.finds.filter((f) => s.finds.includes(f.id)).length;
            return (
              <div key={pl.id} className="album-row">
                <span className="album-place">
                  <Glyph e={pl.emoji} size={28} />
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-[13px] font-extrabold">{pl.name}</span>
                    <span className="block text-[11px] font-bold opacity-70">
                      {got}/{pl.finds.length}
                    </span>
                  </span>
                </span>
                <div className="grid flex-1 grid-cols-3 gap-1.5">
                  {pl.finds.map((f, i) => {
                    const has = s.finds.includes(f.id);
                    return (
                      <span key={f.id} className={`sticker ${has ? 'is-got' : ''}`} style={{ rotate: has ? `${(i - 1) * 4}deg` : undefined }} title={has ? f.name : 'Ainda não encontrado'} aria-label={has ? f.name : 'Figurinha que falta'}>
                        <span className="sticker-art"><Glyph e={f.emoji} size={36} /></span>
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
      </Sheet>

      <Sheet open={!!place} onClose={() => setOpen(null)} title={place ? place.name : ''}>
        {place && (
          <div className="grid gap-3 pt-1">
            <PasseioScene place={place.id} height={156} className="rounded-2xl" />
            <p className="text-[15px]">{place.desc}</p>
            {placeLocked(s, place.id) === 'nivel' && <p className="rounded-2xl bg-surface2 p-3 font-bold">Libera no nível {place.level}. Cada atividade te leva mais perto.</p>}
            {placeLocked(s, place.id) === 'plus' && (
              <button className="btn btn-soft" onClick={onPlus}>
                <Sparkles size={18} /> Aventura extra do Lumbi+
              </button>
            )}
            {!placeLocked(s, place.id) &&
              place.missions.map((m) => (
                <div key={m.id} className="flex items-center gap-3 rounded-2xl bg-surface2 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold leading-tight">{m.title}</p>
                    <p className="text-[12px] font-bold text-muted">
                      {m.minutes >= 60 ? `${m.minutes / 60} h` : `${m.minutes} min`} · <Glyph e="⚡" size={14} className="gi" /> {m.energy} de energia · <span className="gi inline-block align-[-2px]"><Seed size={14} /></span> {m.coins}
                    </p>
                  </div>
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={!!adv}
                    data-sound="enviar"
                    onClick={() => {
                      const r = startAdventure(place.id, m.id);
                      const msg = { ok: `${s.pet.name} saiu para a aventura!`, cansado: `${s.pet.name} está cansado. Deixe ele dormir um pouco.`, dormindo: `${s.pet.name} está dormindo.`, ocupado: 'Já tem uma aventura em andamento.', bloqueado: 'Lugar bloqueado.' }[r];
                      if (r === 'ok') setOpen(null);
                      toast(msg);
                    }}
                  >
                    Ir
                  </button>
                </div>
              ))}
            <div className="flex gap-2">
              {place.finds.map((f) => (
                <span key={f.id} className={`chip ${s.finds.includes(f.id) ? 'chip-gold' : 'chip-plain'}`}>
                  {s.finds.includes(f.id) ? (
                    <>
                      <Glyph e={f.emoji} size={18} /> {f.name}
                    </>
                  ) : (
                    '? Achadinho'
                  )}
                </span>
              ))}
            </div>
            <p className="text-[12px] text-muted">A missão longa sempre traz um achadinho novo, se faltar algum.</p>
          </div>
        )}
      </Sheet>
      <AdventureModal result={result} onClose={() => setResult(null)} />
    </div>
  );
}
