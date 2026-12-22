// Parcão dos amigos: um parque de cachorro (cerquinha, placa de osso, potinhos, bolinha), com o seu Lumbi na
// casinha grande do meio e cada amigo morando na sua casinha de cachorro. As casinhas vazias mostram
// uma carinha tracejada com "+" para convidar. Embaixo, o prêmio do próximo amigo e o menu de adicionar.
import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Gift, Plus, QrCode, ScanLine, Search, Share2 } from 'lucide-react';
import qrcode from 'qrcode-generator';
import { Hamster } from './Hamster';
import { Alive } from './LivePet';
import { Glyph } from './art';
import { Seed, Sheet, toast } from './ui';
import { Avatar } from '../screens/social/Post';
import { friendRewardClaimed, useApp } from '../lib/store';
import { FRIEND_LADDER } from '../shared/game';
import { inviteLink, shareInvite } from '../lib/social/invite';
import type { Profile } from '../lib/social/types';

/** Cantinhos do prédio (em % da cena): os 5 primeiros amigos. */
const SLOTS = [
  { x: 20, y: 73 },
  { x: 80, y: 73 },
  { x: 22, y: 38 },
  { x: 78, y: 38 },
  { x: 50, y: 16 },
];
// (cada cantinho fica na porta de uma casinha de cachorro do parque)

