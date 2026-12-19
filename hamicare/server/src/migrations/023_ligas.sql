-- Ligas do Lumbi: competição semanal por XP (substitui a Copa e a Turma na tela, que ficam sem uso).
-- Toda segunda começa uma liga. Quem ganha XP na semana entra num grupo de até 30 pessoas da mesma divisão
-- e da mesma faixa de idade (13 a 17 só com 13 a 17; menores de 13 nunca entram). No fim da semana os 7
-- primeiros sobem e os 5 últimos descem (grupos com 10 ou mais). A divisão nova é calculada na primeira
-- vez que a pessoa aparece na semana seguinte. Só XP conta: nunca peso, humor ou diário.
-- Regras repetidas em web/src/shared/liga.ts: mude nos dois lugares.

CREATE TABLE IF NOT EXISTS league_entries (
  week date NOT NULL,
  user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  tier smallint NOT NULL CHECK (tier BETWEEN 0 AND 6),
  bracket text NOT NULL CHECK (bracket IN ('jovem', 'adulto')),
  cohort int NOT NULL,
  PRIMARY KEY (week, user_id)
);
CREATE INDEX IF NOT EXISTS league_entries_group ON league_entries (week, tier, bracket, cohort);
CREATE INDEX IF NOT EXISTS league_entries_user ON league_entries (user_id, week DESC);
GRANT SELECT ON league_entries TO {{APP_ROLE}};
ALTER TABLE league_entries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS league_entries_own ON league_entries;
CREATE POLICY league_entries_own ON league_entries FOR SELECT USING (user_id = app.current_user_id());

-- XP de uma pessoa numa semana (segunda p_week até domingo).
CREATE OR REPLACE FUNCTION app.league_xp(p_user uuid, p_week date) RETURNS int
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, app AS $$
  SELECT coalesce(sum(l.xp), 0)::int FROM game_ledger l
  WHERE l.user_id = p_user AND l.active AND l.xp > 0
    AND coalesce(l.day, (l.created_at AT TIME ZONE 'America/Sao_Paulo')::date) BETWEEN p_week AND p_week + 6;
$$;
REVOKE ALL ON FUNCTION app.league_xp(uuid, date) FROM PUBLIC;

-- Faixa de quem está logado, ou null se não pode competir (sem perfil, fora do ranking, menor de 13, banido).
CREATE OR REPLACE FUNCTION app.league_bracket() RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, app AS $$
  SELECT CASE WHEN u.age_group = '18mais' THEN 'adulto' ELSE 'jovem' END
  FROM users u JOIN profiles p ON p.user_id = u.id
  WHERE u.id = app.current_user_id() AND p.ranked AND u.age_group <> 'ate12' AND u.banned_at IS NULL;
$$;
REVOKE ALL ON FUNCTION app.league_bracket() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.league_bracket() TO {{APP_ROLE}};

-- Entra na liga da semana (se já ganhou XP nela) e devolve a divisão. Antes, fecha a semana anterior:
-- sobe, desce ou fica, conforme a posição final no grupo.
CREATE OR REPLACE FUNCTION app.league_join(p_week date) RETURNS smallint
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, app AS $$
DECLARE
  me uuid := app.current_user_id();
  grp text := app.league_bracket();
  t smallint := 0;
  c int;
  prev record;
  rk int;
  n int;
