/**
 * Table of contents domain logic — pure, DOM-free.
 *
 * Holds the heading tree shape, its traversal helpers and reading position logic.
 */

export interface Heading {
  id: string;
  text: string;
  level: number;
  children: Heading[];
}

/** Build a hierarchical tree from a flat, document-ordered heading list */
export function buildHeadingTree(flatHeadings: Array<{ id: string; text: string; level: number }>): Heading[] {
  const tree: Heading[] = [];
  const stack: Heading[] = [];

  for (const heading of flatHeadings) {
    const node: Heading = { ...heading, children: [] };

    while (stack.length > 0 && stack[stack.length - 1].level >= node.level) {
      stack.pop();
    }

    if (stack.length === 0) {
      tree.push(node);
    } else {
      stack[stack.length - 1].children.push(node);
    }

    stack.push(node);
  }

  return tree;
}

/** Find a heading by ID anywhere in the tree */
export function findHeadingById(headings: Heading[], id: string): Heading | null {
  for (const heading of headings) {
    if (heading.id === id) return heading;
    const found = findHeadingById(heading.children, id);
    if (found) return found;
  }
  return null;
}

/** Every heading in document order */
export function flattenHeadings(headings: Heading[]): Heading[] {
  return headings.flatMap((heading) => [heading, ...flattenHeadings(heading.children)]);
}

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);

/**
 * Document-space y of the reading line. It rides `offsetTop` below the viewport top, then sweeps
 * down to the viewport bottom over the last screen of scroll: the closing sections of a page may
 * never reach the offset line, and they should still read to the end.
 */
export function readingLineAt(scrollY: number, viewportHeight: number, maxScrollY: number, offsetTop: number): number {
  const sweep = Math.min(viewportHeight, maxScrollY);
  const reach = sweep > 0 ? clamp01((scrollY - (maxScrollY - sweep)) / sweep) : 1;
  return scrollY + offsetTop + reach * (viewportHeight - offsetTop);
}

/** Index of the last heading at or above the reading line, or -1 above the first heading. */
export function locateReading(starts: number[], line: number): number {
  let index = -1;
  while (index + 1 < starts.length && starts[index + 1] <= line) index++;
  return index;
}
