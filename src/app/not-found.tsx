'use client';

import React, { useEffect } from 'react';
import { Search, ArrowRight, Home } from 'lucide-react';
import * as Sentry from '@sentry/nextjs';
import { TransitionLink } from '@/components/transitions/transition-link';
import { Frame } from '@/components/layout/frame';

const QUICK_LINKS = [
  { href: '/marketplace', title: 'Marketplace', hint: 'Every product' },
  { href: '/freebies', title: 'Free downloads', hint: 'No card needed' },
  { href: '/blog', title: 'Blog', hint: 'Guides and lessons' },
  { href: '/pricing', title: 'Pricing', hint: 'All-Access plans' },
] as const;

export default function NotFound() {
  useEffect(() => {
    // Report broken 404 URLs to Sentry to identify broken links
    try {
      Sentry.captureMessage(`404 Not Found: ${window.location.href}`, 'warning');
    } catch (err) {
      console.warn('Sentry 404 log failed', err);
    }
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 sm:py-28 text-center">
      <p className="font-mono text-[72px] sm:text-[96px] leading-none font-medium tracking-[-0.04em] text-[var(--brand)]">404</p>
      <h1 className="mt-6 font-display text-[32px] sm:text-[44px] leading-[1.05] font-medium tracking-[-0.035em] text-[var(--text-primary)]">
        This page doesn&apos;t exist
      </h1>
      <p className="mt-4 mx-auto max-w-md text-[16px] leading-relaxed text-[var(--text-secondary)]">
        It may have been renamed or moved. Try searching the marketplace, or pick one of the pages below.
      </p>

      <form action="/marketplace" method="GET" className="mt-8 mx-auto max-w-md flex items-center gap-2">
        <label htmlFor="nf-search" className="sr-only">
          Search the marketplace
        </label>
        <div className="flex-1 flex items-center h-11 rounded-full border border-[var(--rail-strong)] bg-[var(--bg)] focus-within:ring-2 focus-within:ring-[var(--primary)]">
          <Search className="w-4 h-4 ml-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
          <input
            id="nf-search"
            type="text"
            name="q"
            placeholder="Search products"
            className="w-full h-full px-3 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="shrink-0 h-11 px-5 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-sm font-semibold hover:brightness-105 transition"
        >
          Search
        </button>
      </form>

      <Frame className="mt-14 text-left">
        <div className="cells grid-cols-2 sm:grid-cols-4">
          {QUICK_LINKS.map((l) => (
            <TransitionLink key={l.href} href={l.href} className="group p-5 hover:bg-[var(--surface)] transition-colors">
              <span className="flex items-center gap-1 text-[15px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--brand)] transition-colors">
                {l.title}
                <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" aria-hidden="true" />
              </span>
              <span className="mt-1 block text-[13px] text-[var(--text-secondary)]">{l.hint}</span>
            </TransitionLink>
          ))}
        </div>
      </Frame>

      <TransitionLink
        href="/"
        className="mt-10 inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
      >
        <Home className="w-4 h-4" aria-hidden="true" />
        Back to the homepage
      </TransitionLink>
    </div>
  );
}
