-- Cria todo o contexto inicial do gerador em uma única transação.
-- Execute este arquivo no SQL Editor do projeto Supabase.

CREATE OR REPLACE FUNCTION public.initialize_post_generator_onboarding(
  p_brand_name text,
  p_phone text,
  p_instagram_handle text,
  p_logo_path text,
  p_primary_color text,
  p_secondary_color text,
  p_niche text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  authenticated_user_id uuid := (SELECT auth.uid());
  authenticated_user_name text;
  target_organization_id uuid;
  target_brand_id uuid;
  target_account_id uuid;
  target_access_status public.product_access_status;
  initial_credit_balance constant integer := 30;
BEGIN
  IF authenticated_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;

  IF nullif(btrim(p_phone), '') IS NULL THEN
    RAISE EXCEPTION 'Telefone é obrigatório';
  END IF;

  IF nullif(btrim(p_instagram_handle), '') IS NULL THEN
    RAISE EXCEPTION 'Instagram é obrigatório';
  END IF;

  IF nullif(btrim(p_logo_path), '') IS NULL THEN
    RAISE EXCEPTION 'Logo é obrigatória';
  END IF;

  SELECT nullif(btrim(u.raw_user_meta_data ->> 'full_name'), '')
    INTO authenticated_user_name
  FROM auth.users AS u
  WHERE u.id = authenticated_user_id;

  INSERT INTO public.user_profiles (
    user_id,
    full_name,
    phone,
    created_at,
    updated_at
  )
  VALUES (
    authenticated_user_id,
    authenticated_user_name,
    btrim(p_phone),
    now(),
    now()
  )
  ON CONFLICT (user_id) DO UPDATE
  SET full_name = COALESCE(EXCLUDED.full_name, public.user_profiles.full_name),
      phone = EXCLUDED.phone,
      updated_at = now();

  -- Reutiliza a organização principal quando o onboarding for executado novamente.
  SELECT om.organization_id
    INTO target_organization_id
  FROM public.organization_members AS om
  WHERE om.user_id = authenticated_user_id
    AND om.role = 'owner'::public.organization_role
  ORDER BY om.created_at
  LIMIT 1;

  IF target_organization_id IS NULL THEN
    INSERT INTO public.organizations (name, created_at, updated_at)
    VALUES (
      COALESCE(
        nullif(btrim(p_brand_name), ''),
        authenticated_user_name,
        btrim(p_instagram_handle),
        'Minha organização'
      ),
      now(),
      now()
    )
    RETURNING id INTO target_organization_id;

    INSERT INTO public.organization_members (
      organization_id,
      user_id,
      role,
      created_at
    )
    VALUES (
      target_organization_id,
      authenticated_user_id,
      'owner'::public.organization_role,
      now()
    );
  END IF;

  SELECT b.id
    INTO target_brand_id
  FROM public.brands AS b
  WHERE b.organization_id = target_organization_id
  ORDER BY b.created_at
  LIMIT 1;

  IF target_brand_id IS NULL THEN
    INSERT INTO public.brands (
      organization_id,
      name,
      niche,
      instagram_handle,
      contact_number,
      logo_path,
      primary_color,
      secondary_color,
      created_at,
      updated_at
    )
    VALUES (
      target_organization_id,
      COALESCE(nullif(btrim(p_brand_name), ''), btrim(p_instagram_handle)),
      nullif(btrim(p_niche), ''),
      btrim(p_instagram_handle),
      btrim(p_phone),
      btrim(p_logo_path),
      nullif(btrim(p_primary_color), ''),
      nullif(btrim(p_secondary_color), ''),
      now(),
      now()
    )
    RETURNING id INTO target_brand_id;
  ELSE
    UPDATE public.brands
    SET name = COALESCE(nullif(btrim(p_brand_name), ''), name),
        niche = nullif(btrim(p_niche), ''),
        instagram_handle = btrim(p_instagram_handle),
        contact_number = btrim(p_phone),
        logo_path = btrim(p_logo_path),
        primary_color = nullif(btrim(p_primary_color), ''),
        secondary_color = nullif(btrim(p_secondary_color), ''),
        updated_at = now()
    WHERE id = target_brand_id;
  END IF;

  INSERT INTO public.product_access (
    user_id,
    organization_id,
    product_code,
    status,
    created_at,
    updated_at
  )
  VALUES (
    authenticated_user_id,
    target_organization_id,
    'post_generator',
    'pending'::public.product_access_status,
    now(),
    now()
  )
  ON CONFLICT (user_id, product_code) DO UPDATE
  SET organization_id = EXCLUDED.organization_id,
      updated_at = now()
  RETURNING status INTO target_access_status;

  INSERT INTO public.credit_accounts (
    organization_id,
    product_code,
    balance,
    created_at,
    updated_at
  )
  VALUES (
    target_organization_id,
    'post_generator',
    initial_credit_balance,
    now(),
    now()
  )
  ON CONFLICT (organization_id, product_code) DO NOTHING
  RETURNING id INTO target_account_id;

  IF target_account_id IS NOT NULL THEN
    INSERT INTO public.credit_ledger (
      account_id,
      amount,
      balance_after,
      operation,
      idempotency_key,
      metadata,
      created_by,
      created_at
    )
    VALUES (
      target_account_id,
      initial_credit_balance,
      initial_credit_balance,
      'initial_balance'::public.credit_operation,
      'onboarding:' || target_account_id::text,
      jsonb_build_object('source', 'initialize_post_generator_onboarding'),
      authenticated_user_id,
      now()
    );
  ELSE
    SELECT ca.id
      INTO target_account_id
    FROM public.credit_accounts AS ca
    WHERE ca.organization_id = target_organization_id
      AND ca.product_code = 'post_generator';
  END IF;

  RETURN jsonb_build_object(
    'organization_id', target_organization_id,
    'brand_id', target_brand_id,
    'access_status', target_access_status,
    'credit_balance', (
      SELECT ca.balance
      FROM public.credit_accounts AS ca
      WHERE ca.id = target_account_id
    )
  );
END;
$$;

REVOKE ALL
ON FUNCTION public.initialize_post_generator_onboarding(text, text, text, text, text, text, text)
FROM PUBLIC;

REVOKE ALL
ON FUNCTION public.initialize_post_generator_onboarding(text, text, text, text, text, text, text)
FROM anon;

GRANT EXECUTE
ON FUNCTION public.initialize_post_generator_onboarding(text, text, text, text, text, text, text)
TO authenticated;

COMMENT ON FUNCTION public.initialize_post_generator_onboarding(text, text, text, text, text, text, text) IS
  'Inicializa de forma idempotente perfil, organização, marca, acesso e créditos do gerador.';
