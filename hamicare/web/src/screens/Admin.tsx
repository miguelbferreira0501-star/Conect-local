// Administração do Lumbi (só para quem tem papel de admin no servidor; o servidor confere de novo em cada pedido).
// No celular: barra embaixo com cinco abas. No computador e no tablet deitado: menu ao lado com tudo.
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, CalendarHeart, ChartColumn, Ellipsis, Gamepad2, History, House, MessagesSquare, RefreshCw, TrendingUp, Users, Wallet, X, type LucideIcon } from 'lucide-react';
import { http } from '../lib/social/api';
import { Atalho, esquecer, type Secao, type Tom } from './admin/kit';
import { Resumo, type Pendencias } from './admin/Resumo';
import { FichaPessoa, Pessoas } from './admin/Pessoas';
import { Comunidade, type AbaComunidade } from './admin/Comunidade';
import { Dinheiro } from './admin/Dinheiro';
import { Crescimento } from './admin/Crescimento';
import { Eventos } from './admin/Eventos';
import { Historico } from './admin/Historico';
import { Jogo, type JogoVoltar } from './admin/Jogo';

const SECOES: Record<Secao, { label: string; titulo: string; sub: string; icon: LucideIcon; tom: Tom }> = {
  inicio: { label: 'Início', titulo: 'Administração', sub: 'O que está acontecendo no Lumbi', icon: House, tom: 'lilas' },
  pessoas: { label: 'Pessoas', titulo: 'Pessoas', sub: 'Achar alguém e cuidar da conta', icon: Users, tom: 'lilas' },
  comunidade: { label: 'Comunidade', titulo: 'Comunidade', sub: 'Denúncias, ideias e amizades', icon: MessagesSquare, tom: 'ceu' },
  dinheiro: { label: 'Dinheiro', titulo: 'Dinheiro', sub: 'Assinaturas e pagamentos', icon: Wallet, tom: 'verde' },
  mais: { label: 'Mais', titulo: 'Mais', sub: 'Crescimento, eventos, jogo e histórico', icon: Ellipsis, tom: 'cinza' },
  crescimento: { label: 'Crescimento', titulo: 'Crescimento', sub: 'Quem volta e de onde vêm', icon: TrendingUp, tom: 'rosa' },
  eventos: { label: 'Eventos', titulo: 'Eventos', sub: 'Missões especiais com prêmio', icon: CalendarHeart, tom: 'ceu' },
  jogo: { label: 'Jogo', titulo: 'Jogo', sub: 'Níveis, prêmios, arenas e baús', icon: Gamepad2, tom: 'lilas' },
  historico: { label: 'Histórico', titulo: 'Histórico', sub: 'Tudo o que a equipe já fez', icon: History, tom: 'mel' },
};
const BARRA: Secao[] = ['inicio', 'pessoas', 'comunidade', 'dinheiro', 'mais'];
const DENTRO_DE_MAIS: Secao[] = ['crescimento', 'eventos', 'jogo', 'historico'];
const LADO: Secao[] = ['inicio', 'pessoas', 'comunidade', 'dinheiro', ...DENTRO_DE_MAIS];

