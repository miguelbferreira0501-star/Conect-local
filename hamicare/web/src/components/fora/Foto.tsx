// O céu, a foto do cenário e a luz do horário. Usado no Início (lá fora) e na Clareira dos amigos.
import type { SkyTime } from '../Scene';
import nuvem from '../../assets/cenarios/nuvem.webp';
import { ceuDe, chaoDe, luzDe, type Cenario } from './cenarios';

const ESTRELAS = Array.from({ length: 34 }, (_, i) => [(i * 61.8 + 7) % 100, (i * 38.2 + 3) % 54, i % 5 ? 1.5 : 2.6] as const);

export function Foto({ c, time, alto }: { c: Cenario; time: SkyTime; /** Tela em pé: a foto encosta no topo. */ alto?: boolean }) {
  const night = time === 'noite';
  const [a, b, d] = ceuDe(c, time);
  const chao = chaoDe(c, time);
  const luz = luzDe(c, time);
  return (
    <div className={`foto ${alto ? 'is-alto' : ''}`} aria-hidden="true">
      <div className="foto-ceu" style={{ background: `linear-gradient(180deg, ${a}, ${b} 34%, ${d} 60%)` }}>
        {(c.estrelas || (night && !c.fixo)) && ESTRELAS.map(([x, y, r], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, width: r, height: r, opacity: i % 3 ? 0.65 : 1 }} />)}
        {night && !c.fixo && <span className="foto-lua" />}
        {c.nuvens && <><img src={nuvem} alt="" className="foto-nuvem" style={night ? { opacity: 0.2 } : undefined} /><img src={nuvem} alt="" className="foto-nuvem is-b" style={night ? { opacity: 0.14 } : undefined} /></>}
      </div>
      <img className="foto-img" src={c.img} alt="" draggable={false} />
      {luz && <div className="foto-luz" style={{ background: luz, WebkitMaskImage: `url("${c.img}")`, maskImage: `url("${c.img}")` }} />}
      {night && c.luzes && <div className="foto-quadro">{c.luzes.map(([x, y, w], i) => <b key={i} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%` }} />)}</div>}
      {!alto && <div className="foto-fim" style={{ background: `linear-gradient(180deg, ${chao}00, ${chao}B0 55%, ${chao} 96%)` }} />}
    </div>
  );
}
