import type { ReactNode } from 'react';

interface PageHeaderProps {
  kicker?: string;
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/**
 * Shared v3 page header: left-aligned, blueprint-grid backdrop, one short lead.
 * Long SEO copy belongs further down the page, not in the header.
 */
export function PageHeader({ kicker, title, lead, actions, className = '' }: PageHeaderProps) {
  return (
    <header className={`relative ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-14 sm:pt-24 sm:pb-20 text-center">
        {kicker && <p className="eyebrow text-[var(--brand)]">{kicker}</p>}
        <h1 className="mt-4 mx-auto max-w-4xl font-display text-[40px] sm:text-[60px] leading-[1.04] font-medium tracking-[-0.035em] text-[var(--text-primary)]">
          {title}
        </h1>
        {lead && (
          <p className="mt-5 mx-auto max-w-[58ch] text-lg leading-relaxed text-[var(--text-secondary)]">{lead}</p>
        )}
        {actions && <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{actions}</div>}
      </div>
    </header>
  );
}
