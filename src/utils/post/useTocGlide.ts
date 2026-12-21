import { getScrollBehavior } from './motion-level';
import { type RefObject, useLayoutEffect, useRef } from 'react';
import type { Heading } from './toc';
import type { ReadingProgress } from './useReadingProgress';

/** Follow the current heading in the upper quarter of the directory. */
export function useTocGlide(
  anchorRef: RefObject<HTMLElement | null>,
  activeId: string | null,
  headings: Heading[],
  subscribeFrame: ReadingProgress['subscribeFrame'],
) {
  const followed = useRef(false);

  useLayoutEffect(() => {
    const nav = anchorRef.current?.parentElement;
    if (!nav || !activeId) return;
    const row = nav.querySelector<HTMLElement>(`[data-toc-row="${CSS.escape(activeId)}"]`);
    if (!row || nav.scrollHeight <= nav.clientHeight) return;
    const bounds = row.getBoundingClientRect();
    const offset = bounds.top - nav.getBoundingClientRect().top;
    nav.scrollTo({
      top: nav.scrollTop + offset - nav.clientHeight / 4,
      behavior: followed.current ? getScrollBehavior() : 'instant',
    });
    followed.current = true;
  }, [anchorRef, activeId, headings]);

  useLayoutEffect(() => subscribeFrame((frame) => {
    if (frame.id !== activeId) return;
    const readout = anchorRef.current?.parentElement?.querySelector<HTMLElement>('.toc-section-progress');
    const value = String(Math.round(frame.progress * 100));
    if (readout && readout.getAttribute('aria-valuenow') !== value) {
      readout.setAttribute('aria-valuenow', value);
    }
  }), [anchorRef, activeId, subscribeFrame]);
}
