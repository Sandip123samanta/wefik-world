-- ==============================================================================
-- wefik.world — Database Migration: 007_licenses_align_type.sql
-- Fix legacy type NOT NULL constraint on licenses table & ensure idempotency
-- ==============================================================================

-- 1. If legacy column 'type' exists on public.licenses, align it with license_type:
--    a) Backfill type from license_type if type is null
--    b) Drop the NOT NULL constraint on type so new inserts using license_type don't fail
--    c) Set DEFAULT 'single' for type to prevent regression on any direct legacy queries
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'licenses' 
      AND column_name = 'type'
  ) THEN
    -- Backfill nulls if any exist
    UPDATE public.licenses 
    SET type = COALESCE(license_type, 'single') 
    WHERE type IS NULL;

    -- Drop NOT NULL constraint on legacy column
    ALTER TABLE public.licenses ALTER COLUMN type DROP NOT NULL;

    -- Set default to 'single'
    ALTER TABLE public.licenses ALTER COLUMN type SET DEFAULT 'single';
  END IF;
END $$;

-- 2. Ensure license_type is NOT NULL with default 'single'
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'licenses' 
      AND column_name = 'license_type'
  ) THEN
    UPDATE public.licenses 
    SET license_type = COALESCE(type, 'single') 
    WHERE license_type IS NULL;

    ALTER TABLE public.licenses ALTER COLUMN license_type SET NOT NULL;
    ALTER TABLE public.licenses ALTER COLUMN license_type SET DEFAULT 'single';
  END IF;
END $$;

-- 3. Idempotency index for free claims:
--    Ensure a user can only have one active free license per product
CREATE UNIQUE INDEX IF NOT EXISTS idx_licenses_unique_free_claim 
ON public.licenses (user_id, product_id) 
WHERE order_id IS NULL AND status = 'active';

-- ==============================================================================
-- VERIFICATION QUERY:
-- SELECT column_name, data_type, is_nullable, column_default
-- FROM information_schema.columns
-- WHERE table_name = 'licenses' AND column_name IN ('type', 'license_type');
--
-- ROLLBACK NOTE:
-- In case of rollback:
-- DROP INDEX IF EXISTS public.idx_licenses_unique_free_claim;
-- ALTER TABLE public.licenses ALTER COLUMN type SET NOT NULL;
-- ==============================================================================
