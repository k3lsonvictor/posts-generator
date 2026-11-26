BEGIN;

CREATE OR REPLACE FUNCTION public.record_web_generation_image(p_generation_job_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM 1
  FROM public.generation_jobs AS job
  WHERE job.id = p_generation_job_id
    AND job.user_id = (SELECT auth.uid())
    AND job.product_code = 'post_generator'
    AND job.status = 'processing'::public.generation_status
    AND job.input_metadata ->> 'channel' = 'web'
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Geração web em processamento não encontrada' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.generation_events AS event
    WHERE event.generation_job_id = p_generation_job_id
      AND event.event_type = 'image_generated'
  ) THEN
    INSERT INTO public.generation_events (generation_job_id, event_type, metadata, created_at)
    VALUES (p_generation_job_id, 'image_generated', jsonb_build_object('channel', 'web'), now());
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.record_web_generation_image(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_web_generation_image(uuid) TO authenticated;

COMMIT;
