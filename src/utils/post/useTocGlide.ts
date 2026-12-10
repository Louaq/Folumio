import { getScrollBehavior } from './motion-level';
import { buildRibbon, type Ribbon, type RibbonRow } from './toc-ribbon';
import { type RefObject, useLayoutEffect, useRef } from 'react';
import type { ReadingFrame, ReadingProgress } from './useReadingProgress';

/** The current row may drift within this band of its scroll area before it is brought back to FOLLOW_AT. */
const COMFORT_BAND = [0.15, 0.75] as const;
const FOLLOW_AT = 0.35;
/** The wash starts this far right of the ribbon, so the ribbon and petal stay outside it. */
const WASH_GAP = 5;

interface TocGlideParts {
  wash: HTMLElement;
  thread: SVGPathElement;
  tail: SVGPathElement;
  petal: HTMLElement;
}

interface TocGlideController {
  moveTo(id: string | null): void;
  setProgress(progress: ReadingFrame): void;
  destroy(): void;
}

/** The row a folded or still-closed section shows in place of the rows inside it. */
function ownerRow(element: HTMLElement): HTMLElement | null {
  return (
    element
      .closest('.silk-heading-children')
      ?.parentElement?.querySelector<HTMLElement>(':scope > .toc-heading-row > [data-toc-row]') ?? null
  );
}

function createTocGlide(nav: HTMLElement, parts: TocGlideParts): TocGlideController {
  let row: HTMLElement | null = null;
  let rows: HTMLElement[] = [];
  let passedRows: boolean[] = [];
  let boxes: RibbonRow[] = [];
  let knots: number[] = [];
  let ribbon: Ribbon = buildRibbon([]);
  let latest: ReadingFrame = { id: '', progress: 0 };
  let followed = false;
  let followedRow: HTMLElement | null = null;

  /**
   * Layout position in the nav's scrolled content, where the absolutely placed parts live. Offsets
   * ignore transforms, so rows caught mid-way through the sider's cascade still measure at rest.
   */
  const offsetIn = (element: HTMLElement) => {
    let x = 0;
    let y = 0;
    for (let node: HTMLElement | null = element; node && node !== nav; node = node.offsetParent as HTMLElement | null) {
      x += node.offsetLeft;
      y += node.offsetTop;
    }
    return { x, y };
  };

  const measureRows = () => {
    if (nav.getClientRects().length === 0) return;
    rows = [];
    boxes = [];
    knots = [];
    let floor = Number.NEGATIVE_INFINITY;
    for (const element of nav.querySelectorAll<HTMLElement>('[data-toc-row]')) {
      let top = offsetIn(element).y;
      let bottom = top + element.offsetHeight;
      // `inert` disables interaction as soon as folding starts, while the rows still slide shut.
      // Use their clipped geometry during both folding and unfolding so the ribbon stays attached.
      for (
        let clip = element.parentElement?.closest<HTMLElement>('.silk-heading-children-inner');
        clip;
        clip = clip.parentElement?.closest<HTMLElement>('.silk-heading-children-inner')
      ) {
        const clipTop = offsetIn(clip).y;
        top = Math.max(top, clipTop);
        bottom = Math.min(bottom, clipTop + clip.offsetHeight);
      }
      top = Math.max(top, floor);
      if (bottom - top < 1) continue;
      floor = bottom;
      const node = element.querySelector<HTMLElement>('.toc-node') ?? element;
      const knot = offsetIn(node);
      rows.push(element);
      boxes.push({ x: knot.x + node.offsetWidth / 2, top, bottom });
      knots.push(knot.y + node.offsetHeight / 2);
    }
    ribbon = buildRibbon(boxes);
    passedRows = rows.map((element) => element.hasAttribute('data-passed'));
    parts.thread.setAttribute('d', ribbon.d);
    parts.tail.setAttribute('d', ribbon.d);
    // Express the dyed stretch in the ribbon's own length units.
    parts.tail.setAttribute('pathLength', String(ribbon.length || 1));
    parts.tail.style.strokeDasharray = String(ribbon.length);
    const svg = parts.thread.ownerSVGElement;
    svg?.setAttribute('width', String(nav.clientWidth));
    // An absolute SVG must not keep its previous height in the scroller's overflow.
    svg?.setAttribute('height', String(ribbon.pointAt(ribbon.length).y));
  };

  const visibleRow = () => {
    let visible = row;
    while (visible && !rows.includes(visible)) visible = ownerRow(visible);
    return visible;
  };

  const readFraction = (visible: HTMLElement) => {
    const id = visible.dataset.tocRow;
    if (latest.id === id) return latest.progress;
    return latest.chapterId === id ? (latest.chapterProgress ?? 0) : 0;
  };

  const paintProgress = (visible: HTMLElement, index: number) => {
    const progress = readFraction(visible);
    const end = ribbon.ends[index];
    const knotLength = ribbon.lengthAt(knots[index]);
    const start = Math.min(end, Math.max(ribbon.starts[index], knotLength));
    const along = start + (end - start) * progress;
    parts.tail.style.strokeDashoffset = String(ribbon.length - along);

    const readout = visible.parentElement?.querySelector<HTMLElement>('.toc-section-progress');
    if (!readout) return;
    const percent = String(Math.round(progress * 100));
    if (readout.getAttribute('aria-valuenow') !== percent) {
      readout.setAttribute('aria-valuenow', percent);
    }
  };

  /** Anchor the wash at the current title and start the dyed thread at its knot. */
  const paint = () => {
    const visible = visibleRow();
    if (!visible || ribbon.length === 0) return;
    const index = rows.indexOf(visible);
    const { top, bottom } = boxes[index];
    const lane = ribbon.pointAt(ribbon.lengthAt((top + bottom) / 2)).x;
    parts.wash.style.translate = `0 ${top}px`;
    parts.wash.style.left = `${lane + WASH_GAP}px`;
    parts.wash.style.height = `${bottom - top}px`;
    parts.petal.style.translate = `${boxes[index].x}px ${knots[index]}px`;
    rows.forEach((element, rowIndex) => {
      const passed = rowIndex < index;
      if (passedRows[rowIndex] !== passed) {
        passedRows[rowIndex] = passed;
        element.toggleAttribute('data-passed', passed);
      }
    });
    paintProgress(visible, index);
  };

  /** Brings the current row back into view, unless the reader has the pointer on the list. */
  const follow = (instant: boolean) => {
    const scroller = nav.closest<HTMLElement>('[data-toc-scroller]');
    const visible = visibleRow();
    followedRow = visible;
    if (!scroller || !visible || scroller.scrollHeight <= scroller.clientHeight + 1) return;
    if (!instant && scroller.matches(':hover')) return;
    const view = scroller.clientHeight;
    const rect = visible.getBoundingClientRect();
    const offset = rect.top + rect.height / 2 - scroller.getBoundingClientRect().top;
    if (offset >= view * COMFORT_BAND[0] && offset <= view * COMFORT_BAND[1]) return;
    scroller.scrollTo({
      top: scroller.scrollTop + offset - view * FOLLOW_AT,
      behavior: instant ? 'instant' : getScrollBehavior(),
    });
  };

  // Sections unfolding or folding move every row below them; keep the parts on their rows. Once a
  // chapter has unfolded far enough to show the current row, that row is brought into view too.
  const observer = new ResizeObserver(() => {
    measureRows();
    paint();
    if (row && visibleRow() !== followedRow) follow(false);
  });
  observer.observe(nav);
  for (const item of nav.querySelectorAll(':scope > .heading-tree-item')) observer.observe(item);

  return {
    setProgress(progress) {
      latest = progress;
      const visible = visibleRow();
      if (visible && ribbon.length > 0) paintProgress(visible, rows.indexOf(visible));
    },
    moveTo(id) {
      measureRows();
      nav.toggleAttribute('data-toc-live', id !== null);
      if (id === null) {
        row = null;
        for (const element of rows) element.removeAttribute('data-passed');
        passedRows.fill(false);
        return;
      }
      row = nav.querySelector<HTMLElement>(`[data-toc-row="${CSS.escape(id)}"]`);
      paint();
      follow(!followed);
      followed = true;
    },
    destroy() {
      observer.disconnect();
    },
  };
}