/** Cantinho vazio: carinha de cachorro tracejada com "+". */
function Sign() {
  return (
    <svg viewBox="0 0 80 70" width="68" height="60" aria-hidden="true">
      <path d="M20 22c-8-4-14 2-13 12 1 7 5 10 8 9M60 22c8-4 14 2 13 12-1 7-5 10-8 9" fill="rgba(255,255,255,0.6)" stroke="#B07A52" strokeWidth="2.5" strokeDasharray="5 4" strokeLinecap="round" />
      <ellipse cx="40" cy="38" rx="24" ry="22" fill="rgba(255,255,255,0.6)" stroke="#B07A52" strokeWidth="2.5" strokeDasharray="5 4" />
      <path d="M40 30v16M32 38h16" stroke="#B07A52" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** Casinha de cachorro de madeira (centro da porta em x, y): telhado, plaquinha de osso e a porta em arco. */
function DogHouse({ x, y, w, wall, roof }: { x: number; y: number; w: number; wall: string; roof: string }) {
  const h = w * 0.62;
  const top = y - h * 0.62;
  const base = y + h * 0.42;
  const dw = w * 0.5;
  return (
    <g>
      <ellipse cx={x} cy={base + 4} rx={w * 0.62} ry={7} fill="rgba(60,90,40,0.22)" />
      <rect x={x - w / 2} y={top} width={w} height={base - top} rx={6} fill={wall} />
      {[0.28, 0.52, 0.76].map((t) => (
        <path key={t} d={`M${x - w / 2} ${top + (base - top) * t} H${x + w / 2}`} stroke="rgba(0,0,0,0.07)" strokeWidth="2" />
      ))}
      <path d={`M${x - w / 2 - 10} ${top + 6} L${x} ${top - w * 0.42} L${x + w / 2 + 10} ${top + 6} Z`} fill={roof} stroke={roof} strokeWidth="8" strokeLinejoin="round" />
      <path d={`M${x - w / 2 - 6} ${top + 4} L${x} ${top - w * 0.36}`} stroke="rgba(255,255,255,0.35)" strokeWidth="4" strokeLinecap="round" />
      <path d={`M${x - dw / 2} ${base} V${y - dw * 0.15} a${dw / 2} ${dw / 2} 0 0 1 ${dw} 0 V${base} Z`} fill="#5A3826" />
      {/* plaquinha de osso em cima da porta */}
      <g transform={`translate(${x} ${top - w * 0.12})`}>
        <path d="M-12 -3 H12 M-12 3 H12" stroke="#FFF6E2" strokeWidth="6" strokeLinecap="round" />
        {[-1, 1].map((sd) => [-1, 1].map((sv) => <circle key={`${sd}${sv}`} cx={sd * 13} cy={sv * 3.4} r={4.2} fill="#FFF6E2" />))}
      </g>
    </g>
  );
}

function Scenery() {
  return (
    <svg className="ft-bg" viewBox="0 0 390 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {/* céu, sol e nuvens */}
      <defs>
        <linearGradient id="ftSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9FD8FF" />
          <stop offset="1" stopColor="#E4F5FF" />
        </linearGradient>
      </defs>
      <rect width="390" height="460" fill="url(#ftSky)" />
      <circle cx="338" cy="44" r="22" fill="#FFE27A" />
      <circle cx="338" cy="44" r="32" fill="#FFE27A" opacity="0.3" />
      {[[70, 40, 1], [250, 26, 0.8]].map(([x, y, k], i) => (
        <g key={i} fill="#fff" transform={`translate(${x} ${y}) scale(${k})`}>
          <ellipse cx="0" cy="8" rx="30" ry="11" />
          <circle cx="-10" cy="2" r="12" />
          <circle cx="8" cy="-2" r="15" />
        </g>
      ))}
      {/* colinas ao fundo e o morrinho da casinha de cima */}
      <ellipse cx="80" cy="190" rx="170" ry="70" fill="#B9E3A0" />
      <ellipse cx="330" cy="196" rx="160" ry="66" fill="#AEDD94" />
      <ellipse cx="195" cy="106" rx="92" ry="34" fill="#9CD483" />
      {/* árvores redondinhas */}
      {[[350, 120, 26], [128, 112, 16], [262, 110, 17]].map(([x, y, r], i) => (
        <g key={i}>
          <rect x={x - 4} y={y} width="8" height={r * 1.1} rx="3" fill="#9A6A44" />
          <circle cx={x} cy={y - r * 0.2} r={r} fill="#6FBF6A" />
          <circle cx={x - r * 0.35} cy={y - r * 0.5} r={r * 0.4} fill="#8ED07F" />
        </g>
      ))}
      {/* gramado do parque */}
      <rect y="206" width="390" height="254" fill="#8FCB74" />
      <rect y="206" width="390" height="10" fill="#A6D88C" />
      {/* cerquinha branca */}
      <g>
        <rect x="0" y="196" width="390" height="7" rx="3" fill="#FFFFFF" />
        <rect x="0" y="214" width="390" height="7" rx="3" fill="#FFFFFF" />
        {Array.from({ length: 21 }, (_, i) => (
          <path key={i} d={`M${i * 19 + 2} 230 V190 L${i * 19 + 8} 182 L${i * 19 + 14} 190 V230 Z`} fill="#FFFFFF" stroke="#E3E8EE" strokeWidth="1.2" />
        ))}
      </g>
      {/* trilha de patinhas até a casinha do Lumbi */}
      {[[196, 446], [178, 426], [198, 406], [180, 386]].map(([x, y], i) => (
        <g key={i} fill="#79B862">
          <ellipse cx={x} cy={y} rx="6" ry="5" />
          <circle cx={x - 6} cy={y - 7} r="2.4" />
          <circle cx={x - 2} cy={y - 10} r="2.4" />
          <circle cx={x + 2.5} cy={y - 10} r="2.4" />
          <circle cx={x + 6.5} cy={y - 7} r="2.4" />
        </g>
      ))}
      {/* placa de osso do parque */}
      <g transform="translate(66 70)">
        <rect x="-3" y="0" width="6" height="52" rx="3" fill="#9A6A44" />
        <path d="M-34 -10 H34 M-34 6 H34" stroke="#FFF6E2" strokeWidth="18" strokeLinecap="round" />
        {[-1, 1].map((sd) => [-1, 1].map((sv) => <circle key={`${sd}${sv}`} cx={sd * 38} cy={-2 + sv * 9} r={11} fill="#FFF6E2" />))}
        <text x="0" y="2" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#9A6A44" fontFamily="inherit">PARCÃO</text>
      </g>
      {/* casinhas dos amigos (nos cantinhos) e a casinha grande do Lumbi */}
      <DogHouse x={195} y={62} w={70} wall="#9EC4FF" roof="#5C7FD6" />
      <DogHouse x={95} y={163} w={78} wall="#FFD27A" roof="#E58E3E" />
      <DogHouse x={295} y={163} w={78} wall="#B9E3C6" roof="#4FA37A" />
      <DogHouse x={88} y={322} w={84} wall="#FFB9CF" roof="#E0668F" />
      <DogHouse x={302} y={322} w={84} wall="#D9C8FF" roof="#8C6FD8" />
      <DogHouse x={195} y={268} w={124} wall="#F2A65A" roof="#C0583F" />
      {/* potinhos de água e ração, bolinha, ossinho e hidrante */}
      <g>
        <ellipse cx="250" cy="372" rx="16" ry="5" fill="#3F7FD0" />
        <path d="M234 366 H266 L262 376 H238 Z" fill="#5B9BEA" />
        <ellipse cx="250" cy="366" rx="16" ry="4.5" fill="#BFE6FF" />
        <ellipse cx="142" cy="374" rx="16" ry="5" fill="#C9405F" />
        <path d="M126 368 H158 L154 378 H130 Z" fill="#E8607A" />
        <ellipse cx="142" cy="368" rx="16" ry="4.5" fill="#B9773E" />
        {[[-7, 367], [0, 366], [7, 367], [-3, 369], [4, 369]].map(([dx, y], i) => <circle key={i} cx={142 + dx} cy={y} r="2.2" fill="#8A5528" />)}
      </g>
      <g>
        <circle cx="36" cy="262" r="11" fill="#E8F45A" />
        <path d="M26 258 Q36 266 46 258 M26 266 Q36 258 46 266" stroke="#FFFFFF" strokeWidth="2" fill="none" />
      </g>
      <g transform="translate(360 402) rotate(-20)">
        <path d="M-12 0 H12" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
        {[-1, 1].map((sd) => [-1, 1].map((sv) => <circle key={`${sd}${sv}`} cx={sd * 13} cy={sv * 3.4} r={4.4} fill="#FFFFFF" />))}
      </g>
      <g transform="translate(26 400)">
        <rect x="-9" y="-6" width="18" height="30" rx="4" fill="#E8505B" />
        <path d="M-11 -6 Q0 -22 11 -6 Z" fill="#E8505B" />
        <rect x="-15" y="2" width="30" height="7" rx="3.5" fill="#C93A46" />
        <rect x="-12" y="22" width="24" height="6" rx="2" fill="#C93A46" />
      </g>
      {/* florzinhas no gramado */}
      {[[54, 300], [360, 268], [236, 430], [128, 248], [262, 240], [370, 360], [20, 340]].map(([x, y], i) => (
        <g key={i}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 3.4} cy={y + Math.sin((a * Math.PI) / 180) * 3.4} r="2.6" fill={['#FFFFFF', '#FFB9CF', '#FFE27A'][i % 3]} />
          ))}
          <circle cx={x} cy={y} r="1.8" fill="#F2A65A" />
        </g>
      ))}
    </svg>
  );
}

