import React from 'react';
import Link from 'next/link';
import { SafeImage } from '@/components/ui/safe-image';
import { SEED_POSTS } from '@/lib/sanity/seed-posts';
import { ArrowRight, Clock } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Frame } from '@/components/layout/frame';

export const metadata = {
  title: 'Engineering & Design Blog — wefik.world',
  description:
    'In-depth technical guides on WordPress Full-Site Editing, Gutenberg block patterns, performance optimization, and Next.js templates by Wefik engineers.',
};

export default function BlogIndexPage() {
  const posts = SEED_POSTS;
  const featuredPost = posts[0];
  const remainingPosts = posts.slice(1);

  return (
    <>
      <PageHeader
        kicker="Journal"
        title="The Wefik World Journal"
        lead="Guides, benchmarks and lessons from building WordPress themes and web starters for real client work."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 space-y-20">
        {/* Featured post */}
        {featuredPost && (
          <Frame className="cf-tray">
            <article className="group cf-card cf-card-hover grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
              <Link
                href={`/blog/${featuredPost.slug}`}
                className="lg:col-span-7 relative block aspect-[16/10] bg-[var(--surface)] border-b lg:border-b-0 lg:border-r border-dashed border-[var(--rail-strong)] overflow-hidden"
              >
                <SafeImage
                  src={featuredPost.coverImage}
                  alt={featuredPost.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </Link>

              <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-center">
                <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                  <span className="eyebrow text-[var(--brand)]">{featuredPost.category}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" /> {featuredPost.readTime}
                  </span>
                </div>
                <Link href={`/blog/${featuredPost.slug}`}>
                  <h2 className="mt-4 text-2xl sm:text-3xl font-medium tracking-[-0.025em] leading-tight text-[var(--text-primary)] group-hover:text-[var(--brand)] transition-colors">
                    {featuredPost.title}
                  </h2>
                </Link>
                <p className="mt-3 text-[15px] leading-relaxed text-[var(--text-secondary)] line-clamp-3">
                  {featuredPost.excerpt}
                </p>

                <div className="mt-8 pt-5 border-t border-dashed border-[var(--rail-strong)] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-9 h-9 rounded-full overflow-hidden bg-[var(--surface)] border border-[var(--rail-strong)] shrink-0">
                      <SafeImage src={featuredPost.author.avatar} alt={featuredPost.author.name} fill className="object-cover" />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-sm font-medium text-[var(--text-primary)] truncate">
                        {featuredPost.author.name}
                      </span>
                      <span className="block text-xs text-[var(--text-secondary)] truncate">{featuredPost.author.role}</span>
                    </div>
                  </div>
                  <Link
                    href={`/blog/${featuredPost.slug}`}
                    className="shrink-0 inline-flex items-center gap-1.5 h-10 px-4 rounded-full border border-[var(--rail-strong)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-2)] transition-colors"
                  >
                    Read article
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </article>
          </Frame>
        )}

        {/* Recent articles */}
        <div>
          <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)] mb-6">Recent articles</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {remainingPosts.map((post) => (
              <article key={post.id} className="group cf-card cf-card-hover flex flex-col overflow-hidden">
                <Link
                  href={`/blog/${post.slug}`}
                  className="relative block aspect-[16/9] bg-[var(--surface)] border-b border-dashed border-[var(--rail-strong)] overflow-hidden"
                >
                  <SafeImage
                    src={post.coverImage}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </Link>

                <div className="p-6 flex-1">
                  <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                    <span className="eyebrow text-[var(--brand)]">{post.category}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" /> {post.readTime}
                    </span>
                  </div>
                  <Link href={`/blog/${post.slug}`}>
                    <h3 className="mt-3 text-xl font-medium tracking-[-0.02em] leading-snug text-[var(--text-primary)] group-hover:text-[var(--brand)] transition-colors">
                      {post.title}
                    </h3>
                  </Link>
                  <p className="mt-2 text-[15px] leading-relaxed text-[var(--text-secondary)] line-clamp-3">{post.excerpt}</p>
                </div>

                <div className="px-6 py-4 border-t border-dashed border-[var(--rail-strong)] flex items-center justify-between text-sm">
                  <span className="text-[var(--text-secondary)]">{post.author.name}</span>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)] hover:text-[var(--brand)] transition-colors"
                  >
                    Read more
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
