// Administração › Eventos: criar uma missão especial com prêmio e acompanhar as que estão no ar.
import { useState } from 'react';
import { CalendarHeart, Plus, Trash2 } from 'lucide-react';
import { Seed, Sheet } from '../../components/ui';
import { http } from '../../lib/social/api';
import { toast } from '../../components/ui';
import { addDays, dayDiff } from '../../lib/util';
import { todayKey } from '../../lib/store';
import { Carrega, Confirmar, data, esquecer, falhou, num, plural, Selo, useAdmin, Vazio, type Pedido } from './kit';

interface Evento {
  id: string;
  title: string;
  description: string;
  startsOn: string;
  endsOn: string;
  rewardCoins: number;
  claims: number;
}
const novo = () => ({ title: '', description: '', startsOn: todayKey(), endsOn: addDays(todayKey(), 7), rewardCoins: 30 });

export function Eventos({ onChange }: { onChange: () => void }) {
  const q = useAdmin<{ events: Evento[] }>('/admin/events');
  const [aberto, setAberto] = useState(false);
  const [form, setForm] = useState(novo);
  const [busy, setBusy] = useState(false);
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const hoje = todayKey();
  const feito = () => {
    esquecer('/admin/');
    void q.reload();
    onChange();
  };
  const datasOk = form.startsOn && form.endsOn && form.endsOn >= form.startsOn;
  return (
    <div className="adm-pilha">
      <button className="btn btn-primary" onClick={() => setAberto(true)}>
        <Plus size={20} /> Novo evento
      </button>
      <Carrega q={q}>
        {({ events }) => {
          const grupos: [string, Evento[]][] = [
            ['No ar agora', events.filter((e) => e.startsOn <= hoje && e.endsOn >= hoje)],
            ['Em breve', events.filter((e) => e.startsOn > hoje).reverse()],
            ['Terminados', events.filter((e) => e.endsOn < hoje)],
          ];
          if (!events.length)
            return (
              <Vazio icon={CalendarHeart} title="Nenhum evento ainda">
                Um evento é uma missão especial com prêmio em lumis, que aparece para todo mundo durante alguns dias.
              </Vazio>
            );
          return grupos
            .filter(([, l]) => l.length)
            .map(([titulo, l]) => (
              <section key={titulo} className="adm-pilha is-junta">
                <h3 className="adm-h">{titulo}</h3>
                {l.map((e) => {
                  const falta = dayDiff(hoje, e.endsOn);
                  return (
                    <article key={e.id} className="adm-card adm-evento">
                      <header>
                        <b>{e.title}</b>
                        {titulo === 'No ar agora' && <Selo tom="verde">{falta === 0 ? 'termina hoje' : `mais ${plural(falta, 'dia', 'dias')}`}</Selo>}
                        {titulo === 'Em breve' && <Selo tom="ceu">começa em {plural(dayDiff(hoje, e.startsOn), 'dia', 'dias')}</Selo>}
                      </header>
                      {e.description && <p>{e.description}</p>}
                      <footer>
                        <span>
                          {data(e.startsOn)} a {data(e.endsOn)}
                        </span>
                        <span>
                          <Seed size={16} /> {num(e.rewardCoins)}
                        </span>
                        <span>{plural(e.claims, 'resgate', 'resgates')}</span>
                        <button
                          aria-label={`Apagar ${e.title}`}
                          onClick={() => setPedido({ title: `Apagar "${e.title}"?`, text: 'O evento some para todo mundo. Quem já ganhou o prêmio continua com ele.', ok: 'Apagar', perigo: true, run: () => http('DELETE', `/admin/events/${e.id}`), feito: 'Evento apagado' })}
                        >
                          <Trash2 size={18} />
                        </button>
                      </footer>
                    </article>
                  );
                })}
              </section>
            ));
        }}
      </Carrega>
      <Sheet open={aberto} onClose={() => setAberto(false)} title="Novo evento" className="adm-gaveta" top>
        <form
          className="adm-form"
          onSubmit={async (ev) => {
            ev.preventDefault();
            setBusy(true);
            try {
              await http('POST', '/admin/events', { ...form, title: form.title.trim(), description: form.description.trim(), itemId: null });
              toast('Evento criado');
              setAberto(false);
              setForm(novo());
              feito();
            } catch (e) {
              falhou(e);
            } finally {
              setBusy(false);
            }
          }}
        >
          <label>
            Nome do evento
            <input className="field" placeholder="Ex.: Semana da água" maxLength={60} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </label>
          <label>
            O que a pessoa faz para ganhar
            <textarea className="field" rows={2} placeholder="Ex.: Beba um copo de água ao acordar" maxLength={300} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
          <div className="adm-dupla">
            <label>
              Começa
              <input type="date" className="field" value={form.startsOn} onChange={(e) => setForm({ ...form, startsOn: e.target.value })} />
            </label>
            <label>
              Termina
              <input type="date" className="field" value={form.endsOn} min={form.startsOn} onChange={(e) => setForm({ ...form, endsOn: e.target.value })} />
            </label>
          </div>
          {!datasOk && <p className="adm-erro">O fim precisa ser no mesmo dia do começo ou depois.</p>}
          <fieldset>
            <legend>Prêmio em lumis</legend>
            <div className="adm-filtros is-quebra">
              {[20, 30, 50, 100].map((n) => (
                <button type="button" key={n} aria-pressed={form.rewardCoins === n} onClick={() => setForm({ ...form, rewardCoins: n })}>
                  {n}
                </button>
              ))}
              <input type="number" aria-label="Outro valor" inputMode="numeric" min={0} max={500} value={form.rewardCoins} onChange={(e) => setForm({ ...form, rewardCoins: Math.max(0, Math.min(500, Math.floor(Number(e.target.value) || 0))) })} />
            </div>
          </fieldset>
          <button className="btn btn-primary" type="submit" disabled={busy || !form.title.trim() || !datasOk}>
            {busy ? 'Criando…' : 'Criar evento'}
          </button>
        </form>
      </Sheet>
      <Confirmar pedido={pedido} onClose={() => setPedido(null)} onDone={feito} />
    </div>
  );
}
