# 19 — Navigation Bug Diagnosis (`fix/navigation-and-delivery`)

## Symptom
From the home page, clicking a link often does nothing on the first click (or takes multiple clicks) and only a full refresh makes navigation work.

## Reproduction Evidence (Playwright, fresh pages, pre-fix)
- **Local Production (`next start`):** 126 trials across `normal`, `cpu4x`, and `slow4g` at `domcontentloaded`, `load`, and `load+3s`:
  - `domcontentloaded` & `load` (all conditions): **83 / 84 clicks FAILED** and **83 / 84 were intercepted** by `DIV[preloader]` (`[data-wefik-preloader="true"]`).
  - `load+3s` (all conditions): **42 / 42 clicks** had `preventDefault()` called by `TransitionLink` (`src/components/transitions/transition-link.tsx:58`), delaying URL change to **680 ms** average while `TransitionProvider` ran its GSAP cover animation before `router.push()`.
- **Live Site (`https://www.wefik.world`, normal condition, 21 trials):**
  - `domcontentloaded` & `load`: **14 / 14 clicks FAILED** (intercepted by `DIV[preloader]`).
  - `load+3s`: **7 / 7 clicks** `preventDefault()`'d, **589 ms** average URL change.

## Confirmed Root Causes (Ranked)
1. **Primary (`UnboxingPreloader` blocking pointer events — `src/components/preloader/unboxing-preloader.tsx:275-280`):** Renders `fixed inset-0 z-[9999]` for 1.55s–1.9s on initial load without `pointer-events-none`. Early clicks hit the preloader (`elementFromPoint` = `DIV[preloader]`), which only dismisses the preloader and swallows the navigation click.
2. **Primary (`TransitionProvider` + `TransitionLink` blocking/stuck state — `src/components/transitions/transition-provider.tsx:65-154`, `transition-link.tsx:58-59`):** `TransitionLink` calls `e.preventDefault(); navigate(href)` and delays `router.push()` until a 0.6s–0.7s GSAP cover timeline completes. Simultaneously, `TransitionProvider`'s `useEffect([pathname, isTransitioning])` fires as soon as `isTransitioning` becomes `true` (before `pathname` changes), colliding with the cover timeline and risking a stuck `isTransitioning = true` state that drops all subsequent clicks (`if (href === pathname || isTransitioning) return;`).
3. **Hardening (`FullscreenMenu`):** Uses `setTimeout(() => navigate(href), 50)` and remains mounted with `display: none` when closed.
