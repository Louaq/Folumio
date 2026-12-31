import searchModalStyles from "@/styles/search-modal.css?raw";
import { navigateToPage } from "@/utils/navigation";

if (!document.getElementById("search-modal-css")) {
	const style = document.createElement("style");
	style.id = "search-modal-css";
	style.textContent = searchModalStyles;
	document.head.appendChild(style);
}

export interface SearchLabels {
	search: string;
	searchLoading: string;
	searchNoResults: string;
}

interface SearchHit {
	url: string;
	title: string;
	description: string;
	excerpt: string;
}

const MEILISEARCH_HOST =
	import.meta.env.PUBLIC_MEILISEARCH_HOST || "https://search.louaq.com";
const MEILISEARCH_SEARCH_KEY = import.meta.env.PUBLIC_MEILISEARCH_SEARCH_KEY;
const MEILISEARCH_INDEX_NAME =
	import.meta.env.PUBLIC_MEILISEARCH_INDEX_NAME || "blog";
const HITS_PER_PAGE = 20;
const HIGHLIGHT_PRE = "\uE000";
const HIGHLIGHT_POST = "\uE001";

let isOpen = false;
let labels: SearchLabels = {
	search: "搜索",
	searchLoading: "搜索中...",
	searchNoResults: "未找到结果",
};
let query = "";
let results: SearchHit[] = [];
let isSearching = false;
let activeIndex = -1;
let page = 0;
let nbHits = 0;
let hasMore = false;
let isLoadingMore = false;
let requestSeq = 0;
let debounceTimer: ReturnType<typeof setTimeout> | undefined;
let closeTimer: ReturnType<typeof setTimeout> | undefined;
let prevScrollLock: {
	bodyPaddingRight: string;
	htmlOverflow: string;
} | null = null;

let portalRoot: HTMLDivElement | null = null;
let inputEl: HTMLInputElement | null = null;
let bodyEl: HTMLDivElement | null = null;

function escapeHtml(text: string): string {
	return text
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&#39;");
}

function renderFormatted(text: unknown): string {
	if (typeof text !== "string" || !text) return "";
	return escapeHtml(text)
		.replaceAll(HIGHLIGHT_PRE, "<mark>")
		.replaceAll(HIGHLIGHT_POST, "</mark>");
}

function lockScroll(): void {
	if (prevScrollLock) return;
	const html = document.documentElement;
	const body = document.body;

	prevScrollLock = {
		bodyPaddingRight: body.style.paddingRight,
		htmlOverflow: html.style.overflow,
	};

	const scrollbarWidth = window.innerWidth - html.clientWidth;
	html.style.overflow = "hidden";

	const hasStableScrollbarGutter =
		typeof CSS !== "undefined" &&
		typeof CSS.supports === "function" &&
		CSS.supports("scrollbar-gutter: stable");

	if (!hasStableScrollbarGutter && scrollbarWidth > 0) {
		const computed = window.getComputedStyle(body).paddingRight;
		body.style.paddingRight = `calc(${computed} + ${scrollbarWidth}px)`;
	}
}

function unlockScroll(): void {
	if (!prevScrollLock) return;
	document.body.style.paddingRight = prevScrollLock.bodyPaddingRight;
	document.documentElement.style.overflow = prevScrollLock.htmlOverflow;
	prevScrollLock = null;
}

function resetResults(): void {
	results = [];
	activeIndex = -1;
	page = 0;
	nbHits = 0;
	hasMore = false;
	isLoadingMore = false;
}

async function queryMeilisearch(
	keyword: string,
	pageIndex: number,
): Promise<{ hits: SearchHit[]; total: number }> {
	const headers: Record<string, string> = {
		"Content-Type": "application/json",
	};
	if (MEILISEARCH_SEARCH_KEY) {
		headers.Authorization = `Bearer ${MEILISEARCH_SEARCH_KEY}`;
	}

	const response = await fetch(
		`${MEILISEARCH_HOST.replace(/\/$/, "")}/indexes/${MEILISEARCH_INDEX_NAME}/search`,
		{
			method: "POST",
			headers,
			body: JSON.stringify({
				q: keyword,
				limit: HITS_PER_PAGE,
				offset: pageIndex * HITS_PER_PAGE,
				attributesToRetrieve: ["url", "title", "description"],
				attributesToCrop: ["content"],
				cropLength: 60,
				attributesToHighlight: ["title", "description", "content"],
				highlightPreTag: HIGHLIGHT_PRE,
				highlightPostTag: HIGHLIGHT_POST,
			}),
		},
	);

	const data = await response.json();
	const hits = (data?.hits || []).map((hit: Record<string, unknown>) => {
		const formatted = (hit?._formatted ?? hit) as Record<string, unknown>;
		const rawContent = typeof formatted?.content === "string"
			? formatted.content.replace(/\s+/g, " ").trim()
			: "";
		return {
			url: hit.url as string,
			title: renderFormatted(formatted?.title ?? hit.title),
			description: renderFormatted(formatted?.description ?? hit.description),
			excerpt: renderFormatted(rawContent),
		} satisfies SearchHit;
	});

	return { hits, total: data?.estimatedTotalHits ?? 0 };
}

