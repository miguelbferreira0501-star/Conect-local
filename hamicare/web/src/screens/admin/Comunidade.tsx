// Administração › Comunidade: denúncias para decidir, ideias do mural e os números da parte social.
import { useState } from 'react';
import { Ban, Check, CircleCheck, EyeOff, Flag, Heart, Image, Lightbulb, MessageCircle, Newspaper, Trash2, UserRound, Users } from 'lucide-react';
import { http } from '../../lib/social/api';
import { Carrega, Confirmar, data, esquecer, falhou, fazHora, Filtros, num, Numero, plural, Selo, useAdmin, Vazio, type Pedido, type Tom } from './kit';
import { toast } from '../../components/ui';
import type { IdeaStatus } from '../../shared/ideas';
import type { Pendencias } from './Resumo';

export type AbaComunidade = 'denuncias' | 'ideias' | 'numeros';

export function Comunidade({ aba, setAba, pend, abrir, onChange }: { aba: AbaComunidade; setAba: (a: AbaComunidade) => void; pend: Pendencias | null; abrir: (id: string) => void; onChange: () => void }) {
  return (
    <div className="adm-pilha">
      <div className="adm-abas" role="tablist" aria-label="Comunidade">
        {(
          [
            ['denuncias', 'Denúncias', pend?.denuncias],
            ['ideias', 'Ideias', pend?.ideias],
            ['numeros', 'Números', 0],
          ] as const
        ).map(([id, label, n]) => (
          <button key={id} role="tab" aria-selected={aba === id} onClick={() => setAba(id)}>
            {label}
            {!!n && <em className="adm-conta">{num(n)}</em>}
          </button>
        ))}
      </div>
      {aba === 'denuncias' && <Denuncias abrir={abrir} onChange={onChange} />}
      {aba === 'ideias' && <Ideias onChange={onChange} />}
      {aba === 'numeros' && <Numeros />}
    </div>
  );
}

// ---------- Denúncias ----------

interface Denuncia {
  type: 'post' | 'comment' | 'user';
  targetId: string;
  total: number;
  reasons: string[];
  since: string;
  content: string | null;
  hasImage: boolean;
  hidden: boolean;
  targetUser: string | null;
  targetUserId: string | null;
}
const TIPO: Record<Denuncia['type'], { nome: string; icon: typeof Flag; tom: Tom }> = {
  post: { nome: 'Publicação', icon: Newspaper, tom: 'lilas' },
  comment: { nome: 'Comentário', icon: MessageCircle, tom: 'ceu' },
  user: { nome: 'Perfil', icon: UserRound, tom: 'mel' },
};

