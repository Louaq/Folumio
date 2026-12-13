let mediaQuery: MediaQueryList | undefined;

export function getScrollBehavior(): ScrollBehavior {
  if (typeof document === 'undefined') return 'instant';
  mediaQuery ??= window.matchMedia('(prefers-reduced-motion: reduce)');
  return mediaQuery.matches ? 'instant' : 'smooth';
}