export function Admin({ onClose }: { onClose: () => void }) {
  const [secao, setSecao] = useState<Secao>('inicio');
  const [aba, setAba] = useState<AbaComunidade>('denuncias');
  const [pend, setPend] = useState<Pendencias | null>(null);
  const [pessoa, setPessoa] = useState<string | null>(null);
  /** Muda quando algo foi alterado numa ficha (a lista de pessoas busca de novo). */
  const [versao, setVersao] = useState(0);
  /** Recomeça a aba atual (botão de atualizar). */
  const [vez, setVez] = useState(0);
  const rolagem = useRef<HTMLDivElement>(null);
  /** O editor do jogo tem páginas próprias: quando uma está aberta, o voltar é dele. */
  const [jogoVoltar, setJogoVoltar] = useState<JogoVoltar | null>(null);

  const buscaPend = useCallback(() => {
    http<Pendencias>('GET', '/admin/pendencias').then(setPend).catch(() => {});
  }, []);
  useEffect(() => {
    buscaPend();
    return () => esquecer();
  }, [buscaPend]);
  useEffect(() => {
    rolagem.current?.scrollTo(0, 0);
  }, [secao, jogoVoltar?.titulo]);

  const ir = (s: Secao, a?: string) => {
    setSecao(s);
    setJogoVoltar(null);
    if (s === 'comunidade') setAba((a as AbaComunidade) ?? 'denuncias');
  };
  const mudou = useCallback(() => {
    setVersao((v) => v + 1);
    buscaPend();
  }, [buscaPend]);
  const s = SECOES[secao];
  const dentro = DENTRO_DE_MAIS.includes(secao);
  const espera = (pend?.denuncias ?? 0) + (pend?.ideias ?? 0);

  // Fora da gaveta de Ajustes (uma gaveta com animação prende o "fixed" dentro dela).
  return createPortal(
    <div
      className="adm"
      role="dialog"
      aria-modal="true"
      aria-label="Administração"
      // Tocar num número já seleciona tudo: é só digitar o novo por cima.
      onFocus={(e) => e.target instanceof HTMLInputElement && e.target.type === 'number' && e.target.select()}
    >
      <nav className="adm-lado" aria-label="Seções">
        <p>
          <ChartColumn size={20} strokeWidth={2.6} aria-hidden="true" /> Lumbi <small>Administração</small>
        </p>
        {LADO.map((id) => {
          const x = SECOES[id];
          return (
            <button key={id} aria-current={secao === id ? 'page' : undefined} onClick={() => ir(id)}>
              <x.icon size={20} strokeWidth={2.3} aria-hidden="true" /> {x.label}
              {id === 'comunidade' && espera > 0 && <em className="adm-conta">{espera}</em>}
            </button>
          );
        })}
      </nav>
      <div className="adm-corpo">
        <header className="adm-topo">
          {(jogoVoltar || dentro) && (
            <button className={`icon-btn ${jogoVoltar ? '' : 'so-celular'}`} onClick={() => (jogoVoltar ? jogoVoltar.voltar() : ir('mais'))} aria-label="Voltar">
              <ArrowLeft size={20} />
            </button>
          )}
          <span className="min-w-0 flex-1">
            <h1>{jogoVoltar?.titulo ?? s.titulo}</h1>
            <small>{jogoVoltar ? 'Jogo' : s.sub}</small>
          </span>
          {secao !== 'mais' && secao !== 'jogo' && (
            <button className="icon-btn" onClick={() => (esquecer('/admin/'), setVez((v) => v + 1), buscaPend())} aria-label="Atualizar">
              <RefreshCw size={19} />
            </button>
          )}
          <button className="icon-btn" onClick={onClose} aria-label="Fechar administração">
            <X size={20} />
          </button>
        </header>
        <main className="adm-rola" ref={rolagem}>
          <div className={`adm-meio s-${secao}`} key={vez}>
            {secao === 'inicio' && <Resumo ir={ir} abrir={setPessoa} pend={pend} />}
            {secao === 'pessoas' && <Pessoas abrir={setPessoa} versao={versao} />}
            {secao === 'comunidade' && <Comunidade aba={aba} setAba={setAba} pend={pend} abrir={setPessoa} onChange={mudou} />}
            {secao === 'dinheiro' && <Dinheiro />}
            {secao === 'mais' && (
              <div className="adm-card">
                <div className="adm-lista">
                  {DENTRO_DE_MAIS.map((id) => (
                    <Atalho key={id} icon={SECOES[id].icon} tom={SECOES[id].tom} title={SECOES[id].titulo} sub={SECOES[id].sub} onClick={() => ir(id)} />
                  ))}
                </div>
              </div>
            )}
            {secao === 'crescimento' && <Crescimento />}
            {secao === 'eventos' && <Eventos onChange={buscaPend} />}
            {secao === 'jogo' && <Jogo pagina={jogoVoltar} setPagina={setJogoVoltar} />}
            {secao === 'historico' && <Historico abrir={setPessoa} />}
          </div>
        </main>
        <nav className="adm-barra" aria-label="Seções">
          {BARRA.map((id) => {
            const x = SECOES[id];
            const on = secao === id || (id === 'mais' && dentro);
            return (
              <button key={id} aria-current={on ? 'page' : undefined} onClick={() => ir(id)}>
                <span>
                  <x.icon size={22} strokeWidth={on ? 2.6 : 2.2} aria-hidden="true" />
                  {id === 'comunidade' && espera > 0 && <em aria-label={`${espera} esperando`}>{espera > 99 ? '99+' : espera}</em>}
                </span>
                {x.label}
              </button>
            );
          })}
        </nav>
      </div>
      <FichaPessoa id={pessoa} onClose={() => setPessoa(null)} onChange={mudou} />
    </div>,
    document.body,
  );
}
