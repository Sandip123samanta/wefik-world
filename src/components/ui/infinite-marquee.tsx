'use client';

import React from 'react';
import { TransitionLink } from '@/components/transitions/transition-link';

const MARQUEE_ITEMS = [
  { label: 'Gutenberg Full-Site Editing Themes', href: '/marketplace?category=wordpress-themes', tag: '0.8s LCP' },
  { label: 'High-Performance WordPress Plugins', href: '/marketplace?category=wordpress-plugins', tag: 'Zero Bloat' },
  { label: 'Modern Tailwind HTML Templates', href: '/marketplace?category=templates-starters', tag: 'TypeScript Ready' },
  { label: 'ThemeForest Alternative for Agencies', href: '/marketplace', tag: 'Unlimited Sites' },
  { label: 'Curated Agency Super-Bundles', href: '/bundles', tag: 'Save 60%' },
  { label: '100% Free Production Starters', href: '/freebies', tag: 'Instant License' },
  { label: 'All-Access Flat Rate Membership', href: '/pricing', tag: 'From ₹999/mo' },
];

export function InfiniteMarquee() {
  return (
    <div
      className="relative w-full overflow-hidden py-3 bg-[var(--surface-2)] border-y border-[var(--border)] select-none [mask-image:linear-gradient(to_right,transparent,black_40px,black_calc(100%-40px),transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_40px,black_calc(100%-40px),transparent)]"
      aria-label="Marketplace highlights ticker"
    >
      <div className="animate-marquee flex items-center gap-6 whitespace-nowrap hover:[animation-play-state:paused]">
        {/* Set 1 */}
        {MARQUEE_ITEMS.map((item, idx) => (
          <TransitionLink
            key={`m1-${idx}`}
            href={item.href}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--brand)] hover:shadow-xs transition-all text-xs font-semibold text-[var(--text-primary)] group shrink-0"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand)]" />
            <span className="group-hover:text-[var(--brand)] transition-colors">{item.label}</span>
            <span className="text-[10px] font-mono text-[var(--text-secondary)] bg-[var(--surface-2)] px-2 py-0.5 rounded-full border border-[var(--border)]">
              {item.tag}
            </span>
          </TransitionLink>
        ))}

        {/* Set 2 (Duplicate for seamless continuous loop) */}
        {MARQUEE_ITEMS.map((item, idx) => (
          <TransitionLink
            key={`m2-${idx}`}
            href={item.href}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--brand)] hover:shadow-xs transition-all text-xs font-semibold text-[var(--text-primary)] group shrink-0"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand)]" />
            <span className="group-hover:text-[var(--brand)] transition-colors">{item.label}</span>
            <span className="text-[10px] font-mono text-[var(--text-secondary)] bg-[var(--surface-2)] px-2 py-0.5 rounded-full border border-[var(--border)]">
              {item.tag}
            </span>
          </TransitionLink>
        ))}
      </div>
    </div>
  );
}
