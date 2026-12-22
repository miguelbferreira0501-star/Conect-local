// Parcão dos amigos: um parque de cachorro (placa de osso, potinhos, bolinha, hidrante), com o seu Lumbi na
// frente da casinha dele e cada amigo morando na sua casinha de cachorro (as de trás menores, por estarem mais
// longe). As casinhas vazias têm um "+" na porta para convidar. Embaixo, o prêmio do próximo amigo.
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

/** Tamanho da cena (unidades do desenho): a cena mantém essa proporção, então as casinhas e os amigos se alinham. */
const W = 390;
const H = 420;
/**
 * As casinhas dos 5 primeiros amigos (centro da porta em x, y; largura w): duas na frente, nas laterais, e três
 * menores lá atrás (mais longe, por isso menores). A do Lumbi fica no meio, na frente.
 */
const HOUSES = [
  { x: 64, y: 300, w: 92, wall: '#FFB9CF', roof: '#E0668F', back: false },
  { x: 326, y: 300, w: 92, wall: '#D9C8FF', roof: '#8C6FD8', back: false },
  { x: 74, y: 172, w: 72, wall: '#FFD27A', roof: '#E58E3E', back: true },
  { x: 316, y: 172, w: 72, wall: '#B9E3C6', roof: '#4FA37A', back: true },
  { x: 195, y: 158, w: 72, wall: '#9EC4FF', roof: '#5C7FD6', back: true },
];
const ME = { x: 195, y: 286, w: 104, wall: '#F2A65A', roof: '#C0583F' };
/** Onde o Lumbi pisa (logo na frente da porta da casinha dele). */
const ME_FEET = 326;

/** Casinha de cachorro de madeira (centro da porta em x, y): telhado, plaquinha de osso e a porta em arco. */
function DogHouse({ x, y, w, wall, roof }: { x: number; y: number; w: number; wall: string; roof: string }) {
  const h = w * 0.62;
  const top = y - h * 0.62;
  const base = y + h * 0.42;
  const dw = w * 0.5;
  return (
    <g>
      <ellipse cx={x} cy={base + 2} rx={w * 0.6} ry={w * 0.07} fill="rgba(50,90,40,0.22)" />
      <rect x={x - w / 2} y={top} width={w} height={base - top} rx={w * 0.07} fill={wall} />
      {[0.3, 0.55, 0.8].map((t) => (
        <path key={t} d={`M${x - w / 2} ${top + (base - top) * t} H${x + w / 2}`} stroke="rgba(0,0,0,0.07)" strokeWidth={w * 0.022} />
      ))}
      <path d={`M${x - w / 2 - w * 0.1} ${top + w * 0.06} L${x} ${top - w * 0.42} L${x + w / 2 + w * 0.1} ${top + w * 0.06} Z`} fill={roof} stroke={roof} strokeWidth={w * 0.08} strokeLinejoin="round" />
      <path d={`M${x - w / 2 - w * 0.05} ${top + w * 0.04} L${x} ${top - w * 0.35}`} stroke="rgba(255,255,255,0.35)" strokeWidth={w * 0.04} strokeLinecap="round" />
      <path d={`M${x - dw / 2} ${base} V${y - dw * 0.15} a${dw / 2} ${dw / 2} 0 0 1 ${dw} 0 V${base} Z`} fill="#5A3826" />
      <g transform={`translate(${x} ${top - w * 0.13}) scale(${w / 100})`}>
        <path d="M-12 -3 H12 M-12 3 H12" stroke="#FFF6E2" strokeWidth="6" strokeLinecap="round" />
        {[-1, 1].map((sd) => [-1, 1].map((sv) => <circle key={`${sd}${sv}`} cx={sd * 13} cy={sv * 3.4} r={4.2} fill="#FFF6E2" />))}
      </g>
    </g>
  );
}

const Paw = ({ x, y, c }: { x: number; y: number; c: string }) => (
  <g fill={c}>
    <ellipse cx={x} cy={y} rx="5.4" ry="4.6" />
    <circle cx={x - 5.6} cy={y - 6.4} r="2.2" />
    <circle cx={x - 1.8} cy={y - 9.2} r="2.2" />
    <circle cx={x + 2.2} cy={y - 9.2} r="2.2" />
    <circle cx={x + 6} cy={y - 6.4} r="2.2" />
  </g>
);

