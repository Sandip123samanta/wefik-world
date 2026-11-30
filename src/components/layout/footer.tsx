'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Logo } from '@/components/brand/logo';
import { Frame } from '@/components/layout/frame';
import { Loader2, ArrowRight, ArrowUpRight, Mail, Phone } from 'lucide-react';

type FooterLink = { label: string; href: string; external?: boolean };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Marketplace',
    links: [
      { label: 'All products', href: '/marketplace' },
      { label: 'WordPress themes', href: '/wordpress-themes' },
      { label: 'WordPress plugins', href: '/wordpress-plugins' },
      { label: 'HTML templates', href: '/html-templates' },
      { label: 'Bundles', href: '/bundles' },
      { label: 'Free downloads', href: '/freebies' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Pricing', href: '/pricing' },
      { label: 'Contact', href: '/contact' },
      { label: 'ThemeForest alternative', href: '/themeforest-alternative' },
      { label: 'Wefik agency', href: 'https://wefik.in', external: true },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Blog', href: '/blog' },
      { label: 'FAQs', href: '/faqs' },
      { label: 'Glossary', href: '/glossary' },
      { label: 'System status', href: '/status' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Terms', href: '/terms' },
      { label: 'Privacy', href: '/privacy' },
      { label: 'Refunds', href: '/refunds' },
      { label: 'License agreement', href: '/license' },
      { label: 'Cookies', href: '/cookies' },
      { label: 'Membership terms', href: '/membership-terms' },
      { label: 'Delivery', href: '/delivery' },
    ],
  },
];

const SOCIAL: FooterLink[] = [
  { label: 'X / Twitter', href: 'https://twitter.com/wefik', external: true },
  { label: 'GitHub', href: 'https://github.com/WEFIK-INTERNATIONAL', external: true },
  { label: 'LinkedIn', href: 'https://linkedin.com/company/wefik', external: true },
];

function FooterAnchor({ link, className }: { link: FooterLink; className: string }) {
  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={`group inline-flex items-center gap-1 ${className}`}>
        {link.label}
        <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
      </a>
    );
  }
  return (
    <Link href={link.href} className={className}>
      {link.label}
    </Link>
  );
}

export function Footer() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to subscribe');
      }

      toast.success(data.message || 'Subscribed successfully!');
      setEmail('');
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Error subscribing';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const linkClass = 'text-[15px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors';

  return (
    <footer className="relative w-full mt-auto pt-20 overflow-hidden">
      {/* Dashed top edge, same rhythm as the page rails */}
      <span aria-hidden="true" className="rail-h absolute top-0 inset-x-0" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Brand + newsletter */}
        <Frame className="bg-[var(--bg)]">
          <div className="cells grid-cols-1 lg:grid-cols-2">
            <div className="p-6 sm:p-10 flex flex-col justify-between gap-8">
              <div>
                <Link href="/" className="inline-block" aria-label="wefik.world home">
                  <Logo size="md" showWordmark={true} />
                </Link>
                <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[var(--text-secondary)]">
                  Tools, plugins and starters from the team behind{' '}
                  <a
                    href="https://wefik.in"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--brand)]"
                  >
                    wefik.in
                  </a>
                  , built for our own client work first.
                </p>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--text-secondary)]">
                <a href="mailto:hello@wefik.world" className="inline-flex items-center gap-2 hover:text-[var(--text-primary)] transition-colors">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  hello@wefik.world
                </a>
                <a href="tel:+919609653522" className="inline-flex items-center gap-2 font-mono hover:text-[var(--text-primary)] transition-colors">
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  +91 96096 53522
                </a>
                <span>Mon–Fri, 09:00–18:00 IST</span>
              </div>
            </div>

            <div className="p-6 sm:p-10 flex flex-col justify-center">
              <p className="text-[28px] sm:text-[34px] leading-[1.08] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
                Release notes, not spam.
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-[var(--text-secondary)]">
                One short email when we ship a new product or a major update. Unsubscribe any time.
              </p>
              <form onSubmit={handleNewsletterSubmit} className="mt-6 flex items-center gap-2 max-w-md">
                <label htmlFor="footer-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-email"
                  type="email"
                  placeholder="you@agency.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  className="flex-1 min-w-0 h-12 px-5 rounded-full border border-[var(--rail-strong)] bg-[var(--surface)] text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                />
                <button
                  type="submit"
                  disabled={loading}
                  aria-label="Subscribe to release notes"
                  className="shrink-0 inline-flex items-center justify-center gap-2 h-12 px-5 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-sm font-semibold hover:brightness-105 disabled:opacity-60 transition"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                  <span className="hidden sm:inline">Subscribe</span>
                </button>
              </form>
            </div>
          </div>
        </Frame>

        {/* Link columns */}
        <nav aria-label="Footer" className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-12 py-16 px-6 sm:px-10">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h2 className="eyebrow text-[var(--text-secondary)]">{col.title}</h2>
              <ul className="mt-5 space-y-3">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <FooterAnchor link={link} className={linkClass} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom bar */}
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4 py-6 px-6 sm:px-10 text-sm text-[var(--text-secondary)]">
          <span aria-hidden="true" className="rail-h absolute top-0 inset-x-0" />
          <p>© {new Date().getFullYear()} Wefik. All rights reserved.</p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {SOCIAL.map((link) => (
              <li key={link.href}>
                <FooterAnchor link={link} className="hover:text-[var(--text-primary)] transition-colors" />
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Oversized wordmark — decorative signature, cropped by the page edge */}
      <div aria-hidden="true" className="relative select-none pointer-events-none max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="footer-wordmark-glow absolute inset-x-0 bottom-0 h-[140%]" />
        <p className="footer-wordmark relative -mb-[0.22em] text-center font-display font-medium tracking-[-0.06em] leading-none text-[clamp(64px,17vw,232px)]">
          wefik.world
        </p>
      </div>
    </footer>
  );
}
