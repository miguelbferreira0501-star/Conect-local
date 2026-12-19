// Quizzes do Bem-estar: tela clara e adulta, com o Lumbi pequeno no topo, lista de quizzes em cartões com
// ícone e, durante o quiz, pergunta grande e opções em botões largos. O Lumbi reage a cada resposta.
import { useEffect, useState, type ComponentType } from 'react';
import { createPortal } from 'react-dom';
import {
  BatteryMedium, BookHeart, Brain, ChevronLeft, ChevronRight, Compass, HandHeart, Heart, Mail, MessageCircleHeart,
  Mountain, PenLine, Rocket, RotateCcw, Send, ShieldCheck, Sparkles, Sunrise, Target, Users, Waves, Wind, X,
  type LucideProps,
} from 'lucide-react';
import { Hamster } from './Hamster';
import { PetAct, type Trick } from './LivePet';
import { addJournal, rememberFact, useApp } from '../lib/store';
import { reactTo, reactToFact, type ChatReaction } from '../lib/chat';
import { toast } from './ui';
import { QUIZZES, WRITE_QUIZZES, type QuizDef, type WriteQuizDef } from '../data/quizzes';
import { play } from '../lib/sound';

const QUESTION_ACTS: Trick[] = ['curioso', 'estrela', 'coracao', 'acenar', 'late', 'musica'];
const RESULT_ACTS: Trick[] = ['comemora', 'danca', 'coracao', 'estrela'];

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
  const [hop, setHop] = useState(0);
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
  };
  const qi = answers.length;
  const done = !!quiz && qi >= quiz.questions.length;
  const top = done && quiz ? Object.entries(answers.reduce<Record<string, number>>((m, a) => ((m[a] = (m[a] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1])[0][0] : null;
  const result = quiz && top ? quiz.results[top] : null;
  useEffect(() => {
    if (done) play('conquista');
  }, [done]);

  return createPortal(
    <div className="qz" role="dialog" aria-modal="true" aria-label="Quizzes">
      <div className="qz-in">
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
              <button className="qz-x" onClick={() => (qi ? setAnswers(answers.slice(0, -1)) : setQuiz(null))} aria-label="Voltar">
                <ChevronLeft size={22} />
              </button>
              <div className="qz-bar" aria-label={`Pergunta ${qi + 1} de ${quiz.questions.length}`}>
                {quiz.questions.map((_, k) => (
                  <i key={k} className={k < qi ? 'is-done' : k === qi ? 'is-now' : ''} />
                ))}
              </div>
              <button className="qz-x" onClick={onClose} aria-label="Sair">
                <X size={20} />
              </button>
            </header>
            <p className="qz-qtitle">{quiz.title}</p>
            {qi === 0 && <p className="qz-intro">{quiz.intro}</p>}
            <div className="qz-ask">
              <PetAct key={`pet${hop}`} t={QUESTION_ACTS[qi % QUESTION_ACTS.length]} size={112} className="qz-pose" quiet />
              <p className="qz-q" key={`q${qi}`}>
                {quiz.questions[qi].q}
              </p>
            </div>
            <div className="qz-opts">
              {quiz.questions[qi].a.map(([label, key], k) => (
                <button
                  key={label}
                  className="qz-opt"
                  style={{ animationDelay: `${k * 50}ms` }}
                  onClick={() => {
                    play('acerto');
                    setHop((h) => h + 1);
                    setAnswers([...answers, key]);
                  }}
                >
                  {label}
                </button>
              ))}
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
            <div className="qz-result">
              <span className="qz-burst" aria-hidden="true" />
              <PetAct t={RESULT_ACTS[quiz.id.length % RESULT_ACTS.length]} size={150} className="qz-rpose" />
              <small>{quiz.title}</small>
              <h2>{result.title}</h2>
              <p>{result.text}</p>
              <div className="qz-tip">
                <b>Um passo para hoje</b>
                <span>{result.tip}</span>
              </div>
              <div className="grid w-full gap-2">
                <button className="qz-btn" onClick={() => setQuiz(null)}>
                  Ver outros quizzes
                </button>
                <button className="qz-btn is-ghost" onClick={() => setAnswers([])}>
                  <RotateCcw size={16} /> Refazer este quiz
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
        <div className="qz-result">
          <span className="qz-burst" aria-hidden="true" />
          <PetAct t="coracao" size={140} className="qz-rpose" />
          <small>{quiz.title}</small>
          <h2>{quiz.outro}</h2>
          {filled.length > 0 ? (
            <ul className="qz-answers">
              {filled.map((x) => (
                <li key={x.q}>
                  <small>{x.q}</small>
                  <span>{x.a}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p>Tudo bem pular. Quando quiser, é só voltar aqui.</p>
          )}
          <div className="grid w-full gap-2">
            {filled.length > 0 && (
              <button className="qz-btn" onClick={save} disabled={saved}>
                <BookHeart size={18} /> {saved ? 'Guardado no diário' : 'Guardar no diário'}
              </button>
            )}
            <button className={`qz-btn ${filled.length > 0 ? 'is-ghost' : ''}`} onClick={onBack}>
              Ver outros quizzes
            </button>
            <button className="qz-btn is-ghost" onClick={() => (setAnswers([]), setSaved(false))}>
              <RotateCcw size={16} /> Responder de novo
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
        <div className="qz-bar" aria-label={`Pergunta ${askedIdx + 1} de ${quiz.questions.length}`}>
          {quiz.questions.map((_, k) => (
            <i key={k} className={k < askedIdx || (reaction && k === askedIdx) ? 'is-done' : k === askedIdx ? 'is-now' : ''} />
          ))}
        </div>
        <button className="qz-x" onClick={onClose} aria-label="Sair">
          <X size={20} />
        </button>
      </header>
      <p className="qz-qtitle">{quiz.title}</p>
      {qi === 0 && !reaction && <p className="qz-intro">{quiz.intro}</p>}
      <div className="qz-ask">
        <PetAct key={askedIdx} t={reaction ? (reaction.care ? 'coracao' : 'estrela') : QUESTION_ACTS[askedIdx % QUESTION_ACTS.length]} size={112} className="qz-pose" quiet />
        <p className={`qz-q ${reaction ? 'is-reply' : ''}`} key={`${askedIdx}:${reaction ? 'r' : 'q'}`}>
          {reaction ? reaction.text : quiz.questions[askedIdx].q}
        </p>
      </div>
      {reaction ? (
        <div className="qz-opts">
          {reaction.care && (
            <a className="qz-btn" href="tel:188">
              Ligar 188 (CVV)
            </a>
          )}
          <p className="qz-mine">
            <small>Você escreveu</small>
            {answers[askedIdx]}
          </p>
          <button className="qz-btn" onClick={() => setReaction(null)}>
            {qi >= quiz.questions.length ? 'Ver minhas respostas' : 'Próxima pergunta'} <ChevronRight size={18} />
          </button>
        </div>
      ) : (
        <form
          className="qz-write"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <textarea
            value={text}
            maxLength={280}
            rows={3}
            placeholder={cur.placeholder}
            aria-label="Sua resposta"
            autoFocus
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" className="qz-btn" disabled={!text.trim()}>
            <Send size={18} /> Responder
          </button>
          <button type="button" className="qz-skip" onClick={skip}>
            Pular esta
          </button>
        </form>
      )}
    </>
  );
}
