'use client';

import React, { useState } from 'react';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { Frame } from '@/components/layout/frame';

interface RazorpayPaymentResponse {
  razorpay_payment_id?: string;
  razorpay_order_id?: string;
  razorpay_signature?: string;
}

interface PlanProps {
  plan: 'monthly' | 'lifetime';
  name: string;
  price_inr: number; // in paise
  interval: string;
  description: string;
  features: string[];
}

interface MembershipPricingCardsProps {
  plans: PlanProps[];
}

export function MembershipPricingCards({ plans }: MembershipPricingCardsProps) {
  const router = useRouter();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const supabase = createClient();

  const handleSelectPlan = async (plan: PlanProps) => {
    setLoadingPlan(plan.plan);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      toast.error('Please sign in or create an account to start a membership', {
        action: {
          label: 'Sign In',
          onClick: () => router.push(`/login?redirect=/pricing`),
        },
      });
      setLoadingPlan(null);
      return;
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder-project.supabase.co';

    try {
      if (plan.plan === 'monthly') {
        // Recurring Razorpay Subscription via create-subscription
        const res = await fetch(`${supabaseUrl}/functions/v1/create-subscription`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to initialize subscription');
        }

        if (!window.Razorpay) {
          throw new Error('Payment gateway not loaded. Please refresh.');
        }

        const options = {
          key: data.key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          subscription_id: data.subscription_id,
          name: 'Wefik World',
          description: 'All-Access Monthly Membership',
          handler: function (_response: RazorpayPaymentResponse) {
            toast.success('Subscription activated successfully!');
            router.push('/dashboard/membership');
          },
          prefill: {
            name: session.user?.user_metadata?.full_name || '',
            email: session.user?.email || '',
          },
          theme: {
            color: '#4F741B',
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        // Lifetime Deal one-time order via create-order
        const res = await fetch(`${supabaseUrl}/functions/v1/create-order`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            kind: 'membership',
            plan: 'lifetime',
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to initialize lifetime order');
        }

        if (!window.Razorpay) {
          throw new Error('Payment gateway not loaded. Please refresh.');
        }

        const options = {
          key: data.key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount: data.amount,
          currency: 'INR',
          name: 'Wefik World',
          description: 'Lifetime Deal All-Access Membership',
          order_id: data.razorpay_order_id,
          handler: function (_response: RazorpayPaymentResponse) {
            toast.success('Lifetime membership payment successful!');
            router.push(`/order-success?order_id=${data.order_id}`);
          },
          prefill: {
            name: session.user?.user_metadata?.full_name || '',
            email: session.user?.email || '',
          },
          theme: {
            color: '#4F741B',
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Membership initiation error';
      toast.error(msg);
    } finally {
      setLoadingPlan(null);
    }
  };

  const monthlyPlan = plans.find((p) => p.plan === 'monthly') || {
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
  };

  const lifetimePlan = plans.find((p) => p.plan === 'lifetime') || {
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
  };

  const tiers = [
    {
      key: 'free',
      name: 'Free',
      blurb: 'For trying our products before you buy anything.',
      price: '₹0',
      unit: 'forever',
      note: 'No card required.',
      features: ['Every free product', 'License key on claim', 'Commercial use allowed'],
    },
    {
      key: monthlyPlan.plan,
      name: monthlyPlan.name,
      blurb: monthlyPlan.description,
      price: `₹${(monthlyPlan.price_inr / 100).toLocaleString('en-IN')}`,
      unit: '/month',
      note: 'Cancel anytime. Covered by our 7-day defect guarantee.',
      features: monthlyPlan.features,
      plan: monthlyPlan,
      cta: 'Become a monthly member',
    },
    {
      key: lifetimePlan.plan,
      name: lifetimePlan.name,
      blurb: lifetimePlan.description,
      price: `₹${(lifetimePlan.price_inr / 100).toLocaleString('en-IN')}`,
      unit: 'one-time',
      note: 'Pay once. Covered by our 7-day defect guarantee.',
      features: lifetimePlan.features,
      plan: lifetimePlan,
      cta: 'Choose lifetime access',
      badge: 'Best value',
    },
  ];

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <Frame className="cf-tray">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {tiers.map((tier) => (
            <div key={tier.key} className="cf-card cf-card-hover flex flex-col p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-[19px] font-medium text-[var(--text-primary)]">{tier.name}</h3>
                {'badge' in tier && tier.badge && (
                  <span className="shrink-0 inline-flex items-center gap-1 h-6 px-2 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-[11px] font-semibold">
                    <Sparkles className="w-3 h-3" aria-hidden="true" />
                    {tier.badge}
                  </span>
                )}
              </div>
              <p className="mt-1 text-[15px] leading-snug text-[var(--text-secondary)] min-h-[2.75rem]">{tier.blurb}</p>

              <p className="mt-6 flex items-baseline gap-1.5 text-[var(--text-primary)]">
                <span className="text-4xl font-medium tracking-[-0.03em] font-mono tabular-nums">{tier.price}</span>
                <span className="text-sm text-[var(--text-secondary)]">{tier.unit}</span>
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{tier.note}</p>

              <div className="mt-6">
                {'plan' in tier && tier.plan ? (
                  <Button
                    onClick={() => handleSelectPlan(tier.plan)}
                    disabled={loadingPlan === tier.plan.plan}
                    variant={'badge' in tier ? 'primary' : 'outline'}
                    className="w-full h-11"
                  >
                    {loadingPlan === tier.plan.plan && <Loader2 className="w-4 h-4 animate-spin" />}
                    {tier.cta}
                  </Button>
                ) : (
                  <Button asChild variant="outline" className="w-full h-11">
                    <a href="/freebies">Get free products</a>
                  </Button>
                )}
              </div>

              <ul className="mt-6 pt-5 border-t border-dashed border-[var(--rail-strong)] space-y-3">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex gap-2.5 text-[15px] text-[var(--text-secondary)]">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Frame>
    </>
  );
}
