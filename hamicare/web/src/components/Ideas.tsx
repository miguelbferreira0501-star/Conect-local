// Mural "Ideias para o Lumbi": mandar sugestões (só a equipe lê) e votar nas que a equipe publicou.
// As mais votadas sobem e entram primeiro no app.
import { useCallback, useEffect, useState } from 'react';
import { ChevronUp } from 'lucide-react';
import { Empty, Sheet, toast } from './ui';
import { http } from '../lib/social/api';
import { useAccount } from '../lib/account';
import { IDEA_MAX, IDEA_STATUS_LABEL, type BoardIdea, type MyIdea } from '../shared/ideas';

interface Data {
  board: BoardIdea[];
  mine: MyIdea[];
  canSend: boolean;
}

const fail = (e: unknown) => toast(e instanceof Error ? e.message : 'Não deu certo agora. Tente de novo.');

export function IdeasSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const acc = useAccount();
  const [data, setData] = useState<Data | null>(null);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const load = useCallback(() => http<Data>('GET', '/ideias').then(setData).catch(fail), []);
  useEffect(() => {
    if (open && acc.user) load();
  }, [open, acc.user, load]);

  const vote = async (i: BoardIdea) => {
    const on = !i.voted;
    // Responde na hora; se o servidor recusar, volta como estava.
    setData((d) => d && { ...d, board: d.board.map((b) => (b.id === i.id ? { ...b, voted: on, votes: b.votes + (on ? 1 : -1) } : b)) });
    try {
      const r = await http<{ votes: number }>('POST', `/ideias/${i.id}/voto`, { on });
      setData((d) => d && { ...d, board: d.board.map((b) => (b.id === i.id ? { ...b, votes: r.votes } : b)) });
    } catch (e) {
      fail(e);
      load();
    }
  };

  const send = async () => {
    if (text.trim().length < 3 || sending) return;
    setSending(true);
    try {
      await http('POST', '/ideias', { text });
      setText('');
      toast('Ideia enviada! A equipe vai ler.');
      load();
    } catch (e) {
      fail(e);
    } finally {
      setSending(false);
    }
  };

  const open_ = data?.board.filter((b) => b.status !== 'feita') ?? [];
  const done = data?.board.filter((b) => b.status === 'feita') ?? [];

  return (
    <Sheet open={open} onClose={onClose} title="Ideias para o Lumbi">
      <div className="grid gap-5 pt-1">
        <p className="text-[15px] text-muted">Vote no que o Lumbi deve ganhar. As ideias mais votadas entram primeiro no app.</p>

        {!acc.user ? (
          <Empty>Entre na sua conta (em Ajustes) para votar e mandar ideias.</Empty>
        ) : !data ? (
          <p className="text-muted">Carregando…</p>
        ) : (
          <>
            {data.canSend && (
              <section className="card grid gap-2 p-3">
                <label htmlFor="idea-text" className="text-[15px] font-extrabold">
                  Tem uma ideia?
                </label>
                <textarea
                  id="idea-text"
                  className="field min-h-[84px] resize-none"
                  maxLength={IDEA_MAX}
                  placeholder="Ex.: o Lumbi podia ter um cantinho de leitura"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
                <div className="flex items-center gap-2">
                  <span className="flex-1 text-[12px] text-muted">Só a equipe lê. Se ela entrar no mural, todo mundo pode votar (sem o seu nome).</span>
                  <button className="btn btn-primary btn-sm" disabled={text.trim().length < 3 || sending} onClick={send}>
                    Enviar
                  </button>
                </div>
              </section>
            )}

            <section className="grid gap-2">
              <h3 className="eyebrow">Mais votadas</h3>
              {open_.length ? (
                <ul className="grid gap-2">
                  {open_.map((i) => (
                    <li key={i.id} className="card flex items-center gap-3 p-3">
                      <button className={`idea-vote ${i.voted ? 'is-on' : ''}`} aria-pressed={i.voted} aria-label={`${i.voted ? 'Tirar voto' : 'Votar'}: ${i.text}`} onClick={() => vote(i)}>
                        <ChevronUp size={20} strokeWidth={3} />
                        <b className="tabular-nums">{i.votes}</b>
                      </button>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-bold leading-snug">{i.text}</span>
                        {(i.status === 'planejada' || i.mine) && (
                          <span className="mt-1 flex flex-wrap gap-1">
                            {i.status === 'planejada' && <span className="chip chip-accent !py-0.5 !text-[11px]">Vai entrar</span>}
                            {i.mine && <span className="chip chip-plain !py-0.5 !text-[11px]">Sua ideia</span>}
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty>O mural ainda está vazio. Mande a primeira ideia!</Empty>
              )}
            </section>

            {!!done.length && (
              <section className="grid gap-2">
                <h3 className="eyebrow">Já estão no Lumbi</h3>
                <ul className="grid gap-1.5">
                  {done.map((i) => (
                    <li key={i.id} className="flex items-start gap-2 text-[14px]">
                      <span aria-hidden="true">✅</span>
                      <span className="min-w-0 flex-1">
                        {i.text} {i.votes > 0 && <span className="text-muted">· {i.votes} {i.votes === 1 ? 'voto' : 'votos'}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {!!data.mine.length && (
              <section className="grid gap-2">
                <h3 className="eyebrow">Suas ideias</h3>
                <ul className="grid gap-1.5">
                  {data.mine.map((i) => (
                    <li key={i.id} className="rounded-2xl bg-surface2 p-2.5 text-[14px]">
                      <span className="block">{i.text}</span>
                      <span className="text-[12px] font-bold text-muted">{IDEA_STATUS_LABEL[i.status]}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    </Sheet>
  );
}
