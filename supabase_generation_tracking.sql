-- Ciclo transacional de geração e consumo de crédito.
-- Execute este arquivo no SQL Editor do projeto Supabase.

CREATE OR REPLACE FUNCTION public.start_generation_job(
  p_template_id text,
  p_category text,
  p_format text,
  p_input_metadata jsonb DEFAULT '{}'::jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  authenticated_user_id uuid := (SELECT auth.uid());
  target_organization_id uuid;
  target_brand_id uuid;
  target_job_id uuid;
BEGIN
  IF authenticated_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;

  SELECT pa.organization_id
  INTO target_organization_id
  FROM public.product_access AS pa
  INNER JOIN public.organization_members AS om
    ON om.organization_id = pa.organization_id
   AND om.user_id = authenticated_user_id
  WHERE pa.user_id = authenticated_user_id
    AND pa.product_code = 'post_generator'
    AND pa.status = 'active'::public.product_access_status
    AND (pa.expires_at IS NULL OR pa.expires_at > now())
  LIMIT 1;

  IF target_organization_id IS NULL THEN
    RAISE EXCEPTION 'Acesso ao gerador não encontrado ou inativo';
  END IF;

  SELECT b.id
  INTO target_brand_id
  FROM public.brands AS b
  WHERE b.organization_id = target_organization_id
  ORDER BY b.created_at
  LIMIT 1;

  INSERT INTO public.generation_jobs (
    organization_id,
    user_id,
    brand_id,
    product_code,
    template_id,
    category,
    format,
    status,
    credits_charged,
    input_metadata,
    output_metadata,
    created_at,
    started_at
  )
  VALUES (
    target_organization_id,
    authenticated_user_id,
    target_brand_id,
    'post_generator',
    nullif(btrim(p_template_id), ''),
    nullif(btrim(p_category), ''),
    nullif(btrim(p_format), ''),
    'processing'::public.generation_status,
    0,
    COALESCE(p_input_metadata, '{}'::jsonb),
    '{}'::jsonb,
    now(),
    now()
  )
  RETURNING id INTO target_job_id;

  INSERT INTO public.generation_events (
    generation_job_id,
    event_type,
    message,
    metadata,
    created_at
  )
  VALUES (
    target_job_id,
    'processing_started',
    'Geração iniciada',
    '{}'::jsonb,
    now()
  );

  RETURN target_job_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.complete_generation_job(
  p_generation_job_id uuid,
  p_output_metadata jsonb DEFAULT '{}'::jsonb
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  authenticated_user_id uuid := (SELECT auth.uid());
  target_organization_id uuid;
  target_account_id uuid;
  current_balance integer;
  remaining_balance integer;
  ledger_entry_id uuid := gen_random_uuid();
BEGIN
  IF authenticated_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;

  SELECT gj.organization_id
  INTO target_organization_id
  FROM public.generation_jobs AS gj
  WHERE gj.id = p_generation_job_id
    AND gj.user_id = authenticated_user_id
    AND gj.product_code = 'post_generator'
    AND gj.status = 'processing'::public.generation_status
  FOR UPDATE;

  IF target_organization_id IS NULL THEN
    RAISE EXCEPTION 'Geração não encontrada, já concluída ou pertencente a outro usuário';
  END IF;

  SELECT ca.id, ca.balance
  INTO target_account_id, current_balance
  FROM public.credit_accounts AS ca
  INNER JOIN public.product_access AS pa
    ON pa.organization_id = ca.organization_id
   AND pa.user_id = authenticated_user_id
   AND pa.product_code = ca.product_code
  WHERE ca.organization_id = target_organization_id
    AND ca.product_code = 'post_generator'
    AND pa.status = 'active'::public.product_access_status
    AND (pa.expires_at IS NULL OR pa.expires_at > now())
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
    reference_id,
    idempotency_key,
    metadata,
    created_by,
    created_at
  )
  VALUES (
    ledger_entry_id,
    target_account_id,
    -1,
    remaining_balance,
    'generation'::public.credit_operation,
    p_generation_job_id,
    'generation:' || p_generation_job_id::text,
    jsonb_build_object('generation_job_id', p_generation_job_id),
    authenticated_user_id,
    now()
  );

  UPDATE public.generation_jobs
  SET status = 'completed'::public.generation_status,
      credits_charged = 1,
      output_metadata = COALESCE(p_output_metadata, '{}'::jsonb),
      completed_at = now()
  WHERE id = p_generation_job_id;

  INSERT INTO public.generation_events (
    generation_job_id,
    event_type,
    message,
    metadata,
    created_at
  )
  VALUES (
    p_generation_job_id,
    'completed',
    'Geração concluída e crédito consumido',
    jsonb_build_object('credits_charged', 1, 'balance_after', remaining_balance),
    now()
  );

  RETURN remaining_balance;
END;
$$;

CREATE OR REPLACE FUNCTION public.fail_generation_job(
  p_generation_job_id uuid,
  p_error_message text,
  p_error_metadata jsonb DEFAULT '{}'::jsonb
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  authenticated_user_id uuid := (SELECT auth.uid());
  updated_job_id uuid;
BEGIN
  IF authenticated_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;

  UPDATE public.generation_jobs
  SET status = 'failed'::public.generation_status,
      failed_at = now(),
      output_metadata = COALESCE(p_error_metadata, '{}'::jsonb)
  WHERE id = p_generation_job_id
    AND user_id = authenticated_user_id
    AND status = 'processing'::public.generation_status
  RETURNING id INTO updated_job_id;

  IF updated_job_id IS NULL THEN
    RETURN false;
  END IF;

  INSERT INTO public.generation_events (
    generation_job_id,
    event_type,
    message,
    metadata,
    created_at
  )
  VALUES (
    p_generation_job_id,
    'failed',
    left(COALESCE(p_error_message, 'Falha não informada'), 1000),
    COALESCE(p_error_metadata, '{}'::jsonb),
    now()
  );

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.start_generation_job(text, text, text, jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.start_generation_job(text, text, text, jsonb) FROM anon;
GRANT EXECUTE ON FUNCTION public.start_generation_job(text, text, text, jsonb) TO authenticated;

REVOKE ALL ON FUNCTION public.complete_generation_job(uuid, jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.complete_generation_job(uuid, jsonb) FROM anon;
GRANT EXECUTE ON FUNCTION public.complete_generation_job(uuid, jsonb) TO authenticated;

REVOKE ALL ON FUNCTION public.fail_generation_job(uuid, text, jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.fail_generation_job(uuid, text, jsonb) FROM anon;
GRANT EXECUTE ON FUNCTION public.fail_generation_job(uuid, text, jsonb) TO authenticated;

COMMENT ON FUNCTION public.start_generation_job(text, text, text, jsonb) IS
  'Inicia uma geração autorizada e registra o primeiro evento.';
COMMENT ON FUNCTION public.complete_generation_job(uuid, jsonb) IS
  'Conclui a geração e consome um crédito atomicamente, vinculando o ledger ao job.';
COMMENT ON FUNCTION public.fail_generation_job(uuid, text, jsonb) IS
  'Marca uma geração como falha sem consumir crédito.';
