/**
 * useHeadingTree Hook
 *
 * Scans the article for headings and builds the hierarchical TOC tree.
 * Tree shape and traversal helpers live in `./toc`.
 *
 * @example
 * ```tsx
 * const headings = useHeadingTree(initialHeadings);
 * ```
 */

import { buildHeadingTree, flattenHeadings, type Heading } from './toc';
import type { MarkdownHeading } from 'astro';
import { useEffect, useState } from 'react';

/** Every heading level inside the article, excluding link preview cards */
const HEADING_SELECTOR = [1, 2, 3, 4, 5, 6].map((level) => `h${level}:not(.link-preview-block h${level})`).join(', ');

/** Slug fallback for headings the markdown pipeline left without an id */
function fallbackId(text: string, index: number): string {
  return (
    text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .trim() || `heading-${index}`
  );
}

/**
 * Hook to build the heading tree from article content.
 * Rebuilds on page navigation.
 */
export function useHeadingTree(initialHeadings: MarkdownHeading[]): Heading[] {
  const [headings, setHeadings] = useState<Heading[]>(() =>
    buildHeadingTree(initialHeadings.map(({ slug, text, depth }) => ({
      id: slug,
      // Astro collects heading text after the permalink '#' has been appended.
      text: text.replace(/#$/, ''),
      level: depth,
    }))),
  );

  useEffect(() => {
    const buildTree = () => {
      const article = document.querySelector('article');
      if (!article) {
        setHeadings([]);
        return;
      }

      const elements = Array.from(article.querySelectorAll<HTMLElement>(HEADING_SELECTOR));
      if (elements.length === 0) {
        setHeadings([]);
        return;
      }

      const flat = elements.map((element, index) => {
        const text = Array.from(element.childNodes)
          .filter((node) => !(node instanceof HTMLAnchorElement && node.classList.contains('anchor')))
          .map((node) => node.textContent)
          .join('');
        if (!element.id) element.id = fallbackId(text, index);
        return { id: element.id, text, level: parseInt(element.tagName.substring(1), 10) };
      });
      setHeadings((previous) => {
        const previousFlat = flattenHeadings(previous);
        if (
          previousFlat.length === flat.length &&
          previousFlat.every((heading, index) =>
            heading.id === flat[index].id && heading.text === flat[index].text && heading.level === flat[index].level,
          )
        ) return previous;
        return buildHeadingTree(flat);
      });
    };

    buildTree();
    document.addEventListener('astro:page-load', buildTree);
    return () => {
      document.removeEventListener('astro:page-load', buildTree);
    };
  }, []);

  return headings;
}
