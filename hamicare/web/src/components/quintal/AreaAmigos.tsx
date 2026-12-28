// Clareira dos amigos em tela cheia: os Lumbis dos amigos passeiam com o seu, e daqui a pessoa convida mais gente.
// Só existe na área de amigos (e nos botões de convidar); o "lá fora" do Início é outra coisa (components/fora).
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, CircleHelp } from 'lucide-react';
import { useApp } from '../../lib/store';
import { socialBlocked, syncProfile, useSocial } from '../../lib/social';
import type { FriendState, Profile } from '../../lib/social/types';
import { AddFriend } from '../../screens/Friends';
import { ProfilePage } from '../../screens/social/Profile';
import { FRIEND_LADDER } from '../../shared/game';
import { play } from '../../lib/sound';
import { AddFriendMenu } from '../FriendTree';
import { Hamster } from '../Hamster';
import { skyOf, type SkyTime } from '../Scene';
import { Sheet, toast } from '../ui';
import { setOpener } from './abrir';
import { bichosDe, Palco } from './Palco';

/** `onAmigos` leva para a aba Amigos (criar conta, ver pedidos). */
export function ClareiraHost({ onAmigos }: { onAmigos: () => void }) {
  const s = useApp();
  const bloqueado = socialBlocked(s);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    // menores de 13 não têm amigos: a aba explica
    setOpener(() => (bloqueado ? onAmigos() : (play('abrir'), setOpen(true))));
    return () => setOpener(null);
  }, [bloqueado, onAmigos]);
  if (!open || bloqueado) return null;
  return <Clareira onClose={() => (play('fechar'), setOpen(false))} onAmigos={() => (setOpen(false), onAmigos())} />;
}

export function Clareira({ onClose, onAmigos, time = skyOf() }: { onClose: () => void; onAmigos: () => void; time?: SkyTime }) {
  const s = useApp();
  const { api, loading } = useSocial();
  const [fs, setFs] = useState<FriendState | null>(null);
  const [me, setMe] = useState<Profile | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [perfil, setPerfil] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [codigo, setCodigo] = useState(false);
  const [ajuda, setAjuda] = useState(false);
  const [oi, setOi] = useState<Record<string, boolean>>({});

  const load = useCallback(async () => {
    if (!api) return;
    try {
      await syncProfile(s);
      const [p, f] = await Promise.all([api.me(), api.friends()]);
      setMe(p);
      setFs(f);
    } catch {
      toast('Não deu pra carregar os amigos agora.');
    }
  }, [api]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    load();
  }, [load]);

  const aberto = menu || codigo || ajuda || !!perfil;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !aberto && onClose();
    window.addEventListener('keydown', onKey);
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = old;
    };
  }, [onClose, aberto]);

  const bichos = useMemo(() => bichosDe(s.pet, fs?.friends ?? []), [fs, s.pet]);
  const amigo = bichos.find((b) => b.id === sel)?.dono;
  const n = fs?.friends.length ?? 0;
  const pedidos = fs?.incoming.length ?? 0;

  async function darOi(p: Profile) {
    if (!api || oi[p.id]) return;
    setOi((v) => ({ ...v, [p.id]: true }));
    try {
      const r = await api.visit(p.id, 'abraco');
      play('coracao');
      // quando dá certo, o próprio botão responde ("Oi enviado")
      if (r !== 'ok') toast(`Você já deixou um carinho para ${p.name} hoje.`);
    } catch {
      setOi((v) => ({ ...v, [p.id]: false }));
      toast('Não deu certo agora. Tente de novo.');
    }
  }

  return (
    <div className="lg-tela" role="dialog" aria-modal="true" aria-label="Clareira dos amigos">
      <div className="lg-palco">
        <Palco time={time} bichos={bichos} sel={sel} onTap={(b) => setSel(b.dono && sel !== b.id ? b.id : null)} rodape={114} />
        <header className="lg-topo">
          <button className="lg-volta" onClick={onClose} aria-label="Voltar">
            <ChevronLeft size={26} strokeWidth={2.6} />
          </button>
          <button className="lg-nome" onClick={() => setAjuda(true)}>
            <CircleHelp size={20} strokeWidth={2.6} />
            <span>Como funciona</span>
          </button>
        </header>
        <div className="lg-base">
          {amigo ? (
            <section className="lg-cartao is-amigo" key={amigo.id} aria-label={`Lumbi de ${amigo.name}`}>
              <p className="lg-txt">
                <b>{amigo.pet.name || 'Lumbi'}</b>
                <small>Lumbi de {amigo.name}</small>
              </p>
              <button className="lg-perfil" onClick={() => setPerfil(amigo.id)}>
                Ver perfil
              </button>
              <button className="lg-oi" onClick={() => darOi(amigo)} disabled={oi[amigo.id]}>
                {oi[amigo.id] ? 'Oi enviado' : 'Dar um oi'}
              </button>
            </section>
          ) : pedidos ? (
            <button className="lg-cartao" onClick={onAmigos}>
              <span className="lg-txt">
                <b>{pedidos === 1 ? `${fs?.incoming[0].name} quer ser seu amigo` : `${pedidos} pedidos de amizade`}</b>
                <small>Toque para ver e aceitar</small>
              </span>
              <ChevronRight size={24} strokeWidth={2.6} />
            </button>
          ) : (
            <button className="lg-cartao" onClick={() => (api ? setMenu(true) : onAmigos())} aria-busy={loading}>
              <span className="lg-txt">
                <b>{n ? 'Convide mais amigos' : 'Convide um amigo'}</b>
                <small>{n ? 'Cada amigo novo traz o Lumbi dele para cá' : `O Lumbi dele vem passear aqui com o ${bichos[0].nome}`}</small>
              </span>
              <span className="lg-dupla" aria-hidden="true">
                <Hamster fur={s.pet.fur === 'chocolate' ? 'caramelo' : 'chocolate'} size={64} neutral view="3q" idle={false} />
              </span>
              <ChevronRight size={24} strokeWidth={2.6} />
            </button>
          )}
        </div>
      </div>
      <Sheet open={ajuda} onClose={() => setAjuda(false)} title="Como funciona" top>
        <ol className="lg-passos">
          <li>
            <b>Convide</b>
            <span>Mande o seu convite ou o seu código para quem você gosta.</span>
          </li>
          <li>
            <b>Passeiem juntos</b>
            <span>Quando a pessoa aceita, o Lumbi dela aparece aqui na clareira.</span>
          </li>
          <li>
            <b>Dê um oi</b>
            <span>Toque no Lumbi de um amigo para mandar um carinho ou ver o perfil.</span>
          </li>
          <li>
            <b>Ganhe lumis</b>
            <span>Os {FRIEND_LADDER.length} primeiros amigos dão prêmio: de {FRIEND_LADDER[0]} a {FRIEND_LADDER[FRIEND_LADDER.length - 1]} lumis cada.</span>
          </li>
        </ol>
      </Sheet>
      {api && (
        <>
          <AddFriendMenu open={menu} me={me} server={api.kind === 'servidor'} onClose={() => setMenu(false)} onCode={() => (setMenu(false), setCodigo(true))} top />
          <AddFriend open={codigo} api={api} me={me} initialCode={null} onClose={() => setCodigo(false)} onAdded={load} onOpenProfile={setPerfil} top />
          {perfil && <ProfilePage userId={perfil} api={api} myId={me?.id ?? ''} onClose={() => setPerfil(null)} onChanged={load} />}
        </>
      )}
    </div>
  );
}
