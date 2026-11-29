'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { SafeImage } from '@/components/ui/safe-image';
import { useRouter } from 'next/navigation';
import { Download, Loader2, ArrowUpRight, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { sanitizeUserFacingError } from '@/lib/sanitize';
import { ProductData } from '@/lib/data/products';
import { DEFAULT_BLUR_DATA_URL } from '@/lib/image-placeholder';

export function FreebieClaimCard({ product }: { product: ProductData }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  const handleClaim = async () => {
    setLoading(true);
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      toast.error('Please sign in to claim this free download', {
        action: {
          label: 'Sign In',
          onClick: () => router.push(`/login?redirect=/freebies`),
        },
      });
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/claim-free`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ product_id: product.id }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Claim failed');
      }

      toast.success('Successfully claimed! Your free license key is ready.');
      router.push('/dashboard/licenses');
    } catch (err: unknown) {
      const msg = sanitizeUserFacingError(err, 'Unable to claim free download. Please try again.');
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="group cf-card cf-card-hover flex flex-col overflow-hidden">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--surface)] border-b border-dashed border-[var(--rail-strong)]">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <SafeImage
            src={product.thumbnail_url}
            alt={product.title}
            fill
            placeholder="blur"
            blurDataURL={DEFAULT_BLUR_DATA_URL}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>
        <span className="absolute top-3 left-3 inline-flex items-center h-7 px-2.5 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-xs font-semibold font-mono">
          Free
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col gap-4">
        <div className="flex-1">
          <p className="eyebrow text-[var(--brand)] truncate">{product.category?.name || 'Free download'}</p>
          <Link href={`/products/${product.slug}`}>
            <h3 className="mt-2 text-xl font-medium tracking-[-0.02em] text-[var(--text-primary)] group-hover:text-[var(--brand)] transition-colors line-clamp-2">
              {product.title}
            </h3>
          </Link>
          {product.tagline && (
            <p className="mt-2 text-[15px] leading-relaxed text-[var(--text-secondary)] line-clamp-2">{product.tagline}</p>
          )}
          {product.rating_count > 0 && (
            <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)]">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
              <span className="font-semibold text-[var(--text-primary)]">{product.rating_avg.toFixed(1)}</span>
              <span>({product.rating_count})</span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={handleClaim} disabled={loading} variant="primary" className="flex-1 h-11">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Claim free license
          </Button>
          <Button asChild variant="outline" className="h-11 w-11 p-0" aria-label={`View ${product.title}`}>
            <Link href={`/products/${product.slug}`}>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
