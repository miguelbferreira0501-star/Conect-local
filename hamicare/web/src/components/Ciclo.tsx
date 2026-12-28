// "Meu ciclo" (Bem-estar): marcar a menstruação, ver a previsão, anotar sinais e receber colo do Lumbi.
// Os dados ficam só no aparelho (lib/ciclo). O cartão do Início não diz o motivo: outras pessoas veem a tela.
import { useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, Settings2, Stethoscope, X } from 'lucide-react';
import { between, type Ciclo as Data, type DayNote, doctorNotes, forecast, gapsOf, getCiclo, lengthOf, marginOf, newCiclo, patterns, periodAt, setCiclo, statusOf, SYMPTOMS, useCiclo, withEnd, withNote, without, withStart } from '../lib/ciclo';
import { ILUSTRA } from '../lib/ilustra';
import { isNativeApp } from '../lib/native';
import { askNativePermission } from '../lib/nativeReminders';
import { play } from '../lib/sound';
import { lightDay, minor, todayKey, undoLightDay, useApp } from '../lib/store';
import { addDays, formatDay } from '../lib/util';
import { Hamster } from './Hamster';
import { openPede } from './PedePorMim';
import { toast } from './ui';

/** O Lumbi enroladinho na manta, com a bolsa morna ao lado. */
function Colo({ cozy, size = 132 }: { cozy: boolean; size?: number }) {
  const s = useApp();
  // A ilustração tem a pelagem creme; nas outras cores fica o Lumbi desenhado, na cor certa.
  if (cozy && s.pet.fur === 'caramelo') return <img className="cic-art" src={ILUSTRA.colo} alt="" width={size * 1.16} height={size * 1.16} draggable={false} />;
  return (
    <div className="cic-pet" style={{ width: size * 1.5, height: size }} aria-hidden="true">
      <div className="cic-pet-dog">
        <Hamster fur={s.pet.fur} grams={s.pet.grams} neutral mood={cozy ? 'calmo' : 'feliz'} size={size * 1.18} idle={false} />
      </div>
      {cozy && (
        <svg viewBox="0 0 180 120" className="cic-manta">
          <path d="M22 119C20 96 34 79 58 74c10-3 20 4 32 4s22-7 32-4c24 5 38 22 36 45Z" fill="#e8799f" />
          <path d="M58 74c10-3 20 4 32 4s22-7 32-4c5 1 9 3 13 5-12 8-28 12-45 12s-33-4-45-12c4-2 8-4 13-5Z" fill="#f7a9c2" />
          <g fill="#ffd9e5">
            {[
              [52, 101],
              [78, 107],
              [104, 107],
              [130, 101],
            ].map(([x, y]) => (
              <path key={x} transform={`translate(${x} ${y})`} d="M0 5C-6 1-5-4-2-4c1 0 2 1 2 2 0-1 1-2 2-2 3 0 4 5-2 9Z" />
            ))}
          </g>
          <path d="M22 119c0-4 0-8 1-11M158 119c0-4 0-8-1-11" stroke="#c95a83" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      )}
    </div>
  );
}

const WHEN = [
  ['Hoje', 0],
  ['Ontem', 1],
  ['Há 2 dias', 2],
] as const;

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="cic-step">
      <span>{label}</span>
      <div>
        <button disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={`${label}: menos`}>
          −
        </button>
        <b aria-live="polite">{value}</b>
        <button disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`${label}: mais`}>
          +
        </button>
      </div>
    </div>
  );
}

function Setup() {
  const s = useApp();
  const today = todayKey();
  const [start, setStart] = useState('');
  const [len, setLen] = useState(28);
  const [knows, setKnows] = useState(false);
  const [dur, setDur] = useState(5);
  return (
    <div className="cic">
      <Colo cozy size={112} />
      <section className="cic-card">
        <h3>Quando começou a última menstruação?</h3>
        <div className="cic-row">
          {WHEN.map(([l, n]) => (
            <button key={l} className="cic-pill" aria-pressed={start === addDays(today, -n)} onClick={() => setStart(addDays(today, -n))}>
              {l}
            </button>
          ))}
        </div>
        <label className="cic-date">
          Outro dia
          <input type="date" value={start} min={addDays(today, -89)} max={today} onChange={(e) => setStart(e.target.value)} />
        </label>
        <Stepper label="Dias de menstruação" value={dur} min={1} max={10} onChange={setDur} />
        <Stepper label="De um ciclo ao outro" value={len} min={18} max={60} onChange={(n) => (setLen(n), setKnows(true))} />
        <p className="cic-hint">Não sabe? Deixe assim. O {s.pet.name || 'Lumbi'} aprende com o tempo.</p>
      </section>
      <button
        className="btn btn-block cic-go"
        disabled={!start || start > today || start < addDays(today, -89)}
        onClick={() => {
          setCiclo(newCiclo(start, knows ? len : null, dur));
          play('acerto');
        }}
      >
        Começar
      </button>
      <p className="cic-lock">
        <Lock size={14} /> Fica só neste celular. Nem nós vemos.
      </p>
    </div>
  );
}

