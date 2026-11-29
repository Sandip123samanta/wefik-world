import React from 'react';
import Link from 'next/link';
import { SafeImage } from '@/components/ui/safe-image';
import { getProducts } from '@/lib/data/products';
import { ProductCard } from '@/components/marketplace/product-card';
import { CheckCircle2, ShieldCheck, RefreshCw, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/layout/page-header';
import { Frame } from '@/components/layout/frame';
import { DEFAULT_BLUR_DATA_URL } from '@/lib/image-placeholder';

export const revalidate = 3600;

export const metadata = {
  title: 'Agency Product Bundles',
  description:
    'Collections of Wefik WordPress themes, plugins and starters packaged together for freelance developers and digital agencies, with commercial licenses.',
  alternates: {
    canonical: 'https://www.wefik.world/bundles',
  },
};

const LINK = 'text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--brand)]';

const VALUE_POINTS = [
  {
    icon: ShieldCheck,
    title: 'Commercial rights',
    body: 'Every product inside a bundle gets its own license for client websites and commercial projects.',
  },
  {
    icon: CheckCircle2,
    title: 'Pay once',
    body: 'Bundles are a one-time purchase. No recurring charges.',
  },
  {
    icon: RefreshCw,
    title: 'Updated separately',
    body: 'Each product in a bundle receives its own version updates and security patches.',
  },
] as const;

export default async function BundlesPage() {
  const allProducts = await getProducts();
  const bundles = allProducts.filter((p) => p.is_bundle);
  const featured = bundles[0];

  return (
    <>
      <PageHeader
        kicker={`Bundles · ${bundles.length} available`}
        title="Related products, packaged together"
        lead="Bundles group our themes, plugins and starters that work well together, each with its own license key."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 space-y-24">
        {/* Featured bundle */}
        {featured && (
          <Frame className="cf-tray">
            <div className="cf-card grid grid-cols-1 lg:grid-cols-2 overflow-hidden">
              <div className="p-6 sm:p-10 flex flex-col justify-center">
                <p className="eyebrow text-[var(--brand)]">Featured bundle</p>
                <h2 className="mt-3 text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[var(--text-primary)]">
                  {featured.title}
                </h2>
                {featured.tagline && (
                  <p className="mt-3 text-[16px] leading-relaxed text-[var(--text-secondary)]">{featured.tagline}</p>
                )}
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <span className="text-3xl font-medium font-mono tabular-nums text-[var(--text-primary)]">
                    {featured.is_free || featured.price_inr <= 0
                      ? 'Free'
                      : `₹${(featured.price_inr / 100).toLocaleString('en-IN')}`}
                  </span>
                  <Button asChild variant="primary" className="h-11 px-6">
                    <Link href={`/products/${featured.slug}`}>
                      View bundle
                      <ArrowRight />
                    </Link>
                  </Button>
                </div>
              </div>
              <div className="relative aspect-video lg:aspect-auto lg:min-h-[320px] bg-[var(--surface)] border-t lg:border-t-0 lg:border-l border-dashed border-[var(--rail-strong)]">
                <SafeImage
                  src={featured.thumbnail_url}
                  alt={featured.title}
                  fill
                  placeholder="blur"
                  blurDataURL={DEFAULT_BLUR_DATA_URL}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </Frame>
        )}

        {/* All bundles */}
        <div>
          <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)] mb-6">All bundles</h2>
          {bundles.length === 0 ? (
            <Frame className="cf-tray">
              <div className="cf-card p-10 sm:p-14 text-center">
                <p className="text-xl font-medium text-[var(--text-primary)]">No bundles yet</p>
                <p className="mt-2 text-[var(--text-secondary)]">
                  We&apos;ll publish bundles once there are enough related products. Meanwhile, browse individual products.
                </p>
                <Button asChild variant="outline" className="mt-6 h-11 px-6">
                  <Link href="/marketplace">Open the marketplace</Link>
                </Button>
              </div>
            </Frame>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {bundles.map((bundle) => (
                <ProductCard key={bundle.id} {...bundle} />
              ))}
            </div>
          )}
        </div>

        {/* Value points */}
        <Frame>
          <ul className="cells grid-cols-1 md:grid-cols-3">
            {VALUE_POINTS.map(({ icon: Icon, title, body }) => (
              <li key={title} className="p-7 sm:p-8">
                <Icon className="w-5 h-5 text-[var(--text-primary)]" aria-hidden="true" />
                <h3 className="mt-6 text-[17px] font-semibold text-[var(--text-primary)]">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[var(--text-secondary)]">{body}</p>
              </li>
            ))}
          </ul>
        </Frame>

        {/* Longer explanation (kept for search) */}
        <div className="max-w-3xl mx-auto space-y-4 text-[16px] leading-relaxed text-[var(--text-secondary)]">
          <p>
            Bundles collect Wefik themes, plugins and starters that are designed to work together, so your studio can set
            up a client project with one purchase instead of several.
          </p>
          <p>
            Every product is written and maintained in-house by the team at{' '}
            <a href="https://wefik.in" target="_blank" rel="noreferrer" className={LINK}>
              Wefik Agency
            </a>
            . You get a license key for each product, updates, and direct support. Bundles include commercial rights under
            our{' '}
            <Link href="/license" className={LINK}>
              license agreement
            </Link>{' '}
            and are covered by our{' '}
            <Link href="/refunds" className={LINK}>
              refund policy
            </Link>
            .
          </p>
        </div>
      </div>
    </>
  );
}
