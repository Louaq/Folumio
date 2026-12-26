import I18nKey from '@/i18n/i18nKey';
import { i18n } from '@/i18n/translation';
import { getScrollBehavior } from '@/utils/post/motion-level';
import { buildHeadingTree, findHeadingById, type Heading } from '@/utils/post/toc';
import { useHeadingClickHandler } from '@/utils/post/useHeadingClickHandler';
import { useReadingProgress } from '@/utils/post/useReadingProgress';
import { useMediaQuery } from '@/utils/useMediaQuery';
import type { MarkdownHeading } from 'astro';
import { type CSSProperties, useLayoutEffect, useMemo, useRef } from 'react';

interface HeadingListProps {
  headings: Heading[];
  activeId: string;
  onHeadingClick: (id: string) => void;
  depth?: number;
}

function HeadingList({ headings, activeId, onHeadingClick, depth = 0 }: HeadingListProps) {
  return headings.map((heading) => (
    <div
      key={heading.id}
      className="heading-tree-item"
      data-depth={depth}
      style={{ '--toc-depth': depth } as CSSProperties}
    >
      <div className="toc-heading-row">
        <a
          href={`#${heading.id}`}
          onClick={(event) => {
            event.preventDefault();
            onHeadingClick(heading.id);
          }}
          title={heading.text}
          className="silk-heading-link"
          data-level={heading.level}
          data-toc-row={heading.id}
          data-ancestor={Boolean(activeId && findHeadingById(heading.children, activeId)) || undefined}
          aria-label={heading.text}
          aria-current={activeId === heading.id ? 'location' : undefined}
        >
          <span className="heading-text">{heading.text}</span>
        </a>
      </div>
      {heading.children.length > 0 && (
        <div className="heading-children">
          <HeadingList
            headings={heading.children}
            activeId={activeId}
            onHeadingClick={onHeadingClick}
            depth={depth + 1}
          />
        </div>
      )}
    </div>
  ));
}

export function TableOfContents({ headings: initialHeadings }: { headings: MarkdownHeading[] }) {
  const isVisible = useMediaQuery('(min-width: 1024px)', true);
  const headings = useMemo(() => isVisible ? buildHeadingTree(
    initialHeadings.map(({ slug, text, depth }) => ({
      id: slug,
      // Astro collects heading text after the permalink '#' has been appended.
      text: text.replace(/#$/, ''),
      level: depth,
    })),
  ) : [], [initialHeadings, isVisible]);
  const activeId = useReadingProgress(headings);
  const onHeadingClick = useHeadingClickHandler();
  const navRef = useRef<HTMLElement>(null);
  const followed = useRef(false);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav || !activeId) {
      followed.current = false;
      return;
    }
    const row = nav.querySelector<HTMLElement>(`[data-toc-row="${CSS.escape(activeId)}"]`);
    if (!row || nav.scrollHeight <= nav.clientHeight) return;
    const offset = row.getBoundingClientRect().top - nav.getBoundingClientRect().top;
    nav.scrollTo({
      top: nav.scrollTop + offset - nav.clientHeight / 4,
      behavior: followed.current ? getScrollBehavior() : 'instant',
    });
    followed.current = true;
  }, [activeId, headings]);

  if (!isVisible) return null;
  if (headings.length === 0) {
    return (
      <div className="py-6 text-center text-muted-foreground">
        <div className="text-sm">{i18n(I18nKey.tocEmpty)}</div>
      </div>
    );
  }

  return (
    <nav ref={navRef} className="toc-container toc-tree" aria-label={i18n(I18nKey.tableOfContents)}>
      <div className="toc-tree-content">
        <HeadingList headings={headings} activeId={activeId} onHeadingClick={onHeadingClick} />
      </div>
    </nav>
  );
}
