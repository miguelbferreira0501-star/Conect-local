import { useRef, useState, type ReactNode } from 'react';
import { ArrowUpToLine, X } from 'lucide-react';
import type { House } from '../types';
import { isOldFurniture, itemById } from '../data/items';
import type { Period } from '../data/lines';
import { PAINT_PLACE, paintedFor } from './art/moveis';
import { FLOOR_TONE, Furniture, Garland, WALLPAPER_CSS } from './Furniture';
import { Glyph } from './art';
import { KIT_PLACE } from './room/kit';
import { NOVO_PLACE } from './novo/moveis';
import { casaPlace } from './casa';
import { casaKeyOf } from '../data/casa';
import { RoomWindow } from './room/RoomWindow';
import { ILUSTRA } from '../lib/ilustra';
import { trimOf, WALL_H } from './room/theme';

/** Quanto a quina das paredes do lado desce no chão (em % da altura do cômodo). */
const SIDE_DROP = 7;

type FloorKind = 'tabua' | 'piso' | 'grama' | 'areia' | 'macio';
const FLOOR_KIND: Record<string, FloorKind> = {
  'f-madeira': 'tabua', 'f-clara': 'tabua', 'f-tacos': 'tabua', 'f-creme': 'tabua', 'f-chale': 'tabua', 'f-real': 'tabua', 'f-ouro': 'tabua',
  'f-azulejo': 'piso', 'f-ladrilho': 'piso', 'f-tabuleiro': 'piso', 'f-marmore': 'piso', 'f-hexagono': 'piso', 'f-concreto': 'piso', 'f-metal': 'piso', 'f-lua': 'piso',
  'f-grama': 'grama', 'f-musgo': 'grama', 'f-folhas': 'grama', 'f-relva': 'grama', 'f-pistache': 'grama',
  'f-areia': 'areia', 'f-areia-mar': 'areia', 'f-areia-dourada': 'areia',
};

/** Desenho do chão em perspectiva (tábuas, piso, grama ou areia), por cima da cor lisa. */
function FloorTexture({ floor }: { floor: string }) {
  const kind = FLOOR_KIND[floor] ?? 'macio';
  // linhas que fogem para o fundo: na beirada de trás (y=9,1) ficam juntas; na frente, abertas
  const fan = (n: number) => Array.from({ length: n + 1 }, (_, i) => -40 + (180 / n) * i).map((xf) => [50 + (xf - 50) * 0.55, xf] as const);
  const rows = (n: number) => Array.from({ length: n }, (_, i) => 9.1 + 90.9 * Math.pow((i + 1) / (n + 1), 1.35));
  const line = { vectorEffect: 'non-scaling-stroke' as const, fill: 'none' };
  if (kind === 'tabua')
    return (
      <g aria-hidden="true">
        {fan(16).map(([xb, xf], i) => (
          <path key={i} d={`M${xb} 9.1 L${xf} 100`} stroke="rgba(70,35,10,0.14)" strokeWidth="1.4" {...line} />
        ))}
        {rows(5).map((y, r) => {
          const f = fan(16);
          const t = (y - 9.1) / 90.9;
          const at = (k: number) => f[k][0] + (f[k][1] - f[k][0]) * t;
          return f.slice(0, -1).map((_, i) =>
            (i + r * 2) % 3 ? null : <path key={`${r}-${i}`} d={`M${at(i)} ${y} L${at(i + 1)} ${y}`} stroke="rgba(70,35,10,0.12)" strokeWidth="1.2" {...line} />,
          );
        })}
        <path d="M0 9.1 H100 V40 H0 Z" fill="url(#room-floor-fade)" />
        <defs>
          <linearGradient id="room-floor-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgba(40,20,10,0.10)" />
            <stop offset="1" stopColor="rgba(40,20,10,0)" />
          </linearGradient>
        </defs>
      </g>
    );
  if (kind === 'piso')
    return (
      <g aria-hidden="true">
        {fan(12).map(([xb, xf], i) => (
          <path key={i} d={`M${xb} 9.1 L${xf} 100`} stroke="rgba(255,255,255,0.45)" strokeWidth="1.4" {...line} />
        ))}
        {rows(6).map((y, i) => (
          <path key={`h${i}`} d={`M0 ${y} H100`} stroke="rgba(255,255,255,0.45)" strokeWidth="1.4" {...line} />
        ))}
      </g>
    );
  if (kind === 'grama')
    return (
      <g aria-hidden="true" fill="rgba(30,90,30,0.18)">
        {Array.from({ length: 26 }, (_, i) => {
          const x = (i * 37.7) % 100;
          const y = 16 + ((i * 53.3) % 80);
          return <path key={i} d={`M${x} ${y} l0.8 -3.2 l0.8 3.2 l0.8 -2.4 l0.6 2.4 Z`} />;
        })}
      </g>
    );
  if (kind === 'areia')
    return (
      <g aria-hidden="true" fill="rgba(120,80,20,0.16)">
        {Array.from({ length: 40 }, (_, i) => (
          <ellipse key={i} cx={(i * 29.3) % 100} cy={14 + ((i * 47.9) % 84)} rx="0.5" ry="0.7" />
        ))}
      </g>
    );
  return null;
}

