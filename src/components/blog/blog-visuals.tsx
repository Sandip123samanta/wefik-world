import { SafeImage } from '@/components/ui/safe-image';

/** True only for real, owned imagery — stock/Unsplash URLs are never shown. */
export function hasRealImage(url?: string): boolean {
  if (!url) return false;
  const t = url.trim();
  return Boolean(t) && !t.includes('unsplash.com') && !t.includes('placeholder');
}

/**
 * Typographic cover used when a post has no real cover image:
 * category label + title on the dot grid, in the site's own style.
 */
export function BlogCover({
  src,
  title,
  category,
  sizes,
  priority = false,
  className = '',
}: {
  src?: string;
  title: string;
  category: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (hasRealImage(src)) {
    return (
      <SafeImage
        src={src!}
        alt={title}
        fill
        priority={priority}
        sizes={sizes}
        className={`object-cover transition-transform duration-500 group-hover:scale-[1.03] ${className}`}
      />
    );
  }
  return (
    <div
      role="img"
      aria-label={title}
      className="absolute inset-0 bg-[var(--surface)] bg-dots flex flex-col justify-between p-6 sm:p-8"
    >
      <span className="eyebrow text-[var(--text-secondary)]">wefik.world / journal</span>
      <span className="max-w-[14ch] text-[28px] sm:text-[40px] leading-[1.02] font-medium tracking-[-0.04em] text-[var(--brand)]">
        {category}
      </span>
    </div>
  );
}

/** Author mark: real photo if one exists, otherwise initials (never a stock face). */
export function AuthorAvatar({ name, src, size = 36 }: { name: string; src?: string; size?: number }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
  return (
    <span
      className="relative shrink-0 inline-flex items-center justify-center rounded-full overflow-hidden border border-[var(--rail-strong)] bg-[var(--surface-2)] text-[var(--text-primary)] font-mono font-medium"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
    >
      {hasRealImage(src) ? <SafeImage src={src!} alt={name} fill className="object-cover" /> : <span aria-hidden="true">{initials}</span>}
    </span>
  );
}
