// "Seu teste grátis termina em 2 dias": e-mail prometido na tela do teste. É aviso de cobrança (não é propaganda),
// por isso vai para todo mundo que começou o teste, menos para quem já cancelou.
import { pool } from '../db';
import { env } from '../env';
import { esc, mailVia, sendMail, type Mail } from './mail';

type Loja = 'apple' | 'google';

/** Guarda (ou esquece, com `null`) o fim do teste. Nunca atrapalha a compra: se falhar, só registra. */
export async function guardaFimDoTeste(userId: string, loja: Loja, fim: number | null) {
  await pool.query('SELECT app.trial_aviso_set($1, $2, $3)', [userId, loja, fim ? new Date(fim) : null]).catch((e: Error) => console.error('Aviso do teste:', e.message));
}

export function avisoTesteMail(to: string, name: string, loja: Loja, fim: Date): Mail {
  const first = name.trim().split(/\s+/)[0] || 'Oi';
  const dia = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', timeZone: 'America/Sao_Paulo' }).format(fim);
  const onde =
    loja === 'apple'
      ? 'Ajustes do iPhone → seu nome → Assinaturas → Lumbi (até 24 horas antes do fim)'
      : 'app Google Play → seu perfil → Pagamentos e assinaturas → Assinaturas → Lumbi';
  const paras = [
    `Oi, ${first}! Como prometido, este é o aviso: seu teste grátis do Lumbi+ termina em ${dia}.`,
    'Se quiser continuar, não precisa fazer nada: a assinatura começa sozinha nesse dia, com a forma de pagamento que você escolheu na loja.',
    `Se não quiser, cancele antes, sem pagar nada: ${onde}.`,
    'Já cancelou? Então pode ignorar este e-mail. O Lumbi continua com você na versão grátis.',
  ];
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#E9F6F1;font-family:Arial,Helvetica,sans-serif;color:#24323A">
<div style="max-width:480px;margin:0 auto;padding:28px 18px">
  <div style="background:#ffffff;border-radius:24px;padding:26px 22px;border:2px solid #CBE9DF">
    <h1 style="font-size:22px;margin:0 0 12px">Seu teste grátis termina em ${esc(dia)}</h1>
    ${paras.map((p) => `<p style="font-size:16px;line-height:1.5;margin:0 0 14px">${esc(p)}</p>`).join('\n    ')}
  </div>
</div></body></html>`;
  return { to, subject: `Seu teste grátis do Lumbi+ termina em ${dia}`, text: [...paras.flatMap((p) => [p, '']), 'Com carinho,', 'Lumbi'].join('\n'), html };
}

/** Manda os avisos de quem está a 2 dias do fim (roda junto com os outros e-mails). */
export async function sendAvisosDoTeste(now = new Date(), max = 60): Promise<number> {
  if (env.NODE_ENV === 'production' && mailVia() === 'nenhum') return 0;
  const { rows } = await pool.query('SELECT * FROM app.trial_avisos_due($1, $2)', [now, max]);
  let sent = 0;
  for (const r of rows) if (await sendMail(avisoTesteMail(r.email, r.name, r.store, new Date(r.ends_at)))) sent++;
  return sent;
}
