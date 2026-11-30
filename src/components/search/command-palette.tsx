'use client';

import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { Command } from 'cmdk';
import {
  Search,
  Package,
  Layers,
  FileCode,
  Tag,
  CreditCard,
  BookOpen,
  Sparkles,
  ShoppingBag,
  KeyRound,
  Download,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useCart } from '@/lib/cart-context';
import { usePageTransition } from '@/components/transitions/transition-provider';
import { useLenis } from '@/components/providers/smooth-scroll-provider';
import { Frame } from '@/components/layout/frame';

/**
 * P0-3 FIX — Root cause: cmdk v1's Command root `value` prop controls the
 * *selected item*, not search text. Passing `search` as the root `value`
 * caused a render cascade: every keystroke set a new "selected" value →
 * cmdk fired onValueChange → state update → re-render → loop.
 *
 * Fix: removed value/onValueChange from Command root entirely.
 * cmdk manages its own selection state internally.
 * Search text is controlled only via Command.Input value/onValueChange.
 *
 * Secondary fixes:
 * - 200ms debounce on product filtering to reduce churn
 * - Scroll-lock effect guarded to only fire on open→closed transitions
 * - Lazy-mount: the heavy list is only rendered when `open` is true (already
 *   handled by early-return on `!open`, but we now also reset search on close)
 */

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [products, setProducts] = useState<Array<{ id: string; title: string; slug: string; tagline: string; price_inr: number; is_free: boolean }>>([]);
  const productsLoadedRef = useRef(false);
  const { setIsOpen: setCartOpen } = useCart();
  const { navigate } = usePageTransition();
  const { stopScroll, startScroll } = useLenis();
  const wasOpenRef = useRef(false);

  const handleClose = useCallback(() => {
    setOpen(false);
    setSearch('');
    setDebouncedSearch('');
  }, []);

  // 200ms debounce on search text for product filtering
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 200);
    return () => clearTimeout(timer);
  }, [search]);

  // Scroll lock: only call stop/start on actual open-state transitions
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      stopScroll('command-palette');
    } else if (!open && wasOpenRef.current) {
      startScroll('command-palette');
    }
    wasOpenRef.current = open;
  }, [open, stopScroll, startScroll]);

  // Toggle on Cmd+K or Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => {
          if (prev) {
            setSearch('');
            setDebouncedSearch('');
          }
          return !prev;
        });
      }
    };

    const handleCustomOpen = () => setOpen(true);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('wfk-open-cmdk', handleCustomOpen);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wfk-open-cmdk', handleCustomOpen);
    };
  }, []);

  const handleSelect = useCallback((callback: () => void) => {
    handleClose();
    callback();
  }, [handleClose]);

  // Fetch live published products once when palette opens
  useEffect(() => {
    if (!open || productsLoadedRef.current) return;
    productsLoadedRef.current = true;
    const supabase = createClient();
    supabase
      .from('products')
      .select('id, title, slug, tagline, price_inr, is_free')
      .eq('status', 'published')
      .order('is_featured', { ascending: false })
      .limit(20)
      .then(({ data }) => {
        if (data) setProducts(data);
      });
  }, [open]);

  // Debounced product filtering
  const filteredProducts = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    if (!q) return products.slice(0, 5);
    return products.filter((p) =>
      p.title.toLowerCase().includes(q) ||
      (p.tagline && p.tagline.toLowerCase().includes(q))
    ).slice(0, 5);
  }, [debouncedSearch, products]);

  // Lazy-mount: don't render the heavy dialog at all when closed
  if (!open) return null;

  const query = search.trim();
  const showProducts = Boolean(query) || filteredProducts.length > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      data-lenis-prevent
      className="fixed inset-0 z-[99999] bg-[var(--bg)]/70 backdrop-blur-md flex items-start justify-center p-4 pt-16 sm:pt-24 animate-in fade-in duration-150"
      onClick={handleClose}
    >
      <div className="w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
        <Frame className="bg-[var(--bg)] shadow-2xl">
          {/* P0-3 FIX: No value/onValueChange on Command root — let cmdk manage selection */}
          <Command className="w-full font-sans" loop>
            {/* Input */}
            <div className="flex items-center gap-3 px-5 h-16 border-b border-dashed border-[var(--rail-strong)]">
              <Search className="w-5 h-5 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
              <Command.Input
                autoFocus
                value={search}
                onValueChange={setSearch}
                placeholder="Search products, pages and actions"
                className="w-full h-full text-[16px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] bg-transparent focus:outline-none"
              />
              <button
                type="button"
                onClick={handleClose}
                className="shrink-0 h-7 px-2.5 rounded-full border border-[var(--rail-strong)] text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                esc
              </button>
            </div>

            {/* Results */}
            <Command.List
              data-lenis-prevent
              className="max-h-[min(60vh,440px)] overflow-y-auto overscroll-contain p-2 [&_[cmdk-group]+[cmdk-group]]:mt-1 [&_[cmdk-group]+[cmdk-group]]:pt-1 [&_[cmdk-group]+[cmdk-group]]:border-t [&_[cmdk-group]+[cmdk-group]]:border-dashed [&_[cmdk-group]+[cmdk-group]]:border-[var(--rail-strong)]"
            >
              <Command.Empty className="py-12 text-center">
                <p className="text-[15px] text-[var(--text-primary)]">No results for &ldquo;{query}&rdquo;</p>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">Try a product name, or press Enter to search the marketplace.</p>
              </Command.Empty>

              {showProducts && (
                <Command.Group heading="Products" className={GROUP_CLASS}>
                  {query && (
                    <PaletteItem
                      value={`search-marketplace-${query}`}
                      icon={Search}
                      label={`Search the marketplace for “${query}”`}
                      onSelect={() => handleSelect(() => navigate(`/marketplace?q=${encodeURIComponent(query)}`))}
                    />
                  )}
                  {filteredProducts.map((p) => (
                    <PaletteItem
                      key={p.id}
                      value={`product-${p.slug} ${p.title}`}
                      icon={Package}
                      label={p.title}
                      hint={p.tagline}
                      meta={p.is_free ? 'Free' : `₹${Math.round(p.price_inr / 100).toLocaleString('en-IN')}`}
                      onSelect={() => handleSelect(() => navigate(`/products/${p.slug}`))}
                    />
                  ))}
                </Command.Group>
              )}

              <Command.Group heading="Pages" className={GROUP_CLASS}>
                <PaletteItem icon={Layers} label="Marketplace" onSelect={() => handleSelect(() => navigate('/marketplace'))} />
                <PaletteItem icon={FileCode} label="WordPress themes" onSelect={() => handleSelect(() => navigate('/wordpress-themes'))} />
                <PaletteItem icon={Package} label="WordPress plugins" onSelect={() => handleSelect(() => navigate('/wordpress-plugins'))} />
                <PaletteItem icon={Tag} label="Bundles" onSelect={() => handleSelect(() => navigate('/bundles'))} />
                <PaletteItem icon={Sparkles} label="Free downloads" onSelect={() => handleSelect(() => navigate('/freebies'))} />
                <PaletteItem icon={CreditCard} label="Pricing and membership" onSelect={() => handleSelect(() => navigate('/pricing'))} />
                <PaletteItem icon={BookOpen} label="Blog" onSelect={() => handleSelect(() => navigate('/blog'))} />
              </Command.Group>

              <Command.Group heading="Actions" className={GROUP_CLASS}>
                <PaletteItem icon={ShoppingBag} label="Open cart" onSelect={() => handleSelect(() => setCartOpen(true))} />
                <PaletteItem icon={KeyRound} label="My license keys" onSelect={() => handleSelect(() => navigate('/dashboard/licenses'))} />
                <PaletteItem icon={Download} label="My downloads" onSelect={() => handleSelect(() => navigate('/dashboard/downloads'))} />
                <PaletteItem icon={ShieldAlert} label="Admin console" onSelect={() => handleSelect(() => navigate('/admin'))} />
              </Command.Group>
            </Command.List>

            {/* Footer: keyboard hints */}
            <div className="flex items-center gap-4 px-5 h-11 border-t border-dashed border-[var(--rail-strong)] text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Kbd>↑</Kbd>
                <Kbd>↓</Kbd>
                navigate
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Kbd>↵</Kbd>
                open
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Kbd>esc</Kbd>
                close
              </span>
            </div>
          </Command>
        </Frame>
      </div>
    </div>
  );
}

