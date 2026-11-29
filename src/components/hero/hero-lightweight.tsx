'use client';

import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { Button } from '@/components/ui/button';
import { TransitionLink } from '@/components/transitions/transition-link';
import { ProductCard, ProductCardSkeleton } from '@/components/marketplace/product-card';
import { useMotionGates } from '@/hooks/use-reduced-motion';
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion';
import { Code2, Shield, RefreshCw, ArrowRight } from 'lucide-react';
import type { ProductData } from '@/lib/data/products';

interface HeroLightweightProps {
  products?: ProductData[];
  isLoading?: boolean;
  error?: string | null;
}

/**
 * Category links displayed as a clean horizontal pill bar below the hero copy.
 */
const CATEGORIES = [
  { name: 'WordPress Themes', href: '/marketplace?category=wordpress-themes' },
  { name: 'WordPress Plugins', href: '/marketplace?category=wordpress-plugins' },
  { name: 'HTML Templates', href: '/marketplace?category=templates-starters' },
  { name: 'Next.js Starters', href: '/marketplace?tech=Next.js' },
] as const;

export function HeroLightweight({
  products = [],
  isLoading = false,
  error = null,
}: HeroLightweightProps) {
  const showcaseRef = useRef<HTMLDivElement | null>(null);
  const { disableHeavyMotion } = useMotionGates();

  /* Pick up to 3 real products (featured first) */
  const showcaseProducts = [...products]
    .sort((a, b) => Number(b.is_featured) - Number(a.is_featured))
    .slice(0, 3);

  const hasShowcase = showcaseProducts.length >= 3;

  /* Subtle entrance for showcase cards */
  useEffect(() => {
    const el = showcaseRef.current;
    if (!el || disableHeavyMotion || typeof window === 'undefined') return;

    const cards = el.querySelectorAll('.hero-showcase-card');
    if (cards.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: MOTION_DURATION.base,
          stagger: 0.06,
          ease: MOTION_EASE.out,
        }
      );
    }, el);

    return () => ctx.revert();
  }, [disableHeavyMotion, hasShowcase, isLoading]);

  return (
    <div className="relative w-full pt-6 sm:pt-8 lg:pt-10 pb-8 lg:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Hero 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Decluttered Copy & CTAs */}
          <div className="lg:col-span-5 space-y-5 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--border)] text-xs font-semibold text-[var(--brand)]">
              <span>Wefik Agency Digital Assets</span>
            </div>

            <h1 className="text-[clamp(2.1rem,3.8vw,3.25rem)] font-display font-bold tracking-tight leading-[1.1] text-[var(--text-primary)] [text-wrap:balance]">
              Themes, plugins and starters for production sites
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-[var(--text-secondary)] max-w-[46ch] [text-wrap:pretty]">
              Hand-crafted WordPress themes, plugins, and web templates built and maintained by our agency engineering team.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Button
                asChild
                variant="primary"
                className="h-11 px-6 rounded-full font-semibold text-sm"
              >
                <TransitionLink href="/marketplace">Browse the marketplace</TransitionLink>
              </Button>

              <TransitionLink
                href="/freebies"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--brand)] transition-colors px-3 py-2"
              >
                <span>Free products</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </TransitionLink>
            </div>
          </div>

          {/* Right Column: Balanced Showcase */}
          <div ref={showcaseRef} className="lg:col-span-7 relative">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <ProductCardSkeleton layout="horizontal" />
                </div>
                <ProductCardSkeleton />
                <ProductCardSkeleton />
              </div>
            ) : error ? (
              <div className="p-8 rounded-2xl bg-[var(--surface)] border border-[var(--border)] text-center space-y-3">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Unable to load featured products right now.
                </p>
                <p className="text-sm text-[var(--text-secondary)]">{error}</p>
                <Button asChild variant="outline" size="sm">
                  <TransitionLink href="/marketplace">Open marketplace</TransitionLink>
                </Button>
              </div>
            ) : hasShowcase ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Featured card — horizontal layout */}
                <div className="hero-showcase-card sm:col-span-2">
                  <ProductCard
                    {...showcaseProducts[0]}
                    layout="horizontal"
                    priority={true}
                  />
                </div>

                {/* Secondary cards — vertical layout */}
                {showcaseProducts.slice(1, 3).map((product) => (
                  <div key={product.id} className="hero-showcase-card">
                    <ProductCard {...product} />
                  </div>
                ))}
              </div>
            ) : (
              /* Fallback categories if catalog is still populating */
              <div className="grid grid-cols-2 gap-4">
                {CATEGORIES.map((cat) => (
                  <TransitionLink
                    key={cat.name}
                    href={cat.href}
                    className="hero-showcase-card group p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--brand)] transition-colors"
                  >
                    <h2 className="text-base font-display font-semibold text-[var(--text-primary)] group-hover:text-[var(--brand)] transition-colors">
                      {cat.name}
                    </h2>
                  </TransitionLink>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Category Navigation Bar (Below 2-column hero) */}
        <div className="mt-10 pt-6 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
            Popular Categories:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => (
              <TransitionLink
                key={cat.name}
                href={cat.href}
                className="px-3.5 py-1.5 rounded-full bg-[var(--surface)] hover:bg-[var(--surface-2)] border border-[var(--border)] text-xs font-medium text-[var(--text-primary)] transition-colors"
              >
                {cat.name}
              </TransitionLink>
            ))}
          </div>
        </div>

        {/* Compact 3-Column Commercial Benefits Bar */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 pt-3">
          <div className="p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex items-start gap-3">
            <Code2 className="w-4 h-4 text-[var(--brand)] mt-0.5 shrink-0" aria-hidden="true" />
            <div className="text-xs">
              <span className="font-semibold text-[var(--text-primary)] block">Full Source Code</span>
              <span className="text-[var(--text-secondary)]">Modify PHP, TypeScript, CSS &amp; HTML freely</span>
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex items-start gap-3">
            <Shield className="w-4 h-4 text-[var(--brand)] mt-0.5 shrink-0" aria-hidden="true" />
            <div className="text-xs">
              <span className="font-semibold text-[var(--text-primary)] block">Commercial Rights</span>
              <span className="text-[var(--text-secondary)]">Deploy to single or unlimited client domains</span>
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex items-start gap-3">
            <RefreshCw className="w-4 h-4 text-[var(--brand)] mt-0.5 shrink-0" aria-hidden="true" />
            <div className="text-xs">
              <span className="font-semibold text-[var(--text-primary)] block">Lifetime Updates</span>
              <span className="text-[var(--text-secondary)]">Security patches &amp; version compatibility included</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
