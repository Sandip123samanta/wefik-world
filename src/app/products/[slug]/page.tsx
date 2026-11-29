import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Metadata } from 'next';
import { getProductBySlug, getProducts } from '@/lib/data/products';
import { ProductDetailView } from '@/components/marketplace/product-detail-view';
import { ProductCard } from '@/components/marketplace/product-card';
import { PageContainer } from '@/components/layout/page-container';
import { createClient } from '@/lib/supabase/server';

export const revalidate = 3600;

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({
    slug: p.slug,
  }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: 'Product Not Found',
    };
  }

  const categoryName = product.category?.name || (product.is_bundle ? 'Bundle' : 'Digital Product');
  const priceFormatted = product.is_free ? 'Free' : `₹${Math.round(product.price_inr / 100)}`;
  const primaryUseCase = product.primary_use_case || 'Agencies & Professionals';
  const fallbackTitle = `${product.title} – ${categoryName} for ${primaryUseCase} | Wefik.world`;
  const fallbackDescription = `${product.tagline || product.title}. Single & unlimited licenses from ${priceFormatted}. Instant download, lifetime updates.`;

  const title = product.seo_title || fallbackTitle;
  const description = product.seo_description || fallbackDescription;
  const canonicalUrl = `https://www.wefik.world/products/${product.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      images: [{ url: product.thumbnail_url }],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [product.thumbnail_url],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  // Fetch related products from same category or fallback
  const allProducts = await getProducts();
  const relatedProducts = allProducts
    .filter((p) => p.id !== product.id && p.category?.slug === product.category?.slug)
    .slice(0, 3);

  // Fallback if less than 3 in category
  const fillProducts =
    relatedProducts.length < 3
      ? allProducts.filter((p) => p.id !== product.id).slice(0, 3)
      : relatedProducts;

  // Fetch initial reviews for this product from the database
  const supabase = await createClient();
  const { data: reviewsData } = await supabase
    .from('reviews')
    .select(`
      id,
      rating,
      review_text,
      created_at,
      profile:profiles(full_name, email)
    `)
    .eq('product_id', product.id)
    .eq('is_approved', true)
    .order('created_at', { ascending: false })
    .limit(20);

  interface ReviewRow {
    id: string;
    rating: number;
    review_text: string | null;
    created_at: string;
    profile: { full_name: string | null; email: string } | null;
  }

  const initialReviews = ((reviewsData || []) as unknown as ReviewRow[]).map((r) => ({
    id: r.id,
    rating: r.rating,
    review_text: r.review_text,
    created_at: r.created_at,
    profile: r.profile,
  }));

  // JSON-LD Schemas
  const images = [product.thumbnail_url, ...(product.gallery_urls || [])].filter(
    (u): u is string => Boolean(u && typeof u === 'string' && u.trim() && !u.includes('placeholder'))
  );
  const hasRealReviews = initialReviews.length > 0 && product.rating_count > 0 && product.rating_avg > 0;

  const productJsonLd = {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: product.title,
    ...(images.length > 0 ? { image: images } : {}),
    description: product.tagline,
    sku: product.id,
    brand: {
      '@type': 'Brand',
      name: 'Wefik World',
    },
    offers: {
      '@type': 'Offer',
      url: `https://www.wefik.world/products/${product.slug}`,
      priceCurrency: 'INR',
      price: (product.price_inr / 100).toFixed(2),
      availability: 'https://schema.org/InStock',
    },
    ...(hasRealReviews
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating_avg.toFixed(1),
            reviewCount: initialReviews.length,
          },
        }
      : {}),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://www.wefik.world',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Marketplace',
        item: 'https://www.wefik.world/marketplace',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.title,
        item: `https://www.wefik.world/products/${product.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <PageContainer className="py-8 sm:py-12 lg:py-14">
        {/* Single Unified Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <Link href="/" className="hover:text-[var(--text-primary)] transition-colors">Home</Link>
          <span className="text-[var(--border)]">/</span>
          <Link href="/marketplace" className="hover:text-[var(--text-primary)] transition-colors">Marketplace</Link>
          <span className="text-[var(--border)]">/</span>
          {product.category?.name && (
            <>
              <Link
                href={`/marketplace?category=${product.category.slug}`}
                className="hover:text-[var(--text-primary)] transition-colors hidden sm:inline"
              >
                {product.category.name}
              </Link>
              <span className="text-[var(--border)] hidden sm:inline">/</span>
            </>
          )}
          <span className="text-[var(--text-primary)] font-semibold truncate max-w-[200px] sm:max-w-md" title={product.title}>
            {product.title}
          </span>
        </nav>

        {/* Interactive Client Product View */}
        <ProductDetailView product={product} initialReviews={initialReviews} />

        {/* Related Products Grid */}
        <div className="mt-20 pt-12 border-t border-border space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-ink tracking-tight">
                Related Digital Products
              </h2>
              <p className="text-xs text-slate mt-1">
                More tools and templates designed to complement {product.title}.
              </p>
            </div>
            <Link
              href="/marketplace"
              className="text-xs font-bold text-deep-green hover:underline"
            >
              Browse All Products
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {fillProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                id={rel.id}
                title={rel.title}
                slug={rel.slug}
                tagline={rel.tagline}
                price_inr={rel.price_inr}
                is_free={rel.is_free}
                is_featured={rel.is_featured}
                is_bundle={rel.is_bundle}
                thumbnail_url={rel.thumbnail_url}
                category={rel.category}
                rating_avg={rel.rating_avg}
                rating_count={rel.rating_count}
                tech_stack={rel.tech_stack}
              />
            ))}
          </div>
        </div>
      </PageContainer>
    </>
  );
}
