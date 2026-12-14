-- Copa dos Lumbis: liga semanal só entre amigos (segunda a domingo). O placar usa só o que o servidor já
-- sabe pelo histórico do jogo (apareceu, missões, bem-estar) e os carinhos nas visitas. Peso, calorias,
-- humor e diário nunca entram (o humor e o diário só contam como "apareceu", sem o conteúdo).
-- Quem saiu do ranking também sai da Copa. Menores de 13 nunca entram.

-- Dias que a pessoa marcou: descanso (conta patinhas) e "hoje não" (sem avisos de competição).
CREATE TABLE IF NOT EXISTS cup_flags (
  user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  day date NOT NULL,
  rest boolean NOT NULL DEFAULT false,
  quiet boolean NOT NULL DEFAULT false,
  PRIMARY KEY (user_id, day)
);
GRANT SELECT, INSERT, UPDATE ON cup_flags TO {{APP_ROLE}};
ALTER TABLE cup_flags ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS cup_flags_own ON cup_flags;
CREATE POLICY cup_flags_own ON cup_flags USING (user_id = app.current_user_id())
  WITH CHECK (user_id = app.current_user_id() AND day BETWEEN current_date - 1 AND current_date + 1);

-- Quem está na frente de quem (por semana), para avisar só quando alguém é ultrapassado.
CREATE TABLE IF NOT EXISTS cup_ahead (
  week date NOT NULL,
  a uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  b uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  PRIMARY KEY (week, a, b)
);
-- No máximo um aviso de Copa por pessoa por dia.
CREATE TABLE IF NOT EXISTS cup_notices (
  user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  day date NOT NULL,
  PRIMARY KEY (user_id, day)
);
ALTER TABLE cup_ahead ENABLE ROW LEVEL SECURITY;
ALTER TABLE cup_notices ENABLE ROW LEVEL SECURITY;

-- O que cada pessoa da Copa fez em cada dia (você e amigos que aceitam aparecer), no máximo 14 dias.
CREATE OR REPLACE FUNCTION app.cup_days(p_from date, p_to date) RETURNS TABLE (
  user_id uuid, name text, pet jsonb, day text, presenca boolean, tarefas int, mente boolean, carinho boolean, descanso boolean
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, app AS $$
  WITH people AS (
    SELECT p.user_id, p.name, p.pet FROM profiles p JOIN users u ON u.id = p.user_id
    WHERE p.ranked AND u.age_group <> 'ate12' AND u.banned_at IS NULL
      AND (p.user_id = app.current_user_id() OR app.are_friends(app.current_user_id(), p.user_id))
      AND app.current_user_id() IS NOT NULL
      AND p_to >= p_from AND p_to - p_from <= 13
      -- Quem saiu do ranking não vê a Copa dos outros.
      AND EXISTS (SELECT 1 FROM profiles me JOIN users mu ON mu.id = me.user_id
                  WHERE me.user_id = app.current_user_id() AND me.ranked AND mu.age_group <> 'ate12')
    ORDER BY (p.user_id = app.current_user_id()) DESC, p.updated_at DESC
    LIMIT 30
  ), days AS (
    SELECT d::date AS day FROM generate_series(p_from, p_to, interval '1 day') AS d
  ), grid AS (
    SELECT pe.user_id, pe.name, pe.pet, ds.day FROM people pe CROSS JOIN days ds
  )
  SELECT g.user_id, g.name, g.pet, to_char(g.day, 'YYYY-MM-DD'),
    EXISTS (SELECT 1 FROM game_ledger l WHERE l.user_id = g.user_id AND l.day = g.day AND l.active AND l.ref NOT LIKE 'copa:%'),
    (SELECT count(*)::int FROM game_ledger l WHERE l.user_id = g.user_id AND l.day = g.day AND l.active AND l.ref LIKE 'tarefa:%'),
    EXISTS (SELECT 1 FROM game_ledger l WHERE l.user_id = g.user_id AND l.day = g.day AND l.active
            AND (l.ref LIKE 'bemestar:%' OR l.ref LIKE 'diario:%' OR l.ref LIKE 'pote:%')),
    EXISTS (SELECT 1 FROM visits v WHERE v.visitor = g.user_id AND v.day = g.day),
    coalesce((SELECT f.rest FROM cup_flags f WHERE f.user_id = g.user_id AND f.day = g.day), false)
  FROM grid g;
$$;
REVOKE ALL ON FUNCTION app.cup_days(date, date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.cup_days(date, date) TO {{APP_ROLE}};

-- Guarda quem está na frente entre você e um amigo nesta semana. Devolve true quando você acabou de
-- passar o amigo (e ele pode receber um aviso hoje: não pediu silêncio e ainda não recebeu nenhum).
CREATE OR REPLACE FUNCTION app.cup_pass(p_other uuid, p_week date, p_me_ahead boolean, p_day date) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, app AS $$
DECLARE
  me uuid := app.current_user_id();
  was_behind boolean;
BEGIN
  IF me IS NULL OR me = p_other OR NOT app.are_friends(me, p_other) THEN RETURN false; END IF;
  IF p_week < current_date - 13 OR p_week > current_date + 1 THEN RETURN false; END IF;
  IF p_me_ahead THEN
    DELETE FROM cup_ahead WHERE week = p_week AND a = p_other AND b = me;
    was_behind := FOUND;
    INSERT INTO cup_ahead (week, a, b) VALUES (p_week, me, p_other) ON CONFLICT DO NOTHING;
  ELSE
    DELETE FROM cup_ahead WHERE week = p_week AND a = me AND b = p_other;
    INSERT INTO cup_ahead (week, a, b) VALUES (p_week, p_other, me) ON CONFLICT DO NOTHING;
    RETURN false;
  END IF;
  IF NOT was_behind THEN RETURN false; END IF;
  IF EXISTS (SELECT 1 FROM cup_flags f WHERE f.user_id = p_other AND f.day BETWEEN p_day - 1 AND p_day + 1 AND f.quiet) THEN RETURN false; END IF;
  INSERT INTO cup_notices (user_id, day) VALUES (p_other, p_day) ON CONFLICT DO NOTHING;
  RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION app.cup_pass(uuid, date, boolean, date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.cup_pass(uuid, date, boolean, date) TO {{APP_ROLE}};