/**
 * Aligns the wash and dyed thread with the active row. `rowsKey` changes when the heading tree
 * does, so the rows are observed afresh.
 */
export function useTocGlide(
  washRef: RefObject<HTMLElement | null>,
  threadRef: RefObject<SVGPathElement | null>,
  tailRef: RefObject<SVGPathElement | null>,
  petalRef: RefObject<HTMLElement | null>,
  activeId: string | null,
  rowsKey: unknown,
  subscribeFrame: ReadingProgress['subscribeFrame'],
) {
  const controllerRef = useRef<TocGlideController | null>(null);
  const activeRef = useRef(activeId);

  // biome-ignore lint/correctness/useExhaustiveDependencies: rowsKey is the trigger that re-observes a new heading tree.
  useLayoutEffect(() => {
    const wash = washRef.current;
    const thread = threadRef.current;
    const tail = tailRef.current;
    const petal = petalRef.current;
    const nav = wash?.parentElement;
    if (!wash || !thread || !tail || !petal || !nav) return;
    const controller = createTocGlide(nav, { wash, thread, tail, petal });
    controllerRef.current = controller;
    controller.moveTo(activeRef.current);
    const unsubscribe = subscribeFrame(controller.setProgress);
    return () => {
      unsubscribe();
      controller.destroy();
      controllerRef.current = null;
    };
  }, [washRef, threadRef, tailRef, petalRef, rowsKey, subscribeFrame]);

  useLayoutEffect(() => {
    activeRef.current = activeId;
    controllerRef.current?.moveTo(activeId);
  }, [activeId]);
}
