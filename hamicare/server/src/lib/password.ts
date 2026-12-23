// Senha forte: tamanho mínimo, nada de senhas óbvias e conferência em vazamentos conhecidos (Have I Been Pwned).
// A conferência usa "k-anonimato": só os 5 primeiros caracteres do SHA-1 saem do servidor; a senha nunca sai.
import { createHash } from 'node:crypto';
import { env } from '../env';

const COMMON = new Set([
  '12345678', '123456789', '1234567890', '87654321', '11111111', '00000000', '12341234', '11223344', '123123123', 'abcd1234',
  'password', 'password1', 'senha123', 'senha1234', 'senhasenha', 'qwerty123', 'qwertyuiop', 'asdfghjk', 'iloveyou', 'teamo123',
  'brasil123', 'flamengo', 'corinthians', 'palmeiras', 'mudar123', 'admin123', 'lumbi123', 'hamicare', 'mudarsenha', 'minhasenha',
]);

/** Erro em português se a senha for fraca; `null` se estiver boa. `email`/`name` evitam senha igual aos próprios dados. */
export function weakPassword(pw: string, email = '', name = ''): string | null {
  if (pw.length < 8) return 'A senha precisa de pelo menos 8 caracteres.';
  const low = pw.toLowerCase();
  if (COMMON.has(low) || /^(.)\1+$/.test(pw)) return 'Essa senha é muito fácil de adivinhar. Escolha outra.';
  if (/^\d+$/.test(pw) && pw.length < 12) return 'Use letras junto com os números (ou uma senha de 12 números ou mais).';
  const user = email.split('@')[0]?.toLowerCase();
  if ((user && user.length >= 4 && low.includes(user)) || (name.length >= 4 && low.includes(name.toLowerCase()))) return 'A senha não pode ter o seu nome ou e-mail.';
  return null;
}

/** Quantas vezes a senha apareceu em vazamentos. Sem internet ou se o serviço falhar, devolve 0 (não trava o cadastro). */
export async function pwnedCount(pw: string): Promise<number> {
  if (env.NODE_ENV === 'test') return 0;
  const sha = createHash('sha1').update(pw).digest('hex').toUpperCase();
  try {
    const r = await fetch(`https://api.pwnedpasswords.com/range/${sha.slice(0, 5)}`, { headers: { 'Add-Padding': 'true' }, signal: AbortSignal.timeout(2500) });
    if (!r.ok) return 0;
    const line = (await r.text()).split('\n').find((l) => l.startsWith(sha.slice(5)));
    return line ? Number(line.split(':')[1]) || 0 : 0;
  } catch {
    return 0;
  }
}

/** Confere tudo: devolve a mensagem de erro ou `null`. */
export async function checkPassword(pw: string, email = '', name = ''): Promise<string | null> {
  const weak = weakPassword(pw, email, name);
  if (weak) return weak;
  if ((await pwnedCount(pw)) > 0) return 'Essa senha já apareceu em vazamentos de dados na internet. Escolha outra, só sua.';
  return null;
}
