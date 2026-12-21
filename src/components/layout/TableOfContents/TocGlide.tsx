import type { ReadingProgress } from '@/utils/post/useReadingProgress';
import { useTocGlide } from '@/utils/post/useTocGlide';
import type { Heading } from '@/utils/post/toc';
import { useRef } from 'react';
import { useTocContext } from './TocContext';

export function TocGlide({
  headings,
  subscribeFrame,
}: {
  headings: Heading[];
  subscribeFrame: ReadingProgress['subscribeFrame'];
}) {
  const { activeId } = useTocContext();
  const anchorRef = useRef<HTMLSpanElement>(null);

  useTocGlide(anchorRef, activeId || null, headings, subscribeFrame);

  return <span ref={anchorRef} hidden aria-hidden="true" />;
}
