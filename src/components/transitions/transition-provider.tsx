'use client';

import React, { Suspense, createContext, useContext, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

interface TransitionContextType {
  navigate: (href: string) => void;
  startNavigationFeedback: () => void;
  isNavigating: boolean;
}

const TransitionContext = createContext<TransitionContextType>({
  navigate: () => {},
  startNavigationFeedback: () => {},
  isNavigating: false,
});

export function usePageTransition() {
  return useContext(TransitionContext);
}

function RouteChangeReset({ onRouteChange }: { onRouteChange: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    onRouteChange();
  }, [pathname, searchParams, onRouteChange]);

  return null;
}

/**
 * Non-blocking navigation feedback provider.
 * Never intercepts clicks, never calls preventDefault, and never delays router navigation.
 * Shows a slim top progress bar after 120ms if navigation is still pending, with a 400ms max fallback.
 */
export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);
  const [showProgressBar, setShowProgressBar] = useState(false);
  const showTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (showTimerRef.current) {
      clearTimeout(showTimerRef.current);
      showTimerRef.current = null;
    }
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  };

  const resetNavigationFeedback = React.useCallback(() => {
    clearTimers();
    queueMicrotask(() => {
      setIsNavigating(false);
      setShowProgressBar(false);
    });
  }, []);

  useEffect(() => clearTimers, []);

  const startNavigationFeedback = () => {
    clearTimers();
    setIsNavigating(true);

    showTimerRef.current = setTimeout(() => {
      setShowProgressBar(true);
    }, 120);

    fallbackTimerRef.current = setTimeout(() => {
      setIsNavigating(false);
      setShowProgressBar(false);
    }, 400);
  };

  const navigate = (href: string) => {
    startNavigationFeedback();
    router.push(href);
  };

  return (
    <TransitionContext.Provider value={{ navigate, startNavigationFeedback, isNavigating }}>
      <Suspense fallback={null}>
        <RouteChangeReset onRouteChange={resetNavigationFeedback} />
      </Suspense>
      {showProgressBar && (
        <div
          aria-hidden="true"
          className="fixed top-0 inset-x-0 h-0.5 z-50 pointer-events-none bg-[var(--brand)] opacity-90 transition-opacity duration-150"
        />
      )}
      {children}
    </TransitionContext.Provider>
  );
}
