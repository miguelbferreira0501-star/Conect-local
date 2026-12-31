// Cantinho do Lumbi (menu dos três pontinhos), num visual limpo de app de cuidado de pet: saudação com o Lumbi,
// o cartão escuro da dupla (retrato, nome, há quantos dias juntos e o código de amigo), o "hoje com o Lumbi" em
// linhas cinza com o quadradinho de feito ao lado, os números do bem-estar em blocos e os atalhos.
// Cores próprias: fundo cinza-lavanda, cartão ameixa e detalhes rosa.
import { useEffect, useState } from 'react';
import { type LucideIcon, CalendarHeart, Check, ChevronRight, Clapperboard, Coins, Copy, Crown, FileText, Flame, Lightbulb, Lock, LockKeyhole, Mail, Map, Orbit, Pencil, Plus, Rainbow, Settings, ShieldCheck, Smartphone, Target, TrendingUp, UserPlus, Wind, X } from 'lucide-react';
import { Hamster } from './Hamster';
import { WidgetGallery } from './WidgetGallery';
import { TelaBloqueio } from './TelaBloqueio';
import { openGuardian } from './Guardian';
import { guardiansHere, nativePlatform } from '../lib/native';
import { telaStatus } from '../lib/telaBloqueio';
import { openLegal } from './Legal';
import { showPlusOffers } from './PlusCard';
import { toast } from './ui';
import { openUi } from '../lib/bus';
import { abrirClareira } from './quintal/abrir';
import { unreadMail } from '../lib/mail';
import { getSocial } from '../lib/social';
import { dayOf, isPremium, todayKey, todayTasks, useApp } from '../lib/store';
import { useTrialDays } from '../lib/iap';
import { streakOf } from '../logic/streak';
import { copyText, dayDiff } from '../lib/util';
import { play } from '../lib/sound';

type Ico = LucideIcon;

