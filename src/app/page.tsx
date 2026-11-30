import type { ReactNode } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  KeyRound,
  RefreshCw,
  Layout,
  Plug,
  Code2,
  Layers,
  Check,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/marketplace/product-card';
import { HeroLightweight } from '@/components/hero/hero-lightweight';
import { PageContainer } from '@/components/layout/page-container';
import { Frame } from '@/components/layout/frame';
import { EdgeLines } from '@/components/layout/site-rails';
import { getProducts } from '@/lib/data/products';

export const revalidate = 3600;

const CATEGORY_LINKS = [
  {
    name: 'WordPress Themes',
    href: '/marketplace?category=wordpress-themes',
    blurb: 'Block themes for full-site editing.',
    icon: Layout,
  },
  {
    name: 'WordPress Plugins',
    href: '/marketplace?category=wordpress-plugins',
    blurb: 'Single-purpose plugins that do one job well.',
    icon: Plug,
  },
  {
    name: 'HTML & Next.js Starters',
    href: '/marketplace?category=templates-starters',
    blurb: 'Clean starting points for new client builds.',
    icon: Code2,
  },
  {
    name: 'Bundles',
    href: '/bundles',
    blurb: 'Related products packaged together.',
    icon: Layers,
  },
] as const;

const STEPS = [
  {
    n: '01',
    title: 'Try it free',
    body: 'Free products need no payment details. Create an account, claim it and run the code on your own machine.',
    icon: Download,
  },
  {
    n: '02',
    title: 'License for client work',
    body: 'Single-site or unlimited-site licenses with full commercial rights. Pay in INR with UPI, cards or NetBanking.',
    icon: KeyRound,
  },
  {
    n: '03',
    title: 'Keep it updated',
    body: 'Download the latest version any time from your dashboard. Updates are included for purchased products.',
    icon: RefreshCw,
  },
] as const;

const FAQS = [
  {
    q: 'What makes Wefik World different from ThemeForest or CodeCanyon?',
    a: 'Wefik World is single-vendor. Every product is built and maintained in-house by the Wefik agency team, so there are no third-party authors who disappear. Pricing is in INR with instant UPI payments.',
  },
  {
    q: 'Can I use these products for client commercial work?',
    a: 'Yes. Single-Site licenses cover one production client domain. Unlimited-Site licenses cover any number of client and agency projects. You can bill clients normally for your services.',
  },
  {
    q: 'How does the All-Access Membership work?',
    a: 'Choose Monthly (₹999/month, cancel anytime) or Lifetime (₹9,999 one-time). Members can download every product in the catalog, including products added later.',
  },
  {
    q: 'Do you support UPI and NetBanking?',
    a: 'Yes. Payments go through Razorpay with Google Pay, PhonePe, Paytm, BHIM UPI, RuPay, Visa, Mastercard and Indian NetBanking.',
  },
  {
    q: 'Are the free products really free?',
    a: 'Yes. Free products can be claimed without payment details. You get a license key, lifetime access and the same code standards as paid products.',
  },
  {
    q: 'How do I get updates?',
    a: 'Download the latest release from your customer dashboard at any time. Files are served through short-lived signed links from private storage.',
  },
] as const;

const COMPARE = {
  them: [
    'Third-party authors who can stop updating at any time',
    'License terms that are hard to read',
    'Usually priced in US dollars',
    'Support depends on which author you bought from',
  ],
  us: [
    'Maintained by the same team that wrote it',
    'Plain single-site or unlimited-site licenses',
    'Priced in rupees, with UPI and NetBanking',
    'Direct support from the Wefik agency team',
  ],
} as const;

const PLANS = [
  {
    name: 'Free',
    for: 'for trying things out',
    price: '₹0',
    unit: '',
    points: ['Free products, no card needed', 'License key on claim', 'Commercial use allowed'],
    href: '/freebies',
    cta: 'See free products',
  },
  {
    name: 'Single product',
    for: 'for one project',
    price: 'Per product',
    unit: '',
    points: ['Single-site or unlimited-site license', 'Lifetime updates for that product', 'Pay with UPI or cards'],
    href: '/marketplace',
    cta: 'Browse products',
  },
  {
    name: 'All-Access',
    for: 'for agencies',
    price: '₹999',
    unit: '/month',
    points: ['Every product, current and future', 'Or ₹9,999 once for lifetime', 'Cancel monthly anytime'],
    href: '/pricing',
    cta: 'See membership',
    highlight: true,
  },
] as const;

function SectionHeading({ kicker, title, body }: { kicker?: string; title: ReactNode; body?: string }) {
  return (
    <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
      {kicker && <p className="eyebrow text-[var(--brand)]">{kicker}</p>}
      <h2 className="mt-4 font-display text-[36px] sm:text-[52px] leading-[1.05] font-medium tracking-[-0.035em] text-[var(--text-primary)]">
        {title}
      </h2>
      {body && <p className="mt-5 text-lg leading-relaxed text-[var(--text-secondary)]">{body}</p>}
    </div>
  );
}

