BEGIN;

CREATE TABLE IF NOT EXISTS public.whatsapp_generation_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid,
  message_id text,
  event_type text NOT NULL CHECK (event_type IN (
    'requested', 'image_generated', 'send_accepted', 'send_failed',
    'credit_debited', 'credit_failed', 'delivered', 'read', 'delivery_failed'
  )),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (
    (event_type IN ('delivered', 'read', 'delivery_failed') AND message_id IS NOT NULL)
    OR (event_type NOT IN ('delivered', 'read', 'delivery_failed') AND request_id IS NOT NULL)
  ),
  CHECK (event_type <> 'send_accepted' OR message_id IS NOT NULL),
  UNIQUE (request_id, event_type),
  UNIQUE (message_id, event_type)
);

ALTER TABLE public.whatsapp_generation_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.whatsapp_generation_events FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON public.whatsapp_generation_events TO service_role;

CREATE OR REPLACE VIEW public.whatsapp_generation_trace
WITH (security_invoker = true) AS
SELECT
  trace.request_id,
  trace.requested_at,
  trace.image_generated_at,
  trace.send_accepted_at,
  trace.send_failed_at,
  trace.credit_debited_at,
  trace.credit_failed_at,
  delivered.created_at AS delivered_at,
  read_status.created_at AS read_at,
  failed.created_at AS delivery_failed_at
FROM (
  SELECT
    request_id,
    max(created_at) FILTER (WHERE event_type = 'requested') AS requested_at,
    max(created_at) FILTER (WHERE event_type = 'image_generated') AS image_generated_at,
    max(created_at) FILTER (WHERE event_type = 'send_accepted') AS send_accepted_at,
    max(created_at) FILTER (WHERE event_type = 'send_failed') AS send_failed_at,
    max(created_at) FILTER (WHERE event_type = 'credit_debited') AS credit_debited_at,
    max(created_at) FILTER (WHERE event_type = 'credit_failed') AS credit_failed_at,
    max(message_id) FILTER (WHERE event_type = 'send_accepted') AS message_id
  FROM public.whatsapp_generation_events
  WHERE request_id IS NOT NULL
  GROUP BY request_id
) AS trace
LEFT JOIN public.whatsapp_generation_events AS delivered
  ON delivered.message_id = trace.message_id AND delivered.event_type = 'delivered'
LEFT JOIN public.whatsapp_generation_events AS read_status
  ON read_status.message_id = trace.message_id AND read_status.event_type = 'read'
LEFT JOIN public.whatsapp_generation_events AS failed
  ON failed.message_id = trace.message_id AND failed.event_type = 'delivery_failed';

REVOKE ALL ON public.whatsapp_generation_trace FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.whatsapp_generation_trace TO service_role;

COMMIT;
