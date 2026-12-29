import { useCallback, useEffect, useRef } from 'react';

export type QueryValues = Record<string, string | null | undefined>;

/**
 * Reads initial URL query parameters on mount and keeps them in sync via history.replaceState.
 * Only writes after `enabled` is true so initial hydration never clobbers incoming links.
 */
export function readQueryParams(): URLSearchParams {
  if (typeof window === 'undefined') return new URLSearchParams();
  return new URLSearchParams(window.location.search);
}

export function useSyncQueryParams(values: QueryValues, enabled = true): void {
  const serialized = JSON.stringify(values);
  const lastRef = useRef<string | null>(null);

  const apply = useCallback(() => {
    if (typeof window === 'undefined' || !enabled) return;
    if (lastRef.current === serialized) return;
    lastRef.current = serialized;

    const parsed = JSON.parse(serialized) as QueryValues;
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(parsed)) {
      if (value) params.set(key, value);
    }
    const query = params.toString();
    const next = query ? `?${query}` : window.location.pathname;
    window.history.replaceState(null, '', next);
  }, [serialized, enabled]);

  useEffect(() => {
    apply();
  }, [apply]);
}

export function buildQueryUrl(pathname: string, values: QueryValues): string {
  const origin = typeof window === 'undefined' ? '' : window.location.origin;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return `${origin}${pathname}${query ? `?${query}` : ''}`;
}