function syncActiveClass(scrollIntoView: boolean): void {
	if (!bodyEl) return;
	const items = bodyEl.querySelectorAll<HTMLAnchorElement>("a.search-item");
	items.forEach((item, index) => {
		item.classList.toggle("is-active", index === activeIndex);
	});
	if (scrollIntoView && activeIndex >= 0) {
		items[activeIndex]?.scrollIntoView({ block: "nearest" });
	}
}

function renderBody(): void {
	if (!bodyEl) return;
	const trimmed = query.trim();

	if (!trimmed) {
		bodyEl.innerHTML = '<div class="search-empty">输入关键字搜索文章</div>';
		return;
	}
	if (isSearching) {
		bodyEl.innerHTML = `<div class="search-empty">${escapeHtml(labels.searchLoading)}</div>`;
		return;
	}
	if (results.length === 0) {
		bodyEl.innerHTML = `<div class="search-empty">${escapeHtml(labels.searchNoResults)}</div>`;
		return;
	}

	const itemsHtml = results
		.map((item, idx) => {
			const desc = item.description.includes("<mark>")
				? item.description
				: item.excerpt.includes("<mark>")
					? item.excerpt
					: item.description || item.excerpt;
			return `<a href="${escapeHtml(item.url)}" class="search-item${idx === activeIndex ? " is-active" : ""}" data-search-index="${idx}">
				<div class="search-content">
					<div class="search-result-heading">
						<div class="search-title">${item.title}</div>
						<span class="search-type">▤ 文章</span>
					</div>
					${desc ? `<div class="search-excerpt">${desc}</div>` : ""}
				</div>
			</a>`;
		})
		.join("");

	const metaText = `已显示 ${results.length}${nbHits ? ` / ${nbHits}` : ""}${nbHits ? " 条" : ""}`;
	const moreBtn = hasMore
		? `<button type="button" class="search-more-btn" data-search-more${isLoadingMore ? " disabled" : ""}>${isLoadingMore ? "加载中…" : "加载更多"}</button>`
		: "";

	bodyEl.innerHTML = `
		<div class="search-count">找到 ${nbHits} 条结果</div>
		<div class="search-list" role="list">${itemsHtml}</div>
		<div class="search-more">
			<div class="search-more-meta">${metaText}</div>
			${moreBtn}
		</div>
	`;
}

async function doSearch(keyword: string): Promise<void> {
	const currentReq = ++requestSeq;
	resetResults();
	isSearching = Boolean(keyword);
	renderBody();
	if (!keyword) return;

	try {
		const { hits, total } = await queryMeilisearch(keyword, 0);
		if (currentReq !== requestSeq) return;
		nbHits = total;
		hasMore = total > HITS_PER_PAGE;
		results = hits;
		activeIndex = results.length > 0 ? 0 : -1;
	} catch (error) {
		if (currentReq === requestSeq) console.error("Search error:", error);
	} finally {
		if (currentReq === requestSeq) {
			isSearching = false;
			renderBody();
		}
	}
}

async function loadMore(): Promise<void> {
	const trimmed = query.trim();
	if (!trimmed || !hasMore || isLoadingMore) return;

	isLoadingMore = true;
	renderBody();
	const nextPage = page + 1;
	const currentReq = ++requestSeq;

	try {
		const { hits: newHits, total } = await queryMeilisearch(trimmed, nextPage);
		if (currentReq !== requestSeq) return;

		page = nextPage;
		nbHits = total || nbHits;
		hasMore = (nextPage + 1) * HITS_PER_PAGE < nbHits;

		const existing = new Set(results.map((r) => r.url));
		const merged = [...results];
		for (const hit of newHits) {
			if (hit?.url && !existing.has(hit.url)) {
				merged.push(hit);
				existing.add(hit.url);
			}
		}
		results = merged;
	} catch (error) {
		console.error("Load more error:", error);
	} finally {
		if (currentReq === requestSeq) {
			isLoadingMore = false;
			renderBody();
		}
	}
}

