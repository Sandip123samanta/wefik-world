import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Database, CreditCard, Mail, Server } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Frame } from '@/components/layout/frame';
import { LiveHealthCheck } from '@/components/status/live-health-check';

export const metadata = {
  title: 'System Status — wefik.world',
  description:
    'Check whether wefik.world is reachable right now, and find the official status pages of the services it depends on.',
};

/* The services wefik.world depends on, each linking to that provider's own live status page. */
const PROVIDERS = [
  {
    icon: Database,
    name: 'Supabase',
    role: 'Accounts, sign-in, product data and file storage',
    href: 'https://status.supabase.com',
  },
  {
    icon: CreditCard,
    name: 'Razorpay',
    role: 'Payments: UPI, cards and NetBanking',
    href: 'https://status.razorpay.com',
  },
  {
    icon: Mail,
    name: 'Resend',
    role: 'Receipts, license keys and account emails',
    href: 'https://resend-status.com',
  },
  {
    icon: Server,
    name: 'Vercel',
    role: 'Website hosting and delivery',
    href: 'https://www.vercel-status.com',
  },
] as const;

export default function StatusPage() {
  return (
    <>
      <PageHeader
        kicker="System status"
        title="Is wefik.world working?"
        lead="A live check from your browser, plus the official status pages of the services we run on."
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 space-y-16">
        <Frame className="cf-tray">
          <LiveHealthCheck />
        </Frame>

        <section>
          <h2 className="text-[28px] sm:text-[36px] leading-[1.05] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
            Services we depend on
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-[var(--text-secondary)] max-w-[60ch]">
            If something isn&apos;t working, one of these may be having an incident. Each link opens that provider&apos;s own
            live status page.
          </p>

          <div className="cf-table mt-8">
            {PROVIDERS.map(({ icon: Icon, name, role, href }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-4 px-5 sm:px-6 py-5 hover:bg-[var(--surface)] transition-colors"
              >
                <span className="shrink-0 w-10 h-10 rounded-[8px] border border-[var(--rail-strong)] bg-[var(--surface)] flex items-center justify-center text-[var(--text-secondary)] group-hover:text-[var(--brand)]">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[16px] font-medium text-[var(--text-primary)]">{name}</span>
                  <span className="block text-[15px] text-[var(--text-secondary)]">{role}</span>
                </span>
                <span className="shrink-0 inline-flex items-center gap-1 text-sm font-medium text-[var(--text-secondary)] group-hover:text-[var(--brand)]">
                  Status page
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </section>

        <p className="text-center text-[15px] text-[var(--text-secondary)]">
          Still stuck?{' '}
          <Link href="/contact" className="text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--brand)]">
            Contact support
          </Link>
          .
        </p>
      </div>
    </>
  );
}
