/**
 * useTocController Hook
 *
 * Single assembly point for the TOC subsystem: heading tree, active heading,
 * accordion state and the click handler. Returns the tree plus a ready-made
 * `TocContextValue` for `TocProvider`.
 *
 * @example
 * ```tsx
 * const { headings, toc } = useTocController(initialHeadings);
 * return <TocProvider value={toc}><HeadingList headings={headings} /></TocProvider>;
 * ```
 */

import type { Heading, TocContextValue } from './toc';
import type { MarkdownHeading } from 'astro';
import { useMemo } from 'react';
import { useExpandedState } from './useExpandedState';
import { useHeadingClickHandler } from './useHeadingClickHandler';
import { useHeadingTree } from './useHeadingTree';
import { type ReadingProgress, useReadingProgress } from './useReadingProgress';

export interface UseTocControllerReturn {
  /** Hierarchical heading tree of the current article */
  headings: Heading[];
  /** Context value for the heading tree components */
  toc: TocContextValue;
  subscribeFrame: ReadingProgress['subscribeFrame'];
}

export function useTocController(initialHeadings: MarkdownHeading[]): UseTocControllerReturn {
  const headings = useHeadingTree(initialHeadings);
  const { flat, activeIndex, subscribeFrame } = useReadingProgress(headings);
  const activeId = flat[activeIndex]?.id ?? '';
  const { expandedIds, revealTo } = useExpandedState({ headings, activeId });
  const onHeadingClick = useHeadingClickHandler({ revealTo });

  const toc = useMemo(() => ({ activeId, expandedIds, onHeadingClick }), [activeId, expandedIds, onHeadingClick]);

  return { headings, toc, subscribeFrame };
}
