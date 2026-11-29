import React from 'react';
import { requireAdmin } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { ReviewAndLicenseModeration } from '@/components/admin/review-and-license-moderation';
import { MessageSquare } from 'lucide-react';

export const metadata = {
  title: 'Review Moderation & License Revocation — Admin',
};

interface DbReviewItem {
  id: string;
  rating: number;
  review_text: string | null;
  created_at: string;
  product: { title: string } | null;
  user: { email: string } | null;
}

export default async function AdminReviewsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data: reviews } = await supabase
    .from('reviews')
    .select(`
      id,
      rating,
      review_text,
      created_at,
      product:products(title),
      user:profiles(email)
    `)
    .order('created_at', { ascending: false })
    .returns<DbReviewItem[]>();

  const formattedReviews = (reviews || []).map((r) => ({
    id: r.id,
    rating: r.rating,
    review_text: r.review_text,
    created_at: r.created_at,
    product_title: r.product?.title || 'Product',
    user_email: r.user?.email || 'Anonymous Buyer',
  }));

  return (
    <div className="bg-[var(--surface)] p-6 sm:p-8 rounded-3xl border border-border shadow-xs space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <div>
          <h1 className="text-xl font-semibold text-ink tracking-tight flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-deep-green" />
            <span>Reviews Moderation & License Revocation</span>
          </h1>
          <p className="text-xs text-slate mt-1">
            Moderate public customer feedback and revoke compromised or refunded license credentials.
          </p>
        </div>
      </div>

      <ReviewAndLicenseModeration initialReviews={formattedReviews} />
    </div>
  );
}