export function FriendTree({ me, friends, onAdd, onOpenProfile }: { me: Profile | null; friends: Profile[]; onAdd: () => void; onOpenProfile: (id: string) => void }) {
  const s = useApp();
  const shown = friends.slice(0, SLOTS.length);
  const next = FRIEND_LADDER.findIndex((_, i) => !friendRewardClaimed(s, i + 1));
  return (
    <div className="grid gap-3">
      <section className="ft ft-house" aria-label="Parcão dos amigos">
        <Scenery />
        {SLOTS.map((p, i) => {
          const f = shown[i];
          return (
            <div key={i} className="ft-slot" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
              {f ? (
                <button className="ft-friend" onClick={() => onOpenProfile(f.id)} aria-label={`Perfil de ${f.name}`}>
                  <Avatar pet={f.pet} id={f.id} size={58} ring />
                  <b>{f.pet.name}</b>
                  <small>{f.name}</small>
                </button>
              ) : (
                <button className="ft-sign" onClick={onAdd} aria-label="Lugar vazio: adicionar amigo">
                  <Sign />
                </button>
              )}
            </div>
          );
        })}
        {friends.length > SLOTS.length && <span className="ft-more">+{friends.length - SLOTS.length} amigos</span>}
        <div className="ft-me">
          <Alive>
            <Hamster fur={s.pet.fur} phase={s.pet.phase} outfit={s.pet.outfit} size={92} label={s.pet.name} />
          </Alive>
          <b>{s.pet.name}</b>
          <small>{me?.name ?? s.profile.name}</small>
        </div>
        <button className="ft-add" onClick={onAdd}>
          <span className="ft-add-plus">
            <Plus size={18} strokeWidth={3.5} />
          </span>
          Convide amigos para se mudarem!
        </button>
      </section>
      {next >= 0 && (
        <button className="ft-reward" onClick={onAdd}>
          <span className="ft-reward-shine" aria-hidden="true" />
          <span className="ft-reward-ico" aria-hidden="true">
            <span className="ft-gift"><Glyph e="🎁" size={40} /></span>
            <span className="ft-gift-spark">✦</span>
          </span>
          <span className="min-w-0 flex-1 text-left">
            <small>Prêmio do {next + 1}º amigo</small>
            <b>
              Convide e ganhe <span className="ft-reward-amt"><Seed size={16} /> {FRIEND_LADDER[next]}</span>
            </b>
            <span className="ft-reward-steps" aria-label={`${next} de ${FRIEND_LADDER.length} prêmios pegos`}>
              {FRIEND_LADDER.map((_, k) => (
                <i key={k} className={k < next ? 'is-got' : k === next ? 'is-next' : ''} />
              ))}
            </span>
          </span>
          <span className="ft-reward-go" aria-hidden="true">
            <ChevronRight size={22} strokeWidth={3} />
          </span>
        </button>
      )}
    </div>
  );
}

