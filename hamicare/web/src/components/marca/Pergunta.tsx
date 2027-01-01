// Uma pergunta por tela, no começo do app e nos quizzes: o Lumbi num morrinho com flores, a pergunta curta, as
// respostas em cartões brancos com a bolinha de escolha e um botão azul embaixo. O cenário é todo parado.
import type { ComponentType, ReactNode } from 'react';
import {
  BatteryFull, BatteryLow, BatteryMedium, BedDouble, Bird, BookOpen, Brain, Building2, Cat, CloudRain, Dumbbell, EyeOff, Flame, Footprints,
  Gauge, Gift, HandHeart, Handshake, Heart, Hourglass, House, Lightbulb, Link, Lock, Megaphone, MessageCircle, Moon, Mountain, Music,
  Palette, PartyPopper, Pencil, Shield, Smartphone, Snowflake, Sprout, Sun, Sunrise, Timer, Trophy, Users, Utensils, VolumeX, Waves, Wind, Zap,
  type LucideProps,
} from 'lucide-react';
import { Hamster } from '../Hamster';
import type { Gesto } from '../boneco/motor';
import type { Outfit } from '../../types';

export type Tom = 'ceu' | 'lilas' | 'pessego' | 'menta';
export const TONS: Tom[] = ['menta', 'lilas', 'ceu', 'pessego'];

