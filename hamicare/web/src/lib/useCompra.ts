// A compra do Lumbi+ na tela dos planos e na tela do teste grátis: espera, avisos e erros iguais nas duas.
import { useState } from 'react';
import { toast } from '../components/ui';
import { ApiError } from './social/api';
import { formatAte } from './util';

export function useCompra(onClose: () => void) {
  const [busy, setBusy] = useState(false);
  async function run(fn: () => Promise<string | null>, none = '') {
    setBusy(true);
    try {
      const until = await fn();
      if (until === 'pendente') {
        toast('Compra recebida! O Plus é liberado assim que o pagamento for confirmado pelo Google Play.');
        onClose();
      } else if (until) {
        toast(`Lumbi+ ativo até ${formatAte(until)}!`);
        onClose();
      } else if (none) toast(none);
    } catch (e) {
      toast(e instanceof ApiError || e instanceof Error ? e.message : 'Não deu certo agora.');
    } finally {
      setBusy(false);
    }
  }
  return { busy, run };
}
