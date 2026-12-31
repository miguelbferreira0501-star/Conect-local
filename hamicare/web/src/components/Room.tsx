import { GARLANDS } from '../data/vaga';
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUpToLine, X } from 'lucide-react';
import type { House } from '../types';
import { isOldFurniture, itemById } from '../data/items';
import type { Period } from '../data/lines';
import { paintedFor } from './art/moveis';
import { FLOOR_PATTERN, FLOOR_TONE, Furniture, Garland, WALL_PATTERN, WALLPAPER_CSS } from './Furniture';
import { Glyph } from './art';
import { FloorPattern } from './Swatch';
import { casaKeyOf } from '../data/casa';
import { formaDe } from '../data/forma';
import { alturas, prender, telaDe, CORNER, KX, KY, LAMP, ROOM_H, ROOM_W, U, WALL_PX, WINDOW, type Forma, type Spot } from '../data/planta';
import { RoomWindow } from './room/RoomWindow';
import { trimOf } from './room/theme';

/** Tamanho da casa no Início (px). Toda miniatura é esta mesma casa, encolhida e centralizada no Lumbi. */
export const HOME_ROOM_H = ROOM_H;
export const HOME_ROOM_W = ROOM_W;

interface Props {
  house: House;
  period?: Period;
  height?: number;
  /** O Lumbi (ou outro conteúdo) no centro do chão. */
  children?: ReactNode;
  editing?: boolean;
  selected?: string | null;
  onSelect?: (uid: string | null) => void;
  onMove?: (uid: string, x: number, y: number, flip: boolean) => void;
  /** Tocar num móvel que o Lumbi sabe usar (cama, banheira, sofá…). */
  onUse?: (uid: string, kind: UseKind) => void;
  /** Modo de decorar: guardar o móvel selecionado ou trazer para a frente (botões em cima dele). */
  onRemove?: (uid: string) => void;
  onFront?: (uid: string) => void;
  /** O Lumbi usando um móvel agora: desenhado dentro dele, com a largura do móvel em px. */
  usage?: { uid: string; kind: UseKind; node: (w: number) => ReactNode } | null;
  /** Só este móvel pode ser arrastado (prévia da compra na Loja). */
  only?: string;
  /** O móvel da prévia: fica transparente, com a marca no chão verde (lugar livre) ou vermelha (ocupado). */
  ghost?: { uid: string; ok: boolean };
  /** Enquanto arrasta (para a marca mudar de cor na hora). */
  onDrag?: (uid: string, x: number, y: number) => void;
  /** Tocar no guarda-roupa abre a Bolsa (roupas). */
  onWardrobe?: () => void;
  /** Tocar numa luminária de teto (pendente) acende ou apaga. */
  onLamp?: (uid: string) => void;
  /** Tocar na luminária do teto do cômodo acende ou apaga. */
  onCeiling?: () => void;
}

/** Só as luminárias de teto acendem e apagam com um toque (abajur e luminária de pé não). */
export function isLamp(svg?: string): boolean {
  return casaKeyOf(svg) === 'pendente';
}

export type UseKind = 'deitar' | 'banho' | 'sentar' | 'correr' | 'balancar';
/** O que o Lumbi faz em cada móvel. */
export function useKindOf(itemId: string, svg?: string): UseKind | null {
  const ck = casaKeyOf(svg);
  if (ck === 'banheira') return 'banho';
  if (ck === 'cama' || ck === 'caminha' || ck?.startsWith('cama-') || ck === 'rede' || ck === 'almofada-zen') return 'deitar';
  if (svg === 'n-banheira' || svg === 'k-banheira' || svg === 'k-lua-banheira' || svg === 'c-lua-banheira' || svg === 'k-inv-banheira') return 'banho';
  if (svg === 'n-cama' || svg === 'n-caminha' || svg === 'k-cama' || svg === 'k-lua-cama' || svg === 'c-lua-cama' || svg === 'k-cama-dossel' || svg === 'k-inv-cama-pinguim' || svg === 'k-jar-cama-cogumelo' || svg === 'k-almofada' || svg === 'caminha' || /^cama/.test(itemId)) return 'deitar';
  if (svg === 'k-rodinha' || svg === 'k-lua-rodinha' || svg === 'c-lua-rodinha' || svg === 'rodinha') return 'correr';
  if (svg === 'k-balanco') return 'balancar';
  return null;
}


/** Peça que aparece no cômodo, já no lugar certo (nunca atravessando a parede). */
interface Live {
  uid: string;
  f: Forma;
  s: Spot;
  z: number;
}

/**
 * A casa do Lumbi: um cômodo de verdade, visto pela mesma câmera dos móveis (parede do fundo, parede da esquerda
 * e o chão no mesmo ângulo). As peças ficam em % do cômodo e podem ser arrastadas no modo de decorar.
 */
