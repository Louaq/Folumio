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
import { useCallback, useEffect, useRef } from 'react';

export function useHeadingClickHandler(): (id: string) => void {
  const stopTracking = useRef<(() => void) | null>(null);
  useEffect(() => () => stopTracking.current?.(), []);

  return useCallback(
    (id: string) => {
      stopTracking.current?.();
      const element = document.getElementById(id);
      const article = element?.closest('article');
      if (!element || !article) return;

      const behavior = getScrollBehavior();
      let lastTop: number | undefined;
      const scrollToHeading = () => {
        const offset = Number.parseFloat(getComputedStyle(element).scrollMarginTop);
        const top = Math.round(window.scrollY + element.getBoundingClientRect().top - offset);
        if (top === lastTop) return;
        lastTop = top;
        window.scrollTo({ top, behavior });
      };
      const pendingImages = Array.from(article.querySelectorAll('img')).filter((image) =>
        !image.complete && !image.naturalWidth &&
        !(image.hasAttribute('width') && image.hasAttribute('height')) &&
        (element.compareDocumentPosition(image) & Node.DOCUMENT_POSITION_PRECEDING),
      );

      lockHeadingTo(element);
      scrollToHeading();
      if (!pendingImages.length) return;

      // Unsized images can move the heading as their intrinsic dimensions arrive.
      const controller = new AbortController();
      const observer = new ResizeObserver(() => {
        scrollToHeading();
        if (pendingImages.every((image) => image.complete)) stop();
      });
      const stop = () => {
        observer.disconnect();
        controller.abort();
        stopTracking.current = null;
      };
      stopTracking.current = stop;
      const options = { signal: controller.signal, capture: true, passive: true };
      window.addEventListener('wheel', stop, options);
      window.addEventListener('pointerdown', stop, options);
      window.addEventListener('keydown', stop, options);
      document.addEventListener('swup:content:replace', stop, options);
      for (const image of pendingImages) {
        observer.observe(image);
        image.loading = 'eager';
      }
    },
    [],
  );
}
