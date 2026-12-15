-- Sincronizza più modifiche alle serie con una sola chiamata RPC.
-- I campi assenti in un elemento non vengono modificati; i campi null vengono azzerati.
CREATE OR REPLACE FUNCTION public.sync_session_sets(
  p_session_id uuid,
  p_updates jsonb
)
RETURNS void
LANGUAGE sql
SECURITY INVOKER
SET search_path = public
AS $$
  UPDATE public.session_sets AS ss
  SET
    set_number = CASE WHEN item.payload ? 'set_number' THEN (item.payload->>'set_number')::integer ELSE ss.set_number END,
    weight = CASE WHEN item.payload ? 'weight' THEN (item.payload->>'weight')::numeric ELSE ss.weight END,
    reps = CASE WHEN item.payload ? 'reps' THEN (item.payload->>'reps')::integer ELSE ss.reps END,
    rpe = CASE WHEN item.payload ? 'rpe' THEN (item.payload->>'rpe')::numeric ELSE ss.rpe END,
    set_type = CASE WHEN item.payload ? 'set_type' THEN item.payload->>'set_type' ELSE ss.set_type END
  FROM jsonb_array_elements(p_updates) AS item(payload)
  WHERE ss.id = (item.payload->>'id')::uuid
    AND ss.session_id = p_session_id;
$$;
