// O cenário de cada lugar dos Passeios: o desenho que aparece ao abrir o lugar no mapa e na volta do passeio.
import { ArenaScene } from '../ArenaScene';
import { PlaceScene } from './PlaceScene';

/** Lugar do mapa → desenho (os da arena ou os da cidade). Cada lugar tem o seu, sem repetir. */
const CENA: Record<string, { arena: string } | { lugar: string }> = {
  jardim: { arena: 'jardim' },
  parque: { lugar: 'pracinha' },
  praia: { arena: 'tropical' },
  floresta: { arena: 'floresta' },
  cafeteria: { lugar: 'centro' },
  cidade: { lugar: 'predios' },
  montanhas: { arena: 'neve' },
  'vila-inverno': { lugar: 'neve' },
  castelo: { arena: 'castelo' },
  espaco: { arena: 'espaco' },
};
export const temCena = (place: string) => place in CENA;

export function PasseioScene({ place, height, className = '' }: { place: string; height: number; className?: string }) {
  const c = CENA[place] ?? CENA.jardim;
  // O desenho da arena é mais alto que a janela: sobra só gramado embaixo, e o telhado aparece inteiro.
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ height }} aria-hidden="true">
      {'arena' in c ? <div className="absolute inset-x-0 top-0" style={{ height: height + 44 }}><ArenaScene arena={c.arena} height={height + 44} mini time="dia" /></div> : <PlaceScene place={c.lugar} height={height} />}
    </div>
  );
}
