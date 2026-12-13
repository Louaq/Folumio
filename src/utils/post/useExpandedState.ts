/**
 * useExpandedState Hook
 *
 * Owns the accordion expand/collapse state of a heading tree. The reveal
 * transition itself is the pure `revealPath` in `./toc`.
 *
 * @example
 * ```tsx
 * const { expandedIds, revealTo } = useExpandedState({ headings, activeId });
 * ```
 */

import { type Heading, revealPath } from './toc';
import { useCallback, useEffect, useState } from 'react';

export interface UseExpandedStateOptions {
  /** Heading tree */
  headings: Heading[];
  /** Currently active heading ID */
  activeId: string;
}

export interface UseExpandedStateReturn {
  /** Set of expanded heading IDs */
  expandedIds: Set<string>;
  /** Expand the path to a heading, collapsing siblings along the way */
  revealTo: (id: string) => void;
}

export function useExpandedState({ headings, activeId }: UseExpandedStateOptions): UseExpandedStateReturn {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const revealTo = useCallback(
    (id: string) => {
      setExpandedIds((prev) => revealPath(headings, id, prev));
    },
    [headings],
  );

  // Follow the active heading as the reader scrolls
  useEffect(() => {
    if (activeId) revealTo(activeId);
  }, [activeId, revealTo]);

  return { expandedIds, revealTo };
}