function Denuncias({ abrir, onChange }: { abrir: (id: string) => void; onChange: () => void }) {
  const q = useAdmin<{ reports: Denuncia[] }>('/admin/reports');
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const resolver = (r: Denuncia, action: 'remover' | 'manter') => http('POST', '/admin/reports/resolve', { type: r.type, targetId: r.targetId, action });
  const feito = () => {
    esquecer('/admin/');
    void q.reload();
    onChange();
  };
  return (
    <>
      <Carrega q={q}>
        {({ reports }) =>
          !reports.length ? (
            <Vazio icon={CircleCheck} title="Nenhuma denúncia aberta">
              Quando alguém denunciar uma publicação, um comentário ou um perfil, aparece aqui para você decidir.
            </Vazio>
          ) : (
            reports.map((r) => {
              const t = TIPO[r.type];
              const autor = r.targetUser?.replace(/ \([^)]*\)$/, '') ?? 'Conta apagada';
              return (
                <article key={`${r.type}:${r.targetId}`} className="adm-card adm-denuncia">
                  <header>
                    <span className={`adm-ico tom-${t.tom}`}>
                      <t.icon size={18} strokeWidth={2.4} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <b>
                        {t.nome} de {autor}
                      </b>
                      <small>
                        {plural(r.total, 'denúncia', 'denúncias')} · {fazHora(Date.parse(r.since))}
                      </small>
                    </span>
                    {r.hidden && (
                      <Selo>
                        <EyeOff size={13} /> já escondido
                      </Selo>
                    )}
                  </header>
                  {r.content && <blockquote>{r.content}</blockquote>}
                  {r.hasImage && (
                    <p className="adm-foto">
                      <Image size={16} aria-hidden="true" /> A publicação tem uma foto.
                    </p>
                  )}
                  <div className="adm-selos">
                    {r.reasons.map((m) => (
                      <Selo key={m} tom="rosa">
                        {m}
                      </Selo>
                    ))}
                  </div>
                  <div className="adm-botoes">
                    <button
                      className="btn btn-primary btn-sm is-perigo"
                      onClick={() =>
                        setPedido(
                          r.type === 'user'
                            ? { title: `Suspender ${autor}?`, text: 'A pessoa sai do app agora e não consegue entrar até você reativar.', ok: 'Suspender', perigo: true, run: () => resolver(r, 'remover'), feito: 'Conta suspensa' }
                            : { title: `Remover ${r.type === 'post' ? 'a publicação' : 'o comentário'}?`, text: 'Ninguém mais vê, e as denúncias deste conteúdo são encerradas.', ok: 'Remover', perigo: true, run: () => resolver(r, 'remover'), feito: 'Removido' },
                        )
                      }
                    >
                      {r.type === 'user' ? <Ban size={16} /> : <Trash2 size={16} />} {r.type === 'user' ? 'Suspender' : 'Remover'}
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => setPedido({ title: r.type === 'user' ? 'Está tudo certo com o perfil?' : 'Deixar como está?', text: r.hidden ? 'O conteúdo volta a aparecer e as denúncias são encerradas.' : 'As denúncias são encerradas e nada muda para a pessoa.', ok: 'Manter', run: () => resolver(r, 'manter'), feito: 'Mantido' })}
                    >
                      <Check size={16} /> Manter
                    </button>
                    {r.targetUserId && (
                      <button className="adm-link" onClick={() => abrir(r.targetUserId!)}>
                        Ver ficha
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )
        }
      </Carrega>
      <Confirmar pedido={pedido} onClose={() => setPedido(null)} onDone={feito} />
    </>
  );
}

// ---------- Ideias ----------

interface Ideia {
  id: string;
  text: string;
  status: IdeaStatus;
  createdAt: string;
  votes: number;
  ageGroup: string | null;
}
const GRUPO: { id: IdeaStatus; label: string; vazio: string }[] = [
  { id: 'nova', label: 'Para ler', vazio: 'Nenhuma ideia nova esperando.' },
  { id: 'publicada', label: 'No mural', vazio: 'Nenhuma ideia recebendo votos agora.' },
  { id: 'planejada', label: 'Planejadas', vazio: 'Nenhuma ideia marcada para entrar no app.' },
  { id: 'feita', label: 'Feitas', vazio: 'Nenhuma ideia pronta ainda.' },
  { id: 'recusada', label: 'Recusadas', vazio: 'Nenhuma ideia recusada nos últimos 30 dias.' },
];
const FEITO: Record<IdeaStatus, string> = { nova: 'Voltou para ler', publicada: 'Publicada no mural', planejada: 'Marcada como planejada', feita: 'Marcada como feita', recusada: 'Fora do mural' };

function Ideias({ onChange }: { onChange: () => void }) {
  const q = useAdmin<{ ideas: Ideia[] }>('/admin/ideias');
  const [grupo, setGrupo] = useState<IdeaStatus>('nova');
  const [texto, setTexto] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const mudar = async (i: Ideia, status: IdeaStatus) => {
    setBusy(i.id);
    try {
      const novo = texto[i.id]?.trim();
      await http('POST', `/admin/ideias/${i.id}`, { status, ...(novo && novo !== i.text ? { text: novo } : {}) });
      toast(FEITO[status]);
      esquecer('/admin/');
      await q.reload();
      onChange();
    } catch (e) {
      falhou(e);
    } finally {
      setBusy(null);
    }
  };
  return (
    <Carrega q={q}>
      {({ ideas }) => {
        const lista = ideas.filter((i) => i.status === grupo);
        return (
          <>
            <Filtros label="Ideias" value={grupo} onChange={setGrupo} options={GRUPO.map((g) => ({ id: g.id, label: g.label, n: ideas.filter((i) => i.status === g.id).length }))} />
            {!lista.length && <Vazio icon={Lightbulb} title={GRUPO.find((g) => g.id === grupo)!.vazio} />}
            {lista.map((i) => (
              <article key={i.id} className="adm-card adm-ideia">
                {i.status === 'nova' ? (
                  <label>
                    <span className="sr-only">Texto da ideia (pode ajustar antes de publicar)</span>
                    <textarea className="field" rows={3} maxLength={400} value={texto[i.id] ?? i.text} onChange={(e) => setTexto({ ...texto, [i.id]: e.target.value })} />
                  </label>
                ) : (
                  <p>{i.text}</p>
                )}
                <div className="adm-selos">
                  {i.status !== 'nova' && (
                    <Selo tom="rosa">
                      <Heart size={13} fill="currentColor" /> {plural(i.votes, 'voto', 'votos')}
                    </Selo>
                  )}
                  <Selo>{data(i.createdAt)}</Selo>
                  {i.ageGroup === '13a17' && <Selo tom="lilas">13 a 17 anos</Selo>}
                </div>
                <div className={`adm-botoes ${busy === i.id ? 'is-busy' : ''}`}>
                  {i.status === 'nova' && (
                    <button className="btn btn-primary btn-sm" onClick={() => mudar(i, 'publicada')}>
                      Publicar no mural
                    </button>
                  )}
                  {i.status === 'publicada' && (
                    <button className="btn btn-primary btn-sm" onClick={() => mudar(i, 'planejada')}>
                      Vamos fazer
                    </button>
                  )}
                  {(i.status === 'publicada' || i.status === 'planejada') && (
                    <button className={`btn btn-sm ${i.status === 'planejada' ? 'btn-primary' : 'btn-soft'}`} onClick={() => mudar(i, 'feita')}>
                      Já está pronta
                    </button>
                  )}
                  {(i.status === 'planejada' || i.status === 'feita') && (
                    <button className="btn btn-ghost btn-sm" onClick={() => mudar(i, 'publicada')}>
                      Voltar ao mural
                    </button>
                  )}
                  {i.status === 'recusada' ? (
                    <button className="btn btn-soft btn-sm" onClick={() => mudar(i, 'publicada')}>
                      Publicar no mural
                    </button>
                  ) : (
                    i.status !== 'feita' && (
                      <button className="btn btn-ghost btn-sm" aria-label={i.status === 'nova' ? undefined : 'Tirar do mural'} onClick={() => mudar(i, 'recusada')}>
                        {i.status === 'nova' ? 'Recusar' : 'Tirar'}
                      </button>
                    )
                  )}
                </div>
              </article>
            ))}
            {grupo === 'nova' && <p className="adm-nota">Antes de publicar, tire do texto nomes, telefones e qualquer dado de alguém. Quem tem até 12 anos não manda ideias, só vota.</p>}
          </>
        );
      }}
    </Carrega>
  );
}

// ---------- Números ----------

function Numeros() {
  const q = useAdmin<{ stats: Record<string, number> }>('/admin/stats');
  return (
    <Carrega q={q}>
      {({ stats: s }) => (
        <div className="adm-nums">
          <Numero icon={Users} n={s.amizades ?? 0} label="amizades feitas" />
          <Numero icon={Newspaper} tom="ceu" n={s.posts7 ?? 0} label="publicações" hint="nos últimos 7 dias" />
          <Numero icon={MessageCircle} tom="verde" n={s.comentarios7 ?? 0} label="comentários" hint="nos últimos 7 dias" />
          <Numero icon={EyeOff} tom="mel" n={s.ocultados ?? 0} label="conteúdos escondidos" />
          <Numero icon={Ban} tom="rosa" n={s.banidos ?? 0} label="contas suspensas" />
          <Numero icon={UserRound} tom="lilas" n={s.menores ?? 0} label="menores de 18" />
        </div>
      )}
    </Carrega>
  );
}