function Scenery() {
  return (
    <svg className="ft-bg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs>
        <linearGradient id="ftSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9FD8FF" />
          <stop offset="1" stopColor="#E4F5FF" />
        </linearGradient>
        <linearGradient id="ftGrass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9ED486" />
          <stop offset="1" stopColor="#7DC266" />
        </linearGradient>
      </defs>
      {/* céu, sol e nuvens */}
      <rect width={W} height={H} fill="url(#ftSky)" />
      <circle cx="340" cy="40" r="20" fill="#FFE27A" />
      <circle cx="340" cy="40" r="30" fill="#FFE27A" opacity="0.3" />
      {[[150, 34, 0.9], [262, 60, 0.7]].map(([x, y, k], i) => (
        <g key={i} fill="#fff" transform={`translate(${x} ${y}) scale(${k})`}>
          <ellipse cx="0" cy="8" rx="30" ry="11" />
          <circle cx="-10" cy="2" r="12" />
          <circle cx="8" cy="-2" r="15" />
        </g>
      ))}
      {/* colinas e a fileira de arbustos no fim do parque (o horizonte) */}
      <ellipse cx="60" cy="160" rx="170" ry="56" fill="#B9E3A0" />
      <ellipse cx="340" cy="164" rx="160" ry="52" fill="#AEDD94" />
      {[[358, 110, 22], [26, 116, 18], [252, 120, 14]].map(([x, y, r], i) => (
        <g key={i}>
          <rect x={x - 3} y={y} width="6" height={r} rx="3" fill="#9A6A44" />
          <circle cx={x} cy={y - r * 0.2} r={r} fill="#6FBF6A" />
          <circle cx={x - r * 0.35} cy={y - r * 0.5} r={r * 0.4} fill="#8ED07F" />
        </g>
      ))}
      <rect y="150" width={W} height={H - 150} fill="url(#ftGrass)" />
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} cx={i * 30 + 4} cy={150} r={i % 2 ? 15 : 12} fill={i % 3 ? '#86C66F' : '#79BD62'} />
      ))}
      {/* placa de osso do parque */}
      <g transform="translate(46 76)">
        <rect x="-3" y="0" width="6" height="56" rx="3" fill="#9A6A44" />
        <path d="M-30 -9 H30 M-30 5 H30" stroke="#FFF6E2" strokeWidth="16" strokeLinecap="round" />
        {[-1, 1].map((sd) => [-1, 1].map((sv) => <circle key={`${sd}${sv}`} cx={sd * 34} cy={-2 + sv * 8} r={10} fill="#FFF6E2" />))}
        <text x="0" y="2.4" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#9A6A44" fontFamily="inherit">PARCÃO</text>
      </g>
      {/* trilha de patinhas que chega na casinha do Lumbi */}
      {[[200, 412], [186, 398], [202, 384], [188, 370]].map(([x, y], i) => <Paw key={i} x={x} y={y} c="#6DB056" />)}
      {/* casinhas: as de trás primeiro (ficam atrás das da frente) */}
      {HOUSES.filter((h) => h.back).map((h, i) => <DogHouse key={`b${i}`} {...h} />)}
      {HOUSES.filter((h) => !h.back).map((h, i) => <DogHouse key={`f${i}`} {...h} />)}
      <DogHouse {...ME} />
      {/* potinhos de água e ração dos dois lados do Lumbi */}
      <g>
        <ellipse cx="256" cy="336" rx="14" ry="4.5" fill="#3F7FD0" />
        <path d="M242 331 H270 L266 340 H246 Z" fill="#5B9BEA" />
        <ellipse cx="256" cy="331" rx="14" ry="4" fill="#BFE6FF" />
        <ellipse cx="134" cy="336" rx="14" ry="4.5" fill="#C9405F" />
        <path d="M120 331 H148 L144 340 H124 Z" fill="#E8607A" />
        <ellipse cx="134" cy="331" rx="14" ry="4" fill="#B9773E" />
        {[[-6, 330], [0, 329], [6, 330], [-3, 332], [3, 332]].map(([dx, y], i) => <circle key={i} cx={134 + dx} cy={y} r="2" fill="#8A5528" />)}
      </g>
      {/* bolinha, ossinho e hidrante */}
      <g>
        <circle cx="140" cy="214" r="9" fill="#E8F45A" />
        <path d="M132 211 Q140 217 148 211 M132 217 Q140 211 148 217" stroke="#FFFFFF" strokeWidth="1.8" fill="none" />
      </g>
      <g transform="translate(262 222) rotate(-20)">
        <path d="M-10 0 H10" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
        {[-1, 1].map((sd) => [-1, 1].map((sv) => <circle key={`${sd}${sv}`} cx={sd * 11} cy={sv * 3} r={3.8} fill="#FFFFFF" />))}
      </g>
      <g transform="translate(366 368)">
        <rect x="-8" y="-6" width="16" height="26" rx="4" fill="#E8505B" />
        <path d="M-10 -6 Q0 -20 10 -6 Z" fill="#E8505B" />
        <rect x="-13" y="1" width="26" height="6" rx="3" fill="#C93A46" />
        <rect x="-11" y="19" width="22" height="5" rx="2" fill="#C93A46" />
      </g>
      {/* florzinhas no gramado */}
      {[[22, 380], [118, 396], [280, 402], [350, 210], [30, 226], [236, 376], [180, 206]].map(([x, y], i) => (
        <g key={i}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 3.2} cy={y + Math.sin((a * Math.PI) / 180) * 3.2} r="2.4" fill={['#FFFFFF', '#FFB9CF', '#FFE27A'][i % 3]} />
          ))}
          <circle cx={x} cy={y} r="1.6" fill="#F2A65A" />
        </g>
      ))}
    </svg>
  );
}

