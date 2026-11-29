'use client';

import React from 'react';
import { TransitionLink } from '@/components/transitions/transition-link';
import { SafeImage } from '@/components/ui/safe-image';
import { DEFAULT_BLUR_DATA_URL } from '@/lib/image-placeholder';
import { Layout, Plug, Code2, Layers, Package, ArrowUpRight } from 'lucide-react';

export interface ProductCardProps {
  id: string;
  title: string;
  slug: string;
  tagline?: string;
  price_inr: number; // in paise
  is_free?: boolean;
  is_featured?: boolean;
  is_bundle?: boolean;
  thumbnail_url?: string;
  category?: {
    name: string;
    slug: string;
  } | null;
  rating_avg?: number;
  rating_count?: number;
  tech_stack?: string[];
  isWishlisted?: boolean;
  layout?: 'vertical' | 'horizontal';
  priority?: boolean;
  sizes?: string;
  className?: string;
}

function isUsableImageUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.includes('placeholder') || trimmed.includes('images.unsplash.com')) return false;
  return true;
}

function formatPrice(priceInr: number, isFree: boolean): string {
  if (isFree || priceInr <= 0) return 'Free';
  return `₹${Math.round(priceInr / 100).toLocaleString('en-IN')}`;
}

function CategoryIcon({ slug }: { slug?: string }) {
  switch (slug) {
    case 'wordpress-themes':
      return <Layout className="w-6 h-6 text-[var(--brand)]" aria-hidden="true" />;
    case 'wordpress-plugins':
      return <Plug className="w-6 h-6 text-[var(--brand)]" aria-hidden="true" />;
    case 'templates-starters':
    case 'html-templates':
    case 'nextjs-templates':
      return <Code2 className="w-6 h-6 text-[var(--brand)]" aria-hidden="true" />;
    case 'bundles':
      return <Layers className="w-6 h-6 text-[var(--brand)]" aria-hidden="true" />;
    default:
      return <Package className="w-6 h-6 text-[var(--brand)]" aria-hidden="true" />;
  }
}

export function ProductCard({
  title,
  slug,
  tagline = '',
  price_inr,
  is_free = false,
  is_bundle = false,
  thumbnail_url,
  category,
  tech_stack = [],
  layout = 'vertical',
  priority = false,
  sizes,
  className = '',
}: ProductCardProps) {
  const showImage = isUsableImageUrl(thumbnail_url);
  const categoryLabel = category?.name || (is_bundle ? 'Bundle' : 'Digital Product');
  const cleanTagline = tagline.trim();
  const priceText = formatPrice(price_inr, is_free);
  const isFreeProduct = is_free || price_inr <= 0;
  const chips = tech_stack.filter(Boolean).slice(0, layout === 'horizontal' ? 4 : 3);
  const isHorizontal = layout === 'horizontal';
  const imageSizes =
    sizes ||
    (isHorizontal
      ? '(max-width: 1024px) 100vw, 55vw'
      : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw');

  const mediaBlock = (
    <div
      className={`relative w-full overflow-hidden bg-[var(--surface)] border-b border-dashed border-[var(--rail-strong)] ${
        isHorizontal
          ? 'aspect-[16/10] sm:aspect-auto sm:min-h-[300px] sm:col-span-7 sm:h-full sm:border-b-0 sm:border-r sm:border-dashed'
          : 'aspect-[16/10]'
      }`}
    >
      {showImage ? (
        <SafeImage
          src={thumbnail_url!}
          alt={title}
          fill
          priority={priority}
          placeholder="blur"
          blurDataURL={DEFAULT_BLUR_DATA_URL}
          sizes={imageSizes}
          className="object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
        />
      ) : (
        <div className="bg-grid w-full h-full flex flex-col items-start justify-between p-5">
          <div className="w-11 h-11 rounded-[var(--radius-sm)] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center">
            <CategoryIcon slug={category?.slug} />
          </div>
          <p className="font-display text-lg font-semibold tracking-tight text-[var(--text-primary)] line-clamp-2">
            {title}
          </p>
        </div>
      )}

      {/* Price tag floats on the media so it is visible at a glance */}
      <span
        className={`absolute top-3 left-3 inline-flex items-center h-7 px-2.5 rounded-full text-xs font-semibold font-mono tabular-nums backdrop-blur-md ${
          isFreeProduct
            ? 'bg-[var(--primary)] text-[var(--on-primary)]'
            : 'bg-[var(--surface)]/90 text-[var(--text-primary)] border border-[var(--border)]'
        }`}
      >
        {priceText}
      </span>
    </div>
  );

  const bodyBlock = (
    <div className={`p-5 sm:p-6 flex flex-col flex-1 ${isHorizontal ? 'sm:col-span-5 sm:justify-center' : ''}`}>
      <span className="eyebrow text-[var(--brand)] truncate mb-2">{categoryLabel}</span>

      <h3
        className={`font-display font-medium tracking-[-0.02em] text-[var(--text-primary)] leading-[1.15] mb-2 line-clamp-2 ${
          isHorizontal ? 'text-2xl sm:text-[28px]' : 'text-xl'
        }`}
      >
        {title}
      </h3>

      {cleanTagline ? (
        <p
          className={`text-[15px] leading-relaxed text-[var(--text-secondary)] mb-5 ${
            isHorizontal ? 'line-clamp-4' : 'line-clamp-2'
          }`}
        >
          {cleanTagline}
        </p>
      ) : (
        <div className="min-h-[1.5rem] mb-5" aria-hidden="true" />
      )}

      {chips.length > 0 && (
        <ul className="flex flex-wrap gap-1.5 mb-5" aria-label="Tech stack">
          {chips.map((chip) => (
            <li key={chip} className="meta-chip">
              {chip}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto pt-4 border-t border-dashed border-[var(--rail-strong)] flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-[var(--text-secondary)]">
          {isFreeProduct ? 'Free download' : 'Commercial license'}
        </span>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--brand)] transition-colors">
          {isFreeProduct ? 'Get it' : 'View'}
          <ArrowUpRight
            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </div>
  );

  return (
    <TransitionLink
      href={`/products/${slug}`}
      className={`group cf-card cf-card-hover overflow-hidden ${
        isHorizontal ? 'grid grid-cols-1 sm:grid-cols-12' : 'flex flex-col h-full'
      } ${className}`}
    >
      {mediaBlock}
      {bodyBlock}
    </TransitionLink>
  );
}

export function ProductCardSkeleton({ layout = 'vertical' }: { layout?: 'vertical' | 'horizontal' }) {
  return (
    <div
      aria-hidden="true"
      className={`cf-card overflow-hidden ${
        layout === 'horizontal' ? 'grid grid-cols-1 sm:grid-cols-12' : 'flex flex-col h-full'
      }`}
    >
      <div
        className={`aspect-[16/10] w-full bg-[var(--surface-2)] animate-pulse ${
          layout === 'horizontal' ? 'sm:col-span-7' : ''
        }`}
      />
      <div className={`p-5 flex flex-col flex-1 space-y-2.5 ${layout === 'horizontal' ? 'sm:col-span-5' : ''}`}>
        <div className="h-3.5 w-24 rounded bg-[var(--surface-2)] animate-pulse" />
        <div className="h-5 w-4/5 rounded bg-[var(--surface-2)] animate-pulse" />
        <div className="h-4 w-full rounded bg-[var(--surface-2)] animate-pulse" />
        <div className="mt-auto pt-3 border-t border-[var(--border)]">
          <div className="h-4 w-16 rounded bg-[var(--surface-2)] animate-pulse" />
        </div>
      </div>
    </div>
  );
}
