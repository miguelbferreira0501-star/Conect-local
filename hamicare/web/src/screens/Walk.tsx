// Leve o Lumbi para passear: um passeio de verdade, lá fora, com o Lumbi junto.
// Para quem está num momento difícil, sair de casa pesa. Aqui a pessoa escolhe um lugar pequeno e gostoso
// (padaria, café, praça com um livro, parque), o Lumbi vai "andando" no mapinha da cidade dele enquanto ela
// anda de verdade, e na chegada os dois ficam um pouquinho por lá. Dia difícil? Ir até o portão já conta.
// O mapa é desenhado (é a cidade do Lumbi); a distância, se a pessoa quiser, vem do GPS do celular e
// nunca sai do aparelho.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, LocateFixed, MapPin, Pause, Play, X } from 'lucide-react';
import { Hamster } from '../components/Hamster';
import { Alive } from '../components/LivePet';
import { WalkLumbi } from '../components/WalkLumbi';
import { toast } from '../components/ui';
import { logWalk, useApp } from '../lib/store';
import { play } from '../lib/sound';
import type { HamiProp } from '../lib/hamiDay';

type Pt = readonly [number, number];
type PlaceId = 'portao' | 'padaria' | 'praca' | 'cafe' | 'parque' | 'quarteirao';

interface Place {
  id: PlaceId;
  name: string;
  /** "para ..." */
  goal: string;
  /** minutos andando até lá (só a ida) */
  walk: number;
  /** minutos para ficar por lá */
  stay: number;
  tip: string;
  color: string;
  route: Pt[];
}

const HOME: Pt = [46, 396];
const PLACES: Place[] = [
  { id: 'portao', name: 'Até o portão', goal: 'tomar um ar', walk: 1, stay: 2, tip: 'Hoje, só sair pela porta e respirar já conta muito. Olhe o céu por um minutinho.', color: '#A98BE0', route: [HOME, [70, 396], [70, 372]] },
  { id: 'padaria', name: 'Padaria', goal: 'comprar um pão quentinho', walk: 5, stay: 3, tip: 'Sinta o cheirinho de pão. Se der, diga "bom dia" para quem atende.', color: '#E9AE4C', route: [HOME, [70, 396], [70, 340], [130, 340]] },
  { id: 'praca', name: 'Praça', goal: 'ler um livro num banco', walk: 7, stay: 10, tip: 'Leia umas páginas ou só ouça os barulhinhos ao redor. Sem pressa.', color: '#7E9BE6', route: [HOME, [70, 396], [70, 275], [112, 275]] },
  { id: 'cafe', name: 'Cafeteria', goal: 'tomar um café', walk: 8, stay: 15, tip: 'Peça sua bebida favorita, sente perto da janela e repare no movimento.', color: '#D98A5F', route: [HOME, [70, 396], [70, 340], [190, 340], [190, 210], [244, 210]] },
  { id: 'parque', name: 'Parque', goal: 'ver as árvores', walk: 12, stay: 15, tip: 'Procure 3 tons de verde diferentes. Se tiver sol, deixe ele bater no rosto.', color: '#4FAF73', route: [HOME, [70, 396], [70, 340], [190, 340], [190, 150], [228, 150], [262, 128]] },
  { id: 'quarteirao', name: 'Volta no quarteirão', goal: 'dar uma voltinha', walk: 10, stay: 0, tip: 'Uma volta e pronto. Voltar para casa também faz parte do passeio.', color: '#E57FA6', route: [HOME, [70, 396], [70, 210], [190, 210], [190, 340], [70, 340], [70, 396], HOME] },
];

/** Velocidade média de caminhada tranquila (metros por minuto). */
const PACE = 75;
const LINES = ['Que ventinho bom!', 'Tô feliz de passear com você.', 'Um passo de cada vez.', 'Respira fundo comigo?', 'Repara numa cor bonita por aí.', 'Olha o céu hoje!', 'Você está indo muito bem.', 'Escuta os barulhinhos da rua.'];

function lengthOf(r: Pt[]) {
  let n = 0;
  for (let i = 1; i < r.length; i++) n += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]);
  return n;
}
/** Ponto do caminho na fração p (0–1). */
function pointAt(r: Pt[], p: number): Pt {
  const total = lengthOf(r);
  let left = Math.max(0, Math.min(1, p)) * total;
  for (let i = 1; i < r.length; i++) {
    const seg = Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]);
    if (left <= seg || i === r.length - 1) {
      const t = seg ? Math.min(1, left / seg) : 0;
      return [r[i - 1][0] + (r[i][0] - r[i - 1][0]) * t, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * t];
    }
    left -= seg;
  }
  return r[r.length - 1];
}
const pathD = (r: Pt[]) => r.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');

