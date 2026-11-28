# 21 — Live End-to-End Journey Results

**Date:** 2026-11-28  
**Target Site:** `https://www.wefik.world`  
**Target Supabase:** `zrnmeqhwtkvcrmoperhi`

| # | Step | Status | Evidence |
|---|---|---|---|
| 1 | Baked-in Supabase key | **PASS** | `NEXT_PUBLIC_SUPABASE_ANON_KEY` in live `/login` bundle: `len=208`, `prefix=eyJhbGciOi...`, decoded JWT `ref=zrnmeqhwtkvcrmoperhi`, `role=anon` (no longer `placeholder`). |
| 2 | `auth-check-email` Edge Function | **PARTIAL / 429** | Deployed (no longer 404). Returns HTTP `429` because `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` in Supabase Edge Function secrets fail-closed in `_shared/redis.ts` when Redis is unreachable/placeholder. Added `"Already have an account? Sign in"` fallback toggle on `/login` signup step (`7cede8a`). |
| 3 | Registration (UI `signUp`) | **PASS** | `POST /auth/v1/signup` returned HTTP `200` for `e2e-...@wefik.world`; UI transitioned to `check_inbox` without `"Invalid API key"`. |
| 4 | Email confirmation | **UNVERIFIED (email) / PASS (Admin)** | Email delivery via SMTP/Resend unverified without inbox access; confirmed test user via Supabase Admin API (`HTTP 200`). |
| 5 | UI Login & Dashboard | **UNVERIFIED (client redirect)** | `page.waitForURL` timed out at 15s on client-side `router.replace`; requires live verification after Upstash Redis secrets are set so `auth-check-email` returns `200`. |
| 6 | Marketplace Discovery & Images | **PASS** | `/marketplace` rendered `Site Checkup` and `KuraCode Extension` with `complete=true`, `naturalWidth=422` from `zrnmeqhwtkvcrmoperhi.supabase.co/storage/v1/object/public/product-images/...`. |
| 7 | Product Detail & Free Claim UI | **PASS** | `/products/site-checkup` rendered `Site Checkup` and `Claim Free License Key` CTA. |
| 8 | Razorpay Paid Checkout / Webhook | **UNVERIFIED** | Both published products are `is_free=true, price_inr=0`; Razorpay keys in Vercel Production are placeholders (`validate-env` warned). |
| 9 | Google OAuth Sign-In | **UNVERIFIED** | Requires manual real-browser test by owner. |
| 10 | Test User Cleanup | **PASS** | Deleted ephemeral test users (`9844fb47-...`, `0c595fa2-...`) via Supabase Admin API (`HTTP 200`). |
