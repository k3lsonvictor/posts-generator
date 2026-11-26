BEGIN;

ALTER TABLE public.brands ADD COLUMN IF NOT EXISTS business_description text
  CHECK (char_length(business_description) <= 300);

GRANT UPDATE (business_description) ON public.brands TO authenticated;

COMMIT;
