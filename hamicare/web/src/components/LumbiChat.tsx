// Balão de conversa do Início: o Lumbi pergunta ("Como foi o seu dia?"), a pessoa toca numa resposta pronta
// ou escreve do jeito dela, e ele reage ao que leu. Abre pelo botão de balão ou sozinho à noite, uma vez.
import { useEffect, useRef, useState } from 'react';
import { Pencil, Send } from 'lucide-react';
import { nextQuestion, reactTo, reactToFact, type ChatQuestion, type ChatReaction } from '../lib/chat';
import { addJournal, rememberFact, talkAsked, todayKey, useApp } from '../lib/store';
import { play } from '../lib/sound';
import { toast } from './ui';
import type { PetMood } from '../types';

export function LumbiChat({ onClose, onMood }: { onClose: () => void; onMood: (m: PetMood | null) => void }) {
  const s = useApp();
  const today = todayKey();
  const [asked, setAsked] = useState<string[]>([]);
  const [q, setQ] = useState<ChatQuestion>(() => nextQuestion(s, today));
  const [writing, setWriting] = useState(false);
  const [text, setText] = useState('');
  const [reply, setReply] = useState<(ChatReaction & { typed?: string }) | null>(null);
  const [saved, setSaved] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    talkAsked(q.id);
    onMood('feliz');
  }, [q.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => onMood(null), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (writing) input.current?.focus();
  }, [writing]);

  const answer = (r: ChatReaction & { typed?: string }) => {
    setReply(r);
    setWriting(false);
    setSaved(false);
    onMood(r.mood);
    play(r.care ? 'aviso' : 'latido');
  };
  const send = () => {
    const t = text.trim();
    if (!t) return;
    if (q.fact) rememberFact(q.fact, t);
    const r = q.fact ? reactToFact(q.fact, t, s.pet.gender) : reactTo(t, s.pet.gender);
    answer({ ...r, typed: t });
    setText('');
  };
  const more = () => {
    const skip = [...asked, q.id];
    setAsked(skip);
    setReply(null);
    setQ(nextQuestion(s, today, new Date(), skip));
  };

  return (
    <div className="hr-bubble hr-memo hr-chat" role="dialog" aria-label={`Conversa com o ${s.pet.name}`}>
      <button className="hr-memo-x" onClick={onClose} aria-label="Fechar a conversa">
        ×
      </button>
      {!reply && (
        <>
          <p key={q.id}>{q.text}</p>
          {writing ? (
            <form
              className="hr-chat-write"
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <textarea
                ref={input}
                value={text}
                maxLength={200}
                rows={2}
                placeholder={q.placeholder}
                aria-label="Sua resposta"
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
              />
              <button type="submit" disabled={!text.trim()} aria-label="Enviar resposta" data-sound="none">
                <Send size={18} strokeWidth={2.6} />
              </button>
            </form>
          ) : (
            <>
              <div className="hr-memo-replies">
                {q.replies.map((r) => (
                  <button key={r.label} onClick={() => answer({ text: r.answer, mood: 'risada' })} data-sound="none">
                    {r.label}
                  </button>
                ))}
              </div>
              <button className="hr-chat-pen" onClick={() => setWriting(true)}>
                <Pencil size={14} strokeWidth={2.8} /> Escrever do meu jeito
              </button>
            </>
          )}
        </>
      )}
      {reply && (
        <>
          <p key={reply.text} className={reply.care ? 'hr-chat-care' : undefined}>
            {reply.text}
          </p>
          {reply.care && (
            <a className="hr-chat-cvv" href="tel:188">
              Ligar 188 (CVV)
            </a>
          )}
          <div className={`hr-memo-replies ${q.diary && reply.typed && !saved ? 'is-3' : ''}`}>
            <button onClick={more} data-sound="none">
              {q.diary && reply.typed && !saved ? 'Mais uma' : 'Mais uma 💬'}
            </button>
            {q.diary && reply.typed && !saved && (
              <button
                className="is-diary"
                onClick={() => {
                  addJournal(reply.typed!, q.text);
                  setSaved(true);
                  toast('Guardado no seu diário 📔');
                }}
                aria-label="Guardar no diário"
              >
                📔 Diário
              </button>
            )}
            <button onClick={onClose} data-sound="none">
              Tchau! 👋
            </button>
          </div>
        </>
      )}
    </div>
  );
}
