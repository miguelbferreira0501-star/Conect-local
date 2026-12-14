// Fica no App: conta para a Copa dos Lumbis o dia de descanso (vale patinhas) e pede "hoje não" quando o dia
// está difícil (humor muito baixo ou SOS aberto), para ninguém receber aviso de competição num dia frágil.
// O humor em si nunca sai do aparelho: só vai o pedido de silêncio.
import { useEffect, useRef } from 'react';
import { useSocial, socialBlocked } from '../lib/social';
import { dayOf, todayKey, useApp } from '../lib/store';

export function CopaSync() {
  const s = useApp();
  const { api } = useSocial();
  const today = todayKey();
  const d = dayOf(s, today);
  const rest = !!d.rest;
  const quiet = (!!d.mood && d.mood <= 2) || (d.events ?? []).includes('sos');
  const sent = useRef('');
  const off = !api || !s.onboarded || socialBlocked(s) || s.privacy.ranking === false;
  useEffect(() => {
    if (off) return;
    const key = `${today}:${rest}:${quiet}`;
    // Na primeira vez do dia só manda se tiver algo marcado (descanso ou silêncio).
    if (sent.current === key || (!sent.current.startsWith(today) && !rest && !quiet)) {
      sent.current = key;
      return;
    }
    sent.current = key;
    api!.copaDay(today, quiet ? { rest, quiet: true } : { rest }).catch(() => {
      sent.current = ''; // sem internet: tenta de novo na próxima mudança
    });
  }, [off, api, today, rest, quiet]);
  return null;
}
