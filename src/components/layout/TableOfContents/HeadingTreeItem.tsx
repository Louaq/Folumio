import { useTranslation } from './adapters';
import { findHeadingById, type Heading } from '@/utils/post/toc';
import type { CSSProperties, PointerEvent } from 'react';
import { useTocContext } from './TocContext';

interface HeadingTreeItemProps {
  heading: Heading;
  depth?: number;
  children?: React.ReactNode;
}

/** Offers the full title as a tooltip only while the row has to clamp it. */
function titleIfClamped(event: PointerEvent<HTMLAnchorElement>, title: string) {
  const link = event.currentTarget;
  const text = link.querySelector<HTMLElement>('.heading-text');
  if (text && text.scrollHeight > text.clientHeight + 1) link.title = title;
  else link.removeAttribute('title');
}

export function HeadingTreeItem({ heading, depth = 0, children }: HeadingTreeItemProps) {
  const { activeId, expandedIds, onHeadingClick } = useTocContext();
  const { t } = useTranslation();
  const isActive = activeId === heading.id;
  const isAncestor = heading.children.some((child) => findHeadingById([child], activeId) !== null);
  const isOpen = expandedIds.has(heading.id);
  const hasChildren = heading.children.length > 0;
  const isVisibleCurrent = isActive || (isAncestor && !isOpen);

  return (
    <div className="heading-tree-item" data-depth={depth} style={{ '--toc-depth': depth } as CSSProperties}>
      <div className="toc-heading-row">
        <a
          href={`#${heading.id}`}
          onClick={(event) => {
            event.preventDefault();
            onHeadingClick(heading.id);
          }}
          onPointerEnter={(event) => titleIfClamped(event, heading.text)}
          className="silk-heading-link"
          data-level={heading.level}
          data-toc-row={heading.id}
          data-ancestor={isAncestor || undefined}
          aria-label={heading.text}
          aria-current={isVisibleCurrent ? 'location' : undefined}
        >
          <span className="toc-node" aria-hidden="true" />
          <span className="heading-text">{heading.text}</span>
        </a>
        {isVisibleCurrent && (
          <span
            className="toc-section-progress sr-only"
            role="progressbar"
            aria-label={`${heading.text}: ${t('toc.sectionProgress')}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={0}
          />
        )}
      </div>
      {hasChildren && (
        <div className="heading-children silk-heading-children" data-open={isOpen || undefined} inert={!isOpen}>
          <div className="heading-children-inner silk-heading-children-inner">{children}</div>
        </div>
      )}
    </div>
  );
}
