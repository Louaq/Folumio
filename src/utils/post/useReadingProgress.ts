import { useEffect, useState } from 'react';
import { getLockedHeadingId } from './heading-scroll-lock';
import { flattenHeadings, type Heading, locateReading, readingLineAt } from './toc';

/** Track the active heading using offsets measured relative to the article. */
export function useReadingProgress(headings: Heading[]): string {
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    setActiveId('');
    const article = document.querySelector('#post-container article');
    if (!article) return;

    const elements = flattenHeadings(headings)
      .map(({ id }) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null && article.contains(element));
    if (elements.length === 0) return;

    let visible: HTMLElement[] = [];
    let starts: number[] = [];
    let offsetTop = 0;
    let currentId = '';
    let frame = 0;
    let disposed = false;
    let needsMeasure = true;

    const update = () => {
      frame = 0;
      const articleTop = article.getBoundingClientRect().top;
      if (needsMeasure) {
        // Match the anchor landing point and account for browser pixel rounding.
        offsetTop = Number.parseFloat(getComputedStyle(elements[0]).scrollMarginTop) + 1;
        visible = elements.filter((element) => element.getClientRects().length > 0);
        starts = visible.map((element) => element.getBoundingClientRect().top - articleTop);
        needsMeasure = false;
      }

      const scrollY = window.scrollY;
      const maxScrollY = document.documentElement.scrollHeight - window.innerHeight;
      const line = readingLineAt(scrollY, window.innerHeight, maxScrollY, offsetTop) - articleTop - scrollY;
      // Keep the clicked heading active during smooth scrolling.
      const lockedId = getLockedHeadingId();
      const id = lockedId && visible.some((element) => element.id === lockedId)
        ? lockedId
        : visible[locateReading(starts, line)]?.id ?? '';

      if (id !== currentId) {
        currentId = id;
        setActiveId(id);
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const remeasure = () => {
      if (disposed) return;
      needsMeasure = true;
      schedule();
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('scrollend', schedule);
    window.addEventListener('resize', remeasure);
    const observer = new ResizeObserver(remeasure);
    observer.observe(article);
    document.fonts.ready.then(remeasure);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('scrollend', schedule);
      window.removeEventListener('resize', remeasure);
      observer.disconnect();
    };
  }, [headings]);

  return activeId;
}