/** Menu verde de adicionar: convidar (com prêmio), digitar código ou QR code. */
export function AddFriendMenu({ open, me, server, onClose, onCode }: { open: boolean; me: Profile | null; server: boolean; onClose: () => void; onCode: () => void }) {
  const [qr, setQr] = useState(false);
  return (
    <>
      <Sheet open={open && !qr} onClose={onClose} title="Adicionar amigos" className="sheet-green">
        <div className="grid gap-3 pb-2 pt-1">
          <button
            className="am-card am-wide"
            onClick={async () => {
              if (!me) return;
              const msg = await shareInvite(me.code, server);
              if (msg) toast(msg);
            }}
          >
            <Gift size={34} className="text-[#d9443f]" />
            <b>Convide seus amigos</b>
            <small>Ganhe lumis quando eles entrarem!</small>
          </button>
          <div className="grid grid-cols-2 gap-3">
            <button className="am-card" onClick={onCode}>
              <Search size={30} className="text-[#5b8bd6]" />
              <b>Digitar código</b>
            </button>
            <button className="am-card" onClick={() => setQr(true)} disabled={!me}>
              <QrCode size={30} className="text-[#5d5a6e]" />
              <b>QR code</b>
            </button>
          </div>
          {me && (
            <p className="text-center text-[13px] font-bold text-white/85">
              Seu código: <span className="tracking-wide">{me.code}</span>
            </p>
          )}
        </div>
      </Sheet>
      <QrSheet open={open && qr} me={me} server={server} onClose={() => setQr(false)} onScanned={() => (setQr(false), onClose())} />
    </>
  );
}

function QrSheet({ open, me, server, onClose, onScanned }: { open: boolean; me: Profile | null; server: boolean; onClose: () => void; onScanned: () => void }) {
  const [scan, setScan] = useState(false);
  const svg = useMemo(() => {
    if (!me) return '';
    const q = qrcode(0, 'M');
    q.addData(server ? inviteLink(me.code) : me.code);
    q.make();
    return q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
  }, [me, server]);
  useEffect(() => {
    if (!open) setScan(false);
  }, [open]);
  return (
    <Sheet open={open} onClose={onClose} title="QR code" className="sheet-green">
      <div className="grid justify-items-center gap-3 pb-2 pt-1 text-center">
        {scan ? (
          <Scanner onDone={onScanned} onCancel={() => setScan(false)} />
        ) : (
          <>
            <div className="am-qr" dangerouslySetInnerHTML={{ __html: svg }} role="img" aria-label={`QR code do seu convite (${me?.code ?? ''})`} />
            <p className="font-display text-[20px] font-bold tracking-wide text-white">{me?.code}</p>
            <p className="max-w-[300px] text-[14px] font-bold text-white/85">Peça para o seu amigo apontar a câmera do celular para este código. O convite abre direto no Lumbi.</p>
            <button className="am-card am-row" onClick={() => setScan(true)}>
              <ScanLine size={24} className="text-[#5d5a6e]" />
              <b>Ler o QR de um amigo</b>
            </button>
            <button className="am-card am-row" onClick={async () => me && toast((await shareInvite(me.code, server)) || 'Convite enviado!')}>
              <Share2 size={22} className="text-[#5d5a6e]" />
              <b>Mandar o convite</b>
            </button>
          </>
        )}
      </div>
    </Sheet>
  );
}

type Detector = { detect: (src: CanvasImageSource) => Promise<{ rawValue: string }[]> };

/** Lê o QR de um amigo com a câmera (onde o navegador tem leitor de QR). */
function Scanner({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [msg, setMsg] = useState('Abrindo a câmera…');
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  useEffect(() => {
    const BD = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
    if (!BD || !navigator.mediaDevices?.getUserMedia) {
      setMsg('Este celular não lê QR aqui dentro. Use a câmera do próprio celular: o convite abre o Lumbi sozinho.');
      return;
    }
    if (!video) return;
    let stream: MediaStream | null = null;
    let stop = false;
    const det = new BD({ formats: ['qr_code'] });
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        video.srcObject = stream;
        await video.play();
        setMsg('Aponte para o QR code do seu amigo.');
        while (!stop) {
          const codes = await det.detect(video).catch(() => []);
          const raw = codes[0]?.rawValue;
          const m = raw?.match(/amigo(?:=|%3D)([\w-]{4,20})/i) ?? raw?.match(/^(HAMI-[\w]{6})$/i);
          if (m) {
            location.hash = `amigo=${m[1]}`;
            onDone();
            return;
          }
          await new Promise((r) => setTimeout(r, 300));
        }
      } catch {
        setMsg('Não deu para abrir a câmera. Confira a permissão ou use a câmera do próprio celular.');
      }
    })();
    return () => {
      stop = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [video, onDone]);
  return (
    <div className="grid w-full justify-items-center gap-3">
      <video ref={setVideo} className="am-video" muted playsInline />
      <p className="max-w-[300px] text-[14px] font-bold text-white/90">{msg}</p>
      <button className="am-card am-row" onClick={onCancel}>
        <b>Voltar</b>
      </button>
    </div>
  );
}