function haversine(a: GeolocationCoordinates, b: GeolocationCoordinates) {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

type GpsState = 'desligado' | 'pedindo' | 'ok' | 'negado' | 'sem';

/** Distância andada pelo GPS do celular (só enquanto o passeio está rolando). Ignora pulos e imprecisão. */
function useGps(on: boolean, paused: boolean) {
  const [meters, setMeters] = useState(0);
  const [status, setStatus] = useState<GpsState>('desligado');
  const last = useRef<GeolocationPosition | null>(null);
  useEffect(() => {
    if (!on) return setStatus('desligado');
    if (!('geolocation' in navigator)) return setStatus('sem');
    setStatus('pedindo');
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        setStatus('ok');
        if (paused) return void (last.current = pos);
        const prev = last.current;
        if (pos.coords.accuracy > 45) return;
        if (prev) {
          const d = haversine(prev.coords, pos.coords);
          const dt = Math.max(1, (pos.timestamp - prev.timestamp) / 1000);
          // parado (ruído) ou rápido demais para estar a pé (carro, pulo do sinal): não conta
          if (d < 3) return;
          if (d / dt < 4.2) setMeters((m) => m + d);
        }
        last.current = pos;
      },
      (err) => setStatus(err.code === err.PERMISSION_DENIED ? 'negado' : 'sem'),
      { enableHighAccuracy: true, maximumAge: 4000, timeout: 20000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [on, paused]);
  return { meters, status };
}

const fmtTime = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
const fmtKm = (m: number) => (m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(2).replace('.', ',')} km`);

// ---------- O mapinha da cidade do Lumbi ----------

function Tree({ x, y, r = 11, c = '#6CC08B' }: { x: number; y: number; r?: number; c?: string }) {
  return (
    <g>
      <ellipse cx={x} cy={y + r * 0.9} rx={r * 0.8} ry={r * 0.25} fill="rgba(60,90,50,0.15)" />
      <rect x={x - 1.6} y={y} width="3.2" height={r * 0.9} rx="1.6" fill="#A57A55" />
      <circle cx={x} cy={y - r * 0.15} r={r} fill={c} />
      <circle cx={x - r * 0.35} cy={y - r * 0.45} r={r * 0.38} fill="#FFFFFF" opacity="0.18" />
    </g>
  );
}

function Home({ x, y, w, wall, roof }: { x: number; y: number; w: number; wall: string; roof: string }) {
  const h = w * 0.62;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="3" fill={wall} />
      <path d={`M${x - 3} ${y + 1} L${x + w / 2} ${y - w * 0.36} L${x + w + 3} ${y + 1} Z`} fill={roof} strokeLinejoin="round" stroke={roof} strokeWidth="3" />
      <rect x={x + w * 0.4} y={y + h * 0.42} width={w * 0.2} height={h * 0.58} rx="2" fill="#FFFFFF" opacity="0.85" />
      <rect x={x + w * 0.12} y={y + h * 0.22} width={w * 0.18} height={w * 0.16} rx="1.5" fill="#CFEAF6" />
      <rect x={x + w * 0.7} y={y + h * 0.22} width={w * 0.18} height={w * 0.16} rx="1.5" fill="#CFEAF6" />
    </g>
  );
}

function TownMap({ place, p, done }: { place: Place; p: number; done: boolean }) {
  const r = place.route;
  const roads = 'M0 70 H190 M0 210 H360 M0 340 H360 M70 0 V420 M190 0 V420 M300 210 V420';
  const end = r[r.length - 1];
  return (
    <svg viewBox="0 0 360 420" className="wk-map-svg" aria-hidden="true">
      <rect width="360" height="420" fill="#EEF3E2" />
      {/* quarteirões */}
      {[
        [0, 0, 58, 58],
        [82, 0, 96, 58],
        [0, 82, 58, 116],
        [82, 82, 96, 116],
        [0, 222, 58, 106],
        [202, 222, 86, 106],
        [312, 222, 48, 106],
        [82, 352, 96, 68],
        [202, 352, 86, 68],
        [312, 352, 48, 68],
        [0, 352, 58, 68],
      ].map(([x, y, w, h], i) => (
        <rect key={i} x={x + 2} y={y + 2} width={w - 4} height={h - 4} rx="10" fill="#F8F2E6" />
      ))}
      {/* parque */}
      <rect x="204" y="-10" width="166" height="206" rx="18" fill="#BFE5B4" />
      <path d="M190 150 H228 L262 128 Q290 110 320 118" fill="none" stroke="#E9DDBF" strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="300" cy="62" rx="34" ry="20" fill="#9ED6EE" />
      <ellipse cx="292" cy="56" rx="12" ry="4" fill="#FFFFFF" opacity="0.5" />
      {[
        [226, 30],
        [250, 92],
        [226, 176],
        [342, 150],
        [330, 104],
        [262, 20],
        [344, 20],
        [300, 176],
      ].map(([x, y], i) => (
        <Tree key={i} x={x} y={y} r={i % 3 === 0 ? 13 : 10} c={i % 2 ? '#5DB57D' : '#79C98E'} />
      ))}
      {/* ruas */}
      <path d={roads} fill="none" stroke="#DCD3BE" strokeWidth="24" strokeLinecap="square" />
      <path d={roads} fill="none" stroke="#FFFFFF" strokeWidth="19" strokeLinecap="square" />
      <path d={roads} fill="none" stroke="#EDE6D6" strokeWidth="1.6" strokeDasharray="6 7" />
      {/* praça com chafariz */}
      <circle cx="130" cy="275" r="40" fill="#EADCC4" />
      <circle cx="130" cy="275" r="40" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="3 5" />
      <circle cx="130" cy="275" r="14" fill="#9ED6EE" stroke="#FFFFFF" strokeWidth="3" />
      <circle cx="130" cy="275" r="4" fill="#FFFFFF" />
      <Tree x={95} y={240} r={9} />
      <Tree x={166} y={312} r={9} c="#5DB57D" />
      <rect x="148" y="244" width="18" height="5" rx="2" fill="#B98A5E" />
      {/* padaria */}
      <rect x="104" y="356" width="52" height="40" rx="5" fill="#FBE3B2" />
      <path d="M100 360 h60 v8 h-60 Z" fill="#E9AE4C" />
      <path d="M100 368 q7.5 6 15 0 q7.5 6 15 0 q7.5 6 15 0 q7.5 6 15 0" fill="#E9AE4C" />
      <ellipse cx="130" cy="384" rx="9" ry="5" fill="#D7913F" />
      {/* cafeteria */}
      <rect x="216" y="226" width="58" height="46" rx="5" fill="#F4D8C4" />
      <path d="M212 226 h66 v9 h-66 Z" fill="#D98A5F" />
      <path d="M212 235 q8.25 6 16.5 0 q8.25 6 16.5 0 q8.25 6 16.5 0 q8.25 6 16.5 0" fill="#FFFFFF" stroke="#D98A5F" strokeWidth="1.5" />
      <rect x="236" y="250" width="18" height="22" rx="2" fill="#FFFFFF" opacity="0.85" />
      <rect x="222" y="246" width="10" height="10" rx="2" fill="#CFEAF6" />
      <rect x="258" y="246" width="10" height="10" rx="2" fill="#CFEAF6" />
      {/* casinhas da vizinhança */}
      <Home x={10} y={20} w={36} wall="#FFE3EC" roof="#E57FA6" />
      <Home x={96} y={22} w={30} wall="#E3ECFF" roof="#7E9BE6" />
      <Home x={138} y={22} w={30} wall="#FFF2CC" roof="#E9AE4C" />
      <Home x={12} y={112} w={34} wall="#E8F6EA" roof="#4FAF73" />
      <Home x={98} y={110} w={34} wall="#F1E7FF" roof="#A98BE0" />
      <Tree x={160} y={140} r={11} />
      <Home x={12} y={250} w={34} wall="#FFE9DE" roof="#D98A5F" />
      <Home x={318} y={250} w={36} wall="#E3ECFF" roof="#7E9BE6" />
      <Home x={214} y={374} w={30} wall="#FFE3EC" roof="#E57FA6" />
      <Tree x={268} y={392} r={11} c="#5DB57D" />
      <Home x={318} y={374} w={34} wall="#FFF2CC" roof="#E9AE4C" />
      {/* a casa da pessoa */}
      <Home x={10} y={372} w={40} wall="#FFFFFF" roof="#8A63D2" />
      {/* caminho: o que falta tracejado, o que já foi cheio */}
      <path d={pathD(r)} fill="none" stroke={place.color} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 9" opacity="0.9" />
      <path className="wk-trail" d={pathD(r)} pathLength={1} fill="none" stroke={place.color} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${Math.max(0.0001, p)} 2`} />
      {/* casa e destino */}
      <g transform={`translate(${HOME[0]} ${HOME[1] - 2})`}>
        <circle r="10" fill="#8A63D2" stroke="#FFFFFF" strokeWidth="3" />
        <path d="M-5 1 L0 -4 L5 1 V5 H-5 Z" fill="#FFFFFF" />
      </g>
      {place.id !== 'quarteirao' && (
        <g transform={`translate(${end[0]} ${end[1]})`} className={done ? 'wk-pin is-done' : 'wk-pin'}>
          <ellipse cy="2" rx="7" ry="2.6" fill="rgba(0,0,0,0.18)" />
          <path d="M0 0 C-4 -7 -11 -11 -11 -19 A11 11 0 0 1 11 -19 C11 -11 4 -7 0 0 Z" fill={place.color} stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cy="-19" r="4.2" fill="#FFFFFF" />
        </g>
      )}
    </svg>
  );
}

