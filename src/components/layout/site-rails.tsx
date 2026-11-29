/**
 * Page-wide decorative backdrop (v4 "Edge"), md+ only:
 *  - dashed vertical rails on the content edges (aligned with PageContainer)
 *  - one gutter strip on each side, bounded by the inner rail and an outer rail;
 *    the faint 12px dot grid lives ONLY inside these strips
 *  - the strip width adapts so the outer rail always stays on screen
 *
 * Sits at z-index -1 inside <body> (which is `isolate`), so any element with a
 * background (cards, panels, header, footer) paints over it.
 */

/* Gutter strip width: up to 120px, but never wider than the space beside the
   content column (minus a 16px margin), so the outer rail stays visible. */
const STRIP_WIDTH = 'min(120px, max(0px, calc((100vw - 100%) / 2 - 16px)))';

export function SiteRails() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-[1] overflow-hidden hidden md:block">
      <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative h-full">
          {/* Inner rails on the content edges */}
          <span className="rail-v absolute inset-y-0 left-0" />
          <span className="rail-v absolute inset-y-0 right-0" />

          {/* Left gutter: dots between the outer rail and the inner rail */}
          <div className="absolute inset-y-0 right-full bg-dots" style={{ width: STRIP_WIDTH }}>
            <span className="rail-v absolute inset-y-0 left-0" />
          </div>

          {/* Right gutter: dots between the inner rail and the outer rail */}
          <div className="absolute inset-y-0 left-full bg-dots" style={{ width: STRIP_WIDTH }}>
            <span className="rail-v absolute inset-y-0 right-0" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Full-width dashed lines along the top and bottom of a block (md+).
 * Used only around the big accent panels (hero and closing CTA), where they
 * cross the vertical rails. Place inside a `relative` wrapper.
 */
export function EdgeLines({ top = true }: { top?: boolean }) {
  return (
    <>
      {top && <span aria-hidden="true" className="rail-h hidden md:block pointer-events-none absolute top-0 inset-x-0" />}
      <span aria-hidden="true" className="rail-h hidden md:block pointer-events-none absolute bottom-0 inset-x-0" />
    </>
  );
}
