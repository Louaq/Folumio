/**
 * useHeadingClickHandler Hook
 *
 * Scrolls to the clicked TOC heading.
 *
 * @example
 * ```tsx
 * const onHeadingClick = useHeadingClickHandler();
 * ```
 */

import { lockHeadingTo } from './heading-scroll-lock';
import { getScrollBehavior } from './motion-level';
import { useCallback } from 'react';

export function useHeadingClickHandler(): (id: string) => void {
  return useCallback(
    (id: string) => {
      const element = document.getElementById(id);
      if (!element) return;

      // Pin the active heading until the smooth scroll settles
      lockHeadingTo(element);
      const offset = Number.parseFloat(getComputedStyle(element).scrollMarginTop);
      const top = window.scrollY + element.getBoundingClientRect().top - offset;
      window.scrollTo({ top, behavior: getScrollBehavior() });
    },
    [],
  );
}
