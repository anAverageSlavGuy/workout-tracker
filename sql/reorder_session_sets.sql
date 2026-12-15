-- Riordina tutti i set di una sessione con una sola chiamata RPC.
-- Applicare questo script al database Supabase prima di usare il riordino online.
CREATE OR REPLACE FUNCTION public.reorder_session_sets(
  p_session_id uuid,
  p_updates jsonb
)
RETURNS void
LANGUAGE sql
SECURITY INVOKER
SET search_path = public
AS $$
  UPDATE public.session_sets AS ss
  SET set_number = updates.set_number
  FROM jsonb_to_recordset(p_updates) AS updates(id uuid, set_number integer)
  WHERE ss.id = updates.id
    AND ss.session_id = p_session_id;
$$;
