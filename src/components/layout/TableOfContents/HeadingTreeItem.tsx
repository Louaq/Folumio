import { useTranslation } from './adapters';
import { findHeadingById, type Heading } from '@/utils/post/toc';
import type { CSSProperties } from 'react';
import { useTocContext } from './TocContext';

interface HeadingTreeItemProps {
  heading: Heading;
  depth?: number;
  children?: React.ReactNode;
}

export function HeadingTreeItem({ heading, depth = 0, children }: HeadingTreeItemProps) {
  const { activeId, onHeadingClick } = useTocContext();
  const { t } = useTranslation();
  const isActive = activeId === heading.id;
  const isAncestor = heading.children.some((child) => findHeadingById([child], activeId) !== null);
  const hasChildren = heading.children.length > 0;

  return (
    <div className="heading-tree-item" data-depth={depth} style={{ '--toc-depth': depth } as CSSProperties}>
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
          data-ancestor={isAncestor || undefined}
          aria-label={heading.text}
          aria-current={isActive ? 'location' : undefined}
        >
          <span className="heading-text">{heading.text}</span>
        </a>
        {isActive && (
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
        <div className="heading-children">{children}</div>
      )}
    </div>
  );
}
