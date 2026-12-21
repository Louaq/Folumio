import { useStore } from "@nanostores/react";
import { useEffect, useRef } from "react";
import type { MarkdownHeading } from "astro";
import { warmBlocksBeforeElement } from "@/utils/post/rendering";
import { useMediaQuery } from "@/utils/useMediaQuery";
import { TableOfContents } from "./TableOfContents";
import { $isDrawerOpen } from "./TableOfContents/adapters";

export function KoharuPostTOC({ title, headings }: { title: string; headings: MarkdownHeading[] }) {
	// Match the visibility breakpoint in PostPageTOC.astro.
	const isVisible = useMediaQuery("(min-width: 64rem)", true);
	const open = useStore($isDrawerOpen);
	const toggle = useRef<HTMLButtonElement>(null);

	useEffect(() => () => $isDrawerOpen.set(false), []);

	return (
		<>
			<button
				ref={toggle}
				type="button"
				className="koharu-toc-toggle"
				aria-expanded={open}
				aria-controls="koharu-toc-panel"
				onClick={() => $isDrawerOpen.set(!open)}
			>
				{title}
			</button>
			<div
				id="koharu-toc-panel"
				className="koharu-toc-panel"
				onClickCapture={({ target }) => {
					const link = (target as Element).closest<HTMLAnchorElement>(
						"a[data-toc-row]",
					);
					if (!link) return;
					const heading = document.getElementById(link.dataset.tocRow!);
					if (heading) warmBlocksBeforeElement(heading);
					if (open) {
						$isDrawerOpen.set(false);
						toggle.current?.focus({ preventScroll: true });
					}
				}}
			>
				{isVisible && <TableOfContents initialHeadings={headings} />}
			</div>
		</>
	);
}
