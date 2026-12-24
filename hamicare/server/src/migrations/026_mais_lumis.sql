-- Mais lumis para todo mundo: a carteira começa com 700 (era 30) e as missões, cuidados e desafios rendem mais.
ALTER TABLE game_wallet ALTER COLUMN coins SET DEFAULT 700;

-- Quem já tinha conta ganha a diferença (670), uma vez só. A linha no histórico é a trava.
WITH novos AS (
  INSERT INTO game_ledger (user_id, ref, label, coins)
  SELECT user_id, 'boas-vindas:700', 'Presente: carteira inicial maior', 670 FROM game_wallet
  ON CONFLICT (user_id, ref) DO NOTHING
  RETURNING user_id
)
UPDATE game_wallet w SET coins = w.coins + 670, updated_at = now() FROM novos n WHERE n.user_id = w.user_id;

-- Se a administração já salvou uma versão do jogo, ela manda nos números de fábrica. Então cria uma versão nova igual à última,
-- só com os lumis maiores. A anterior continua guardada em "Versões salvas".
INSERT INTO game_config (version, config)
SELECT v.version + 1,
  v.config || jsonb_build_object(
    'version', v.version + 1,
    'note', 'Mais lumis para todo mundo',
    'levelUp', '{"base": 40, "perLevel": 10}'::jsonb,
    'task', (v.config -> 'task') || '{"coins": [5, 8, 12]}'::jsonb,
    'small', jsonb_build_object(
      'cuidado', (v.config #> '{small,cuidado}') || '{"coins": 2}'::jsonb,
      'diario', (v.config #> '{small,diario}') || '{"coins": 5}'::jsonb,
      'pote', (v.config #> '{small,pote}') || '{"coins": 4}'::jsonb,
      'humor', (v.config #> '{small,humor}') || '{"coins": 3}'::jsonb,
      'bemestar', (v.config #> '{small,bemestar}') || '{"coins": 4}'::jsonb),
    'quest', jsonb_build_object(
      'dia', (v.config #> '{quest,dia}') || '{"coins": 10}'::jsonb,
      'semana', (v.config #> '{quest,semana}') || '{"coins": 50}'::jsonb,
      'mes', (v.config #> '{quest,mes}') || '{"coins": 200}'::jsonb),
    'caps', jsonb_set(v.config -> 'caps', '{day,coins}', '90'::jsonb))
FROM (SELECT version, config FROM game_config ORDER BY version DESC LIMIT 1) v;
