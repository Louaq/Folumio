import type { MarkdownHeading } from "astro";
import { TableOfContents } from "./TableOfContents";
import { useMediaQuery } from "@/utils/useMediaQuery";

export function KoharuPostTOC({ headings }: { headings: MarkdownHeading[] }) {
	const isVisible = useMediaQuery("(min-width: 1024px)", true);
	return isVisible ? <TableOfContents initialHeadings={headings} /> : null;
}