/* Group heading styled via cmdk's [cmdk-group-heading] attribute so it never leaks into items */
const GROUP_CLASS =
  'py-1 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-2 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-[var(--text-secondary)]';

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-[5px] border border-[var(--rail-strong)] bg-[var(--surface)] font-mono text-xs text-[var(--text-primary)]">
      {children}
    </kbd>
  );
}

function PaletteItem({
  icon: Icon,
  label,
  hint,
  meta,
  value,
  onSelect,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  hint?: string;
  meta?: string;
  value?: string;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      value={value ?? label}
      onSelect={onSelect}
      className="group/item relative flex items-center gap-3 min-h-11 px-3 py-2 rounded-[6px] cursor-pointer text-[var(--text-primary)] transition-colors data-[selected=true]:bg-[var(--surface-2)]"
    >
      {/* Lime marker on the selected row */}
      <span
        aria-hidden="true"
        className="absolute left-0 top-2 bottom-2 w-[2px] rounded-full bg-[var(--primary)] opacity-0 group-data-[selected=true]/item:opacity-100"
      />
      <span className="shrink-0 w-8 h-8 rounded-[6px] border border-[var(--rail-strong)] bg-[var(--surface)] flex items-center justify-center text-[var(--text-secondary)] group-data-[selected=true]/item:text-[var(--brand)]">
        <Icon className="w-4 h-4" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] font-medium truncate">{label}</span>
        {hint && <span className="block text-xs text-[var(--text-secondary)] truncate">{hint}</span>}
      </span>
      {meta && <span className="shrink-0 text-xs font-mono text-[var(--brand)]">{meta}</span>}
      <ArrowRight
        className="shrink-0 w-4 h-4 text-[var(--text-secondary)] opacity-0 -translate-x-1 transition-[opacity,transform] group-data-[selected=true]/item:opacity-100 group-data-[selected=true]/item:translate-x-0"
        aria-hidden="true"
      />
    </Command.Item>
  );
}

export function openCommandPalette() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('wfk-open-cmdk'));
  }
}
