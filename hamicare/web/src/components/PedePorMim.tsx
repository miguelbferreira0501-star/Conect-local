// "Pede por mim": a pessoa escolhe do que precisa, o Lumbi escreve um bilhete fofo e ela manda para quem quiser
// (WhatsApp ou outro app). Quem recebe responde pelo navegador, e o Lumbi traz a resposta. Nada sai sozinho.
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, Send, Shuffle } from 'lucide-react';
import lumbiCarta from '../assets/cartinhas/lumbi-carta.webp';
import { ANSWERS, type Answer, type Bilhete, cleanName, helloOf, NAME_MAX, NEEDS, type Need, replyOf, textOf } from '../shared/bilhete';
import { createBilhete, linkOf, newAnswers, pending, type Sent, waitFor } from '../lib/bilhete';
import { isPreview } from '../lib/account';
import { shareOut } from '../lib/shareOut';
import { burstConfetti } from '../lib/confetti';
import { play } from '../lib/sound';
import { useApp } from '../lib/store';
import { Glyph } from './art';
import { Modal, Sheet, toast } from './ui';

let opener: (() => void) | null = null;
export const openPede = () => opener?.();

const LAST = 'hamicare:bilhete-para';
const lastTo = () => {
  try {
    return localStorage.getItem(LAST) ?? '';
  } catch {
    return '';
  }
};
const WHO = ['Amor', 'Mãe', 'Amiga'];

