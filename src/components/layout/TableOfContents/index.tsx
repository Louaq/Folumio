/**
 * TableOfContents Component (Refactored with Sub-components)
 *
 * Displays a hierarchical table of contents with active heading detection and accordion behavior.
 * Uses custom hooks for state management and sub-components for better organization.
 */

import { useTocController } from '@/utils/post/useTocController';
import type { MarkdownHeading } from 'astro';
import { useTranslation } from './adapters';
import { HeadingList } from './HeadingList';
import { TocProvider } from './TocContext';
import { TocGlide } from './TocGlide';

/**
 * TableOfContents Component
 *
 * Main container for the table of contents. Manages heading state and
 * delegates rendering to HeadingList sub-component.
 */
export function TableOfContents({ initialHeadings }: { initialHeadings: MarkdownHeading[] }) {
  const { t } = useTranslation();
  const { headings, toc, subscribeFrame } = useTocController(initialHeadings);

  // Empty state
  if (headings.length === 0) {
    return (
      <div className="py-6 text-center text-muted-foreground">
        <div className="text-sm">{t('toc.empty')}</div>
      </div>
    );
  }

  return (
    <nav
      className="toc-container toc-silk-container toc-scroll-fade scrollbar-hidden flex h-full flex-col gap-1 overflow-y-auto overflow-x-hidden md:pb-3 md:pl-1"
      aria-label={t('toc.title')}
      data-toc-scroller
    >
      <TocProvider value={toc}>
        <TocGlide headings={headings} subscribeFrame={subscribeFrame} />
        <HeadingList headings={headings} />
      </TocProvider>
    </nav>
  );
}
