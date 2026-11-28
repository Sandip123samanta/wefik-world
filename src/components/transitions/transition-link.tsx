'use client';

import React from 'react';
import Link, { LinkProps } from 'next/link';
import { usePathname } from 'next/navigation';
import { usePageTransition } from './transition-provider';
import { useLenis } from '@/components/providers/smooth-scroll-provider';

interface TransitionLinkProps extends LinkProps {
  children: React.ReactNode;
  className?: string;
  target?: string;
  rel?: string;
  id?: string;
  title?: string;
  'aria-label'?: string;
  'aria-current'?: 'page' | 'step' | 'location' | 'date' | 'time' | boolean;
}

/**
 * Standard Next.js Link wrapper.
 * Never calls preventDefault() on internal routes and never delays navigation behind animations.
 * Triggers immediate non-blocking top-bar feedback on click.
 */
export function TransitionLink({
  href,
  children,
  className,
  target,
  rel,
  id,
  title,
  'aria-label': ariaLabel,
  'aria-current': ariaCurrent,
  ...props
}: TransitionLinkProps) {
  const pathname = usePathname();
  const { startNavigationFeedback } = usePageTransition();
  const { scrollTo } = useLenis();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const hrefStr = href.toString();

    if (
      target === '_blank' ||
      hrefStr.startsWith('http://') ||
      hrefStr.startsWith('https://') ||
      hrefStr.startsWith('mailto:') ||
      hrefStr.startsWith('tel:') ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0
    ) {
      return;
    }

    if (hrefStr.startsWith('#')) {
      e.preventDefault();
      scrollTo(hrefStr);
      return;
    }

    if (hrefStr !== pathname) {
      startNavigationFeedback();
    }
  };

  return (
    <Link
      href={href}
      className={className}
      target={target}
      rel={rel}
      id={id}
      title={title}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
      onClick={handleClick}
      {...props}
    >
      {children}
    </Link>
  );
}
