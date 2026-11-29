import React from 'react';
import Link from 'next/link';
import { createStaticClient } from '@/lib/supabase/static';
import { MembershipPricingCards } from '@/components/pricing/membership-pricing-cards';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/layout/page-header';
import { Frame } from '@/components/layout/frame';
import { Check, ChevronUp } from 'lucide-react';

export const revalidate = 3600;

/* Comparison rows — only facts stated in the plan copy and FAQ. */
const COMPARE_COLUMNS = ['Free', 'Monthly', 'Lifetime'] as const;
const COMPARE_GROUPS: { title: string; rows: { label: string; values: (boolean | string)[] }[] }[] = [
  {
    title: 'Access',
    rows: [
      { label: 'Free products', values: [true, true, true] },
      { label: 'Every paid product', values: [false, true, true] },
      { label: 'Products released later', values: [false, 'While active', true] },
    ],
  },
  {
    title: 'Licensing',
    rows: [
      { label: 'Commercial use on client sites', values: [true, true, true] },
      { label: 'Unlimited projects', values: [false, true, true] },
    ],
  },
  {
    title: 'Support and billing',
    rows: [
      { label: 'Priority support', values: [false, true, true] },
      { label: 'Billing', values: ['Free', 'Monthly, cancel anytime', 'One-time'] },
    ],
  },
];


export const metadata = {
  title: 'All-Access Memberships & Pricing — wefik.world',
  description:
    'Join our All-Access membership. Monthly and Lifetime options with unlimited downloads, commercial licenses, and priority developer support.',
};

