// Upstream: cosZone/astro-koharu, 329ce55513a8057708c93c11c5b8c096680ad83c.
// AGPL-3.0; modified 2026-11-07: imports adapted to local vendor directory.
/**
 * useMediaQuery Hook
 *
 * Hook for responding to media query changes (responsive breakpoints).
 * Uses useSyncExternalStore for optimal React 18+ compatibility.
 *
 * @example
 * ```tsx
 * function Component() {
 *   const isMobile = useMediaQuery('(max-width: 768px)');
 *   const isDesktop = useMediaQuery('(min-width: 1024px)');
 *   const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
 *
 *   return <div>{isMobile ? 'Mobile' : 'Desktop'}</div>;
 * }
 * ```
 */

import { useMemo, useSyncExternalStore } from "react";

/**
 * Hook for media query matching
 *
 * @param query - Media query string (e.g., "(max-width: 768px)")
 * @returns Whether the media query matches
 */
export function useMediaQuery(query: string): boolean {
	// Reuse the live query and subscription across unrelated renders and snapshot reads.
	const store = useMemo(() => {
		const mediaQuery =
			typeof window !== "undefined" && window.matchMedia
				? window.matchMedia(query)
				: null;
		return {
			subscribe(callback: () => void) {
				mediaQuery?.addEventListener("change", callback);
				return () => mediaQuery?.removeEventListener("change", callback);
			},
			getSnapshot: () => mediaQuery?.matches ?? false,
		};
	}, [query]);

	return useSyncExternalStore(
		store.subscribe,
		store.getSnapshot,
		() => false, // SSR snapshot - always false to avoid hydration mismatch
	);
}
