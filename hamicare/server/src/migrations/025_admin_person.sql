-- Administração nova: a ficha de uma pessoa (conta, uso, jogo, assinaturas, denúncias e o que a equipe já fez).
-- Só admin. De propósito, nada do que é íntimo aparece aqui: diário, humor, peso e conversas ficam só com a pessoa.
CREATE OR REPLACE FUNCTION app.admin_user(p_user uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, app AS $$
DECLARE r jsonb;
BEGIN
  IF NOT app.is_admin() THEN RAISE EXCEPTION 'sem permissão' USING ERRCODE = '42501'; END IF;
  SELECT jsonb_build_object(
    'id', u.id, 'email', u.email, 'name', u.name, 'ageGroup', u.age_group, 'role', u.role,
    'premiumUntil', u.premium_until, 'trialUsed', u.trial_used, 'banned', u.banned_at IS NOT NULL,
    'emailVerified', u.email_verified_at IS NOT NULL, 'ref', coalesce(u.ref, 'direto'),
    'createdAt', to_char(u.created_at, 'YYYY-MM-DD'), 'lastSeen', to_char(u.last_seen_at, 'YYYY-MM-DD'),
    'code', (SELECT p.code FROM profiles p WHERE p.user_id = u.id),
    'pet', (SELECT p.pet ->> 'name' FROM profiles p WHERE p.user_id = u.id),
    'fur', (SELECT p.pet ->> 'fur' FROM profiles p WHERE p.user_id = u.id),
    'level', coalesce((SELECT w.max_level FROM game_wallet w WHERE w.user_id = u.id), 1),
    'coins', coalesce((SELECT w.coins FROM game_wallet w WHERE w.user_id = u.id), 0),
    'items', (SELECT count(*) FROM game_inventory i WHERE i.user_id = u.id AND i.qty > 0),
    'days', (SELECT count(*) FROM user_days d WHERE d.user_id = u.id),
    'days30', (SELECT count(*) FROM user_days d WHERE d.user_id = u.id AND d.day > current_date - 30),
    'friends', (SELECT count(*) FROM friendships f WHERE f.status = 'aceita' AND (f.requester = u.id OR f.addressee = u.id)),
    'reports', (SELECT count(*) FROM reports x WHERE x.target_user = u.id),
    'subs', (
      SELECT coalesce(jsonb_agg(s ORDER BY s ->> 'quando' DESC), '[]'::jsonb) FROM (
        SELECT jsonb_build_object('loja', 'Google Play', 'plano', g.product_id, 'vence', to_char(g.expires_at, 'YYYY-MM-DD'),
          'ativo', NOT g.revoked AND g.expires_at > now(), 'teste', g.test, 'quando', to_char(g.updated_at, 'YYYY-MM-DD')) AS s
        FROM google_subs g WHERE g.user_id = u.id
        UNION ALL
        SELECT jsonb_build_object('loja', 'App Store', 'plano', a.product_id, 'vence', to_char(a.expires_at, 'YYYY-MM-DD'),
          'ativo', NOT a.revoked AND a.expires_at > now(), 'teste', a.environment <> 'Production', 'quando', to_char(a.updated_at, 'YYYY-MM-DD'))
        FROM apple_subs a WHERE a.user_id = u.id
      ) q
    ),
    'log', (
      SELECT coalesce(jsonb_agg(l), '[]'::jsonb) FROM (
        SELECT jsonb_build_object('action', m.action, 'at', (extract(epoch from m.created_at) * 1000)::bigint,
          'author', (SELECT x.name FROM users x WHERE x.id = m.actor)) AS l
        FROM moderation_log m WHERE m.target IN (u.id::text, 'user:' || u.id::text) ORDER BY m.id DESC LIMIT 20
      ) q
    )
  ) INTO r FROM users u WHERE u.id = p_user;
  RETURN r;
END $$;

REVOKE ALL ON FUNCTION app.admin_user(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.admin_user(uuid) TO {{APP_ROLE}};

-- Quantas pessoas resgataram cada evento. A trava por linha só deixa cada um ver o próprio resgate,
-- então a contagem no painel saía sempre zero.
CREATE OR REPLACE FUNCTION app.admin_event_claims() RETURNS TABLE (event_id uuid, claims bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, app AS $$
BEGIN
  IF NOT app.is_admin() THEN RAISE EXCEPTION 'sem permissão' USING ERRCODE = '42501'; END IF;
  RETURN QUERY SELECT x.event_id, count(*) FROM event_claims x GROUP BY x.event_id;
END $$;

REVOKE ALL ON FUNCTION app.admin_event_claims() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.admin_event_claims() TO {{APP_ROLE}};
