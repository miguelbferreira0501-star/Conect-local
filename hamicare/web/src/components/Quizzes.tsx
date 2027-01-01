// Quizzes do Bem-estar: tela clara e adulta, com o Lumbi pequeno no topo, lista de quizzes em cartões com
// ícone e, durante o quiz, a mesma tela de pergunta do começo do app (marca/Pergunta.tsx): cena, pergunta e cartões.
import { useEffect, useState, type ComponentType } from 'react';
import { createPortal } from 'react-dom';
import {
  BatteryMedium, BookHeart, Brain, ChevronLeft, ChevronRight, Compass, HandHeart, Heart, Mail, MessageCircleHeart,
  Mountain, PenLine, Rocket, RotateCcw, ShieldCheck, Sparkles, Sunrise, Target, Users, Waves, Wind, X,
  type LucideProps,
} from 'lucide-react';
import { Hamster } from './Hamster';
import { CenaPergunta, ICONE_DA_RESPOSTA, Ico, Resposta, TONS } from './marca/Pergunta';
import type { Gesto } from './boneco/motor';
import { addJournal, rememberFact, useApp } from '../lib/store';
import { reactTo, reactToFact, type ChatReaction } from '../lib/chat';
import { toast } from './ui';
import { QUIZZES, WRITE_QUIZZES, type QuizDef, type WriteQuizDef } from '../data/quizzes';
import { play } from '../lib/sound';

/** O jeitinho do Lumbi em cada pergunta. */
const GESTOS: Gesto[] = ['pensa', 'inclina', 'olha-d', 'tchau', 'timido'];

type Tone = 'sage' | 'lavender' | 'sky' | 'peach' | 'rose' | 'sand';
const QUIZ_ICON: Record<string, [ComponentType<LucideProps>, Tone]> = {
  autocritica: [MessageCircleHeart, 'lavender'],
  descanso: [Waves, 'sky'],
  energia: [BatteryMedium, 'sand'],
  limites: [ShieldCheck, 'peach'],
  carinho: [Heart, 'rose'],
  estresse: [Wind, 'lavender'],
  relogio: [Sunrise, 'sand'],
  autocuidado: [HandHeart, 'sage'],
  foco: [Target, 'peach'],
  motivacao: [Rocket, 'sky'],
  sentimentos: [Sparkles, 'lavender'],
  amigo: [Users, 'rose'],
  lugar: [Mountain, 'sage'],
  superpoder: [Compass, 'sand'],
  bateria: [BatteryMedium, 'sage'],
  conhecer: [PenLine, 'rose'],
  'coisas-boas': [Sparkles, 'sand'],
  pensamentos: [Brain, 'lavender'],
  futuro: [Mail, 'sky'],
};

function QuizIcon({ id }: { id: string }) {
  const [Icon, tone] = QUIZ_ICON[id] ?? [Sparkles, 'lavender'];
  return (
    <span className={`qz-ico is-${tone}`} aria-hidden="true">
      <Icon size={22} strokeWidth={2.1} />
    </span>
  );
}

function QuizCard({ id, title, meta, onClick }: { id: string; title: string; meta: string; onClick: () => void }) {
  return (
    <button className="qz-card" onClick={onClick}>
      <QuizIcon id={id} />
      <span className="min-w-0 flex-1">
        <b>{title}</b>
        <small>{meta}</small>
      </span>
      <ChevronRight size={18} className="qz-chev" />
    </button>
  );
}

