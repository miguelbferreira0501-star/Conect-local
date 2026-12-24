// Administração › Histórico: quem fez o quê (Lumbi+, lumis, suspensões, denúncias, ideias, eventos e jogo).
import { useState } from 'react';
import { Ban, CalendarHeart, EyeOff, Flag, Gamepad2, Gift, History, Lightbulb, ShieldCheck, Sparkles, type LucideIcon } from 'lucide-react';
import { http } from '../../lib/social/api';
import { Carrega, data, falhou, fazHora, num, useAdmin, Vazio, type Tom } from './kit';

interface Acao {
  id: number;
  action: string;
  target: string;
  at: number;
  author: string | null;
  person: string | null;
}

/** Traduz o registro do servidor para uma frase. */
export function fraseDaAcao(action: string, target = '', person: string | null = null): { txt: string; icon: LucideIcon; tom: Tom } {
  const [tipo, valor = ''] = action.split(':');
  const para = person ? ` para ${person}` : '';
  const de = person ? ` de ${person}` : '';
  const coisa = target.startsWith('post') ? 'a publicação' : target.startsWith('comment') ? 'o comentário' : `o perfil${de}`;
  switch (tipo) {
    case 'plus':
      return valor === 'removido' ? { txt: `Tirou o Lumbi+${de}`, icon: Sparkles, tom: 'cinza' } : { txt: `Deu Lumbi+ até ${data(valor)}${para}`, icon: Sparkles, tom: 'mel' };
    case 'sementes':
      return { txt: `Deu ${num(Number(valor))} lumis${para}`, icon: Gift, tom: 'lilas' };
    case 'banir':
      return { txt: `Suspendeu a conta${de}`, icon: Ban, tom: 'rosa' };
    case 'desbanir':
      return { txt: `Reativou a conta${de}`, icon: ShieldCheck, tom: 'verde' };
    case 'denuncia':
      return valor === 'remover' ? { txt: target.startsWith('user') ? `Aceitou a denúncia e suspendeu ${person ?? 'a conta'}` : `Removeu ${coisa} depois de denúncia`, icon: Flag, tom: 'rosa' } : { txt: `Manteve ${coisa} depois de denúncia`, icon: Flag, tom: 'verde' };
    case 'ocultado-por-denuncias':
      return { txt: `Escondeu ${coisa} por receber várias denúncias`, icon: EyeOff, tom: 'rosa' };
    case 'ideia':
      return { txt: { publicada: 'Publicou uma ideia no mural', planejada: 'Marcou uma ideia como planejada', feita: 'Marcou uma ideia como feita', recusada: 'Recusou uma ideia', nova: 'Devolveu uma ideia para ler' }[valor] ?? 'Mexeu numa ideia', icon: Lightbulb, tom: 'mel' };
    case 'evento':
      return { txt: `${valor === 'apagar' ? 'Apagou' : 'Criou'} o evento${target ? ` "${target}"` : ''}`, icon: CalendarHeart, tom: 'ceu' };
    case 'jogo':
      return { txt: valor === 'voltar' ? `Voltou o jogo para a versão ${target.replace('versao:', '')}` : `Salvou a versão ${target.replace('versao:', '')} do jogo`, icon: Gamepad2, tom: 'lilas' };
    default:
      return { txt: action, icon: History, tom: 'cinza' };
  }
}

export function Historico({ abrir }: { abrir: (id: string) => void }) {
  const q = useAdmin<{ log: Acao[] }>('/admin/historico');
  const [mais, setMais] = useState<Acao[]>([]);
  const [fim, setFim] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <Carrega q={q}>
      {({ log }) => {
        const todas = [...log, ...mais.filter((m) => !log.some((l) => l.id === m.id))];
        if (!todas.length) return <Vazio icon={History} title="Nada por aqui ainda">Tudo o que a equipe fizer (dar Lumbi+, suspender, publicar ideias) fica guardado aqui.</Vazio>;
        return (
          <section className="adm-card">
            <ul className="adm-lista">
              {todas.map((l) => {
                const f = fraseDaAcao(l.action, l.target, l.person);
                const pessoa = l.person ? l.target.replace('user:', '') : null;
                const corpo = (
                  <>
                    <span className={`adm-ico tom-${f.tom}`}>
                      <f.icon size={18} strokeWidth={2.4} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <b>{f.txt}</b>
                      <small>
                        {l.author ?? 'Automático'} · {fazHora(l.at)}
                      </small>
                    </span>
                  </>
                );
                return (
                  <li key={l.id}>
                    {pessoa ? (
                      <button className="adm-atalho is-texto" onClick={() => abrir(pessoa)}>
                        {corpo}
                      </button>
                    ) : (
                      <div className="adm-atalho is-texto">{corpo}</div>
                    )}
                  </li>
                );
              })}
            </ul>
            {!fim && todas.length >= 40 && (
              <button
                className="btn btn-ghost adm-mais"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    const r = await http<{ log: Acao[] }>('GET', `/admin/historico?antes=${todas[todas.length - 1].id}`);
                    setMais([...mais, ...r.log]);
                    if (r.log.length < 40) setFim(true);
                  } catch (e) {
                    falhou(e);
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                {busy ? 'Carregando…' : 'Mostrar mais antigas'}
              </button>
            )}
          </section>
        );
      }}
    </Carrega>
  );
}