/** Flor deitada no morro. */
const Flor = ({ x, y, s, c = '#FFFDF4', g = 0 }: { x: number; y: number; s: number; c?: string; g?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s} ${s * 0.72}) rotate(${g})`}>
    {[0, 72, 144, 216, 288].map((a) => (
      <ellipse key={a} cx="0" cy="-12" rx="8.6" ry="11" transform={`rotate(${a})`} fill={c} />
    ))}
    <circle cy="1.6" r="7" fill="#E9A23B" />
    <circle r="6.6" fill="#FFD34D" />
  </g>
);

const SEM: Outfit = { chapeu: null, oculos: null, roupa: null, acessorio: null };

export function CenaPergunta({ fur, outfit = SEM, gesto = 'tchau', duvida = true, label = '' }: { fur: string; outfit?: Outfit; gesto?: Gesto; duvida?: boolean; label?: string }) {
  return (
    <div className="pq-cena">
      <span className="pq-morro" aria-hidden="true" />
      <svg className="pq-flores" viewBox="0 0 130 120" preserveAspectRatio="xMinYMax meet" aria-hidden="true">
        <Flor x={44} y={58} s={1.45} g={12} />
        <Flor x={101} y={30} s={0.72} c="#FFE3EC" g={40} />
        <Flor x={98} y={98} s={0.86} g={-14} />
      </svg>
      <svg className="pq-flores is-dir" viewBox="0 0 130 120" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
        <Flor x={33} y={92} s={0.9} c="#FFE3EC" g={8} />
        <Flor x={93} y={52} s={1.12} g={-20} />
      </svg>
      <span className="pq-pet">
        <i className="pq-sombra" aria-hidden="true" />
        <Hamster fur={fur} outfit={outfit} mood="feliz" gesto={gesto} size={160} label={label} />
        {duvida && (
          <b className="pq-duvida" aria-hidden="true">
            ?
          </b>
        )}
      </span>
    </div>
  );
}

/** Cartão de resposta. `varias`: dá para marcar mais de uma. */
export function Resposta({ on, onClick, icone, titulo, sub, varias, disabled }: { on: boolean; onClick: () => void; icone?: ReactNode; titulo: ReactNode; sub?: string; varias?: boolean; disabled?: boolean }) {
  return (
    <button type="button" className={`pq-op ${on ? 'is-on' : ''}`} role={varias ? 'checkbox' : 'radio'} aria-checked={on} disabled={disabled} onClick={onClick}>
      {icone && (
        <span className="pq-ico" aria-hidden="true">
          {icone}
        </span>
      )}
      <span className="pq-txt">
        <b>{titulo}</b>
        {sub && <small>{sub}</small>}
      </span>
      <i className="pq-bola" aria-hidden="true" />
    </button>
  );
}

export const Ico = ({ de: De, c, size = 28 }: { de: ComponentType<LucideProps>; c: string; size?: number }) => <De size={size} color={c} strokeWidth={2.5} />;

const AZUL = '#4A8FE0', ROSA = '#E8608A', ROXO = '#8F63D2', VERDE = '#3FA66B', LARANJA = '#EE8A3C', OURO = '#E0A21B', CINZA = '#7C87A8', VERMELHO = '#E25C55', AGUA = '#2FA7AE';

/** Menino, menina ou tanto faz. */
export function SimboloGenero({ de }: { de: 'menino' | 'menina' | 'outro' }) {
  const p = { fill: 'none', strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 32 32" width="32" height="32">
      {de === 'menino' && <g {...p} stroke={AZUL}><circle cx="12.5" cy="19.5" r="7.5" /><path d="M18 14L27 5M20 5H27V12" /></g>}
      {de === 'menina' && <g {...p} stroke={ROSA}><circle cx="16" cy="11" r="7.5" /><path d="M16 18.5V29M11 24H21" /></g>}
      {de === 'outro' && <path d="M16 27C6.5 20.6 3.6 15.6 5.6 10.8C7.6 6.2 13.4 6 16 10.6C18.6 6 24.4 6.2 26.4 10.8C28.4 15.6 25.5 20.6 16 27Z" {...p} stroke={ROXO} />}
    </svg>
  );
}

/** Relógio que enche conforme o tempo (5, 15, 30 ou 60 minutos). */
export function Relogio({ min, c }: { min: number; c: string }) {
  const a = (Math.min(min, 59.99) / 60) * Math.PI * 2;
  return (
    <svg viewBox="0 0 32 32" width="32" height="32">
      <circle cx="16" cy="16" r="12.5" fill={c} fillOpacity="0.16" stroke={c} strokeWidth="3" />
      <path d={`M16 16V7.4A8.6 8.6 0 ${min > 30 ? 1 : 0} 1 ${(16 + 8.6 * Math.sin(a)).toFixed(2)} ${(16 - 8.6 * Math.cos(a)).toFixed(2)}Z`} fill={c} />
    </svg>
  );
}
export const CORES_RELOGIO = [VERDE, AZUL, ROXO, LARANJA];

/** O desenho de cada tipo de resposta dos quizzes (a chave do resultado que ela soma). */
export const ICONE_DA_RESPOSTA: Record<string, [ComponentType<LucideProps>, string]> = {
  dura: [CloudRain, AZUL], exigente: [Gauge, LARANJA], gentil: [HandHeart, ROSA], evita: [EyeOff, CINZA],
  calma: [Moon, ROXO], social: [Users, AZUL], criativo: [Palette, ROSA], movimento: [Footprints, VERDE],
  sono: [BedDouble, ROXO], tela: [Smartphone, AZUL], comida: [Utensils, LARANJA], cobranca: [Megaphone, VERMELHO],
  cede: [Handshake, LARANJA], engole: [Lock, CINZA], firme: [Shield, VERDE], foge: [Wind, AGUA],
  palavras: [MessageCircle, AZUL], tempo: [Hourglass, LARANJA], gestos: [Gift, ROXO], abraco: [Heart, ROSA],
  acelera: [Zap, OURO], trava: [Snowflake, AZUL], fala: [MessageCircle, ROSA],
  cotovia: [Sunrise, LARANJA], 'beija-flor': [Sun, OURO], coruja: [Moon, ROXO], gato: [Cat, CINZA],
  corpo: [Dumbbell, VERDE], mente: [Brain, ROXO], alegria: [PartyPopper, LARANJA],
  silencio: [VolumeX, CINZA], musica: [Music, ROSA], prazo: [Timer, VERMELHO], companhia: [Users, AZUL],
  conquista: [Trophy, OURO], conexao: [Link, ROSA], aprender: [BookOpen, AZUL], liberdade: [Bird, AGUA],
  guarda: [Lock, CINZA], escreve: [Pencil, ROXO],
  conselheiro: [Lightbulb, OURO], animado: [PartyPopper, ROSA], leal: [Shield, AZUL], cuidador: [HandHeart, VERDE],
  praia: [Waves, AZUL], montanha: [Mountain, VERDE], casa: [House, LARANJA], cidade: [Building2, ROXO],
  empatia: [Heart, ROSA], coragem: [Flame, VERMELHO], criatividade: [Palette, ROXO], paciencia: [Sprout, VERDE],
  cheia: [BatteryFull, VERDE], media: [BatteryMedium, OURO], baixa: [BatteryLow, VERMELHO], agitada: [Zap, LARANJA],
};
