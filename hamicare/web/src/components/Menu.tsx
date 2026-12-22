// Cantinho do Lumbi (menu dos três pontinhos): a carteirinha da dupla (Lumbi e você, há quantos dias juntos e o
// código de amigo), o atalho do widget, os atalhos em grade de três com ícones de traço em quadradinhos de cor
// e as listas de comunidade e ajustes. Visual próprio: creme quentinho, rosa e lilás.
import { useEffect, useState } from 'react';
import { type LucideIcon, CalendarHeart, ChevronLeft, ChevronRight, Clapperboard, Copy, Crown, FileText, Heart, Lightbulb, Lock, Mail, Map, Orbit, PawPrint, Plus, Rainbow, Settings, ShieldCheck, Smartphone, Target, TrendingUp, UserPlus, Wallet, Wind } from 'lucide-react';
import { Hamster } from './Hamster';
import { WidgetGallery } from './WidgetGallery';
import { openGuardian } from './Guardian';
import { guardiansHere } from '../lib/native';
import { openLegal } from './Legal';
import { showPlusOffers } from './PlusCard';
import { toast } from './ui';
import { openUi } from '../lib/bus';
import { unreadMail } from '../lib/mail';
import { getSocial } from '../lib/social';
import { isPremium, todayKey, useApp } from '../lib/store';
import { copyText, dayDiff } from '../lib/util';

type Ico = LucideIcon;
/** Cores dos quadradinhos: fundo clarinho e o traço do ícone. */
const TONE = {
  rosa: ['#FCE3E6', '#C9546E'],
  pessego: ['#FFE7D6', '#C96A33'],
  manteiga: ['#FFF1C9', '#B38A12'],
  menta: ['#DDF2E3', '#3B8F5C'],
  ceu: ['#DDEEFB', '#3478B8'],
  lilas: ['#ECE5FB', '#7356C2'],
} as const;
type Tone = keyof typeof TONE;

function Chip({ icon: I, tone, size = 46 }: { icon: Ico; tone: Tone; size?: number }) {
  const [bg, ink] = TONE[tone];
  return (
    <span className="menu-chip" style={{ width: size, height: size, background: bg, color: ink }} aria-hidden="true">
      <I size={Math.round(size * 0.5)} strokeWidth={2.3} />
    </span>
  );
}

