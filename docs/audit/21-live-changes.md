# 21 — Live Integration Audit & Pending Live Changes

**Date:** 2026-11-28  
**Branch:** `fix/e2e-live-integration`  
**Target Live Site:** `https://www.wefik.world`  
**Target Supabase Project:** `zrnmeqhwtkvcrmoperhi`

---

## 1. Root Cause of Registration Failure ("Invalid API Key" + 404)

Verified via headless Chromium reproduction against `https://www.wefik.world/login` and live HTTP probes:

1. **Vercel `NEXT_PUBLIC_SUPABASE_ANON_KEY` is set to `"placeholder"` (length 11):**
   - Network trace on `https://www.wefik.world/login` showed `POST https://zrnmeqhwtkvcrmoperhi.supabase.co/functions/v1/auth-check-email` sending header `apikey: placeholder` (length 11 — note `src/lib/supabase/client.ts` fallback is 48 chars, so `"placeholder"` is coming directly from Vercel's `NEXT_PUBLIC_SUPABASE_ANON_KEY` env var).
   - `checkEmailRegistered()` in `src/lib/api-edge.ts` swallows non-2xx responses and advances to the signup step, where `supabase.auth.signUp()` sends `apikey: placeholder` to `/auth/v1/signup`, causing Supabase Auth to return `"Invalid API key"`.
2. **All 15 Supabase Edge Functions return HTTP 404 on `zrnmeqhwtkvcrmoperhi`:**
   - Probed `https://zrnmeqhwtkvcrmoperhi.supabase.co/functions/v1/<name>` for all 15 functions in `supabase/functions/`; every endpoint returned `404`.
3. **Codebase Hardening Applied (`fix/e2e-live-integration`):**
   - `src/app/(auth)/login/page.tsx`: Mapped infrastructure/config errors (`Invalid API key`, network fetch failures) in `handleSignup` to a user-safe message with a reference ID instead of exposing raw `"Invalid API key"`.
   - `src/lib/api-edge.ts`: Added `safeParseJson()` and status logging so 404/502 non-JSON responses do not throw `SyntaxError`.
   - `scripts/verify-integrations.mjs`: Added offline & live integration verifier (`npm run verify:integrations -- --offline` wired into `.github/workflows/ci.yml`).

---

## 2. Account / Access Blockers Preventing Automated Live Apply

Live deployment and E2E verification against `zrnmeqhwtkvcrmoperhi` and `wefik-world` on Vercel are currently blocked by account mismatches on the connected tools:

| Integration | Connected Account / Scope | Expected Target | Status |
|---|---|---|---|
| **Supabase MCP** | Org `wefik` (`fbohcinfqbrlsrsrgppx`) → only project `ynfmvdukocjnxcgrmnfh` ("wefik website", 6 tables, 0 functions) | Project `zrnmeqhwtkvcrmoperhi` | ❌ Wrong project/account |
| **Supabase CLI** | Not authenticated (`AccessTokenRequiredError`) | `zrnmeqhwtkvcrmoperhi` | ❌ No `SUPABASE_ACCESS_TOKEN` |
| **Vercel CLI** | `kuracodeofficial-3716` (`kuracode-web`, `kuracode-api`, `web`, `api`) | `wefik-world` Vercel project | ❌ Wrong Vercel account/team |
| **GitHub CLI (`gh`)** | Not installed | `WEFIK-INTERNATIONAL/wefik-world` | ❌ Not installed |

---

## 3. Live Changes Applied So Far

_None — blocked on access to `zrnmeqhwtkvcrmoperhi` and the `wefik-world` Vercel project._

## 4. Pending Live Changes (Once Correct Credentials Are Connected)

1. Set real `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_APP_URL=https://www.wefik.world`, and payment/email/Redis env vars in the `wefik-world` Vercel project.
2. Deploy all 15 Edge Functions to `zrnmeqhwtkvcrmoperhi` (`supabase functions deploy --project-ref zrnmeqhwtkvcrmoperhi`) and set the 14 referenced `Deno.env` secrets via `supabase secrets set`.
3. Apply pending migrations / seed real products (`Site Checkup`, `KuraCode Extension`; `weclip` remains omitted until source/artifact is provided) and clean up demo products.
4. Run `node scripts/verify-integrations.mjs --live` and execute the full E2E user journey.
