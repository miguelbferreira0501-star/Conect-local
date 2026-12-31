-- Aviso de que o teste grátis do Lumbi+ está acabando (a tela do teste promete avisar 2 dias antes).
CREATE TABLE IF NOT EXISTS trial_avisos (
  user_id uuid PRIMARY KEY REFERENCES users ON DELETE CASCADE,
  store text NOT NULL CHECK (store IN ('apple', 'google')),
  ends_at timestamptz NOT NULL,
  sent_at timestamptz
);
CREATE INDEX IF NOT EXISTS trial_avisos_due ON trial_avisos (ends_at) WHERE sent_at IS NULL;
ALTER TABLE trial_avisos ENABLE ROW LEVEL SECURITY;

-- Teste valendo: guarda o fim (sem mandar de novo para o mesmo teste). p_ends nulo = cancelado ou reembolsado: esquece.
CREATE OR REPLACE FUNCTION app.trial_aviso_set(p_user uuid, p_store text, p_ends timestamptz) RETURNS void
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, app AS $$
BEGIN
  IF p_ends IS NULL THEN
    DELETE FROM trial_avisos WHERE user_id = p_user AND store = p_store AND sent_at IS NULL;
  ELSE
    INSERT INTO trial_avisos (user_id, store, ends_at) VALUES (p_user, p_store, p_ends)
    ON CONFLICT (user_id) DO UPDATE SET store = excluded.store, ends_at = excluded.ends_at,
      sent_at = CASE WHEN trial_avisos.ends_at = excluded.ends_at THEN trial_avisos.sent_at END;
  END IF;
END $$;

-- Quem está a 2 dias do fim. Marca antes de devolver: ninguém recebe o mesmo aviso duas vezes.
CREATE OR REPLACE FUNCTION app.trial_avisos_due(p_now timestamptz, p_limit int) RETURNS TABLE (email text, name text, store text, ends_at timestamptz)
LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = public, app AS $$
  WITH d AS (
    UPDATE trial_avisos t SET sent_at = p_now
    WHERE t.user_id IN (SELECT user_id FROM trial_avisos WHERE sent_at IS NULL AND ends_at > p_now AND ends_at <= p_now + interval '2 days' ORDER BY ends_at LIMIT p_limit FOR UPDATE SKIP LOCKED)
    RETURNING t.user_id, t.store, t.ends_at
  )
  SELECT u.email, u.name, d.store, d.ends_at FROM d JOIN users u ON u.id = d.user_id WHERE u.banned_at IS NULL
$$;

REVOKE ALL ON FUNCTION app.trial_aviso_set(uuid, text, timestamptz), app.trial_avisos_due(timestamptz, int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.trial_aviso_set(uuid, text, timestamptz), app.trial_avisos_due(timestamptz, int) TO {{APP_ROLE}};