export function Room({ house, period = 'tarde', height = 260, children, editing, selected, onSelect, onMove, onRemove, onFront, onUse, usage, only, ghost, onDrag, onWardrobe, onLamp, onCeiling }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ uid: string; x: number; y: number } | null>(null);
  const grab = useRef({ dx: 0, dy: 0 });
  const trim = trimOf(house.wallpaper);
  // a casa inteira é desenhada em 680×330 e encolhida (ou aumentada) por igual para preencher o espaço
  const [cw, setCw] = useState(0);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setCw(el.clientWidth);
    fit();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const k = Math.max(height / ROOM_H, cw / ROOM_W);

  function pos(e: React.PointerEvent) {
    const r = ref.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  }

  // móveis antigos (antes da coleção nova) saíram do jogo: não aparecem nem nas casas de amigos
  const items = house.items.filter((i) => !isOldFurniture(i.itemId) && itemById(i.itemId)).sort((a, b) => a.z - b.z);
  const live = new Map<string, Live>();
  for (const it of items) {
    if (GARLANDS.has(it.itemId)) continue;
    const f = formaDe(itemById(it.itemId)!);
    const at = drag?.uid === it.uid ? drag : it;
    live.set(it.uid, { uid: it.uid, f, s: prender(f, at.x, at.y, !!it.flip), z: it.z });
  }
  const frente = alturas([...live.values()].filter((l) => l.f.place === 'chao'));
  // luminárias apagadas deixam a casa mais escurinha (todas apagadas: penumbra de fim de tarde)
  const lamps = items.filter((i) => isLamp(itemById(i.itemId)?.svg));
  // a luz do teto pesa o dobro de um abajur: apagada, a sala toda (e o Lumbi junto) fica na penumbra
  const total = lamps.length + 2;
  const dim = (lamps.filter((i) => i.off).length + (house.lightOff ? 2 : 0)) / total;

  return (
    <div
      ref={box}
      className={`room ${editing ? 'room-editing' : ''}`}
      style={{ height }}
      onPointerDown={(e) => {
        if (editing && (e.target === e.currentTarget || (e.target as HTMLElement).dataset.roomBg)) onSelect?.(null);
      }}
    >
      <div ref={ref} data-room-bg="1" className="room-stage" style={{ width: ROOM_W, height: ROOM_H, transform: `translateX(-50%)${k === 1 ? '' : ` scale(${k})`}` }}>
        <Shell house={house} trim={trim.wainscot ?? '#FFFFFF'} day={period !== 'noite'} />
        <div className="room-window" aria-hidden="true" style={{ left: WINDOW.x, top: WINDOW.y, width: WINDOW.w }}>
          <RoomWindow trim={trim} period={period} lunar={house.wallpaper === 'p-lua' || house.floor === 'f-lua'} />
        </div>
        {/* luminária do teto e o cone de luz macio que ela joga no cômodo */}
        <div className={`room-cone ${house.lightOff ? 'is-off' : ''}`} aria-hidden="true" />
        <svg className={`room-lamp ${house.lightOff ? 'is-off' : ''}`} viewBox="0 0 40 60" aria-hidden="true" style={{ left: LAMP.x, width: LAMP.w }}>
          <rect x="19" y="0" width="2" height="30" fill="rgba(40,30,60,0.35)" />
          <path d="M6 48 Q6 30 20 30 Q34 30 34 48 Z" fill="#FFFFFF" />
          <rect x="4" y="46" width="32" height="5" rx="2.5" fill="#EDE7F5" />
          <ellipse className="lamp-bulb" cx="20" cy="52" rx="6" ry="3.4" fill="#FFF4C4" />
        </svg>
        {onCeiling && !editing && (
          <button type="button" className="room-lamp-hit" onClick={onCeiling} aria-label={house.lightOff ? 'Acender a luz do teto' : 'Apagar a luz do teto'} aria-pressed={!house.lightOff} />
        )}

        {/* Sombras das peças de desenho plano (as em 3/4 já vêm com a sombra) e a marca verde/vermelha da prévia */}
        {items.map((it) => {
          const l = live.get(it.uid);
          if (!l) return null;
          const [w] = telaDe(l.f, l.s.flip && l.f.gira);
          if (ghost?.uid === it.uid)
            return <span key={`s${it.uid}`} className={`room-foot ${ghost.ok ? 'is-ok' : 'is-bad'} ${l.f.place === 'parede' ? 'is-wall' : ''}`} style={{ left: `${l.s.x}%`, top: `${l.s.y}%`, width: w * 1.05 }} />;
          if (l.f.place !== 'chao' || l.f.gira) return null;
          return <span key={`s${it.uid}`} className="room-shadow" style={{ left: `${l.s.x}%`, top: `${l.s.y}%`, width: w * 0.94 }} />;
        })}

        {items.map((it) => {
          const item = itemById(it.itemId)!;
          if (GARLANDS.has(it.itemId)) {
            return (
              <div key={it.uid} className={`absolute top-0 ${editing ? 'cursor-pointer' : ''}`} style={{ zIndex: 4, left: CORNER, right: 0 }} onPointerDown={() => editing && onSelect?.(it.uid)}>
                <Garland id={item.svg ?? it.itemId} />
                {editing && selected === it.uid && <div className="absolute inset-x-2 top-0 h-10 rounded-xl ring-2 ring-[var(--accent)]" />}
              </div>
            );
          }
          const { f, s } = live.get(it.uid)!;
          const place = f.place;
          const turn = s.flip && f.gira;
          // peça de desenho plano: na parede do lado ela é deitada no ângulo da parede; no chão, "virar" é espelhar
          const slant = place === 'parede' && s.flip && !f.gira;
          const w = telaDe(f, turn)[0] * (slant ? KX : 1);
          const kind = !editing && onUse ? useKindOf(it.itemId, item.svg) : null;
          const closet = !editing && !!onWardrobe && /guarda-roupa|vestiario/.test(item.svg ?? it.itemId);
          const lamp = !editing && !kind && !!onLamp && isLamp(item.svg);
          const use = usage?.uid === it.uid ? usage : null;
          const movable = editing && (!only || only === it.uid);
          const art = item.svg ? <Furniture id={item.svg} c1={item.c1} c2={item.c2} turn={turn} /> : <Glyph e={item.art ?? item.emoji} size="fill" />;
          return (
            <div
              key={it.uid}
              role={editing || kind || closet || lamp ? 'button' : 'img'}
              aria-label={kind ? `${item.name}: levar o Lumbi até lá` : closet ? `${item.name}: abrir a Bolsa` : lamp ? `${item.name}: ${it.off ? 'acender' : 'apagar'}` : item.name}
              aria-pressed={lamp ? !it.off : undefined}
              tabIndex={editing || kind || closet || lamp ? 0 : -1}
              onClick={kind ? () => onUse?.(it.uid, kind) : closet ? onWardrobe : lamp ? () => onLamp?.(it.uid) : undefined}
              className={`room-item ${place === 'tapete' ? 'is-flat' : ''} ${movable ? 'is-editable' : ''} ${selected === it.uid ? 'is-selected' : ''} ${kind || closet || lamp ? 'is-usable' : ''} ${isLamp(item.svg) ? `is-lamp ${it.off ? 'is-off' : 'is-on'}` : ''} ${ghost?.uid === it.uid ? 'is-ghost' : ''}`}
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: w,
                zIndex: ghost?.uid === it.uid || (editing && selected === it.uid) ? 300 : place === 'tapete' ? 3 : place === 'parede' ? 5 : frente.get(it.uid),
                fontSize: w * 0.82,
              }}
              onPointerDown={(e) => {
                if (!movable) return;
                e.preventDefault();
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                onSelect?.(it.uid);
                // segura pelo ponto onde tocou (o móvel não pula para baixo do dedo)
                const p = pos(e);
                grab.current = { dx: s.x - p.x, dy: s.y - p.y };
                setDrag({ uid: it.uid, x: s.x, y: s.y });
              }}
              onPointerMove={(e) => {
                if (drag?.uid !== it.uid) return;
                const p = pos(e);
                const next = { uid: it.uid, x: p.x + grab.current.dx, y: p.y + grab.current.dy };
                setDrag(next);
                onDrag?.(it.uid, next.x, next.y);
              }}
              onPointerUp={() => {
                if (drag?.uid === it.uid) onMove?.(it.uid, s.x, s.y, s.flip);
                setDrag(null);
              }}
            >
              <div className="room-item-art" style={slant ? { width: `${100 / KX}%`, transformOrigin: '0 100%', transform: `matrix(${KX},${-KY},0,1,0,0)` } : s.flip && !f.gira ? { transform: 'scaleX(-1)' } : undefined}>
                {paintedFor(item) ? <img src={paintedFor(item)!} alt="" className="painted" draggable={false} /> : art}
              </div>
              {use && <div className={`room-use use-${use.kind} ${s.flip ? 'is-flip' : ''}`}>{use.node(w)}</div>}
              {use?.kind === 'banho' && item.svg && (
                <div className="room-use-front" aria-hidden="true">
                  {art}
                </div>
              )}
              {editing && selected === it.uid && (onRemove || onFront) && (
                <span className="room-sel-actions">
                  {onFront && place !== 'chao' && (
                    <button aria-label={`Trazer ${item.name} pra frente`} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => (e.stopPropagation(), onFront(it.uid))}>
                      <ArrowUpToLine size={16} />
                    </button>
                  )}
                  {onRemove && (
                    <button className="is-remove" aria-label={`Tirar ${item.name} da casa`} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => (e.stopPropagation(), onRemove(it.uid))}>
                      <X size={17} strokeWidth={3} />
                    </button>
                  )}
                </span>
              )}
            </div>
          );
        })}
        {children && (
          <div className={`pointer-events-none absolute inset-x-0 bottom-[3%] flex justify-center ${editing && !only ? 'room-pet-ghost' : ''}`} style={{ zIndex: 98, ...(k === 1 ? {} : { transform: `scale(${1 / k})`, transformOrigin: '50% 100%' }) }}>
            <div className={editing ? 'pointer-events-none' : 'pointer-events-auto'}>{children}</div>
          </div>
        )}
        <div className="room-light" aria-hidden="true" />
        {!editing && <div className="room-dim" aria-hidden="true" style={{ opacity: dim }} />}
      </div>
    </div>
  );
}