export default async function HomePage() {
  const allProducts = await getProducts({ limit: 12 });
  const ordered = [...allProducts].sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
  const [leadProduct, ...restProducts] = ordered;

  return (
    <div className="flex flex-col w-full min-h-screen">
      {/* 1. HERO — accent panel + facts row */}
      <section className="relative">
        <HeroLightweight products={allProducts} />
      </section>

      {/* 2. THE CATALOG — every product shown exactly once */}
      <section id="products" className="section">
        <PageContainer>
          <SectionHeading
            kicker="The catalog"
            title="Everything we've shipped so far"
            body="Each product started as something we needed on a real client project."
          />

          {leadProduct ? (
            <div className="space-y-6">
              <ProductCard {...leadProduct} layout="horizontal" priority />
              {restProducts.length > 0 && (
                <div
                  className={`grid grid-cols-1 md:grid-cols-2 gap-6 ${
                    restProducts.length === 2 || restProducts.length === 4 ? '' : 'lg:grid-cols-3'
                  }`}
                >
                  {restProducts.map((product) => (
                    <ProductCard key={product.id} {...product} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <Frame className="bg-[var(--surface)] p-10 sm:p-14 text-center">
              <p className="text-2xl font-medium tracking-tight text-[var(--text-primary)]">The catalog is loading.</p>
              <p className="mt-2 text-[var(--text-secondary)]">
                Products could not be fetched right now. The marketplace has the full list.
              </p>
            </Frame>
          )}

          <div className="mt-6 flex justify-center">
            <Button asChild variant="outline" className="h-11 px-6">
              <Link href="/marketplace">
                Open the marketplace
                <ArrowRight />
              </Link>
            </Button>
          </div>

          {/* Browse by type */}
          <Frame className="mt-20">
            <div className="cells grid-cols-2 lg:grid-cols-4">
              {CATEGORY_LINKS.map(({ name, href, blurb, icon: Icon }) => (
                <Link key={name} href={href} className="group p-4 sm:p-7 hover:bg-[var(--surface)] transition-colors">
                  <Icon className="w-5 h-5 text-[var(--text-primary)]" aria-hidden="true" />
                  <span className="mt-4 sm:mt-6 flex items-center gap-1.5 text-[15px] sm:text-[17px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--brand)] transition-colors">
                    {name}
                    <ArrowUpRight className="w-4 h-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </span>
                  <span className="mt-1.5 sm:mt-2 block text-[13px] sm:text-[15px] leading-relaxed text-[var(--text-secondary)]">{blurb}</span>
                </Link>
              ))}
            </div>
          </Frame>
        </PageContainer>
      </section>

      {/* 3. COMPARISON — typical marketplace vs Wefik World */}
      <section className="section">
        <PageContainer>
          <SectionHeading
            kicker="Why Wefik World"
            title="Built by a working agency"
            body="We run Wefik, a digital agency. We got tired of abandoned marketplace plugins, so we publish the tools we rely on ourselves."
          />
          <Frame>
            <div className="cells grid-cols-1 md:grid-cols-2">
              <div className="p-6 sm:p-12">
                <p className="eyebrow text-[var(--text-secondary)]">Typical marketplace</p>
                <ul className="mt-8 space-y-5">
                  {COMPARE.them.map((item) => (
                    <li key={item} className="flex gap-3 text-[16px] text-[var(--text-secondary)]">
                      <X className="w-5 h-5 shrink-0 mt-0.5 opacity-60" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="accent-panel !bg-[var(--primary)] p-6 sm:p-12">
                <p className="eyebrow opacity-70">Wefik World</p>
                <ul className="mt-8 space-y-5">
                  {COMPARE.us.map((item) => (
                    <li key={item} className="flex gap-3 text-[16px] font-medium">
                      <Check className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
                <a
                  href="https://wefik.in"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-10 inline-flex items-center gap-1.5 h-11 px-5 rounded-full bg-[var(--on-primary)] text-[var(--primary)] text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  Visit wefik.in
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </Frame>
        </PageContainer>
      </section>

      {/* 4. HOW IT WORKS */}
      <section className="section">
        <PageContainer>
          <SectionHeading kicker="How it works" title="Try first. Pay only if it earns its place." />
          <Frame>
            <ol className="cells grid-cols-1 md:grid-cols-3">
              {STEPS.map(({ n, title, body, icon: Icon }) => (
                <li key={n} className="p-6 sm:p-10">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm text-[var(--text-secondary)]">{n}</span>
                    <Icon className="w-5 h-5 text-[var(--brand)]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-6 sm:mt-12 text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">{title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[var(--text-secondary)]">{body}</p>
                </li>
              ))}
            </ol>
          </Frame>
        </PageContainer>
      </section>

      {/* 5. WAYS TO PAY — plan table */}
      <section className="section">
        <PageContainer>
          <SectionHeading
            kicker="Pricing"
            title="Pay only for what you use"
            body="Start free. Buy a single product when a project needs it, or get everything with All-Access."
          />
          <Frame>
            <div className="cells grid-flow-col auto-cols-[82%] overflow-x-auto snap-x snap-mandatory md:grid-flow-row md:auto-cols-auto md:grid-cols-3 md:overflow-visible">
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={`snap-start p-6 sm:p-10 flex flex-col ${'highlight' in plan && plan.highlight ? '!bg-[var(--surface)]' : ''}`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-xl font-semibold text-[var(--text-primary)]">{plan.name}</h3>
                    {'highlight' in plan && plan.highlight && (
                      <span className="text-xs font-mono uppercase tracking-wide px-2 py-1 rounded-full bg-[var(--primary)] text-[var(--on-primary)]">
                        Best value
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{plan.for}</p>
                  <p className="mt-6 sm:mt-8 flex items-baseline gap-1 text-[var(--text-primary)]">
                    <span
                      className={`text-4xl font-medium tracking-[-0.03em] tabular-nums ${
                        plan.price.startsWith('₹') ? 'font-mono' : ''
                      }`}
                    >
                      {plan.price}
                    </span>
                    {plan.unit && <span className="text-sm text-[var(--text-secondary)]">{plan.unit}</span>}
                  </p>
                  <ul className="mt-6 sm:mt-8 space-y-3 flex-1">
                    {plan.points.map((pt) => (
                      <li key={pt} className="flex gap-2.5 text-[15px] text-[var(--text-secondary)]">
                        <Check className="w-4 h-4 mt-1 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={plan.href}
                    className={`mt-10 inline-flex items-center justify-center gap-1.5 h-11 px-5 rounded-full text-sm font-semibold transition ${
                      'highlight' in plan && plan.highlight
                        ? 'bg-[var(--primary)] text-[var(--on-primary)] hover:brightness-105'
                        : 'border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--surface-2)]'
                    }`}
                  >
                    {plan.cta}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ))}
            </div>
          </Frame>
        </PageContainer>
      </section>

      {/* 6. FAQ */}
      <section className="section">
        <PageContainer size="narrow">
          <SectionHeading kicker="Questions" title="Before you download" />
          <Frame>
            <div className="cells grid-cols-1">
              {FAQS.map(({ q, a }) => (
                <details key={q} className="group px-6 sm:px-8 py-6">
                  <summary className="flex items-center justify-between gap-6 cursor-pointer list-none text-[17px] font-semibold text-[var(--text-primary)]">
                    <span>{q}</span>
                    <span
                      className="shrink-0 w-8 h-8 rounded-full border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] transition-transform duration-200 group-open:rotate-45 group-open:bg-[var(--primary)] group-open:text-[var(--on-primary)] group-open:border-transparent"
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 pr-14 text-[15px] leading-relaxed text-[var(--text-secondary)]">{a}</p>
                </details>
              ))}
            </div>
          </Frame>
          <p className="mt-8 text-center text-[15px] text-[var(--text-secondary)]">
            More in the{' '}
            <Link href="/faqs" className="text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--brand)]">
              full FAQ
            </Link>{' '}
            or{' '}
            <Link href="/contact" className="text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--brand)]">
              talk to us
            </Link>
            .
          </p>
        </PageContainer>

        {/* Structured Data: FAQPage JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: FAQS.map(({ q, a }) => ({
                "@type": "Question",
                name: q,
                acceptedAnswer: { "@type": "Answer", text: a },
              })),
            }),
          }}
        />
      </section>

      {/* 7. FINAL CTA — accent panel */}
      <section className="relative px-2 sm:px-3 py-2 sm:py-3 mb-6">
        <EdgeLines />
        <div className="accent-panel rounded-[20px] sm:rounded-[28px] px-5 py-16 sm:px-6 sm:py-32 text-center">
          <h2 className="mx-auto max-w-[16ch] font-display text-[40px] sm:text-[64px] leading-[1.02] font-medium tracking-[-0.04em]">
            Start with the free stuff
          </h2>
          <p className="mt-5 mx-auto max-w-[48ch] text-lg leading-relaxed opacity-80">
            Grab a free product, test it in your own workflow, and come back when you need a license. No card required.
          </p>
          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/freebies"
              className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-[var(--on-primary)] text-[var(--primary)] text-[15px] font-semibold hover:opacity-90 transition-opacity"
            >
              Free downloads
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/marketplace"
              className="inline-flex items-center justify-center h-12 px-7 rounded-full border border-[var(--on-primary)]/25 text-[15px] font-semibold hover:bg-[var(--on-primary)]/5 transition-colors"
            >
              Browse all products
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