export function MenuScreen({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useApp();
  const trial = useTrialDays();
  const [code, setCode] = useState<string | null>(null);
  const [gallery, setGallery] = useState(false);
  const [tela, setTela] = useState(false);
  // no iPhone, só quando o app já veio com o widget da tela de bloqueio
  const [temTela, setTemTela] = useState(nativePlatform() !== 'ios');
  useEffect(() => {
    if (open && nativePlatform() === 'ios') void telaStatus().then((t) => setTemTela(t.widget));
  }, [open]);
  const [hop, setHop] = useState(0);
  // som de abrir quando o Cantinho aparece
  useEffect(() => {
    if (open) play('abrir');
  }, [open]);
  useEffect(() => {
    if (!open || code) return;
    let live = true;
    getSocial()
      .then((api) => api?.me())
      .then((me) => live && me && setCode(me.code))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [open, code]);
  if (!open) return null;
  const go = (t: Parameters<typeof openUi>[0]) => (onClose(), openUi(t));
  const today = todayKey();
  const mail = unreadMail(s);
  const list = todayTasks(s, today);
  const done = list.filter((t) => t.id in dayOf(s, today).done).length;
  const streak = streakOf(s.days, today, s.createdAt).count;
  const days = Math.max(1, dayDiff(s.createdAt.slice(0, 10), today) + 1);
  const pet = s.pet.name;
  const care: { icon: Ico; title: string; sub: string; ok: boolean; on: () => void; badge?: number; snd: string }[] = [
    { icon: Target, title: 'Missões de hoje', sub: list.length ? `${done} de ${list.length} feitas` : 'Nenhuma para hoje', ok: !!list.length && done >= list.length, on: () => go('missoes'), snd: 'aba' },
    { icon: Mail, title: 'Cartinhas', sub: mail ? `${mail} ${mail === 1 ? 'nova' : 'novas'} esperando você` : 'Tudo lido', ok: !mail, on: () => go('correio'), badge: mail, snd: 'abrir' },
  ];
  const more: { icon: Ico; label: string; on: () => void }[] = [
    { icon: Orbit, label: 'Planetas', on: () => go('planetas') },
    { icon: Map, label: 'Passeios', on: () => go('mundo') },
    { icon: Wind, label: 'Bem-estar', on: () => go('bemestar') },
    { icon: Rainbow, label: 'Áreas da vida', on: () => go('areas') },
    { icon: CalendarHeart, label: 'Temporada', on: () => go('temporada') },
    { icon: TrendingUp, label: 'Evolução', on: () => go('evolucao') },
    { icon: Clapperboard, label: 'Retrospectiva', on: () => go('retrospectiva') },
    { icon: Smartphone, label: 'Widget', on: () => setGallery(true) },
    ...(temTela ? [{ icon: LockKeyhole, label: 'Tela de bloqueio', on: () => setTela(true) }] : []),
  ];
  return (
    <div className="menu" role="dialog" aria-modal="true" aria-label="Menu">
      <WidgetGallery open={gallery} onClose={() => setGallery(false)} />
      <TelaBloqueio open={tela} onClose={() => setTela(false)} />

      <header className="mn-top">
        <span className="mn-avatar" aria-hidden="true">
          <Hamster fur={s.pet.fur} phase={s.pet.phase} outfit={s.pet.outfit} size={52} idle={false} label="" />
        </span>
        <span className="min-w-0 flex-1">
          <b>Oi, {s.profile.name || 'você'}!</b>
          <small>Como o {pet} está hoje?</small>
        </span>
        <button className="mn-round" onClick={onClose} aria-label="Fechar" data-sound="fechar">
          <X size={20} strokeWidth={2.6} />
        </button>
      </header>

      <section className="mn-hero">
        <button className="mn-photo" onClick={() => setHop((n) => n + 1)} data-sound="latido" aria-label={`Fazer carinho no ${pet}`}>
          <span key={hop} className={hop ? 'mn-hop' : ''}>
            <Hamster fur={s.pet.fur} phase={s.pet.phase} outfit={s.pet.outfit} size={96} idle={false} label="" />
          </span>
        </button>
        <div className="mn-hero-text">
          <button className="mn-name" onClick={() => go('hami')} aria-label={`Perfil do ${pet}`} data-sound="abrir">
            {pet} <Pencil size={15} strokeWidth={2.6} />
          </button>
          <span>juntinhos há {days} {days === 1 ? 'dia' : 'dias'}</span>
        </div>
        {code ? (
          <button className="mn-pill" onClick={async () => toast((await copyText(code)) ? 'Código copiado!' : code)} aria-label={`Copiar código ${code}`} data-sound="brilho">
            {code} <Copy size={14} strokeWidth={2.6} />
          </button>
        ) : (
          <button className="mn-pill" onClick={() => go('ajustes')}>
            Ter código de amigo <ChevronRight size={14} strokeWidth={2.6} />
          </button>
        )}
      </section>

      <div className="mn-sec">
        <h3>Hoje com o {pet}</h3>
        <button className="mn-add" onClick={() => go('missoes')} aria-label="Nova missão">
          <Plus size={14} strokeWidth={3} />
        </button>
      </div>
      <div className="mn-care">
        {care.map((c) => (
          <button key={c.title} className="mn-row" onClick={c.on} data-sound={c.snd}>
            <span className="mn-row-main">
              <span className="mn-ico" aria-hidden="true">
                <c.icon size={22} strokeWidth={2.2} />
              </span>
              <span className="min-w-0 flex-1 text-left">
                <b>{c.title}</b>
                <small>{c.sub}</small>
              </span>
              {!!c.badge && <span className="mn-badge">{c.badge}</span>}
            </span>
            <span className={`mn-check ${c.ok ? 'is-on' : ''}`} aria-hidden="true">
              {c.ok ? <Check size={16} strokeWidth={3.4} /> : <ChevronRight size={18} strokeWidth={2.6} />}
            </span>
          </button>
        ))}
      </div>

      <div className="mn-sec">
        <h3>Bem-estar de vocês</h3>
      </div>
      <div className="mn-stats">
        <button className="mn-stat" onClick={() => go('evolucao')} data-sound="ofensiva">
          <Flame size={26} strokeWidth={2.4} />
          <b>
            {streak} {streak === 1 ? 'dia' : 'dias'}
          </b>
          <small>Dias seguidos</small>
        </button>
        <button className="mn-stat" onClick={() => go('carteira')} data-sound="compra">
          <Coins size={26} strokeWidth={2.4} />
          <b>{s.coins.toLocaleString('pt-BR')}</b>
          <small>Lumis na carteira</small>
        </button>
      </div>

      {(showPlusOffers(s) || isPremium(s)) && (
        <button className="mn-plus" onClick={() => go('plus')} data-sound="magia">
          <Crown size={22} strokeWidth={2.4} />
          <span className="min-w-0 flex-1 text-left">
            <b>Lumbi Plus</b>
            <small>{isPremium(s) ? 'Sua mesada, fantasias e turma maior' : `Lumis toda semana e mimos pro ${pet}`}</small>
          </span>
          <span className="mn-plus-pill">{isPremium(s) ? 'Ver' : trial ? 'Testar grátis' : 'Ver planos'}</span>
        </button>
      )}

      <div className="mn-sec">
        <h3>Explorar</h3>
      </div>
      <div className="mn-more">
        {more.map((m) => (
          <button key={m.label} className="mn-tile" onClick={m.on} data-sound="abrir">
            <m.icon size={22} strokeWidth={2.3} />
            <b>{m.label}</b>
          </button>
        ))}
      </div>

      <div className="mn-sec">
        <h3>Comunidade</h3>
      </div>
      <div className="mn-list">
        <button onClick={() => (onClose(), abrirClareira())}>
          <UserPlus size={20} strokeWidth={2.3} /> <span>Convidar amigos</span> <ChevronRight size={18} />
        </button>
        <button onClick={() => go('ideias')}>
          <Lightbulb size={20} strokeWidth={2.3} /> <span>Ideias para o Lumbi</span> <ChevronRight size={18} />
        </button>
        {s.profile.ageGroup !== 'ate12' && guardiansHere() && (
          <button onClick={() => (onClose(), openGuardian())}>
            <ShieldCheck size={20} strokeWidth={2.3} /> <span>Guardiões do Lumbi</span> <ChevronRight size={18} />
          </button>
        )}
      </div>

      <div className="mn-sec">
        <h3>Ajustes</h3>
      </div>
      <div className="mn-list">
        <button onClick={() => go('ajustes')}>
          <Settings size={20} strokeWidth={2.3} /> <span>Preferências, conta e lembretes</span> <ChevronRight size={18} />
        </button>
        <button onClick={() => openLegal('termos')}>
          <FileText size={20} strokeWidth={2.3} /> <span>Termos de uso</span> <ChevronRight size={18} />
        </button>
        <button onClick={() => openLegal('privacidade')}>
          <Lock size={20} strokeWidth={2.3} /> <span>Privacidade</span> <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