export function Quizzes({ onClose }: { onClose: () => void }) {
  const s = useApp();
  const [quiz, setQuiz] = useState<QuizDef | null>(null);
  const [wquiz, setWquiz] = useState<WriteQuizDef | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  /** A resposta marcada nesta pergunta (só vale ao tocar em Continuar). */
  const [marcada, setMarcada] = useState<string | null>(null);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  const start = (q: QuizDef) => {
    setQuiz(q);
    setAnswers([]);
    setMarcada(null);
  };
  const segue = () => {
    if (!marcada) return;
    play('acerto');
    setAnswers([...answers, marcada]);
    setMarcada(null);
  };
  const volta = () => {
    if (!qi) return setQuiz(null);
    setMarcada(answers[qi - 1]);
    setAnswers(answers.slice(0, -1));
  };
  const qi = answers.length;
  const done = !!quiz && qi >= quiz.questions.length;
  const top = done && quiz ? Object.entries(answers.reduce<Record<string, number>>((m, a) => ((m[a] = (m[a] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1])[0][0] : null;
  const result = quiz && top ? quiz.results[top] : null;
  useEffect(() => {
    if (done) play('conquista');
  }, [done]);

  const tom = TONS[(quiz ? QUIZZES.indexOf(quiz) + Math.min(qi, quiz.questions.length) : 0) % TONS.length];
  return createPortal(
    <div className={`qz ${quiz || wquiz ? 'is-pq' : ''}`} role="dialog" aria-modal="true" aria-label="Quizzes">
      <div className={quiz ? `pq is-${tom}` : wquiz ? 'pq is-lilas' : 'qz-in'}>
        {wquiz && <WriteQuiz key={wquiz.id} quiz={wquiz} onBack={() => setWquiz(null)} onClose={onClose} />}
        {!quiz && !wquiz && (
          <>
            <header className="qz-head">
              <button className="qz-x" onClick={onClose} aria-label="Voltar">
                <ChevronLeft size={22} />
              </button>
              <p className="qz-qtitle !m-0">Bem-estar</p>
              <span className="w-10" />
            </header>
            <section className="qz-hero">
              <div className="min-w-0 flex-1">
                <h1>Quizzes</h1>
                <p>Perguntas rápidas para entender melhor como você funciona.</p>
              </div>
              <span className="qz-peek" aria-hidden="true">
                <Hamster fur={s.pet.fur} outfit={s.pet.outfit} mood="feliz" size={104} label="" />
              </span>
            </section>
            <h2 className="qz-sec">Descobrir o seu jeito</h2>
            <div className="qz-list">
              {QUIZZES.map((q) => (
                <QuizCard key={q.id} id={q.id} title={q.title} meta={`${q.questions.length} perguntas · cerca de 1 min`} onClick={() => start(q)} />
              ))}
            </div>
            <h2 className="qz-sec">Para responder escrevendo</h2>
            <div className="qz-list">
              {WRITE_QUIZZES.map((q) => (
                <QuizCard key={q.id} id={q.id} title={q.title} meta={`${q.questions.length} perguntas · você escreve`} onClick={() => setWquiz(q)} />
              ))}
            </div>
            <p className="qz-note">Não são testes de saúde e não dão diagnóstico. Se estiver difícil, o CVV atende 24 horas pelo 188.</p>
          </>
        )}

        {quiz && !done && (
          <>
            <header className="qz-head">
              <button className="qz-x" onClick={volta} aria-label="Voltar">
                <ChevronLeft size={22} />
              </button>
              <Barra n={quiz.questions.length} qi={qi} />
              <button className="qz-x" onClick={onClose} aria-label="Sair">
                <X size={20} />
              </button>
            </header>
            <CenaPergunta key={`cena${qi}`} fur={s.pet.fur} outfit={s.pet.outfit} gesto={GESTOS[qi % GESTOS.length]} />
            <div className="pq-corpo" key={`q${qi}`}>
              <h2 className="obx-q">{quiz.questions[qi].q}</h2>
              {qi === 0 && <p className="pq-dica">{quiz.intro}</p>}
              <div className="pq-ops" role="radiogroup" aria-label={quiz.questions[qi].q}>
                {quiz.questions[qi].a.map(([label, key]) => {
                  const [I, c] = ICONE_DA_RESPOSTA[key] ?? [Sparkles, '#8F63D2'];
                  return <Resposta key={label} on={marcada === key} onClick={() => setMarcada(key)} icone={<Ico de={I} c={c} />} titulo={label} />;
                })}
              </div>
              <div className="pq-pe">
                <button className="pq-btn" onClick={segue} disabled={!marcada}>
                  {qi === quiz.questions.length - 1 ? 'Ver meu resultado' : 'Continuar'}
                </button>
              </div>
            </div>
          </>
        )}

        {quiz && done && result && (
          <>
            <header className="qz-head">
              <span />
              <p className="qz-qtitle !m-0">Seu resultado</p>
              <button className="qz-x" onClick={onClose} aria-label="Sair">
                <X size={20} />
              </button>
            </header>
            <CenaPergunta fur={s.pet.fur} outfit={s.pet.outfit} gesto="festa" duvida={false} />
            <div className="pq-corpo">
              <div className="pq-cartao">
                <small>{quiz.title}</small>
                <h2>{result.title}</h2>
                <p>{result.text}</p>
              </div>
              <div className="pq-cartao is-passo">
                <small>Um passo para hoje</small>
                <p>{result.tip}</p>
              </div>
              <div className="pq-pe">
                <button className="pq-sorteio" onClick={() => setAnswers([])}>
                  <RotateCcw size={17} strokeWidth={2.6} /> Refazer este quiz
                </button>
                <button className="pq-btn" onClick={() => setQuiz(null)}>
                  Ver outros quizzes
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}

/** Quiz de escrever: uma pergunta por vez, a pessoa escreve, o Lumbi reage e, no fim, mostra tudo junto. */
function WriteQuiz({ quiz, onBack, onClose }: { quiz: WriteQuizDef; onBack: () => void; onClose: () => void }) {
  const s = useApp();
  const [answers, setAnswers] = useState<(string | null)[]>([]);
  const [text, setText] = useState('');
  const [reaction, setReaction] = useState<ChatReaction | null>(null);
  const [saved, setSaved] = useState(false);
  const qi = answers.length;
  const done = qi >= quiz.questions.length && !reaction;
  const cur = quiz.questions[Math.min(qi, quiz.questions.length - 1)];
  const askedIdx = reaction ? qi - 1 : qi;
  useEffect(() => {
    if (done) play('conquista');
  }, [done]);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    if (cur.fact) rememberFact(cur.fact, t);
    const r = cur.fact ? reactToFact(cur.fact, t, s.pet.gender) : reactTo(t, s.pet.gender);
    setReaction(r);
    setAnswers([...answers, t]);
    setText('');
    play(r.care ? 'aviso' : 'acerto');
  };
  const skip = () => {
    setAnswers([...answers, null]);
    setText('');
  };
  const back = () => {
    if (reaction) return setReaction(null), setAnswers(answers.slice(0, -1));
    if (qi) return setAnswers(answers.slice(0, -1));
    onBack();
  };
  const filled = quiz.questions.map((q, k) => ({ q: q.q, a: answers[k] })).filter((x) => x.a);
  const save = () => {
    addJournal(filled.map((x) => `${x.q}\n${x.a}`).join('\n\n'), quiz.title);
    setSaved(true);
    toast('Guardado no seu diário');
  };

  if (done) {
    return (
      <>
        <header className="qz-head">
          <button className="qz-x" onClick={onBack} aria-label="Voltar para os quizzes">
            <ChevronLeft size={22} />
          </button>
          <p className="qz-qtitle !m-0">Suas respostas</p>
          <button className="qz-x" onClick={onClose} aria-label="Sair">
            <X size={20} />
          </button>
        </header>
        <CenaPergunta fur={s.pet.fur} outfit={s.pet.outfit} gesto="carinho" duvida={false} />
        <div className="pq-corpo">
          <h2 className="obx-q">{quiz.outro}</h2>
          {filled.length > 0 ? (
            filled.map((x) => (
              <div className="pq-cartao" key={x.q}>
                <small>{x.q}</small>
                <p>{x.a}</p>
              </div>
            ))
          ) : (
            <p className="pq-dica">Tudo bem pular. Quando quiser, é só voltar aqui.</p>
          )}
          <div className="pq-pe">
            <button className="pq-sorteio" onClick={() => (setAnswers([]), setSaved(false))}>
              <RotateCcw size={17} strokeWidth={2.6} /> Responder de novo
            </button>
            {filled.length > 0 && (
              <button className="pq-btn is-claro" onClick={save} disabled={saved}>
                <BookHeart size={19} /> {saved ? 'Guardado no diário' : 'Guardar no diário'}
              </button>
            )}
            <button className="pq-btn" onClick={onBack}>
              Ver outros quizzes
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <header className="qz-head">
        <button className="qz-x" onClick={back} aria-label="Voltar">
          <ChevronLeft size={22} />
        </button>
        <Barra n={quiz.questions.length} qi={askedIdx + (reaction ? 1 : 0)} />
        <button className="qz-x" onClick={onClose} aria-label="Sair">
          <X size={20} />
        </button>
      </header>
      <CenaPergunta key={askedIdx} fur={s.pet.fur} outfit={s.pet.outfit} gesto={reaction ? 'abraca' : GESTOS[askedIdx % GESTOS.length]} duvida={!reaction} />
      {reaction ? (
        <div className="pq-corpo" key={`r${askedIdx}`}>
          <h2 className="obx-q is-resposta">{reaction.text}</h2>
          <div className="pq-cartao">
            <small>Você escreveu</small>
            <p>{answers[askedIdx]}</p>
          </div>
          <div className="pq-pe">
            {reaction.care && (
              <a className="pq-btn is-claro" href="tel:188">
                Ligar 188 (CVV)
              </a>
            )}
            <button className="pq-btn" onClick={() => setReaction(null)}>
              {qi >= quiz.questions.length ? 'Ver minhas respostas' : 'Próxima pergunta'}
            </button>
          </div>
        </div>
      ) : (
        <form
          className="pq-corpo"
          key={`q${askedIdx}`}
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <h2 className="obx-q">{quiz.questions[askedIdx].q}</h2>
          {qi === 0 && <p className="pq-dica">{quiz.intro}</p>}
          <textarea
            className="pq-campo is-texto"
            value={text}
            maxLength={280}
            rows={3}
            placeholder={cur.placeholder}
            aria-label="Sua resposta"
            autoFocus
            onChange={(e) => setText(e.target.value)}
          />
          <div className="pq-pe">
            <button type="button" className="pq-sorteio" onClick={skip}>
              Pular esta
            </button>
            <button type="submit" className="pq-btn" disabled={!text.trim()}>
              Responder
            </button>
          </div>
        </form>
      )}
    </>
  );
}

const Barra = ({ n, qi }: { n: number; qi: number }) => (
  <div className="qz-bar" role="img" aria-label={`Pergunta ${Math.min(qi + 1, n)} de ${n}`}>
    {Array.from({ length: n }, (_, k) => (
      <i key={k} className={k < qi ? 'is-done' : k === qi ? 'is-now' : ''} />
    ))}
  </div>
);