// ---------- Ícones dos lugares ----------

function PlaceIcon({ id, color }: { id: PlaceId; color: string }) {
  const art: Record<PlaceId, ReactNode> = {
    portao: (
      <>
        <rect x="9" y="14" width="22" height="18" rx="2" fill="#FFFFFF" />
        {[13, 17.5, 22, 26.5].map((x) => (
          <rect key={x} x={x} y="11" width="2.6" height="22" rx="1.3" fill={color} />
        ))}
        <rect x="9" y="20" width="22" height="2.4" rx="1.2" fill={color} />
        <circle cx="31" cy="9" r="4" fill="#FFD166" />
      </>
    ),
    padaria: (
      <>
        <ellipse cx="20" cy="24" rx="13" ry="8" fill="#F2C46D" />
        <path d="M12 20 q2 4 0 8 M18 17 q2 5 0 13 M24 17 q2 5 0 13 M30 20 q1.5 4 0 8" stroke="#C98634" strokeWidth="2" fill="none" strokeLinecap="round" />
      </>
    ),
    praca: (
      <>
        <rect x="8" y="22" width="24" height="4" rx="2" fill="#B98A5E" />
        <rect x="10" y="26" width="2.5" height="7" rx="1" fill="#8E6644" />
        <rect x="27.5" y="26" width="2.5" height="7" rx="1" fill="#8E6644" />
        <path d="M13 21 L20 17 L27 21 Z" fill="#FFFFFF" />
        <path d="M20 17 V21" stroke={color} strokeWidth="1.6" />
        <path d="M14 20.5 L20 17.5 L20 21 Z" fill={color} opacity="0.5" />
      </>
    ),
    cafe: (
      <>
        <rect x="10" y="17" width="16" height="15" rx="4" fill="#FFFFFF" />
        <path d="M26 20 a4 4 0 0 1 0 8" fill="none" stroke="#FFFFFF" strokeWidth="2.6" />
        <rect x="12" y="19" width="12" height="4" rx="2" fill="#B06B44" />
        <path d="M15 12 q2 -3 0 -5 M20 12 q2 -3 0 -5" stroke="#FFFFFF" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </>
    ),
    parque: (
      <>
        <rect x="18.6" y="22" width="2.8" height="11" rx="1.4" fill="#8E6644" />
        <circle cx="20" cy="17" r="10" fill="#FFFFFF" />
        <circle cx="16.5" cy="14" r="3.4" fill={color} opacity="0.35" />
      </>
    ),
    quarteirao: (
      <>
        <path d="M12 20 a8 8 0 1 1 3 6.3" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M9 22 L15 27 L17 20 Z" fill="#FFFFFF" />
      </>
    ),
  };
  return (
    <span className="wk-ico" style={{ background: color }} aria-hidden="true">
      <svg viewBox="0 0 40 40" width="100%" height="100%">
        {art[id]}
      </svg>
    </span>
  );
}

