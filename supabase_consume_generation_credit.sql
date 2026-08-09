-- Migra o consumo de créditos de public.profiles para o novo ledger.
-- Execute este arquivo no SQL Editor do projeto Supabase.

CREATE OR REPLACE FUNCTION public.consume_generation_credit()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  authenticated_user_id uuid := (SELECT auth.uid());
  target_account_id uuid;
  current_balance integer;
  remaining_balance integer;
  ledger_entry_id uuid := gen_random_uuid();
BEGIN
  IF authenticated_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;

  -- O bloqueio impede que duas gerações consumam o mesmo saldo simultaneamente.
  SELECT ca.id, ca.balance
    INTO target_account_id, current_balance
  FROM public.credit_accounts AS ca
  INNER JOIN public.organization_members AS om
    ON om.organization_id = ca.organization_id
   AND om.user_id = authenticated_user_id
  INNER JOIN public.product_access AS pa
    ON pa.organization_id = ca.organization_id
   AND pa.user_id = authenticated_user_id
   AND pa.product_code = ca.product_code
  WHERE ca.product_code = 'post_generator'
    AND pa.status = 'active'::public.product_access_status
    AND (pa.expires_at IS NULL OR pa.expires_at > now())
  LIMIT 1
  FOR UPDATE OF ca;

  IF target_account_id IS NULL THEN
    RAISE EXCEPTION 'Conta de créditos não encontrada ou acesso ao gerador inativo';
  END IF;

  IF current_balance <= 0 THEN
    RAISE EXCEPTION 'Sem créditos disponíveis';
  END IF;

  remaining_balance := current_balance - 1;

  UPDATE public.credit_accounts
  SET balance = remaining_balance,
      updated_at = now()
  WHERE id = target_account_id;

  INSERT INTO public.credit_ledger (
    id,
    account_id,
    amount,
    balance_after,
    operation,
    idempotency_key,
    metadata,
    created_by
  )
  VALUES (
    ledger_entry_id,
    target_account_id,
    -1,
    remaining_balance,
    'generation'::public.credit_operation,
    'generation:' || ledger_entry_id::text,
    jsonb_build_object('source', 'consume_generation_credit'),
    authenticated_user_id
  );

  RETURN remaining_balance;
END;
$$;

REVOKE ALL
ON FUNCTION public.consume_generation_credit()
FROM PUBLIC;

REVOKE ALL
ON FUNCTION public.consume_generation_credit()
FROM anon;

GRANT EXECUTE
ON FUNCTION public.consume_generation_credit()
TO authenticated;

COMMENT ON FUNCTION public.consume_generation_credit() IS
  'Consome atomicamente um crédito do post_generator e registra o débito no credit_ledger.';