/** Quanto a parede do lado desce até a borda esquerda da tela (px). */
const DROP = (CORNER * KY) / KX;
const EDGE = WALL_PX + DROP;
/** O cômodo vazio: parede do fundo, parede da esquerda (mais escura, no ângulo dos móveis), rodapé e chão. */
function Shell({ house, trim, day }: { house: House; trim: string; day: boolean }) {
  const color = WALLPAPER_CSS[house.wallpaper] ?? WALLPAPER_CSS['p-creme'];
  const pattern = WALL_PATTERN[house.wallpaper];
  const bg = pattern ? { background: `${pattern}, ${color}` } : { background: color };
  const floor = FLOOR_PATTERN[house.floor];
  const clip = `piso${useId().replace(/:/g, '')}`;
  const side = { left: CORNER - CORNER / KX, width: CORNER / KX, transform: `matrix(${KX},${-KY},0,1,0,0)`, transformOrigin: '100% 0' };
  return (
    <>
      <div data-room-bg="1" className="room-wall" style={{ left: CORNER - 1, height: WALL_PX, ...bg }} />
      <div className="room-left" data-room-bg="1">
        {/* a parede continua para cima, além da borda da tela */}
        <div style={{ ...side, top: '-40cqw', height: '100cqw', ...bg }} />
        <div style={{ ...side, top: 0, height: WALL_PX, ...bg }} />
      </div>
      <svg data-room-bg="1" className="room-shell" viewBox={`0 0 ${ROOM_W} ${ROOM_H}`} aria-hidden="true">
        <path d={`M0 0 H${CORNER} V${WALL_PX} L0 ${EDGE}Z`} fill="#3A2250" opacity={0.1} />
        <path data-room-bg="1" d={`M${CORNER} ${WALL_PX} H${ROOM_W} V${ROOM_H} H0 V${EDGE}Z`} fill={FLOOR_TONE[house.floor] ?? FLOOR_TONE['f-madeira']} />
        {floor && (
          <>
            <clipPath id={clip}><path d={`M${CORNER} ${WALL_PX} H${ROOM_W} V${ROOM_H} H0 V${EDGE}Z`} /></clipPath>
            <g clipPath={`url(#${clip})`}><g transform={`matrix(${U},0,${-KX * U},${KY * U},${CORNER},${WALL_PX})`}><FloorPattern {...floor} /></g></g>
          </>
        )}
        {/* sol que entra pela janela, deitado no chão */}
        {day && <path d={`M${wx(70, 40)} L${wx(178, 40)} L${wx(196, 150)} L${wx(88, 150)}Z`} fill="#FFFFFF" opacity={0.1} />}
        {/* a parede faz uma sombrinha no chão */}
        <path d={`M${CORNER} ${WALL_PX} H${ROOM_W} V${WALL_PX + 7} H${CORNER - 10} L0 ${EDGE + 7} V${EDGE}Z`} fill="#2A1830" opacity={0.09} />
        {/* rodapé */}
        <path d={`M${CORNER} ${WALL_PX - 7} H${ROOM_W} V${WALL_PX} H${CORNER}Z`} fill={trim} />
        <path d={`M${CORNER} ${WALL_PX - 7} V${WALL_PX} L0 ${EDGE} V${EDGE - 7}Z`} fill={trim} />
        <path d={`M${CORNER} ${WALL_PX - 7} V${WALL_PX} L0 ${EDGE} V${EDGE - 7}Z`} fill="#3A2250" opacity={0.12} />
        <path d={`M${CORNER} 0 V${WALL_PX}`} stroke="#3A2250" strokeWidth={1.2} opacity={0.12} />
      </svg>
    </>
  );
}
const wx = (X: number, q: number) => `${(CORNER + (X - q * KX) * U).toFixed(1)} ${(WALL_PX + q * KY * U).toFixed(1)}`;