const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(2)}%`;

export function FriendTree({ me, friends, onAdd, onOpenProfile }: { me: Profile | null; friends: Profile[]; onAdd: () => void; onOpenProfile: (id: string) => void }) {
  const s = useApp();
  const shown = friends.slice(0, HOUSES.length);
  const next = FRIEND_LADDER.findIndex((_, i) => !friendRewardClaimed(s, i + 1));
  return (
    <div className="grid gap-3">
      <section className="ft ft-house ft-park" aria-label="Parcão dos amigos">
        <Scenery />
        {HOUSES.map((h, i) => {
          const f = shown[i];
          // a porta ocupa metade da largura da casinha: o amigo (ou o "+") fica bem na porta
          const door = `calc(${pct(h.w * 0.5, W)} * 1)`;
          return (
            <div key={i} className={`ft-slot ${h.back ? 'is-back' : ''}`} style={{ left: pct(h.x, W), top: pct(h.y, H) }}>
              {f ? (
                <button className="ft-friend" onClick={() => onOpenProfile(f.id)} aria-label={`Perfil de ${f.name}`}>
                  <Avatar pet={f.pet} id={f.id} size={h.back ? 42 : 52} ring />
                  <b>{f.pet.name}</b>
                </button>
              ) : (
                <button className="ft-door" style={{ width: door }} onClick={onAdd} aria-label="Casinha vazia: convidar um amigo">
                  <Plus strokeWidth={3.4} />
                </button>
              )}
            </div>
          );
        })}
        {friends.length > HOUSES.length && <span className="ft-more">+{friends.length - HOUSES.length} amigos</span>}
        <div className="ft-me" style={{ left: '50%', top: pct(ME_FEET, H) }}>
          <span className="ft-me-pet">
            <Alive>
              <Hamster fur={s.pet.fur} phase={s.pet.phase} outfit={s.pet.outfit} size={84} label={s.pet.name} />
            </Alive>
          </span>
          <b>{s.pet.name}</b>
          <small>{me?.name ?? s.profile.name}</small>
        </div>
      </section>
      <button className="ft-add ft-add-out" onClick={onAdd}>
        <span className="ft-add-plus">
          <Plus size={18} strokeWidth={3.5} />
        </span>
        Convide amigos para se mudarem!
      </button>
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
