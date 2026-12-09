-- Reembolso com revogação na Google Play: o Google devolve a assinatura como EXPIRED com o vencimento já
-- encurtado (hora da revogação). Para tirar o Plus, a comparação usa o maior vencimento já gravado da
-- assinatura (o período que tinha sido pago), não o vencimento novo.
CREATE OR REPLACE FUNCTION app.google_apply(p_token text, p_linked text, p_user uuid, p_product text, p_expires timestamptz, p_revoked boolean, p_test boolean)
RETURNS date
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, app AS $$
DECLARE
  owner uuid;
  paid_until timestamptz;
  result date;
BEGIN
  SELECT user_id INTO owner FROM google_subs WHERE purchase_token = p_token FOR UPDATE;
  IF owner IS NULL AND p_linked IS NOT NULL THEN
    SELECT user_id INTO owner FROM google_subs WHERE purchase_token = p_linked;
  END IF;
  IF owner IS NOT NULL AND p_user IS NOT NULL AND p_user <> owner THEN
    -- A mesma assinatura da Google Play não libera duas contas.
    RAISE EXCEPTION 'assinatura de outra conta' USING ERRCODE = '42501';
  END IF;
  owner := coalesce(owner, p_user);
  IF owner IS NULL THEN RETURN NULL; END IF;
  INSERT INTO google_subs (purchase_token, user_id, product_id, expires_at, revoked, test)
  VALUES (p_token, owner, p_product, p_expires, p_revoked, p_test)
  ON CONFLICT (purchase_token) DO UPDATE SET product_id = excluded.product_id,
    expires_at = CASE WHEN excluded.expires_at IS NULL OR google_subs.expires_at > excluded.expires_at THEN coalesce(google_subs.expires_at, excluded.expires_at) ELSE excluded.expires_at END,
    -- Revogada fica revogada (a conferência depois da revogação volta como EXPIRED, sem dizer que foi revogada).
    revoked = google_subs.revoked OR excluded.revoked, test = excluded.test, updated_at = now()
  RETURNING expires_at INTO paid_until;
  IF p_revoked THEN
    -- Reembolso ou revogação: tira o Plus que veio desta assinatura (não mexe em teste grátis ou Guardião mais longos).
    UPDATE users SET premium_until = current_date - 1
      WHERE id = owner AND premium_until IS NOT NULL
        AND premium_until <= (greatest(paid_until, p_expires) AT TIME ZONE 'UTC')::date
      RETURNING premium_until INTO result;
  ELSIF p_expires IS NOT NULL AND p_expires > now() THEN
    UPDATE users SET premium_until = greatest(coalesce(premium_until, current_date), (p_expires AT TIME ZONE 'UTC')::date)
      WHERE id = owner RETURNING premium_until INTO result;
  END IF;
  IF result IS NULL THEN SELECT premium_until INTO result FROM users WHERE id = owner; END IF;
  RETURN result;
END $$;
REVOKE ALL ON FUNCTION app.google_apply(text, text, uuid, text, timestamptz, boolean, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.google_apply(text, text, uuid, text, timestamptz, boolean, boolean) TO {{APP_ROLE}};

-- Dono de uma assinatura das lojas, para os avisos (sem login) pagarem o presente de diamantes quando o
-- teste grátis vira o primeiro pagamento.
CREATE OR REPLACE FUNCTION app.iap_owner(p_store text, p_id text) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, app AS $$
  SELECT CASE p_store
    WHEN 'apple' THEN (SELECT user_id FROM apple_subs WHERE original_transaction_id = p_id)
    WHEN 'google' THEN (SELECT user_id FROM google_subs WHERE purchase_token = p_id)
  END
$$;
REVOKE ALL ON FUNCTION app.iap_owner(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.iap_owner(text, text) TO {{APP_ROLE}};
