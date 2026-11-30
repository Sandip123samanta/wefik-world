import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'The ThemeForest Alternative for Modern Agencies & Creators | Wefik.world',
  description:
    'Tired of bloated 80MB themes and abandoned plugins on ThemeForest? Discover Wefik.world: single-vendor code, 100/100 speed, lifetime updates, and Indian UPI payments.',
  alternates: {
    canonical: 'https://www.wefik.world/themeforest-alternative',
  },
};

export default function ThemeForestAlternativePage() {
  return (
    <div className="w-full min-h-screen py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate mb-6">
          <Link href="/" className="hover:text-ink transition-colors">Home</Link>
          <span>/</span>
          <span className="text-ink font-semibold">ThemeForest Alternative</span>
        </nav>

        {/* Hero */}
        <div className="cf-card p-8 sm:p-12 mb-10">
          <span className="eyebrow text-[var(--brand)]">
            Marketplace Comparison
          </span>
          <h1 className="text-[36px] sm:text-[52px] leading-[1.05] font-medium text-ink tracking-[-0.035em] mt-2 mb-6">
            The ThemeForest alternative: why buying direct saves money and headaches
          </h1>
          <p className="text-slate mb-6 font-normal text-[15px] leading-relaxed">
            For over a decade, ThemeForest and Envato have dominated the digital theme market. But as Google tightened its Core Web Vitals algorithms, the cracks in the multi-vendor marketplace model became undeniable: 80MB mega-themes packed with 40 third-party plugins, endless visual builder lock-in, recurring 6-month support renewal fees, and authors who vanish when a critical WordPress security patch lands.
          </p>
          <p className="text-slate font-normal text-[15px] leading-relaxed">
            Wefik.world was created as the direct antithesis to ThemeForest: a single-vendor marketplace where every theme and plugin is engineered in-house, audited for 95+ mobile PageSpeed scores, and backed by lifetime updates and transparent INR pricing.
          </p>
        </div>

        {/* Head-to-Head Comparison Table */}
        <div className="cf-card p-6 sm:p-8 mb-10 overflow-x-auto">
          <h2 className="text-xl font-semibold text-ink mb-6">ThemeForest vs. Wefik.world</h2>

          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-border text-slate uppercase tracking-wider font-semibold">
                <th className="py-3 pr-4">Evaluation Criteria</th>
                <th className="py-3 px-4 text-center">ThemeForest (Envato)</th>
                <th className="py-3 px-4 text-center bg-lime/10 text-deep-green font-semibold rounded-t-xl">
                  Wefik.world
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-ink">
              <tr>
                <td className="py-3.5 pr-4 font-medium">Vendor Architecture</td>
                <td className="py-3.5 px-4 text-center text-slate">Multi-Vendor (Thousands of independent sellers)</td>
                <td className="py-3.5 px-4 text-center bg-lime/10 font-semibold text-deep-green">Single-Vendor (100% In-House Team)</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium">Code Bloat & PageSpeed</td>
                <td className="py-3.5 px-4 text-center text-slate">Heavy visual builders, 50-80MB theme archives</td>
                <td className="py-3.5 px-4 text-center bg-lime/10 font-semibold text-deep-green">Native Gutenberg, Tailwind CSS, 95+ Score</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium">Support Renewal Fees</td>
                <td className="py-3.5 px-4 text-center text-rose-500 font-medium">6 Months included; paid renewals required</td>
                <td className="py-3.5 px-4 text-center bg-lime/10 font-semibold text-deep-green">Lifetime Updates & Ongoing Support</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium">Currency & Payment Options</td>
                <td className="py-3.5 px-4 text-center text-slate">USD with credit card forex conversion surcharges</td>
                <td className="py-3.5 px-4 text-center bg-lime/10 font-semibold text-deep-green">Direct INR with Instant UPI (GPay/PhonePe)</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium">All-Access Memberships</td>
                <td className="py-3.5 px-4 text-center text-slate">Separate Elements subscription with limited licenses</td>
                <td className="py-3.5 px-4 text-center bg-lime/10 font-semibold text-deep-green">Monthly (₹999) & Lifetime Deal (₹9,999)</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium">Developer Accountability</td>
                <td className="py-3.5 px-4 text-center text-slate">Envato support disclaims author plugin bugs</td>
                <td className="py-3.5 px-4 text-center bg-lime/10 font-semibold text-deep-green">Direct developer communication & fast triage</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 4 Reasons Why Agencies Switch */}
        <div className="space-y-4 mb-12">
          <div className="cf-card p-6">
            <h3 className="text-base font-semibold text-ink mb-1">1. Zero Visual Page Builder Lock-In</h3>
            <p className="text-slate text-[15px] leading-relaxed">
              ThemeForest themes almost universally require Elementor or WPBakery to function, generating thousands of nested `&lt;div&gt;` tags that slow down Google indexing. Wefik themes utilize native WordPress block patterns and clean semantic HTML for lightning-fast mobile rendering.
            </p>
          </div>

          <div className="cf-card p-6">
            <h3 className="text-base font-semibold text-ink mb-1">2. No Foreign Transaction Surcharges for India</h3>
            <p className="text-slate text-[15px] leading-relaxed">
              Indian freelancers and agencies buying from ThemeForest typically pay in USD and suffer an additional 3.5% foreign transaction bank surcharge plus GST discrepancies. Wefik charges in exact Indian Rupees (INR) with native UPI QR code scan checkout.
            </p>
          </div>

          <div className="cf-card p-6">
            <h3 className="text-base font-semibold text-ink mb-1">3. Guaranteed Single-Vendor Accountability</h3>
            <p className="text-slate text-[15px] leading-relaxed">
              When a theme author on ThemeForest stops maintaining their product, Envato does not issue refunds after 3 months. At Wefik, our core agency team uses these exact themes on client projects every week, guaranteeing proactive maintenance and immediate updates.
            </p>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="accent-panel rounded-[20px] p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl sm:text-[28px] leading-tight font-medium tracking-[-0.02em]">Try it before you buy</h2>
            <p className="mt-2 text-[15px] leading-relaxed opacity-80 max-w-xl">Start with a free product, or browse the marketplace with INR checkout.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link href="/freebies" className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-[var(--on-primary)] text-[var(--primary)] text-sm font-semibold hover:opacity-90 transition-opacity">
              Free downloads
            </Link>
            <Link href="/marketplace" className="inline-flex items-center justify-center h-11 px-6 rounded-full border border-[var(--on-primary)]/25 text-[var(--on-primary)] text-sm font-semibold hover:bg-[var(--on-primary)]/5 transition-colors">
              Browse themes
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
