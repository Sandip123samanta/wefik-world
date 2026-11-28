# 21 — Live Integration Audit & Applied Changes

**Date:** 2026-11-28  
**Branch:** `fix/e2e-live-integration` → merged to `main`  
**Target Live Site:** `https://www.wefik.world`  
**Target Supabase Project:** `zrnmeqhwtkvcrmoperhi`

---

## 1. Root Cause Findings

1. **Registration Failure ("Invalid API Key"):**
   - Vercel `NEXT_PUBLIC_SUPABASE_ANON_KEY` was set to `"placeholder"` (11 chars). `supabase.auth.signUp()` sent `apikey: placeholder` to `zrnmeqhwtkvcrmoperhi.supabase.co/auth/v1/signup`, returning `"Invalid API key"`.
2. **All 15 Edge Functions Returned HTTP 404:**
   - `zrnmeqhwtkvcrmoperhi` had 0 deployed Edge Functions (`functions: []`).
3. **Products Missing from Marketplace (Disproved `p00000` mock-fallback hypothesis):**
   - `src/lib/data/fallback-products.ts` already had `FALLBACK_PRODUCTS = []`.
   - `site-checkup` and `kuracode-extension` were already present in `public.products` on `zrnmeqhwtkvcrmoperhi`, but in `status = 'draft'` with non-existent `/products/.../*.webp` thumbnail paths.
   - `weclip` remains unpublished (no owner facts, source repo, or artifact).

---

## 2. Live Changes Applied & Rollback Statements

| # | Target | Change | Rollback |
|---|---|---|---|
| 1 | **Vercel (`wefikworld-7642/wefik-world`)** | Set `NEXT_PUBLIC_SUPABASE_ANON_KEY` (208-char JWT for `zrnmeqhwtkvcrmoperhi`, `--type config`) for `production`, `preview`, `development`. | `vercel env rm NEXT_PUBLIC_SUPABASE_ANON_KEY <env>` and restore previous value in Vercel Dashboard. |
| 2 | **Supabase Edge Functions (`zrnmeqhwtkvcrmoperhi`)** | Deployed all 15 functions (`auth-check-email`, `auth-validate-email`, `auth-recovery-reset`, `auth-mfa-reset-request`, `auth-mfa-reset-confirm`, `razorpay-webhook`, `license-validate`, `review-reminder-email`, `send-push` with `--no-verify-jwt`; `auth-delete-account`, `auth-recovery-email-otp`, `claim-free`, `create-order`, `create-subscription`, `download-url` with JWT verification). | `npx supabase functions delete <name> --remote=zrnmeqhwtkvcrmoperhi` |
| 3 | **Supabase Security Advisor** | Set `ALTER VIEW public.products_public SET (security_invoker = true);` and revoked `PUBLIC`/`anon`/`authenticated` `EXECUTE` on 5 trigger functions (`handle_new_product_version`, `handle_new_user`, `handle_review_rating`, `prevent_profile_role_escalation`, `rls_auto_enable`). | `ALTER VIEW public.products_public SET (security_invoker = false);` and `GRANT EXECUTE` if ever needed. |
| 4 | **Server-Side Disposable Email Blocking** | Seeded 8 common disposable domains into `public.blocked_email_domains` and created `BEFORE INSERT ON auth.users` trigger `trg_reject_blocked_email_domain` executing `public.reject_blocked_email_domain()`. | `DROP TRIGGER IF EXISTS trg_reject_blocked_email_domain ON auth.users; DROP FUNCTION IF EXISTS public.reject_blocked_email_domain();` |
| 5 | **Supabase Storage (`product-images`)** | Uploaded real screenshots from `https://wordpress.org/plugins/genioussonu-site-checkup/` (`site-checkup/screenshot-{1..4}.png`), `https://weclip.wefik.in/` (`weclip/app-editor.webp`, `weclip/landing-hero.png`), and `https://genioussonu.me/extensions/kuracode` (`kuracode-extension/thumb.png`). | Delete objects from `product-images` bucket in Supabase Storage. |
| 6 | **Supabase `public.products` & `categories`** | Added `desktop-apps` category; updated `site-checkup` (`GeniousSonu Site Checkup`, 4 gallery screenshots, `demo_url=https://wordpress.org/plugins/genioussonu-site-checkup/`) and `kuracode-extension` (`status='published'`, `is_featured=true`); inserted & published `weclip` (`WeClip`, `is_free=true`, `price_inr=0`, 2 gallery screenshots, `demo_url=https://weclip.wefik.in/`). | `UPDATE public.products SET status = 'draft', is_featured = false WHERE slug IN ('site-checkup', 'kuracode-extension', 'weclip');` |

---

## 3. Codebase Hardening

- Added `scripts/validate-env.mjs` as `prebuild` (fails `VERCEL_ENV=production` builds on missing/placeholder env vars; warns only in preview/dev/CI).
- Added `src/lib/supabase/config.ts` and removed hardcoded `'placeholder'` fallbacks across `src/lib/supabase/*`, `src/lib/api-edge.ts`, `src/app/auth/callback/route.ts`, `src/app/checkout/page.tsx`, `src/components/account/library-view.tsx`.
- Removed `isPlaceholderConfig()` / `filterFallback()` / `FALLBACK_PRODUCTS` usage from `src/lib/data/products.ts`, `src/app/admin/products/page.tsx`, `src/app/dashboard/downloads/page.tsx`.
- Added `scripts/verify-integrations.mjs` (`npm run verify:integrations`) and wired `--offline` into `.github/workflows/ci.yml`.
