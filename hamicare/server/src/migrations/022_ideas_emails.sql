-- Mural de ideias, e-mails de acompanhamento e lista de espera do iPhone.
--
-- Mural de ideias ("Ideias para o Lumbi"): quem tem 13 anos ou mais manda uma ideia, que só a equipe vê.
-- A equipe escolhe as boas, pode reescrever o texto (sem nome, sem dado pessoal) e publica no mural.
-- Todo mundo com conta vota nas publicadas; as mais votadas sobem. Nada de texto livre de uma pessoa
-- aparece para outra sem passar pela equipe.
CREATE TABLE IF NOT EXISTS ideas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid REFERENCES users ON DELETE SET NULL,
  text text NOT NULL CHECK (length(text) BETWEEN 3 AND 400),
  -- nova: só a equipe e quem mandou veem. publicada/planejada/feita: no mural. recusada: fica só com quem mandou.
  status text NOT NULL DEFAULT 'nova' CHECK (status IN ('nova', 'publicada', 'planejada', 'feita', 'recusada')),
  created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz
);
CREATE INDEX IF NOT EXISTS ideas_status ON ideas (status, created_at DESC);
CREATE INDEX IF NOT EXISTS ideas_author ON ideas (author_id, created_at DESC);

CREATE TABLE IF NOT EXISTS idea_votes (
  idea_id uuid NOT NULL REFERENCES ideas ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (idea_id, user_id)
);

GRANT SELECT, INSERT ON ideas TO {{APP_ROLE}};
GRANT UPDATE (text, status, published_at) ON ideas TO {{APP_ROLE}};
GRANT SELECT, INSERT, DELETE ON idea_votes TO {{APP_ROLE}};
ALTER TABLE ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE idea_votes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS ideas_read ON ideas;
CREATE POLICY ideas_read ON ideas FOR SELECT
  USING (status IN ('publicada', 'planejada', 'feita') OR author_id = app.current_user_id() OR app.is_admin());
DROP POLICY IF EXISTS ideas_insert ON ideas;
CREATE POLICY ideas_insert ON ideas FOR INSERT
  WITH CHECK (author_id = app.current_user_id() AND status = 'nova'
    AND EXISTS (SELECT 1 FROM users u WHERE u.id = app.current_user_id() AND u.age_group <> 'ate12' AND u.banned_at IS NULL));
DROP POLICY IF EXISTS ideas_admin ON ideas;
CREATE POLICY ideas_admin ON ideas FOR UPDATE USING (app.is_admin()) WITH CHECK (app.is_admin());

DROP POLICY IF EXISTS idea_votes_own ON idea_votes;
CREATE POLICY idea_votes_own ON idea_votes USING (user_id = app.current_user_id())
  WITH CHECK (user_id = app.current_user_id()
    AND EXISTS (SELECT 1 FROM ideas i WHERE i.id = idea_id AND i.status IN ('publicada', 'planejada')));
-- A equipe vê todos os votos (para ordenar a moderação), mas não mexe neles.
DROP POLICY IF EXISTS idea_votes_admin_read ON idea_votes;
CREATE POLICY idea_votes_admin_read ON idea_votes FOR SELECT USING (app.is_admin());

-- Mural: ideias publicadas com o total de votos (cada pessoa só enxerga o próprio voto na tabela).
CREATE OR REPLACE FUNCTION app.idea_board() RETURNS TABLE (id uuid, text text, status text, votes int, voted boolean, mine boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, app AS $$
  SELECT i.id, i.text, i.status,
    (SELECT count(*)::int FROM idea_votes v WHERE v.idea_id = i.id),
    EXISTS (SELECT 1 FROM idea_votes v WHERE v.idea_id = i.id AND v.user_id = app.current_user_id()),
    i.author_id IS NOT DISTINCT FROM app.current_user_id()
  FROM ideas i
  WHERE i.status IN ('publicada', 'planejada', 'feita') AND app.current_user_id() IS NOT NULL
  ORDER BY (i.status = 'feita'), 4 DESC, i.published_at DESC
  LIMIT 100
$$;
REVOKE ALL ON FUNCTION app.idea_board() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.idea_board() TO {{APP_ROLE}};

-- E-mails de acompanhamento: boas-vindas, dicas nos primeiros 14 dias e um "sentimos sua falta" para quem
-- sumiu há uma semana. Só para maiores de 18, e dá para desligar (em Ajustes ou pelo link do próprio e-mail).
CREATE TABLE IF NOT EXISTS mail_prefs (
  user_id uuid PRIMARY KEY REFERENCES users ON DELETE CASCADE,
  off boolean NOT NULL DEFAULT false,
  token uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE
);
CREATE TABLE IF NOT EXISTS mail_log (
  user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  kind text NOT NULL,
  sent_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, kind)
);
GRANT SELECT, INSERT, UPDATE (off) ON mail_prefs TO {{APP_ROLE}};
ALTER TABLE mail_prefs ENABLE ROW LEVEL SECURITY;
ALTER TABLE mail_log ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS mail_prefs_own ON mail_prefs;
CREATE POLICY mail_prefs_own ON mail_prefs USING (user_id = app.current_user_id()) WITH CHECK (user_id = app.current_user_id());

