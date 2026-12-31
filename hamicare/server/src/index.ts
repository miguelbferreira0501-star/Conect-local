import { serve } from '@hono/node-server';
import { createApp } from './app';
import { env } from './env';
import { syncAdmins } from './db';
import { sendDueReminders } from './push';
import { warnLegalPlaceholders } from './routes/legal';
import { mailVia } from './lib/mail';
import { sendLifecycleMail } from './lib/lifecycle';
import { sendAvisosDoTeste } from './lib/avisoTeste';
import { purgeBilhetes } from './routes/bilhete';

warnLegalPlaceholders();
if (env.NODE_ENV === 'production' && mailVia() === 'nenhum') console.warn('⚠️  E-mail não configurado (Resend, Brevo ou SMTP): o "Esqueci minha senha" não vai mandar o link.');
await syncAdmins().catch((e) => console.error('Admins:', e.message));
serve({ fetch: createApp().fetch, port: env.PORT }, (info) => console.log(`Lumbi no ar: http://localhost:${info.port}`));

// Lembretes: confere a cada 30 minutos quem já passou do horário escolhido. Não pode ser mais curto: o banco
// grátis (Neon) dorme depois de 5 minutos parado, e conferir a cada 5 minutos o mantinha acordado o mês
// inteiro, estourando a cota de horas do plano.
setInterval(() => {
  sendDueReminders().catch((e) => console.error('Lembretes:', e.message));
  // E-mails de acompanhamento (boas-vindas, dicas, saudade) na mesma rodada, para não acordar o banco à toa.
  sendLifecycleMail().catch((e) => console.error('E-mails:', e.message));
  sendAvisosDoTeste().catch((e) => console.error('Aviso do teste:', e.message));
  purgeBilhetes().catch((e) => console.error('Bilhetes:', e.message));
}, 30 * 60_000);