// ---------- Chegada: o Lumbi no lugar ----------

function Scene({ id }: { id: PlaceId }) {
  const sky = (
    <>
      <rect width="360" height="230" fill="url(#wk-sky)" />
      <circle cx="300" cy="44" r="20" fill="#FFE27A" />
      <circle cx="300" cy="44" r="30" fill="#FFE27A" opacity="0.25" />
      <g fill="#FFFFFF" opacity="0.9">
        <ellipse cx="80" cy="40" rx="26" ry="9" />
        <ellipse cx="96" cy="34" rx="16" ry="9" />
        <ellipse cx="210" cy="58" rx="20" ry="7" />
      </g>
    </>
  );
  const body: Record<PlaceId, ReactNode> = {
    cafe: (
      <>
        <rect width="360" height="230" fill="#F7E6D3" />
        <rect y="168" width="360" height="62" fill="#D59D6C" />
        {[0, 60, 120, 180, 240, 300].map((x) => (
          <path key={x} d={`M${x} 168 V230`} stroke="#C58B5B" strokeWidth="2" />
        ))}
        <rect x="22" y="26" width="128" height="96" rx="12" fill="#BFE3F2" stroke="#FFFFFF" strokeWidth="6" />
        <path d="M86 26 V122 M22 74 H150" stroke="#FFFFFF" strokeWidth="4" />
        <Tree x={48} y={98} r={14} />
        <Tree x={120} y={102} r={11} c="#5DB57D" />
        <path d="M14 22 h144 v14 h-144 Z" fill="#D98A5F" />
        <path d="M14 36 q9 8 18 0 q9 8 18 0 q9 8 18 0 q9 8 18 0 q9 8 18 0 q9 8 18 0 q9 8 18 0 q9 8 18 0" fill="#FFFFFF" stroke="#D98A5F" strokeWidth="2" />
        <rect x="214" y="54" width="122" height="7" rx="3.5" fill="#A8714A" />
        <rect x="214" y="104" width="122" height="7" rx="3.5" fill="#A8714A" />
        {[226, 252, 278].map((x, i) => (
          <g key={x}>
            <rect x={x} y="36" width="16" height="18" rx="4" fill={['#FFFFFF', '#F28C8C', '#8FC7E8'][i]} />
            <rect x={x + 2} y="86" width="14" height="18" rx="3" fill={['#E9AE4C', '#FFFFFF', '#C3A6EE'][i]} />
          </g>
        ))}
        <path d="M312 54 q-6 -14 6 -22 q10 8 2 22 Z" fill="#6CC08B" />
        <rect x="306" y="40" width="16" height="14" rx="3" fill="#F4D8C4" />
        <path d="M190 0 V26 M300 0 V18" stroke="#8E6644" strokeWidth="2" />
        <path d="M176 38 a14 12 0 0 1 28 0 Z M286 30 a14 12 0 0 1 28 0 Z" fill="#E9AE4C" />
        <ellipse cx="190" cy="42" rx="8" ry="3" fill="#FFE9A3" opacity="0.8" />
        {/* mesinha com café e croissant */}
        <rect x="246" y="172" width="6" height="44" rx="3" fill="#8E6644" />
        <ellipse cx="249" cy="216" rx="18" ry="4" fill="#8E6644" />
        <ellipse cx="249" cy="170" rx="52" ry="11" fill="#FFFFFF" />
        <ellipse cx="249" cy="168" rx="52" ry="9" fill="#FFF7EE" />
        <rect x="222" y="144" width="22" height="22" rx="6" fill="#E98A6B" />
        <path d="M244 150 a6 6 0 0 1 0 11" fill="none" stroke="#E98A6B" strokeWidth="3.2" />
        <ellipse cx="233" cy="146" rx="9" ry="3" fill="#8A5234" />
        <path d="M228 136 q3 -5 0 -9 M236 136 q3 -5 0 -9" stroke="#FFFFFF" strokeWidth="2.4" fill="none" strokeLinecap="round" className="wk-steam" />
        <path d="M256 166 q4 -16 22 -14 q14 2 12 14 q-17 -6 -34 0 Z" fill="#F2B860" />
        <path d="M262 160 q8 -6 16 -2 M268 155 q6 -2 10 1" stroke="#D08A34" strokeWidth="1.8" fill="none" />
      </>
    ),
    parque: (
      <>
        {sky}
        <path d="M-10 150 Q90 108 190 140 T370 128 V230 H-10 Z" fill="#A9DE9E" />
        <path d="M-10 176 Q120 150 230 172 T370 166 V230 H-10 Z" fill="#83CC86" />
        <path d="M150 230 Q170 196 214 182 Q260 170 300 176" fill="none" stroke="#EEDFC0" strokeWidth="22" strokeLinecap="round" />
        <Tree x={34} y={118} r={26} />
        <Tree x={96} y={134} r={18} c="#5DB57D" />
        <Tree x={322} y={124} r={24} c="#5DB57D" />
        <Tree x={268} y={140} r={15} />
        <rect x="236" y="158" width="66" height="7" rx="3.5" fill="#B98A5E" />
        <rect x="236" y="146" width="66" height="6" rx="3" fill="#C99A6C" />
        <rect x="242" y="165" width="4" height="12" rx="2" fill="#8E6644" />
        <rect x="292" y="165" width="4" height="12" rx="2" fill="#8E6644" />
        {[
          [30, 200, '#FF9DBB'],
          [60, 214, '#FFFFFF'],
          [118, 206, '#FFD166'],
          [320, 206, '#FF9DBB'],
          [340, 192, '#FFFFFF'],
        ].map(([x, y, c], i) => (
          <g key={i}>
            <circle cx={x as number} cy={y as number} r="4.6" fill={c as string} />
            <circle cx={x as number} cy={y as number} r="1.8" fill="#FFB238" />
          </g>
        ))}
        <g className="wk-fly">
          <path d="M200 92 q-8 -10 -12 0 q4 8 12 0 q8 -10 12 0 q-4 8 -12 0" fill="#FFB3CF" />
        </g>
      </>
    ),
    praca: (
      <>
        {sky}
        <g opacity="0.85">
          <rect x="0" y="70" width="70" height="90" rx="6" fill="#F3E1F0" />
          <rect x="70" y="88" width="60" height="72" rx="6" fill="#E3ECFF" />
          <rect x="250" y="80" width="56" height="80" rx="6" fill="#FFF0D2" />
          <rect x="306" y="62" width="60" height="98" rx="6" fill="#E8F6EA" />
          {[12, 34, 82, 104, 262, 282, 318, 340].map((x, i) => (
            <rect key={i} x={x} y={i % 2 ? 100 : 118} width="14" height="14" rx="3" fill="#FFFFFF" />
          ))}
        </g>
        <rect y="156" width="360" height="74" fill="#EADCC4" />
        {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((x) => (
          <path key={x} d={`M${x} 156 L${x - 30} 230`} stroke="#DCCBAE" strokeWidth="1.5" />
        ))}
        <path d="M0 186 H360" stroke="#DCCBAE" strokeWidth="1.5" />
        {/* chafariz */}
        <ellipse cx="110" cy="176" rx="50" ry="12" fill="#C9D8E8" />
        <ellipse cx="110" cy="172" rx="44" ry="9" fill="#9ED6EE" />
        <rect x="104" y="138" width="12" height="34" rx="4" fill="#D5DEE8" />
        <ellipse cx="110" cy="138" rx="18" ry="5" fill="#C9D8E8" />
        <path d="M110 134 q-16 -18 -28 6 M110 134 q16 -18 28 6" fill="none" stroke="#9ED6EE" strokeWidth="3" strokeLinecap="round" className="wk-water" />
        {/* poste e banco */}
        <rect x="318" y="84" width="5" height="90" rx="2.5" fill="#5D5A78" />
        <circle cx="320.5" cy="82" r="9" fill="#FFE9A3" stroke="#5D5A78" strokeWidth="3" />
        <rect x="236" y="166" width="72" height="7" rx="3.5" fill="#B98A5E" />
        <rect x="236" y="152" width="72" height="7" rx="3.5" fill="#C99A6C" />
        <rect x="242" y="173" width="4" height="14" rx="2" fill="#8E6644" />
        <rect x="298" y="173" width="4" height="14" rx="2" fill="#8E6644" />
        <path d="M282 164 l10 -6 l10 6 l-10 3 Z" fill="#7E9BE6" />
        <path d="M292 158 v9" stroke="#FFFFFF" strokeWidth="1.2" />
        <g fill="#B7B3C9">
          <ellipse cx="40" cy="206" rx="9" ry="6" />
          <circle cx="47" cy="201" r="4" />
          <ellipse cx="66" cy="214" rx="8" ry="5" />
          <circle cx="60" cy="210" r="3.6" />
        </g>
      </>
    ),
    padaria: (
      <>
        <rect width="360" height="230" fill="#FBEBD0" />
        <rect y="176" width="360" height="54" fill="#E7C79C" />
        <path d="M0 0 h360 v22 h-360 Z" fill="#E9AE4C" />
        <path d="M0 22 q10 9 20 0 q10 9 20 0 q10 9 20 0 q10 9 20 0 q10 9 20 0 q10 9 20 0 q10 9 20 0 q10 9 20 0 q10 9 20 0 q10 9 20 0 q10 9 20 0 q10 9 20 0 q10 9 20 0 q10 9 20 0 q10 9 20 0 q10 9 20 0 q10 9 20 0 q10 9 20 0" fill="#FFFFFF" stroke="#E9AE4C" strokeWidth="2" />
        {[62, 110].map((y) => (
          <rect key={y} x="196" y={y} width="148" height="7" rx="3.5" fill="#B47C4C" />
        ))}
        {[204, 236, 268, 300].map((x, i) => (
          <g key={x}>
            <ellipse cx={x + 12} cy="54" rx="14" ry="8" fill={i % 2 ? '#E2A553' : '#F2C46D'} />
            <path d={`M${x + 4} 50 q2 4 0 8 M${x + 12} 48 q2 5 0 11 M${x + 20} 50 q2 4 0 8`} stroke="#C98634" strokeWidth="1.6" fill="none" />
            <circle cx={x + 8} cy="102" r="7" fill="#F2C46D" />
            <circle cx={x + 20} cy="102" r="7" fill="#E2A553" />
          </g>
        ))}
        {/* balcão com vitrine */}
        <rect x="186" y="132" width="174" height="60" rx="8" fill="#FFFFFF" />
        <rect x="194" y="140" width="158" height="26" rx="5" fill="#E8F4FA" />
        {[208, 236, 264, 292, 320].map((x, i) => (
          <circle key={x} cx={x} cy="156" r="7" fill={['#FF9DBB', '#F2C46D', '#C3A6EE', '#F2C46D', '#FF9DBB'][i]} />
        ))}
        {/* cesta de pães */}
        <path d="M30 150 h70 l-8 34 h-54 Z" fill="#C98F5E" />
        <path d="M30 150 h70" stroke="#A8714A" strokeWidth="4" strokeLinecap="round" />
        <path d="M38 162 h54 M40 172 h50" stroke="#A8714A" strokeWidth="2" />
        <ellipse cx="52" cy="146" rx="16" ry="7" fill="#F2C46D" transform="rotate(-14 52 146)" />
        <ellipse cx="78" cy="144" rx="16" ry="7" fill="#E2A553" transform="rotate(12 78 144)" />
        <path d="M44 144 l4 -3 M52 142 l4 -3 M72 141 l4 3 M80 142 l4 3" stroke="#C98634" strokeWidth="1.6" strokeLinecap="round" />
      </>
    ),
    quarteirao: (
      <>
        {sky}
        {[
          [-6, 84, 74, '#FFE3EC', '#E57FA6'],
          [68, 96, 66, '#E3ECFF', '#7E9BE6'],
          [214, 90, 70, '#FFF2CC', '#E9AE4C'],
          [284, 80, 82, '#E8F6EA', '#4FAF73'],
        ].map(([x, y, w, wall, roof], i) => (
          <g key={i}>
            <rect x={x as number} y={y as number} width={w as number} height={172 - (y as number)} rx="4" fill={wall as string} />
            <path d={`M${(x as number) - 4} ${y} h${(w as number) + 8} l-10 -16 h-${(w as number) - 12} Z`} fill={roof as string} />
            <rect x={(x as number) + 12} y={(y as number) + 16} width="16" height="16" rx="3" fill="#CFEAF6" />
            <rect x={(x as number) + (w as number) - 28} y={(y as number) + 16} width="16" height="16" rx="3" fill="#CFEAF6" />
          </g>
        ))}
        <Tree x={170} y={134} r={22} />
        <rect y="168" width="360" height="22" fill="#F1E7D6" />
        <rect y="190" width="360" height="40" fill="#C9C6D6" />
        <path d="M0 210 H360" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="18 14" />
      </>
    ),
    portao: (
      <>
        {sky}
        <rect x="20" y="70" width="190" height="104" rx="6" fill="#FFFFFF" />
        <path d="M10 72 L115 22 L220 72 Z" fill="#8A63D2" />
        <rect x="96" y="108" width="38" height="66" rx="6" fill="#C3A6EE" />
        <circle cx="126" cy="142" r="2.6" fill="#FFFFFF" />
        <rect x="38" y="96" width="38" height="32" rx="4" fill="#CFEAF6" />
        <rect x="152" y="96" width="38" height="32" rx="4" fill="#CFEAF6" />
        <rect y="172" width="360" height="58" fill="#A9DE9E" />
        <path d="M100 230 L118 174 H134 L152 230 Z" fill="#EEDFC0" />
        {/* portão */}
        <g>
          <rect x="230" y="128" width="120" height="6" rx="3" fill="#7A6BB0" />
          <rect x="230" y="160" width="120" height="6" rx="3" fill="#7A6BB0" />
          {[234, 250, 266, 282, 298, 314, 330, 346].map((x) => (
            <rect key={x} x={x} y="118" width="5" height="64" rx="2.5" fill="#8C7DC6" />
          ))}
        </g>
        <path d="M40 176 h22 l-3 16 h-16 Z M180 176 h22 l-3 16 h-16 Z" fill="#E98A6B" />
        <circle cx="51" cy="170" r="10" fill="#6CC08B" />
        <circle cx="191" cy="170" r="10" fill="#5DB57D" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 360 230" className="wk-scene-svg" aria-hidden="true">
      <defs>
        <linearGradient id="wk-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#BFE6FF" />
          <stop offset="1" stopColor="#EAF7FF" />
        </linearGradient>
      </defs>
      {body[id]}
    </svg>
  );
}

/** Onde o Lumbi fica em cada cena (em % da largura) e o que ele segura. */
const SCENE_PET: Record<PlaceId, { left: number; size: number; prop?: HamiProp }> = {
  cafe: { left: 42, size: 132 },
  parque: { left: 46, size: 134 },
  praca: { left: 56, size: 128, prop: 'livro' },
  padaria: { left: 36, size: 132 },
  quarteirao: { left: 66, size: 124 },
  portao: { left: 50, size: 122 },
};

// ---------- Tela ----------

type Phase = 'escolher' | 'indo' | 'chegou';

export function Walk({ onClose }: { onClose: () => void }) {
  const s = useApp();
  const pet = s.pet.name;
  const [phase, setPhase] = useState<Phase>('escolher');
  const [place, setPlace] = useState<Place>(PLACES[3]);
  const [useLoc, setUseLoc] = useState(false);
  const [paused, setPaused] = useState(false);
  // tempo andando: soma dos trechos sem pausa (funciona com a tela bloqueada)
  const [acc, setAcc] = useState(0);
  const [since, setSince] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [stayEnd, setStayEnd] = useState<number | null>(null);
  const [feel, setFeel] = useState<'leve' | 'igual' | 'cansada' | null>(null);
  const gps = useGps(useLoc && phase === 'indo', paused);
  const walking = phase === 'indo' && !paused;

  useEffect(() => {
    if (phase === 'escolher') return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [phase]);

  const secs = acc + (since ? (now - since) / 1000 : 0);
  const target = place.walk * 60;
  const meters = gps.meters;
  const estMeters = useLoc && gps.status === 'ok' ? meters : (secs / 60) * PACE;
  const p = Math.min(1, Math.max(secs / target, useLoc && gps.status === 'ok' ? meters / (place.walk * PACE) : 0));
  const pos = pointAt(place.route, p);
  const line = LINES[Math.floor(secs / 20) % LINES.length];

  // chegou sozinho quando a barrinha enche
  useEffect(() => {
    if (phase === 'indo' && p >= 1) arrive();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p >= 1, phase]);

  const start = () => {
    setAcc(0);
    setSince(Date.now());
    setNow(Date.now());
    setPaused(false);
    setFeel(null);
    setStayEnd(null);
    setPhase('indo');
    play('abrir');
  };
  const togglePause = () => {
    if (paused) {
      setSince(Date.now());
      setPaused(false);
    } else {
      setAcc(secs);
      setSince(null);
      setPaused(true);
    }
  };
  function arrive() {
    setAcc(secs);
    setSince(null);
    setPhase('chegou');
    play('festa');
  }
  const finish = () => {
    logWalk({ place: place.id, secs: Math.round(secs), meters: Math.round(estMeters), feel: feel ?? undefined });
    toast(feel === 'cansada' ? `Você saiu mesmo cansada. O ${pet} tem muito orgulho de você.` : `Passeio guardado! O ${pet} amou sair com você.`);
    play('pronto');
    onClose();
  };

  const monthWalks = useMemo(() => {
    const m = new Date().toISOString().slice(0, 7);
    return (s.walks ?? []).filter((w) => w.date.startsWith(m)).length;
  }, [s.walks]);

  if (phase === 'escolher') {
    const gentle = PLACES[0];
    return (
      <div className="wk" role="dialog" aria-modal="true" aria-label={`Passear com o ${pet}`}>
        <div className="wk-top">
          <button className="wk-round" onClick={onClose} aria-label="Fechar">
            <X size={22} />
          </button>
          <span className="wk-top-title">Passear com o {pet}</span>
          <span className="w-11" />
        </div>
        <div className="wk-scroll">
          <section className="wk-hero">
            <div className="wk-hero-map">
              <TownMap place={PLACES[3]} p={0.55} done={false} />
              <span className="wk-hero-pet" style={{ left: `${(pointAt(PLACES[3].route, 0.55)[0] / 360) * 100}%`, top: `${(pointAt(PLACES[3].route, 0.55)[1] / 420) * 100}%` }}>
                <PetHead />
              </span>
            </div>
            <h2>Leve o {pet} para passear</h2>
            <p>Escolha um lugar pertinho. Você anda de verdade e ele vai junto no mapa da cidade dele.</p>
            {monthWalks > 0 && (
              <span className="wk-count">
                {monthWalks} {monthWalks === 1 ? 'passeio' : 'passeios'} este mês
              </span>
            )}
          </section>

          <button className="wk-gentle" onClick={() => setPlace(gentle)} aria-pressed={place.id === gentle.id}>
            <PlaceIcon id={gentle.id} color={gentle.color} />
            <span className="min-w-0 flex-1 text-left">
              <small>Dia difícil? Comece pequeno</small>
              <b>{gentle.name}</b>
              <em>Só sair e {gentle.goal}. Já conta muito.</em>
            </span>
            <i className={place.id === gentle.id ? 'is-on' : ''} />
          </button>

          <p className="wk-label">Para onde vamos?</p>
          <div className="wk-places">
            {PLACES.slice(1).map((pl) => (
              <button key={pl.id} className="wk-place" onClick={() => setPlace(pl)} aria-pressed={place.id === pl.id} style={{ ['--wk-c' as string]: pl.color }}>
                <PlaceIcon id={pl.id} color={pl.color} />
                <b>{pl.name}</b>
                <small>
                  {pl.goal}
                  <br />~{pl.walk} min a pé
                </small>
              </button>
            ))}
          </div>

          <label className="wk-loc">
            <LocateFixed size={20} />
            <span className="min-w-0 flex-1">
              <b>Contar a distância</b>
              <small>Usa a localização só durante o passeio. Fica no seu celular.</small>
            </span>
            <input type="checkbox" checked={useLoc} onChange={(e) => setUseLoc(e.target.checked)} />
            <i aria-hidden="true" />
          </label>
          <p className="wk-safe">Na rua, olhe para a frente e não para o celular: o {pet} vai junto no bolso. Pode bloquear a tela, o tempo continua.</p>
        </div>
        <div className="wk-foot">
          <button className="wk-go" onClick={start} style={{ background: place.color }}>
            Sair com o {pet}: {place.name}
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'chegou') {
    const sp = SCENE_PET[place.id];
    const stayLeft = stayEnd ? Math.max(0, Math.ceil((stayEnd - now) / 1000)) : null;
    return (
      <div className="wk wk-arrive" role="dialog" aria-modal="true" aria-label={`Chegamos: ${place.name}`}>
        <div className="wk-top">
          <span className="w-11" />
          <span className="wk-top-title">{place.id === 'quarteirao' ? 'De volta em casa' : place.id === 'portao' ? 'Lá fora' : `Chegamos: ${place.name}`}</span>
          <button className="wk-round" onClick={finish} aria-label="Terminar">
            <X size={22} />
          </button>
        </div>
        <div className="wk-scroll">
          <div className="wk-scene">
            <Scene id={place.id} />
            <span className="wk-scene-pet" style={{ left: `${sp.left}%` }}>
              <Alive calm>
                <Hamster fur={s.pet.fur} phase={s.pet.phase} outfit={s.pet.outfit} size={sp.size} mood="feliz" prop={sp.prop} pose={place.id === 'parque' ? 'tchau' : undefined} label={`${pet} no passeio`} />
              </Alive>
            </span>
            <span className="wk-confetti" aria-hidden="true">
              {Array.from({ length: 14 }, (_, i) => (
                <i key={i} style={{ left: `${6 + i * 6.6}%`, animationDelay: `${(i % 5) * 0.12}s`, background: ['#FF9DBB', '#FFD166', '#7CD389', '#7FB8FF', '#C3A6EE'][i % 5] }} />
              ))}
            </span>
          </div>
          <div className="wk-done-stats">
            <Stat label="tempo" value={fmtTime(secs)} />
            <Stat label={useLoc && gps.status === 'ok' ? 'andados' : 'mais ou menos'} value={fmtKm(estMeters)} />
            <Stat label="passos" value={`~${Math.round(estMeters / 0.7).toLocaleString('pt-BR')}`} />
          </div>
          <p className="wk-tip">{place.tip}</p>
          {place.stay > 0 && (
            <button
              className={`wk-stay ${stayLeft === 0 ? 'is-done' : ''}`}
              onClick={() => !stayEnd && setStayEnd(Date.now() + place.stay * 60_000)}
              disabled={!!stayEnd}
            >
              {stayLeft === null ? `Ficar ${place.stay} minutinhos aqui com o ${pet}` : stayLeft > 0 ? `Curtindo o momento… ${fmtTime(stayLeft)}` : 'Que momento bom!'}
            </button>
          )}
          <p className="wk-label">Como você está agora?</p>
          <div className="wk-feel" role="radiogroup" aria-label="Como você está agora">
            {(
              [
                ['leve', 'Mais leve'],
                ['igual', 'Igual'],
                ['cansada', 'Sem energia'],
              ] as const
            ).map(([id, label]) => (
              <button key={id} role="radio" aria-checked={feel === id} className={feel === id ? 'is-on' : ''} onClick={() => setFeel(id)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="wk-foot">
          <button className="wk-go" onClick={finish} style={{ background: place.color }}>
            Terminar o passeio
          </button>
        </div>
      </div>
    );
  }

  // indo
  return (
    <div className="wk wk-going" role="dialog" aria-modal="true" aria-label={`Passeio: ${place.name}`}>
      <div className="wk-map">
        <TownMap place={place} p={p} done={false} />
        <span className={`wk-me ${walking ? 'is-walking' : ''}`} style={{ left: `${(pos[0] / 360) * 100}%`, top: `${(pos[1] / 420) * 100}%` }}>
          <i className="wk-pulse" aria-hidden="true" />
          <PetHead />
        </span>
        <div className="wk-top wk-top-float">
          <button className="wk-round" onClick={() => (confirm(`Encerrar o passeio? Tudo bem voltar antes: o que você andou já valeu.`) ? (setPhase('escolher'), setSince(null)) : null)} aria-label="Encerrar">
            <ChevronLeft size={24} />
          </button>
          <span className="wk-top-chip">
            <MapPin size={15} /> {place.name}
          </span>
          <span className="w-11" />
        </div>
      </div>
      <div className="wk-sheet">
        <div className="wk-buddy">
          <span className="wk-buddy-pet">
            <WalkLumbi fur={s.pet.fur} width={70} walking={walking} />
          </span>
          <p className="wk-bubble">{paused ? `Pausa! O ${pet} espera você.` : line}</p>
        </div>
        <div className="wk-stats">
          <Stat label="tempo" value={fmtTime(secs)} />
          <Stat label={useLoc ? (gps.status === 'ok' ? 'distância' : gps.status === 'pedindo' ? 'achando o GPS' : 'sem GPS') : 'distância'} value={useLoc && gps.status === 'ok' ? fmtKm(meters) : useLoc ? '—' : `~${fmtKm(estMeters)}`} />
          <Stat label="passos" value={`~${Math.round(estMeters / 0.7).toLocaleString('pt-BR')}`} />
        </div>
        <div className="wk-track" aria-label={`${Math.round(p * 100)}% do caminho`}>
          <div className="wk-track-row">
            <span>Casa</span>
            <span>{place.id === 'quarteirao' ? 'Casa de novo' : place.name}</span>
          </div>
          <div className="wk-bar">
            <i style={{ width: `${p * 100}%`, background: place.color }} />
            <span className="wk-bar-pet" style={{ left: `${p * 100}%` }}>
              <PetHead small />
            </span>
          </div>
        </div>
        <div className="wk-actions">
          <button className="wk-ghost" onClick={togglePause}>
            {paused ? <Play size={18} /> : <Pause size={18} />} {paused ? 'Continuar' : 'Pausar'}
          </button>
          <button className="wk-go" onClick={arrive} disabled={secs < 15} style={{ background: place.color }}>
            {place.id === 'quarteirao' ? 'Voltei!' : 'Chegamos!'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <span className="wk-stat">
      <b>{value}</b>
      <small>{label}</small>
    </span>
  );
}

/** Cabecinha do Lumbi para o mapa (marcador de posição). */
function PetHead({ small }: { small?: boolean }) {
  const s = useApp();
  return (
    <span className={`wk-head ${small ? 'is-small' : ''}`}>
      <Hamster fur={s.pet.fur} phase={s.pet.phase} outfit={{ ...s.pet.outfit, roupa: null, acessorio: null, efeito: null }} size={small ? 44 : 64} idle={false} label="" />
    </span>
  );
}
