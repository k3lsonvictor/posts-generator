-- Policies necessárias para a leitura do contexto do gerador.
-- Execute este arquivo no SQL Editor do projeto Supabase.

BEGIN;

ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_accounts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "organization_members_select_own" ON public.organization_members;
CREATE POLICY "organization_members_select_own"
ON public.organization_members
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "product_access_select_own" ON public.product_access;
CREATE POLICY "product_access_select_own"
ON public.product_access
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "brands_select_member" ON public.brands;
CREATE POLICY "brands_select_member"
ON public.brands
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.organization_members AS om
    WHERE om.organization_id = brands.organization_id
      AND om.user_id = (SELECT auth.uid())
  )
);

DROP POLICY IF EXISTS "brands_update_admin" ON public.brands;
CREATE POLICY "brands_update_admin"
ON public.brands
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.organization_members AS om
    WHERE om.organization_id = brands.organization_id
      AND om.user_id = (SELECT auth.uid())
      AND om.role IN (
        'owner'::public.organization_role,
        'admin'::public.organization_role
      )
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.organization_members AS om
    WHERE om.organization_id = brands.organization_id
      AND om.user_id = (SELECT auth.uid())
      AND om.role IN (
        'owner'::public.organization_role,
        'admin'::public.organization_role
      )
  )
);

DROP POLICY IF EXISTS "credit_accounts_select_member" ON public.credit_accounts;
CREATE POLICY "credit_accounts_select_member"
ON public.credit_accounts
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.organization_members AS om
    WHERE om.organization_id = credit_accounts.organization_id
      AND om.user_id = (SELECT auth.uid())
  )
);

-- A RLS limita as linhas; estes privilégios limitam as operações e colunas.
GRANT SELECT ON public.organization_members TO authenticated;
GRANT SELECT ON public.product_access TO authenticated;
GRANT SELECT ON public.brands TO authenticated;
GRANT SELECT ON public.credit_accounts TO authenticated;

REVOKE UPDATE ON public.brands FROM authenticated;
GRANT UPDATE (
  name,
  niche,
  instagram_handle,
  contact_number,
  logo_path,
  primary_color,
  secondary_color,
  updated_at
)
ON public.brands
TO authenticated;

COMMIT;