function headline(c: Data, today: string, young: boolean): { big: string; small: string } {
  const st = statusOf(c, today);
  if (!st) return { big: 'Meu ciclo', small: 'Marque no calendário o dia em que desceu.' };
  const day = formatDay(st.next, { day: 'numeric', month: 'long' });
  switch (st.phase) {
    case 'menstruada':
      return { big: `Dia ${st.day} da menstruação`, small: 'Vamos no seu ritmo hoje.' };
    case 'acabou?':
      return { big: 'Já acabou?', small: 'Marque o último dia para eu acertar a conta.' };
    case 'janela':
      return { big: 'Pode vir nestes dias', small: `Previsão: por volta de ${day}.` };
    case 'depois':
      return { big: 'Ainda não veio?', small: `Estresse, sono e remédios mudam o ciclo. ${young ? 'Se estiver preocupada, converse com um adulto de confiança.' : 'Se houver chance de gravidez, faça um teste.'}` };
    case 'parado':
      return { big: 'Faz tempo que você não marca', small: 'Se desceu, marque o dia no calendário.' };
    default:
      return { big: `Faltam uns ${st.left} dias`, small: `Previsão: por volta de ${day}.` };
  }
}

const TIPS: [string, string][] = [
  ['Cólica forte', 'Se a dor impede você de viver o seu dia, converse com um ginecologista. Não precisa aguentar.'],
  ['Cólica', 'Calor na barriga pode aliviar. Use uma bolsa morna, com um pano entre ela e a pele, por uns 15 minutos.'],
  ['Triste', 'Você não precisa passar por isso sozinha. Se pesar muito, ligue para o CVV: 188, de graça, a qualquer hora.'],
  ['Cansaço', 'Hoje pode ser um dia leve. Descansar também é cuidar de você.'],
  ['Com sono', 'Que tal deitar 30 minutos mais cedo hoje?'],
  ['Dor de cabeça', 'Beba água e descanse um pouco com a luz baixa.'],
  ['Inchaço', 'Coloque uma roupa larguinha e confortável. Costuma passar em alguns dias.'],
  ['Seios sensíveis', 'Um sutiã macio e sem aperto pode ajudar.'],
  ['Irritada', 'Uma pausa curta sozinha vale muito. Três respirações bem lentas já contam.'],
  ['Sensível', 'Sentir tudo mais forte também cansa. Vá com carinho.'],
];

function Month({ c, today, sel, onSel }: { c: Data; today: string; sel: string; onSel: (k: string) => void }) {
  const [ym, setYm] = useState(today.slice(0, 7));
  const [y, m] = ym.split('-').map(Number);
  const first = `${ym}-01`;
  const total = new Date(y, m, 0).getDate();
  const pad = new Date(y, m - 1, 1).getDay();
  const move = (n: number) => {
    const d = new Date(y, m - 1 + n, 1);
    setYm(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };
  const next = forecast(c, today);
  return (
    <section className="cic-card" aria-label="Calendário do ciclo">
      <div className="cic-month">
        <button onClick={() => move(-1)} aria-label="Mês anterior">
          <ChevronLeft size={22} />
        </button>
        <h3>{formatDay(first, { month: 'long', year: 'numeric' })}</h3>
        <button onClick={() => move(1)} aria-label="Próximo mês">
          <ChevronRight size={22} />
        </button>
      </div>
      <div className="cic-grid">
        {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
          <span key={i} className="cic-wd" aria-hidden="true">
            {d}
          </span>
        ))}
        {Array.from({ length: pad }, (_, i) => (
          <span key={`p${i}`} />
        ))}
        {Array.from({ length: total }, (_, i) => {
          const k = `${ym}-${String(i + 1).padStart(2, '0')}`;
          const real = k <= today && !!periodAt(c, k, today);
          const maybe = next.has(k);
          return (
            <button
              key={k}
              className={`cic-day ${real ? 'is-real' : maybe ? 'is-maybe' : ''} ${k === today ? 'is-today' : ''}`}
              aria-pressed={k === sel}
              aria-label={`${formatDay(k, { day: 'numeric', month: 'long' })}${real ? ', menstruação' : maybe ? ', previsão' : ''}${c.log[k] ? ', com anotação' : ''}`}
              disabled={k > today}
              onClick={() => onSel(k)}
            >
              {i + 1}
              {c.log[k] && <i />}
            </button>
          );
        })}
      </div>
      <p className="cic-legend">
        <span className="is-real" /> Menstruação <span className="is-maybe" /> Previsão
      </p>
    </section>
  );
}

