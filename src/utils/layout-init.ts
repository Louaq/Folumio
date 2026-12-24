import "@/utils/page-scrollbar-init";
import { updateHomeBannerDescription, usesBannerHitokoto } from "@/utils/home-banner-description";
import { isHomePage } from "@/utils/navigation";
import { getPaginationPageUrl } from "@/utils/pagination";
import { initPageFeatures } from "@/utils/page-features-init";

void initPageFeatures()
	.catch((error) => console.warn("页面功能初始化失败:", error));
// Swup 导航后初始化页面功能。
document.addEventListener("astro:page-load", initPageFeatures);

document.addEventListener("click", (event) => {
	const panel = document.getElementById("nav-menu-panel");
	const target = event.target;
	if (!panel || !(target instanceof Node) || panel.contains(target)) return;
	if (target instanceof Element && target.closest("#nav-menu-switch, #scheme-switch")) return;
	panel.classList.add("mobile-menu-closed");
});

// Navigation lifecycle ported from LyraVoid/Shirone Layout.astro (MIT).
function isPaginationVisit(targetUrl: string): boolean {
	const pagination = document.querySelector<HTMLElement>("#swup-container [data-static-pagination]");
	if (!pagination) return false;

	const root = pagination.dataset.paginationRoot!;
	const currentPage = Number(pagination.dataset.paginationCurrentPage);
	const lastPage = Number(pagination.dataset.paginationLastPage);
	const targetPath = new URL(targetUrl, window.location.origin).pathname.replace(/\/$/, "");
	const firstPagePath = getPaginationPageUrl(root, 1).replace(/\/$/, "");
	const page = targetPath === firstPagePath ? 1 : Number(targetPath.split("/").at(-1));

	return Number.isInteger(page)
		&& page >= 1
		&& page <= lastPage
		&& page !== currentPage
		&& targetPath === getPaginationPageUrl(root, page).replace(/\/$/, "");
}

let navigationBound = false;
const PAGE_CACHE_LIMIT = 20;
const SCROLL_CACHE_LIMIT = 40;

