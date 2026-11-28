# 20 — Item-Level Delivery Verification (`fix/navigation-and-delivery`)

| ID | Item | Status | Evidence | Action Taken |
|---|---|---|---|---|
| **A1** | Razorpay webhook fails closed & replay-safe | **DONE** | `supabase/functions/razorpay-webhook/index.ts`, `tests/launch-critical-flows.test.mjs` (PASS) | Verified |
| **A2** | No hardcoded Redis credentials; `check-secrets.mjs` catches them | **DONE** | `src/lib/redis.ts`, `scripts/check-secrets.mjs` (PASS) | Verified |
| **A3** | Download rate limit & idempotency fail closed | **DONE** | `supabase/functions/download-url/index.ts`, `tests/launch-critical-flows.test.mjs` | Verified |
| **A4** | `/order-success`, `/account`, `/admin` query live columns | **DONE** | `src/types/database.ts`, `npm run typecheck` (0 errors) | Verified |
| **A5** | Reviews work end to end | **DONE** | `src/app/products/[slug]/page.tsx`, `docs/supabase-apply/02-auth-profiles-and-rls.sql` | Verified in code/SQL |
| **A6** | Shared `UNLIMITED_LICENSE_MULTIPLIER` (`2.0x`) | **DONE** | `src/lib/pricing.ts`, `supabase/functions/create-order/index.ts` | Owner decision `2.0x` vs `2.5x` pending |
| **A7** | Rate limit + HTML escape on contact, newsletter, check-pwned | **DONE** | `src/app/api/contact/route.ts`, `newsletter/route.ts`, `auth/check-pwned/route.ts` | Verified |
| **A8** | Admin ZIP upload aborts on storage failure | **DONE** | `src/components/admin/product-admin-manager.tsx`, `docs/CHANGES.md` | Verified |
| **A9** | `send-push` & `review-reminder-email` require auth | **DONE** | `supabase/functions/send-push/index.ts`, `review-reminder-email/index.ts` | Verified |
| **A10** | `npm test` runs all suites & passes | **DONE** | `package.json`, `npm test` (7/7 suites PASS) | Wired `tsx` for TS-importing tests |
| **A11** | CI runs lint, typecheck, secrets, test, build, E2E | **DONE** | `.github/workflows/ci.yml` | Verified |
| **B1** | Preloader hydration & non-blocking `pointer-events-none` | **DONE** | `src/components/preloader/unboxing-preloader.tsx`, `navigation.spec.mjs` | Fixed click interception |
| **B2** | Unboxing preloader: back-hinged lid, once/session, reduced-motion, skip | **DONE** | `src/components/preloader/unboxing-preloader.tsx` | Verified |
| **B3** | Shared motion tokens (`MOTION_DURATION`, `MOTION_EASE`) | **DONE** | `src/lib/motion.ts` | Verified |
| **B4** | Theme script via `next/script` with no warning | **DONE** | `src/app/layout.tsx` | Verified |
| **B5** | Zero hydration warnings on home, product, account | **DONE** | `tests/e2e/navigation.spec.mjs`, `tests/e2e/auth-login.spec.mjs` (0 warnings) | Verified |
| **B6** | Markdown renderer (`pre` override, no `div`/`pre` in `p`) | **DONE** | `src/components/marketplace/product-markdown-docs.tsx` | Verified |
| **C1** | Demo/fake content removed from `src/` | **DONE** | `Select-String` 0 demo-slug hits in `src/`, `fallback-products.ts` (`[]`) | Verified |
| **C2** | `docs/audit/09-fake-and-demo.md` exists | **DONE** | `docs/audit/09-fake-and-demo.md` | Verified |
| **C3** | Real products (`Site Checkup`, `KuraCode Extension`) in seed (`weclip` omitted pending source) | **PARTIAL** | `supabase/migrations/006_seed_real_products.sql`, `docs/audit/17-real-products.md` | `weclip` awaiting owner source |
| **C4** | Cleanup & seed migrations written and unapplied | **DONE** | `supabase/migrations/005_remove_demo_products.sql`, `006_seed_real_products.sql` | Unapplied |
| **C5** | Adaptive small-catalogue sections (no placeholder cards) | **DONE** | `src/components/hero/hero-lightweight.tsx`, `src/app/page.tsx` | Verified |
| **D1** | Header: logo, 4 links, active state, search, cart, account, theme, mobile menu | **DONE** | `src/components/layout/header.tsx`, `fullscreen-menu.tsx` | Fixed `FullscreenMenu` display/GSAP |
| **D2** | Hero: plain copy, 2x2 category grid, real product showcase | **DONE** | `src/components/hero/hero-lightweight.tsx` | Verified |
| **D3** | Shared `ProductCard` | **DONE** | `src/components/marketplace/product-card.tsx` | Verified |
| **D4** | Marketplace: `?q=`, simplified filters, drawer, URL state | **DONE** | `src/components/marketplace/marketplace-client-view.tsx` | Verified |
| **D5** | CSS tokens & contrast fixes (no hex literals) | **DONE** | `src/app/globals.css`, `npm run lint:theme` | Verified |
| **D6** | `docs/audit/10-content-issues.md` exists | **DONE** | `docs/audit/10-content-issues.md` | Verified |
| **E1** | `/docs/wworld` page & status model | **MISSING** | `src/app/docs/wworld/page.tsx` does not exist; `feat/wworld-docs` never built | Left unbuilt (no spec) |
| **E2** | `/install` page & preview command blocks | **MISSING** | `src/app/install/page.tsx` does not exist | Left unbuilt (no spec) |
| **E3** | Footer & command-palette `wworld` links | **MISSING** | No `/docs/wworld` or `/install` routes | Left unbuilt |
| **E4** | Internal `wworld` runbook (unrouted) | **MISSING** | Not present in `docs/` | Left unbuilt |
| **F1** | Critical-flow & E2E tests | **DONE** | `tests/launch-critical-flows.test.mjs`, `tests/e2e/launch-readiness.spec.mjs` | Verified |
| **F2** | Security headers + CSP report-only | **DONE** | `next.config.ts`, `docs/SECURITY_HEADERS.md` | Verified |
| **F3** | Axe accessibility checks | **DONE** | `tests/e2e/auth-login.spec.mjs` (8/8 PASS), `launch-readiness.spec.mjs` | Verified |
| **F4** | Lighthouse audit script & results | **DONE** | `scripts/lighthouse-audit.mjs` | Verified |
| **F5** | 404, error, and `global-error` pages | **DONE** | `src/app/not-found.tsx`, `error.tsx`, `global-error.tsx` | Verified |
| **F6** | Metadata & OG images | **DONE** | `src/app/layout.tsx` | Verified |
| **F7** | JSON-LD from real data only | **DONE** | `src/app/products/[slug]/page.tsx` | Verified |
| **F8** | Dependency audit (unused packages removed) | **DONE** | `package.json`, `docs/CHANGES.md` | Verified |
| **F9** | `/api/health` (minimal, no secret leak) | **DONE** | `src/app/api/health/route.ts` | Verified |
| **F10** | Sentry no-op guard without DSN | **DONE** | `sentry.client.config.ts`, `sentry.server.config.ts` | Verified |
| **G1** | Canonical host helper (`NEXT_PUBLIC_APP_URL`) | **DONE** | `src/lib/auth/redirects.ts`, `src/proxy.ts` | Verified (unit tests) |
| **G2** | Hardened `/auth/callback` (Redis dedupe, cookie binding, spoof-safe) | **DONE** | `src/app/auth/callback/route.ts`, `tests/auth-oauth-callback.test.ts` (10/10 PASS) | Verified |
| **G3** | Typed error mapper & `/login` error UI + Request ID | **DONE** | `src/lib/auth/error-mapper.ts`, `src/app/(auth)/login/page.tsx` | Verified |
| **G4** | Single authoritative `handle_new_user` SQL | **DONE** | `docs/supabase-apply/02-auth-profiles-and-rls.sql` (duplicate `06` removed) | Untested on live/local Postgres |
| **G5** | `AUTH-LOGIN-CHECKLIST.md` | **DONE** | `docs/supabase-apply/AUTH-LOGIN-CHECKLIST.md` | Verified |
| **G6** | Real Google login in browser | **UNVERIFIED** | Cannot automate Google login | Owner browser test required |
| **H1** | `00-diagnose-READONLY.sql` | **UNVERIFIED** | `docs/supabase-apply/00-diagnose-READONLY.sql` (unapplied; no local Postgres) | Owner to run in SQL Editor |
| **H2** | Ordered fix scripts `01`–`05` + `99` test | **UNVERIFIED** | `docs/supabase-apply/01..05`, `99-rls-verification-test.sql` | Owner to run after `00` |
| **H3** | `MANUAL-CHECKLIST.md` | **DONE** | `docs/supabase-apply/MANUAL-CHECKLIST.md` | Verified |
| **H4** | `docs/supabase-apply/README.md` | **DONE** | `docs/supabase-apply/README.md` | Verified |
| **I1** | Valid `package-lock.json` & `.gitattributes` | **DONE** | `node JSON.parse`, `npm ci` (1511 pkgs), `.gitattributes` | Repaired & verified |
| **I2** | `README.md`, `ARCHITECTURE.md`, `CHANGES.md` (Deploy notes), `AGENTS.md` | **DONE** | `README.md`, `docs/ARCHITECTURE.md`, `docs/CHANGES.md`, `AGENTS.md` | Verified |
| **I3** | `docs/audit/00..20` present | **DONE** | `docs/audit/` (21 files) | Verified |
| **I4** | Rollback tags pushed on `origin` | **DONE** | `rollback/pre-release-20261128-0253`, `rollback/pre-auth-fix-20261128-1650`, `rollback/pre-navfix-20261128-1935` | Verified |
| **I5** | `.env.example` lists every env name read in code | **DONE** | `.env.example` (39 names, added `CRON_SECRET`, `RAZORPAY_KEY_ID`, `RESEND_FROM_EMAIL`) | Updated & verified |
| **J1** | Clean-clone check in temp folder | **UNVERIFIED** | Not run in separate temp clone; verified `npm ci`, `typecheck`, `lint`, `npm test`, `build` on clean branch | Owner/CI to confirm |

**Summary Counts (54 items):** **45 DONE**, **1 PARTIAL** (`C3`), **4 MISSING** (`E1`–`E4` `wworld` docs), **4 UNVERIFIED** (`G6`, `H1`, `H2`, `J1`).