/** Tamanho da casa no Início. A tela de decorar usa exatamente o mesmo, para os móveis ficarem onde foram postos. */
export const HOME_ROOM_H = 330;
export const HOME_WIDE = 1.45;

interface Props {
  house: House;
  period?: Period;
  height?: number;
  /** O Lumbi (ou outro conteúdo) no centro do chão. */
  children?: ReactNode;
  editing?: boolean;
  selected?: string | null;
  onSelect?: (uid: string | null) => void;
  onMove?: (uid: string, x: number, y: number) => void;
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
  if (ck === 'cama' || ck === 'caminha') return 'deitar';
  if (svg === 'n-banheira' || svg === 'k-banheira' || svg === 'k-lua-banheira' || svg === 'k-inv-banheira') return 'banho';
  if (svg === 'n-cama' || svg === 'n-caminha' || svg === 'k-cama' || svg === 'k-lua-cama' || svg === 'k-cama-dossel' || svg === 'k-inv-cama-pinguim' || svg === 'k-jar-cama-cogumelo' || svg === 'k-almofada' || svg === 'caminha' || /^cama/.test(itemId)) return 'deitar';
  if (svg === 'k-rodinha' || svg === 'k-lua-rodinha' || svg === 'rodinha') return 'correr';
  if (svg === 'k-balanco') return 'balancar';
  return null;
}

const GARLANDS = new Set(['pisca', 'bandeirinhas']);
/** Tapetes ficam no chão, sempre embaixo do Lumbi e dos móveis. */
const FLAT = /^tapete/;

/** Onde a peça está: tapete (deitado no chão), parede (pendurado) ou chão (em pé, com sombra). */
export function placeOf(itemId: string, svg: string | undefined, y: number): 'tapete' | 'parede' | 'chao' {
  const kit = (svg ? (casaPlace(svg) ?? NOVO_PLACE[svg] ?? KIT_PLACE[svg]) : undefined) ?? PAINT_PLACE[itemId];
  if (kit === 'tapete' || FLAT.test(itemId)) return 'tapete';
  if (kit === 'parede') return 'parede';
  return y < WALL_H - 4 ? 'parede' : 'chao';
}

/** Mais para o fundo, um pouquinho menor (dá profundidade ao cômodo). */
const depth = (y: number) => 0.8 + 0.2 * Math.min(1, Math.max(0, (y - WALL_H) / (100 - WALL_H)));

/**
 * A casa do Lumbi: um cômodo de verdade (parede lisa de uma cor só até o chão, chão em perspectiva,
 * janela com cortina) e os móveis posicionados em % (arrastáveis no modo de edição).
 */