BEGIN
  IF me IS NULL OR grp IS NULL THEN RETURN NULL; END IF;
  IF p_week < current_date - 7 OR p_week > current_date + 1 OR extract(isodow FROM p_week) <> 1 THEN RETURN NULL; END IF;
  SELECT e.tier INTO t FROM league_entries e WHERE e.week = p_week AND e.user_id = me;
  IF FOUND THEN RETURN t; END IF;
  t := 0;
  IF app.league_xp(me, p_week) <= 0 THEN RETURN NULL; END IF;
  SELECT * INTO prev FROM league_entries e WHERE e.user_id = me AND e.week < p_week ORDER BY e.week DESC LIMIT 1;
  IF FOUND THEN
    t := prev.tier;
    IF prev.week = p_week - 7 THEN
      WITH board AS (
        SELECT e.user_id, app.league_xp(e.user_id, e.week) AS xp, coalesce(p.name, '') AS name
        FROM league_entries e LEFT JOIN profiles p ON p.user_id = e.user_id
        WHERE e.week = prev.week AND e.tier = prev.tier AND e.bracket = prev.bracket AND e.cohort = prev.cohort
      ), mine AS (SELECT xp, name FROM board WHERE user_id = me)
      SELECT count(*) FILTER (WHERE b.xp > m.xp OR (b.xp = m.xp AND (b.name < m.name OR (b.name = m.name AND b.user_id < me)))) + 1, count(*)
        INTO rk, n FROM board b, mine m;
      IF rk <= 7 AND t < 6 THEN t := t + 1;
      ELSIF t > 0 AND n >= 10 AND rk > n - 5 THEN t := t - 1;
      END IF;
    END IF;
  END IF;
  -- Um grupo por vez para não passar de 30 quando muita gente entra junto.
  PERFORM pg_advisory_xact_lock(hashtext('liga:' || p_week::text || ':' || t::text || ':' || grp));
  SELECT e.cohort INTO c FROM league_entries e WHERE e.week = p_week AND e.tier = t AND e.bracket = grp
    GROUP BY e.cohort HAVING count(*) < 30 ORDER BY e.cohort LIMIT 1;
  IF c IS NULL THEN
    SELECT coalesce(max(e.cohort), 0) + 1 INTO c FROM league_entries e WHERE e.week = p_week AND e.tier = t AND e.bracket = grp;
  END IF;
  INSERT INTO league_entries (week, user_id, tier, bracket, cohort) VALUES (p_week, me, t, grp, c);
  RETURN t;
END $$;
REVOKE ALL ON FUNCTION app.league_join(date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.league_join(date) TO {{APP_ROLE}};

-- Placar do seu grupo na semana (nome, Lumbi e XP de cada um). Vazio se você não está na liga.
CREATE OR REPLACE FUNCTION app.league_board(p_week date) RETURNS TABLE (user_id uuid, name text, pet jsonb, xp int)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, app AS $$
  SELECT e.user_id, p.name, p.pet, app.league_xp(e.user_id, p_week)
  FROM league_entries mine
  JOIN league_entries e ON e.week = mine.week AND e.tier = mine.tier AND e.bracket = mine.bracket AND e.cohort = mine.cohort
  JOIN profiles p ON p.user_id = e.user_id
  JOIN users u ON u.id = e.user_id
  WHERE mine.week = p_week AND mine.user_id = app.current_user_id() AND app.league_bracket() IS NOT NULL
    AND u.banned_at IS NULL AND (p.ranked OR e.user_id = app.current_user_id());
$$;
REVOKE ALL ON FUNCTION app.league_board(date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.league_board(date) TO {{APP_ROLE}};

-- XP da semana entre amigos (você e amigos que aceitam ranking; menores de 13 nunca), até 50 pessoas.
CREATE OR REPLACE FUNCTION app.league_friends(p_week date) RETURNS TABLE (user_id uuid, name text, pet jsonb, xp int)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, app AS $$
  SELECT p.user_id, p.name, p.pet, app.league_xp(p.user_id, p_week)
  FROM profiles p JOIN users u ON u.id = p.user_id
  WHERE app.league_bracket() IS NOT NULL AND p.ranked AND u.age_group <> 'ate12' AND u.banned_at IS NULL
    AND p_week BETWEEN current_date - 13 AND current_date + 1
    AND (p.user_id = app.current_user_id() OR app.are_friends(app.current_user_id(), p.user_id))
  ORDER BY (p.user_id = app.current_user_id()) DESC, p.updated_at DESC
  LIMIT 50;
$$;
REVOKE ALL ON FUNCTION app.league_friends(date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.league_friends(date) TO {{APP_ROLE}};
