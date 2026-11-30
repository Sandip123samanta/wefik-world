import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { GLOSSARY_TERMS } from '@/lib/seo/programmatic-data';

export const metadata: Metadata = {
  title: 'Web development and WordPress glossary — Complete Index | Wefik.world',
  description:
    'Comprehensive technical glossary of web development, WordPress architecture, speed optimization, and licensing terms for developers and agencies.',
  alternates: {
    canonical: 'https://www.wefik.world/glossary',
  },
};

export default function GlossaryIndexPage() {
  const terms = Object.values(GLOSSARY_TERMS);

  return (
    <div className="w-full min-h-screen py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-2 text-xs text-slate mb-6">
          <Link href="/" className="hover:text-ink transition-colors">Home</Link>
          <span>/</span>
          <span className="text-ink font-semibold">Glossary</span>
        </nav>

        <div className="text-center mb-12">
          <span className="eyebrow text-[var(--brand)]">
            Developer Knowledge Base
          </span>
          <h1 className="text-[36px] sm:text-[52px] leading-[1.05] font-medium text-ink tracking-[-0.035em] mt-2 mb-4">
            Web development and WordPress glossary
          </h1>
          <p className="text-slate max-w-2xl mx-auto text-[15px] leading-relaxed">
            Clear, authoritative definitions and practical code implementations of modern web engineering, licensing, and optimization concepts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {terms.map((t) => (
            <Link
              key={t.slug}
              href={`/glossary/${t.slug}`}
              className="cf-card p-6 hover:border-deep-green shadow-2xs transition-all group flex flex-col justify-between"
            >
              <div>
                <h2 className="text-base font-semibold text-ink group-hover:text-deep-green transition-colors mb-2">
                  {t.term}
                </h2>
                <p className="text-slate line-clamp-3 mb-4 text-[15px] leading-relaxed">
                  {t.definition}
                </p>
              </div>
              <span className="text-xs font-semibold text-deep-green flex items-center gap-1">
                <span>Read Full Guide</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
