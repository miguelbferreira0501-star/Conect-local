// Cartinhas do Lumbi: o Lumbi sentadinho dentro de um envelope aberto, segurando uma carta, num fundo rosinha.
// Cada carta é um papel creme com um selo de borda picotada (o desenho do tipo da carta) e, se for nova,
// um lacre de cera com coração. Visual próprio, quentinho.
import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Hamster } from './Hamster';
import { Sheet } from './ui';
import { openGuardian } from './Guardian';
import { openUi } from '../lib/bus';
import { agoText, lettersOf, type Letter } from '../lib/mail';
import { dayDiff } from '../lib/util';
import { mailClear, mailRead, todayKey, useApp } from '../lib/store';

const ENV: Record<Letter['kind'], [string, string]> = {
  estrela: ['#8FC4F5', '#F5B82E'],
  arco: ['#B9DC8A', '#E0685F'],
  trofeu: ['#F2A04A', '#FFE27A'],
  coracao: ['#F5A9C0', '#E0554F'],
  presente: ['#C9B6FF', '#7E5BD9'],
};

/** Selo da carta: quadradinho colorido com borda picotada e o desenho do tipo. */
function Stamp({ kind }: { kind: Letter['kind'] }) {
  const [bg, ink] = ENV[kind];
  return (
    <svg viewBox="0 0 56 64" width="48" height="55" aria-hidden="true" className="mail-stamp">
      <rect x="3" y="3" width="50" height="58" rx="3" fill="#fff" />
      <rect x="3" y="3" width="50" height="58" rx="3" fill="none" stroke="#efe4d6" strokeWidth="5" strokeDasharray="0.1 6.4" strokeLinecap="round" />
      <rect x="8" y="8" width="40" height="48" rx="3" fill={bg} />
      <g transform="translate(-4 4)">
        {kind === 'estrela' && <path d="M32 12 l4.5 9 10 1.4 -7.2 7 1.7 10 -9 -4.8 -9 4.8 1.7 -10 -7.2 -7 10 -1.4 Z" fill={ink} stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />}
        {kind === 'arco' && <><path d="M18 36 A14 14 0 0 1 46 36" stroke={ink} strokeWidth="5" fill="none" /><path d="M23 36 A9 9 0 0 1 41 36" stroke="#F5B82E" strokeWidth="5" fill="none" /><path d="M28 36 A4 4 0 0 1 36 36" stroke="#5B8BD6" strokeWidth="4" fill="none" /></>}
        {kind === 'trofeu' && <><path d="M22 12 H42 V20 C42 28 36 31 32 31 C28 31 22 28 22 20 Z" fill={ink} stroke="#fff" strokeWidth="2.5" /><rect x="29" y="31" width="6" height="5" fill="#fff" /><rect x="24" y="36" width="16" height="4" rx="2" fill="#fff" /></>}
        {kind === 'coracao' && <path d="M32 38 C18 28 20 14 28 14 C31 14 32 17 32 17 C32 17 33 14 36 14 C44 14 46 28 32 38 Z" fill={ink} stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />}
        {kind === 'presente' && <><rect x="20" y="20" width="24" height="18" rx="3" fill={ink} stroke="#fff" strokeWidth="2.5" /><rect x="17" y="14" width="30" height="8" rx="3" fill={ink} stroke="#fff" strokeWidth="2.5" /><rect x="30" y="14" width="4" height="24" fill="#fff" /></>}
      </g>
    </svg>
  );
}

/** Lacre de cera com coração (carta nova). */
function Seal() {
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" className="mail-seal" aria-label="nova" role="img">
      <path d="M16 2 C19 2 20 4 22.5 4.5 C25 5 27.5 6 28 9 C28.5 11.5 30 13 30 16 C30 19 28.5 20.5 28 23 C27.5 26 25 27 22.5 27.5 C20 28 19 30 16 30 C13 30 12 28 9.5 27.5 C7 27 4.5 26 4 23 C3.5 20.5 2 19 2 16 C2 13 3.5 11.5 4 9 C4.5 6 7 5 9.5 4.5 C12 4 13 2 16 2 Z" fill="#C9546E" />
      <circle cx="16" cy="16" r="9.5" fill="#B4445E" />
      <path d="M16 21 C11 17.5 11.8 12.5 14.5 12.5 C15.6 12.5 16 13.6 16 13.6 C16 13.6 16.4 12.5 17.5 12.5 C20.2 12.5 21 17.5 16 21 Z" fill="#F6C6D0" />
    </svg>
  );
}

