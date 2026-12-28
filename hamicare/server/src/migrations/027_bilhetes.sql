-- "Pede por mim": bilhetes do Lumbi. Não ficam ligados a nenhuma conta e são apagados depois de 7 dias.
-- O código (no link) mostra o bilhete; a chave (só no aparelho de quem pediu, aqui em hash) mostra a resposta.
CREATE TABLE IF NOT EXISTS bilhetes (
  code text PRIMARY KEY CHECK (length(code) BETWEEN 12 AND 40),
  key_hash text NOT NULL,
  de text NOT NULL CHECK (length(de) BETWEEN 1 AND 24),
  para text NOT NULL CHECK (length(para) BETWEEN 1 AND 24),
  pet text NOT NULL CHECK (length(pet) BETWEEN 1 AND 24),
  need text NOT NULL CHECK (need IN ('colo','casa','silencio','companhia','conversa','doce')),
  v smallint NOT NULL CHECK (v BETWEEN 0 AND 9),
  answer text CHECK (answer IN ('sim','depois','abraco')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bilhetes_created ON bilhetes (created_at);
ALTER TABLE bilhetes ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION app.bilhete_new(p_code text, p_key text, p_de text, p_para text, p_pet text, p_need text, p_v int) RETURNS void
LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = public, app AS $$
  INSERT INTO bilhetes (code, key_hash, de, para, pet, need, v) VALUES (p_code, p_key, p_de, p_para, p_pet, p_need, p_v)
$$;
CREATE OR REPLACE FUNCTION app.bilhete_get(p_code text) RETURNS TABLE (de text, para text, pet text, need text, v smallint, answer text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, app AS $$
  SELECT b.de, b.para, b.pet, b.need, b.v, b.answer FROM bilhetes b WHERE b.code = p_code AND b.created_at > now() - interval '7 days'
$$;
-- Vale a primeira resposta. Devolve a que ficou (nulo = bilhete não existe mais).
CREATE OR REPLACE FUNCTION app.bilhete_answer(p_code text, p_answer text) RETURNS text
LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = public, app AS $$
  UPDATE bilhetes SET answer = coalesce(answer, p_answer) WHERE code = p_code AND created_at > now() - interval '7 days' RETURNING answer
$$;
CREATE OR REPLACE FUNCTION app.bilhete_reply(p_code text, p_key text) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, app AS $$
  SELECT answer FROM bilhetes WHERE code = p_code AND key_hash = p_key AND created_at > now() - interval '7 days'
$$;
CREATE OR REPLACE FUNCTION app.bilhete_purge() RETURNS void
LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = public, app AS $$
  DELETE FROM bilhetes WHERE created_at <= now() - interval '7 days'
$$;
REVOKE ALL ON FUNCTION app.bilhete_new(text, text, text, text, text, text, int), app.bilhete_get(text), app.bilhete_answer(text, text), app.bilhete_reply(text, text), app.bilhete_purge() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.bilhete_new(text, text, text, text, text, text, int), app.bilhete_get(text), app.bilhete_answer(text, text), app.bilhete_reply(text, text), app.bilhete_purge() TO {{APP_ROLE}};
