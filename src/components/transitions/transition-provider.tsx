'use client';

import React, { Suspense, createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

interface TransitionContextType {
  navigate: (href: string) => void;
  startNavigationFeedback: () => void;
  cancelNavigationFeedback: () => void;
  isNavigating: boolean;
}

const TransitionContext = createContext<TransitionContextType>({
  navigate: () => {},
  startNavigationFeedback: () => {},
  cancelNavigationFeedback: () => {},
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

const PROGRESS_SHOW_DELAY_MS = 80;
const PROGRESS_SAFETY_CAP_MS = 10_000;

/**
 * Non-blocking navigation feedback provider.
 * Never intercepts clicks, never calls preventDefault, and never delays router navigation.
 * Shows a slim top progress bar after 80ms and keeps it visible until the route commits
 * (or up to a 10s safety cap / explicit cancel).
 */
export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);
  const [showProgressBar, setShowProgressBar] = useState(false);
  const showTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (showTimerRef.current) {
      clearTimeout(showTimerRef.current);
      showTimerRef.current = null;
    }
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const resetNavigationFeedback = useCallback(() => {
    clearTimers();
    queueMicrotask(() => {
      setIsNavigating(false);
      setShowProgressBar(false);
    });
  }, [clearTimers]);

  useEffect(() => {
    const onErrorOrPopState = () => resetNavigationFeedback();
    window.addEventListener('popstate', onErrorOrPopState);
    window.addEventListener('unhandledrejection', onErrorOrPopState);
    return () => {
      clearTimers();
      window.removeEventListener('popstate', onErrorOrPopState);
      window.removeEventListener('unhandledrejection', onErrorOrPopState);
    };
  }, [clearTimers, resetNavigationFeedback]);

  const startNavigationFeedback = useCallback(() => {
    clearTimers();
    setIsNavigating(true);

    showTimerRef.current = setTimeout(() => {
      setShowProgressBar(true);
    }, PROGRESS_SHOW_DELAY_MS);

    safetyTimerRef.current = setTimeout(() => {
      setIsNavigating(false);
      setShowProgressBar(false);
    }, PROGRESS_SAFETY_CAP_MS);
  }, [clearTimers]);

  const navigate = useCallback(
    (href: string) => {
      startNavigationFeedback();
      router.push(href);
    },
    [router, startNavigationFeedback]
  );

  return (
    <TransitionContext.Provider
      value={{
        navigate,
        startNavigationFeedback,
        cancelNavigationFeedback: resetNavigationFeedback,
        isNavigating,
      }}
    >
      <Suspense fallback={null}>
        <RouteChangeReset onRouteChange={resetNavigationFeedback} />
      </Suspense>
      {showProgressBar && (
        <div
          role="progressbar"
          aria-label="Page loading"
          data-testid="nav-progress-bar"
          className="fixed top-0 inset-x-0 h-0.5 z-50 pointer-events-none bg-[var(--brand)] opacity-90 transition-opacity duration-150"
        />
      )}
      {children}
    </TransitionContext.Provider>
  );
}