export default async function PricingPage() {
  const supabase = createStaticClient();

  // Fetch plans from membership_plans DB table
  const { data: plansData } = await supabase
    .from('membership_plans')
    .select('plan, name, price_inr, interval, description, features')
    .eq('is_active', true);

  const fallbackPlans = [
    {
      plan: 'monthly' as const,
      name: 'All-Access Monthly',
      price_inr: 99900,
      interval: 'month',
      description: 'Unrestricted access to all current and future themes, plugins, and templates.',
      features: [
        'Access to all current digital products',
        'All new monthly releases included',
        'Unlimited personal & commercial project use',
        'Discord & priority email support',
        'Cancel anytime with one click',
      ],
    },
    {
      plan: 'lifetime' as const,
      name: 'Lifetime Deal',
      price_inr: 999900,
      interval: 'one-time',
      description: 'Pay once, get perpetual access to everything wefik ever builds. Zero renewals.',
      features: [
        'Perpetual access to all current & future products',
        'All major version upgrades included forever',
        'Unlimited site licenses for agency client work',
        'Direct founder Discord access & priority support',
        'Zero recurring bills or subscription fatigue',
      ],
    },
  ];

  const plans = (plansData && plansData.length > 0 ? plansData : fallbackPlans) as typeof fallbackPlans;

  const faqs = [
    {
      q: 'Can I use these products on client projects?',
      a: 'Yes! Both Single and Unlimited licenses (and All-Access memberships) include commercial usage rights. You can build, deploy, and charge clients for websites built with our themes and templates.',
    },
    {
      q: 'How does the All-Access Monthly subscription work?',
      a: 'When you subscribe to All-Access Monthly (₹999/mo), you can download any product in the store with an active subscription. Payments recur automatically via Razorpay Subscriptions every month, and you can cancel anytime with one click from your dashboard.',
    },
    {
      q: 'What happens if I cancel my monthly membership?',
      a: 'If you cancel, you will maintain full access until the end of your billing cycle. After expiry, previous client sites continue functioning legally, but new product downloads and updates require an active membership.',
    },
    {
      q: 'What is included in the Lifetime Deal?',
      a: 'The Lifetime Deal (₹9,999 one-time) grants permanent access to every current product AND all future products wefik releases. It never expires, never recurs, and includes unlimited site licenses forever.',
    },
    {
      q: 'Do you offer refunds?',
      a: 'Because digital products and license keys are delivered instantly upon purchase, we cannot offer unconditional refunds. However, if a product does not work as advertised and our support team cannot resolve it within 7 days, we issue a full refund.',
    },
    {
      q: 'Are updates and bug fixes included?',
      a: 'Yes. All active monthly members and lifetime members receive all version updates, Gutenberg block updates, and security patches immediately via their dashboard.',
    },
  ];

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <PageHeader
        kicker="All-Access membership"
        title={<>One plan. <span className="marker">Every product.</span></>}
        lead="Download every current and future product with commercial licenses. Pay monthly and cancel anytime, or pay once for lifetime access."
        actions={
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
            <Link href="/membership-terms" className="text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--brand)]">
              Membership terms
            </Link>
            <Link href="/license" className="text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--brand)]">
              License agreement
            </Link>
            <Link href="/refunds" className="text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--brand)]">
              Refund policy
            </Link>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 space-y-24">
        {/* Plan tiers + comparison share one frame tray, like the reference pricing page */}
        <div className="space-y-2">
          <MembershipPricingCards plans={plans} />

          <div className="cf-table">
            <div className="flex items-center justify-between px-5 py-4">
              <h2 className="text-[15px] font-medium text-[var(--text-primary)]">Compare all plans</h2>
              <span className="text-sm text-[var(--text-secondary)]">Prices in INR</span>
            </div>
            <div className="hidden sm:grid grid-cols-[1.6fr_repeat(3,1fr)] px-5 py-3 text-sm font-medium text-[var(--text-primary)]">
              <span />
              {COMPARE_COLUMNS.map((c) => (
                <span key={c} className="text-center">{c}</span>
              ))}
            </div>
            {COMPARE_GROUPS.map((group) => (
              <details key={group.title} open className="group">
                <summary className="flex items-center justify-between px-5 py-3.5 cursor-pointer list-none text-[15px] font-medium text-[var(--text-primary)] bg-[var(--surface)]">
                  {group.title}
                  <ChevronUp className="w-4 h-4 text-[var(--text-secondary)] transition-transform group-[:not([open])]:rotate-180" aria-hidden="true" />
                </summary>
                <div className="divide-y divide-[var(--rail)] border-t border-[var(--rail)]">
                  {group.rows.map((row) => (
                    <div key={row.label} className="grid grid-cols-[1.6fr_repeat(3,1fr)] items-center px-5 py-3.5 text-sm">
                      <span className="text-[var(--text-primary)]">{row.label}</span>
                      {row.values.map((v, i) => (
                        <span key={i} className="text-center text-[var(--text-secondary)]">
                          {v === true ? (
                            <Check className="inline w-4 h-4 text-[var(--text-primary)]" aria-label="Included" />
                          ) : v === false ? (
                            <span aria-label="Not included">—</span>
                          ) : (
                            v
                          )}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div id="faq" className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <p className="eyebrow text-[var(--brand)]">Questions</p>
            <h2 className="mt-4 font-display text-[36px] sm:text-[48px] leading-[1.05] font-medium tracking-[-0.035em] text-[var(--text-primary)]">
              Membership, licensing and refunds
            </h2>
          </div>
          <div className="cf-table">
            {faqs.map((faq) => (
              <details key={faq.q} className="group px-5 sm:px-6 py-5">
                <summary className="flex items-center justify-between gap-6 cursor-pointer list-none text-[16px] font-medium text-[var(--text-primary)]">
                  <h3>{faq.q}</h3>
                  <span
                    className="shrink-0 w-8 h-8 rounded-full border border-[var(--rail-strong)] flex items-center justify-center text-[var(--text-secondary)] transition-transform duration-200 group-open:rotate-45 group-open:bg-[var(--primary)] group-open:text-[var(--on-primary)] group-open:border-transparent"
                    aria-hidden="true"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 pr-14 text-[15px] leading-relaxed text-[var(--text-secondary)]">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>

        {/* Bottom Support Callout */}
        <Frame className="cf-tray">
          <div className="cf-card p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                Have custom agency requirements?
              </h3>
              <p className="mt-2 text-[var(--text-secondary)] max-w-xl">
                Need a custom WordPress plugin or a white-label build? The Wefik agency team can help.
              </p>
            </div>
            <Button asChild variant="primary" className="h-11 px-6 shrink-0">
              <a href="https://wefik.in" target="_blank" rel="noreferrer">
                Contact the agency team
              </a>
            </Button>
          </div>
        </Frame>
      </div>
    </>
  );
}
