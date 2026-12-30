// Ofensiva: o fogo acende e o Lumbi pula na frente dele, com faíscas subindo. É sempre o Lumbi creme, seja qual
// for a cor que a pessoa escolheu. As labaredas são três desenhos prontos que só balançam e esticam (o celular move
// a figura pronta, sem redesenhar o fogo a cada quadro), e o Lumbi é o boneco do app, com o movimento de mola.
import { Hamster, PetMotion } from './Hamster';

const FORMA = 'M150 334C64 334 14 284 14 214C14 172 46 150 50 112C62 138 76 152 90 150C106 118 122 74 152 14C168 66 194 100 208 144C226 140 246 122 252 96C284 138 288 176 286 214C286 284 236 334 150 334Z';
const CORES = [['#FF5A2B', '#FF8A1F'], ['#FF9A1F', '#FFB92E'], ['#FFD23F', '#FFF0A8']];

export function LumbiNoFogo() {
  return (
    <span className="lf" aria-hidden="true">
      <span className="lf-luz" />
      <span className="lf-back">
        {CORES.map(([a, b], i) => (
          <svg key={i} className={`lf-fire is-${i}`} viewBox="0 0 300 340">
            <defs>
              <linearGradient id={`lf${i}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={a} />
                <stop offset="1" stopColor={b} />
              </linearGradient>
            </defs>
            <path d={FORMA} fill={`url(#lf${i})`} />
          </svg>
        ))}
      </span>
      <span className="lf-sparks">
        {Array.from({ length: 6 }, (_, i) => (
          <i key={i} style={{ ['--i' as string]: i * 2 }} />
        ))}
      </span>
      <span className="lf-pet">
        <PetMotion.Provider value={true}>
          <Hamster fur="caramelo" mood="risada" size={214} growth={1} neutral gesto="pular" label="" />
        </PetMotion.Provider>
      </span>
    </span>
  );
}
