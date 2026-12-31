// O cartão de cada dia: uma cena do Lumbi e um pensamento dele. Muda sozinho a cada dia, sem repetir até dar a volta.
// Imagem nova: é só pôr em src/assets/dia com o nome do cartão (ex.: aviao.webp) que ela entra na vez.
import { Share2 } from 'lucide-react';
import { ILUSTRA } from '../../lib/ilustra';
import { refLink, shareOut } from '../../lib/shareOut';
import { useApp } from '../../lib/store';
import { dayDiff } from '../../lib/util';
import { toast } from '../ui';

const NOVAS = Object.fromEntries(Object.entries(import.meta.glob('../../assets/dia/*.webp', { eager: true, import: 'default' }) as Record<string, string>).map(([k, v]) => [k.split('/').pop()!.replace('.webp', ''), v]));

/** nome da imagem, frase, e a ilustração que já temos (quando não há, o cartão espera a imagem nova). */
const CARTOES: [string, string, string?, string?][] = [
  ['janela', 'Nem todo dia nasce bonito. Mas dá pra assistir com um chá quentinho.', ILUSTRA.humor, '82% 50%'],
  ['aviao', 'Não precisa ver a chegada. Só o próximo pedacinho de céu.'],
  ['piquenique', 'Hoje eu guardei um lugar pra você. É só sentar.', ILUSTRA.turma, '78% 50%'],
  ['chuva', 'Chuva também passa. Enquanto isso, a gente pula na poça.'],
  ['respira', 'Se tudo estiver rápido demais, respira comigo. Eu espero.', ILUSTRA.respiracao, '86% 50%'],
  ['jardim', 'Ninguém briga com a semente por ela não ser flor ainda.'],
  ['cobertor', 'Descansar não é parar. É carregar a bateria do coração.', ILUSTRA.colo, 'contain'],
  ['bicicleta', 'Devagar também é indo.'],
  ['trilha', 'Uma bandeirinha de cada vez. O morro inteiro fica pra depois.', ILUSTRA.missoes, '92% 50%'],
  ['barco', 'Se o mar estiver agitado, a gente só boia um pouquinho.'],
  ['nuvem', 'Você pode sentir tudo isso e ainda assim ficar bem.', ILUSTRA.recapHumor, '50% 14%'],
  ['bolo', 'Comemora o pequeno. Eu comemoro até quando acho minha bolinha.'],
  ['casa', 'Voltar já é uma coragem enorme. Que bom que você veio.', ILUSTRA.voltaCasa, '50% 12%'],
  ['estrelas', 'Tem noite que é escura mesmo. É quando dá pra ver mais estrela.', ILUSTRA.recapCapa, '50% 14%'],
  ['danca', 'Cinco segundos de dancinha boba também contam.'],
  ['espelho', 'Fala com você do jeito que você falaria comigo.'],
  ['pausa', 'Fez o que deu? Então deu.', ILUSTRA.tarefasFeitas, 'contain'],
  ['meias', 'Perdeu a meia, o ônibus e a paciência? Eu ainda gosto igual.'],
  ['espaco', 'O mundo é enorme. O seu problema de hoje cabe na pata.', ILUSTRA.plusPlanetas, '50% 50%'],
  ['abraco', 'Se o dia apertar, aperta de volta: me dá um abraço.'],
];
const PRONTOS = CARTOES.map(([id, frase, img, pos]) => ({ id, frase, img: NOVAS[id] ?? img, pos: NOVAS[id] ? '50% 50%' : pos })).filter((c) => !!c.img);
export const cartaoDe = (dia: string) => PRONTOS[Math.abs(dayDiff('2026-12-30', dia)) % PRONTOS.length];

export function CartaoDoDia({ dia }: { dia: string }) {
  const s = useApp();
  const c = cartaoDe(dia);
  const manda = async () => {
    const msg = await shareOut({ title: 'Pensamento do Lumbi', text: `"${c.frase}"\n${s.pet.name || 'Lumbi'}, meu cachorrinho virtual`, url: refLink('cartao') });
    if (msg) toast(msg);
  };
  return (
    <figure className="cd">
      <span className={`cd-foto ${c.pos === 'contain' ? 'is-solta' : ''}`}>
        <img src={c.img} alt="" draggable={false} style={{ objectPosition: c.pos === 'contain' ? undefined : c.pos }} />
      </span>
      <figcaption>
        <small>Pensamento do Lumbi</small>
        <p>{c.frase}</p>
      </figcaption>
      {s.profile.ageGroup !== 'ate12' && (
        <button className="cd-manda" onClick={manda} aria-label="Mandar este pensamento para alguém" data-sound="none">
          <Share2 size={18} strokeWidth={2.8} />
        </button>
      )}
    </figure>
  );
}