export function MenuScreen({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useApp();
  const [code, setCode] = useState<string | null>(null);
  const [gallery, setGallery] = useState(false);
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
  const mail = unreadMail(s);
  const widget = () => setGallery(true);
  const tiles: { icon: Ico; tone: Tone; label: string; on: () => void; badge?: number }[] = [
    { icon: Heart, tone: 'rosa', label: `Perfil do ${s.pet.name}`, on: () => go('hami') },
    { icon: PawPrint, tone: 'pessego', label: 'Interações', on: () => go('interacoes') },
    { icon: Target, tone: 'manteiga', label: 'Missões', on: () => go('missoes') },
    { icon: Orbit, tone: 'lilas', label: 'Planetas', on: () => go('planetas') },
    { icon: Map, tone: 'menta', label: 'Mundo', on: () => go('mundo') },
    { icon: Wind, tone: 'ceu', label: 'Bem-estar', on: () => go('bemestar') },
    { icon: Rainbow, tone: 'rosa', label: 'Áreas da vida', on: () => go('areas') },
    { icon: CalendarHeart, tone: 'pessego', label: 'Temporada', on: () => go('temporada') },
    { icon: TrendingUp, tone: 'menta', label: 'Evolução', on: () => go('evolucao') },
    { icon: Clapperboard, tone: 'lilas', label: 'Retrospectiva', on: () => go('retrospectiva') },
    { icon: Mail, tone: 'ceu', label: 'Cartinhas', on: () => go('correio'), badge: mail },
    { icon: Wallet, tone: 'manteiga', label: 'Carteira', on: () => go('carteira') },
  ];
  const days = Math.max(1, dayDiff(s.createdAt.slice(0, 10), todayKey()) + 1);
  return (
    <div className="menu" role="dialog" aria-modal="true" aria-label="Menu">
      <WidgetGallery open={gallery} onClose={() => setGallery(false)} />
      <button className="menu-back" onClick={onClose} aria-label="Voltar">
        <ChevronLeft size={34} strokeWidth={3.5} />
      </button>
      <p className="menu-head">Cantinho do {s.pet.name}</p>
      <section className="menu-id">
        <span className="menu-id-pet" aria-hidden="true">
          <Hamster fur={s.pet.fur} phase={s.pet.phase} outfit={s.pet.outfit} size={70} idle={false} label="" />
        </span>
        <span className="min-w-0 flex-1">
          <b>
            {s.pet.name} <i>&</i> {s.profile.name || 'você'}
          </b>
          <span className="menu-days">juntinhos há {days} {days === 1 ? 'dia' : 'dias'}</span>
          {code ? (
            <button className="menu-code" onClick={async () => toast((await copyText(code)) ? 'Código copiado!' : code)} aria-label={`Copiar código ${code}`}>
              {code} <Copy size={14} />
            </button>
          ) : (
            <small>Entre na conta (em Ajustes) para ter um código de amigo.</small>
          )}
        </span>
      </section>

      <button className="menu-widget" onClick={widget}>
        <Chip icon={Smartphone} tone="lilas" size={40} />
        <span className="min-w-0 flex-1 text-left">
          <b>{s.pet.name} na tela do celular</b>
          <small>Adicione o widget</small>
        </span>
        <span className="menu-plus-btn" aria-hidden="true">
          <Plus size={20} strokeWidth={3} />
        </span>
      </button>

      <div className="menu-grid">
        {tiles.map((t) => (
          <button key={t.label} className="menu-tile" onClick={t.on}>
            <Chip icon={t.icon} tone={t.tone} />
            <b>{t.label}</b>
            {!!t.badge && <span className="menu-badge">{t.badge}</span>}
          </button>
        ))}
      </div>

      {(showPlusOffers(s) || isPremium(s)) && (
        <button className="menu-plus" onClick={() => go('plus')}>
          <span className="menu-plus-crown" aria-hidden="true">
            <Crown size={22} strokeWidth={2.4} />
          </span>
          <span className="min-w-0 flex-1 text-left">
            <b>
              Lumbi <em>PLUS</em>
            </b>
            <small>{isPremium(s) ? 'Sua mesada, fantasias e turma maior' : `Lumis toda semana e mimos pro ${s.pet.name}`}</small>
          </span>
          <span className="menu-pill">{isPremium(s) ? 'Ver' : 'Testar grátis'}</span>
        </button>
      )}

      <p className="menu-label">Comunidade</p>
      <div className="menu-list">
        <button onClick={() => go('amigos')}>
          <Chip icon={UserPlus} tone="rosa" size={36} /> <span className="menu-t">Convidar amigos</span> <ChevronRight size={20} />
        </button>
        <button onClick={() => go('ideias')}>
          <Chip icon={Lightbulb} tone="manteiga" size={36} /> <span className="menu-t">Ideias para o Lumbi</span> <ChevronRight size={20} />
        </button>
        {s.profile.ageGroup !== 'ate12' && guardiansHere() && (
          <button onClick={() => (onClose(), openGuardian())}>
            <Chip icon={ShieldCheck} tone="menta" size={36} /> <span className="menu-t">Guardiões do Lumbi</span> <ChevronRight size={20} />
          </button>
        )}
      </div>

      <p className="menu-label">Ajustes</p>
      <div className="menu-list">
        <button onClick={() => go('ajustes')}>
          <Chip icon={Settings} tone="lilas" size={36} /> <span className="menu-t">Preferências, conta e lembretes</span> <ChevronRight size={20} />
        </button>
        <button onClick={() => openLegal('termos')}>
          <Chip icon={FileText} tone="ceu" size={36} /> <span className="menu-t">Termos de uso</span> <ChevronRight size={20} />
        </button>
        <button onClick={() => openLegal('privacidade')}>
          <Chip icon={Lock} tone="pessego" size={36} /> <span className="menu-t">Privacidade</span> <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
}
