// Aviso que sobe quando a pessoa conclui uma missão: cartão escuro, um desenho no quadradinho e uma frase curta.
import { useEffect, useState, type ReactNode } from 'react';
import { Seed } from '../ui';

interface Aviso { id: number; titulo: string; lumis: number; n: number }
let mostra: ((a: Aviso) => void) | null = null;
let vez = Math.floor(Math.random() * 6);
export const conseguiu = (titulo: string, lumis: number) => mostra?.({ id: Date.now() + Math.random(), titulo, lumis, n: vez++ });

/** Um desenho por frase (quadro 100 x 100, com a borda branca de adesivo por conta do `Adesivo`). */
const FRASES: { frase: string; fundo: string; arte: ReactNode }[] = [
  {
    frase: 'Mandou bem!', fundo: '#FFB36B',
    arte: <><path d="M-6 106C-6 78 8 64 28 64C33 64 38 65 42 68L42 44C34 42 30 35 33 27C35 19 42 15 50 17L62 20C69 22 72 27 71 34L80 62C86 84 78 100 62 110Z" fill="#FFDDB8" /><path d="M42 68C48 71 52 76 54 83" fill="none" stroke="#C6864F" strokeWidth="3.6" strokeLinecap="round" /><path d="M41 45C48 47 56 45 61 40" fill="none" stroke="#C6864F" strokeWidth="3.6" strokeLinecap="round" /><path d="M46 19L44 28M56 21L54 30" stroke="#C6864F" strokeWidth="3.6" strokeLinecap="round" /></>,
  },
  {
    frase: 'Você brilhou!', fundo: '#BFDBFF',
    arte: <><path d="M50 14L60.6 37.4L86 40.3L67.2 57.6L72.3 82.7L50 70.2L27.7 82.7L32.8 57.6L14 40.3L39.4 37.4Z" fill="#FFC93C" stroke="#FFC93C" strokeWidth="9" strokeLinejoin="round" /><path d="M50 14L60.6 37.4L86 40.3L67.2 57.6L72.3 82.7L50 70.2Z" fill="#F5B120" stroke="#F5B120" strokeWidth="4" strokeLinejoin="round" /><path d="M34 46L42 44" stroke="#FFF3C4" strokeWidth="5" strokeLinecap="round" /></>,
  },
  {
    frase: 'Mais uma conquista!', fundo: '#DCCBFF',
    arte: <><path d="M28 30H16C14 46 22 56 34 57M72 30H84C86 46 78 56 66 57" fill="none" stroke="#F0A92B" strokeWidth="7" strokeLinecap="round" /><path d="M27 20H73V42C73 58 64 67 50 67C36 67 27 58 27 42Z" fill="#FFC93C" /><path d="M60 20H73V42C73 58 64 67 50 67C58 62 60 52 60 42Z" fill="#F0A92B" /><path d="M45 65H55V77H45Z" fill="#F0A92B" /><path d="M32 76H68V86H32Z" fill="#9A6BE0" stroke="#9A6BE0" strokeWidth="4" strokeLinejoin="round" /><path d="M36 30V44" stroke="#FFF3C4" strokeWidth="5" strokeLinecap="round" /></>,
  },
  {
    frase: 'Que orgulho de você!', fundo: '#FFD3DF',
    arte: <><path d="M50 84C20 64 12 48 17 34C22 21 41 19 50 34C59 19 78 21 83 34C88 48 80 64 50 84Z" fill="#F0648C" /><path d="M83 34C88 48 80 64 50 84C66 66 74 50 70 25C76 26 81 29 83 34Z" fill="#DB4B76" /><path d="M28 42C28 36 31 33 36 32" fill="none" stroke="#FFD3DF" strokeWidth="5.4" strokeLinecap="round" /></>,
  },
  {
    frase: 'Um passo de cada vez!', fundo: '#C6EDD3',
    arte: <><path d="M50 88V46" stroke="#3E9E63" strokeWidth="7" strokeLinecap="round" /><path d="M50 58C26 60 15 46 16 26C38 24 50 36 50 58Z" fill="#5CC283" /><path d="M50 46C50 26 62 14 86 16C86 38 73 50 50 46Z" fill="#45AE6E" /><path d="M26 35L40 49M76 25L60 38" stroke="#BDE9CD" strokeWidth="3.6" strokeLinecap="round" /><path d="M24 88H76" stroke="#A8713F" strokeWidth="9" strokeLinecap="round" /></>,
  },
  {
    frase: 'Ninguém te segura!', fundo: '#BDE8EE',
    arte: <g transform="rotate(38 50 50)"><path d="M32 54L20 72L34 70ZM68 54L80 72L66 70Z" fill="#E4574F" stroke="#E4574F" strokeWidth="4" strokeLinejoin="round" /><path d="M42 76L50 98L58 76Z" fill="#FFB52E" stroke="#FFB52E" strokeWidth="5" strokeLinejoin="round" /><path d="M50 4C66 18 71 38 66 74H34C29 38 34 18 50 4Z" fill="#FFFFFF" /><path d="M50 4C66 18 71 38 66 74H54C60 44 58 20 50 4Z" fill="#DCE6F2" /><path d="M37 22C40 14 44 9 50 4C56 9 60 14 63 22Z" fill="#E4574F" /><circle cx="50" cy="40" r="9" fill="#4A8FE0" stroke="#26466F" strokeWidth="4" /></g>,
  },
];

/** O mesmo desenho por baixo, todo branco e mais gordinho, faz a borda de adesivo. */
function Adesivo({ arte, fundo }: { arte: ReactNode; fundo: string }) {
  return (
    <svg className="cg-selo" viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" fill={fundo} />
      <g className="cg-borda">{arte}</g>
      {arte}
    </svg>
  );
}

export function ConseguiuHost() {
  const [a, setA] = useState<Aviso | null>(null);
  const [sai, setSai] = useState(false);
  useEffect(() => {
    // Se a conquista ou a sequência abriu por cima, o aviso espera ela fechar (até 30 segundos).
    let t = 0;
    const tenta = (x: Aviso, n: number) => {
      clearTimeout(t);
      t = window.setTimeout(() => {
        if (document.querySelector('[role="dialog"], [aria-modal="true"]')) return void (n < 75 && tenta(x, n + 1));
        setSai(false);
        setA(x);
      }, n ? 400 : 90);
    };
    mostra = (x) => tenta(x, 0);
    return () => (clearTimeout(t), void (mostra = null));
  }, []);
  useEffect(() => {
    if (!a) return;
    const t = setTimeout(() => setSai(true), 2600);
    const u = setTimeout(() => setA(null), 2850);
    return () => (clearTimeout(t), clearTimeout(u));
  }, [a]);
  if (!a) return null;
  const f = FRASES[a.n % FRASES.length];
  return (
    <div className={`cg ${sai ? 'is-sai' : ''}`} role="status" key={a.id}>
      <Adesivo arte={f.arte} fundo={f.fundo} />
      <b>{f.frase}</b>
      <span className="sr-only">Missão concluída: {a.titulo}.</span>
      {a.lumis > 0 && (
        <span className="cg-lumis">
          <Seed size={20} /> +{a.lumis}
        </span>
      )}
    </div>
  );
}
