// Perfil do Lumbi: a ficha dele presa na coleira (foto, nome, idade, humano, mania…), o laço de vocês em ossinhos, a
// personalidade em seis medidores que crescem com o que a pessoa faz de verdade, e o álbum de lugares e achadinhos.
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Lock, Pencil, X } from 'lucide-react';
import { Hamster, LUMBI_HEAD_BOX, LumbiHeadArt } from './Hamster';
import { Glyph } from './art';
import { toast } from './ui';
import { CENARIOS, NOME_CURTO } from './fora/cenarios';
import { lugarLivre } from './fora/Lugares';
import { PLACES } from '../data/world';
import { TRAITS } from '../data/lines';
import { gameCfg } from '../lib/game';
import { play } from '../lib/sound';
import { sinceStart, todayKey, updatePet, useApp } from '../lib/store';
import { streakOf } from '../logic/streak';
import { careDays, growthOf } from '../logic/growth';
import { openUi } from '../lib/bus';
import type { PetGender, PetMood, State, TraitId } from '../types';

const PRONOUN: Record<PetGender, string> = { menino: 'Ele/dele', menina: 'Ela/dela', outro: 'Do seu jeitinho' };
const MANIA: Record<TraitId, string> = { curioso: 'Cheirar tudo duas vezes', carinhoso: 'Dormir no seu pé', brincalhao: 'Esconder meias', sonhador: 'Abanar o rabo dormindo', corajoso: 'Encarar o aspirador' };
const ALL_FINDS = PLACES.flatMap((p) => p.finds.map((f) => ({ ...f, place: p.name })));

/** O laço: dias de cuidado para encher cada ossinho. */
const LACO: [number, string][] = [[0, 'Acabaram de se conhecer'], [3, 'Colegas de sofá'], [10, 'Amigos de passeio'], [25, 'Parceiros de todo dia'], [50, 'Melhores amigos'], [100, 'Unha e carne']];
export function lacoDe(dias: number) {
  const ossos = LACO.slice(1).map(([ate], i) => Math.max(0, Math.min(1, (dias - LACO[i][0]) / (ate - LACO[i][0]))));
  const n = LACO.filter(([d]) => dias >= d).length - 1;
  return { ossos, nome: LACO[n][1], falta: LACO[n + 1] ? LACO[n + 1][0] - dias : 0 };
}

type Jeito = { id: string; label: string; mood: PetMood; cor: string; como: string };
const JEITOS: Jeito[] = [
  { id: 'carinhoso', label: 'Carinhoso', mood: 'amor', cor: '#F2799A', como: 'Cresce com o carinho que você faz nele.' },
  { id: 'brincalhao', label: 'Brincalhão', mood: 'risada', cor: '#F6A33B', como: 'Cresce quando você mexe o corpo.' },
  { id: 'curioso', label: 'Curioso', mood: 'surpreso', cor: '#35B5A2', como: 'Cresce com cada viagem e passeio.' },
  { id: 'sonhador', label: 'Sonhador', mood: 'sono', cor: '#8E7BE8', como: 'Cresce quando você descansa e cuida do que sente.' },
  { id: 'corajoso', label: 'Corajoso', mood: 'animado', cor: '#E8604F', como: 'Cresce com os dias seguidos de vocês.' },
  { id: 'caprichoso', label: 'Caprichoso', mood: 'feliz', cor: '#3F8CEB', como: 'Cresce com os seus hábitos do dia a dia.' },
];
const viagens = (s: State) => Object.values(s.trekCards ?? {}).reduce((a, b) => a + b, 0) + Object.values(s.placesDone).reduce((a, b) => a + b, 0);
/** Quanto de cada jeito ele tem (0 a 1): o jeitinho escolhido sai na frente e o resto vem da rotina da pessoa. */
export function jeitosDe(s: State): Record<string, number> {
  const c = { fitness: 0, autocuidado: 0, habitos: 0, emocional: 0 };
  for (const d of Object.values(s.days)) for (const k of Object.values(d.done ?? {})) if (k in c) c[k]++;
  const n: Record<string, [number, number]> = {
    carinhoso: [s.pet.hearts ?? 0, 60],
    brincalhao: [c.fitness, 25],
    curioso: [viagens(s) + s.finds.length, 14],
    sonhador: [c.autocuidado + c.emocional, 40],
    corajoso: [streakOf(s.days, todayKey(), s.createdAt).count, 21],
    caprichoso: [c.habitos, 45],
  };
  return Object.fromEntries(Object.entries(n).map(([id, [q, k]]) => [id, Math.min(1, 0.08 + (s.pet.trait === id ? 0.24 : 0) + (1 - Math.exp(-q / k)) * 0.72)]));
}