-- Quem pode receber agora: no começo da jornada (conta criada a partir de p_since, até 15 dias) ou sumido
-- entre 7 e 30 dias. O que mandar é decidido no servidor (lib/lifecycle.ts).
CREATE OR REPLACE FUNCTION app.mail_candidates(p_since timestamptz, p_limit int) RETURNS TABLE (
  user_id uuid, email text, name text, pet text, token uuid, created_at timestamptz, last_seen_at timestamptz, sent jsonb
)
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, app AS $$
#variable_conflict use_column
BEGIN
  INSERT INTO mail_prefs (user_id)
    SELECT u.id FROM users u WHERE u.age_group = '18mais' AND u.banned_at IS NULL
      AND (u.created_at >= p_since OR u.last_seen_at < now() - interval '7 days')
  ON CONFLICT DO NOTHING;
  RETURN QUERY
  SELECT u.id, u.email, u.name, coalesce(nullif(pr.pet ->> 'name', ''), 'Lumbi'), mp.token, u.created_at, u.last_seen_at,
    coalesce((SELECT jsonb_object_agg(l.kind, l.sent_at) FROM mail_log l WHERE l.user_id = u.id), '{}'::jsonb)
  FROM users u
  JOIN mail_prefs mp ON mp.user_id = u.id AND NOT mp.off
  LEFT JOIN profiles pr ON pr.user_id = u.id
  WHERE u.age_group = '18mais' AND u.banned_at IS NULL
    AND ((u.created_at >= p_since AND u.created_at > now() - interval '15 days')
      OR u.last_seen_at BETWEEN now() - interval '30 days' AND now() - interval '7 days')
    AND NOT EXISTS (SELECT 1 FROM mail_log l WHERE l.user_id = u.id AND l.sent_at > now() - interval '20 hours')
  ORDER BY u.created_at
  LIMIT p_limit;
END;
$$;

CREATE OR REPLACE FUNCTION app.mail_mark(p_user uuid, p_kind text) RETURNS void
LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = public, app AS $$
  INSERT INTO mail_log (user_id, kind) VALUES (p_user, p_kind)
  ON CONFLICT (user_id, kind) DO UPDATE SET sent_at = now()
$$;

-- Link "não quero mais receber" do e-mail (sem login).
CREATE OR REPLACE FUNCTION app.mail_unsubscribe(p_token uuid) RETURNS boolean
LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = public, app AS $$
  WITH x AS (UPDATE mail_prefs SET off = true WHERE token = p_token RETURNING 1) SELECT EXISTS (SELECT 1 FROM x)
$$;
CREATE OR REPLACE FUNCTION app.mail_token_valid(p_token uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, app AS $$
  SELECT EXISTS (SELECT 1 FROM mail_prefs WHERE token = p_token)
$$;

REVOKE ALL ON FUNCTION app.mail_candidates(timestamptz, int), app.mail_mark(uuid, text), app.mail_unsubscribe(uuid), app.mail_token_valid(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.mail_candidates(timestamptz, int), app.mail_mark(uuid, text), app.mail_unsubscribe(uuid), app.mail_token_valid(uuid) TO {{APP_ROLE}};

-- Lista de espera (ex.: "me avise quando chegar no iPhone"), pelo site. Só a equipe lê.
CREATE TABLE IF NOT EXISTS waitlist (
  email text NOT NULL CHECK (email = lower(email) AND position('@' in email) > 1 AND length(email) <= 254),
  platform text NOT NULL CHECK (platform IN ('iphone')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, platform)
);
ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION app.waitlist_join(p_email text, p_platform text) RETURNS void
LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = public, app AS $$
  INSERT INTO waitlist (email, platform) VALUES (lower(trim(p_email)), p_platform) ON CONFLICT DO NOTHING
$$;
CREATE OR REPLACE FUNCTION app.admin_waitlist() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, app AS $$
BEGIN
  IF NOT app.is_admin() THEN RAISE EXCEPTION 'sem permissão' USING ERRCODE = '42501'; END IF;
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('email', email, 'platform', platform, 'at', to_char(created_at, 'YYYY-MM-DD')) ORDER BY created_at DESC) FROM waitlist), '[]'::jsonb);
END;
$$;
REVOKE ALL ON FUNCTION app.waitlist_join(text, text), app.admin_waitlist() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.waitlist_join(text, text), app.admin_waitlist() TO {{APP_ROLE}};
