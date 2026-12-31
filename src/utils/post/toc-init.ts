import { getLockedHeadingId, lockHeadingTo } from "./heading-scroll-lock";
import { getScrollBehavior } from "./motion-level";
import { locateReading, readingLineAt } from "./toc";

const DESKTOP_MEDIA = "(min-width: 1024px)";

let activeCleanup: (() => void) | null = null;

function stopActiveToc(): void {
	activeCleanup?.();
	activeCleanup = null;
}

if (typeof document !== "undefined") {
	document.addEventListener("swup:content:replace", stopActiveToc);
}

/** 初始化文章页目录的滚动高亮与点击跳转。 */
export function initPostToc(nav: HTMLElement, article: HTMLElement): void {
	stopActiveToc();

	const linkMap = new Map<string, HTMLAnchorElement>();
	const elements: HTMLElement[] = [];

	for (const link of nav.querySelectorAll<HTMLAnchorElement>("a[data-toc-row]")) {
		const id = link.dataset.tocRow;
		if (!id) continue;
		const target = document.getElementById(id);
		if (!target || !article.contains(target)) continue;
		linkMap.set(id, link);
		elements.push(target);
	}

	if (elements.length === 0) return;

	let activeLink: HTMLAnchorElement | null = null;
	let ancestorLinks: HTMLAnchorElement[] = [];
	let followed = false;
	let stopClickTracking: (() => void) | null = null;

	const setActive = (id: string) => {
		if (activeLink) {
			activeLink.removeAttribute("aria-current");
			activeLink = null;
		}
		for (const ancestor of ancestorLinks) {
			ancestor.removeAttribute("data-ancestor");
		}
		ancestorLinks = [];

		const link = id ? linkMap.get(id) ?? null : null;
		if (!link) {
			followed = false;
			return;
		}

		link.setAttribute("aria-current", "location");
		activeLink = link;

		let parentItem = link
			.closest(".heading-tree-item")
			?.parentElement?.closest(".heading-tree-item");
		while (parentItem) {
			const parentLink = parentItem.querySelector<HTMLAnchorElement>(
				":scope > .toc-heading-row > a.silk-heading-link",
			);
			if (parentLink) {
				parentLink.setAttribute("data-ancestor", "true");
				ancestorLinks.push(parentLink);
			}
			parentItem = parentItem.parentElement?.closest(".heading-tree-item");
		}

		if (nav.scrollHeight <= nav.clientHeight) return;
		const offset = link.getBoundingClientRect().top - nav.getBoundingClientRect().top;
		nav.scrollTo({
			top: nav.scrollTop + offset - nav.clientHeight / 4,
			behavior: followed ? getScrollBehavior() : "instant",
		});
		followed = true;
	};

	const onNavClick = (event: MouseEvent) => {
		const link = (event.target as Element | null)?.closest<HTMLAnchorElement>(
			"a[data-toc-row]",
		);
		const id = link?.dataset.tocRow;
		if (!id) return;
		event.preventDefault();

		stopClickTracking?.();
		const element = document.getElementById(id);
		if (!element || !article.contains(element)) return;

		const behavior = getScrollBehavior();
		let lastTop: number | undefined;
		const scrollToHeading = () => {
			const offset = Number.parseFloat(getComputedStyle(element).scrollMarginTop);
			const top = Math.round(window.scrollY + element.getBoundingClientRect().top - offset);
			if (top === lastTop) return;
			lastTop = top;
			window.scrollTo({ top, behavior });
		};
		const pendingImages = Array.from(article.querySelectorAll("img")).filter(
			(image) =>
				!image.complete &&
				!image.naturalWidth &&
				!(image.hasAttribute("width") && image.hasAttribute("height")) &&
				Boolean(element.compareDocumentPosition(image) & Node.DOCUMENT_POSITION_PRECEDING),
		);

		lockHeadingTo(element);
		scrollToHeading();
		if (!pendingImages.length) return;

		const controller = new AbortController();
		const observer = new ResizeObserver(() => {
			scrollToHeading();
			if (pendingImages.every((image) => image.complete)) stop();
		});
		const stop = () => {
			observer.disconnect();
			controller.abort();
			stopClickTracking = null;
		};
		stopClickTracking = stop;
		const options = { signal: controller.signal, capture: true, passive: true };
		window.addEventListener("wheel", stop, options);
		window.addEventListener("pointerdown", stop, options);
		window.addEventListener("keydown", stop, options);
		document.addEventListener("swup:content:replace", stop, options);
		for (const image of pendingImages) {
			observer.observe(image);
			image.loading = "eager";
		}
	};

	nav.addEventListener("click", onNavClick);

	let stopTracking: (() => void) | null = null;

	const startTracking = () => {
		if (stopTracking) return;

		let visible: HTMLElement[] = [];
		let starts: number[] = [];
		let offsetTop = 0;
		let currentId = "";
		let frame = 0;
		let disposed = false;
		let needsMeasure = true;

		const update = () => {
			frame = 0;
			const articleTop = article.getBoundingClientRect().top;
			if (needsMeasure) {
				offsetTop = Number.parseFloat(getComputedStyle(elements[0]).scrollMarginTop) + 1;
				visible = elements.filter((element) => element.getClientRects().length > 0);
				starts = visible.map((element) => element.getBoundingClientRect().top - articleTop);
				needsMeasure = false;
			}

			const scrollY = window.scrollY;
			const maxScrollY = document.documentElement.scrollHeight - window.innerHeight;
			const line =
				readingLineAt(scrollY, window.innerHeight, maxScrollY, offsetTop) -
				articleTop -
				scrollY;
			const lockedId = getLockedHeadingId();
			const id =
				lockedId && visible.some((element) => element.id === lockedId)
					? lockedId
					: visible[locateReading(starts, line)]?.id ?? "";

			if (id !== currentId) {
				currentId = id;
				setActive(id);
			}
		};

		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};

		const remeasure = () => {
			if (disposed) return;
			needsMeasure = true;
			schedule();
		};

		let resizeTimer: ReturnType<typeof setTimeout> | undefined;
		const onResize = () => {
			clearTimeout(resizeTimer);
			resizeTimer = setTimeout(remeasure, 100);
		};

		schedule();
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("scrollend", schedule);
		window.addEventListener("resize", onResize, { passive: true });
		const observer = new ResizeObserver(remeasure);
		observer.observe(article);
		document.fonts.ready.then(remeasure);

		stopTracking = () => {
			disposed = true;
			clearTimeout(resizeTimer);
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("scrollend", schedule);
			window.removeEventListener("resize", onResize);
			observer.disconnect();
			stopTracking = null;
		};
	};

	const mediaQuery = window.matchMedia(DESKTOP_MEDIA);
	const syncMedia = () => {
		if (mediaQuery.matches) {
			startTracking();
		} else {
			stopTracking?.();
			setActive("");
		}
	};

	syncMedia();
	mediaQuery.addEventListener("change", syncMedia);

	activeCleanup = () => {
		mediaQuery.removeEventListener("change", syncMedia);
		stopTracking?.();
		stopClickTracking?.();
		nav.removeEventListener("click", onNavClick);
	};
}