export function Room({ house, period = 'tarde', height = 260, children, editing, selected, onSelect, onMove, onRemove, onFront, onUse, usage, only, ghost, onDrag, onWardrobe, onLamp, onCeiling, wide = 1 }: Props & { wide?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ uid: string; x: number; y: number } | null>(null);
  const grab = useRef({ dx: 0, dy: 0 });
  const trim = trimOf(house.wallpaper);
  // parede e chão sempre lisos, de uma cor só (até na Lua: a janela redonda continua mostrando a Terra)
  const lunarArt = false;

  function pos(e: React.PointerEvent) {
    const r = ref.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  }

  // móveis antigos (antes da coleção nova) saíram do jogo: não aparecem nem nas casas de amigos
  const items = house.items.filter((i) => !isOldFurniture(i.itemId)).sort((a, b) => a.z - b.z);
  // luminárias apagadas deixam a casa mais escurinha (todas apagadas: penumbra de fim de tarde)
  const lamps = items.filter((i) => isLamp(itemById(i.itemId)?.svg));
  const ceiling = !lunarArt;
  const total = lamps.length + (ceiling ? 1 : 0);
  const dim = total ? (lamps.filter((i) => i.off).length + (ceiling && house.lightOff ? 1 : 0)) / total : 0;
  // Chão em perspectiva: um plano deitado para trás que termina exatamente onde a parede acaba.
  // (perspectiva 1,4×altura, olho a 30% da altura, plano a 60°: a borda de trás cai em WALL_H = 60%)

  return (
    <div
      ref={ref}
      className={`room ${editing ? 'room-editing' : ''}`}
      style={{ height }}
      onPointerDown={(e) => {
        if (editing && (e.target === e.currentTarget || (e.target as HTMLElement).dataset.roomBg)) onSelect?.(null);
      }}
    >
      {lunarArt ? (
        // Casa na Lua completa (parede e chão lunares): a sala pintada, com a Terra na janela redonda.
        <img data-room-bg="1" className="room-lua-art" src={ILUSTRA.luaSala} alt="" draggable={false} />
      ) : (
        <>
          {/* Parede */}
          {/* papel de parede com listrinhas suaves (como os quartos ilustrados) e o rodapé em cima do chão */}
          <div data-room-bg="1" className="room-wall" style={{ height: `${WALL_H}%`, backgroundColor: WALLPAPER_CSS[house.wallpaper] ?? WALLPAPER_CSS['p-creme'] }} />
          <div className="room-window" aria-hidden="true">
            <RoomWindow trim={trim} period={period} lunar={house.wallpaper === 'p-lua' || house.floor === 'f-lua'} />
          </div>
          {/* Chão liso de uma cor só, com a beirada de trás reta (encontra a parede no rodapé) */}
          <svg data-room-bg="1" className="room-floor-new" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ top: `${WALL_H - 4}%`, height: `${104 - WALL_H}%` }}>
            <path data-room-bg="1" d="M0 9.1 H100 V100 H0 Z" fill={FLOOR_TONE[house.floor] ?? FLOOR_TONE['f-madeira']} />
            <FloorTexture floor={house.floor} />
          </svg>
          {/* paredes do lado, em perspectiva: o cômodo ganha fundo (como uma caixinha de boneca) */}
          <div data-room-bg="1" className="room-side is-l" style={{ height: `${WALL_H + SIDE_DROP}%`, ['--wall' as string]: WALLPAPER_CSS[house.wallpaper] ?? WALLPAPER_CSS['p-creme'] }} />
          <div data-room-bg="1" className="room-side is-r" style={{ height: `${WALL_H + SIDE_DROP}%`, ['--wall' as string]: WALLPAPER_CSS[house.wallpaper] ?? WALLPAPER_CSS['p-creme'] }} />
          <div data-room-bg="1" className="room-baseboard" style={{ top: `${WALL_H - 2.2}%`, background: trim.wainscot ?? '#FFFFFF' }} />
          {/* luminária do teto e o cone de luz macio que ela joga no cômodo */}
          <div className={`room-cone ${house.lightOff ? 'is-off' : ''}`} aria-hidden="true" />
          <svg className={`room-lamp ${house.lightOff ? 'is-off' : ''}`} viewBox="0 0 40 60" aria-hidden="true">
            <rect x="19" y="0" width="2" height="30" fill="rgba(40,30,60,0.35)" />
            <path d="M6 48 Q6 30 20 30 Q34 30 34 48 Z" fill="#FFFFFF" />
            <rect x="4" y="46" width="32" height="5" rx="2.5" fill="#EDE7F5" />
            <ellipse className="lamp-bulb" cx="20" cy="52" rx="6" ry="3.4" fill="#FFF4C4" />
          </svg>
          {onCeiling && !editing && (
            <button type="button" className="room-lamp-hit" onClick={onCeiling} aria-label={house.lightOff ? 'Acender a luz do teto' : 'Apagar a luz do teto'} aria-pressed={!house.lightOff} />
          )}
        </>
      )}

      {/* Sombras dos móveis no chão */}
      {items.map((it) => {
        const item = itemById(it.itemId);
        if (!item || GARLANDS.has(it.itemId)) return null;
        const live = drag?.uid === it.uid ? drag : it;
        const k = depth(live.y);
        if (ghost?.uid === it.uid) {
          const wall = placeOf(it.itemId, item.svg, live.y) === 'parede';
          return <span key={`s${it.uid}`} className={`room-foot ${ghost.ok ? 'is-ok' : 'is-bad'} ${wall ? 'is-wall' : ''}`} style={{ left: `${live.x}%`, top: `${live.y}%`, width: `${((item.size ?? 12) * (wall ? 1 : 1.05) * k) / wide}%` }} />;
        }
        if (placeOf(it.itemId, item.svg, live.y) !== 'chao') return null;
        // a mesma sombra macia para todo móvel no chão: uma elipse achatada logo embaixo, um pouco mais larga
        // que a base (luz vindo de cima), na cor do chão só que mais escura
        return <span key={`s${it.uid}`} className="room-shadow" style={{ left: `${live.x}%`, top: `${live.y}%`, width: `${((item.size ?? 12) * 0.94 * k) / wide}%` }} />;
      })}

      {items.map((it) => {
        const item = itemById(it.itemId);
        if (!item) return null;
        const live = drag?.uid === it.uid ? drag : it;
        if (GARLANDS.has(it.itemId)) {
          return (
            <div key={it.uid} className={`absolute inset-x-0 top-0 ${editing ? 'cursor-pointer' : ''}`} style={{ zIndex: 4 }} onPointerDown={() => editing && onSelect?.(it.uid)}>
              <Garland id={item.svg ?? it.itemId} />
              {editing && selected === it.uid && <div className="absolute inset-x-2 top-0 h-10 rounded-xl ring-2 ring-[var(--accent)]" />}
            </div>
          );
        }
        const place = placeOf(it.itemId, item.svg, live.y);
        const k = place === 'parede' ? 1 : depth(live.y);
        const kind = !editing && onUse ? useKindOf(it.itemId, item.svg) : null;
        const closet = !editing && !!onWardrobe && (item.svg === 'n-guarda-roupa' || item.svg === 'k-guarda-roupa' || /guarda-roupa/.test(it.itemId));
        const lamp = !editing && !kind && !!onLamp && isLamp(item.svg);
        const use = usage?.uid === it.uid ? usage : null;
        const px = ((ref.current?.clientWidth ?? 390) * (item.size ?? 12)) / wide / 100;
        const movable = editing && (!only || only === it.uid);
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
              left: `${live.x}%`,
              top: `${live.y}%`,
              width: `${(item.size ?? 12) / wide}%`,
              scale: k === 1 ? undefined : String(k),
              zIndex: ghost?.uid === it.uid ? 300 : editing && selected === it.uid ? 300 : place === 'tapete' ? 3 : place === 'parede' ? 5 : 10 + Math.round(live.y),
              fontSize: `${((item.size ?? 12) * 0.82) / wide}cqw`,
            }}
            onPointerDown={(e) => {
              if (!movable) return;
              e.preventDefault();
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              onSelect?.(it.uid);
              // segura pelo ponto onde tocou (o móvel não pula para baixo do dedo)
              const p = pos(e);
              grab.current = { dx: it.x - p.x, dy: it.y - p.y };
              setDrag({ uid: it.uid, x: it.x, y: it.y });
            }}
            onPointerMove={(e) => {
              if (drag?.uid !== it.uid) return;
              const p = pos(e);
              const next = { uid: it.uid, x: p.x + grab.current.dx, y: p.y + grab.current.dy };
              setDrag(next);
              onDrag?.(it.uid, next.x, next.y);
            }}
            onPointerUp={() => {
              if (drag?.uid === it.uid) onMove?.(it.uid, drag.x, drag.y);
              setDrag(null);
            }}
          >
            <div className="room-item-art" style={it.flip ? { transform: 'scaleX(-1)' } : undefined}>
              {paintedFor(item) ? <img src={paintedFor(item)!} alt="" className="painted" draggable={false} /> : item.svg ? <Furniture id={item.svg} c1={item.c1} c2={item.c2} /> : <Glyph e={item.art ?? item.emoji} size="fill" />}
            </div>
            {use && <div className={`room-use use-${use.kind}`}>{use.node(px)}</div>}
            {use?.kind === 'banho' && item.svg && (
              <div className="room-use-front" aria-hidden="true">
                <Furniture id={item.svg} c1={item.c1} c2={item.c2} />
              </div>
            )}
            {editing && selected === it.uid && (onRemove || onFront) && (
              <span className="room-sel-actions">
                {onFront && (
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
        <div className={`pointer-events-none absolute inset-x-0 bottom-[3%] flex justify-center ${editing && !only ? 'room-pet-ghost' : ''}`} style={{ zIndex: 98 }}>
          <div className={editing ? 'pointer-events-none' : 'pointer-events-auto'}>{children}</div>
        </div>
      )}
      <div className="room-light" aria-hidden="true" />
      {total > 0 && !editing && <div className="room-dim" aria-hidden="true" style={{ opacity: dim }} />}
    </div>
  );
}
