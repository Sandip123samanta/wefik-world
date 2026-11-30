'use client';

import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { TransitionLink } from '@/components/transitions/transition-link';
import { Frame } from '@/components/layout/frame';
import { EdgeLines } from '@/components/layout/site-rails';
import { useMotionGates } from '@/hooks/use-reduced-motion';
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion';
import { ArrowRight, Store, IndianRupee, FileCheck2 } from 'lucide-react';
import type { ProductData } from '@/lib/data/products';

interface HeroLightweightProps {
  products?: ProductData[];
  isLoading?: boolean;
  error?: string | null;
}

/* Facts only — each one is backed by the FAQ / licensing pages. */
const FACTS = [
  {
    icon: Store,
    title: 'One vendor, one team',
    body: 'Every product is built, used and maintained in-house by the Wefik agency team.',
  },
  {
    icon: IndianRupee,
    title: 'Priced in rupees',
    body: 'Pay with UPI, RuPay, cards or NetBanking through Razorpay. No foreign exchange fees.',
  },
  {
    icon: FileCheck2,
    title: 'Licensed for client work',
    body: 'Single-site or unlimited-site licenses with full commercial rights.',
  },
] as const;

export function HeroLightweight({ products = [] }: HeroLightweightProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { disableHeavyMotion } = useMotionGates();
  const freeCount = products.filter((p) => p.is_free || p.price_inr <= 0).length;

  useEffect(() => {
    const el = rootRef.current;
    if (!el || disableHeavyMotion) return;
    const items = el.querySelectorAll('[data-hero-reveal]');
    if (items.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: MOTION_DURATION.slow, stagger: 0.08, ease: MOTION_EASE.out }
      );
    }, el);
    return () => ctx.revert();
  }, [disableHeavyMotion]);

  return (
    <div ref={rootRef} className="relative">
      {/* ── Accent panel ── */}
      <div className="relative px-2 sm:px-3 py-2 sm:py-3">
        <EdgeLines top={false} />
        <div className="accent-panel rounded-[20px] sm:rounded-[28px] min-h-[460px] sm:min-h-[640px] flex flex-col items-center justify-center text-center px-5 py-16 sm:px-6 sm:py-24">
          <p
            data-hero-reveal
            className="inline-flex items-center gap-2 h-8 px-3.5 rounded-full bg-[var(--on-primary)]/10 text-[13px] font-medium"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--on-primary)]" />
            {products.length > 0
              ? `${products.length} product${products.length === 1 ? '' : 's'} live${freeCount > 0 ? ` · ${freeCount} free` : ''}`
              : 'From the Wefik agency'}
          </p>

          <h1 data-hero-reveal className="display-xl mt-7 max-w-[17ch]">
            Built for our client work. Ready for yours.
          </h1>

          <p data-hero-reveal className="mt-6 max-w-[52ch] text-lg sm:text-xl leading-relaxed opacity-80">
            WordPress plugins, themes, starters and developer tools from the team behind wefik.in. Start free.
            License when you&apos;re ready.
          </p>

          <div data-hero-reveal className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <TransitionLink
              href="/marketplace"
              className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-[var(--on-primary)] text-[var(--primary)] text-[15px] font-semibold hover:opacity-90 transition-opacity"
            >
              Browse products
              <ArrowRight className="w-4 h-4" />
            </TransitionLink>
            <TransitionLink
              href="/freebies"
              className="inline-flex items-center h-12 px-7 rounded-full border border-[var(--on-primary)]/25 text-[15px] font-semibold hover:bg-[var(--on-primary)]/5 transition-colors"
            >
              Free downloads
            </TransitionLink>
          </div>
        </div>
      </div>

      {/* ── Facts row: hairline cells with corner nodes ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-24">
        <Frame>
          <ul className="cells grid-cols-1 md:grid-cols-3">
            {FACTS.map(({ icon: Icon, title, body }) => (
              <li key={title} className="p-5 sm:p-8">
                <Icon className="w-5 h-5 text-[var(--text-primary)]" aria-hidden="true" />
                <h2 className="mt-4 sm:mt-6 text-[17px] font-semibold text-[var(--text-primary)]">{title}</h2>
                <p className="mt-2 text-[15px] leading-relaxed text-[var(--text-secondary)]">{body}</p>
              </li>
            ))}
          </ul>
        </Frame>
      </div>
    </div>
  );
}