export function Ciclo({ onRespirar }: { onRespirar: () => void }) {
  const c = useCiclo();
  return c ? <Painel c={c} onRespirar={onRespirar} /> : <Setup />;
}

function Painel({ c, onRespirar }: { c: Data; onRespirar: () => void }) {
  const s = useApp();
  const today = todayKey();
  const [sel, setSel] = useState(today);
  const [cfg, setCfg] = useState(false);
  const [wipe, setWipe] = useState(false);
  const st = statusOf(c, today);
  const h = headline(c, today, minor(s));
  const open = ![...c.periods].reverse().find((p) => p.s <= today)?.e;
  const note: DayNote = c.log[sel] ?? {};
  const here = periodAt(c, sel, today);
  const prev = [...c.periods].reverse().find((p) => p.s <= sel);
  const canEnd = !!prev && prev.e !== sel && between(prev.s, sel) <= 14;
  const isToday = sel === today;
  const tip = TIPS.find(([x]) => note.x?.includes(x));
  const seen = patterns(c);
  const doctor = doctorNotes(c, today, minor(s));
  const toggle = (x: string) => {
    let list = note.x ?? [];
    const on = list.includes(x);
    // "Cólica" e "Cólica forte" não valem juntas
    if (!on && x.startsWith('Cólica')) list = list.filter((y) => !y.startsWith('Cólica'));
    setCiclo(withNote(c, sel, { ...note, x: on ? list.filter((y) => y !== x) : [...list, x] }));
  };
  return (
    <div className="cic">
      <section className="cic-hero">
        <Colo cozy={!!st?.colo} />
        <h3>{h.big}</h3>
        <p>{h.small}</p>
        {st && st.day > 10 && st.phase !== 'menstruada' && st.phase !== 'acabou?' && (
          <button className="btn cic-go" onClick={() => (setCiclo(withStart(c, today)), setSel(today), play('acerto'), toast('Marcado. Hoje é dia de colo.'))}>
            Desceu hoje
          </button>
        )}
        {open && (st?.phase === 'menstruada' || st?.phase === 'acabou?') && (
          <div className="cic-two">
            <button className="btn cic-go" onClick={() => (setCiclo(withEnd(c, today)), play('acerto'), toast('Marcado: hoje foi o último dia.'))}>
              Acabou hoje
            </button>
            {st.phase === 'acabou?' && (
              <button className="btn cic-soft" onClick={() => (setCiclo(withEnd(c, addDays(today, -1))), play('acerto'), toast('Marcado: ontem foi o último dia.'))}>
                Acabou ontem
              </button>
            )}
          </div>
        )}
      </section>

      <section className="cic-card" aria-label="Como você está">
        <h3>{isToday ? 'Como você está hoje?' : formatDay(sel, { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
        {!isToday && (
          <div className="cic-row">
            {prev?.s !== sel && (
              <button className="cic-pill" onClick={() => (setCiclo(withStart(c, sel)), play('acerto'))}>
                Desceu neste dia
              </button>
            )}
            {canEnd && (
              <button className="cic-pill" onClick={() => (setCiclo(withEnd(c, sel)), play('acerto'))}>
                Acabou neste dia
              </button>
            )}
            <button className="cic-pill" onClick={() => setSel(today)}>
              Voltar para hoje
            </button>
          </div>
        )}
        {here && (
          <div className="cic-flow" role="group" aria-label="Fluxo">
            {(['Leve', 'Médio', 'Intenso'] as const).map((l, i) => {
              const f = (i + 1) as 1 | 2 | 3;
              return (
                <button key={l} aria-pressed={note.f === f} onClick={() => setCiclo(withNote(c, sel, { ...note, f: note.f === f ? undefined : f }))}>
                  {l}
                </button>
              );
            })}
          </div>
        )}
        <div className="cic-row">
          {SYMPTOMS.map((x) => (
            <button key={x} className="cic-pill" aria-pressed={!!note.x?.includes(x)} onClick={() => toggle(x)}>
              {x}
            </button>
          ))}
        </div>
        {isToday && tip && <p className="cic-tip">{tip[1]}</p>}
        {isToday && note.f === 3 && <p className="cic-tip">Se você precisa trocar o absorvente a cada 1 ou 2 horas, procure um médico.</p>}
        {here && c.periods.length > 1 && (
          <button className="cic-link" onClick={() => (setCiclo(without(c, here)), toast('Menstruação apagada do calendário'))}>
            Apagar esta menstruação
          </button>
        )}
      </section>

      {st?.colo && (
        <section className="cic-card">
          <h3>Colo do {s.pet.name || 'Lumbi'}</h3>
          <LightDay c={c} />
          <div className="cic-two">
            <button className="btn cic-soft" onClick={openPede}>
              Pede por mim
            </button>
            <button className="btn cic-soft" onClick={onRespirar}>
              Respirar
            </button>
          </div>
          <p className="cic-hint">O bilhete não conta o motivo para ninguém.</p>
        </section>
      )}

      <Month c={c} today={today} sel={sel} onSel={setSel} />

      {seen.length > 0 && (
        <section className="cic-card">
          <h3>O que o {s.pet.name || 'Lumbi'} percebeu</h3>
          <ul className="cic-list">
            {seen.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      )}
      {doctor.length > 0 && (
        <section className="cic-card cic-doc">
          <h3>
            <Stethoscope size={20} /> Vale conversar com um médico
          </h3>
          <ul className="cic-list">
            {doctor.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p>Muitas vezes não é nada grave, mas é bom perguntar. Leve essas anotações na consulta.</p>
        </section>
      )}

      <section className="cic-card">
        <button className="cic-cfg" aria-expanded={cfg} onClick={() => setCfg(!cfg)}>
          <Settings2 size={20} /> Ajustes do ciclo
        </button>
        {cfg && (
          <>
            <Stepper label="Dias de menstruação" value={c.dur} min={1} max={10} onChange={(dur) => setCiclo({ ...c, dur })} />
            {gapsOf(c).length < 2 ? (
              <Stepper label="De um ciclo ao outro" value={c.len ?? 28} min={18} max={60} onChange={(len) => setCiclo({ ...c, len })} />
            ) : (
              <p className="cic-hint">
                Média dos seus ciclos: {lengthOf(c)} dias, com {marginOf(c)} a mais ou a menos.
              </p>
            )}
            <label className="cic-check">
              <input type="checkbox" checked={c.home} onChange={(e) => setCiclo({ ...c, home: e.target.checked })} />
              <span>
                Dia de colo no Início<small>Um cartão discreto, sem dizer o motivo.</small>
              </span>
            </label>
            {isNativeApp() && (
              <label className="cic-check">
                <input
                  type="checkbox"
                  checked={c.remind}
                  onChange={async (e) => {
                    const on = e.target.checked;
                    if (on && (await askNativePermission()) !== 'granted') return toast('Libere as notificações do Lumbi nos ajustes do celular');
                    const now = getCiclo();
                    if (now) setCiclo({ ...now, remind: on });
                  }}
                />
                <span>
                  Avisar 2 dias antes<small>A notificação também não diz o motivo.</small>
                </span>
              </label>
            )}
            {wipe ? (
              <div className="cic-two">
                <button className="btn cic-go" onClick={() => (setCiclo(null), toast('Dados do ciclo apagados'))}>
                  Apagar tudo
                </button>
                <button className="btn cic-soft" onClick={() => setWipe(false)}>
                  Cancelar
                </button>
              </div>
            ) : (
              <button className="cic-link" onClick={() => setWipe(true)}>
                Apagar os dados do ciclo
              </button>
            )}
          </>
        )}
      </section>
      <p className="cic-lock">
        <Lock size={14} /> Fica só neste celular. Nem nós vemos.
      </p>
      <p className="cic-legal">A previsão é uma estimativa. Não serve para evitar nem planejar gravidez e não substitui um médico.</p>
    </div>
  );
}

function LightDay({ c }: { c: Data }) {
  const today = todayKey();
  const on = c.light?.date === today ? c.light.ids : null;
  if (on)
    return (
      <p className="cic-on">
        Dia leve ligado.
        <button onClick={() => (undoLightDay(on), setCiclo({ ...c, light: undefined }))}>Desfazer</button>
      </p>
    );
  return (
    <button
      className="btn btn-block cic-go"
      onClick={() => {
        const ids = lightDay();
        setCiclo({ ...c, light: { date: today, ids } });
        play('acerto');
        toast(ids.length ? 'Guardei as missões mais pesadas de hoje' : 'Suas missões de hoje já estão leves');
      }}
    >
      Deixar o dia leve
    </button>
  );
}

/** Início: só aparece para quem usa o ciclo e nos dias de colo. Não diz o motivo. */
export function ColoCard() {
  const s = useApp();
  const c = useCiclo();
  const today = todayKey();
  if (!c?.home || c.hid === today || s.profile.ageGroup === 'ate12' || !statusOf(c, today)?.colo) return null;
  return (
    <section className="colo-card" aria-label="Dia de colo">
      <button className="colo-x" onClick={() => setCiclo({ ...c, hid: today })} aria-label="Fechar por hoje">
        <X size={18} />
      </button>
      <div className="colo-top">
        <Colo cozy size={84} />
        <div>
          <h2>Dia de colo</h2>
          <p>Hoje a gente vai devagar.</p>
        </div>
      </div>
      <div className="colo-btns">
        <LightDay c={c} />
        <button className="btn cic-soft" onClick={openPede}>
          Pede por mim
        </button>
      </div>
    </section>
  );
}
