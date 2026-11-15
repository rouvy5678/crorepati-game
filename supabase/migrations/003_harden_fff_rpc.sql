-- Restrict the SECURITY DEFINER FFF RPC to the trusted server role.
ALTER FUNCTION public.submit_fff_atomic(VARCHAR, VARCHAR, JSONB)
  SET search_path = pg_catalog, public, pg_temp;
REVOKE ALL ON FUNCTION public.submit_fff_atomic(VARCHAR, VARCHAR, JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_fff_atomic(VARCHAR, VARCHAR, JSONB) TO service_role;
