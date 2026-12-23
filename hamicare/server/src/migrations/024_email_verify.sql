-- Confirmação de e-mail: quem cria conta recebe um link para provar que o e-mail é seu.
-- Contas que já existiam ficam como confirmadas (ninguém é cobrado de novo).
-- A API não lê nem escreve a tabela de links direto: só pelas funções abaixo.

ALTER TABLE users ADD COLUMN email_verified_at timestamptz;
UPDATE users SET email_verified_at = created_at;

CREATE TABLE email_verifications (
  token_hash text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX email_verifications_user ON email_verifications (user_id);
ALTER TABLE email_verifications ENABLE ROW LEVEL SECURITY;

-- Cria o link para a pessoa logada. Não devolve nada se o e-mail já está confirmado
-- ou se já foram 3 links na última hora.
CREATE OR REPLACE FUNCTION app.start_email_verify(p_hash text, p_hours int)
RETURNS TABLE (name text, email text)
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, app AS $$
DECLARE
  u users;
BEGIN
  SELECT * INTO u FROM users WHERE id = app.current_user_id() AND email_verified_at IS NULL AND banned_at IS NULL;
  IF NOT FOUND THEN RETURN; END IF;
  IF (SELECT count(*) FROM email_verifications v WHERE v.user_id = u.id AND v.created_at > now() - interval '1 hour') >= 3 THEN
    RETURN;
  END IF;
  DELETE FROM email_verifications v WHERE v.user_id = u.id AND v.expires_at < now();
  INSERT INTO email_verifications (token_hash, user_id, expires_at) VALUES (p_hash, u.id, now() + make_interval(hours => p_hours));
  RETURN QUERY SELECT u.name, u.email;
END $$;

-- Confirma pelo link (vale dentro do prazo). Devolve o id da conta ou NULL.
CREATE OR REPLACE FUNCTION app.finish_email_verify(p_hash text) RETURNS uuid
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, app AS $$
DECLARE
  uid uuid;
BEGIN
  SELECT v.user_id INTO uid FROM email_verifications v WHERE v.token_hash = p_hash AND v.expires_at > now();
  IF uid IS NULL THEN RETURN NULL; END IF;
  UPDATE users SET email_verified_at = coalesce(email_verified_at, now()) WHERE id = uid;
  DELETE FROM email_verifications WHERE user_id = uid;
  RETURN uid;
END $$;

REVOKE ALL ON FUNCTION app.start_email_verify(text, int), app.finish_email_verify(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.start_email_verify(text, int), app.finish_email_verify(text) TO {{APP_ROLE}};
