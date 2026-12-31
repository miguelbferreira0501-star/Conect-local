// As frases de ajuda do Lumbi: só no primeiro dia, uma vez. Ele mostra cada pedaço do Início com a luz acesa em cima.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { todayKey, useApp } from '../../lib/store';
import type { PetMood } from '../../types';
import { Balao } from './Balao';

const CHAVE = 'hamicare:guia';
const visto = () => {
  try {
    return !!localStorage.getItem(CHAVE);
  } catch {
    return true;
  }
};
const marcar = () => {
  try {
    localStorage.setItem(CHAVE, '1');
  } catch {
    /* sem armazenamento: só nesta visita */
  }
};

interface Passo { alvo?: string; fala: (nome: string, pet: string) => React.ReactNode; mood: PetMood; botao: string }
const PASSOS: Passo[] = [
  { mood: 'feliz', botao: 'Me mostra!', fala: (n, p) => <>{n ? `${n}, você` : 'Você'} chegou! Eu sou o <em>{p}</em> e esta é a nossa casa. Vem, eu te mostro rapidinho.</> },
  { alvo: '.hc-tasks .task', mood: 'risada', botao: 'Próximo', fala: () => <>Aqui ficam as suas <em>missões</em>. Fez uma? Toca no quadradinho que eu faço festa daqui!</> },
  { alvo: '.hc-trip', mood: 'animado', botao: 'Próximo', fala: () => <>Cada missão me leva mais perto de uma <em>aventura</em>. Eu viajo e volto com presente na mala.</> },
  { alvo: '.tabbar', mood: 'amor', botao: 'Próximo', fala: () => <>Aqui embaixo tem a <em>loja</em>, a sua bolsa e os meus amigos. Eu fico uma graça de roupinha, só avisando.</> },
  { mood: 'calmo', botao: 'Começar com o Lumbi', fala: () => <>É isso! Sem cobrança, tá? Um passinho por dia já me faz <em>abanar o rabo</em>.</> },
];

type Caixa = { x: number; y: number; w: number; h: number };

export function Guia() {
  const s = useApp();
  const [i, setI] = useState(-1);
  const [luz, setLuz] = useState<Caixa | null>(null);
  const tela = useRef<HTMLDivElement>(null);
  // Espera as outras telas (boas-vindas do dia, humor…) fecharem antes de aparecer.
  useEffect(() => {
    if (visto() || s.createdAt !== todayKey()) return;
    let calmo = 0;
    const t = setInterval(() => {
      calmo = document.querySelector('[role="dialog"], [aria-modal="true"]') ? 0 : calmo + 1;
      if (calmo < 4) return;
      clearInterval(t);
      setI(0);
    }, 600);
    return () => clearInterval(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const p = i >= 0 ? PASSOS[i] : null;
  const medir = useCallback(() => {
    const el = p?.alvo ? document.querySelector(p.alvo) : null;
    if (!el) return setLuz(null);
    const r = el.getBoundingClientRect();
    setLuz({ x: Math.max(4, r.left - 6), y: r.top - 6, w: Math.min(innerWidth - 8, r.width + 12), h: r.height + 12 });
  }, [p]);
  useLayoutEffect(() => {
    if (!p) return;
    const el = p.alvo ? document.querySelector(p.alvo) : null;
    if (el && p.alvo !== '.tabbar') {
      const r = el.getBoundingClientRect();
      window.scrollBy({ top: r.top + r.height / 2 - innerHeight * 0.74, behavior: 'instant' as ScrollBehavior });
    }
    medir();
    const t = setTimeout(medir, 250);
    window.addEventListener('resize', medir);
    tela.current?.focus({ preventScroll: true });
    return () => (clearTimeout(t), window.removeEventListener('resize', medir));
  }, [p, medir]);
  if (!p) return null;
  const fim = () => {
    marcar();
    setI(-1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const segue = () => (i + 1 < PASSOS.length ? setI(i + 1) : fim());
  const nome = (s.profile.name ?? '').trim().split(' ')[0];
  return (
    <div ref={tela} tabIndex={-1} className="gu" role="dialog" aria-modal="true" aria-label="Conhecendo o app">
      <svg className="gu-luz" aria-hidden="true">
        <defs>
          <mask id="gu-furo">
            <rect width="100%" height="100%" fill="#fff" />
            {luz && <rect x={luz.x} y={luz.y} width={luz.w} height={luz.h} rx={Math.min(30, luz.h / 2)} fill="#000" />}
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="#14264d" fillOpacity="0.72" mask="url(#gu-furo)" />
        {luz && <rect x={luz.x} y={luz.y} width={luz.w} height={luz.h} rx={Math.min(30, luz.h / 2)} fill="none" stroke="#FFD35C" strokeWidth="3.5" strokeDasharray="10 8" strokeLinecap="round" />}
      </svg>
      <button className="gu-pular" onClick={fim}>
        Pular
      </button>
      <div className={`gu-meio ${luz ? 'tem-luz' : ''}`} style={luz ? { bottom: `calc(100% - ${luz.y - 62}px)` } : undefined} key={i}>
        <Balao mood={p.mood}>
          <p>{p.fala(nome, s.pet.name || 'Lumbi')}</p>
          <div className="gu-pe">
            <span className="gu-pontos" aria-label={`${i + 1} de ${PASSOS.length}`}>
              {PASSOS.map((_, k) => (
                <i key={k} className={k === i ? 'is-on' : ''} />
              ))}
            </span>
            <button className="gu-btn" onClick={segue}>
              {p.botao}
            </button>
          </div>
        </Balao>
        {luz && (
          <svg className="gu-seta" viewBox="0 0 70 60" aria-hidden="true">
            <path d="M8 4C22 2 40 8 36 20C33 29 20 26 24 17C30 6 56 16 50 50" />
            <path d="M39 42L50 53L60 40" />
          </svg>
        )}
      </div>
    </div>
  );
}