const setup = () => {
	if (navigationBound) return;
	navigationBound = true;
	const { cache, hooks } = window.swup;
	hooks.on("cache:set", () => {
		if (cache.size <= PAGE_CACHE_LIMIT) return;
		const oldest = cache.all.keys().next().value;
		cache.delete(oldest);
	});
	// Swup restores positions after replacing content, including history visits.
	history.scrollRestoration = "manual";
	const scrollPlugin = window.swup.findPlugin("SwupScrollPlugin");
	scrollPlugin.options.animateScroll.betweenPages = false;
	sessionStorage.removeItem("folumio:history-scroll");
	let scrollStarted = false;
	let visitActive = false;
	let finishTimer: number | undefined;
	function trimScrollCache(currentUrl: string) {
		const currentKey = window.swup.resolveUrl(currentUrl);
		const keys = Object.keys(scrollPlugin.cachedScrollPositions);
		const overflow = keys.length - SCROLL_CACHE_LIMIT;
		if (overflow <= 0) return;
		for (const key of keys.filter((key) => key !== currentKey).slice(0, overflow)) {
			scrollPlugin.resetScrollPositions(key);
		}
	}
	// Store scroll positions on the corresponding browser history entry.
	function saveHistoryScroll() {
		const url = window.swup.currentPageUrl;
		scrollPlugin.cacheScrollPositions(url);
		history.replaceState(
			{
				...history.state,
				folumioScroll: scrollPlugin.getCachedScrollPositions(url),
			},
			"",
		);
		trimScrollCache(url);
	}
	window.addEventListener("scrollend", () => {
		if (!visitActive) saveHistoryScroll();
	});
	window.addEventListener("pagehide", () => {
		if (!visitActive) saveHistoryScroll();
	});
	window.swup.hooks.before(
		"content:scroll",
		(visit: { history: { popstate: boolean }; to: { url: string } }) => {
			if (visit.history.popstate && history.state?.folumioScroll) {
				const cacheKey = window.swup.resolveUrl(visit.to.url);
				scrollPlugin.cachedScrollPositions[cacheKey] = history.state.folumioScroll;
			}
			trimScrollCache(visit.to.url);
		},
	);
	function finishVisit() {
		if (!visitActive) return;
		visitActive = false;
		window.clearTimeout(finishTimer);
		finishTimer = window.setTimeout(() => {
			document.getElementById("page-height-extend")?.classList.add("hidden");
		}, 200);
	}
	window.swup.hooks.on(
		"history:popstate",
		(visit: {
			animation: { animate: boolean; name?: string };
			history: { direction?: string };
			scroll: { reset: boolean };
		}) => {
			visit.animation.animate = true;
			if (visit.history.direction === "backwards") {
				visit.animation.name = "history-back";
			}
			visit.scroll.reset = true;
		},
	);
	window.swup.hooks.on("link:click", () =>
		document.documentElement.style.setProperty("--content-delay", "0ms"),
	);
	window.swup.hooks.on(
		"visit:start",
		(visit: {
			history: { popstate: boolean };
			to: { url: string };
			containers: string[];
			animation: { selector: string | false };
		}) => {
			const pagination = isPaginationVisit(visit.to.url);
			document.documentElement.classList.toggle("to-pagination", pagination);
			if (pagination) {
				visit.containers = ["#swup-container"];
				visit.animation.selector = "#swup-container";
			}

			if (!visit.history.popstate) saveHistoryScroll();
			window.clearTimeout(finishTimer);
			visitActive = true;
			scrollStarted = false;
			document.getElementById("page-height-extend")?.classList.remove("hidden");
		},
	);
	window.swup.hooks.on("visit:end", () => {
		if (!scrollStarted) finishVisit();
	});
	window.swup.hooks.on("visit:abort", finishVisit);
	if (window.swup.hooks.exists("scroll:end")) {
		window.swup.hooks.on("scroll:start", () => {
			if (visitActive) scrollStarted = true;
		});
		window.swup.hooks.on("scroll:end", finishVisit);
	}
	const moduleKey = (s: HTMLScriptElement) => s.src || s.textContent;
	const executedModules = new Set(
		Array.from(
			document.querySelectorAll<HTMLScriptElement>('script[type="module"]'),
			moduleKey,
		),
	);
	// Module entries may be injected into the head; only new content needs classic inline scripts rerun.
	window.swup.hooks.on("content:replace", (visit: { containers: string[] }) => {
		const scripts = [
			'script[type="module"]',
			...visit.containers.map((container) => `${container} script:not([type="module"])`),
		].join(", ");
		for (const old of document.querySelectorAll<HTMLScriptElement>(scripts)) {
			if (old.type === "module") {
				const key = moduleKey(old);
				if (executedModules.has(key)) continue;
				executedModules.add(key);
			} else if (old.type || old.src) {
				continue;
			}
			const script = document.createElement("script");
			for (const { name, value } of Array.from(old.attributes)) {
				script.setAttribute(name, value);
			}
			script.textContent = old.textContent;
			old.replaceWith(script);
		}
	});
	window.swup.hooks.on("content:replace", (visit: { to: { url: string }; containers: string[] }) => {
		// First-load animations only need to be removed from replaced content.
		const animations = [
			"#main-grid.onload-animation",
			...visit.containers.map((container) => `${container} .onload-animation`),
		].join(", ");
		document.querySelectorAll(animations)
			.forEach((element) => element.classList.remove("onload-animation"));
		document.documentElement.classList.remove("is-reload");

		if (!visit.containers.includes("#left-sidebar-wrapper")) return;

		const toPathname = new URL(visit.to.url, window.location.href).pathname;
		const isHomePageCheck = isHomePage(toPathname);
		const isPostPage = /\/posts\/.+/.test(toPathname);
		document.body.dataset.pageType = isHomePageCheck
			? "home"
			: isPostPage
				? "post"
				: "page";

		updateHomeBannerDescription(toPathname);
	});
};
if (window.swup?.hooks) setup();
else document.addEventListener("swup:enable", setup, { once: true });

if (usesBannerHitokoto(window.location.pathname)) {
	updateHomeBannerDescription(window.location.pathname);
}
