// Aba Amigos: a clareira onde os Lumbis dos amigos passeiam, o botão de convidar e o prêmio do próximo amigo.
// Também mora aqui o menu verde de adicionar amigos (convite, código e QR).
import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Gift, Maximize2, Plus, QrCode, ScanLine, Search, Share2 } from 'lucide-react';
import qrcode from 'qrcode-generator';
import { Glyph } from './art';
import { Seed, Sheet, toast } from './ui';
import { friendRewardClaimed, useApp } from '../lib/store';
import { FRIEND_LADDER } from '../shared/game';
import { inviteLink, shareInvite } from '../lib/social/invite';
import type { Profile } from '../lib/social/types';
import { abrirClareira } from './quintal/abrir';
import { bichosDe, Palco } from './quintal/Palco';
import { skyOf } from './Scene';

/** A clareira viva dentro da aba Amigos: os Lumbis passeando. Tocar abre em tela cheia. */
export function FriendTree({ friends, onAdd }: { friends: Profile[]; onAdd: () => void }) {
  const s = useApp();
  const next = FRIEND_LADDER.findIndex((_, i) => !friendRewardClaimed(s, i + 1));
  const bichos = useMemo(() => bichosDe(s.pet, friends), [s.pet, friends]);
  return (
    <div className="grid gap-3">
      <section className="lg-janela" aria-label="Clareira dos amigos">
        {/* só enfeite: quem responde ao toque é o botão por cima (inert: fora do teclado e do leitor de tela) */}
        <div {...({ inert: '' } as object)}>
          <Palco time={skyOf()} bichos={bichos} rodape={14} />
        </div>
        <button className="lg-abrir" onClick={abrirClareira} aria-label="Abrir a clareira dos amigos em tela cheia">
          <span>
            <Maximize2 size={20} strokeWidth={2.6} />
          </span>
        </button>
      </section>
      <button className="ft-add ft-add-out" onClick={onAdd}>
        <span className="ft-add-plus">
          <Plus size={18} strokeWidth={3.5} />
        </span>
        {friends.length ? 'Convidar mais amigos' : 'Convidar um amigo'}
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
export function AddFriendMenu({ open, me, server, onClose, onCode, top }: { top?: boolean; open: boolean; me: Profile | null; server: boolean; onClose: () => void; onCode: () => void }) {
  const [qr, setQr] = useState(false);
  return (
    <>
      <Sheet open={open && !qr} onClose={onClose} title="Adicionar amigos" className="sheet-green" top={top}>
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
      <QrSheet top={top} open={open && qr} me={me} server={server} onClose={() => setQr(false)} onScanned={() => (setQr(false), onClose())} />
    </>
  );
}

function QrSheet({ open, me, server, onClose, onScanned, top }: { top?: boolean; open: boolean; me: Profile | null; server: boolean; onClose: () => void; onScanned: () => void }) {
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
    <Sheet open={open} onClose={onClose} title="QR code" className="sheet-green" top={top}>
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