/** O Lumbi dentro do envelope aberto, segurando uma cartinha. */
function EnvelopeScene({ fur }: { fur: string }) {
  return (
    <div className="mail-env" aria-hidden="true">
      <svg viewBox="0 0 220 150" className="mail-env-back">
        <path d="M14 58 L110 4 L206 58 Z" fill="#E7A9B4" />
        <rect x="14" y="56" width="192" height="92" rx="12" fill="#EDB6C0" />
      </svg>
      <div className="mail-env-pet">
        <Hamster fur={fur} size={150} mood="feliz" outfit={{ chapeu: null, oculos: null, roupa: null, acessorio: null }} label="" />
      </div>
      <svg viewBox="0 0 220 150" className="mail-env-front">
        <g transform="translate(34 14) rotate(12 150 60)">
          <rect x="120" y="22" width="64" height="70" rx="5" fill="#FFFDF7" stroke="#EADBC9" strokeWidth="2" />
          <path d="M131 40 H172 M131 50 H168 M131 60 H160" stroke="#D9C7B3" strokeWidth="3" strokeLinecap="round" />
          <path d="M152 80 C145 75 146 68 150 68 C151.5 68 152 69.5 152 69.5 C152 69.5 152.5 68 154 68 C158 68 159 75 152 80 Z" fill="#E07A8E" />
        </g>
        <path d="M14 66 L110 118 L206 66 V138 A10 10 0 0 1 196 148 H24 A10 10 0 0 1 14 138 Z" fill="#F6C9D1" />
        <path d="M14 66 L110 118 L206 66" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="3" strokeLinejoin="round" />
        <path d="M14 146 L86 102 M206 146 L134 102" stroke="#E7A9B4" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      {[0, 1, 2].map((i) => (
        <span key={i} className="mail-heart" style={{ ['--i' as string]: i }}>
          ♥
        </span>
      ))}
    </div>
  );
}

export function MailScreen({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useApp();
  const [letter, setLetter] = useState<Letter | null>(null);
  if (!open) return null;
  const today = todayKey();
  const all = lettersOf(s, today);
  const read = new Set(s.mail?.read ?? []);
  const fresh = all.filter((l) => !read.has(l.id));
  const old = all.filter((l) => read.has(l.id));
  const row = (l: Letter, isNew: boolean) => (
    <li key={l.id}>
      <button className={`mail-row ${isNew ? 'is-new' : ''}`} onClick={() => (setLetter(l), mailRead(l.id))}>
        <Stamp kind={l.kind} />
        <span className="min-w-0 flex-1 text-left">
          <b>{l.title}</b>
          <small>
            {agoText(l.date, today)}
            {l.expires ? ` · Expira em ${Math.max(0, dayDiff(today, l.expires))} dias` : ''}
          </small>
        </span>
        {isNew && <Seal />}
      </button>
    </li>
  );
  return (
    <div className="mail" role="dialog" aria-modal="true" aria-label={`Cartinhas do ${s.pet.name}`}>
      <div className="mail-sky">
        <button className="mail-back" onClick={onClose} aria-label="Voltar">
          <ChevronLeft size={34} strokeWidth={3.5} />
        </button>
        <EnvelopeScene fur={s.pet.fur} />
      </div>
      <div className="mail-panel">
        <div className="flex items-center justify-between gap-3">
          <h2>Cartinhas do {s.pet.name}</h2>
          {all.length > 0 && (
            <button className="mail-clear" onClick={() => mailClear(all.map((l) => l.id))}>
              Limpar tudo
            </button>
          )}
        </div>
        {fresh.length > 0 && (
          <>
            <p className="mail-label">
              Chegaram agora <span>{fresh.length}</span>
            </p>
            <ul className="grid gap-3">{fresh.map((l) => row(l, true))}</ul>
          </>
        )}
        {old.length > 0 && (
          <>
            <p className="mail-label">Já lidas</p>
            <ul className="grid gap-3">{old.map((l) => row(l, false))}</ul>
          </>
        )}
        {!all.length && <p className="py-10 text-center text-[15px] font-bold text-[#a08672]">Nenhuma cartinha por enquanto. O {s.pet.name} avisa quando chegar.</p>}
      </div>
      <Sheet open={!!letter} onClose={() => setLetter(null)} title={letter?.title ?? ''}>
        {letter && (
          <div className="grid gap-4 pb-2 pt-1">
            <p className="text-[16px] leading-relaxed">{letter.body}</p>
            {letter.action && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  const go = letter.action!.go;
                  setLetter(null);
                  onClose();
                  if (go === 'guardioes') openGuardian();
                  else openUi(go);
                }}
              >
                {letter.action.label}
              </button>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}