const OSSO = 'M13 9.6C11.8 4.4 5 3.6 3.4 8 2.8 9.7 3.2 11 4 12 3.2 13 2.8 14.3 3.4 16 5 20.4 11.8 19.6 13 14.4H27C28.2 19.6 35 20.4 36.6 16 37.2 14.3 36.8 13 36 12 36.8 11 37.2 9.7 36.6 8 35 3.6 28.2 4.4 27 9.6Z';
function Osso({ v, i }: { v: number; i: number }) {
  return (
    <svg viewBox="0 0 40 24" className="fic-osso" aria-hidden="true">
      <clipPath id={`fic-o${i}`}><path d={OSSO} /></clipPath>
      <g clipPath={`url(#fic-o${i})`}>
        <rect width="40" height="24" fill="#D9E6F5" />
        <rect width={v ? 3 + v * 35 : 0} height="24" fill="#F7B53C" />
      </g>
    </svg>
  );
}
/** A coleira de onde a ficha pende, com a plaquinha de osso. */
function Coleira() {
  return (
    <svg className="fic-coleira" viewBox="0 0 358 74" aria-hidden="true">
      <path d="M-10 6Q179 46 368 6V26Q179 66 -10 26Z" fill="#E8604F" />
      <path d="M-10 21Q179 61 368 21V26Q179 66 -10 26Z" fill="#CC4C3D" />
      {[40, 84, 128, 230, 274, 318].map((x) => <circle key={x} cx={x} cy={16 + 20 * (1 - ((x - 179) / 189) ** 2)} r="3.4" fill="#FFD76B" />)}
      <circle cx="179" cy="54" r="8" fill="none" stroke="#C9CFDB" strokeWidth="4" />
    </svg>
  );
}
const data = (d: string) => new Date(`${d.slice(0, 10)}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });

export function PetProfile({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useApp();
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(s.pet.name);
  const [jeito, setJeito] = useState<string>(s.pet.trait);
  const [album, setAlbum] = useState<'lugares' | 'achadinhos'>('lugares');
  if (!open) return null;
  const age = sinceStart(s) + 1;
  const dias = careDays(s.days);
  const cresce = growthOf(dias);
  const laco = lacoDe(dias);
  const valor = jeitosDe(s);
  const j = JEITOS.find((x) => x.id === jeito) ?? JEITOS[0];
  const finds = s.finds.map((id) => ALL_FINDS.find((f) => f.id === id)).filter(Boolean) as typeof ALL_FINDS;
  const gender = s.pet.gender ?? 'menino';
  const lugares = gameCfg().arenas.filter((a) => CENARIOS[a.id]).map((a) => ({ id: a.id, nivel: a.level, livre: lugarLivre(s, a.id) })).sort((a, b) => Number(b.livre) - Number(a.livre));
  const abertos = lugares.filter((l) => l.livre).length;
  const ficha: [string, string][] = [
    ['Idade', `${age} ${age === 1 ? 'dia' : 'dias'}`],
    ['Aniversário', data(s.createdAt)],
    ['Humano', s.profile.name || 'Você'],
    ['Tamanho', `${Math.round(cresce.scale * 40)} cm de orelha a pata`],
    ['Mania', MANIA[s.pet.trait]],
  ];

  return createPortal(
    <div className="fic" role="dialog" aria-modal="true" aria-label={`Perfil do ${s.pet.name}`}>
      <div className="fic-in">
        <div className="fic-top">
          <button className="fic-ico" onClick={onClose} aria-label="Fechar">
            <X size={22} strokeWidth={2.6} />
          </button>
          <button className="fic-ico" onClick={() => (onClose(), openUi('ajustes'))} aria-label="Ajustes">
            <Glyph e="⚙️" size={26} />
          </button>
        </div>

        <section className="fic-ficha">
          <Coleira />
          <div className="fic-main">
            <div className="fic-foto">
              <Hamster fur={s.pet.fur} grams={s.pet.grams} phase={s.pet.phase} outfit={s.pet.outfit} size={148} mood="risada" gesto="tchau" label={s.pet.name} />
            </div>
            <div className="fic-info">
              {edit ? (
                <form
                  className="fic-edit"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (name.trim()) updatePet({ name: name.trim().slice(0, 18) });
                    setEdit(false);
                    toast('Perfil atualizado');
                  }}
                >
                  <input className="field" value={name} maxLength={18} onChange={(e) => setName(e.target.value)} aria-label="Nome" autoFocus />
                  <div className="fic-genero">
                    {(['menino', 'menina', 'outro'] as PetGender[]).map((g) => (
                      <button type="button" key={g} aria-pressed={gender === g} className={gender === g ? 'is-on' : ''} onClick={() => updatePet({ gender: g })}>
                        {g === 'outro' ? 'Outro' : g === 'menino' ? 'Menino' : 'Menina'}
                      </button>
                    ))}
                  </div>
                  <button className="fic-salva" type="submit">
                    Salvar
                  </button>
                </form>
              ) : (
                <>
                  <button className="fic-nome" onClick={() => (setName(s.pet.name), setEdit(true))} aria-label={`${s.pet.name}: editar nome e pronome`}>
                    <b>{s.pet.name}</b>
                    <Pencil size={17} strokeWidth={2.6} />
                  </button>
                  <p className="fic-fase">
                    {PRONOUN[gender]} <i>{cresce.name}</i>
                  </p>
                </>
              )}
            </div>
          </div>
          <dl className="fic-linhas">
            {ficha.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="fic-cartao">
          <h3>O laço de vocês</h3>
          <div className="fic-ossos" role="img" aria-label={`${laco.ossos.filter((v) => v === 1).length} de 5 ossinhos`}>
            {laco.ossos.map((v, i) => (
              <Osso key={i} v={v} i={i} />
            ))}
          </div>
          <p className="fic-laco">
            <b>{laco.nome}</b>
            {laco.falta > 0 && <span>Mais {laco.falta} {laco.falta === 1 ? 'dia' : 'dias'} de cuidado para o próximo ossinho</span>}
          </p>
        </section>

        <section className="fic-cartao">
          <h3>Personalidade</h3>
          <div className="fic-jeitos">
            {JEITOS.map((x) => (
              <button key={x.id} className={x.id === j.id ? 'is-on' : ''} aria-pressed={x.id === j.id} aria-label={`${x.label}: ${Math.round(valor[x.id] * 100)}%`} onClick={() => (play('toque'), setJeito(x.id))}>
                <span className="fic-barra">
                  <i style={{ transform: `scaleY(${valor[x.id].toFixed(3)})`, background: x.cor }} />
                </span>
                <span className="fic-cara" style={{ background: `color-mix(in srgb, ${x.cor} 24%, #ffffff)`, boxShadow: x.id === j.id ? `0 0 0 3px ${x.cor}` : undefined }}>
                  <svg viewBox={LUMBI_HEAD_BOX} aria-hidden="true">
                    <LumbiHeadArt fur={s.pet.fur} mood={x.mood} />
                  </svg>
                </span>
              </button>
            ))}
          </div>
          <p className="fic-dica" aria-live="polite">
            <b>{j.label}</b>
            <span>{s.pet.trait === j.id ? `“${TRAITS[s.pet.trait].hello}” ` : ''}{j.como}</span>
          </p>
        </section>

        <section className="fic-cartao">
          <h3>Álbum do {s.pet.name}</h3>
          <div className="fic-abas" role="tablist">
            <button role="tab" aria-selected={album === 'lugares'} onClick={() => setAlbum('lugares')}>
              Lugares <small>{abertos}/{lugares.length}</small>
            </button>
            <button role="tab" aria-selected={album === 'achadinhos'} onClick={() => setAlbum('achadinhos')}>
              Achadinhos <small>{finds.length}/{ALL_FINDS.length}</small>
            </button>
          </div>
          {album === 'lugares' ? (
            <div className="fic-fotos">
              {lugares.map(({ id, nivel, livre }) => (
                <figure key={id} className={livre ? '' : 'is-falta'}>
                  <span style={livre ? { background: `linear-gradient(180deg, ${CENARIOS[id].ceu[0]}, ${CENARIOS[id].ceu[1]})` } : undefined}>
                    {livre ? <img src={CENARIOS[id].img} alt="" loading="lazy" draggable={false} /> : <Lock size={20} strokeWidth={2.6} />}
                  </span>
                  <figcaption>{livre ? NOME_CURTO[id] : `Nível ${nivel}`}</figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <>
              <div className="fic-achados">
                {(finds.length ? finds : [null, null, null]).map((f, i) => (
                  <span key={i} className={f ? '' : 'is-falta'} title={f ? `${f.name} (${f.place})` : 'Ainda não achou'}>
                    {f ? <Glyph e={f.emoji} size={42} /> : <b>?</b>}
                    {f && <small>{f.name}</small>}
                  </span>
                ))}
              </div>
              {!finds.length && <p className="fic-vazio">Leve o {s.pet.name} para um passeio: ele sempre volta com alguma coisa na boca.</p>}
            </>
          )}
        </section>
      </div>
    </div>,
    document.body,
  );
}
