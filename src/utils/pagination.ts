import { url } from "@/utils/navigation";

type PageItem = { kind: "page"; num: number } | { kind: "ellipsis" };

export function getPaginationPageUrl(root: string, page: number) {
	const path = [root, page === 1 ? "" : String(page)].filter(Boolean).join("/");
	return url(`/${path}/`);
}

export function buildPageItems(current: number, last: number): PageItem[] {
	if (last <= 1) return [];
	// Match the two-page expansion used by blog-v3, shifting the range at either end.
	const first = Math.max(2, Math.min(current - 2, last - 4));
	const end = Math.min(last, first + 4);
	const items: PageItem[] = [{ kind: "page", num: 1 }];
	if (first === 3) items.push({ kind: "page", num: 2 });
	if (first > 3) items.push({ kind: "ellipsis" });
	for (let num = first; num <= end; num++) {
		items.push({ kind: "page", num });
	}
	if (end < last - 2) items.push({ kind: "ellipsis" });
	if (end === last - 2) items.push({ kind: "page", num: last - 1 });
	if (end < last) items.push({ kind: "page", num: last });
	return items;
}
