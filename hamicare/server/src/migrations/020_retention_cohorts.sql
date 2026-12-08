-- Retenção por turma de cadastro (lição do Finch: medir quem volta antes de gastar com divulgação).
-- Para cada semana de cadastro (últimas 10): quantas pessoas entraram e quantas abriram o app de novo no
-- dia 1, 7, 14 e 30 depois do cadastro. Só conta quem já teve tempo de chegar naquele dia. Só admin.
CREATE OR REPLACE FUNCTION app.admin_cohorts() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, app AS $$
DECLARE r jsonb;
BEGIN
  IF NOT app.is_admin() THEN RAISE EXCEPTION 'sem permissão' USING ERRCODE = '42501'; END IF;
  WITH base AS (
    SELECT u.id, u.created_at::date AS d0, date_trunc('week', u.created_at)::date AS semana
    FROM users u WHERE u.created_at >= date_trunc('week', now()) - interval '9 weeks'
  ), cell AS (
    SELECT b.semana, t.n,
      count(*) FILTER (WHERE b.d0 + t.n <= current_date) AS elegiveis,
      count(*) FILTER (WHERE b.d0 + t.n <= current_date AND EXISTS (SELECT 1 FROM user_days x WHERE x.user_id = b.id AND x.day = b.d0 + t.n)) AS voltaram
    FROM base b CROSS JOIN (VALUES (1), (7), (14), (30)) AS t(n) GROUP BY b.semana, t.n
  ), wk AS (
    SELECT semana, count(*) AS cadastros FROM base GROUP BY semana
  )
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'semana', to_char(w.semana, 'YYYY-MM-DD'),
    'cadastros', w.cadastros,
    'dias', (SELECT jsonb_object_agg('d' || c.n, jsonb_build_object('elegiveis', c.elegiveis, 'voltaram', c.voltaram)) FROM cell c WHERE c.semana = w.semana)
  ) ORDER BY w.semana DESC), '[]'::jsonb) INTO r FROM wk w;
  RETURN r;
END $$;

REVOKE ALL ON FUNCTION app.admin_cohorts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.admin_cohorts() TO {{APP_ROLE}};
