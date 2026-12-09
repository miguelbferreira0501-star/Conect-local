// Presente por assinar o Lumbi+: 3.000 diamantes, uma vez só por conta, no primeiro pagamento de verdade
// (teste grátis não conta: quem cancela o teste não leva). A referência fixa no extrato ('plus:boas-vindas') garante que renovar, restaurar a compra,
// trocar de plano ou assinar de novo depois não paga outra vez.
import { withUser } from '../db';

export const PLUS_BONUS = 3000;

/** Dá o presente se a conta ainda não ganhou. Devolve quantos diamantes entraram agora (0 se já tinha ganhado). */
export async function grantPlusBonus(userId: string): Promise<number> {
  return withUser(userId, async (db) => {
    await db.query('INSERT INTO game_wallet (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [userId]);
    const r = await db.query(
      "INSERT INTO game_ledger (user_id, ref, label, coins) VALUES ($1, 'plus:boas-vindas', 'Presente por assinar o Lumbi+', $2) ON CONFLICT DO NOTHING RETURNING id",
      [userId, PLUS_BONUS],
    );
    if (!r.rowCount) return 0;
    await db.query('UPDATE game_wallet SET coins = coins + $2, updated_at = now() WHERE user_id = $1', [userId, PLUS_BONUS]);
    return PLUS_BONUS;
  });
}

/** Dono da assinatura (para os avisos das lojas, que chegam sem login). */
export async function iapOwner(store: 'apple' | 'google', id: string): Promise<string | null> {
  return withUser(null, async (db) => ((await db.query('SELECT app.iap_owner($1, $2) AS u', [store, id])).rows[0]?.u as string | null) ?? null);
}

/** O Plus está valendo hoje (ou depois)? Só então a compra conta como assinatura feita. */
export const plusLive = (until: string | null) => !!until && until >= new Date().toISOString().slice(0, 10);
