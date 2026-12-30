// "Você conseguiu!": aviso que sobe quando a pessoa conclui uma missão, com o Lumbi comemorando e os lumis ganhos.
import { useEffect, useState } from 'react';
import { Hamster } from '../Hamster';
import { Seed } from '../ui';
import { useApp } from '../../lib/store';

interface Aviso { id: number; titulo: string; lumis: number }
let mostra: ((a: Aviso) => void) | null = null;
export const conseguiu = (titulo: string, lumis: number) => mostra?.({ id: Date.now() + Math.random(), titulo, lumis });

const CORES = ['#FFD35C', '#F58CA8', '#7FDDEB', '#FFFFFF', '#9BD67A'];

export function ConseguiuHost() {
  const s = useApp();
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
  return (
    <div className={`cg ${sai ? 'is-sai' : ''}`} role="status" key={a.id}>
      <span className="cg-confete" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => (
          <i key={i} style={{ left: `${6 + i * 6.6}%`, background: CORES[i % CORES.length], ['--y' as string]: `${-38 - ((i * 37) % 46)}px`, ['--x' as string]: `${((i * 29) % 40) - 20}px`, ['--g' as string]: `${(i * 83) % 360}deg`, animationDelay: `${(i % 5) * 35}ms` }} />
        ))}
      </span>
      <span className="cg-pet" aria-hidden="true">
        <Hamster fur={s.pet.fur} grams={s.pet.grams} phase={s.pet.phase} outfit={{ chapeu: s.pet.outfit.chapeu, oculos: s.pet.outfit.oculos, roupa: null, acessorio: null }} mood="risada" idle={false} size={92} label="" />
      </span>
      <span className="cg-txt">
        <b>Você conseguiu!</b>
        <span>{a.titulo}</span>
      </span>
      {a.lumis > 0 && (
        <span className="cg-lumis">
          <Seed size={20} /> +{a.lumis}
        </span>
      )}
    </div>
  );
}
