import { useEffect, useState, type ReactNode } from 'react';
import { ChevronRight, Copy, Download, FileText, Lock, Palette, Pencil, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';
import { Sheet, toast } from '../components/ui';
import { Hamster } from '../components/Hamster';
import { openLegal } from '../components/Legal';
import { AreaPill, AreaSheet } from '../components/AreaSheet';
import { ACCENTS, FURS } from '../data/fur';
import { TRAITS } from '../data/lines';
import {
  deleteWeightData, enableTracking, exportCode, importCode, isPremium, minor, owned, resetAll, setHeight, setHideNumbers, updatePet, updatePrivacy, updateProfile, updateSettings, useApp,
} from '../lib/store';
import { askPermission, permission, pickReminder, showNotification } from '../lib/notify';
import { testNativeNotification } from '../lib/nativeReminders';
import { isNativeApp } from '../lib/native';
import { copyText, formatDay } from '../lib/util';
import { syncPush, useAccount } from '../lib/account';
import { http } from '../lib/social/api';
import { getState } from '../lib/store';
import { play } from '../lib/sound';
import type { AgeGroup, NotifKind, ThemePref, TraitId } from '../types';
import { Glyph } from '../components/art';
import { openGuardian } from '../components/Guardian';
import { guardiansHere } from '../lib/native';
import { iapAvailable, manageSubscription, restorePlans } from '../lib/iap';
import { ILUSTRA } from '../lib/ilustra';
import { FurScene } from '../components/FurScene';
import { Admin } from './Admin';

const NOTIF_LABEL: Record<NotifKind, [string, string]> = {
  agua: ['Beber água', 'Nos horários do plano de água'],
  hami: ['Quando o Lumbi precisar de você', 'Com fome ou com saudade, uma vez por dia'],
  tarefas: ['Missões do dia', 'No horário escolhido, se ainda faltar alguma'],
  pausa: ['Pausa da tarde', 'Respirar ou alongar às 15h30'],
  dormir: ['Hora de dormir', 'Para desacelerar antes de deitar'],
  aventura: ['Volta dos passeios', 'Quando o Lumbi chega da aventura'],
  missoes: ['Desafios novos da semana', 'Segunda de manhã'],
  amigos: ['Amigos', 'Visitas, presentes e pedidos de amizade'],
};
const WATER_LABEL = { pouco: '2 vezes (11h e 16h)', normal: '4 vezes (10h, 13h, 16h e 19h)', muito: '6 vezes (das 9h às 19h)' } as const;

export function SettingsSheet({ open, onClose, onPlus, account }: { open: boolean; onClose: () => void; onPlus: () => void; account?: ReactNode }) {
  const s = useApp();
  /** Muda uma escolha dos lembretes e já avisa o servidor. */
  const setNotif = (patch: Partial<typeof s.settings.notif>) => {
    updateSettings({ notif: { ...getState().settings.notif, ...patch } });
    syncPush(getState());
  };
  const [code, setCode] = useState('');
  const [importText, setImportText] = useState('');
  const [confirm, setConfirm] = useState<'reset' | 'peso' | null>(null);
  const [areaOpen, setAreaOpen] = useState(false);
  const [furOpen, setFurOpen] = useState(false);
  const isMinor = minor(s);

  const furs = FURS.filter((f) => !f.partner);
  const furLocked = (f: (typeof FURS)[number]) => (f.plus && !isPremium(s)) || (!!f.price && !owned(s, `fur:${f.id}`));
  const pickFur = (f: (typeof FURS)[number]) => {
    if (f.plus && !isPremium(s)) return onPlus();
    if (f.price && !owned(s, `fur:${f.id}`)) return toast(`A pelagem ${f.label} fica no Armário (aba Mundo).`);
    updatePet({ fur: f.id });
  };
  const first = s.profile.name.trim().split(/\s+/)[0];

  return (
    <Sheet open={open} onClose={onClose} title="Ajustes">
      <div className="set">
        <div className="set-hello">
          <span className="set-hello-av" aria-hidden="true">
            <Hamster fur={s.pet.fur} size={46} idle={false} outfit={s.pet.outfit} label="" />
          </span>
          <span className="min-w-0">
            <span className="set-hello-t block truncate">{first ? `Oi, ${first}!` : 'Oi!'}</span>
            <span className="set-hello-s block truncate">Deixe o app do seu jeito</span>
          </span>
        </div>

        <AdminEntry open={open} />

        <div className="set-pet">
          <span className="set-pet-ph" aria-hidden="true">
            <Hamster fur={s.pet.fur} size={98} growth={1} mood="feliz" outfit={s.pet.outfit} idle={false} label="" />
          </span>
          <span className="min-w-0 flex-1">
            <label className="set-pet-name" htmlFor="set-pet">
              <span className="sr-only">Nome do Lumbi</span>
              <input id="set-pet" maxLength={18} value={s.pet.name} onChange={(e) => updatePet({ name: e.target.value })} />
              <Pencil size={16} className="shrink-0 opacity-60" aria-hidden="true" />
            </label>
            <span className="set-pet-sub block">{TRAITS[s.pet.trait]?.label ?? 'Seu companheiro'} · {furs.find((f) => f.id === s.pet.fur)?.label}</span>
          </span>
          <button className="set-pet-badge" aria-expanded={furOpen} onClick={() => setFurOpen((v) => !v)}>
            Cor do pelo <Palette size={15} aria-hidden="true" />
          </button>
        </div>

        {furOpen && <FurScene value={s.pet.fur} furs={furs} locked={furLocked} onPick={pickFur} />}

        <Group title="Jeitinho do Lumbi">
          <div className="set-traits">
            {(Object.keys(TRAITS) as TraitId[]).map((t) => (
              <button key={t} className={`chip ${s.pet.trait === t ? 'chip-accent' : 'chip-plain'}`} aria-pressed={s.pet.trait === t} onClick={() => updatePet({ trait: t })}>
                <Glyph e={TRAITS[t].emoji} size={22} /> {TRAITS[t].label}
              </button>
            ))}
          </div>
        </Group>

        <Group title="Você">
          <Field id="set-name" label="Seu nome">
            <input id="set-name" className="field" maxLength={24} value={s.profile.name} onChange={(e) => updateProfile({ name: e.target.value })} />
          </Field>
          <Field id="set-age" label="Faixa de idade">
            <select id="set-age" className="field" value={s.profile.ageGroup} onChange={(e) => updateProfile({ ageGroup: e.target.value as AgeGroup })}>
              <option value="ate12">Até 12 anos</option>
              <option value="13a17">13 a 17 anos</option>
              <option value="18mais">18 anos ou mais</option>
            </select>
          </Field>
        </Group>

        <Group title="Sua área">
          <AreaPill onClick={() => setAreaOpen(true)} />
          <p className="text-[13px] text-muted">Perder ou ganhar peso, só hábitos saudáveis ou calma para a ansiedade. Dá pra trocar quando quiser.</p>
          <AreaSheet open={areaOpen} onClose={() => setAreaOpen(false)} />
        </Group>

        <Group title="Aparência">
          <div className="seg" role="group" aria-label="Tema">
            {(['auto', 'claro', 'escuro'] as ThemePref[]).map((t) => (
              <button key={t} aria-pressed={s.settings.theme === t} onClick={() => updateSettings({ theme: t })}>
                {t === 'auto' ? 'Automático' : t === 'claro' ? 'Claro' : 'Escuro'}
              </button>
            ))}
          </div>
          <p className="text-[14px] font-extrabold">Cor do app</p>
          <div className="grid grid-cols-6 gap-2">
            {ACCENTS.map((a) => (
              <button key={a.id} className="grid min-w-0 justify-items-center gap-1" aria-pressed={s.settings.accent === a.id} onClick={() => updateSettings({ accent: a.id })}>
                <span className={`accent-swatch accent-${a.id} ${s.settings.accent === a.id ? 'is-on' : ''}`} />
                <span className="w-full truncate text-center text-[11px] font-bold">{a.label}</span>
              </button>
            ))}
          </div>
        </Group>

        <Group title="Sons">
          <Toggle id="set-sound" checked={s.settings.sound !== false} onChange={(on) => (updateSettings({ sound: on }), on && setTimeout(() => play('ligar'), 0))} label="Efeitos sonoros" sub="Botões, banho, comidinha, missões, nível novo e mais. Seguem o volume do celular." />
          {s.settings.sound !== false && (
            <div className="seg" role="group" aria-label="Volume dos sons">
              {(['baixo', 'medio', 'alto'] as const).map((v) => (
                <button key={v} aria-pressed={(s.settings.volume ?? 'medio') === v} data-sound="none" onClick={() => (updateSettings({ volume: v }), setTimeout(() => play('semente'), 0))}>
                  {v === 'baixo' ? 'Baixo' : v === 'medio' ? 'Médio' : 'Alto'}
                </button>
              ))}
            </div>
          )}
        </Group>

        <Group title="Lembretes">
          {!s.settings.notif.enabled && <img className="set-notif-art" src={ILUSTRA.notificacoes} alt="" draggable={false} />}
          <Toggle
            id="set-notif"
            checked={s.settings.notif.enabled}
            onChange={async (on) => {
              if (on && permission() === 'default') await askPermission();
              updateSettings({ notif: { ...s.settings.notif, enabled: on } });
              syncPush(getState());
            }}
            label="Receber lembretes gentis"
            sub="Até 5 por dia, nunca de madrugada e sem culpa. Com conta, chegam mesmo com o app fechado."
          />
          {s.settings.notif.enabled && (
            <>
              {(Object.keys(NOTIF_LABEL) as NotifKind[]).map((k) => (
                <Toggle
                  key={k}
                  id={`set-n-${k}`}
                  checked={s.settings.notif.kinds[k]}
                  onChange={(on) => setNotif({ kinds: { ...s.settings.notif.kinds, [k]: on } })}
                  label={k === 'hami' ? `Quando o ${s.pet.name} precisar de você` : NOTIF_LABEL[k][0]}
                  sub={NOTIF_LABEL[k][1]}
                />
              ))}
              {s.settings.notif.kinds.agua && (
                <Field id="set-water" label="Plano de água">
                  <select id="set-water" className="field" value={s.settings.notif.water ?? 'normal'} onChange={(e) => setNotif({ water: e.target.value as 'pouco' | 'normal' | 'muito' })}>
                    {(Object.keys(WATER_LABEL) as (keyof typeof WATER_LABEL)[]).map((w) => (
                      <option key={w} value={w}>
                        {WATER_LABEL[w]}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
              {s.settings.notif.kinds.tarefas && (
                <Field id="set-time" label="Horário das missões">
                  <input id="set-time" type="time" className="field" value={s.settings.notif.time} onChange={(e) => updateSettings({ notif: { ...s.settings.notif, time: e.target.value || '19:00' } })} onBlur={() => syncPush(getState())} />
                </Field>
              )}
              {s.settings.notif.kinds.dormir && (
                <Field id="set-bed" label="Hora de dormir">
                  <input id="set-bed" type="time" className="field" value={s.settings.notif.bedtime ?? '22:00'} onChange={(e) => updateSettings({ notif: { ...s.settings.notif, bedtime: e.target.value || '22:00' } })} onBlur={() => syncPush(getState())} />
                </Field>
              )}
              <button
                className="btn btn-ghost btn-sm"
                onClick={async () => {
                  if (!isNativeApp()) return showNotification(pickReminder(s)?.text ?? 'Hora de cuidar um pouquinho de você.', toast);
                  const r = await testNativeNotification(s.pet.name);
                  toast(r === 'ok' ? 'Pronto! Em 5 segundos chega uma notificação de teste.' : r === 'bloqueado' ? 'As notificações do Lumbi estão bloqueadas. Libere em Configurações do celular → Apps → Lumbi → Notificações.' : 'Não deu para agendar agora. Tente de novo.');
                }}
              >
                Testar lembrete
              </button>
              {permission() === 'denied' && (
                <p className="text-[13px] text-muted">
                  {isNativeApp() ? 'As notificações do Lumbi estão bloqueadas no celular. Para liberar: Configurações → Apps → Lumbi → Notificações.' : 'As notificações do sistema estão bloqueadas neste navegador. Os lembretes aparecem dentro do app.'}
                </p>
              )}
              {!isNativeApp() && <p className="text-[13px] text-muted">No iPhone, os lembretes só chegam com o Lumbi na tela inicial (Compartilhar → Adicionar à Tela de Início).</p>}
            </>
          )}
          <EmailPrefs open={open} />
        </Group>

        <Group title="Privacidade">
          <Toggle id="set-req" checked={s.privacy.requests === 'todos'} onChange={(on) => updatePrivacy({ requests: on ? 'todos' : 'ninguem' })} label="Aceitar pedidos de amizade pelo código" sub="Só quem tem o seu código consegue pedir." />
          <Toggle id="set-photos" checked={s.privacy.sharePhotos} onChange={(on) => updatePrivacy({ sharePhotos: on })} label="Permitir que eu compartilhe fotos no feed" />
          <Toggle id="set-rank" checked={s.privacy.ranking !== false} onChange={(on) => updatePrivacy({ ranking: on })} label="Aparecer no ranking dos amigos" sub="Só entre amigos: dias ativos, missões, conquistas, coleções e arenas. Peso nunca aparece. Desligado, você também não vê o ranking." />
          <p className="text-[13px] text-muted">Peso, diário e humor nunca vão para o feed nem para amigos. No feed e nas visitas, o Lumbi de todo mundo aparece no formato padrão: ninguém compara corpo.</p>
        </Group>

        {!isMinor && (
          <Group title="Dados físicos (opcional)">
            <Toggle id="set-track" checked={s.body.tracking} onChange={(on) => enableTracking(on)} label="Registrar meu peso" sub={s.body.consentAt ? `Consentimento dado em ${formatDay(s.body.consentAt.slice(0, 10), { day: 'numeric', month: 'long', year: 'numeric' })}.` : 'Fica só com você. Dá pra apagar tudo.'} />
            <Toggle id="set-hide" checked={s.body.hideNumbers} onChange={setHideNumbers} label="Modo sem números" sub="Esconde todos os pesos, do Lumbi e seus." />
            {s.body.tracking && (
              <Field id="set-height" label="Altura (cm), opcional">
                <input id="set-height" className="field" inputMode="numeric" defaultValue={s.body.heightCm ?? ''} onBlur={(e) => setHeight(Number(e.target.value) || null)} />
              </Field>
            )}
            {confirm === 'peso' ? (
              <div className="grid gap-2 rounded-2xl bg-accent-soft p-3">
                <p className="font-bold">Apagar todos os registros de peso, a meta e a sincronização?</p>
                <div className="flex gap-2">
                  <button className="btn btn-primary btn-sm flex-1" onClick={() => (deleteWeightData(), setConfirm(null), toast('Registros apagados'))}>
                    Apagar
                  </button>
                  <button className="btn btn-ghost btn-sm flex-1" onClick={() => setConfirm(null)}>
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <button className="text-left text-[14px] font-bold text-muted underline underline-offset-4" onClick={() => setConfirm('peso')}>
                Apagar meus registros de peso
              </button>
            )}
          </Group>
        )}

        <Group title="Lumbi+">
          <button className="opt" onClick={onPlus}>
            <Sparkles size={20} className="text-accent" />
            <span className="min-w-0 flex-1">{isPremium(s) ? `Plus ativo até ${formatDay(s.premium.until!, { day: 'numeric', month: 'long' })}` : 'Conhecer o Lumbi+'}</span>
            <ChevronRight size={18} className="text-muted" />
          </button>
          {s.profile.ageGroup !== 'ate12' && guardiansHere() && (
            <button className="opt" onClick={() => (onClose(), openGuardian())}>
              <Glyph e="🛡️" size={22} />
              <span className="min-w-0 flex-1">Guardiões do Lumbi</span>
              <ChevronRight size={18} className="text-muted" />
            </button>
          )}
        </Group>

        {account}

        <Group title="Código de backup">
          <p className="text-[14px] text-muted">Guarde este código (no WhatsApp pra você mesmo, por exemplo) para recuperar seu progresso em outro celular, mesmo sem conta.</p>
          <button className="btn btn-ghost" onClick={() => setCode(exportCode())}>
            <Download size={18} /> Gerar código
          </button>
          {code && (
            <>
              <label className="sr-only" htmlFor="backup-code">
                Código de backup
              </label>
              <textarea id="backup-code" className="field min-h-[80px] font-mono text-[11px]" readOnly value={code} onFocus={(e) => e.currentTarget.select()} />
              <button className="btn btn-soft" onClick={async () => toast((await copyText(code)) ? 'Código copiado' : 'Selecione o texto e copie')}>
                <Copy size={18} /> Copiar
              </button>
            </>
          )}
          <Field id="import-code" label="Recuperar de um código">
            <textarea id="import-code" className="field min-h-[64px] font-mono text-[11px]" placeholder="Cole aqui o código (HAMI2… ou XODO1…)" value={importText} onChange={(e) => setImportText(e.target.value)} />
          </Field>
          <button
            className="btn btn-ghost"
            disabled={!importText.trim()}
            onClick={() => {
              if (importCode(importText)) {
                toast('Progresso recuperado!');
                setImportText('');
                onClose();
              } else toast('Esse código não funcionou. Confira se copiou ele inteiro.');
            }}
          >
            Recuperar
          </button>
        </Group>

        {iapAvailable() && (
          <Group title="Assinatura da App Store">
            <button
              className="opt"
              onClick={() =>
                restorePlans()
                  .then((until) => toast(until ? `Lumbi+ ativo até ${formatDay(until, { day: 'numeric', month: 'long' })}!` : 'Não encontramos uma assinatura ativa nesta conta Apple.'))
                  .catch(() => toast('Entre na sua conta do Lumbi e tente de novo.'))
              }
            >
              <Sparkles size={20} className="text-accent" />
              <span className="min-w-0 flex-1">Restaurar compras</span>
              <ChevronRight size={18} className="text-muted" />
            </button>
            <button className="opt" onClick={() => manageSubscription().catch(() => toast('Abra Ajustes do iPhone → seu nome → Assinaturas.'))}>
              <FileText size={20} className="text-accent" />
              <span className="min-w-0 flex-1">Gerenciar ou cancelar assinatura</span>
              <ChevronRight size={18} className="text-muted" />
            </button>
          </Group>
        )}

        <Group title="Privacidade e termos">
          <button className="opt" onClick={() => openLegal('privacidade')}>
            <Lock size={20} className="text-accent" />
            <span className="min-w-0 flex-1">Política de Privacidade</span>
            <ChevronRight size={18} className="text-muted" />
          </button>
          <button className="opt" onClick={() => openLegal('termos')}>
            <FileText size={20} className="text-accent" />
            <span className="min-w-0 flex-1">Termos de Uso</span>
            <ChevronRight size={18} className="text-muted" />
          </button>
          <button className="opt" onClick={() => openLegal('reembolso')}>
            <RotateCcw size={20} className="text-accent" />
            <span className="min-w-0 flex-1">Política de Reembolso</span>
            <ChevronRight size={18} className="text-muted" />
          </button>
        </Group>

        <Group title="Sobre">
          <p className="text-[14px] text-muted">O Lumbi é um companheiro de autocuidado. Ele não faz diagnóstico, não substitui terapia nem atendimento médico e não vende resultado físico. Em crise, ligue 188 (CVV, grátis, 24h).</p>
          {confirm === 'reset' ? (
            <div className="grid gap-2 rounded-2xl bg-accent-soft p-3">
              <p className="font-bold">Apagar tudo deste aparelho e começar do zero?</p>
              <div className="flex gap-2">
                <button className="btn btn-primary btn-sm flex-1" onClick={() => (resetAll(), setConfirm(null), onClose())}>
                  Apagar tudo
                </button>
                <button className="btn btn-ghost btn-sm flex-1" onClick={() => setConfirm(null)}>
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button className="text-left text-[14px] font-bold text-muted underline underline-offset-4" onClick={() => setConfirm('reset')}>
              Começar do zero
            </button>
          )}
        </Group>
      </div>
    </Sheet>
  );
}

/** Porta da administração: só aparece para a equipe, com o número de coisas esperando. */
function AdminEntry({ open }: { open: boolean }) {
  const { user } = useAccount();
  const [admin, setAdmin] = useState(false);
  const [n, setN] = useState(0);
  const team = user?.role === 'admin';
  useEffect(() => {
    if (!open || !team || admin) return;
    http<{ denuncias: number; ideias: number }>('GET', '/admin/pendencias').then((r) => setN(r.denuncias + r.ideias)).catch(() => {});
  }, [open, team, admin]);
  if (!team) return null;
  return (
    <>
      <button className="set-adm" onClick={() => setAdmin(true)}>
        <ShieldCheck size={24} strokeWidth={2.3} aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <b>Administração</b>
          <small>{n ? `${n} ${n === 1 ? 'coisa esperando' : 'coisas esperando'} você` : 'Pessoas, assinaturas, denúncias e jogo'}</small>
        </span>
        <ChevronRight size={20} aria-hidden="true" />
      </button>
      {admin && <Admin onClose={() => setAdmin(false)} />}
    </>
  );
}

/** E-mails de dicas e de saudade (só com conta e para maiores de 18; o de troca de senha sempre funciona). */
function EmailPrefs({ open }: { open: boolean }) {
  const acc = useAccount();
  const [pref, setPref] = useState<{ available: boolean; on: boolean } | null>(null);
  useEffect(() => {
    if (!open || !acc.user) return;
    http<{ available: boolean; on: boolean }>('GET', '/emails').then(setPref).catch(() => {});
  }, [open, acc.user]);
  if (!pref?.available) return null;
  const change = (on: boolean) => {
    setPref({ ...pref, on });
    http('PUT', '/emails', { on }).catch(() => (setPref({ ...pref }), toast('Não deu certo agora. Tente de novo.')));
  };
  return <Toggle id="set-emails" checked={pref.on} onChange={change} label="Dicas por e-mail" sub="Boas-vindas, dicas nos primeiros dias e um oi se você sumir. Poucos e-mails, nada de propaganda." />;
}

export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="set-group">
      <h3 className="set-h">{title}</h3>
      <div className="set-body">{children}</div>
    </section>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <label className="set-field" htmlFor={id}>
      <span>{label}</span>
      {children}
    </label>
  );
}

export function Toggle({ id, checked, onChange, label, sub }: { id: string; checked: boolean; onChange: (v: boolean) => void; label: string; sub?: string }) {
  return (
    <label className="set-tog" htmlFor={id}>
      <span className="set-tog-txt">
        <b>{label}</b>
        {sub && <small>{sub}</small>}
      </span>
      <span className="set-tog-btn">
        <input id={id} type="checkbox" role="switch" className="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      </span>
    </label>
  );
}