export function PedeHost({ quiet }: { quiet: boolean }) {
  const s = useApp();
  const [open, setOpen] = useState(false);
  const [need, setNeed] = useState<Need | null>(null);
  const [v, setV] = useState(0);
  const [para, setPara] = useState('');
  const [de, setDe] = useState('');
  const [sent, setSent] = useState<Sent | null>(null);
  const [busy, setBusy] = useState(false);
  const [answers, setAnswers] = useState<{ bilhete: Bilhete; answer: Answer }[]>([]);
  const [testing, setTesting] = useState(false);
  const checking = useRef(false);
  const replyArt = useRef<HTMLImageElement>(null);

  const start = useCallback(() => {
    setNeed(null);
    setSent(null);
    setTesting(false);
    setPara(lastTo());
    setDe(cleanName(s.profile.name));
    setOpen(true);
  }, [s.profile.name]);
  useEffect(() => {
    opener = start;
    return () => {
      opener = null;
    };
  }, [start]);

  // Resposta: ao abrir o app, ao voltar para ele e, enquanto espera, de minuto em minuto.
  useEffect(() => {
    if (isPreview()) return;
    const check = async () => {
      if (checking.current || document.visibilityState !== 'visible' || !pending().length) return;
      checking.current = true;
      const got = await newAnswers().catch(() => []);
      checking.current = false;
      if (got.length) setAnswers((a) => [...a, ...got]);
    };
    void check();
    const id = setInterval(check, 60_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);

  const pet = cleanName(s.pet.name) || 'Lumbi';
  const names = { de: cleanName(de), para: cleanName(para) };
  const bilhete: Bilhete | null = need ? { ...names, pet, need, v } : null;
  const shown = bilhete && { ...bilhete, de: names.de || 'você', para: names.para || 'você' };
  const ready = !!names.de && !!names.para;

  async function seal() {
    if (!bilhete || !ready || busy) return;
    setBusy(true);
    try {
      const b = isPreview() ? { ...bilhete, code: '', key: '', at: Date.now() } : await createBilhete(bilhete);
      try {
        localStorage.setItem(LAST, names.para);
      } catch {
        /* ok */
      }
      setSent(b);
      play('enviar');
    } catch (e) {
      toast(e instanceof Error && e.message && !/fetch/i.test(e.message) ? e.message : 'Sem internet agora. Tente de novo.');
    } finally {
      setBusy(false);
    }
  }
  async function send() {
    if (!sent) return;
    if (isPreview()) return setTesting(true);
    waitFor(sent);
    const msg = await shareOut({ title: 'Um bilhete do Lumbi', text: `${helloOf(sent)}\n\n${textOf(sent)}\n\nToque para me responder:`, url: linkOf(sent.code) });
    if (msg) toast(msg);
  }

  const now = !quiet && !open ? answers[0] : undefined;
  useEffect(() => {
    if (!now) return;
    play('conquista');
    if (now.answer !== 'abraco') burstConfetti(replyArt.current);
  }, [now]);
  const close = () => setAnswers((a) => a.slice(1));

  return (
    <>
      <Sheet open={open} onClose={() => setOpen(false)} title={sent ? 'Bilhete pronto' : need ? 'O bilhete' : `Pede por mim, ${pet}`} className="pede" top>
        {!need ? (
          <div className="pede-step">
            <img className="pede-art" src={lumbiCarta} alt="" draggable={false} />
            <p className="pede-lead">Pedir ajuda é difícil. Escolha do que você precisa, e o {pet} escreve o pedido.</p>
            <div className="pede-grid">
              {NEEDS.map((n) => (
                <button key={n.id} className="pede-need" onClick={() => (setNeed(n.id), setV(Math.floor(Math.random() * n.texts.length)))}>
                  <Glyph e={n.art} size={38} />
                  <b>{n.label}</b>
                </button>
              ))}
            </div>
            <p className="pede-foot">
              Está pesado demais? Ligue <a href="tel:188">188 (CVV)</a>, de graça, 24 horas.
            </p>
          </div>
        ) : !sent ? (
          <form className="pede-step" onSubmit={(e) => (e.preventDefault(), void seal())}>
            <div className="pede-names">
              <label>
                <span>Para quem?</span>
                <input value={para} onChange={(e) => setPara(e.target.value)} maxLength={NAME_MAX} placeholder="Nome ou apelido" autoComplete="off" enterKeyHint="done" />
              </label>
              <label>
                <span>Seu nome</span>
                <input value={de} onChange={(e) => setDe(e.target.value)} maxLength={NAME_MAX} placeholder="Como te chamam" autoComplete="off" enterKeyHint="done" />
              </label>
            </div>
            <div className="pede-who">
              {WHO.map((w) => (
                <button type="button" key={w} aria-pressed={names.para === w} onClick={() => setPara(w)}>
                  {w}
                </button>
              ))}
            </div>
            <div className="pede-note" aria-live="polite">
              <p>{helloOf(shown!)}</p>
              <b key={v}>{textOf(shown!)}</b>
              <i>Com carinho, {pet}</i>
            </div>
            <button type="button" className="pede-other" onClick={() => (setV((x) => (x + 1) % 3), play('toque'))}>
              <Shuffle size={18} /> Escrever de outro jeito
            </button>
            <button className="btn btn-primary pede-go" disabled={!ready || busy}>
              {busy ? 'Fechando o envelope…' : 'Fechar o envelope'}
            </button>
            <button type="button" className="pede-back" onClick={() => setNeed(null)}>
              <ChevronLeft size={18} /> Escolher outra ajuda
            </button>
          </form>
        ) : testing ? (
          <div className="pede-step">
            <p className="pede-lead">Esta é só a página de teste, então nada foi enviado. {sent.para} veria estes botões. Toque em um para ver a resposta chegar:</p>
            <div className="pede-note">
              <p>{helloOf(sent)}</p>
              <b>{textOf(sent)}</b>
              <i>Com carinho, {pet}</i>
            </div>
            {ANSWERS.map((a, i) => (
              <button key={a.id} className={`btn ${i ? 'btn-soft' : 'btn-primary pede-go'}`} onClick={() => (setOpen(false), setTimeout(() => setAnswers([{ bilhete: sent, answer: a.id }]), 500))}>
                {a.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="pede-step">
            <div className="pede-env" aria-hidden="true">
              <Envelope para={sent.para} />
            </div>
            <p className="pede-lead">
              Agora é só mandar para <b>{sent.para}</b>. Quem recebe não precisa instalar nada. Quando a resposta chegar, o {pet} conta para você aqui.
            </p>
            <button className="btn btn-primary pede-go" onClick={() => void send()}>
              <Send size={20} /> Mandar o bilhete
            </button>
            <p className="pede-foot">Escolha o WhatsApp ou outro app. Nada é enviado sem você tocar.</p>
            <button type="button" className="pede-back" onClick={() => setSent(null)}>
              <ChevronLeft size={18} /> Mudar o bilhete
            </button>
          </div>
        )}
      </Sheet>
      <Modal open={!!now} onClose={close} label="Chegou uma resposta">
        {now && (
          <div className="pede-reply">
            <img ref={replyArt} className="pede-art" src={lumbiCarta} alt="" draggable={false} />
            <h2>Chegou resposta!</h2>
            <p>{replyOf(now.answer, now.bilhete)}</p>
            {now.answer === 'abraco' && <small>E eu fico aqui com você. Pode pedir para outra pessoa também.</small>}
            <button className="btn btn-primary pede-go" onClick={close}>
              {now.answer === 'abraco' ? 'Receber o abraço' : 'Que bom!'}
            </button>
            {now.answer === 'abraco' && (
              <button className="pede-back" onClick={() => (close(), start())}>
                Pedir para outra pessoa
              </button>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}

function Envelope({ para }: { para: string }) {
  return (
    <svg viewBox="0 0 260 168" width="260" height="168">
      <rect x="6" y="10" width="248" height="152" rx="18" fill="#FFF8EC" stroke="#EBCFB4" strokeWidth="3" />
      <path d="M9 152 L104 84 M251 152 L156 84" stroke="#EBCFB4" strokeWidth="3" strokeLinecap="round" />
      <path d="M8 24 C8 16 14 11 22 11 H238 C246 11 252 16 252 24 L142 98 C135 103 125 103 118 98 Z" fill="#FFE6D2" stroke="#EBCFB4" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="130" cy="96" r="21" fill="#E0567F" />
      <path d="M130 107 C117 98 119 87 125.500 87 C129 87 130 90 130 90 C130 90 131 87 134.500 87 C141 87 143 98 130 107 Z" fill="#FFE1EA" />
      <text x="130" y="146" textAnchor="middle" fontSize="18" fontWeight="800" fill="#6B4433" fontFamily="var(--font-display)">
        Para {para}
      </text>
    </svg>
  );
}
