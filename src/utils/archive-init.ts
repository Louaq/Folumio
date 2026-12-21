/** 初始化归档页的查询参数筛选，默认展开最新有文章的年份。 */
export function initArchivePage(list: HTMLElement): void {
	const groupsOf = () =>
		list.querySelectorAll<HTMLDetailsElement>(".archive-year-group");

	function applyFilters() {
		const params = new URLSearchParams(window.location.search);
		const tags = params
			.getAll("tag")
			.map((t) => t.trim())
			.filter(Boolean);
		const categories = params
			.getAll("category")
			.map((c) => c.trim())
			.filter(Boolean);
		const uncategorized = params.get("uncategorized");

		if (!tags.length && !categories.length && !uncategorized) return;

		const labelS = list.dataset.labelSingular;
		const labelP = list.dataset.labelPlural;

		for (const row of list.querySelectorAll<HTMLElement>(
			".archive-row-link",
		)) {
			const postTags = (row.dataset.tags || "").split(",").filter(Boolean);
			const postCat = row.dataset.category || "";
			let hide = false;

			if (tags.length && !postTags.some((t) => tags.includes(t))) hide = true;
			if (categories.length && !categories.includes(postCat)) hide = true;
			if (uncategorized && postCat) hide = true;

			if (hide) row.style.display = "none";
		}

		let openedLatestYear = false;
		for (const group of groupsOf()) {
			const visible = group.querySelectorAll(
				".archive-row-link:not([style*='display: none'])",
			);
			const countEl = group.querySelector(".archive-year-count");
			if (!visible.length) {
				group.style.display = "none";
				group.open = false;
			} else if (countEl) {
				countEl.textContent = `${visible.length} ${visible.length === 1 ? labelS : labelP}`;
				group.open = !openedLatestYear;
				openedLatestYear = true;
			}
		}
	}

	applyFilters();
}
