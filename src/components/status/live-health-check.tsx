'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';

type CheckState =
  | { kind: 'checking' }
  | { kind: 'up'; ms: number; at: string }
  | { kind: 'down'; at: string };

/** One real request to /api/health, timed from the visitor's browser. */
async function checkHealth(): Promise<CheckState> {
  const started = performance.now();
  try {
    const res = await fetch('/api/health', { cache: 'no-store' });
    const json = (await res.json()) as { status?: string };
    const ms = Math.round(performance.now() - started);
    const at = new Date().toLocaleTimeString();
    return res.ok && json.status === 'ok' ? { kind: 'up', ms, at } : { kind: 'down', at };
  } catch {
    return { kind: 'down', at: new Date().toLocaleTimeString() };
  }
}

/**
 * Real, in-browser check of the site's own /api/health endpoint.
 * Shows only what was actually measured: reachable or not, and the round-trip time.
 */
export function LiveHealthCheck() {
  const [state, setState] = useState<CheckState>({ kind: 'checking' });

  const run = useCallback(() => {
    setState({ kind: 'checking' });
    checkHealth().then(setState);
  }, []);

  // Initial state is already "checking"; state is only set when the result arrives.
  useEffect(() => {
    let cancelled = false;
    checkHealth().then((result) => {
      if (!cancelled) setState(result);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const dot =
    state.kind === 'up' ? 'bg-[var(--primary)]' : state.kind === 'down' ? 'bg-[var(--color-error)]' : 'bg-[var(--text-secondary)]';

  return (
    <div className="cf-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6" aria-live="polite">
      <div className="flex items-start gap-4">
        <span className={`mt-2 w-3 h-3 shrink-0 rounded-full ${dot}`} aria-hidden="true" />
        <div>
          <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
            {state.kind === 'checking' && 'Checking wefik.world…'}
            {state.kind === 'up' && 'wefik.world is up'}
            {state.kind === 'down' && 'wefik.world is not responding'}
          </h2>
          <p className="mt-1 text-[15px] text-[var(--text-secondary)]">
            {state.kind === 'checking' && 'Contacting the site from your browser.'}
            {state.kind === 'up' && `Responded in ${state.ms} ms from your browser, checked at ${state.at}.`}
            {state.kind === 'down' && `No healthy response from your browser at ${state.at}. If this persists, contact support.`}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={run}
        disabled={state.kind === 'checking'}
        className="shrink-0 inline-flex items-center gap-2 h-10 px-4 rounded-full border border-[var(--rail-strong)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-2)] disabled:opacity-50 transition-colors"
      >
        <RefreshCw className={`w-4 h-4 ${state.kind === 'checking' ? 'animate-spin' : ''}`} aria-hidden="true" />
        Check again
      </button>
    </div>
  );
}