function moveActive(delta: number): void {
	if (!results.length) return;
	const next = activeIndex < 0 ? 0 : activeIndex + delta;
	if (next < 0) activeIndex = results.length - 1;
	else if (next >= results.length) activeIndex = 0;
	else activeIndex = next;
	syncActiveClass(true);
}

function openActive(): void {
	if (activeIndex < 0 || activeIndex >= results.length) return;
	const url = results[activeIndex]?.url;
	if (typeof url === "string" && url) {
		closeSearchModal();
		navigateToPage(url);
	}
}

function finishCloseModal(): void {
	clearTimeout(closeTimer);
	closeTimer = undefined;
	portalRoot?.remove();
	portalRoot = null;
	inputEl = null;
	bodyEl = null;
	query = "";
	resetResults();
	isSearching = false;
	unlockScroll();
}

export function closeSearchModal(): void {
	if (!isOpen) return;
	isOpen = false;
	requestSeq++;
	clearTimeout(debounceTimer);
	debounceTimer = undefined;
	document.removeEventListener("keydown", onDocumentKeydown);

	if (!portalRoot) {
		finishCloseModal();
		return;
	}

	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	portalRoot.classList.remove("is-open");
	if (reducedMotion) {
		finishCloseModal();
		return;
	}

	closeTimer = setTimeout(finishCloseModal, 200);
}

function onDocumentKeydown(event: KeyboardEvent): void {
	if (event.key === "Escape" && isOpen) {
		closeSearchModal();
	}
}

function createModal(): HTMLDivElement {
	const root = document.createElement("div");
	root.className = "search-portal-root";
	root.innerHTML = `
		<div class="search-backdrop" role="presentation"></div>
		<div class="search-modal" role="dialog" aria-modal="true" aria-label="Search" tabindex="-1">
			<div class="search-header">
				<span class="search-search-icon" aria-hidden="true">
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
						<circle cx="10.5" cy="10.5" r="7.5" />
						<path d="m16 16 5 5" />
					</svg>
				</span>
				<input placeholder="搜索文章..." aria-label="${escapeHtml(labels.search)}" class="search-input" />
			</div>
			<div class="search-body"></div>
		</div>
	`;

	const backdrop = root.querySelector<HTMLDivElement>(".search-backdrop")!;
	inputEl = root.querySelector<HTMLInputElement>(".search-input")!;
	bodyEl = root.querySelector<HTMLDivElement>(".search-body")!;

	backdrop.addEventListener("click", (event) => {
		event.stopPropagation();
		event.preventDefault();
		closeSearchModal();
	});

	inputEl.addEventListener("input", () => {
		query = inputEl?.value ?? "";
		clearTimeout(debounceTimer);
		const keyword = query.trim();
		if (!keyword) {
			void doSearch("");
			return;
		}
		debounceTimer = setTimeout(() => void doSearch(keyword), 250);
	});

	inputEl.addEventListener("keydown", (event) => {
		if (event.key === "ArrowDown") {
			event.preventDefault();
			moveActive(1);
			return;
		}
		if (event.key === "ArrowUp") {
			event.preventDefault();
			moveActive(-1);
			return;
		}
		if (event.key === "Enter" && results.length > 0) {
			event.preventDefault();
			openActive();
		}
	});

	bodyEl.addEventListener("click", (event) => {
		const target = event.target as Element | null;
		const moreBtn = target?.closest<HTMLButtonElement>("[data-search-more]");
		if (moreBtn) {
			void loadMore();
			return;
		}
		const link = target?.closest<HTMLAnchorElement>("a.search-item");
		if (!link) return;
		event.preventDefault();
		const url = link.getAttribute("href");
		closeSearchModal();
		if (url) navigateToPage(url);
	});

	bodyEl.addEventListener("mouseover", (event) => {
		const link = (event.target as Element | null)?.closest<HTMLAnchorElement>("a.search-item");
		if (!link) return;
		const idx = Number(link.dataset.searchIndex);
		if (Number.isInteger(idx) && idx !== activeIndex) {
			activeIndex = idx;
			syncActiveClass(false);
		}
	});

	return root;
}

export function openSearchModal(nextLabels: SearchLabels): void {
	labels = nextLabels;
	if (isOpen) {
		inputEl?.focus();
		return;
	}

	clearTimeout(closeTimer);
	closeTimer = undefined;
	if (portalRoot) {
		portalRoot.remove();
		portalRoot = null;
	}

	isOpen = true;
	lockScroll();
	portalRoot = createModal();
	renderBody();
	document.body.appendChild(portalRoot);
	document.addEventListener("keydown", onDocumentKeydown);

	requestAnimationFrame(() => {
		portalRoot?.classList.add("is-open");
	});
	inputEl?.focus();
}
